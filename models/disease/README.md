# Disease Detection Model

## Status

**Deterministic demo/prototype. Not field validated.**

## Current implementation

- Nominal classes: `Healthy`, `Leaf Blight`, `Rust`.
- Active inference: `inference.py`.
- Image validation: Pillow (`JPEG`, `PNG`, and `WebP` decoding with empty/corrupt byte rejection).
- Trained weights: none loaded by the active inference path (no PyTorch runtime dependency).
- Output: deterministic `Leaf Blight` demo result with a fixed confidence field and explicit limitation notice.

The current inference path validates the uploaded image with Pillow and returns a deterministic demo result so the API/UI workflow is reproducible without unvalidated weights. See `DATA_AND_MODELS.md` for verified open-source Hugging Face upgrade candidates.

## Limitations

This implementation is not a crop-disease diagnosis system.

Do not use it for:

- field diagnosis;
- pesticide/fungicide selection;
- treatment dosage;
- yield-loss estimation;
- claims of model accuracy.

A production disease model would require an appropriately licensed dataset, trained checkpoints, holdout evaluation, calibration, field validation, and documented model monitoring.

See [the disease model card](../../docs/model-card/DISEASE_MODEL_CARD.md).
