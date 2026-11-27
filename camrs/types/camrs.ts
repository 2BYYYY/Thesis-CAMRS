export type DashboardContext = {
  googlehealth_B: number | null;
  googlehealth_T: string | null;
  googlehealth_AL: string | null;
  openweather_W: string | null;
  camrs_A: Activity | null;
  degraded: boolean;
};
 
export type Song = {
  title: string;
  artist: string;
  album_art?: string;
  id?: string;
  duration_ms?: number;
  progress_ms?: number;
  is_playing?: boolean;
};

export const Activity_Options = [
  "No Activity", 
  "Running",
  "Walking",
  "Workout",
  "Driving",
  "Passenger",
] as const;

export type Activity = (typeof Activity_Options)[number];