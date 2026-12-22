-- ============================================================
-- ReUseCity - PEC4
-- Protección frente al abuso de endpoints (rate limiting)
--
-- Control persistente de peticiones mediante ventanas fijas.
-- No almacena direcciones IP originales.
-- Acceso reservado al servidor mediante service_role.
-- ============================================================

BEGIN;

-- 1. Tabla de contadores.

CREATE TABLE IF NOT EXISTS public.api_rate_limits (
    client_hash text NOT NULL,
    action text NOT NULL,
    window_start timestamptz NOT NULL,
    request_count integer NOT NULL DEFAULT 1,

    CONSTRAINT api_rate_limits_pk
        PRIMARY KEY (client_hash, action, window_start),

    CONSTRAINT api_rate_limits_action_check
        CHECK (action IN ('publish', 'remove')),

    CONSTRAINT api_rate_limits_hash_check
        CHECK (client_hash ~ '^[0-9a-f]{64}$'),

    CONSTRAINT api_rate_limits_count_check
        CHECK (request_count > 0)
);

-- 2. Índice para facilitar la limpieza periódica.

CREATE INDEX IF NOT EXISTS idx_api_rate_limits_window_start
ON public.api_rate_limits (window_start);

-- 3. Protección de la tabla.

ALTER TABLE public.api_rate_limits
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.api_rate_limits
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.api_rate_limits
TO service_role;

-- 4. Función de comprobación del límite.
--
-- Publicación: 5 intentos cada 10 minutos.
-- Retirada: 10 intentos cada 10 minutos.
--
-- El incremento se realiza de forma atómica.

CREATE OR REPLACE FUNCTION public.check_api_rate_limit(
    p_client_hash text,
    p_action text
)
RETURNS TABLE (
    allowed boolean,
    remaining integer,
    retry_after integer
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
    v_limit integer;
    v_window_seconds integer := 600;
    v_window_start timestamptz;
    v_now timestamptz := clock_timestamp();
    v_count integer;
    v_retry_after integer;
BEGIN

    -- Validar el identificador recibido.

    IF p_client_hash IS NULL
       OR p_client_hash !~ '^[0-9a-f]{64}$' THEN
        RAISE EXCEPTION 'Invalid client identifier';
    END IF;

    -- Determinar el límite según la operación.

    CASE p_action
        WHEN 'publish' THEN
            v_limit := 5;
        WHEN 'remove' THEN
            v_limit := 10;
        ELSE
            RAISE EXCEPTION 'Invalid rate limit action';
    END CASE;

    -- Calcular el inicio de la ventana temporal.

    v_window_start := to_timestamp(
        floor(
            extract(epoch FROM v_now) / v_window_seconds
        ) * v_window_seconds
    );

    -- Registrar el intento.
    -- El contador se limita al máximo permitido más uno.

    INSERT INTO public.api_rate_limits AS rl (
        client_hash,
        action,
        window_start,
        request_count
    )
    VALUES (
        p_client_hash,
        p_action,
        v_window_start,
        1
    )
    ON CONFLICT (client_hash, action, window_start)
    DO UPDATE SET
        request_count = least(
            rl.request_count + 1,
            v_limit + 1
        )
    RETURNING request_count INTO v_count;

    -- Calcular los segundos hasta la siguiente ventana.

    v_retry_after := greatest(
        1,
        ceil(
            extract(
                epoch FROM (
                    v_window_start
                    + make_interval(secs => v_window_seconds)
                    - v_now
                )
            )
        )::integer
    );

    RETURN QUERY
    SELECT
        v_count <= v_limit,
        greatest(0, v_limit - v_count),
        CASE
            WHEN v_count > v_limit THEN v_retry_after
            ELSE 0
        END;

END;
$function$;

-- 5. Restringir la ejecución de la función.

REVOKE ALL
ON FUNCTION public.check_api_rate_limit(text, text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
ON FUNCTION public.check_api_rate_limit(text, text)
TO service_role;

-- 6. Limpieza automática de contadores antiguos.
-- Se ejecuta cada hora, en el minuto 15.

SELECT cron.schedule(
    'reusecity-clean-rate-limits',
    '15 * * * *',
    $$
        DELETE FROM public.api_rate_limits
        WHERE window_start < now() - interval '24 hours';
    $$
);

COMMIT;