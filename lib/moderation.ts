import "server-only";

const MODERATION_URL = "https://api.openai.com/v1/moderations";
const MODERATION_MODEL = "omni-moderation-latest";
const MODERATION_TIMEOUT_MS = 15000;

export type ModerationResult = {
  allowed: boolean;
  reason: "ALLOWED" | "INAPPROPRIATE_CONTENT" | "SERVICE_ERROR";
};

export async function moderateImage(
  imageBuffer: Buffer
): Promise<ModerationResult> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error("[Moderation] API key no configurada.");

    return {
      allowed: false,
      reason: "SERVICE_ERROR",
    };
  }

  try {
    const base64 = imageBuffer.toString("base64");

    const response = await fetch(MODERATION_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODERATION_MODEL,
        input: [
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64}`,
            },
          },
        ],
      }),
      signal: AbortSignal.timeout(MODERATION_TIMEOUT_MS),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        "[Moderation] Error del servicio:",
        response.status
      );

      return {
        allowed: false,
        reason: "SERVICE_ERROR",
      };
    }

    const data = await response.json();
    const result = data?.results?.[0];

    if (typeof result?.flagged !== "boolean") {
      console.error("[Moderation] Respuesta no válida.");

      return {
        allowed: false,
        reason: "SERVICE_ERROR",
      };
    }

    if (result.flagged) {
      return {
        allowed: false,
        reason: "INAPPROPRIATE_CONTENT",
      };
    }

    return {
      allowed: true,
      reason: "ALLOWED",
    };
  } catch {
    console.error("[Moderation] Servicio no disponible.");

    return {
      allowed: false,
      reason: "SERVICE_ERROR",
    };
  }
}