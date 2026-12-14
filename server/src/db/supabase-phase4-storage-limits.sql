-- FASE 4: Optimización de almacenamiento de portafolio (máx. 10 MB por archivo en bucket)
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase si ya habías corrido la Fase 1.

UPDATE storage.buckets
SET file_size_limit = 10485760
WHERE id = 'creator-portfolios';
