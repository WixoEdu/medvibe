"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { useContent } from "@/contexts/ContentContext";
import styles from "./Breadcrumbs.module.css";

interface Crumb {
  href: string;
  label: string;
  icon: string;
}

const SEGMENTS: Record<string, { label: string; icon: string }> = {
  quiz: { label: "Quiz", icon: "quiz" },
  flashcards: { label: "Flashcards", icon: "cards" },
  juegos: { label: "Juegos", icon: "gamepad" },
  memoria: { label: "Memoria", icon: "grid" },
  contrarreloj: { label: "Contrarreloj", icon: "clock" },
  ahorcado: { label: "Ahorcado médico", icon: "text" },
  nemotecnias: { label: "Nemotecnias", icon: "brain" },
  tablas: { label: "Tablas", icon: "table" },
  "guia-hta": { label: "Guía HTA 2025", icon: "pulse" },
  "plan-15-dias": { label: "Plan 15 días", icon: "calendar" },
  temas: { label: "Temas", icon: "book" },
  comentarios: { label: "Comentarios", icon: "message" },
  admin: { label: "Admin", icon: "tools" },
  usuarios: { label: "Usuarios", icon: "users" },
  login: { label: "Iniciar sesión", icon: "user" },
  registro: { label: "Crear cuenta", icon: "user" },
  "recuperar-contrasena": { label: "Recuperar contraseña", icon: "key" },
  "actualizar-contrasena": { label: "Nueva contraseña", icon: "key" },
};

/** Migas de pan al estilo Savia: icono + nombre, con la página actual resaltada. */
export default function Breadcrumbs() {
  const pathname = usePathname();
  const { content } = useContent();
  const parts = pathname.split("/").filter(Boolean);

  const crumbs: Crumb[] = [{ href: "/", label: "Inicio", icon: "home" }];
  let href = "";
  parts.forEach((part, i) => {
    href += `/${part}`;
    const known = SEGMENTS[part];
    if (known) {
      crumbs.push({ href, ...known });
      return;
    }
    // Segmento dinámico, p. ej. /temas/[slug]
    const topic = parts[i - 1] === "temas" ? content?.topics.find((t) => t.id === part) : undefined;
    const label = topic?.shortName ?? decodeURIComponent(part).replace(/-/g, " ");
    crumbs.push({ href, label: label.charAt(0).toUpperCase() + label.slice(1), icon: "book" });
  });

  return (
    <nav aria-label="Migas de pan" className={styles.crumbs}>
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1;
        return (
          <span key={c.href} className={styles.item}>
            {i > 0 && <span className={styles.sep}>/</span>}
            {last ? (
              <span className={styles.current} aria-current="page">
                <Icon name={c.icon} size={18} />
                {c.label}
              </span>
            ) : (
              <Link href={c.href} className={styles.link}>
                <Icon name={c.icon} size={18} />
                {c.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
