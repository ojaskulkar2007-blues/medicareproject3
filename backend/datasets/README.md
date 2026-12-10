# MediCare Dataset Directory

MediCare requires a real, publicly available symptom-disease dataset and **never fabricates synthetic training records**.

## Verified Source

- **Dataset:** *Disease and symptoms dataset 2023*
- **Origin:** Mendeley Data (`DOI: 10.17632/2cxccsxydc.1`, License: CC BY 4.0)
- **Clean Distribution Mirror:** Hugging Face [`dhivyeshrk/Disease-Symptom-Extensive-Clean`](https://huggingface.co/datasets/dhivyeshrk/Disease-Symptom-Extensive-Clean) (License: MIT)
- **Expected File Path:** `backend/datasets/raw/Final_Augmented_dataset_Diseases_and_Symptoms.csv`

## Automated Acquisition

From `backend/`:

```bash
.\.venv\Scripts\python.exe -m app.ml.fetch_dataset
```

If automatic download is unavailable offline, manually place `Final_Augmented_dataset_Diseases_and_Symptoms.csv` in `backend/datasets/raw/`.
