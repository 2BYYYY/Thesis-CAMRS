"""CAMRS inference: context -> music cluster. Shared constants live here so
training and serving can never disagree on categories."""
from pathlib import Path

import joblib
import pandas as pd

ARTIFACT_DIR = Path(__file__).parent / "artifacts"
MODEL_PATH = ARTIFACT_DIR / "context_rf.joblib"

CLUSTERS = ["Calm & Mellow", "Upbeat & Danceable", "Intense & Fast-Paced"]
HR_ZONES = ["Light", "Moderate", "Vigorous", "Peak"]   # used only to write/label the rules in training
ACTIVITY_LEVELS = ["Sedentary", "Lightly Active", "Moderately Active", "Very Active"]  # ordered
TIME_OF_DAY = ["Morning", "Afternoon", "Evening"]                               # ordered
WEATHER = ["Thunderstorm", "Drizzle", "Rain", "Clear", "Clouds"]
ACTIVITIES = ["No Activity", "Walking", "Running", "Driving", "Passenger"]
FEATURES = ["heart_rate", "time_of_day", "weather", "activity", "activity_level"]

MIN_CONFIDENCE = 0.50  # below this, caller should fall back (e.g. keep previous cluster)

def bucket_hour(hour: int) -> str:
    if 0 <= hour < 12:
        return "Morning"      # 12:00 AM - 12:00 PM
    if 12 <= hour < 18:
        return "Afternoon"    # 12:00 PM - 6:00 PM
    return "Evening"          # 6:00 PM - 12:00 AM


_model = None


def _load():
    global _model
    if _model is None:
        _model = joblib.load(MODEL_PATH)  # load once, reuse per request
    return _model


def predict_cluster(heart_rate: float, hour: int, weather: str,
                    activity: str = "No Activity",
                    activity_level: str = "Sedentary") -> dict:
    """Validate raw context, return cluster + confidence + per-cluster probabilities."""
    if not 30 <= heart_rate <= 220:
        raise ValueError(f"heart_rate out of range: {heart_rate}")
    if not 0 <= hour <= 23:
        raise ValueError(f"hour out of range: {hour}")
    if weather not in WEATHER:
        raise ValueError(f"unknown weather: {weather}")
    if activity not in ACTIVITIES:
        raise ValueError(f"unknown activity: {activity}")
    if activity_level not in ACTIVITY_LEVELS:
        raise ValueError(f"unknown activity_level: {activity_level}")

    row = pd.DataFrame([{
        "heart_rate": heart_rate,
        "time_of_day": bucket_hour(hour),
        "weather": weather,
        "activity": activity,
        "activity_level": activity_level,
    }])[FEATURES]

    model = _load()
    proba = model.predict_proba(row)[0]
    best = int(proba.argmax())
    return {
        "cluster": str(model.classes_[best]),
        "confidence": float(proba[best]),
        "low_confidence": bool(proba[best] < MIN_CONFIDENCE),
        "context": row.iloc[0].to_dict(),   # the sub-factors actually used (handy for the UI/logs)
        "probabilities": {str(c): float(p) for c, p in zip(model.classes_, proba)},
    }