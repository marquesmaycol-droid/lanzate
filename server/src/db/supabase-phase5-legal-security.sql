-- FASE 5: Cumplimiento Legal (Perú Ley N° 29733 + Indecopi) y Seguridad RLS en BD
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

-- 1. Registro auditable de consentimiento informado en cuentas
ALTER TABLE public.creator_leads
  ADD COLUMN IF NOT EXISTS accepted_terms_at timestamptz,
  ADD COLUMN IF NOT EXISTS accepted_privacy_at timestamptz,
  ADD COLUMN IF NOT EXISTS legal_version text;

ALTER TABLE public.campaign_leads
  ADD COLUMN IF NOT EXISTS accepted_terms_at timestamptz,
  ADD COLUMN IF NOT EXISTS accepted_privacy_at timestamptz,
  ADD COLUMN IF NOT EXISTS legal_version text;

-- 2. Tabla oficial para Libro de Reclamaciones Virtual (Indecopi D.S. N° 011-2011-PCM)
CREATE TABLE IF NOT EXISTS public.legal_claims (
  id uuid PRIMARY KEY,
  claim_code text NOT NULL UNIQUE,
  full_name text NOT NULL,
  document_type text NOT NULL,
  document_number text NOT NULL,
  address text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  is_minor boolean NOT NULL DEFAULT false,
  guardian_name text,
  claim_type text NOT NULL,
  service_description text NOT NULL,
  amount_claimed numeric,
  detail text NOT NULL,
  consumer_request text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Endurecimiento de seguridad: habilitar Row Level Security (RLS) sin políticas para anon/authenticated.
-- Todo acceso legítimo ocurre exclusivamente a través del backend con SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.creator_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaborations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_claims ENABLE ROW LEVEL SECURITY;
