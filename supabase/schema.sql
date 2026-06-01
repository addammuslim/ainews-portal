-- ============================================================
-- AI NEWS PORTAL - SUPABASE POSTGRESQL SCHEMA
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- TABLE: categories
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL UNIQUE,
  slug        VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);

-- ============================================================
-- TABLE: posts
-- ============================================================
CREATE TABLE IF NOT EXISTS posts (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  headline         TEXT NOT NULL,
  slug             VARCHAR(150) NOT NULL UNIQUE,

  -- Article sections
  opening          TEXT,
  summary          TEXT,
  main_news        TEXT,
  background       TEXT,
  impact           TEXT,
  insight          TEXT,
  faq              TEXT,
  conclusion       TEXT,

  -- SEO
  meta_title       VARCHAR(70),
  meta_description VARCHAR(160),
  focus_keyword    VARCHAR(100),
  tags             TEXT[] DEFAULT '{}',

  -- Image
  image_url        TEXT,
  image_alt        VARCHAR(130),
  image_title      VARCHAR(70),
  image_caption    VARCHAR(160),

  -- Source
  source           VARCHAR(100),
  source_url       TEXT,

  -- Relations
  category_id      UUID REFERENCES categories(id) ON DELETE SET NULL,

  -- Tracking
  views            INTEGER NOT NULL DEFAULT 0,
  likes            INTEGER NOT NULL DEFAULT 0,
  comments_count   INTEGER NOT NULL DEFAULT 0,

  -- Status
  status           VARCHAR(20) NOT NULL DEFAULT 'draft'
                   CHECK (status IN ('draft', 'published', 'scheduled', 'archived')),
  published_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for posts
CREATE INDEX idx_posts_slug         ON posts(slug);
CREATE INDEX idx_posts_status       ON posts(status);
CREATE INDEX idx_posts_published_at ON posts(published_at DESC);
CREATE INDEX idx_posts_category_id  ON posts(category_id);
CREATE INDEX idx_posts_views        ON posts(views DESC);
CREATE INDEX idx_posts_tags         ON posts USING GIN(tags);
CREATE INDEX idx_posts_source_url   ON posts(source_url);
CREATE INDEX idx_posts_headline_trgm ON posts USING GIN(headline gin_trgm_ops);

-- ============================================================
-- TABLE: comments
-- ============================================================
CREATE TABLE IF NOT EXISTS comments (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(200) NOT NULL,
  comment    TEXT NOT NULL,
  status     VARCHAR(20) NOT NULL DEFAULT 'pending'
             CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_status  ON comments(status);

-- ============================================================
-- TABLE: likes
-- ============================================================
CREATE TABLE IF NOT EXISTS likes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  ip_address VARCHAR(45) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, ip_address)
);

CREATE INDEX idx_likes_post_id ON likes(post_id);

-- ============================================================
-- TABLE: settings
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_name         VARCHAR(100) NOT NULL DEFAULT 'AI News Portal',
  site_description  TEXT,
  site_url          TEXT,
  adsense_header    TEXT,
  adsense_middle    TEXT,
  adsense_footer    TEXT,
  logo_url          TEXT,
  favicon_url       TEXT,
  social_facebook   TEXT,
  social_twitter    TEXT,
  social_instagram  TEXT,
  footer_text       TEXT,
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO settings (site_name, site_description) 
VALUES ('AI News Portal', 'Portal berita Indonesia terkini berbasis AI')
ON CONFLICT DO NOTHING;

-- ============================================================
-- TABLE: rss_sources
-- ============================================================
CREATE TABLE IF NOT EXISTS rss_sources (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             VARCHAR(100) NOT NULL,
  url              TEXT NOT NULL UNIQUE,
  category_id      UUID REFERENCES categories(id) ON DELETE SET NULL,
  status           VARCHAR(20) NOT NULL DEFAULT 'active'
                   CHECK (status IN ('active', 'inactive')),
  last_fetched     TIMESTAMPTZ,
  articles_fetched INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default Indonesian RSS sources
INSERT INTO rss_sources (name, url, status) VALUES
  ('CNBC Indonesia', 'https://www.cnbcindonesia.com/rss', 'active'),
  ('Kompas', 'https://rss.kompas.com/index.php/section/news', 'active'),
  ('Detik News', 'https://rss.detik.com/index.php/detik_news', 'active'),
  ('Tempo', 'https://rss.tempo.co/', 'active'),
  ('Antara', 'https://www.antaranews.com/rss/terkini.xml', 'active'),
  ('Kumparan', 'https://kumparan.com/kumparannews/rss', 'active')
ON CONFLICT (url) DO NOTHING;

-- Insert default categories
INSERT INTO categories (name, slug) VALUES
  ('Nasional', 'nasional'),
  ('Ekonomi', 'ekonomi'),
  ('Politik', 'politik'),
  ('Teknologi', 'teknologi'),
  ('Olahraga', 'olahraga'),
  ('Hiburan', 'hiburan'),
  ('Kesehatan', 'kesehatan'),
  ('Internasional', 'internasional'),
  ('Bisnis', 'bisnis'),
  ('Hukum', 'hukum'),
  ('Pendidikan', 'pendidikan'),
  ('Lingkungan', 'lingkungan'),
  ('Gaya Hidup', 'gaya-hidup')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Increment views function
CREATE OR REPLACE FUNCTION increment_views(post_slug TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET views = views + 1 WHERE slug = post_slug AND status = 'published';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Increment/decrement likes
CREATE OR REPLACE FUNCTION increment_likes(post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET likes = likes + 1 WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_likes(post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET likes = GREATEST(0, likes - 1) WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Auto-update comments_count
CREATE OR REPLACE FUNCTION update_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'approved' THEN
    UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status != 'approved' AND NEW.status = 'approved' THEN
      UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
    ELSIF OLD.status = 'approved' AND NEW.status != 'approved' THEN
      UPDATE posts SET comments_count = GREATEST(0, comments_count - 1) WHERE id = NEW.post_id;
    END IF;
  ELSIF TG_OP = 'DELETE' AND OLD.status = 'approved' THEN
    UPDATE posts SET comments_count = GREATEST(0, comments_count - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_post_comments_count
  AFTER INSERT OR UPDATE OR DELETE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_comments_count();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE rss_sources ENABLE ROW LEVEL SECURITY;

-- Public read access for published posts
CREATE POLICY "Public can view published posts"
  ON posts FOR SELECT
  USING (status = 'published');

-- Public read categories
CREATE POLICY "Public can view categories"
  ON categories FOR SELECT
  USING (true);

-- Public read approved comments
CREATE POLICY "Public can view approved comments"
  ON comments FOR SELECT
  USING (status = 'approved');

-- Public can insert comments (pending)
CREATE POLICY "Public can insert pending comments"
  ON comments FOR INSERT
  WITH CHECK (status = 'pending');

-- Public can read/write likes
CREATE POLICY "Public can view likes"
  ON likes FOR SELECT USING (true);

CREATE POLICY "Public can add likes"
  ON likes FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can remove their likes"
  ON likes FOR DELETE USING (true);

-- Public read settings
CREATE POLICY "Public can view settings"
  ON settings FOR SELECT USING (true);

-- Service role has full access (bypasses RLS)
-- This is handled by supabaseAdmin client using service role key

-- ============================================================
-- FULL TEXT SEARCH
-- ============================================================
ALTER TABLE posts ADD COLUMN IF NOT EXISTS search_vector TSVECTOR;

CREATE OR REPLACE FUNCTION update_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('indonesian', COALESCE(NEW.headline, '')), 'A') ||
    setweight(to_tsvector('indonesian', COALESCE(NEW.summary, '')), 'B') ||
    setweight(to_tsvector('indonesian', COALESCE(NEW.main_news, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_posts_search_vector
  BEFORE INSERT OR UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_search_vector();

CREATE INDEX idx_posts_search_vector ON posts USING GIN(search_vector);
