from pathlib import Path

import joblib

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


# ============================================================
# TECHCARE AI SERVICE - V2 REAL ML DIAGNOSTIC ENGINE
# ============================================================

app = FastAPI(
    title="TechCare AI Service",
    version="2.2.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / ".."
    / "ml"
    / "models"
    / "fault_category_model_v2.pkl"
).resolve()


# ============================================================
# LOAD REAL ML MODEL
# ============================================================

model = None

try:

    model = joblib.load(MODEL_PATH)

    print("=" * 75)
    print("TECHCARE AI SERVICE")
    print("=" * 75)
    print("V2 REAL ML MODEL LOADED SUCCESSFULLY")
    print(f"Model: {MODEL_PATH}")
    print("Algorithm: TF-IDF + Logistic Regression")
    print("Dataset: OpenRepairData")
    print("=" * 75)

except Exception as error:

    print("=" * 75)
    print("TECHCARE AI SERVICE - MODEL ERROR")
    print("=" * 75)
    print(f"Model path: {MODEL_PATH}")
    print(f"Error: {error}")
    print("=" * 75)

    model = None


# ============================================================
# REQUEST MODEL
# ============================================================

class DiagnosisRequest(BaseModel):

    brand: str = ""

    model_name: str = ""

    fault: str


# ============================================================
# DIAGNOSTIC KNOWLEDGE
# ============================================================

def get_diagnostic_details(category, fault):

    category_text = str(category).lower()

    fault_text = str(fault).lower()


    # ========================================================
    # PERFORMANCE
    # ========================================================

    if (
        "performance" in category_text
        or "slow" in fault_text
        or "freez" in fault_text
    ):

        return {

            "diagnosis":
                "Performance issue involving storage, RAM or software resources.",

            "checks": [
                "Check RAM usage and memory health",
                "Check SSD/HDD health and performance",
                "Check CPU usage",
                "Check startup applications",
                "Check Windows background processes",
                "Scan for malware",
                "Check available storage space"
            ],

            "recommendedParts": [
                "SSD",
                "RAM"
            ],

            "estimatedCost": {
                "min": 3500,
                "max": 20000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # STORAGE / BOOT
    # ========================================================

    if (
        "storage" in category_text
        or "boot" in category_text
        or "ssd" in fault_text
        or "hdd" in fault_text
        or "not boot" in fault_text
    ):

        return {

            "diagnosis":
                "Storage device or boot-system related fault.",

            "checks": [
                "Check SSD/HDD detection in BIOS",
                "Check storage health",
                "Check SATA/NVMe connection",
                "Check boot configuration",
                "Run storage diagnostic test",
                "Check Windows boot files"
            ],

            "recommendedParts": [
                "SSD",
                "HDD"
            ],

            "estimatedCost": {
                "min": 5000,
                "max": 35000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # DISPLAY / SCREEN
    # ========================================================

    if (
        "display" in category_text
        or "screen" in category_text
        or "black" in fault_text
        or "display" in fault_text
    ):

        return {

            "diagnosis":
                "Display, LCD panel, display cable or graphics-related issue.",

            "checks": [
                "Test external monitor",
                "Check LCD display cable",
                "Check LCD panel",
                "Check display backlight",
                "Check RAM seating",
                "Check GPU/display output"
            ],

            "recommendedParts": [
                "LCD Display",
                "Display Cable",
                "RAM"
            ],

            "estimatedCost": {
                "min": 5000,
                "max": 45000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # OVERHEATING / COOLING
    # ========================================================

    if (
        "overheat" in category_text
        or "cooling" in category_text
        or "heat" in fault_text
        or "fan" in fault_text
    ):

        return {

            "diagnosis":
                "Thermal management or cooling-system issue.",

            "checks": [
                "Check CPU temperature",
                "Check GPU temperature",
                "Check cooling fan operation",
                "Clean dust from cooling system",
                "Check thermal paste",
                "Check heatsink contact",
                "Check ventilation"
            ],

            "recommendedParts": [
                "Cooling Fan",
                "Thermal Paste"
            ],

            "estimatedCost": {
                "min": 2500,
                "max": 18000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # POWER / CHARGING / BATTERY
    # ========================================================

    if (
        "power" in category_text
        or "charging" in category_text
        or "battery" in category_text
        or "no power" in fault_text
        or "not charging" in fault_text
        or "charger" in fault_text
    ):

        return {

            "diagnosis":
                "Power supply, charging circuit, adapter or battery related issue.",

            "checks": [
                "Test charger output voltage",
                "Check charging port",
                "Check battery health",
                "Check DC input circuit",
                "Check motherboard charging circuit",
                "Test with known-good charger"
            ],

            "recommendedParts": [
                "Battery",
                "DC Jack",
                "Charger"
            ],

            "estimatedCost": {
                "min": 3000,
                "max": 30000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # NETWORK
    # ========================================================

    if (
        "network" in category_text
        or "wifi" in fault_text
        or "wi-fi" in fault_text
        or "internet" in fault_text
        or "bluetooth" in fault_text
    ):

        return {

            "diagnosis":
                "Network adapter, wireless driver, antenna or connectivity issue.",

            "checks": [
                "Check Wi-Fi driver",
                "Check Wi-Fi adapter",
                "Test external USB Wi-Fi adapter",
                "Check antenna connection",
                "Reset network configuration",
                "Test Bluetooth functionality"
            ],

            "recommendedParts": [
                "Wi-Fi Adapter",
                "Wi-Fi Antenna"
            ],

            "estimatedCost": {
                "min": 2000,
                "max": 15000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # KEYBOARD / TOUCHPAD
    # ========================================================

    if (
        "keyboard" in category_text
        or "touchpad" in category_text
        or "keyboard" in fault_text
        or "touchpad" in fault_text
        or "key" in fault_text
    ):

        return {

            "diagnosis":
                "Keyboard hardware, keyboard cable or input-driver issue.",

            "checks": [
                "Test keyboard in BIOS",
                "Check keyboard ribbon cable",
                "Check individual key operation",
                "Check keyboard connector",
                "Check keyboard driver",
                "Test external USB keyboard"
            ],

            "recommendedParts": [
                "Keyboard",
                "Keyboard Cable"
            ],

            "estimatedCost": {
                "min": 3000,
                "max": 18000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # RAM / MEMORY
    # ========================================================

    if (
        "ram" in category_text
        or "memory" in category_text
        or "memory" in fault_text
        or "blue screen" in fault_text
        or "bsod" in fault_text
    ):

        return {

            "diagnosis":
                "Memory/RAM related instability or system error.",

            "checks": [
                "Run Windows Memory Diagnostic",
                "Test RAM modules individually",
                "Check RAM seating",
                "Check memory compatibility",
                "Check for BSOD memory errors"
            ],

            "recommendedParts": [
                "RAM"
            ],

            "estimatedCost": {
                "min": 3000,
                "max": 20000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # AUDIO
    # ========================================================

    if (
        "audio" in category_text
        or "sound" in fault_text
        or "speaker" in fault_text
        or "microphone" in fault_text
        or "mic" in fault_text
    ):

        return {

            "diagnosis":
                "Audio hardware, speaker, microphone or audio-driver issue.",

            "checks": [
                "Check audio driver",
                "Test external headphones",
                "Check speaker output",
                "Check microphone input",
                "Check audio device settings",
                "Inspect speaker cable"
            ],

            "recommendedParts": [
                "Speaker",
                "Microphone"
            ],

            "estimatedCost": {
                "min": 2000,
                "max": 15000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # SOFTWARE / OS
    # ========================================================

    if (
        "software" in category_text
        or "os" in category_text
        or "windows" in fault_text
        or "driver" in fault_text
        or "error" in fault_text
    ):

        return {

            "diagnosis":
                "Operating system, driver or software-related issue.",

            "checks": [
                "Check Windows Event Viewer",
                "Check device drivers",
                "Run Windows system file checker",
                "Check Windows updates",
                "Scan for malware",
                "Check startup services",
                "Test with Safe Mode"
            ],

            "recommendedParts": [],

            "estimatedCost": {
                "min": 1500,
                "max": 12000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # PHYSICAL DAMAGE
    # ========================================================

    if (
        "physical damage" in category_text
        or "broken" in fault_text
        or "crack" in fault_text
        or "hinge" in fault_text
        or "liquid" in fault_text
        or "water" in fault_text
    ):

        return {

            "diagnosis":
                "Physical or accidental hardware damage requiring inspection.",

            "checks": [
                "Inspect laptop chassis",
                "Check display hinges",
                "Check motherboard for physical damage",
                "Inspect liquid damage indicators",
                "Check internal connectors",
                "Perform hardware diagnostic test"
            ],

            "recommendedParts": [
                "Laptop Body",
                "Hinge",
                "Replacement Hardware"
            ],

            "estimatedCost": {
                "min": 3000,
                "max": 60000,
                "currency": "LKR"
            }
        }


    # ========================================================
    # OTHER / FALLBACK
    # ========================================================

    return {

        "diagnosis":
            f"ML predicted fault category: {category}. "
            "Further technician inspection is required.",

        "checks": [
            "Perform visual inspection",
            "Run hardware diagnostics",
            "Check BIOS hardware detection",
            "Check operating system errors",
            "Test relevant hardware components"
        ],

        "recommendedParts": [],

        "estimatedCost": {
            "min": 2000,
            "max": 25000,
            "currency": "LKR"
        }
    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
def root():

    return {

        "service": "TechCare AI Service",

        "version": "2.2.0",

        "status": "running",

        "model_loaded": model is not None
    }


# ============================================================
# MODEL INFORMATION
# ============================================================

@app.get("/model-info")
def model_info():

    if model is None:

        raise HTTPException(
            status_code=500,
            detail="V2 ML model is not loaded."
        )

    classes = []

    if hasattr(model, "classes_"):

        classes = [
            str(item)
            for item in model.classes_
        ]

    return {

        "model_loaded": True,

        "model_file":
            "fault_category_model_v2.pkl",

        "algorithm":
            "TF-IDF + Logistic Regression",

        "dataset":
            "OpenRepairData",

        "records":
            12571,

        "version":
            "V2",

        "classes":
            classes
    }


# ============================================================
# ML PREDICTION + DIAGNOSTIC ANALYSIS
# ============================================================

@app.post("/predict")
def predict(request: DiagnosisRequest):

    # --------------------------------------------------------
    # MODEL CHECK
    # --------------------------------------------------------

    if model is None:

        raise HTTPException(
            status_code=500,
            detail="V2 ML model is not loaded."
        )


    # --------------------------------------------------------
    # FAULT CHECK
    # --------------------------------------------------------

    fault = request.fault.strip()

    if not fault:

        raise HTTPException(
            status_code=400,
            detail="Fault description is required."
        )


    # --------------------------------------------------------
    # INPUT TEXT
    #
    # IMPORTANT:
    # The V2 model was trained using repair-problem text.
    # Therefore the actual ML input is the fault description.
    #
    # Brand/model are returned as metadata but are not mixed
    # into the trained text feature.
    # --------------------------------------------------------

    input_text = fault


    # --------------------------------------------------------
    # ML PREDICTION
    # --------------------------------------------------------

    try:

        prediction = model.predict(
            [input_text]
        )[0]

        prediction = str(prediction)

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"ML prediction failed: {error}"
        )


    # --------------------------------------------------------
    # CONFIDENCE
    # --------------------------------------------------------

    confidence = None

    probabilities = None

    try:

        if hasattr(model, "predict_proba"):

            probabilities = model.predict_proba(
                [input_text]
            )[0]

            confidence = float(
                max(probabilities)
            )

    except Exception as error:

        print(
            f"Confidence calculation warning: {error}"
        )

        probabilities = None

        confidence = None


    # --------------------------------------------------------
    # TOP 3 PREDICTIONS
    # --------------------------------------------------------

    top_predictions = []

    if probabilities is not None:

        classes = model.classes_

        ranked = sorted(
            zip(
                classes,
                probabilities
            ),
            key=lambda item: item[1],
            reverse=True
        )

        for label, probability in ranked[:3]:

            top_predictions.append({

                "category":
                    str(label),

                "confidence":
                    round(
                        float(probability) * 100,
                        2
                    )
            })


    # --------------------------------------------------------
    # DIAGNOSTIC DETAILS
    # --------------------------------------------------------

    diagnostic = get_diagnostic_details(
        prediction,
        fault
    )


    # --------------------------------------------------------
    # FINAL RESPONSE
    # --------------------------------------------------------

    return {

        "success": True,

        "brand":
            request.brand.strip(),

        "model":
            request.model_name.strip(),

        "fault":
            fault,

        # ====================================================
        # REAL ML RESULT
        # ====================================================

        "prediction":
            prediction,

        "confidence":
            (
                round(
                    confidence * 100,
                    2
                )
                if confidence is not None
                else None
            ),

        "topPredictions":
            top_predictions,

        # ====================================================
        # TECHNICIAN SUPPORT
        # ====================================================

        "diagnosis":
            diagnostic["diagnosis"],

        "checks":
            diagnostic["checks"],

        "recommendedParts":
            diagnostic["recommendedParts"],

        "estimatedCost":
            diagnostic["estimatedCost"],

        # ====================================================
        # MODEL INFORMATION
        # ====================================================

        "modelVersion":
            "V2",

        "modelType":
            "TF-IDF + Logistic Regression",

        "dataSource":
            "OpenRepairData",

        "message":
            "V2 real ML diagnostic analysis completed."
    }


# ============================================================
# START SERVER
# ============================================================

if __name__ == "__main__":

    import uvicorn

    print("=" * 75)
    print("TECHCARE AI SERVICE")
    print("=" * 75)
    print("Starting FastAPI server...")
    print("ML Model: V2")
    print("Port: 8001")
    print("=" * 75)

    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=8001,
        reload=False
    )