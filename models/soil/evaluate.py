import argparse
import json
import os
import tempfile

import numpy as np
import xgboost as xgb

from models.soil.inference import SoilInference
from models.soil.train import generate_synthetic_data

CLASSES = ["Optimal", "High Risk (pH imbalance)", "Suboptimal (Stress)"]


def _compute_metrics(
    y_true: np.ndarray, y_pred: np.ndarray, num_classes: int = 3
) -> dict:
    confusion = np.zeros((num_classes, num_classes), dtype=int)
    for truth, pred in zip(y_true.astype(int), y_pred.astype(int), strict=True):
        confusion[truth, pred] += 1

    overall_accuracy = float(np.mean(y_true == y_pred))
    per_class: dict[str, dict[str, float | int]] = {}
    f1_scores: list[float] = []

    for idx, label in enumerate(CLASSES):
        tp = int(confusion[idx, idx])
        fp = int(np.sum(confusion[:, idx]) - tp)
        fn = int(np.sum(confusion[idx, :]) - tp)
        support = int(np.sum(confusion[idx, :]))

        precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (
            (2 * precision * recall / (precision + recall))
            if (precision + recall) > 0
            else 0.0
        )
        f1_scores.append(f1)
        per_class[label] = {
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1": round(f1, 4),
            "support": support,
        }

    macro_f1 = float(np.mean(f1_scores))
    return {
        "overall_accuracy": round(overall_accuracy, 4),
        "macro_f1": round(macro_f1, 4),
        "per_class": per_class,
        "confusion_matrix": confusion.tolist(),
    }


def evaluate_soil_model(
    n_samples: int = 1000,
    seed: int = 42,
    test_fraction: float = 0.2,
    artifact_path: str | None = None,
) -> dict:
    X, y = generate_synthetic_data(n_samples=n_samples, seed=seed)

    rng = np.random.default_rng(seed)
    indices = rng.permutation(len(X))
    split_idx = int(len(X) * (1.0 - test_fraction))
    train_idx, test_idx = indices[:split_idx], indices[split_idx:]

    X_train, y_train = X[train_idx], y[train_idx]
    X_test, y_test = X[test_idx], y[test_idx]

    model = xgb.XGBClassifier(
        n_estimators=50,
        max_depth=3,
        random_state=seed,
        eval_metric="mlogloss",
    )
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    metrics = _compute_metrics(y_test, y_pred)

    # Verify JSON artifact round-trip via SoilInference
    cleanup_temp = False
    resolved_artifact = artifact_path
    if not resolved_artifact:
        fd, resolved_artifact = tempfile.mkstemp(suffix=".json")
        os.close(fd)
        cleanup_temp = True

    try:
        model.save_model(resolved_artifact)
        inference = SoilInference(model_path=resolved_artifact)
        sample = X_test[0]
        round_trip = inference.predict(
            float(sample[0]),
            float(sample[1]),
            float(sample[2]),
            float(sample[3]),
            float(sample[4]),
        )
        round_trip_ok = (
            inference.model is not None
            and round_trip["category"] in CLASSES
            and 0.0 <= round_trip["confidence"] <= 1.0
        )
    finally:
        if cleanup_temp and os.path.exists(resolved_artifact):
            os.remove(resolved_artifact)

    return {
        "benchmark_type": "synthetic_prototype_benchmark",
        "is_field_validated": False,
        "caveat": (
            "Evaluated on heuristic-labeled synthetic data only; "
            "metrics do not represent field or laboratory soil accuracy."
        ),
        "n_train": len(X_train),
        "n_test": len(X_test),
        "round_trip_verified": round_trip_ok,
        **metrics,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Run deterministic synthetic benchmark for the soil XGBoost model."
    )
    parser.add_argument("--samples", type=int, default=1000)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--artifact-path", type=str, default=None)
    args = parser.parse_args()

    report = evaluate_soil_model(
        n_samples=args.samples,
        seed=args.seed,
        artifact_path=args.artifact_path,
    )
    print(json.dumps(report, indent=2))
