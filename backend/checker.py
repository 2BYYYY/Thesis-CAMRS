from ml.recommender import load_songs
songs, _ = load_songs()
print(songs.groupby("cluster")[["energy", "tempo", "valence"]].mean())