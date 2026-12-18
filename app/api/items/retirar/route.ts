import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { checkRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorResponse(
  message: string,
  code: string,
  status: number
) {
  return NextResponse.json(
    { success: false, message, code },
    { status }
  );
}

export async function POST(request: Request) {
  try {
    // 0. Protección frente al abuso de peticiones
    const rateLimit = await checkRateLimit(request, "remove");

    if (!rateLimit.allowed) {
      if (rateLimit.reason === "RATE_LIMIT_EXCEEDED") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Has realizado demasiados intentos de retirada. Espera unos minutos antes de volver a intentarlo.",
            code: "RATE_LIMIT_EXCEEDED",
            retryAfter: rateLimit.retryAfter,
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(rateLimit.retryAfter),
              "Cache-Control": "no-store",
            },
          }
        );
      }

      return errorResponse(
        "El servicio de retirada no está disponible temporalmente. Inténtalo más tarde.",
        "RATE_LIMIT_UNAVAILABLE",
        503
      );
    }

    // 1. Validación de la petición
    const body = await request.json().catch(() => null);
    const id = body?.id;

    if (
      typeof id !== "string" ||
      !UUID_PATTERN.test(id)
    ) {
      return errorResponse(
        "El identificador del aviso no es válido.",
        "INVALID_ITEM_ID",
        400
      );
    }

    // 2. Retirada condicionada al estado y caducidad
    const now = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from("item_reports")
      .update({
        status: "REMOVED",
      })
      .eq("id", id)
      .eq("status", "AVAILABLE")
      .or(`expires_at.is.null,expires_at.gt.${now}`)
      .select("id, status")
      .maybeSingle();

    // 3. Tratamiento de errores
    if (error) {
      console.error("[Retirar] Error de actualización.");

      return errorResponse(
        "No se ha podido retirar el aviso.",
        "UPDATE_ERROR",
        500
      );
    }

    // 4. Comprobar si se ha realizado la retirada
    if (!data) {
      return errorResponse(
        "El aviso ya no está disponible o ha caducado.",
        "ITEM_NOT_AVAILABLE",
        409
      );
    }

    // 5. Confirmación
    return NextResponse.json(
      {
        success: true,
        message: "Aviso retirado correctamente.",
        item: data,
      },
      { status: 200 }
    );

  } catch {
    console.error("[Retirar] Error inesperado.");

    return errorResponse(
      "Se ha producido un error al retirar el aviso.",
      "INTERNAL_ERROR",
      500
    );
  }
}