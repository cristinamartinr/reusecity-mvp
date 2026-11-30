"use client";

import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

type Coordinates = {
  lat: number;
  lng: number;
};

type Props = {
  location: Coordinates | null;
  onChange: (coords: Coordinates) => void;
};

const DEFAULT_CENTER: Coordinates = {
  lat: 37.3891,
  lng: -5.9845,
};

const markerIcon = new L.Icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41],
});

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

/**
 * Gestiona los clics y el centrado del mapa.
 */
function MapController({
  selected,
  onSelect,
  recenterTarget,
  recenterRequest,
}: {
  selected: Coordinates | null;
  onSelect: (coords: Coordinates) => void;
  recenterTarget: Coordinates | null;
  recenterRequest: number;
}) {
  const map = useMap();

  useMapEvents({
    click(event) {
      onSelect({
        lat: roundCoordinate(event.latlng.lat),
        lng: roundCoordinate(event.latlng.lng),
      });
    },
  });

  useEffect(() => {
    if (recenterTarget && recenterRequest > 0) {
      map.setView(
        [recenterTarget.lat, recenterTarget.lng],
        17,
        { animate: false }
      );
    }
  }, [recenterTarget, recenterRequest, map]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => window.clearTimeout(timer);
  }, [map]);

  return selected ? (
    <Marker
      position={[selected.lat, selected.lng]}
      icon={markerIcon}
    />
  ) : null;
}

export default function LocationPicker({
  location,
  onChange,
}: Props) {
  // Punto provisional marcado en el mapa.
  const [selected, setSelected] =
    useState<Coordinates | null>(location);

  // Solo se centra el mapa cuando lo solicitamos.
  const [recenterTarget, setRecenterTarget] =
    useState<Coordinates | null>(null);

  const [recenterRequest, setRecenterRequest] = useState(0);

  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const attemptedInitialLocation = useRef(false);

  function centerMap(coords: Coordinates) {
    setRecenterTarget(coords);
    setRecenterRequest((current) => current + 1);
  }

  function centerOnCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Tu navegador no permite obtener la ubicación.");
      return;
    }

    setLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: roundCoordinate(position.coords.latitude),
          lng: roundCoordinate(position.coords.longitude),
        };

        if (!validCoordinates(coords)) {
          setError("No se ha podido obtener una ubicación válida.");
          setLocating(false);
          return;
        }

        // Centrar no equivale a seleccionar.
        centerMap(coords);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setError(
          "No se pudo obtener tu ubicación. Puedes desplazarte por el mapa."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  /**
   * Si no existe una ubicación previa, intentamos
   * centrar el mapa en la posición del dispositivo.
   */
  useEffect(() => {
    if (attemptedInitialLocation.current) return;

    attemptedInitialLocation.current = true;

    if (!location) {
      centerOnCurrentLocation();
    }

    // Solo se ejecuta al montar el selector.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Si la ubicación del formulario cambia,
   * actualizamos el punto provisional.
   */
  useEffect(() => {
    setSelected(location);

    if (location) {
      centerMap(location);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  function handleSelect(coords: Coordinates) {
    if (!validCoordinates(coords)) return;

    setSelected(coords);
    setError(null);
  }

  function handleConfirm() {
    if (!selected || !validCoordinates(selected)) return;

    onChange(selected);
  }

  const initialCenter = location ?? DEFAULT_CENTER;

  return (
    <div className="publish-map-section">
      {/* Confirmación visible ANTES del mapa */}
      {selected && (
        <div className="publish-location-confirmed">
          <strong>📍 Ubicación marcada en el mapa</strong>

          <small>
            {selected.lat.toFixed(4)},{" "}
            {selected.lng.toFixed(4)}
          </small>

          <button
            type="button"
            onClick={handleConfirm}
            className="publish-submit"
          >
            ✓ Confirmar esta ubicación
          </button>
        </div>
      )}

      <div
        className="location-picker-map"
        style={{
          width: "100%",
          height: "280px",
          minHeight: "280px",
          position: "relative",
        }}
      >
        <MapContainer
          center={[initialCenter.lat, initialCenter.lng]}
          zoom={location ? 16 : 13}
          scrollWheelZoom={false}
          style={{
            width: "100%",
            height: "100%",
          }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController
            selected={selected}
            onSelect={handleSelect}
            recenterTarget={recenterTarget}
            recenterRequest={recenterRequest}
          />
        </MapContainer>
      </div>

      <button
        type="button"
        onClick={centerOnCurrentLocation}
        disabled={locating}
        className="publish-location-btn"
      >
        {locating
          ? "Buscando tu ubicación…"
          : "📍 Centrar en mi ubicación"}
      </button>

      {error && (
        <p className="publish-hint" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}