import joblib
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from pathlib import Path

try:                                   # inside the backend package (ml/)
    from .rf_classifier import ARTIFACT_DIR
except ImportError:                    # running this folder's scripts on their own
    from rf_classifier import ARTIFACT_DIR

AUDIO_FEATURES = ["danceability", "energy", "speechiness", "tempo", "valence"]
CLUSTER_NAMES = ["Calm & Mellow", "Intense & Fast-Paced", "Upbeat & Danceable"]

TOP_N = 1                           # 1 = always the best unplayed match (raise for variety)
MIN_POPULARITY = 80                 # preferred cutoff
FALLBACK_POPULARITY = (60, 40, 0)   # only used when nothing is left at the stricter cutoff
                                    # set to () for strict 80+ only (returns None when exhausted)

scaler = joblib.load(ARTIFACT_DIR / "scaler.joblib")
kmeans = joblib.load(ARTIFACT_DIR / "kmeans.joblib")


def _default_csv():
    """Find the dataset next to this file (ml/data/ or ml/), else in the working folder."""
    here = Path(__file__).parent
    for candidate in (here / "data" / "cleaned_dataset.csv", here / "cleaned_dataset.csv"):
        if candidate.exists():
            return candidate
    return Path("cleaned_dataset.csv")


def load_songs(path=None):
    """Load songs, remove repeats, scale features, and tag each song with its K-means cluster."""
    df = pd.read_csv(path or _default_csv())
    df = df.dropna(subset=["track_name", "artists"])
    df = df.drop_duplicates(subset=["track_name", "artists", "duration_ms",
                                    "danceability", "energy", "tempo"])
    df = df.drop_duplicates(subset=["track_id"]).reset_index(drop=True)
    vectors = scaler.transform(df[AUDIO_FEATURES])
    df["cluster"] = kmeans.predict(pd.DataFrame(vectors, columns=AUDIO_FEATURES))
    return df, vectors


def recommend(probs, songs, vectors, played_ids=(), top_n=TOP_N, rng=None):
    """probs = classifier percentages in order [Calm, Intense, Upbeat].

    Uses only the predicted (highest-probability) cluster: songs are ranked by cosine
    similarity to that cluster's centre, and one of the best matches is picked at random.
    Prefers popularity >= MIN_POPULARITY and only relaxes the cutoff (FALLBACK_POPULARITY)
    when no unplayed song is left at the stricter level.
    Returns None when the cluster has no eligible songs left at all.
    """
    rng = rng or np.random.default_rng()

    # 1. the predicted cluster
    cluster_idx = int(np.argmax(probs))

    # 2. cosine similarity of every song to the centre of that cluster (no blending)
    target = kmeans.cluster_centers_[cluster_idx]
    score = cosine_similarity(vectors, target.reshape(1, -1)).ravel()

    # 3. songs from that cluster, not already played, at the strictest popularity that has any left
    in_cluster = songs["cluster"].values == cluster_idx
    unplayed = ~songs["track_id"].isin(played_ids).values
    popularity = songs["popularity"].values

    for cutoff in (MIN_POPULARITY, *FALLBACK_POPULARITY):
        allowed = in_cluster & unplayed & (popularity >= cutoff)
        if allowed.any():
            break
    else:
        return None  # nothing eligible left in this cluster

    masked = np.where(allowed, score, -np.inf)

    # 4. take the best-matching songs and pick one at random
    best = np.argsort(masked)[-top_n:]
    best = best[np.isfinite(masked[best])]
    idx = rng.choice(best)

    song = songs.iloc[idx].copy()
    song["score"] = score[idx]
    song["popularity_cutoff"] = cutoff   # log this to report how often the fallback was needed
    return song