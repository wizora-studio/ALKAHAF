-- 002: CMS Pages, Blog Management, Revisions, Media Library, Technical SEO & 301 Redirects (SQLite)

CREATE TABLE IF NOT EXISTS cms_pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  route_path TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  template_type TEXT NOT NULL DEFAULT 'standard',
  is_published INTEGER NOT NULL DEFAULT 1,
  h1 TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  hero_badge TEXT NOT NULL DEFAULT '',
  primary_cta_label TEXT NOT NULL DEFAULT '',
  primary_cta_href TEXT NOT NULL DEFAULT '',
  secondary_cta_label TEXT NOT NULL DEFAULT '',
  secondary_cta_href TEXT NOT NULL DEFAULT '',
  hero_image_url TEXT NOT NULL DEFAULT '',
  hero_image_alt TEXT NOT NULL DEFAULT '',
  sections_json TEXT NOT NULL DEFAULT '{}',
  seo_json TEXT NOT NULL DEFAULT '{}',
  seo_score INTEGER NOT NULL DEFAULT 0,
  readability_score INTEGER NOT NULL DEFAULT 0,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cms_pages_route_path ON cms_pages (route_path);
CREATE INDEX IF NOT EXISTS idx_cms_pages_published ON cms_pages (is_published, updated_at DESC);

CREATE TABLE IF NOT EXISTS blog_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content_markdown TEXT NOT NULL DEFAULT '',
  featured_image_url TEXT NOT NULL DEFAULT '',
  featured_image_alt TEXT NOT NULL DEFAULT '',
  featured_image_caption TEXT NOT NULL DEFAULT '',
  author_name TEXT NOT NULL DEFAULT 'Al Kahaf Editorial Team',
  author_role TEXT NOT NULL DEFAULT 'Senior Quran & Tajweed Curriculum Team',
  reviewer_name TEXT NOT NULL DEFAULT 'Certified Shariah & Tajweed Faculty',
  category TEXT NOT NULL DEFAULT 'Tajweed & Recitation',
  tags_json TEXT NOT NULL DEFAULT '[]',
  faqs_json TEXT NOT NULL DEFAULT '[]',
  key_takeaways_json TEXT NOT NULL DEFAULT '[]',
  related_course_slug TEXT NOT NULL DEFAULT 'tajweed',
  related_course_title TEXT NOT NULL DEFAULT 'Quran with Tajweed Course',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
  published_at TEXT,
  scheduled_for TEXT,
  word_count INTEGER NOT NULL DEFAULT 0,
  read_time_minutes INTEGER NOT NULL DEFAULT 1,
  read_time TEXT NOT NULL DEFAULT '1 min read',
  seo_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  focus_keyword TEXT NOT NULL DEFAULT '',
  secondary_keywords_json TEXT NOT NULL DEFAULT '[]',
  canonical_url TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  noindex INTEGER NOT NULL DEFAULT 0,
  seo_score INTEGER NOT NULL DEFAULT 0,
  readability_score INTEGER NOT NULL DEFAULT 0,
  seo_snapshot_json TEXT NOT NULL DEFAULT '{}',
  revision INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status_pub ON blog_posts (status, published_at DESC, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_scheduled ON blog_posts (status, scheduled_for ASC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts (category);

CREATE TABLE IF NOT EXISTS blog_revisions (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  revision_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  status TEXT NOT NULL,
  seo_score INTEGER NOT NULL DEFAULT 0,
  snapshot_json TEXT NOT NULL,
  change_summary TEXT NOT NULL DEFAULT '',
  author_id TEXT,
  author_name TEXT NOT NULL DEFAULT 'Admin',
  created_at TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_blog_revisions_post ON blog_revisions (post_id, revision_number DESC);

CREATE TABLE IF NOT EXISTS seo_redirects (
  id TEXT PRIMARY KEY,
  source_path TEXT NOT NULL UNIQUE,
  destination_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302, 307, 308)),
  is_active INTEGER NOT NULL DEFAULT 1,
  reason TEXT NOT NULL DEFAULT '',
  hit_count INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_seo_redirects_active ON seo_redirects (is_active, source_path);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  storage_backend TEXT NOT NULL DEFAULT 'local',
  storage_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  width INTEGER NOT NULL DEFAULT 0,
  height INTEGER NOT NULL DEFAULT 0,
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  variants_json TEXT NOT NULL DEFAULT '{}',
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_media_assets_created ON media_assets (created_at DESC);

CREATE TABLE IF NOT EXISTS seo_link_checks (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ok', 'broken', 'blocked', 'error')),
  http_status INTEGER,
  final_url TEXT,
  error_message TEXT,
  checked_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS seo_audit_cache (
  id TEXT PRIMARY KEY,
  summary_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
