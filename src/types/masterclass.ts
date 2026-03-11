export interface Masterclass {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  coach_id: string | null;
  scheduled_at: string;
  duration_minutes: number | null;
  max_participants: number | null;
  created_at: string;
}

export interface MasterclassBooking {
  id: string;
  user_id: string;
  masterclass_id: string;
  status: string;
  created_at: string;
}
