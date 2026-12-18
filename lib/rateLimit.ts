import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export type RateLimitAction = "publish" | "remove";

export type RateLimitResult =
  | {
      allowed: true;
      reason: "ALLOWED";
      remaining: number;
    }
  | {
      allowed: false;
      reason: "RATE_LIMIT_EXCEEDED";
      remaining: number;
      retryAfter: number;
    }
  | {
      allowed: false;
      reason: "SERVICE_ERROR";
    };

/**
 * Obtiene el identificador de red del cliente.
 *
 * En desarrollo local se utiliza un identificador fijo.
 * En producción se requiere la cabecera de Netlify.
 */
function getClientIp(request: Request): string | null {
  if (process.env.NODE_ENV === "development") {
    return "127.0.0.1";
  }

  const ip = request.headers
    .get("x-nf-client-connection-ip")
    ?.trim();

  if (!ip || isIP(ip) === 0) {
    return null;
  }

  return ip;
}

/**
 * Genera un identificador seudonimizado mediante HMAC-SHA256.
 * La dirección IP original no se almacena en Supabase.
 */
function getClientHash(request: Request): string | null {
  const secret = process.env.RATE_LIMIT_SECRET;

  if (!secret || !/^[0-9a-f]{64}$/i.test(secret)) {
    console.error("[RateLimit] Secreto no configurado o inválido.");
    return null;
  }

  const ip = getClientIp(request);

  if (!ip) {
    console.error("[RateLimit] Identificador de red no disponible.");
    return null;
  }

  return createHmac("sha256", Buffer.from(secret, "hex"))
    .update(ip)
    .digest("hex");
}

/**
 * Comprueba el límite de peticiones mediante PostgreSQL.
 *
 * Ante cualquier fallo, se bloquea preventivamente
 * la operación.
 */
export async function checkRateLimit(
  request: Request,
  action: RateLimitAction
): Promise<RateLimitResult> {
  try {
    const clientHash = getClientHash(request);

    if (!clientHash) {
      return {
        allowed: false,
        reason: "SERVICE_ERROR",
      };
    }

    const { data, error } = await supabaseAdmin
      .rpc("check_api_rate_limit", {
        p_client_hash: clientHash,
        p_action: action,
      })
      .abortSignal(AbortSignal.timeout(5000));

    if (error) {
      console.error("[RateLimit] Error consultando el servicio.");

      return {
        allowed: false,
        reason: "SERVICE_ERROR",
      };
    }

    const result = Array.isArray(data) ? data[0] : data;

    if (
      !result ||
      typeof result.allowed !== "boolean" ||
      !Number.isInteger(result.remaining) ||
      result.remaining < 0 ||
      !Number.isInteger(result.retry_after) ||
      result.retry_after < 0
    ) {
      console.error("[RateLimit] Respuesta no válida.");

      return {
        allowed: false,
        reason: "SERVICE_ERROR",
      };
    }

    if (!result.allowed) {
      return {
        allowed: false,
        reason: "RATE_LIMIT_EXCEEDED",
        remaining: 0,
        retryAfter: Math.max(1, result.retry_after),
      };
    }

    return {
      allowed: true,
      reason: "ALLOWED",
      remaining: result.remaining,
    };
  } catch {
    console.error("[RateLimit] Servicio no disponible.");

    return {
      allowed: false,
      reason: "SERVICE_ERROR",
    };
  }
}