"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Formation } from "@/types/formation";

export function useFormations(options?: {
  category?: string;
  level?: string;
  featured?: boolean;
  limit?: number;
  search?: string;
}) {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFormations = async () => {
      setLoading(true);
      setError(null);

      const supabase = createClient();
      let query = supabase
        .from("formations")
        .select("*")
        .eq("status", "publie")
        .order("sort_order", { ascending: true });

      if (options?.category) {
        query = query.eq("category_id", options.category);
      }
      if (options?.level) {
        query = query.eq("level", options.level);
      }
      if (options?.featured) {
        query = query.eq("is_featured", true);
      }
      if (options?.limit) {
        query = query.limit(options.limit);
      }
      if (options?.search) {
        query = query.ilike("title", `%${options.search}%`);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setFormations(data as Formation[]);
      }
      setLoading(false);
    };

    fetchFormations();
  }, [options?.category, options?.level, options?.featured, options?.limit, options?.search]);

  return { formations, loading, error };
}
