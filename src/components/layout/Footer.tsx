"use client";

import { Star } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#2A2A2A] bg-[#0A0A0A] px-6 py-6">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 fill-[#D4A532] text-[#D4A532]" />
          <span className="font-display text-sm font-semibold tracking-wider text-white/60">
            ETHIERA
          </span>
        </div>
        <p className="font-body text-xs text-white/30">
          &copy; {year} ETHIERA. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
