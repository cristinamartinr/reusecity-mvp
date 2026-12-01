-- ReUseCity / PEC3 - 01/12/2026
-- Reconstrucción manual de metadatos. Solo para un proyecto Supabase nuevo.
-- Crear previamente el bucket item-photos desde el panel de Storage.
-- No ejecutar sobre producción. Instalación independiente no validada.
BEGIN;

CREATE TABLE public.alert_zones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    lat double precision NOT NULL,
    lng double precision NOT NULL,
    radius integer DEFAULT 300 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.item_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text,
    description text,
    photo_url text,
    lat double precision,
    lng double precision,
    status text DEFAULT 'AVAILABLE'::text NOT NULL,
    expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.push_notification_deliveries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_id uuid NOT NULL,
    subscription_id uuid NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    last_error text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    processed_at timestamp with time zone
);

CREATE TABLE public.push_notification_jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    processed_at timestamp with time zone,
    processing_started_at timestamp with time zone
);

CREATE TABLE public.push_subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    endpoint text NOT NULL,
    p256dh text NOT NULL,
    auth text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.alert_zones ADD CONSTRAINT alert_zones_pkey PRIMARY KEY (id);

ALTER TABLE public.item_reports ADD CONSTRAINT item_reports_pkey PRIMARY KEY (id);

ALTER TABLE public.push_notification_deliveries ADD CONSTRAINT push_notification_deliveries_pkey PRIMARY KEY (id);

ALTER TABLE public.push_notification_jobs ADD CONSTRAINT push_notification_jobs_pkey PRIMARY KEY (id);

ALTER TABLE public.push_subscriptions ADD CONSTRAINT push_subscriptions_pkey PRIMARY KEY (id);

ALTER TABLE public.alert_zones ADD CONSTRAINT alert_zones_lat_check CHECK (lat >= '-90'::integer::double precision AND lat <= 90::double precision);

ALTER TABLE public.alert_zones ADD CONSTRAINT alert_zones_lng_check CHECK (lng >= '-180'::integer::double precision AND lng <= 180::double precision);

ALTER TABLE public.alert_zones ADD CONSTRAINT alert_zones_name_check CHECK (length(TRIM(BOTH FROM name)) >= 1 AND length(TRIM(BOTH FROM name)) <= 100);

ALTER TABLE public.alert_zones ADD CONSTRAINT alert_zones_radius_check CHECK (radius = 300);

ALTER TABLE public.alert_zones ADD CONSTRAINT alert_zones_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.item_reports ADD CONSTRAINT item_reports_status_check CHECK (status = ANY (ARRAY['AVAILABLE'::text, 'REMOVED'::text, 'EXPIRED'::text]));

ALTER TABLE public.push_notification_deliveries ADD CONSTRAINT push_notification_deliveries_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.push_notification_jobs(id) ON DELETE CASCADE;

ALTER TABLE public.push_notification_deliveries ADD CONSTRAINT push_notification_deliveries_subscription_id_fkey FOREIGN KEY (subscription_id) REFERENCES public.push_subscriptions(id) ON DELETE CASCADE;

ALTER TABLE public.push_notification_deliveries ADD CONSTRAINT push_notification_deliveries_job_id_subscription_id_key UNIQUE (job_id, subscription_id);

ALTER TABLE public.push_notification_deliveries ADD CONSTRAINT push_notification_deliveries_status_check CHECK (status = ANY (ARRAY['PENDING'::text, 'PROCESSING'::text, 'SENT'::text, 'FAILED'::text]));

ALTER TABLE public.push_notification_jobs ADD CONSTRAINT push_notification_jobs_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.item_reports(id) ON DELETE CASCADE;

ALTER TABLE public.push_notification_jobs ADD CONSTRAINT push_notification_jobs_item_id_key UNIQUE (item_id);

ALTER TABLE public.push_notification_jobs ADD CONSTRAINT push_notification_jobs_status_check CHECK (status = ANY (ARRAY['PENDING'::text, 'PROCESSING'::text, 'SENT'::text, 'FAILED'::text]));

ALTER TABLE public.push_subscriptions ADD CONSTRAINT push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.push_subscriptions ADD CONSTRAINT push_subscriptions_user_id_endpoint_key UNIQUE (user_id, endpoint);

CREATE INDEX item_reports_created_at_idx ON public.item_reports USING btree (created_at DESC);

CREATE INDEX item_reports_status_idx ON public.item_reports USING btree (status);

CREATE OR REPLACE FUNCTION public.claim_next_push_delivery(p_job_id uuid)
 RETURNS TABLE(delivery_id uuid, subscription_id uuid, endpoint text, p256dh text, auth text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
    RETURN QUERY
    WITH next_delivery AS (
        SELECT d.id
        FROM public.push_notification_deliveries AS d
        INNER JOIN public.push_notification_jobs AS j
            ON j.id = d.job_id
        WHERE d.job_id = p_job_id
          AND d.status = 'PENDING'
          AND j.status = 'PROCESSING'
        ORDER BY d.created_at ASC
        FOR UPDATE OF d SKIP LOCKED
        LIMIT 1
    ),
    claimed AS (
        UPDATE public.push_notification_deliveries AS d
        SET
            status = 'PROCESSING',
            attempts = d.attempts + 1
        FROM next_delivery AS n
        WHERE d.id = n.id
        RETURNING d.id, d.subscription_id
    )
    SELECT
        c.id,
        s.id,
        s.endpoint,
        s.p256dh,
        s.auth
    FROM claimed AS c
    INNER JOIN public.push_subscriptions AS s
        ON s.id = c.subscription_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.claim_next_push_job()
 RETURNS TABLE(job_id uuid, item_id uuid)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
    RETURN QUERY
    WITH next_job AS (
        SELECT j.id
        FROM public.push_notification_jobs AS j
        WHERE j.status = 'PENDING'
        ORDER BY j.created_at ASC
        FOR UPDATE SKIP LOCKED
        LIMIT 1
    )
    UPDATE public.push_notification_jobs AS j
    SET
        status = 'PROCESSING',
        processing_started_at = NOW()
    FROM next_job
    WHERE j.id = next_job.id
    RETURNING j.id, j.item_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.enqueue_item_notification()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
    -- Solo generar alertas para objetos disponibles
    -- que tengan coordenadas.
    IF NEW.status = 'AVAILABLE'
       AND NEW.lat IS NOT NULL
       AND NEW.lng IS NOT NULL THEN

        INSERT INTO public.push_notification_jobs (
            item_id,
            status
        )
        VALUES (
            NEW.id,
            'PENDING'
        )
        ON CONFLICT (item_id) DO NOTHING;

    END IF;

    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finish_push_delivery(p_delivery_id uuid, p_status text, p_error text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_updated INTEGER;
BEGIN
    -- Solo admitimos estados finales.
    IF p_status IS NULL
       OR p_status NOT IN ('SENT', 'FAILED') THEN
        RAISE EXCEPTION 'Estado no permitido';
    END IF;

    -- Finalizamos únicamente entregas reservadas.
    UPDATE public.push_notification_deliveries
    SET
        status = p_status,
        processed_at = NOW(),
        last_error = CASE
            WHEN p_status = 'FAILED'
                THEN LEFT(COALESCE(p_error, 'Error de envío'), 500)
            ELSE NULL
        END
    WHERE id = p_delivery_id
      AND status = 'PROCESSING';

    GET DIAGNOSTICS v_updated = ROW_COUNT;

    RETURN v_updated = 1;
END;
$function$;

CREATE OR REPLACE FUNCTION public.finish_push_job(p_job_id uuid, p_status text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_updated INTEGER;
BEGIN
    -- Solo permitimos estados finales.
    IF p_status NOT IN ('SENT', 'FAILED') THEN
        RAISE EXCEPTION 'Estado no permitido: %', p_status;
    END IF;

    -- Solo finalizamos trabajos previamente reservados.
    UPDATE public.push_notification_jobs
    SET
        status = p_status,
        processed_at = NOW()
    WHERE id = p_job_id
      AND status = 'PROCESSING';

    GET DIAGNOSTICS v_updated = ROW_COUNT;

    RETURN v_updated = 1;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_push_recipients(p_item_id uuid)
 RETURNS TABLE(subscription_id uuid, endpoint text, p256dh text, auth text)
 LANGUAGE sql
 SET search_path TO ''
AS $function$
    SELECT DISTINCT
        s.id,
        s.endpoint,
        s.p256dh,
        s.auth
    FROM public.item_reports i
    INNER JOIN public.alert_zones z
        ON (
            6371000 * ACOS(
                LEAST(1, GREATEST(-1,
                    COS(RADIANS(i.lat)) *
                    COS(RADIANS(z.lat)) *
                    COS(RADIANS(z.lng) - RADIANS(i.lng)) +
                    SIN(RADIANS(i.lat)) *
                    SIN(RADIANS(z.lat))
                ))
            )
        ) <= z.radius
    INNER JOIN public.push_subscriptions s
        ON s.user_id = z.user_id
    WHERE i.id = p_item_id
      AND i.status = 'AVAILABLE'
      AND i.expires_at > NOW()
      AND i.lat IS NOT NULL
      AND i.lng IS NOT NULL
      AND z.lat IS NOT NULL
      AND z.lng IS NOT NULL;
$function$;

CREATE OR REPLACE FUNCTION public.prepare_push_deliveries(p_job_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_item_id UUID;
    v_inserted INTEGER;
BEGIN
    -- Comprobar que el trabajo existe y está reservado.
    SELECT j.item_id
    INTO v_item_id
    FROM public.push_notification_jobs AS j
    WHERE j.id = p_job_id
      AND j.status = 'PROCESSING';

    IF v_item_id IS NULL THEN
        RAISE EXCEPTION
            'El trabajo no existe o no está en PROCESSING';
    END IF;

    -- Registrar los destinatarios identificados por proximidad.
    INSERT INTO public.push_notification_deliveries (
        job_id,
        subscription_id,
        status
    )
    SELECT
        p_job_id,
        r.subscription_id,
        'PENDING'
    FROM public.get_push_recipients(v_item_id) AS r
    ON CONFLICT (job_id, subscription_id) DO NOTHING;

    GET DIAGNOSTICS v_inserted = ROW_COUNT;

    RETURN v_inserted;
END;
$function$;

CREATE OR REPLACE FUNCTION public.recover_stuck_push_jobs()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_recovered INTEGER := 0;
BEGIN
    -- Marcar como fallidas las entregas cuyo resultado
    -- es desconocido por una posible interrupción.
    UPDATE public.push_notification_deliveries AS d
    SET
        status = 'FAILED',
        processed_at = NOW(),
        last_error = 'Procesamiento interrumpido: resultado desconocido'
    FROM public.push_notification_jobs AS j
    WHERE d.job_id = j.id
      AND j.status = 'PROCESSING'
      AND j.processing_started_at < NOW() - INTERVAL '5 minutes'
      AND d.status = 'PROCESSING';

    -- Recuperar los trabajos interrumpidos.
    UPDATE public.push_notification_jobs
    SET
        status = 'PENDING',
        processing_started_at = NULL
    WHERE status = 'PROCESSING'
      AND processing_started_at < NOW() - INTERVAL '5 minutes';

    GET DIAGNOSTICS v_recovered = ROW_COUNT;

    RETURN v_recovered;
END;
$function$;

CREATE OR REPLACE FUNCTION public.retry_temporary_push_deliveries()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_retried INTEGER := 0;
BEGIN
    -- Identificar las entregas que realmente pueden reintentarse.
    WITH eligible AS (
        SELECT d.id, d.job_id
        FROM public.push_notification_deliveries AS d
        INNER JOIN public.push_notification_jobs AS j
            ON j.id = d.job_id
        WHERE d.status = 'FAILED'
          AND d.last_error = 'PUSH_TEMPORARY_ERROR'
          AND d.attempts < 3
          AND d.processed_at <= NOW() - INTERVAL '5 minutes'
          AND j.status = 'FAILED'
        FOR UPDATE OF d, j SKIP LOCKED
    ),
    reset_deliveries AS (
        UPDATE public.push_notification_deliveries AS d
        SET
            status = 'PENDING',
            processed_at = NULL,
            last_error = NULL
        FROM eligible AS e
        WHERE d.id = e.id
        RETURNING d.job_id
    ),
    reactivate_jobs AS (
        UPDATE public.push_notification_jobs AS j
        SET
            status = 'PENDING',
            processed_at = NULL,
            processing_started_at = NULL
        WHERE j.id IN (
            SELECT DISTINCT job_id
            FROM reset_deliveries
        )
        RETURNING j.id
    )
    SELECT COUNT(*)
    INTO v_retried
    FROM reset_deliveries;

    RETURN v_retried;
END;
$function$;

CREATE TRIGGER trg_enqueue_item_notification AFTER INSERT ON public.item_reports FOR EACH ROW EXECUTE FUNCTION public.enqueue_item_notification();

ALTER TABLE public.alert_zones ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.item_reports ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.push_notification_deliveries ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.push_notification_jobs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Consultar zonas propias" ON public.alert_zones AS PERMISSIVE FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Crear zonas propias" ON public.alert_zones AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Eliminar zonas propias" ON public.alert_zones AS PERMISSIVE FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can view own push subscriptions" ON public.push_subscriptions AS PERMISSIVE FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can create own push subscriptions" ON public.push_subscriptions AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own push subscriptions" ON public.push_subscriptions AS PERMISSIVE FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "public insert item_reports" ON public.item_reports AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "public read item_reports" ON public.item_reports AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public update item_reports" ON public.item_reports AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Permisos observados: se conservan incluso los excesivos (revisión pendiente).

REVOKE ALL ON TABLE public.alert_zones FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.alert_zones TO anon, authenticated, service_role;

REVOKE ALL ON TABLE public.item_reports FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.item_reports TO anon, authenticated, service_role;

REVOKE ALL ON TABLE public.push_notification_deliveries FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.push_notification_deliveries TO anon, authenticated, service_role;

REVOKE ALL ON TABLE public.push_notification_jobs FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.push_notification_jobs TO anon, authenticated, service_role;

REVOKE ALL ON TABLE public.push_subscriptions FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.push_subscriptions TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.claim_next_push_delivery(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.claim_next_push_delivery(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.claim_next_push_job() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.claim_next_push_job() TO service_role;

REVOKE ALL ON FUNCTION public.enqueue_item_notification() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.enqueue_item_notification() TO PUBLIC, anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.finish_push_delivery(uuid, text, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.finish_push_delivery(uuid, text, text) TO service_role;

REVOKE ALL ON FUNCTION public.finish_push_job(uuid, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.finish_push_job(uuid, text) TO service_role;

REVOKE ALL ON FUNCTION public.get_push_recipients(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_push_recipients(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.prepare_push_deliveries(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.prepare_push_deliveries(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.recover_stuck_push_jobs() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.recover_stuck_push_jobs() TO service_role;

REVOKE ALL ON FUNCTION public.retry_temporary_push_deliveries() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.retry_temporary_push_deliveries() TO service_role;

CREATE POLICY "public insert item-photos" ON storage.objects AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'item-photos'::text);

CREATE POLICY "public read item-photos" ON storage.objects AS PERMISSIVE FOR SELECT TO anon, authenticated USING (bucket_id = 'item-photos'::text);

COMMIT;
