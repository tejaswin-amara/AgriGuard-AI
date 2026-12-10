# Soil Health Model

## Status

**Synthetic-data prototype. Not field validated.**

## Current implementation

The model uses XGBoost classification over five inputs:

- nitrogen;
- phosphorus;
- potassium;
- pH;
- moisture.

The training script generates **1,000 synthetic samples** with a fixed random seed of 42. Labels are assigned from heuristic thresholds rather than laboratory measurements.

### Classes

- `Optimal`
- `High Risk (pH imbalance)`
- `Suboptimal (Stress)`

## Generate and evaluate the model

From the repository root:

```bash
python models/soil/train.py
```

This creates the native XGBoost JSON artifact:

```text
models/soil/soil_model_synthetic.json
```

To run the deterministic numpy-only synthetic benchmark (`800` train / `200` test split, per-class precision/recall/F1, confusion matrix, and `SoilInference` JSON round-trip verification):

```bash
PYTHONPATH=. python models/soil/evaluate.py
```

The generated artifact is ignored by Git and should not be committed. Benchmark metrics are tagged `synthetic_prototype_benchmark` (`is_field_validated: false`) and measure rule fit only.

## Inference

`inference.py` loads `models/soil/soil_model_synthetic.json` (or an injected `model_path`) when it exists. If the artifact is missing, the current code uses a deterministic demo fallback.

## Limitations

The model is not suitable for:

- fertilizer prescriptions;
- soil laboratory diagnosis;
- calibrated agronomic recommendations;
- field performance claims.

Real deployment requires representative laboratory/field measurements, documented units and sampling procedures, validation data, geographic/crop coverage, and domain review.

See [the soil model card](../../docs/model-card/SOIL_MODEL_CARD.md).
