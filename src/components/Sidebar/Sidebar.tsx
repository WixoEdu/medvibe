"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Icon from "@/components/ui/Icon";
import styles from "./Sidebar.module.css";

const LINKS = [
  { href: "/", label: "Inicio", icon: "home" },
  { href: "/quiz", label: "Quiz", icon: "quiz" },
  { href: "/flashcards", label: "Flashcards", icon: "cards" },
  { href: "/juegos", label: "Juegos", icon: "gamepad" },
  { href: "/nemotecnias", label: "Nemotecnias", icon: "brain" },
  { href: "/tablas", label: "Tablas", icon: "table" },
  { href: "/guia-hta", label: "Guía HTA 2025", icon: "pulse" },
  { href: "/plan-15-dias", label: "Plan 15 días", icon: "calendar" },
];

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { user, isAdmin } = useAuth();

  const links = user
    ? [
        ...LINKS,
        { href: "/comentarios", label: "Comentarios", icon: "message" },
        ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: "tools" }] : []),
      ]
    : LINKS;

  return (
    <>
      {open && <div className={styles.scrim} onClick={onClose} aria-hidden="true" />}
      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
        <Link href="/" className={styles.brand} onClick={onClose}>
          <span className={styles.brandMark} aria-hidden="true">
            <Icon name="heart" size={20} fill />
          </span>
          <span className={styles.brandText}>
            MedVibe
            <span className={styles.brandSub}>Oposición Guatemala</span>
          </span>
        </Link>
        <nav className={styles.nav} aria-label="Navegación principal">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.link} ${active ? styles.linkActive : ""}`}
                onClick={onClose}
              >
                <span className={styles.linkIcon} aria-hidden="true">
                  <Icon name={link.icon} size={17} />
                </span>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
