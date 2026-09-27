export type DashboardContext = {
  googlehealth_B: number | null;
  googlehealth_T: string | null;
  googlehealth_AL: string | null;
  openweather_W: string | null;
  camrs_A: string | null;
  degraded: boolean;
};

export type Song = {
  title: string;
  artist: string;
  album_art?: string;
};
