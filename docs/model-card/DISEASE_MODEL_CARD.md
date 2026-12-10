# Model Card — Crop Disease Inference

> **Status:** Deterministic Pillow validation demo; not field validated.

## Intended purpose

Demonstrate the end-to-end path from image upload through API validation, disease inference contract, RAG retrieval, and advisory presentation.

## Current implementation

- Active ML framework: **none** (no deep-learning runtime dependency)
- Active weights: **none**
- Active inference mode: **deterministic demo**
- Class slots: 3 (`Healthy`, `Leaf Blight`, `Rust`)
- Image validation: Pillow (`PIL`)
- API upload limit: 10 MB (Nginx `client_max_body_size 11m`)
- Accepted formats: JPEG, PNG, WebP

The active inference implementation validates the uploaded image with Pillow and returns a deterministic `Leaf Blight` result. See [DATA_AND_MODELS.md](../../DATA_AND_MODELS.md) for audited open-weight Hugging Face upgrade candidates for future production work.

## Confidence semantics

The current source returns a fixed demo value of `0.85`. This is a demonstration field, **not a calibrated probability or validated model confidence**.

## Training data

No training pipeline or trained checkpoint is shipped for the current disease inference path.

Although a service-level provenance field references public leaf-disease datasets for context, the repository does not provide evidence that the active demo was trained or evaluated on field or benchmark imagery.

## Evaluation

No valid real-world metrics are available.

Do not report accuracy, recall, precision, F1, calibration, or field performance for this implementation.

## Intended use

- software demonstration;
- API contract testing;
- UI/E2E evaluation;
- RAG integration demonstration.

## Out of scope

- diagnosis of crop disease;
- pesticide or fungicide prescription;
- yield-loss estimation;
- field-treatment decisions;
- claims about model performance in production.

## Safety and limitations

Any disease result must be treated as a prototype placeholder. The correct escalation path for real agricultural decisions is qualified local agronomic/extension advice and, where appropriate, field or laboratory assessment.
