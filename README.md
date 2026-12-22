# CAMRS: Context-Aware Music Recommendation System

CAMRS (shown in the app as **AlJaToGi**) picks your next Spotify song based on what you are doing right now. It reads your heart rate, activity level, local time, weather, and selected activity, predicts the type of music that fits, and adds a matching song to your Spotify queue shortly before the current one ends.

Because recommendations come from context instead of listening history, the system can recommend to a brand-new user. This addresses the *cold start* problem of traditional music recommenders.

This project was developed as an undergraduate thesis.

## Features

- **Automatic queueing:** queues one song about 45 seconds before the current track ends
- **Live context dashboard:** shows heart rate, activity level, time of day, weather, and the song now playing
- **Manual activity selection:** No Activity, Running, Walking, Workout, Driving, or Passenger
- **On/off toggle:** pauses recommendations without closing the app
- **No repeats:** a song is not recommended twice until the backend restarts
- **Automatic token refresh** for Spotify and Google Health

## How it works

```mermaid
flowchart LR
    GH[Google Health<br/>heart rate, time, activity level] --> N
    OW[OpenWeather<br/>current weather] --> N
    U[User<br/>selected activity] --> N
    N[Next.js app<br/>dashboard + API routes] -->|context| F[FastAPI<br/>ML service]
    F -->|song| N
    N <-->|now playing / queue| S[Spotify]
```

1. The dashboard checks Spotify for the current song every 5 seconds.
2. About 45 seconds before the song ends, the Next.js server gathers fresh context and converts it to labels.
3. The FastAPI service receives the labels. A **Random Forest** classifier predicts one of three music clusters.
4. From that cluster, the service picks the unplayed song closest to the cluster's center by **cosine similarity**. It prefers songs with a popularity of 80 or higher, then relaxes the cutoff to 60, 40, and 0 as songs run out.
5. The Next.js server adds the song to the Spotify queue.

### Context labels

| Factor | Source | Labels |
| --- | --- | --- |
| Heart rate zone | Google Health | Light (below 114 bpm), Moderate (114–134), Vigorous (135–159), Peak (160 and above) |
| Time of day | Google Health (time of the heart rate reading) | Morning (before 12:00), Afternoon (12:00–17:59), Evening (18:00 onward) |
| Activity level | Google Health | Sedentary, Lightly Active, Moderately Active, Very Active |
| Weather | OpenWeather | Thunderstorm, Drizzle, Rain, Clear, Clouds |
| Activity | Selected by the user | No Activity, Walking, Running, Workout, Driving, Passenger |

Light rain is treated as Clear.

### Music clusters

Songs were grouped with **K-means** (k = 3) on five scaled audio features: danceability, energy, speechiness, tempo, and valence. The dataset has 80,968 unique songs across 110 genres.

| Cluster | Songs | Mean energy | Mean tempo (BPM) | Mean valence |
| --- | ---: | ---: | ---: | ---: |
| Intense & Fast-Paced | 24,607 | 0.82 | 144 | 0.35 |
| Upbeat & Danceable | 34,708 | 0.70 | 117 | 0.67 |
| Calm & Mellow | 21,653 | 0.34 | 106 | 0.27 |

The trained models are included in `backend/ml/artifacts/`, so no training is needed to run the system. The training code is not part of this repository.

## Tech stack

| Part | Technologies |
| --- | --- |
| Frontend and API routes | Next.js 16, React 19, TypeScript, Tailwind CSS 4, SWR |
| ML service | Python 3.14, FastAPI, scikit-learn 1.9, pandas, NumPy |
| External APIs | Spotify Web API, Google Health API, OpenWeather |
| Deployment | Docker Compose |

## Getting started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose, **or** Python 3.14, Node.js 20.9+, and pnpm 10
- A **Spotify Premium** account (required to add songs to the queue) and a [Spotify developer app](https://developer.spotify.com/dashboard)
- A Google Cloud project with the [Google Health API](https://developers.google.com/health) enabled, and an account with heart rate and activity level data
- An [OpenWeather](https://openweathermap.org/api) API key

### 1. Clone the repository

```bash
git clone https://github.com/2BYYYY/Thesis-CAMRS.git
cd Thesis-CAMRS
```

### 2. Set the environment variables

Create `camrs/.env.local`:

```env
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REFRESH_TOKEN=

GOOGLE_HEALTH_CLIENT_ID=
GOOGLE_HEALTH_CLIENT_SECRET=
GOOGLE_HEALTH_REFRESH_TOKEN=

OPEN_WEATHER_KEY=
LAT=
LON=
```

`LAT` and `LON` are the coordinates used for the weather. The ML service needs no environment variables.

The app has no login page, so obtain both refresh tokens beforehand by completing each provider's OAuth authorization code flow:

- **Spotify:** request the `user-read-currently-playing` and `user-modify-playback-state` scopes. See the [authorization guide](https://developer.spotify.com/documentation/web-api/tutorials/code-flow).
- **Google Health:** request read access to heart rate and activity level. See the [list of scopes](https://developers.google.com/health/scopes).

Never commit this file. It is already ignored by git.

### 3. Run the system

#### Option A: Docker

The frontend image expects a `camrs/public` folder, which git does not keep because it is empty. Create it once, then start both services:

```bash
mkdir -p camrs/public
docker compose up --build
```

In Windows PowerShell, use `mkdir camrs/public` if the folder does not exist yet.

#### Option B: Without Docker

Start the ML service:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

In a second terminal, start the frontend:

```bash
cd camrs
pnpm install
pnpm dev
```

The frontend looks for the ML service at `http://localhost:8000`. To use another address, set `FASTAPI_URL` in `camrs/.env.local`.

### 4. Use it

1. Play a song on any Spotify device.
2. Open <http://localhost:3000> and **keep the tab open**, since the page triggers each recommendation.
3. Choose your current activity and leave the toggle on.

## API reference

### ML service (port 8000)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Checks that the service is running |
| POST | `/recommender` | Returns the next song for a context |

Interactive documentation is available at <http://localhost:8000/docs>.

Example request to `/recommender`:

```json
{
  "hr_zone": "Vigorous",
  "time_of_day": "Morning",
  "weather": "Clear",
  "activity": "Running",
  "activity_level": "Very Active"
}
```

Example response:

```json
{
  "track_id": "0MnTkIEP4zZN1IUSu8MvIz",
  "track_name": "Tek It - Sped Up",
  "artists": "Cafuné",
  "track_genre": "indie",
  "popularity": 83,
  "cluster": "Intense & Fast-Paced",
  "score": 0.968,
  "cluster_probs": {
    "Calm & Mellow": 0.0,
    "Intense & Fast-Paced": 0.96,
    "Upbeat & Danceable": 0.04
  }
}
```

It returns `422` for a missing or unsupported label and `404` when every song in the predicted cluster has been played.

### Next.js routes (port 3000)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/context` | Gathers and returns the current context |
| POST | `/api/context` | Gets a recommendation and queues it on Spotify |
| GET | `/api/now-playing` | Returns the song currently playing |
| GET, POST | `/api/activity` | Reads or sets the selected activity |
| GET, POST | `/api/toggle` | Reads or sets automatic queueing |

## Project structure

```text
├── backend/                  ML service
│   ├── main.py               FastAPI app and endpoints
│   ├── checker.py            Prints the average features of each cluster
│   ├── services/             Context validation and song selection
│   └── ml/
│       ├── recommender.py    Clustering and similarity ranking
│       ├── artifacts/        Trained scaler, K-means, and Random Forest
│       └── data/             Song dataset
├── camrs/                    Next.js app
│   ├── app/                  Dashboard page and API routes
│   ├── components/dashboard/ UI components
│   ├── hooks/                Polling, toggle, and queue timing
│   ├── lib/server/           API clients, tokens, and in-memory state
│   └── types/                Shared types
└── docker-compose.yml
```

## Limitations

- **Single user:** the server uses one set of Spotify and Google credentials, and has no login.
- **In-memory state:** the selected activity, toggle, and played songs reset when the services restart.
- **Fixed location:** weather comes from the coordinates in `.env.local`, not the user's live location.
- **Unsupported weather:** conditions outside the five trained labels, such as Mist, Haze, or Snow, are rejected, so no song is queued.
- **Required data:** no song is queued if the weather or activity level is unavailable.
