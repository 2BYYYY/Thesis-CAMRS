import joblib
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from pathlib import Path

ARTIFACT_DIR = Path(__file__).parent / "artifacts"

AUDIO_FEATURES = ["danceability", "energy", "speechiness", "tempo", "valence"]
CLUSTER_NAMES = ["Calm & Mellow", "Intense & Fast-Paced", "Upbeat & Danceable"]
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


def recommend(probs, songs, vectors, played_ids=()):
    """probs = classifier percentages in order [Calm, Intense, Upbeat].

    Uses only the predicted (highest-probability) cluster and picks the unplayed song
    closest (cosine similarity) to that cluster's centre. Prefers popularity >=
    MIN_POPULARITY and relaxes the cutoff (FALLBACK_POPULARITY) when nothing is left at
    the stricter level, so the whole cluster gets played before anything repeats.
    Returns None when every song in the cluster has been played.
    """

    # index of the biggest probability = the predicted cluster
    cluster_idx = int(np.argmax(probs))

    # the cluster's center
    target = kmeans.cluster_centers_[cluster_idx]
    # score = how close each song is to that center (higher = closer)
    score = cosine_similarity(vectors, target.reshape(1, -1)).ravel()

    in_cluster = songs["cluster"].values == cluster_idx
    # songs with False == False = True
    unplayed = songs["track_id"].isin(played_ids).values == False
    popularity = songs["popularity"].values

    # try 80+, then 60+, 40+, 0+; stop at the first tier that has songs left * unpacks them
    for cutoff in (MIN_POPULARITY, *FALLBACK_POPULARITY):
        allowed = in_cluster & unplayed & (popularity >= cutoff)
        if allowed.any():
            break
    else:
        return None

    # among allowed songs, pick the one with the highest score
    idx = int(np.argmax(np.where(allowed, score, -np.inf)))

    song = songs.iloc[idx].copy()
    song["score"] = score[idx]
    song["popularity_cutoff"] = cutoff 
    return song