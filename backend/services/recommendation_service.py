"""Picks a song for a context. Used by main.py (POST /recommender). No Spotify code in here.

Put this file in backend/services/. The ML files live in backend/ml/.
"""
import joblib
import pandas as pd
import numpy as np
from ml.recommender import load_songs, recommend, CLUSTER_NAMES, ARTIFACT_DIR

MODEL_PATH = ARTIFACT_DIR / "context_rf.joblib"

# the five context factors and their allowed labels (must match the training labels exactly)
VALID = {
    "hr_zone": ["Light", "Moderate", "Vigorous", "Peak"],
    "time_of_day": ["Morning", "Afternoon", "Evening"],
    "weather": ["Thunderstorm", "Drizzle", "Rain", "Clear", "Clouds"],
    "activity": ["No Activity", "Walking", "Running", "Workout", "Driving", "Passenger"],
    "activity_level": ["Sedentary", "Lightly Active", "Moderately Active", "Very Active"],
}

_model = None
_songs = None
_vectors = None
_played: set[str] = set()   # every track_id handed out; never expires

def load_ml():
    """Load the classifier and the song table once, at startup."""
    global _model, _songs, _vectors
    _model = joblib.load(MODEL_PATH)
    assert set(_model.classes_) == set(CLUSTER_NAMES), "classifier classes don't match cluster names"
    _songs, _vectors = load_songs()


def recommend_for_context(ctx: dict):
    """Return the best unplayed song for this context as a dict, or None if the cluster has none left.
    The song is marked as played right away, so it never comes back, and asking again gives the next best song in the cluster.
    Ang aton lang goal is to give the users the most popular songs that that is near from the classified cluster.
    """
    if _model is None:
        raise RuntimeError("Call load_ml() at startup before recommending.")

    ctx = {key: ctx[key] for key in VALID}
    
    for key, allowed in VALID.items():
        if ctx[key] not in allowed:
            raise ValueError(f"Bad {key}: {ctx[key]!r} (allowed: {allowed})")

    probs = _model.predict_proba(pd.DataFrame([ctx]))[0]
    best_name = str(_model.classes_[int(np.argmax(probs))])
    song = recommend(CLUSTER_NAMES.index(best_name), _songs, _vectors, played_ids=_played)
    if song is None:
        return None

    _played.add(song["track_id"])
    return {
        "track_id": song["track_id"],
        "track_name": song["track_name"],
        "artists": song["artists"],
        "track_genre": song["track_genre"],
        "popularity": int(song["popularity"]),
        "cluster": CLUSTER_NAMES[int(song["cluster"])],
        "score": round(float(song["score"]), 3),
        "cluster_probs": dict(zip(map(str, _model.classes_), probs.round(2).tolist())),
    }