export interface Coach {
  id: string;
  name: string;
  photo_url: string | null;
  specialty: string | null;
  bio: string | null;
  available_slots: { day: string; times: string[] }[];
  created_at: string;
}
