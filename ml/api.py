from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "fault_category_model_v2.pkl"

app = FastAPI(title="TechCare ML Diagnosis API", version="1.0.0")
model = None

@app.on_event("startup")
def load_model():
    global model
    if not MODEL_PATH.exists():
        raise RuntimeError(
            f"Trained model not found at {MODEL_PATH}. "
            "Run train_model_v2.py first."
        )
    model = joblib.load(MODEL_PATH)

class DiagnosisRequest(BaseModel):
    brand: str = ""
    model_name: str = ""
    fault: str = Field(..., min_length=3)
    product_age: float = 0

@app.get("/health")
def health():
    return {"success": True, "modelLoaded": model is not None, "modelPath": str(MODEL_PATH)}

@app.post("/predict")
def predict(payload: DiagnosisRequest) -> dict[str, Any]:
    if model is None:
        raise HTTPException(status_code=503, detail="ML model is not loaded. Train the model and restart the API.")
    problem = payload.fault.strip().lower()
    text = f"brand {payload.brand.strip().lower()} problem {problem} age {payload.product_age}"
    prediction = str(model.predict([text])[0])
    top_predictions = []
    confidence = 0.0
    try:
        probabilities = model.predict_proba([text])[0]
        classes = model.classes_
        ranked = sorted(zip(classes, probabilities), key=lambda x: x[1], reverse=True)[:3]
        top_predictions = [{"category": str(label), "confidence": round(float(prob), 4)} for label, prob in ranked]
        confidence = float(ranked[0][1]) if ranked else 0.0
    except (AttributeError, ValueError):
        pass
    return {
        "success": True,
        "prediction": prediction,
        "confidence": confidence,
        "topPredictions": top_predictions,
        "modelType": "TF-IDF + Logistic Regression",
        "modelVersion": "V2",
        "dataSource": "OpenRepair laptop dataset",
        "diagnosis": f"Likely {prediction.lower()} issue based on the reported symptoms. Confirm with technician testing.",
        "checks": ["Verify the reported symptoms", "Run relevant hardware/software diagnostics", "Confirm the suspected fault before replacing parts"],
        "recommendedParts": [],
        "estimatedCost": None
    }
