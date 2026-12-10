-- FASE 1: Privacidad anti-fuga + Portafolio alojado en Supabase Storage
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

ALTER TABLE public.creator_leads
  ADD COLUMN IF NOT EXISTS display_alias text,
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS portfolio_videos jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS social_url text,
  ADD COLUMN IF NOT EXISTS payout_method text,
  ADD COLUMN IF NOT EXISTS payout_account text;

-- Bucket privado en escritura, público solo en lectura para reproducir videos <video> y mostrar avatares difuminados.
-- Las subidas se autorizan exclusivamente desde el backend mediante Signed Upload URL tras verificar el JWT del creador.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'creator-portfolios',
  'creator-portfolios',
  true,
  26214400,
  ARRAY['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Política RLS de solo lectura pública sobre los objetos de creator-portfolios (cero INSERT/UPDATE/DELETE para anon).
DROP POLICY IF EXISTS "Public read creator portfolios" ON storage.objects;
CREATE POLICY "Public read creator portfolios"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'creator-portfolios');
