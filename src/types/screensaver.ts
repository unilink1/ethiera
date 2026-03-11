export type ScreensaverType = "image" | "video";

export interface ScreensaverImage {
  id: string;
  image_url: string;
  title: string | null;
  sort_order: number;
  active: boolean;
  type: ScreensaverType;
  duration_seconds: number;
  created_at: string;
}
