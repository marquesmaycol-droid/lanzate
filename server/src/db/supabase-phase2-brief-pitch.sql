-- FASE 2: Mensaje corto de postulación en colaboraciones
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

ALTER TABLE public.collaborations
  ADD COLUMN IF NOT EXISTS application_message text;
