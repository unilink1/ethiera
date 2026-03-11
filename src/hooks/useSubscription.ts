"use client";

import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";

interface UseSubscriptionReturn {
  plan: string | null;
  status: string;
  isActive: boolean;
  isPremium: boolean;
  loading: boolean;
}

const ACTIVE_STATUSES = ["active", "trialing"];

export function useSubscription(): UseSubscriptionReturn {
  const { profile, loading } = useAuth();

  return useMemo(() => {
    if (!profile) {
      return {
        plan: null,
        status: "inactive",
        isActive: false,
        isPremium: false,
        loading,
      };
    }

    const plan = profile.subscription_plan;
    const status = profile.subscription_status;
    const isActive = ACTIVE_STATUSES.includes(status);
    const isPremium = isActive && plan !== null && plan !== "free";

    return {
      plan,
      status,
      isActive,
      isPremium,
      loading,
    };
  }, [profile, loading]);
}
