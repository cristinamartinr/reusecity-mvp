"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import exifr from "exifr";

const LocationPicker = dynamic(
  () => import("@/components/LocationPicker"),
  { ssr: false }
);

type Coordinates = {
  lat: number;
  lng: number;
};

type LocationSource = "gps" | "exif" | "manual" | null;
type MessageType = "success" | "error" | "info";

function isHeicFile(file: File) {
  return (
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    /\.(heic|heif)$/i.test(file.name)
  );
}

function roundCoordinate(value: number) {
  return Number(value.toFixed(4));
}

function validCoordinates(coords: Coordinates) {
  return (
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180
  );
}

async function extractGpsFromPhoto(
  file: File
): Promise<Coordinates | null> {
  try {
    const gps = await exifr.gps(file);

    if (
      gps?.latitude == null ||
      gps?.longitude == null
    ) {
      return null;
    }

    const coords = {
      lat: roundCoordinate(gps.latitude),
      lng: roundCoordinate(gps.longitude),
    };

    return validCoordinates(coords) ? coords : null;
  } catch {
    return null;
  }
}

async function normalizeImageFile(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;

  const heic2any = (await import("heic2any")).default;

  const converted = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.9,
  });

  const blob = Array.isArray(converted)
    ? converted[0]
    : converted;

  return new File(
    [blob],
    file.name.replace(/\.(heic|heif)$/i, ".jpg"),
    { type: "image/jpeg" }
  );
}

async function removeImageMetadata(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);

  try {
      const canvas = document.createElement("canvas");

      const maxDimension = 1600;

      const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height)
      );

      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("No se pudo procesar la imagen");
    }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.drawImage(
      bitmap,
      0,
      0,
      canvas.width,
      canvas.height
      );

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("No se pudo generar la imagen"));
        },
        "image/jpeg",
        0.85
      );
    });

    return new File(
      [blob],
      file.name.replace(/\.[^.]+$/, "") + ".jpg",
      { type: "image/jpeg" }
    );
  } finally {
    bitmap.close();
  }
}

export default function NuevoPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationSource, setLocationSource] =
    useState<LocationSource>(null);

  const [gettingLocation, setGettingLocation] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] =
    useState<MessageType>("info");

  const photoRequestId = useRef(0);
  const locationRef = useRef<Coordinates | null>(null);
  const locationSourceRef = useRef<LocationSource>(null);
  const submittingRef = useRef(false);

  function updateLocation(
    coords: Coordinates | null,
    source: LocationSource
  ) {
    locationRef.current = coords;
    locationSourceRef.current = source;

    setLocation(coords);
    setLocationSource(source);
  }

  function showMessage(
    text: string,
    type: MessageType = "info"
  ) {
    setMessage(text);
    setMessageType(type);
  }

  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function handleLocation() {
    if (!navigator.geolocation) {
      showMessage(
        "Tu navegador no permite obtener la ubicación.",
        "error"
      );
      return;
    }

    setGettingLocation(true);
    setMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: roundCoordinate(position.coords.latitude),
          lng: roundCoordinate(position.coords.longitude),
        };

        if (!validCoordinates(coords)) {
          setGettingLocation(false);
          showMessage(
            "No se ha podido obtener una ubicación válida.",
            "error"
          );
          return;
        }

        updateLocation(coords, "gps");
        setGettingLocation(false);

        showMessage(
          "Ubicación actual seleccionada.",
          "success"
        );
      },
      () => {
        setGettingLocation(false);
        showMessage(
          "No se pudo obtener tu ubicación. Puedes seleccionarla manualmente en el mapa.",
          "error"
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  async function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const requestId = ++photoRequestId.current;

    setProcessingPhoto(true);
    setPhoto(null);
    setPreviewUrl(null);
    setMessage(null);

    if (locationSourceRef.current === "exif") {
      updateLocation(null, null);
    }

    event.target.value = "";

    try {
      const gps = await extractGpsFromPhoto(selectedFile);

      const normalizedFile = await normalizeImageFile(selectedFile);
      const cleanFile = await removeImageMetadata(normalizedFile);

      if (requestId !== photoRequestId.current) return;

      setPhoto(cleanFile);

      if (gps && !locationRef.current) {
        updateLocation(gps, "exif");

        showMessage(
          "Fotografía añadida. Hemos detectado su ubicación.",
          "success"
        );
      } else if (gps) {
        showMessage(
          "Fotografía añadida. Se mantiene la ubicación seleccionada.",
          "success"
        );
      } else {
        showMessage(
          "Fotografía añadida. Comprueba la ubicación del objeto.",
          "info"
        );
      }
    } catch {
      if (requestId !== photoRequestId.current) return;

      setPhoto(null);

      showMessage(
        "No se pudo procesar la fotografía. Prueba con JPG o PNG.",
        "error"
      );
    } finally {
      if (requestId === photoRequestId.current) {
        setProcessingPhoto(false);
      }
    }
  }

  function handleManualLocation(coords: Coordinates) {
    if (!validCoordinates(coords)) return;

    updateLocation(coords, "manual");

    showMessage(
      "Ubicación confirmada en el mapa.",
      "success"
    );

    setShowLocationPicker(false);
  }

  async function handleSubmit() {
    if (submittingRef.current || loading || processingPhoto || gettingLocation) {
      return;
    }

    if (!photo) {
      showMessage("Añade una fotografía del objeto.", "error");
      return;
    }

    const selectedLocation = locationRef.current;
    if (!selectedLocation || !validCoordinates(selectedLocation)) {
      showMessage(
        "Indica dónde se encuentra el objeto antes de publicar.",
        "error"
      );
      return;
    }

    if (photo.size > 3 * 1024 * 1024) {
      showMessage(
        "La fotografía supera el tamaño máximo de 3 MB. Selecciona otra imagen.",
        "error"
      );
      return;
    }

    if (title.trim().length > 120 || description.trim().length > 1000) {
      showMessage("El título o la descripción son demasiado largos.", "error");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    showMessage("Comprobando la fotografía y publicando el objeto…", "info");

    try {
      const formData = new FormData();
      formData.append("photo", photo, "photo.jpg");
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("lat", String(selectedLocation.lat));
      formData.append("lng", String(selectedLocation.lng));

      const response = await fetch("/api/items/publicar", {
        method: "POST",
        body: formData,
      });
      const result = await response.json().catch(() => null);

      if (response.status === 413) {
        throw new Error("La fotografía supera el tamaño máximo permitido.");
      }

      if (!response.ok || result?.success !== true) {
        throw new Error(
          typeof result?.message === "string"
            ? result.message
            : "No se ha podido publicar el objeto. Inténtalo más tarde."
        );
      }

      router.push("/lista?created=1");
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Se ha producido un error inesperado.",
        "error"
      );
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="publish-page">
      <Link href="/" className="back-link">
        ← Volver a explorar
      </Link>

      <header className="publish-header">
        <h1>Publicar un objeto</h1>

        <p>
          Comparte algo que otra persona pueda reutilizar.
          Solo necesitas una foto y su ubicación.
        </p>
      </header>

      <div className="publish-card">
        <section className="publish-section">
          <h2>📷 Fotografía del objeto *</h2>

          <label className="publish-photo-picker">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Vista previa del objeto"
                className="publish-photo-preview"
              />
            ) : (
              <span className="publish-photo-placeholder">
                <span className="publish-photo-icon">📷</span>
                <strong>Añadir fotografía</strong>
                <small>
                  Selecciona una imagen de tu dispositivo
                </small>
              </span>
            )}

            <input
              type="file"
              accept="image/*,.heic,.heif"
              onChange={handlePhotoChange}
              disabled={processingPhoto || loading}
              className="publish-file-input"
              aria-label="Seleccionar fotografía del objeto"
            />
          </label>

          {photo && (
            <p className="publish-hint">
              ✓ Fotografía seleccionada. Pulsa sobre ella para cambiarla.
            </p>
          )}

          {processingPhoto && (
            <p className="publish-hint">
              Procesando fotografía…
            </p>
          )}
        </section>

        <section className="publish-section">
          <h2>📍 Ubicación del objeto *</h2>

          <p className="publish-hint">
            Indica dónde se encuentra el objeto, no dónde se tomó
            necesariamente la fotografía.
          </p>

          <button
            type="button"
            onClick={handleLocation}
            disabled={gettingLocation || loading}
            className="publish-location-btn"
          >
            {gettingLocation
              ? "Obteniendo ubicación…"
              : "📍 Usar mi ubicación actual"}
          </button>

          <button
            type="button"
            onClick={() =>
              setShowLocationPicker((current) => !current)
            }
            disabled={loading}
            className="publish-map-btn"
            aria-expanded={showLocationPicker}
          >
            {showLocationPicker
              ? "Ocultar mapa"
              : "🗺️ Elegir ubicación en el mapa"}
          </button>

          {showLocationPicker && (
            <div className="publish-map-section">
              <p className="publish-hint">
                Desplaza el mapa y toca el punto donde se encuentra
                el objeto. Después, confirma la ubicación.
              </p>

              <LocationPicker
                location={location}
                onChange={handleManualLocation}
              />
            </div>
          )}

          {/* No duplicamos la ubicación mientras el mapa está abierto */}
          {location && !showLocationPicker && (
            <div className="publish-location-confirmed">
              <strong>✓ Ubicación seleccionada</strong>

              <span>
                {locationSource === "exif"
                  ? "Detectada desde la fotografía"
                  : locationSource === "manual"
                    ? "Seleccionada en el mapa"
                    : "Obtenida desde tu dispositivo"}
              </span>

              <small>
                {location.lat.toFixed(4)},{" "}
                {location.lng.toFixed(4)}
              </small>
            </div>
          )}
        </section>

        <section className="publish-section">
          <h2>Información adicional</h2>

          <label
            htmlFor="publish-title"
            className="publish-label"
          >
            Título (opcional)
          </label>

          <input
            id="publish-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ej. Silla de madera"
            className="publish-input"
            disabled={loading}
          />

          <label
            htmlFor="publish-description"
            className="publish-label"
          >
            Descripción (opcional)
          </label>

          <textarea
            id="publish-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Añade algún detalle que pueda resultar útil"
            className="publish-textarea"
            disabled={loading}
          />
        </section>

        <div className="publish-expiry">
          ⏱️ Los avisos caducan automáticamente a las 24 horas.
        </div>

        {message && (
          <div
            role={messageType === "error" ? "alert" : "status"}
            className={`publish-message publish-message-${messageType}`}
          >
            {message}
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || processingPhoto || gettingLocation}
          className="publish-submit"
        >
          {loading ? "Publicando…" : "Publicar objeto"}
        </button>

        <p className="publish-notice">
          Al publicar aceptas las{" "}
          <Link href="/normas">
            normas de uso y privacidad
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
