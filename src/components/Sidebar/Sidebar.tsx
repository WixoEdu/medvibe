"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Icon from "@/components/ui/Icon";
import styles from "./Sidebar.module.css";

interface NavLink {
  href: string;
  label: string;
  icon: string;
}

const HOME: NavLink = { href: "/", label: "Inicio", icon: "home" };

/** Lo principal: donde el usuario estudia de verdad. */
const STUDY: NavLink[] = [
  { href: "/quiz", label: "Quiz", icon: "quiz" },
  { href: "/guia-hta", label: "Guía HTA 2025", icon: "pulse" },
];

/** Práctica ligera e interactiva. */
const PRACTICE: NavLink[] = [
  { href: "/flashcards", label: "Flashcards", icon: "cards" },
  { href: "/juegos", label: "Juegos", icon: "gamepad" },
];

/** Material de consulta: se lee, no genera resultados. */
const LIBRARY: NavLink[] = [
  { href: "/nemotecnias", label: "Nemotecnias", icon: "brain" },
  { href: "/tablas", label: "Tablas", icon: "table" },
  { href: "/plan-15-dias", label: "Plan 15 días", icon: "calendar" },
];

export default function Sidebar({
  open,
  onClose,
  onToggleCollapse,
}: {
  open: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const { user, isAdmin } = useAuth();

  const displayName = user?.email ? user.email.split("@")[0] : "Invitado";
  const initial = displayName.charAt(0).toUpperCase();

  const account: NavLink[] = user
    ? [
        { href: "/comentarios", label: "Comentarios", icon: "message" },
        ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: "tools" }] : []),
      ]
    : [];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  function renderLink(link: NavLink, variant: "primary" | "secondary" | "plain" = "plain") {
    const active = isActive(link.href);
    return (
      <Link
        key={link.href}
        href={link.href}
        title={link.label}
        className={`${styles.link} ${variant === "primary" ? styles.linkPrimary : ""} ${
          variant === "secondary" ? styles.linkSecondary : ""
        } ${active ? styles.linkActive : ""}`}
        onClick={onClose}
      >
        <span className={styles.linkIcon} aria-hidden="true">
          <Icon name={link.icon} size={variant === "primary" ? 18 : 16} />
        </span>
        <span className={styles.linkLabel}>{link.label}</span>
      </Link>
    );
  }

  return (
    <>
      {open && <div className={styles.scrim} onClick={onClose} aria-hidden="true" />}
      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
        <div className={styles.head}>
          <Link href="/" className={styles.brand} onClick={onClose}>
            <span className={styles.brandMark} aria-hidden="true">
              <Icon name="heart" size={20} fill />
            </span>
            <span className={styles.brandText}>
              Medvibe
              <span className={styles.brandSub}>Oposición Guatemala</span>
            </span>
          </Link>
          <button
            type="button"
            className={styles.collapseButton}
            onClick={onToggleCollapse}
            aria-label="Colapsar o expandir el menú"
            title="Colapsar o expandir el menú"
          >
            <Icon name="panel" size={20} />
          </button>
        </div>
        <Link href="/quiz" className={styles.cta} onClick={onClose} title="Empezar a estudiar">
          <Icon name="bolt" size={18} />
          <span className={styles.ctaLabel}>Empezar a estudiar</span>
        </Link>
        <nav className={styles.nav} aria-label="Navegación principal">
          {renderLink(HOME)}

          <span className={styles.groupLabel}>Estudiar</span>
          {renderLink(STUDY[0], "primary")}
          {renderLink(STUDY[1])}

          <span className={styles.groupLabel}>Practicar</span>
          {PRACTICE.map((l) => renderLink(l, "secondary"))}

          <span className={styles.groupLabel}>Biblioteca</span>
          {LIBRARY.map((l) => renderLink(l, "secondary"))}

          {account.length > 0 && (
            <>
              <span className={styles.groupLabel}>Cuenta</span>
              {account.map((l) => renderLink(l, "secondary"))}
            </>
          )}
        </nav>
        <div className={styles.footer}>
          <div className={styles.utilList}>
            <button type="button" className={styles.utilItem} title="Próximamente">
              <Icon name="bell" size={20} />
              <span className={styles.utilLabel}>Notificaciones</span>
              <span className={styles.badge}>3</span>
            </button>
            <button type="button" className={styles.utilItem} title="Próximamente">
              <Icon name="gear" size={20} />
              <span className={styles.utilLabel}>Ajustes</span>
            </button>
            <button type="button" className={styles.utilItem} title="Próximamente">
              <Icon name="help" size={20} />
              <span className={styles.utilLabel}>Ayuda</span>
            </button>
          </div>
          <div className={styles.profile}>
            <span className={styles.avatarRing} aria-hidden="true">
              <span className={styles.avatar}>{initial}</span>
            </span>
            <span className={styles.profileText}>
              <strong className={styles.profileName}>{displayName}</strong>
              <span className={styles.profileRole}>{user ? "Estudiante · Medvibe" : "Modo invitado"}</span>
            </span>
            <button type="button" className={styles.profileMenu} aria-label="Más opciones" title="Próximamente">
              <Icon name="dots" size={18} sw={2.5} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
