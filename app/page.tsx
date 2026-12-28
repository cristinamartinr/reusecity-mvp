"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";

const MapClient = dynamic(() => import("@/components/MapClient"), {
  ssr: false,
  loading: () => (
    <div className="explore-map-placeholder" role="status">Cargando mapa…</div>
  ),
});

type ItemReport = {
  id: string;
  title: string | null;
  description: string | null;
  status: string;
  created_at: string;
  expires_at: string | null;
  lat: number | null;
  lng: number | null;
  photo_url: string | null;
};

const DEFAULT_CENTER = {
  lat: 37.3891,
  lng: -5.9845,
};

function canOptimizePhoto(src: string) {
  try {
    const url = new URL(src);
    return url.origin === "https://pwzbmvzzmekpuabebrzn.supabase.co" &&
      url.pathname.startsWith("/storage/v1/object/public/item-photos/") &&
      !url.search;
  } catch {
    return false;
  }
}

function isExpired(expiresAt: string | null) {
  if (!expiresAt) return false;

  const expiresMs = new Date(expiresAt).getTime();

  return !Number.isNaN(expiresMs) && expiresMs <= Date.now();
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();

  if (Number.isNaN(diffMs)) return "";

  const minutes = Math.max(0, Math.floor(diffMs / 60000));

  if (minutes < 1) return "Hace unos segundos";
  if (minutes < 60) return `Hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `Hace ${hours} h`;

  return `Hace ${Math.floor(hours / 24)} días`;
}

export default function HomePage() {
  const [items, setItems] = useState<ItemReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadItems() {
      const { data, error: queryError } = await supabase
        .from("item_reports")
        .select(
          "id,title,description,status,created_at,expires_at,lat,lng,photo_url"
        )
        .eq("status", "AVAILABLE")
        .order("created_at", { ascending: false });

      if (queryError) {
        setError("No se han podido cargar los objetos.");
        setLoading(false);
        return;
      }

      const availableItems = ((data ?? []) as ItemReport[]).filter(
        (item) => !isExpired(item.expires_at)
      );

      setItems(availableItems);
      setLoading(false);
    }

    loadItems();
  }, []);

  const recentItems = items.slice(0, 4);

  const mapItems = items
    .filter(
      (item) =>
        item.lat != null &&
        item.lng != null &&
        Number.isFinite(item.lat) &&
        Number.isFinite(item.lng)
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      created_at: item.created_at,
      lat: item.lat as number,
      lng: item.lng as number,
      photo_url: item.photo_url,
    }));

  return (
    <main className="explore-page">
      <header className="explore-header">
        <span className="explore-brand">♻️ ReUseCity</span>

        <h1>Dale una segunda vida a los objetos</h1>

        <p>
          Descubre objetos reutilizables que otras personas han compartido.
        </p>
      </header>

      <section className="explore-section" aria-labelledby="map-heading">
        <div className="explore-section-heading">
          <h2 id="map-heading">Explora el mapa</h2>

          <Link href="/mapa" className="explore-text-link">
            Ver mapa completo →
          </Link>
        </div>

        <div className="explore-map-slot">
        {loading && <div className="explore-map-placeholder" role="status">Cargando objetos…</div>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && (
          <>
            {mapItems.length > 0 ? (
              <MapClient
                center={DEFAULT_CENTER}
                items={mapItems}
                height={280}
              />
            ) : (
              <div className="explore-empty">
                Todavía no hay objetos disponibles en el mapa.
              </div>
            )}
          </>
        )}
        </div>
      </section>

      <section
        className="explore-section"
        aria-labelledby="recent-heading"
      >
        <div className="explore-section-heading">
          <h2 id="recent-heading">Objetos recientes</h2>

          <Link href="/lista" className="explore-text-link">
            Ver todos →
          </Link>
        </div>

        {!loading && !error && recentItems.length === 0 && (
          <div className="explore-empty">
            No hay objetos disponibles en este momento.
          </div>
        )}

        {loading && <span className="sr-only" role="status">Cargando objetos recientes…</span>}
        <div className="explore-items">
          {loading && Array.from({ length: 4 }, (_, index) => (
            <div className="explore-item explore-item-skeleton" key={index} aria-hidden="true">
              <div className="explore-item-placeholder" />
              <div className="explore-skeleton-lines"><span /><span /><span /></div>
            </div>
          ))}
          {recentItems.map((item) => {
            const title =
              item.title?.trim() ||
              item.description?.trim() ||
              "Objeto reutilizable";

            return (
              <Link
                href={`/item/${item.id}`}
                key={item.id}
                className="explore-item"
              >
                {item.photo_url ? (
                  <Image
                    src={item.photo_url}
                    width={92}
                    height={92}
                    sizes="(max-width: 640px) 84px, 92px"
                    loading="lazy"
                    unoptimized={!canOptimizePhoto(item.photo_url)}
                    alt={title}
                    className="explore-item-image"
                  />
                ) : (
                  <div className="explore-item-placeholder">
                    ♻️
                  </div>
                )}

                <div className="explore-item-content">
                  <strong>{title}</strong>

                  <span>{timeAgo(item.created_at)}</span>

                  <span className="explore-item-detail">
                    Ver objeto →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="explore-footer">
        <Link href="/normas">Normas y privacidad</Link>
      </footer>
    </main>
  );
}
