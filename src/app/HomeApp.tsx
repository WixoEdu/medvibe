"use client";

import Link from "next/link";
import styles from "./page.module.css";
import { Glyph } from "@/components/ui/Icon";

const FEATURES = [
  {
    icon: "📝",
    title: "Quiz estilo caso clínico",
    desc: "Preguntas de opción múltiple con retroalimentación inmediata y la fuente de cada respuesta.",
    href: "/quiz",
  },
  {
    icon: "🃏",
    title: "Flashcards con repetición espaciada",
    desc: "Sistema de cajas Leitner: repasa más lo que menos dominas.",
    href: "/flashcards",
  },
  {
    icon: "🎮",
    title: "Juegos de estudio",
    desc: "Memoria, Contrarreloj y Ahorcado médico para repasar sin aburrirte.",
    href: "/juegos",
  },
  {
    icon: "🧠",
    title: "Nemotecnias clave",
    desc: "Las reglas mnemotécnicas más usadas, organizadas por tema.",
    href: "/nemotecnias",
  },
  {
    icon: "🫀",
    title: "Guía HTA 2025",
    desc: "613 preguntas por niveles para aprender de memoria la guía AHA/ACC de hipertensión.",
    href: "/guia-hta",
  },
  {
    icon: "📊",
    title: "Tablas de valores importantes",
    desc: "Valores normales, escalas y clasificaciones que más se preguntan.",
    href: "/tablas",
  },
];

export default function HomeApp() {
  return (
    <div>
      <section className={styles.hero}>
        <h1 className={styles.title}>Prepárate para tu residencia médica en Guatemala</h1>
        <p className={styles.subtitle}>
          Medvibe organiza tu estudio por las áreas troncales del examen: Medicina Interna, Cirugía,
          Pediatría, Ginecología-Obstetricia y Salud Pública. Practica con quiz, flashcards, juegos y
          nemotecnias — cada dato incluye de dónde se obtuvo.
        </p>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderCentered}>
          <h2 className={styles.sectionTitle}>Cómo estudiar con Medvibe</h2>
        </div>
        <div className={styles.featureGrid}>
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className={styles.featureCard}>
              <span className={styles.featureIcon} aria-hidden="true">
                <Glyph e={f.icon} />
              </span>
              <span className={styles.featureTitle}>{f.title}</span>
              <span className={styles.featureDesc}>{f.desc}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
