import type { SubscriptionPlan } from "@/types/subscription";

export const PLANS: SubscriptionPlan[] = [
  {
    id: "formations-base",
    name: "Formations de base",
    price: 47,
    currency: "EUR",
    interval: "month",
    features: [
      "Formations fondamentales",
      "Support communautaire",
      "Certificats",
      "Mises a jour mensuelles",
    ],
    is_popular: false,
  },
  {
    id: "formations-avancees",
    name: "Formations avancees",
    price: 149,
    currency: "EUR",
    interval: "month",
    features: [
      "Tout le contenu de base",
      "Formations avancees exclusives",
      "Sessions Q&R mensuelles",
      "Ressources premium",
    ],
    is_popular: true,
  },
  {
    id: "masterclass",
    name: "Masterclass",
    price: 349,
    currency: "EUR",
    interval: "month",
    features: [
      "Tout le contenu avance",
      "Masterclass en direct",
      "Coaching semi-prive",
      "Acces prioritaire aux nouveautes",
    ],
    is_popular: false,
  },
  {
    id: "expertise",
    name: "Formule Expertise",
    price: 669,
    currency: "EUR",
    interval: "month",
    features: [
      "Acces total a toutes les formations",
      "Masterclass en direct",
      "Coaching semi-prive",
      "Acces prioritaire",
    ],
    is_popular: false,
  },
  {
    id: "coaching-ultime",
    name: "Coaching Ultime",
    price: 1997,
    currency: "EUR",
    interval: "one_time",
    features: [
      "Toutes les formations premium",
      "Formations specialisees",
      "Coaching individuel via Zoom",
      "Accompagnement personnalise",
    ],
    is_popular: false,
  },
];
