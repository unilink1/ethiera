export type UserRole = "user" | "admin";

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  stripe_customer_id: string | null;
  subscription_plan: string | null;
  subscription_status: string;
  referral_code: string | null;
  referred_by: string | null;
  encrypted_api_key: string | null;
  api_key_hash: string | null;
  created_at: string;
  updated_at: string;
}
