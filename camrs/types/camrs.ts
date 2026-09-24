export type DashboardContext = {
  heart_rate: number | null;
  heart_rate_time: string | null;
  activity_level: string; // Sedentary / Lightly Active / Moderately Active / Very Active
  weather: string | null;
  named_activity: string; // e.g. "Studying", "No Activity"
  degraded: boolean;
  updated_at: string | null;
};

export type Song = {
  title: string;
  artist: string;
  album_art?: string;
};
