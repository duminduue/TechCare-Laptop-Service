import pandas as pd
import re
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, f1_score, classification_report


# ============================================================
# TECHCARE - REAL DATA ML MODEL V2
# Fault Category Prediction
# ============================================================

print("=" * 75)
print("TECHCARE - REAL DATA ML MODEL V2")
print("FAULT CATEGORY PREDICTION")
print("=" * 75)


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

DATA_PATH = BASE_DIR / "data" / "laptop_repairs_raw.csv"

MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)

MODEL_PATH = MODEL_DIR / "fault_category_model_v2.pkl"


# ============================================================
# CHECK DATASET
# ============================================================

print("\nLoading real OpenRepair laptop dataset...")

if not DATA_PATH.exists():
    print("\n❌ Dataset not found!")
    print(f"Expected location: {DATA_PATH}")
    raise SystemExit


# ============================================================
# LOAD DATA
# ============================================================

df = pd.read_csv(DATA_PATH)

print(f"\nTotal records loaded: {len(df):,}")
print(f"Total columns: {len(df.columns)}")


# ============================================================
# REQUIRED COLUMNS
# ============================================================

required_columns = [
    "brand",
    "product_age",
    "problem"
]

for column in required_columns:
    if column not in df.columns:
        print(f"\n❌ Missing column: {column}")
        raise SystemExit


# ============================================================
# CLEAN DATA
# ============================================================

df = df.copy()

df["brand"] = df["brand"].fillna("Unknown").astype(str)

df["product_age"] = pd.to_numeric(
    df["product_age"],
    errors="coerce"
)

df["product_age"] = df["product_age"].fillna(0)

df["problem"] = df["problem"].fillna("").astype(str)


# ============================================================
# TEXT CLEANING
# ============================================================

def clean_text(text):

    text = text.lower()

    text = re.sub(r"[^a-z0-9\s]", " ", text)

    text = re.sub(r"\s+", " ", text)

    return text.strip()


df["problem_clean"] = df["problem"].apply(clean_text)


# Remove records with no useful problem description

df = df[
    df["problem_clean"].str.len() >= 3
].copy()


print(f"\nRecords with usable problem descriptions: {len(df):,}")


# ============================================================
# FAULT CATEGORY LABELING
# ============================================================

def classify_fault(problem):

    text = problem.lower()

    # -------------------------------
    # DISPLAY
    # -------------------------------

    display_words = [
        "screen",
        "display",
        "lcd",
        "led",
        "monitor",
        "black screen",
        "no image",
        "flicker",
        "backlight",
        "bildschirm"
    ]

    if any(word in text for word in display_words):
        return "Display / Screen"


    # -------------------------------
    # POWER
    # -------------------------------

    power_words = [
        "not turning on",
        "does not turn on",
        "won't turn on",
        "no power",
        "power button",
        "dead laptop",
        "shutdown",
        "switches off"
    ]

    if any(word in text for word in power_words):
        return "Power"


    # -------------------------------
    # CHARGING / BATTERY
    # -------------------------------

    charging_words = [
        "not charging",
        "no charging",
        "charger",
        "charging",
        "battery",
        "akku",
        "power adapter",
        "adapter"
    ]

    if any(word in text for word in charging_words):
        return "Battery / Charging"


    # -------------------------------
    # STORAGE
    # -------------------------------

    storage_words = [
        "ssd",
        "hard drive",
        "hdd",
        "harddisk",
        "storage",
        "disk",
        "drive",
        "not booting",
        "does not boot",
        "boot",
        "windows not starting"
    ]

    if any(word in text for word in storage_words):
        return "Storage / Boot"


    # -------------------------------
    # PERFORMANCE
    # -------------------------------

    performance_words = [
        "slow",
        "running slow",
        "very slow",
        "freezes",
        "freezing",
        "lag",
        "hangs",
        "hanging",
        "performance",
        "takes long",
        "slowly"
    ]

    if any(word in text for word in performance_words):
        return "Performance"


    # -------------------------------
    # OVERHEATING
    # -------------------------------

    overheating_words = [
        "overheat",
        "overheating",
        "hot",
        "too hot",
        "temperature",
        "fan",
        "cooling",
        "heat"
    ]

    if any(word in text for word in overheating_words):
        return "Overheating / Cooling"


    # -------------------------------
    # RAM / MEMORY
    # -------------------------------

    memory_words = [
        "ram",
        "memory",
        "blue screen",
        "bsod",
        "memory error"
    ]

    if any(word in text for word in memory_words):
        return "RAM / Memory"


    # -------------------------------
    # KEYBOARD / TOUCHPAD
    # -------------------------------

    keyboard_words = [
        "keyboard",
        "key",
        "keys",
        "touchpad",
        "trackpad",
        "mouse"
    ]

    if any(word in text for word in keyboard_words):
        return "Keyboard / Touchpad"


    # -------------------------------
    # NETWORK
    # -------------------------------

    network_words = [
        "wifi",
        "wi-fi",
        "wireless",
        "internet",
        "network",
        "lan",
        "bluetooth"
    ]

    if any(word in text for word in network_words):
        return "Network"


    # -------------------------------
    # AUDIO
    # -------------------------------

    audio_words = [
        "sound",
        "audio",
        "speaker",
        "microphone",
        "mic",
        "headphone"
    ]

    if any(word in text for word in audio_words):
        return "Audio"


    # -------------------------------
    # SOFTWARE / OS
    # -------------------------------

    software_words = [
        "windows",
        "linux",
        "ubuntu",
        "kubuntu",
        "software",
        "driver",
        "drivers",
        "operating system",
        "os",
        "install",
        "installed",
        "update",
        "virus",
        "malware"
    ]

    if any(word in text for word in software_words):
        return "Software / OS"


    # -------------------------------
    # PHYSICAL DAMAGE
    # -------------------------------

    physical_words = [
        "broken",
        "damage",
        "damaged",
        "hinge",
        "crack",
        "cracked",
        "case",
        "keyboard broken",
        "screen broken",
        "liquid",
        "water"
    ]

    if any(word in text for word in physical_words):
        return "Physical Damage"


    # -------------------------------
    # DEFAULT
    # -------------------------------

    return "Other"


print("\nGenerating fault categories...")

df["fault_category"] = df["problem_clean"].apply(
    classify_fault
)


# ============================================================
# CATEGORY DISTRIBUTION
# ============================================================

print("\n" + "=" * 75)
print("FAULT CATEGORY DISTRIBUTION")
print("=" * 75)

category_counts = (
    df["fault_category"]
    .value_counts()
)

print(category_counts.to_string())


# ============================================================
# REMOVE VERY SMALL CLASSES
# ============================================================

MIN_SAMPLES = 20

valid_categories = category_counts[
    category_counts >= MIN_SAMPLES
].index

df = df[
    df["fault_category"].isin(valid_categories)
].copy()


print("\nRecords after category filtering:")
print(f"{len(df):,}")


# ============================================================
# BUILD ML TEXT FEATURES
# ============================================================

df["ml_text"] = (
    "brand " + df["brand"].str.lower()
    + " problem " + df["problem_clean"]
    + " age " + df["product_age"].astype(str)
)


X = df["ml_text"]

y = df["fault_category"]


# ============================================================
# TRAIN / TEST SPLIT
# ============================================================

print("\nSplitting dataset...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)


print(f"Training records : {len(X_train):,}")
print(f"Testing records  : {len(X_test):,}")


# ============================================================
# ML PIPELINE
# ============================================================

print("\nBuilding ML pipeline...")

model = Pipeline([

    (
        "tfidf",
        TfidfVectorizer(
            ngram_range=(1, 2),
            min_df=2,
            max_df=0.95,
            sublinear_tf=True,
            max_features=50000
        )
    ),

    (
        "classifier",
        LogisticRegression(
            max_iter=2000,
            class_weight="balanced"
        )
    )
])


# ============================================================
# TRAIN
# ============================================================

print("\nTraining V2 ML model...")

model.fit(
    X_train,
    y_train
)


# ============================================================
# PREDICTION
# ============================================================

print("\nRunning predictions...")

y_pred = model.predict(X_test)


# ============================================================
# METRICS
# ============================================================

accuracy = accuracy_score(
    y_test,
    y_pred
)

macro_f1 = f1_score(
    y_test,
    y_pred,
    average="macro"
)


print("\n" + "=" * 75)
print("V2 MODEL RESULTS")
print("=" * 75)

print(f"\nAlgorithm : TF-IDF + Logistic Regression")
print(f"Training  : {len(X_train):,} records")
print(f"Testing   : {len(X_test):,} records")
print(f"Accuracy  : {accuracy * 100:.2f}%")
print(f"Macro F1  : {macro_f1 * 100:.2f}%")


# ============================================================
# CLASSIFICATION REPORT
# ============================================================

print("\n" + "=" * 75)
print("CLASSIFICATION REPORT")
print("=" * 75)

print(
    classification_report(
        y_test,
        y_pred,
        zero_division=0
    )
)


# ============================================================
# SAVE MODEL
# ============================================================

joblib.dump(
    model,
    MODEL_PATH
)


print("\n" + "=" * 75)
print("MODEL SAVED")
print("=" * 75)

print(f"\nModel file:")
print(MODEL_PATH)

print("\n" + "=" * 75)
print("REAL ML MODEL V2 TRAINING COMPLETE!")
print("=" * 75)