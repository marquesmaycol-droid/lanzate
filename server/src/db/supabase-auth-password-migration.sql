-- Migración para habilitar autenticación con contraseña en Lánzate Perú
-- Ejecuta estas sentencias en el SQL Editor de tu proyecto Supabase antes de usar el login con contraseña en producción.

ALTER TABLE public.creator_leads
  ADD COLUMN IF NOT EXISTS password_hash text;

ALTER TABLE public.campaign_leads
  ADD COLUMN IF NOT EXISTS password_hash text;
