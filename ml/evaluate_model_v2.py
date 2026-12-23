"""
TechCare AI Diagnosis - Evaluation report generator

Run from the ml folder after installing requirements:
    python evaluate_model_v2.py

Uses the same dataset cleanup, rule-based category labels, feature construction,
and TF-IDF + Logistic Regression pipeline as train_model_v2.py. Evaluates on a
stratified held-out test split and saves metrics + confusion matrix to reports/.
"""

import re
import json
from pathlib import Path

import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "laptop_repairs_raw.csv"
REPORT_DIR = BASE_DIR / "reports"
REPORT_DIR.mkdir(exist_ok=True)
MODEL_PATH = BASE_DIR / "models" / "fault_category_model_v2.pkl"

def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\\s]", " ", text)
    text = re.sub(r"\\s+", " ", text)
    return text.strip()

def classify_fault(problem):
    text = problem.lower()
    rules = {
        "Display / Screen": ["screen", "display", "lcd", "led", "monitor", "black screen", "no image", "flicker", "backlight", "bildschirm"],
        "Power": ["not turning on", "does not turn on", "won't turn on", "no power", "power button", "dead laptop", "shutdown", "switches off"],
        "Battery / Charging": ["not charging", "no charging", "charger", "charging", "battery", "akku", "power adapter", "adapter"],
        "Storage / Boot": ["ssd", "hard drive", "hdd", "harddisk", "storage", "disk", "drive", "not booting", "does not boot", "boot", "windows not starting"],
        "Performance": ["slow", "running slow", "very slow", "freezes", "freezing", "lag", "hangs", "hanging", "performance", "takes long", "slowly"],
        "Overheating / Cooling": ["overheat", "overheating", "hot", "too hot", "temperature", "fan", "cooling", "heat"],
        "RAM / Memory": ["ram", "memory", "blue screen", "bsod", "memory error"],
        "Keyboard / Touchpad": ["keyboard", "key", "keys", "touchpad", "trackpad", "mouse"],
        "Network": ["wifi", "wi-fi", "wireless", "internet", "network", "lan", "bluetooth"],
        "Audio": ["sound", "audio", "speaker", "microphone", "mic", "headphone"],
        "Software / OS": ["windows", "linux", "ubuntu", "kubuntu", "software", "driver", "drivers", "operating system", "os", "install", "installed", "update", "virus", "malware"],
        "Physical Damage": ["broken", "damage", "damaged", "hinge", "crack", "cracked", "case", "keyboard broken", "screen broken", "liquid", "water"],
    }
    for category, words in rules.items():
        if any(word in text for word in words):
            return category
    return "Other"

def main():
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")

    df = pd.read_csv(DATA_PATH)
    required = ["brand", "product_age", "problem"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Dataset missing required columns: {missing}")

    df = df.copy()
    df["brand"] = df["brand"].fillna("Unknown").astype(str)
    df["product_age"] = pd.to_numeric(df["product_age"], errors="coerce").fillna(0)
    df["problem"] = df["problem"].fillna("").astype(str)
    df["problem_clean"] = df["problem"].apply(clean_text)
    df = df[df["problem_clean"].str.len() >= 3].copy()
    df["fault_category"] = df["problem_clean"].apply(classify_fault)

    counts = df["fault_category"].value_counts()
    valid_categories = counts[counts >= 20].index
    df = df[df["fault_category"].isin(valid_categories)].copy()
    df["ml_text"] = (
        "brand " + df["brand"].str.lower()
        + " problem " + df["problem_clean"]
        + " age " + df["product_age"].astype(str)
    )

    X_train, X_test, y_train, y_test = train_test_split(
        df["ml_text"], df["fault_category"], test_size=0.20,
        random_state=42, stratify=df["fault_category"]
    )

    model = Pipeline([
        ("tfidf", TfidfVectorizer(
            ngram_range=(1, 2), min_df=2, max_df=0.95,
            sublinear_tf=True, max_features=50000
        )),
        ("classifier", LogisticRegression(max_iter=2000, class_weight="balanced")),
    ])
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    metrics = {
        "algorithm": "TF-IDF + Logistic Regression",
        "dataset": "OpenRepair laptop dataset (rule-derived labels)",
        "totalUsableRecords": int(len(df)),
        "trainRecords": int(len(X_train)),
        "testRecords": int(len(X_test)),
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "macroPrecision": float(precision_score(y_test, y_pred, average="macro", zero_division=0)),
        "macroRecall": float(recall_score(y_test, y_pred, average="macro", zero_division=0)),
        "macroF1": float(f1_score(y_test, y_pred, average="macro", zero_division=0)),
        "weightedPrecision": float(precision_score(y_test, y_pred, average="weighted", zero_division=0)),
        "weightedRecall": float(recall_score(y_test, y_pred, average="weighted", zero_division=0)),
        "weightedF1": float(f1_score(y_test, y_pred, average="weighted", zero_division=0)),
        "note": "Labels are generated by keyword rules, so scores measure agreement with those rules, not verified technician diagnoses.",
    }

    report = classification_report(y_test, y_pred, zero_division=0)
    labels = sorted(y_test.unique())
    cm = confusion_matrix(y_test, y_pred, labels=labels)
    cm_df = pd.DataFrame(cm, index=labels, columns=labels)
    cm_df.index.name = "Actual \\ Predicted"

    (REPORT_DIR / "model_metrics_v2.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    (REPORT_DIR / "classification_report_v2.txt").write_text(report, encoding="utf-8")
    cm_df.to_csv(REPORT_DIR / "confusion_matrix_v2.csv")

    # Save the evaluated model so the API can use the exact model from this run.
    MODEL_PATH.parent.mkdir(exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    print("\\n=== TECHCARE V2 EVALUATION ===")
    print(f"Dataset records: {metrics['totalUsableRecords']:,}")
    print(f"Train: {metrics['trainRecords']:,} | Test: {metrics['testRecords']:,}")
    print(f"Accuracy:          {metrics['accuracy'] * 100:.2f}%")
    print(f"Macro Precision:   {metrics['macroPrecision'] * 100:.2f}%")
    print(f"Macro Recall:      {metrics['macroRecall'] * 100:.2f}%")
    print(f"Macro F1-score:    {metrics['macroF1'] * 100:.2f}%")
    print(f"Weighted Precision:{metrics['weightedPrecision'] * 100:.2f}%")
    print(f"Weighted Recall:   {metrics['weightedRecall'] * 100:.2f}%")
    print(f"Weighted F1-score: {metrics['weightedF1'] * 100:.2f}%")
    print("\\nClassification report:\\n")
    print(report)
    print(f"\\nReports saved in: {REPORT_DIR}")
    print(f"Model saved in: {MODEL_PATH}")

if __name__ == "__main__":
    main()
