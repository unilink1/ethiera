export const SITE_NAME = "ETHIERA";
export const SITE_TAGLINE = "No Limits, Just Growth";
export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://ethiera.online";

export const LEVELS = {
  debutant: { label: "Debutant", color: "text-green-400", icon: "star" },
  intermediaire: { label: "Intermediaire", color: "text-blue-400", icon: "star" },
  avance: { label: "Avance", color: "text-orange-400", icon: "star" },
  expert: { label: "Expert", color: "text-red-400", icon: "star" },
} as const;

export const BADGE_STYLES = {
  premium: { label: "PREMIUM", bg: "bg-[#D4A532]/20", text: "text-[#D4A532]", border: "border-[#D4A532]/30" },
  gratuit: { label: "GRATUIT", bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30" },
  nouveau: { label: "NOUVEAU", bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/30" },
} as const;

export const SCREENSAVER_TIMEOUT_DEFAULT = 120;
