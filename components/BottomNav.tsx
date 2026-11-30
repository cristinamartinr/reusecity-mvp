"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/", label: "Explorar", icon: "🗺️" },
  { href: "/nuevo", label: "Publicar", icon: "➕" },
  { href: "/alertas", label: "Alertas", icon: "🔔" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {navigation.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/" ||
              pathname.startsWith("/mapa") ||
              pathname.startsWith("/lista") ||
              pathname.startsWith("/item/")
            : pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`bottom-nav__item ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="bottom-nav__icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}