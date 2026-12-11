# Model Card — Crop Disease Inference

> **Status:** Deterministic Pillow validation demo by default, with opt-in Hugging Face Inference (`wambugu71/crop_leaf_diseases_vit`); not field validated (`is_field_validated: false`).

## Intended purpose

Demonstrate the end-to-end path from image upload through API validation, disease inference contract, RAG retrieval, and advisory presentation.

## Current implementation

- Active ML framework in container: **none** (no local `torch`/`torchvision` runtime dependency)
- Default mode (`HF_API_TOKEN=""`): **deterministic demo** (`is_fallback: true`, fixed `0.85` demo confidence, `Leaf Blight` placeholder)
- Opt-in remote mode (`HF_API_TOKEN` set): **Hugging Face Inference Router** (`https://router.huggingface.co/hf-inference/models/<HF_DISEASE_MODEL_ID>`, default `wambugu71/crop_leaf_diseases_vit`, MIT license, 13 crop-leaf classes, `HF_INFERENCE_TIMEOUT_S=15.0`) returning top-3 predictions in the API/UI, with clean fallback to the deterministic demo (`is_fallback: true`) on timeout, `503`, or malformed response
- Image validation: Pillow (`PIL`)
- API upload limit: 10 MB (Nginx `client_max_body_size 11m`)
- Accepted formats: JPEG, PNG, WebP

See [DATA_AND_MODELS.md](../../DATA_AND_MODELS.md) for dataset/model provenance and audited open-weight model details.

## Confidence semantics

- In deterministic demo mode (`is_fallback: true`), the response returns a fixed demo value of `0.85`. This is a demonstration placeholder, **not a calibrated probability or validated model confidence**.
- In opt-in Hugging Face mode (`is_fallback: false`), the top-3 scores reflect raw softmax outputs from `wambugu71/crop_leaf_diseases_vit` and are **not calibrated for field agronomy** (`is_field_validated: false`).

## Training data

No training pipeline or local checkpoint is shipped in this repository. When `HF_API_TOKEN` is configured, inference delegates remotely to `wambugu71/crop_leaf_diseases_vit` (trained on public crop-leaf imagery, not locally benchmarked on field samples).

## Evaluation

No valid real-world field metrics are available in this repository.

Do not report field accuracy, recall, precision, F1, calibration, or clinical/agronomic performance for this implementation.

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

Any disease result (including opt-in Hugging Face predictions) must be treated as a prototype output (`is_field_validated: false`). The correct escalation path for real agricultural decisions is qualified local agronomic/extension advice and, where appropriate, field or laboratory assessment.
