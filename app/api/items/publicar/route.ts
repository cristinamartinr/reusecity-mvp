import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { moderateImage } from "@/lib/moderation";
import { checkRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;
const MAX_INPUT_PIXELS = 40_000_000;
const EXPIRATION_HOURS = 24;

const ALLOWED_FORMATS = ["jpeg", "png", "webp"];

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
    const rateLimit = await checkRateLimit(request, "publish");

    if (!rateLimit.allowed) {
      if (rateLimit.reason === "RATE_LIMIT_EXCEEDED") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Has realizado demasiados intentos de publicación. Espera unos minutos antes de volver a intentarlo.",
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
        "El servicio de publicación no está disponible temporalmente. Inténtalo más tarde.",
        "RATE_LIMIT_UNAVAILABLE",
        503
      );
    }

    // 1. Validación de la petición
    const contentType = request.headers.get("content-type");

    if (!contentType?.includes("multipart/form-data")) {
      return errorResponse(
        "Formato de petición no válido.",
        "INVALID_REQUEST",
        400
      );
    }

    const contentLength = Number(
      request.headers.get("content-length")
    );

    if (contentLength > MAX_IMAGE_SIZE + 65536) {
      return errorResponse(
        "La fotografía supera el tamaño máximo permitido.",
        "IMAGE_TOO_LARGE",
        413
      );
    }

    const formData = await request.formData();

    const photo = formData.get("photo");
    const rawLat = formData.get("lat");
    const rawLng = formData.get("lng");
    const rawTitle = formData.get("title");
    const rawDescription = formData.get("description");

    // 2. Validación de la fotografía
    if (!(photo instanceof File) || photo.size === 0) {
      return errorResponse(
        "Debes seleccionar una fotografía.",
        "IMAGE_REQUIRED",
        400
      );
    }

    if (photo.size > MAX_IMAGE_SIZE) {
      return errorResponse(
        "La fotografía supera el tamaño máximo de 3 MB.",
        "IMAGE_TOO_LARGE",
        413
      );
    }

    // 3. Validación de coordenadas
    if (
      typeof rawLat !== "string" ||
      typeof rawLng !== "string" ||
      !rawLat.trim() ||
      !rawLng.trim()
    ) {
      return errorResponse(
        "Debes indicar una ubicación válida.",
        "INVALID_LOCATION",
        400
      );
    }

    const lat = Number(rawLat);
    const lng = Number(rawLng);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return errorResponse(
        "Las coordenadas no son válidas.",
        "INVALID_LOCATION",
        400
      );
    }

    const roundedLat = Number(lat.toFixed(4));
    const roundedLng = Number(lng.toFixed(4));

    // 4. Validación de los campos de texto
    const title =
      typeof rawTitle === "string" ? rawTitle.trim() : "";

    const description =
      typeof rawDescription === "string"
        ? rawDescription.trim()
        : "";

    if (title.length > 120 || description.length > 1000) {
      return errorResponse(
        "El título o la descripción son demasiado largos.",
        "INVALID_TEXT",
        400
      );
    }

    // 5. Normalización y limpieza de la imagen
    let cleanImage: Buffer;

    try {
      const originalBuffer = Buffer.from(
        await photo.arrayBuffer()
      );

      const image = sharp(originalBuffer, {
        limitInputPixels: MAX_INPUT_PIXELS,
        failOn: "error",
      });

      const metadata = await image.metadata();

      if (
        !metadata.format ||
        !ALLOWED_FORMATS.includes(metadata.format)
      ) {
        return errorResponse(
          "El formato de la fotografía no es compatible.",
          "INVALID_IMAGE_FORMAT",
          400
        );
      }

      cleanImage = await image
        .rotate()
        .resize({
          width: MAX_IMAGE_DIMENSION,
          height: MAX_IMAGE_DIMENSION,
          fit: "inside",
          withoutEnlargement: true,
        })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 85 })
        .toBuffer();

    } catch {
      return errorResponse(
        "No se ha podido procesar la fotografía.",
        "INVALID_IMAGE",
        400
      );
    }

    // 6. Moderación preventiva
    const moderation = await moderateImage(cleanImage);

    if (!moderation.allowed) {
      if (moderation.reason === "INAPPROPRIATE_CONTENT") {
        return errorResponse(
          "La fotografía no cumple las normas de publicación de ReUseCity.",
          "INAPPROPRIATE_CONTENT",
          422
        );
      }

      return errorResponse(
        "No podemos comprobar la fotografía en este momento. Inténtalo más tarde.",
        "MODERATION_UNAVAILABLE",
        503
      );
    }

    // 7. Almacenamiento de la imagen aprobada
    const fileName = `${randomUUID()}.jpg`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("item-photos")
      .upload(fileName, cleanImage, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      console.error("[Publicar] Error de almacenamiento.");

      return errorResponse(
        "No se ha podido guardar la fotografía.",
        "UPLOAD_ERROR",
        500
      );
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from("item-photos")
      .getPublicUrl(fileName);

    // 8. Preparación de las fechas
    const createdAt = new Date();

    const expiresAt = new Date(
      createdAt.getTime() +
        EXPIRATION_HOURS * 60 * 60 * 1000
    );

    // 9. Creación del aviso
    const { error: insertError } = await supabaseAdmin
      .from("item_reports")
      .insert({
        title: title || null,
        description: description || null,
        photo_url: publicUrlData.publicUrl,
        lat: roundedLat,
        lng: roundedLng,
        status: "AVAILABLE",
        created_at: createdAt.toISOString(),
        expires_at: expiresAt.toISOString(),
      });

    // 10. Limpieza si falla la creación del aviso
    if (insertError) {
      console.error("[Publicar] Error de inserción.");

      const { error: cleanupError } =
        await supabaseAdmin.storage
          .from("item-photos")
          .remove([fileName]);

      if (cleanupError) {
        console.error("[Publicar] Error de limpieza.");
      }

      return errorResponse(
        "No se ha podido publicar el aviso.",
        "INSERT_ERROR",
        500
      );
    }

    // 11. Confirmación
    return NextResponse.json(
      {
        success: true,
      },
      { status: 201 }
    );

  } catch {
    console.error("[Publicar] Error inesperado.");

    return errorResponse(
      "Se ha producido un error al publicar el aviso.",
      "INTERNAL_ERROR",
      500
    );
  }
}