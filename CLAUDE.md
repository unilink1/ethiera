# CLAUDE.md — ETHIERA

## Identité du projet

**Nom :** ETHIERA
**Tagline :** "No Limits, Just Growth"
**Domaine :** Plateforme premium de formations, coaching et masterclass en ligne
**Concept :** Un site web ultra-moderne qui masque totalement l'infrastructure technique. L'utilisateur vit une EXPÉRIENCE immersive, pas une "application". Inspiration : Netflix x Masterclass x Apple. Le back-office admin est invisible pour l'utilisateur final.
**Propriétaire :** Jean Lourenco (admin unique, accès total depuis n'importe où)
**Stack :** Next.js 14+ (App Router) + Supabase (PostgreSQL + Auth + Storage) + Tailwind CSS + Framer Motion + Stripe + Crypto payments (BTC/SOL)

---

## Philosophie fondamentale

> **ETHIERA n'est PAS une application. ETHIERA n'est PAS un SaaS visible.**
> C'est un site web cinématique, immersif, ultra-fluide, où chaque transition est animée, chaque interaction est un plaisir, et l'infrastructure technique est INVISIBLE.
> L'utilisateur ne clique jamais sur un "dashboard". Il navigue dans une expérience.
> Le back-office admin (Jean Lourenco) gère TOUT depuis un dashboard caché, accessible uniquement via URL sécurisée.

---

## Architecture technique

### Stack frontend
- **Next.js 14+** App Router (SSR + ISR pour le SEO et la performance)
- **Tailwind CSS** avec configuration custom (palette noir/or Ethiera)
- **Framer Motion** pour TOUTES les animations (page transitions, scroll reveals, hover effects, micro-interactions)
- **GSAP** pour les animations complexes (parallax, scroll-triggered, timelines cinématiques)
- **Lenis** pour le smooth scroll ultra-fluide
- **Swiper.js** pour les carrousels de formations
- **React Player** pour l'intégration vidéo
- **Lucide React** pour les icônes

### Stack backend (invisible)
- **Supabase** : Auth, PostgreSQL, Storage (vidéos, images, documents), Realtime
- **Supabase Edge Functions** pour la logique métier
- **Stripe** pour les paiements CB (abonnements récurrents)
- **Intégration crypto** : BTCPay Server (BTC) + Solana Pay (SOL)
- **Resend** pour les emails transactionnels
- **Uploadthing** ou Supabase Storage pour l'upload média admin

### Infrastructure
- **Vercel** pour le déploiement (Edge Network, preview deployments)
- **Supabase Cloud** pour la base de données et l'auth
- **Cloudflare** pour le CDN et la protection DDoS
- **Domaine :** ethiera.online (ou variante confirmée par Jean)

---

## Design System — Identité visuelle

### Palette de couleurs
```css
:root {
  /* Fondations */
  --bg-primary: #0A0A0A;          /* Noir profond, fond principal */
  --bg-secondary: #111111;         /* Noir légèrement plus clair, cards */
  --bg-tertiary: #1A1A1A;          /* Surfaces élevées, sidebar */
  --bg-hover: #222222;             /* Hover states */

  /* Or Ethiera */
  --gold-primary: #D4A532;         /* Or principal, titres, accents */
  --gold-light: #E8C547;           /* Or clair, hover, highlights */
  --gold-dark: #B8860B;            /* Or foncé, pressed states */
  --gold-glow: rgba(212, 165, 50, 0.15); /* Glow effects */

  /* Texte */
  --text-primary: #FFFFFF;         /* Titres, texte important */
  --text-secondary: #A0A0A0;       /* Descriptions, sous-titres */
  --text-muted: #666666;           /* Texte tertiaire, metadata */

  /* Bordures */
  --border-default: #2A2A2A;       /* Bordures subtiles */
  --border-gold: rgba(212, 165, 50, 0.3); /* Bordures dorées */
  --border-gold-strong: #D4A532;   /* Bordures dorées actives */

  /* Status */
  --success: #4CAF50;
  --warning: #FF9800;
  --error: #F44336;
  --premium-badge: #D4A532;
}
```

### Typographie
```css
/* Font principale : Playfair Display (titres) + Source Sans Pro ou DM Sans (corps) */
/* OU : Cormorant Garamond (titres) + Outfit (corps) */
/* JAMAIS : Inter, Roboto, Arial, system fonts */

--font-display: 'Playfair Display', serif;    /* Titres, noms de formation */
--font-body: 'DM Sans', sans-serif;           /* Corps de texte, UI */
--font-accent: 'Space Mono', monospace;        /* Tags, badges, metadata */
```

### Animations obligatoires
- **Page transitions** : fade + slide vertical (300ms ease-out)
- **Scroll reveal** : éléments apparaissent avec stagger (opacity 0→1, translateY 30px→0)
- **Cards hover** : scale 1.02, border glow doré, ombre élevée
- **Images hover** : zoom lent (scale 1.05 sur 400ms), overlay gradient
- **Sidebar** : slide-in/out avec backdrop blur
- **Boutons CTA** : gradient shimmer effect au hover
- **Chargement** : skeleton screens animés (pulse), JAMAIS de spinner basique
- **Carrousels** : inertie naturelle, snap magnétique
- **Mode veille** : crossfade entre images publicitaires (transition 1.5s)

### Règles de design absolues
1. **JAMAIS de fond blanc**. Tout est sombre (noir, gris très foncé).
2. **JAMAIS de design "dashboard"** visible pour l'utilisateur. Pas de tables, pas de stats, pas de sidebar admin.
3. **JAMAIS de design générique AI**. Chaque page doit sembler conçue par un directeur artistique.
4. **Backgrounds texturés** : grain subtil, gradients mesh, patterns géométriques discrets.
5. **Espacement généreux** : le contenu respire. Padding minimum 24px sur mobile, 48px+ sur desktop.
6. **Images : ratio cinématique** (16:9 ou 21:9) pour les bannières, 4:3 pour les cards de formation.
7. **Coins arrondis** : 12px pour les cards, 8px pour les boutons, 16px pour les modales.
8. **Ombres** : uniquement des ombres dorées subtiles sur les éléments premium.

---

## Structure du site (côté utilisateur)

### Navigation — Sidebar gauche (rétractable en icônes)

```
ETHIERA (logo + étoile dorée)
─────────────────────────────
👤 [Nom utilisateur]
   [email]
   ▾ (switcher comptes)
─────────────────────────────
🏠 Accueil
🔍 Rechercher
📚 Mes Formations
📂 Catégories
🔥 Nouveautés & Tendances
⭐ Formations Premium
🎬 Coaching & Masterclass
📋 Ma Liste
👤 Mon Compte
⚙️ Paramètres
─────────────────────────────
v1.0
```

### Pages du site

#### 1. PAGE D'ACCUEIL
```
[Hero cinématique plein écran]
  - Background : image/vidéo immersive avec overlay gradient noir
  - Titre : "ETHIERA" en Playfair Display, doré, très grand
  - Sous-titre : "Rejoignez le cercle privilégié des leaders qui façonnent l'avenir"
  - Barre de recherche : glassmorphism, placeholder "Rechercher une formation..."
  - CTA : "Découvrir l'excellence" (bordure dorée, hover shimmer)

[Niveaux d'expertise]
  - 3 icônes circulaires dorées avec bordures animées
  - ⭐ Débutant (3 formations) | 🏅 Expert (10 formations) | ⏱ Mentor (50 formations)

[Formations à la une]
  - Carrousel horizontal (3 cards visibles)
  - Chaque card : image 16:9, badges (PREMIUM, Expert, Avancé, Intermédiaire)
  - Tag catégorie (Finance, Business, etc.), titre, note ⭐, durée ⏱
  - Hover : bouton "Aperçu" apparaît en overlay

[Section recommandations personnalisées]
  - "Pour vous" basé sur l'historique (si connecté)

[Popup parrainage]
  - "Partage & Économise" : QR Code de parrainage
  - Boutons "Télécharger" et "Partager"
```

#### 2. RECHERCHER
```
- Barre de recherche pleine largeur
- Résultats en grille 3 colonnes
- Cards : image, badge catégorie, titre, durée
- Filtres : catégorie, niveau, durée, note
- Recherche en temps réel (debounce 300ms)
```

#### 3. MES FORMATIONS
```
- Tabs : "En cours" | "Terminées"
- Cards horizontales : image, titre, catégorie, barre de progression %, durée
- Badge progression en orange/doré
- Bouton "Reprendre" ou "Revoir"
```

#### 4. CATÉGORIES
```
- Liste par catégorie : Business, Finance, Immobilier, Crypto, Marketing...
- Chaque catégorie = titre doré + grille de formations
- Scroll infini ou pagination
```

#### 5. NOUVEAUTÉS & TENDANCES
```
- Grille 3 colonnes des formations les plus récentes/populaires
- Hover : bouton "Aperçu" en overlay
- Badges : durée, catégorie
```

#### 6. FORMATIONS PREMIUM (page pricing)
```
[Sélecteur de paiement]
  - Tabs : Carte bancaire | Bitcoin (BTC) | Solana (SOL)
  - Dropdown : "Toutes les offres"

[5 paliers d'abonnement]

| Plan | Prix | Inclut |
|------|------|--------|
| **Formations de base** | 47€/mois | Formations fondamentales, support communautaire, certificats, mises à jour mensuelles |
| **Formations avancées** (PLUS POPULAIRE) | 149€/mois | Tout le contenu de base, formations avancées exclusives, sessions Q&R mensuelles, ressources premium |
| **Masterclass** | 349€/mois | Tout le contenu avancé, masterclass en direct, coaching semi-privé, accès prioritaire aux nouveautés |
| **Formule Expertise** | 669€/mois | Accès total à toutes les formations, masterclass en direct, coaching semi-privé, accès prioritaire |
| **Coaching Ultime** | 1997€ (one-time) | Toutes les formations premium, formations spécialisées, coaching individuel via Zoom, accompagnement personnalisé |

- Chaque card : bordure dorée, bouton "Choisir cette offre"
- Plan populaire : badge "Plus populaire" doré
- Footer : "Sans engagement - Annulation à tout moment"
- Section paiement sécurisé : icônes CB + BTC + SOL
```

#### 7. COACHING & MASTERCLASS
```
[Prochaines Masterclass]
  - Cards : image, titre, formateur (nom + photo), date, bouton "Réserver ma place" (doré)

[Réserver un Coach]
  - Cards formateurs : photo, nom, spécialité, créneaux horaires disponibles
  - Sélecteur de date (calendrier)
  - Bouton "Réserver une session"
```

#### 8. MA LISTE
```
- Formations bookmarkées par l'utilisateur
- Cards détaillées : image, titre, catégorie, progression %, dernière session
- Notes personnelles modifiables
- Boutons "Reprendre" / "Revoir"
- Suppression (icône poubelle)
```

#### 9. MON COMPTE
```
[Tabs : Profil | Abonnement | Préférences]

Profil :
  - Nom complet, email
  - Bouton "Sauvegarder les modifications"

Abonnement :
  - Plan actuel affiché
  - Bouton "Gérer l'abonnement" → Stripe Customer Portal

Préférences :
  - Préférences de notification
  - Clé API personnelle (pour l'agent GPT conversationnel)
    → Champ masqué par défaut (•••••••)
    → Bouton "Afficher" avec re-authentification
    → Stockage : chiffré AES-256-GCM côté serveur
    → La clé n'est JAMAIS loguée, JAMAIS exposée en clair dans le réseau
    → Transmission : HTTPS uniquement, pas de cache navigateur
    → Côté serveur : variable d'environnement chiffrée, accès uniquement via Edge Function authentifiée
```

#### 10. AGENT CONVERSATIONNEL GPT (lien dans l'app)
```
- Accessible depuis un bouton flottant ou un lien dans la sidebar
- Interface chatbot immersive (style ChatGPT mais noir/or Ethiera)
- Fonctionnel UNIQUEMENT si l'utilisateur a :
  1. Un abonnement actif (vérifié côté serveur)
  2. Sa clé API insérée dans ses préférences
- L'agent utilise la clé API de l'utilisateur pour appeler Claude/OpenAI
- Le serveur Ethiera agit comme PROXY sécurisé :
  → Reçoit la requête utilisateur
  → Déchiffre la clé API côté serveur
  → Appelle l'API LLM
  → Retourne la réponse
  → La clé ne transite JAMAIS côté client
- Niveaux de formation progressifs : l'agent adapte son niveau selon le parcours de l'utilisateur
  → Débutant : explications simples, analogies, quiz basiques
  → Expert : concepts avancés, cas pratiques, analyses
  → Mentor : stratégie, vision, mentoring personnalisé
- L'agent connaît le contexte des formations suivies par l'utilisateur
```

---

## Mode veille — Écran publicitaire rotatif

### Concept
Quand l'utilisateur est inactif pendant X secondes (configurable dans l'admin, défaut 120s), le site passe en **mode veille** : un écran plein écran affichant des publicités/images en rotation avec des transitions cinématiques.

### Comportement
```
[Utilisateur actif] → Timer d'inactivité démarre
    ↓ (120 secondes sans interaction souris/clavier/touch)
[Mode veille activé]
    ↓
[Écran plein écran : rotation d'images/pubs]
    - Crossfade entre images (transition 2s ease-in-out)
    - Durée par image : configurable (défaut 8 secondes)
    - Boucle infinie
    - Overlay léger avec logo Ethiera en bas
    ↓ (clic, touche, mouvement souris)
[Retour instantané à la dernière page visitée]
```

### Phase 2 (future)
- Remplacement des images statiques par des **clips vidéo courts** (15-30s)
- Transitions entre vidéos avec fondu
- Audio optionnel (muet par défaut)

### Admin
- Upload des images/vidéos de veille depuis le dashboard admin
- Ordre de rotation drag & drop
- Activation/désactivation par image
- Timer d'inactivité configurable
- Preview du mode veille dans l'admin

---

## Dashboard Admin — Back-office caché

### Accès
- **URL :** `https://ethiera.online/admin` (ou route masquée `/ctrl`)
- **Auth :** Jean Lourenco uniquement (email + mot de passe + 2FA TOTP)
- **Rôle :** superadmin (aucun autre admin prévu pour l'instant)
- **Accessible depuis n'importe où** (responsive, fonctionne sur mobile)

### Sections du dashboard admin

#### A. Gestion des formations
```
- CRUD complet : créer, modifier, supprimer, dupliquer une formation
- Champs par formation :
  → Titre
  → Description courte + description longue (Markdown)
  → Image de couverture (upload)
  → Catégorie (sélection ou création)
  → Niveau : Débutant | Intermédiaire | Avancé | Expert
  → Durée totale
  → Badge : PREMIUM | GRATUIT | NOUVEAU
  → Statut : brouillon | publié | archivé
  → Formateur (nom, photo, bio)
  → Chapitres/modules (ordre drag & drop)
    → Chaque chapitre : titre, description, vidéo (URL ou upload), durée, documents joints
  → Lien vidéo ou embed (YouTube, Vimeo, upload direct)
  → Prix individuel (si achat hors abonnement)
  → Tags pour la recherche
- Vue tableau avec filtres et recherche
- Preview : voir la formation côté utilisateur sans publier
```

#### B. Gestion des liens et contenus
```
- Tous les liens affichés sur le site sont éditables depuis l'admin
- Liens des formations, liens externes, liens des masterclass
- Boutons CTA : texte et URL modifiables
- Sections de la page d'accueil : titres, sous-titres, images modifiables
```

#### C. Gestion des vidéos
```
- Upload vidéo (Supabase Storage ou lien externe)
- Associer une vidéo à une formation/chapitre
- Supprimer, remplacer
- Statistiques de visionnage (durée moyenne, taux de complétion)
```

#### D. Gestion du mode veille (écran publicitaire)
```
- Upload images publicitaires
- Ordre de rotation (drag & drop)
- Activer/désactiver chaque image
- Timer d'inactivité (secondes)
- Preview du mode veille
- Phase 2 : upload clips vidéo courts
```

#### E. Gestion des abonnements et paiements
```
- Vue des abonnés actifs (sync Stripe)
- Revenus : MRR, total, par plan
- Historique des paiements
- Paiements crypto : statuts BTC/SOL
- Coupons et promotions (création, expiration, usage)
```

#### F. Gestion des utilisateurs
```
- Liste des utilisateurs inscrits
- Détails : nom, email, plan, date inscription, dernière connexion
- Progression par formation
- Bloquer/débloquer un utilisateur
- Multi-comptes : un utilisateur peut avoir plusieurs profils (comme dans les maquettes)
```

#### G. Gestion des coachs et masterclass
```
- CRUD coachs : nom, photo, spécialité, bio, créneaux disponibles
- CRUD masterclass : titre, formateur, date/heure, image, description
- Réservations : liste des inscrits par session
```

#### H. Gestion de l'agent conversationnel GPT
```
- Activer/désactiver l'agent par plan d'abonnement
- Configurer le system prompt de l'agent
- Voir les logs de conversations (anonymisés)
- Configurer les niveaux de réponse par progression utilisateur
```

#### I. Analytics
```
- Visiteurs uniques, pages vues
- Formations les plus consultées
- Taux de complétion par formation
- Revenus par période
- Taux de conversion visiteur → abonné
```

---

## Sécurité

### Clé API utilisateur (agent GPT)
```
FLUX SÉCURISÉ :

1. L'utilisateur saisit sa clé API dans Mon Compte > Préférences
2. La clé est envoyée via HTTPS POST au serveur
3. Le serveur chiffre la clé avec AES-256-GCM (clé de chiffrement = variable d'environnement serveur)
4. La clé chiffrée est stockée dans Supabase (colonne `encrypted_api_key`)
5. Le hash de la clé (SHA-256, premiers 8 chars) est stocké pour affichage partiel ("sk-...a1b2")
6. Quand l'utilisateur utilise l'agent GPT :
   a. Le serveur vérifie l'authentification + l'abonnement actif
   b. Le serveur déchiffre la clé en mémoire (jamais écrite sur disque)
   c. Le serveur appelle l'API LLM avec la clé
   d. La réponse est retournée à l'utilisateur
   e. La clé déchiffrée est immédiatement libérée de la mémoire
7. La clé n'est JAMAIS :
   - Exposée dans le frontend
   - Loguée (ni serveur, ni Supabase, ni Vercel)
   - Mise en cache
   - Transmise à un tiers autre que le fournisseur LLM
   - Stockée en clair où que ce soit
```

### Auth générale
- **Supabase Auth** : email/mot de passe + magic link
- **Admin** : 2FA obligatoire (TOTP via Google Authenticator)
- **Sessions** : JWT avec refresh tokens, expiration 7 jours
- **Rate limiting** : sur toutes les routes API publiques
- **CORS** : domaine Ethiera uniquement
- **CSP** : Content Security Policy stricte
- **RLS** : Row Level Security Supabase activé sur TOUTES les tables

### Paiements crypto
- **BTC** : BTCPay Server self-hosted (pas de tiers, les fonds vont directement dans le wallet de Jean)
- **SOL** : Solana Pay, vérification on-chain des transactions
- **Webhook** : confirmation de paiement → activation automatique de l'abonnement

---

## Structure du projet

```
ethiera/
├── CLAUDE.md                    # CE FICHIER
├── next.config.ts
├── tailwind.config.ts           # Config custom Ethiera (couleurs, fonts, animations)
├── .env.local                   # Variables d'environnement (JAMAIS commité)
├── .env.example
├── public/
│   ├── fonts/                   # Playfair Display, DM Sans
│   ├── images/
│   │   ├── hero/                # Images hero page d'accueil
│   │   ├── formations/          # Thumbnails formations
│   │   ├── coaches/             # Photos formateurs
│   │   └── screensaver/         # Images mode veille
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── (site)/              # Routes publiques (layout avec sidebar)
│   │   │   ├── page.tsx                    # Accueil
│   │   │   ├── rechercher/page.tsx         # Recherche
│   │   │   ├── mes-formations/page.tsx     # Mes formations
│   │   │   ├── categories/page.tsx         # Catégories
│   │   │   │   └── [slug]/page.tsx         # Catégorie individuelle
│   │   │   ├── nouveautes/page.tsx         # Nouveautés & Tendances
│   │   │   ├── premium/page.tsx            # Abonnements Premium
│   │   │   ├── coaching/page.tsx           # Coaching & Masterclass
│   │   │   ├── ma-liste/page.tsx           # Ma Liste
│   │   │   ├── compte/page.tsx             # Mon Compte (Profil/Abo/Prefs)
│   │   │   ├── formation/[slug]/page.tsx   # Page formation individuelle
│   │   │   ├── formation/[slug]/[chapter]/page.tsx  # Lecture vidéo chapitre
│   │   │   └── agent/page.tsx              # Agent GPT conversationnel
│   │   ├── (auth)/              # Routes auth (layout minimal)
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── forgot-password/page.tsx
│   │   ├── admin/               # Dashboard admin (layout séparé)
│   │   │   ├── layout.tsx                  # Layout admin (sidebar admin, auth guard)
│   │   │   ├── page.tsx                    # Dashboard principal (analytics)
│   │   │   ├── formations/page.tsx         # CRUD formations
│   │   │   ├── formations/[id]/page.tsx    # Éditeur formation
│   │   │   ├── categories/page.tsx         # Gestion catégories
│   │   │   ├── videos/page.tsx             # Gestion vidéos
│   │   │   ├── screensaver/page.tsx        # Gestion mode veille
│   │   │   ├── users/page.tsx              # Gestion utilisateurs
│   │   │   ├── coaches/page.tsx            # Gestion coachs
│   │   │   ├── masterclass/page.tsx        # Gestion masterclass
│   │   │   ├── payments/page.tsx           # Paiements et abonnements
│   │   │   ├── agent-config/page.tsx       # Config agent GPT
│   │   │   ├── links/page.tsx              # Gestion des liens/contenus
│   │   │   └── analytics/page.tsx          # Analytics détaillées
│   │   ├── api/
│   │   │   ├── auth/[...supabase]/route.ts
│   │   │   ├── agent/chat/route.ts         # Proxy sécurisé agent GPT
│   │   │   ├── webhooks/stripe/route.ts
│   │   │   ├── webhooks/btcpay/route.ts
│   │   │   └── webhooks/solana/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                  # Composants UI de base (Button, Card, Input, Modal...)
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx              # Sidebar navigation principale
│   │   │   ├── SidebarCollapsed.tsx     # Sidebar mode icônes
│   │   │   ├── TopBar.tsx               # Barre supérieure (mobile)
│   │   │   └── Footer.tsx
│   │   ├── formations/
│   │   │   ├── FormationCard.tsx        # Card formation (grille)
│   │   │   ├── FormationCardHorizontal.tsx  # Card horizontale (Ma Liste)
│   │   │   ├── FormationCarousel.tsx    # Carrousel de formations
│   │   │   ├── FormationPlayer.tsx      # Lecteur vidéo formation
│   │   │   ├── ProgressBar.tsx          # Barre de progression
│   │   │   └── ChapterList.tsx          # Liste des chapitres
│   │   ├── pricing/
│   │   │   ├── PricingCard.tsx          # Card plan tarifaire
│   │   │   ├── PaymentMethodSelector.tsx # CB | BTC | SOL
│   │   │   └── CryptoPayment.tsx        # Interface paiement crypto
│   │   ├── coaching/
│   │   │   ├── CoachCard.tsx            # Card formateur
│   │   │   ├── MasterclassCard.tsx      # Card masterclass
│   │   │   ├── BookingCalendar.tsx      # Calendrier réservation
│   │   │   └── TimeSlotPicker.tsx       # Sélecteur créneaux
│   │   ├── agent/
│   │   │   ├── ChatInterface.tsx        # Interface chatbot
│   │   │   ├── ChatMessage.tsx          # Bulle de message
│   │   │   └── ApiKeyInput.tsx          # Input sécurisé clé API
│   │   ├── screensaver/
│   │   │   ├── ScreenSaver.tsx          # Composant mode veille
│   │   │   └── InactivityDetector.tsx   # Détecteur d'inactivité
│   │   ├── referral/
│   │   │   └── ReferralModal.tsx        # Popup parrainage + QR Code
│   │   ├── account/
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── SubscriptionInfo.tsx
│   │   │   ├── PreferencesForm.tsx
│   │   │   └── AccountSwitcher.tsx      # Switcher multi-comptes
│   │   └── admin/                       # Composants admin uniquement
│   │       ├── AdminSidebar.tsx
│   │       ├── FormationEditor.tsx      # Éditeur WYSIWYG formations
│   │       ├── MediaUploader.tsx        # Upload images/vidéos
│   │       ├── DragDropList.tsx         # Liste réordonnnable
│   │       ├── ScreensaverManager.tsx   # Gestionnaire images veille
│   │       ├── StatsCard.tsx            # Card statistique
│   │       └── DataTable.tsx            # Tableau de données
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts               # Client Supabase browser
│   │   │   ├── server.ts               # Client Supabase server
│   │   │   └── admin.ts                # Client Supabase admin (service role)
│   │   ├── stripe/
│   │   │   ├── client.ts               # Stripe client
│   │   │   └── plans.ts                # Définition des plans
│   │   ├── crypto/
│   │   │   ├── btcpay.ts               # BTCPay Server client
│   │   │   ├── solana-pay.ts           # Solana Pay client
│   │   │   └── encrypt.ts              # AES-256-GCM helpers
│   │   ├── agent/
│   │   │   ├── proxy.ts                # Proxy sécurisé API LLM
│   │   │   ├── system-prompt.ts        # System prompt agent
│   │   │   └── level-adapter.ts        # Adaptation niveau utilisateur
│   │   ├── animations/
│   │   │   ├── variants.ts             # Framer Motion variants réutilisables
│   │   │   ├── page-transitions.ts     # Transitions entre pages
│   │   │   └── scroll-reveal.ts        # Animations au scroll
│   │   └── utils/
│   │       ├── cn.ts                   # clsx + tailwind-merge
│   │       ├── format.ts               # Formatage dates, prix
│   │       └── constants.ts            # Constantes globales
│   ├── hooks/
│   │   ├── useInactivity.ts            # Hook détection inactivité
│   │   ├── useAuth.ts                  # Hook authentification
│   │   ├── useSubscription.ts          # Hook statut abonnement
│   │   └── useFormations.ts            # Hook données formations
│   ├── types/
│   │   ├── formation.ts
│   │   ├── user.ts
│   │   ├── subscription.ts
│   │   ├── coach.ts
│   │   ├── masterclass.ts
│   │   └── screensaver.ts
│   └── middleware.ts                   # Auth middleware + route protection admin
└── supabase/
    ├── migrations/                     # Migrations SQL
    └── seed.sql                        # Données initiales
```

---

## Schéma base de données (Supabase/PostgreSQL)

```sql
-- Utilisateurs (extension de auth.users de Supabase)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  stripe_customer_id TEXT,
  subscription_plan TEXT,
  subscription_status TEXT DEFAULT 'inactive',
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES profiles(id),
  encrypted_api_key TEXT,          -- Clé API chiffrée AES-256-GCM
  api_key_hash TEXT,               -- Hash pour affichage partiel
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Catégories
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Formations
CREATE TABLE formations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description_short TEXT,
  description_long TEXT,           -- Markdown
  image_url TEXT,
  category_id UUID REFERENCES categories(id),
  level TEXT CHECK (level IN ('debutant', 'intermediaire', 'avance', 'expert')),
  duration_minutes INT,
  badge TEXT CHECK (badge IN ('premium', 'gratuit', 'nouveau')),
  status TEXT DEFAULT 'brouillon' CHECK (status IN ('brouillon', 'publie', 'archive')),
  coach_id UUID REFERENCES coaches(id),
  price_individual DECIMAL(10,2),  -- Prix hors abonnement
  rating_avg DECIMAL(3,2) DEFAULT 0,
  rating_count INT DEFAULT 0,
  sort_order INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chapitres de formation
CREATE TABLE chapters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  formation_id UUID REFERENCES formations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  duration_minutes INT,
  sort_order INT DEFAULT 0,
  documents JSONB DEFAULT '[]',    -- [{name, url, type}]
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Progression utilisateur
CREATE TABLE user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  formation_id UUID REFERENCES formations(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES chapters(id),
  progress_percent INT DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  last_watched_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  UNIQUE(user_id, formation_id, chapter_id)
);

-- Liste personnelle (bookmarks)
CREATE TABLE user_bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  formation_id UUID REFERENCES formations(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, formation_id)
);

-- Coachs/Formateurs
CREATE TABLE coaches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  photo_url TEXT,
  specialty TEXT,
  bio TEXT,
  available_slots JSONB DEFAULT '[]', -- [{day, times: ["10:00","14:00"]}]
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Masterclass
CREATE TABLE masterclasses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  coach_id UUID REFERENCES coaches(id),
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT,
  max_participants INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Réservations masterclass
CREATE TABLE masterclass_bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  masterclass_id UUID REFERENCES masterclasses(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'confirmed',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, masterclass_id)
);

-- Réservations coaching individuel
CREATE TABLE coaching_bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES coaches(id),
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 60,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Images mode veille
CREATE TABLE screensaver_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT,
  sort_order INT DEFAULT 0,
  active BOOLEAN DEFAULT TRUE,
  type TEXT DEFAULT 'image' CHECK (type IN ('image', 'video')),
  duration_seconds INT DEFAULT 8,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Configuration globale du site
CREATE TABLE site_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- Exemples de configs :
-- screensaver_timeout_seconds : 120
-- hero_title : "ETHIERA"
-- hero_subtitle : "Rejoignez le cercle..."
-- agent_system_prompt : "Tu es..."
-- agent_enabled_plans : ["masterclass", "expertise", "ultime"]

-- Paiements
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'EUR',
  method TEXT CHECK (method IN ('stripe', 'btc', 'sol')),
  stripe_payment_id TEXT,
  crypto_tx_hash TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  plan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Conversations agent GPT (logs anonymisés)
CREATE TABLE agent_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  messages JSONB DEFAULT '[]',     -- [{role, content, timestamp}]
  formation_context TEXT,          -- Slug de la formation en cours si applicable
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS : Activer sur TOUTES les tables
-- Chaque utilisateur ne voit que ses propres données
-- L'admin (role = 'admin') voit tout
```

---

## Conventions de code

### Général
- **TypeScript strict** partout
- **ESLint + Prettier** configurés
- **Nommage :** camelCase variables/fonctions, PascalCase composants, SCREAMING_SNAKE constantes
- **Commits :** Conventional Commits
- **Pas de `any`** : tout est typé

### Frontend
- Server Components par défaut, `'use client'` uniquement si nécessaire
- Tailwind CSS uniquement (pas de CSS modules)
- Framer Motion pour toutes les animations
- React Hook Form + Zod pour les formulaires
- Composants atomiques : chaque composant fait UNE chose
- **Smooth scroll obligatoire** (Lenis)

### Règles absolues
1. **JAMAIS de tirets cadratins (—)** dans les textes
2. **JAMAIS de design "technique"** visible côté utilisateur
3. **JAMAIS de fond blanc ou gris clair** : tout est dark mode
4. **JAMAIS de spinner de chargement basique** : skeleton screens uniquement
5. **TOUTES les images** ont un alt text et un placeholder blur
6. **TOUTES les animations** sont réduites si `prefers-reduced-motion`
7. **TOUTES les pages** ont un titre SEO et une meta description
8. **Variables d'environnement** : jamais de secrets en dur, tout dans `.env.local`

---

## Workflow Claude Code

### Avant chaque tâche
1. Lire ce CLAUDE.md
2. Vérifier la structure du projet
3. Identifier quelle section du site est impactée (côté user ou admin)

### Pendant l'exécution
- Écrire du TypeScript strict
- Utiliser les composants existants avant d'en créer de nouveaux
- Animer chaque nouvel élément (Framer Motion)
- Respecter la palette noir/or
- Tester le responsive (mobile first)

### Après chaque tâche
- Vérifier le build (`npm run build`)
- Vérifier les types (`npx tsc --noEmit`)
- Commit avec message Conventional Commits

---

## Contexte supplémentaire

- Le site est en **français** (UI, contenus, messages)
- Les noms techniques (code, API) restent en **anglais**
- Cible : professionnels francophones voulant monter en compétence (business, finance, immobilier, crypto, marketing)
- L'expérience doit être comparable à Netflix/Masterclass en qualité perçue
- Jean gère TOUT seul depuis le dashboard admin, donc l'admin doit être simple et efficace
- Multi-comptes utilisateur supporté (comme dans les maquettes : John Doe / Jane Smith)
- Système de parrainage avec QR Code intégré
