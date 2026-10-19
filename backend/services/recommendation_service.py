"""Picks a song for a context. Used by main.py (POST /recommend). No Spotify code in here.

Put this file in backend/services/. The ML files live in backend/ml/.
"""
import time

import joblib
import pandas as pd

from ml.rf_classifier import (MODEL_PATH, HR_ZONES, TIME_OF_DAY, WEATHER,
                              ACTIVITIES, ACTIVITY_LEVELS)
from ml.recommender import load_songs, recommend, CLUSTER_NAMES

PLAYED_WINDOW = 60 * 60   # don't repeat a song for 1 hour (seconds)

# the five context factors and their allowed labels (must match the training labels exactly)
VALID = {
    "hr_zone": HR_ZONES,
    "time_of_day": TIME_OF_DAY,
    "weather": WEATHER,
    "activity": ACTIVITIES,
    "activity_level": ACTIVITY_LEVELS,
}

_model = None
_songs = None
_vectors = None
_played: dict[str, float] = {}   # track_id -> time it was handed out


def load_ml():
    """Load the classifier and the song table once, at startup."""
    global _model, _songs, _vectors
    _model = joblib.load(MODEL_PATH)
    assert list(_model.classes_) == CLUSTER_NAMES, "classifier classes don't match cluster order"
    _songs, _vectors = load_songs()


def _recent_ids() -> set:
    """Track ids handed out within the last hour (older ones are forgotten)."""
    cutoff = time.time() - PLAYED_WINDOW
    for tid in [t for t, ts in _played.items() if ts < cutoff]:
        del _played[tid]
    return set(_played)


def recommend_for_context(ctx: dict):
    """Return the best unplayed song for this context as a dict, or None if the cluster has none left.

    The song is marked as played right away, so asking again (for example because Spotify
    could not play it) gives the next best song instead of the same one.
    """
    if _model is None:
        raise RuntimeError("Call load_ml() at startup before recommending.")

    ctx = {key: ctx[key] for key in VALID}          # keep only the five factors
    for key, allowed in VALID.items():              # a wrong label should fail loudly
        if ctx[key] not in allowed:
            raise ValueError(f"Bad {key}: {ctx[key]!r} (allowed: {allowed})")

    probs = _model.predict_proba(pd.DataFrame([ctx]))[0]
    song = recommend(probs, _songs, _vectors, played_ids=_recent_ids())
    if song is None:
        return None

    _played[song["track_id"]] = time.time()
    return {
        "track_id": song["track_id"],
        "track_name": song["track_name"],
        "artists": song["artists"],
        "track_genre": song["track_genre"],
        "cluster": CLUSTER_NAMES[int(song["cluster"])],
        "score": round(float(song["score"]), 3),
        "cluster_probs": dict(zip(CLUSTER_NAMES, probs.round(2).tolist())),
    }