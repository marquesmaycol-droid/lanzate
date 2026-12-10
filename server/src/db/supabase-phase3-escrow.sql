-- FASE 3: Respaldo real del Escrow y comprobantes de pago
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

ALTER TABLE public.collaborations
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS payment_proof_url text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;
