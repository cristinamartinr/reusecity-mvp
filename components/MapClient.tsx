"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";

type MapItem = {
  id: string;
  title: string | null;
  description: string | null;
  created_at: string;
  lat: number;
  lng: number;
  photo_url?: string | null;
};

type Props = {
  items: MapItem[];
  center: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number } | null;
  height?: number;
};

const userIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [44, 44],
  iconAnchor: [22, 44],
  popupAnchor: [0, -38],
  shadowSize: [41, 41],
  shadowAnchor: [12, 41],
  className: "reusecity-map-marker",
});

const itemIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [44, 44],
  iconAnchor: [22, 44],
  popupAnchor: [0, -38],
  shadowSize: [41, 41],
  shadowAnchor: [12, 41],
  className: "reusecity-map-marker",
});

function timeAgo(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  if (Number.isNaN(diffMs)) return "";

  const sec = Math.floor(diffMs / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (sec < 60) return "hace unos segundos";
  if (min < 60) return `hace ${min} min`;
  if (hr < 24) return `hace ${hr} h`;
  return `hace ${day} d`;
}

function RecenterMap({
  center,
  hasUserLocation,
}: {
  center: { lat: number; lng: number };
  hasUserLocation: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], hasUserLocation ? 15 : 13, {
      animate: false,
    });
  }, [center, hasUserLocation, map]);

  return null;
}

export default function MapClient({
  items,
  center,
  userLocation,
  height = 520,
}: Props) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [zoomLimits, setZoomLimits] = useState({ min: false, max: false });

  useEffect(() => {
    if (!map) return;
    const update = () => setZoomLimits({
      min: map.getZoom() <= map.getMinZoom(),
      max: map.getZoom() >= map.getMaxZoom(),
    });
    update();
    map.on("zoomend zoomlevelschange", update);
    return () => { map.off("zoomend zoomlevelschange", update); };
  }, [map]);

  return (
    <div>
      <div className="reusecity-map-toolbar" role="group" aria-label="Controles de zoom del mapa">
        <button type="button" aria-label="Acercar mapa" disabled={!map || zoomLimits.max} onClick={() => map?.zoomIn()}>+</button>
        <button type="button" aria-label="Alejar mapa" disabled={!map || zoomLimits.min} onClick={() => map?.zoomOut()}>−</button>
      </div>
    <div
      style={{
        height,
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid #e5e5e5",
      }}
    >
      <MapContainer
        ref={setMap}
        zoomControl={false}
        className="reusecity-map"
        center={[center.lat, center.lng]}
        zoom={userLocation ? 15 : 13}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <RecenterMap center={center} hasUserLocation={!!userLocation} />

        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation ? (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={userIcon}
            alt="Tu ubicación"
            title="Tu ubicación"
          >
            <Popup>
              <strong>Tu ubicación</strong>
            </Popup>
          </Marker>
        ) : null}

        {items.map((it) => {
          const cleanTitle = it.title?.trim() || "";
          const cleanDescription = it.description?.trim() || "";
          const mainLabel =
            cleanTitle || cleanDescription || "Objeto reutilizable";

          return (
            <Marker
              key={it.id}
              position={[it.lat, it.lng]}
              icon={itemIcon}
              alt={`Aviso: ${mainLabel}`}
              title={mainLabel}
            >
              <Popup>
                <div style={{ minWidth: 200 }}>
                  {it.photo_url ? (
                    <img
                      src={it.photo_url}
                      alt={mainLabel}
                      style={{
                        width: "100%",
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 10,
                        marginBottom: 10,
                        display: "block",
                        border: "1px solid #e5e5e5",
                      }}
                    />
                  ) : null}

                  <strong style={{ display: "block", marginBottom: 6 }}>
                    {mainLabel}
                  </strong>

                  {cleanDescription && cleanDescription !== cleanTitle ? (
                    <p style={{ margin: "0 0 6px", opacity: 0.85 }}>
                      {cleanDescription}
                    </p>
                  ) : null}

                  <p style={{ margin: "0 0 8px", fontSize: 12, opacity: 0.7 }}>
                    {timeAgo(it.created_at)}
                  </p>

                  <Link
                    href={`/item/${it.id}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      minHeight: 44,
                      padding: "8px 10px",
                      borderRadius: 10,
                      border: "1px solid #ccc",
                      textDecoration: "none",
                      color: "inherit",
                      background: "white",
                      fontSize: 14,
                    }}
                  >
                    Ver detalle
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
    </div>
  );
}
