export type UserLevel = "debutant" | "expert" | "mentor";

/**
 * Determines the user's level based on the number of completed formations.
 */
export function determineLevel(formationCount: number): UserLevel {
  if (formationCount >= 10) return "mentor";
  if (formationCount >= 4) return "expert";
  return "debutant";
}

const LEVEL_MODIFIERS: Record<UserLevel, string> = {
  debutant: [
    "L'apprenant est debutant. Il decouvre la plateforme et les concepts de base.",
    "- Utilise un vocabulaire simple et accessible",
    "- Explique chaque terme technique",
    "- Donne beaucoup d'exemples concrets du quotidien",
    "- Propose des exercices simples et progressifs",
    "- Encourage fortement chaque progres",
    "- Evite de surcharger d'informations",
  ].join("\n"),

  expert: [
    "L'apprenant est de niveau avance. Il maitrise les fondamentaux.",
    "- Tu peux utiliser un vocabulaire technique",
    "- Propose des cas pratiques complexes et des mises en situation",
    "- Aborde les nuances et les cas limites",
    "- Encourage l'esprit critique et l'analyse",
    "- Fais des liens entre differents concepts",
    "- Propose des ressources complementaires avancees",
  ].join("\n"),

  mentor: [
    "L'apprenant est au niveau mentor. C'est un expert confirme.",
    "- Dialogue d'egal a egal, ton collegial",
    "- Aborde les sujets avec profondeur et precision",
    "- Discute des tendances et innovations",
    "- Propose des reflexions strategiques",
    "- Encourage le partage de connaissances",
    "- Suggere des pistes de contribution a la communaute",
  ].join("\n"),
};

/**
 * Returns the system prompt modifier for the given level.
 */
export function getSystemPromptModifier(level: UserLevel): string {
  return LEVEL_MODIFIERS[level];
}
