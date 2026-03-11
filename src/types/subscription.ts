export type PaymentMethod = "stripe" | "btc" | "sol";
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: "month" | "one_time";
  features: string[];
  is_popular: boolean;
}

export interface Payment {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  stripe_payment_id: string | null;
  crypto_tx_hash: string | null;
  status: PaymentStatus;
  plan: string | null;
  created_at: string;
}
