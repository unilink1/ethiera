-- ETHIERA Database Schema

-- Coachs/Formateurs (created first due to foreign key from formations)
CREATE TABLE coaches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  photo_url TEXT,
  specialty TEXT,
  bio TEXT,
  available_slots JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles (extension de auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  stripe_customer_id TEXT,
  subscription_plan TEXT,
  subscription_status TEXT DEFAULT 'inactive',
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES profiles(id),
  encrypted_api_key TEXT,
  api_key_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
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
  description_long TEXT,
  image_url TEXT,
  category_id UUID REFERENCES categories(id),
  level TEXT CHECK (level IN ('debutant', 'intermediaire', 'avance', 'expert')),
  duration_minutes INT,
  badge TEXT CHECK (badge IN ('premium', 'gratuit', 'nouveau')),
  status TEXT DEFAULT 'brouillon' CHECK (status IN ('brouillon', 'publie', 'archive')),
  coach_id UUID REFERENCES coaches(id),
  price_individual DECIMAL(10,2),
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
  documents JSONB DEFAULT '[]',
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

-- Bookmarks
CREATE TABLE user_bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  formation_id UUID REFERENCES formations(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, formation_id)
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

-- Reservations masterclass
CREATE TABLE masterclass_bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  masterclass_id UUID REFERENCES masterclasses(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'confirmed',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, masterclass_id)
);

-- Reservations coaching individuel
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

-- Configuration globale
CREATE TABLE site_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- Conversations agent GPT
CREATE TABLE agent_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  messages JSONB DEFAULT '[]',
  formation_context TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE formations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE masterclasses ENABLE ROW LEVEL SECURITY;
ALTER TABLE masterclass_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE screensaver_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_conversations ENABLE ROW LEVEL SECURITY;

-- Profiles: users see their own, admin sees all
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admin can update all profiles" ON profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Categories: public read, admin write
CREATE POLICY "Anyone can view categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Admin can manage categories" ON categories FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Formations: public read published, admin manages all
CREATE POLICY "Anyone can view published formations" ON formations FOR SELECT USING (status = 'publie');
CREATE POLICY "Admin can manage formations" ON formations FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Chapters: public read (if formation is published)
CREATE POLICY "Anyone can view chapters of published formations" ON chapters FOR SELECT USING (
  EXISTS (SELECT 1 FROM formations WHERE formations.id = chapters.formation_id AND formations.status = 'publie')
);
CREATE POLICY "Admin can manage chapters" ON chapters FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- User progress: own data only
CREATE POLICY "Users manage own progress" ON user_progress FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admin can view all progress" ON user_progress FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Bookmarks: own data only
CREATE POLICY "Users manage own bookmarks" ON user_bookmarks FOR ALL USING (auth.uid() = user_id);

-- Coaches: public read
CREATE POLICY "Anyone can view coaches" ON coaches FOR SELECT USING (true);
CREATE POLICY "Admin can manage coaches" ON coaches FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Masterclasses: public read
CREATE POLICY "Anyone can view masterclasses" ON masterclasses FOR SELECT USING (true);
CREATE POLICY "Admin can manage masterclasses" ON masterclasses FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Masterclass bookings: own data
CREATE POLICY "Users manage own masterclass bookings" ON masterclass_bookings FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admin can view all masterclass bookings" ON masterclass_bookings FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Coaching bookings: own data
CREATE POLICY "Users manage own coaching bookings" ON coaching_bookings FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admin can view all coaching bookings" ON coaching_bookings FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Screensaver: public read
CREATE POLICY "Anyone can view active screensaver images" ON screensaver_images FOR SELECT USING (active = true);
CREATE POLICY "Admin can manage screensaver" ON screensaver_images FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Site config: public read
CREATE POLICY "Anyone can view site config" ON site_config FOR SELECT USING (true);
CREATE POLICY "Admin can manage site config" ON site_config FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Payments: own data
CREATE POLICY "Users view own payments" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admin can view all payments" ON payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Agent conversations: own data
CREATE POLICY "Users manage own conversations" ON agent_conversations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admin can view all conversations" ON agent_conversations FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, referral_code)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    ENCODE(gen_random_bytes(6), 'hex')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER formations_updated_at BEFORE UPDATE ON formations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- INITIAL DATA
-- ============================================

-- Default site config
INSERT INTO site_config (key, value) VALUES
  ('screensaver_timeout_seconds', '120'),
  ('hero_title', '"ETHIERA"'),
  ('hero_subtitle', '"Rejoignez le cercle des leaders qui faconnent l''avenir"'),
  ('agent_system_prompt', '"Tu es un assistant pedagogique ETHIERA. Tu aides les utilisateurs dans leur parcours de formation."'),
  ('agent_enabled_plans', '["masterclass", "expertise", "coaching-ultime"]');

-- Default categories
INSERT INTO categories (name, slug, description, sort_order) VALUES
  ('Business', 'business', 'Strategies et gestion d''entreprise', 1),
  ('Finance', 'finance', 'Investissement et gestion financiere', 2),
  ('Immobilier', 'immobilier', 'Investissement et gestion immobiliere', 3),
  ('Crypto', 'crypto', 'Cryptomonnaies et blockchain', 4),
  ('Marketing', 'marketing', 'Marketing digital et growth hacking', 5),
  ('Developpement Personnel', 'developpement-personnel', 'Mindset et productivite', 6);
