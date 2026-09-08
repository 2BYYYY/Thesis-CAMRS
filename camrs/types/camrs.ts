export type DashboardContext = {
  heart_rate: number | null;
  activity_level: string; // Sedentary / Lightly Active / Moderately Active / Very Active
  time_of_day: string;
  weather: string;
  activity: string; // user-named activity, e.g. "Studying", "No Activity"
};

export type Song = {
  title: string;
  artist: string;
  album_art?: string;
};
