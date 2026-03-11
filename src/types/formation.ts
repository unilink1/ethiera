export type FormationLevel = "debutant" | "intermediaire" | "avance" | "expert";
export type FormationBadge = "premium" | "gratuit" | "nouveau";
export type FormationStatus = "brouillon" | "publie" | "archive";

export interface Formation {
  id: string;
  title: string;
  slug: string;
  description_short: string | null;
  description_long: string | null;
  image_url: string | null;
  category_id: string | null;
  level: FormationLevel | null;
  duration_minutes: number | null;
  badge: FormationBadge | null;
  status: FormationStatus;
  coach_id: string | null;
  price_individual: number | null;
  rating_avg: number;
  rating_count: number;
  sort_order: number;
  is_featured: boolean;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: string;
  formation_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration_minutes: number | null;
  sort_order: number;
  documents: { name: string; url: string; type: string }[];
  created_at: string;
}
