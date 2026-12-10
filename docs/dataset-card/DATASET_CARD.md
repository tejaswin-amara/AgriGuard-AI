# Dataset Card — AgriGuard AI Prototype

> **Status:** Demo / synthetic inputs. This is not a production dataset card.

## 1. What data exists today?

The current repository does **not** contain a field-validated crop-disease training dataset or a field-measured soil-health training dataset.

The system currently uses three distinct data categories:

| Data category | Current contents | Used by |
|---|---|---|
| Disease model data | No trained dataset is loaded by the active inference path | Disease demo (Pillow validation) |
| Soil model data | 1,000 synthetic rows generated from heuristic rules by `models/soil/train.py` | XGBoost soil model (`soil_model_synthetic.json`) |
| Advisory knowledge | Eight local Markdown demo documents in `rag/corpus/` (`advisory_1.md`–`advisory_8.md`) | ChromaDB RAG |

## 2. Disease model data

The active disease inference path uses Pillow image validation (MIME type and 10 MB size checks) and returns a deterministic demo response without loading trained weights or a deep-learning runtime.

Any service-level dataset provenance text is illustrative context only; the current repository does not ship a field-trained leaf-disease checkpoint. See [DATA_AND_MODELS.md](../../DATA_AND_MODELS.md) for audited open-weight upgrade candidates.

## 3. Soil model data

The soil training script (`models/soil/train.py`) generates 1,000 synthetic samples using:

- Nitrogen: 10–150
- Phosphorus: 5–80
- Potassium: 10–100
- pH: 4.5–8.5
- Moisture: 10–60

Class labels are generated from heuristic thresholds. They are not laboratory labels and do not represent validated agronomic ground truth (`is_field_validated: false` in `models/soil/evaluate.py`).

## 4. Advisory corpus

The current corpus contains eight Markdown demo documents (`advisory_1.md`–`advisory_8.md`):

- `advisory_1.md`: General Guidelines for Leaf Blight Management
- `advisory_2.md`: Soil pH and Nutrient Availability
- `advisory_3.md`: Basic Moisture Stress Mitigation
- `advisory_4.md`: Cotton Bollworm IPM and Moisture Stress Management
- `advisory_5.md`: Rice (Paddy) Blast Disease and Irrigation Management
- `advisory_6.md`: Tomato Early and Late Blight Integrated Management
- `advisory_7.md`: NPK Nutrient Deficiency and Soil Remediation Guidelines
- `advisory_8.md`: Heat Stress and High VPD Mitigation in Field Crops

Each document includes front matter with title, organization, date, and identifier metadata, and `rag/ingestion/ingest.py` upserts them idempotently into ChromaDB.

The corpus is a demonstration knowledge base. It should not be described as a verified ICAR, state-department, or national agricultural evidence base.

## 5. Data governance assumptions

The prototype intentionally avoids unnecessary personal information. Farm records currently store a location query plus resolved latitude/longitude and crop information because those values are required for the context pipeline.

The repository does not implement a consent-management workflow, retention policy, or production privacy controls yet.

## 6. Dataset risks

The current data has major limitations:

- no field validation for disease inference;
- no real-world soil labels;
- synthetic class boundaries;
- small demonstration RAG corpus (8 documents);
- no demonstrated geographic or crop coverage;
- no measured model generalization;
- no independently verified agronomic outcome data.

## 7. Before production use

A production dataset program would need:

1. documented source licenses and provenance;
2. representative crop, disease, soil, region, and season coverage;
3. train/validation/test separation;
4. leakage checks;
5. class-balance analysis;
6. field/lab validation;
7. versioned dataset manifests;
8. reproducible model-training records;
9. dataset and model bias assessment.
