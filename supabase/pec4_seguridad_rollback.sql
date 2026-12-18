-- ============================================================
-- ReUseCity - PEC4
-- Reversión de la migración de seguridad RLS
--
-- Restaura las políticas de escritura anteriores a la PEC4.
--
-- IMPORTANTE:
-- Utilizar únicamente en caso de necesidad de recuperación.
-- Su ejecución vuelve a permitir operaciones de escritura
-- directa y, por tanto, eludir la moderación de imágenes.
-- ============================================================

BEGIN;

-- 1. Restaurar la inserción pública de avisos.

DROP POLICY IF EXISTS "public insert item_reports"
ON public.item_reports;

CREATE POLICY "public insert item_reports"
ON public.item_reports
AS PERMISSIVE
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 2. Restaurar la actualización pública de avisos.

DROP POLICY IF EXISTS "public update item_reports"
ON public.item_reports;

CREATE POLICY "public update item_reports"
ON public.item_reports
AS PERMISSIVE
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- 3. Restaurar la subida pública de fotografías.

DROP POLICY IF EXISTS "public insert item-photos"
ON storage.objects;

CREATE POLICY "public insert item-photos"
ON storage.objects
AS PERMISSIVE
FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'item-photos');

COMMIT;

-- ============================================================
-- Verificación posterior a la reversión.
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