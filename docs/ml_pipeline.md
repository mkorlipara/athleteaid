# ML Pipeline

## MVP

- Image upload validated (MIME, size, random filename)
- `image_service` returns placeholder classifier JSON
- No injury or diagnosis from images

## Future V1: body-region classifier

**Classes:** shoulder, elbow, wrist_hand, knee, ankle_foot, back, unknown

**Purpose:** Suggest map region only — not injury type.

**Integration:** `ml/src/athleteaid_ml/predict.py` called from `image_service`

## Data strategy

- `ml/data/raw/` — source assets (gitignored contents)
- `ml/data/processed/` — normalized splits
- Notebooks under `ml/notebooks/` for EDA

## Evaluation

- Region accuracy, per-class recall
- Unknown rejection threshold
- Failure case gallery in model card

## Model card

See [ml/model_card.md](../ml/model_card.md).
