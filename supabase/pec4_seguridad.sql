-- ============================================================
-- ReUseCity - PEC4
-- Refuerzo de seguridad y privacidad
-- Migración incremental de políticas RLS
--
-- Objetivos:
--   1. Impedir la publicación directa de avisos.
--   2. Impedir la modificación directa de avisos.
--   3. Impedir la subida directa de fotografías.
--   4. Mantener el acceso público de lectura.
--   5. Centralizar las operaciones de escritura en el servidor.
--
-- IMPORTANTE:
-- Ejecutar únicamente cuando la nueva versión de la aplicación
-- esté desplegada y sus endpoints hayan sido validados.
-- ============================================================

BEGIN;

-- 1. Mantener RLS habilitado en item_reports.

ALTER TABLE public.item_reports
ENABLE ROW LEVEL SECURITY;

-- 2. Eliminar la política de inserción pública de avisos.

DROP POLICY IF EXISTS "public insert item_reports"
ON public.item_reports;

-- 3. Eliminar la política de actualización pública de avisos.

DROP POLICY IF EXISTS "public update item_reports"
ON public.item_reports;

-- 4. Eliminar la política de subida pública de fotografías.

DROP POLICY IF EXISTS "public insert item-photos"
ON storage.objects;

-- Las políticas de lectura existentes se mantienen:
--
-- "public read item_reports"
-- "public read item-photos"
--
-- Las operaciones de escritura se realizarán mediante
-- los endpoints internos y el cliente administrativo
-- de Supabase, exclusivamente desde el servidor.

COMMIT;

-- ============================================================
-- Verificación posterior a la migración.
-- ============================================================

SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE
    (schemaname = 'public' AND tablename = 'item_reports')
    OR
    (schemaname = 'storage' AND tablename = 'objects')
ORDER BY schemaname, tablename, cmd, policyname;