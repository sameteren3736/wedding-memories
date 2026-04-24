-- ============================================
-- Wedding Memories Platform - Database Schema
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Couples table
CREATE TABLE IF NOT EXISTS couples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bride_name TEXT NOT NULL,
  groom_name TEXT NOT NULL,
  names TEXT GENERATED ALWAYS AS (bride_name || ' & ' || groom_name) STORED,
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  wedding_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '1 year'),
  is_admin BOOLEAN DEFAULT FALSE,
  storage_used BIGINT DEFAULT 0
);

-- Uploads table
CREATE TABLE IF NOT EXISTS uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'video')),
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_couples_slug ON couples(slug);
CREATE INDEX IF NOT EXISTS idx_couples_phone ON couples(phone);
CREATE INDEX IF NOT EXISTS idx_uploads_couple_id ON uploads(couple_id);
CREATE INDEX IF NOT EXISTS idx_uploads_created_at ON uploads(created_at DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on couples
ALTER TABLE couples ENABLE ROW LEVEL SECURITY;

-- Enable RLS on uploads
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;

-- Couples policies
CREATE POLICY "Allow public read by slug" ON couples
  FOR SELECT USING (true);

CREATE POLICY "Allow admin full access" ON couples
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM couples c
      WHERE c.phone = current_setting('app.current_user_phone', true)
      AND c.is_admin = true
    )
  );

CREATE POLICY "Allow couple read own data" ON couples
  FOR SELECT USING (
    phone = current_setting('app.current_user_phone', true)
  );

-- Uploads policies
CREATE POLICY "Allow public insert by slug" ON uploads
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples c
      WHERE c.id = couple_id
    )
  );

CREATE POLICY "Allow couple read own uploads" ON uploads
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM couples c
      WHERE c.id = couple_id
      AND c.phone = current_setting('app.current_user_phone', true)
    )
  );

CREATE POLICY "Allow admin read all uploads" ON uploads
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM couples c
      WHERE c.phone = current_setting('app.current_user_phone', true)
      AND c.is_admin = true
    )
  );

CREATE POLICY "Allow couple delete own uploads" ON uploads
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM couples c
      WHERE c.id = couple_id
      AND c.phone = current_setting('app.current_user_phone', true)
    )
  );

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to generate unique slug
CREATE OR REPLACE FUNCTION generate_unique_slug(bride TEXT, groom TEXT)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  base_slug := lower(regexp_replace(bride, '[^a-zA-Z0-9]', '', 'g')) || '-' ||
               lower(regexp_replace(groom, '[^a-zA-Z0-9]', '', 'g'));
  final_slug := base_slug;

  WHILE EXISTS (SELECT 1 FROM couples WHERE slug = final_slug) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;

  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Function to update storage usage
CREATE OR REPLACE FUNCTION update_couple_storage()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE couples
    SET storage_used = storage_used + NEW.file_size
    WHERE id = NEW.couple_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE couples
    SET storage_used = storage_used - OLD.file_size
    WHERE id = OLD.couple_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-delete expired data
CREATE OR REPLACE FUNCTION delete_expired_couples()
RETURNS void AS $$
DECLARE
  couple_record RECORD;
BEGIN
  FOR couple_record IN
    SELECT id, slug FROM couples
    WHERE expires_at < NOW()
    AND is_admin = false
  LOOP
    -- Delete storage objects first
    DELETE FROM storage.objects
    WHERE bucket_id = 'wedding-memories'
    AND name LIKE couple_record.slug || '/%';

    -- Delete couple (cascades to uploads)
    DELETE FROM couples WHERE id = couple_record.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

CREATE TRIGGER trigger_update_storage_on_insert
  AFTER INSERT ON uploads
  FOR EACH ROW
  EXECUTE FUNCTION update_couple_storage();

CREATE TRIGGER trigger_update_storage_on_delete
  AFTER DELETE ON uploads
  FOR EACH ROW
  EXECUTE FUNCTION update_couple_storage();

-- ============================================
-- STORAGE BUCKET
-- ============================================

-- Create bucket for wedding memories
INSERT INTO storage.buckets (id, name, public)
VALUES ('wedding-memories', 'wedding-memories', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Allow public upload to wedding-memories" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'wedding-memories'
  );

CREATE POLICY "Allow public read from wedding-memories" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'wedding-memories'
  );

CREATE POLICY "Allow couple delete own files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'wedding-memories'
    AND EXISTS (
      SELECT 1 FROM couples c
      WHERE c.slug = split_part(name, '/', 1)
      AND c.phone = current_setting('app.current_user_phone', true)
    )
  );

-- ============================================
-- CRON JOB FOR EXPIRATION (Optional)
-- ============================================
-- Requires pg_cron extension (enable in Supabase dashboard)
-- SELECT cron.schedule('delete-expired-couples', '0 0 * * *', 'SELECT delete_expired_couples()');

