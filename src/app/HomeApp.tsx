"use client";

import Link from "next/link";
import { useQuizHistory } from "@/lib/progress/useQuizHistory";
import Icon, { Glyph } from "@/components/ui/Icon";
import styles from "./page.module.css";

/** Complementos que apoyan al quiz. */
const REINFORCE = [
  {
    icon: "🃏",
    title: "Flashcards",
    desc: "Repasa con repetición espaciada lo que más te cuesta del quiz.",
    href: "/flashcards",
  },
  {
    icon: "🧠",
    title: "Nemotecnias",
    desc: "Reglas mnemotécnicas para fijar los datos que más se preguntan.",
    href: "/nemotecnias",
  },
  {
    icon: "📊",
    title: "Tablas",
    desc: "Valores normales, escalas y clasificaciones para consulta rápida.",
    href: "/tablas",
  },
  {
    icon: "🎮",
    title: "Juegos",
    desc: "Memoria, Contrarreloj y Ahorcado médico para repasar sin aburrirte.",
    href: "/juegos",
  },
];

export default function HomeApp() {
  const { history, hydrated } = useQuizHistory();
  const answered = history.reduce((acc, h) => acc + h.total, 0);
  const correct = history.reduce((acc, h) => acc + h.correct, 0);
  const pct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const started = hydrated && history.length > 0;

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
          <h2 className={styles.sectionTitle}>Empieza aquí</h2>
          <p className={styles.sectionLead}>El quiz es el centro de tu estudio: aquí practicas, aprendes y mides tu avance.</p>
        </div>

        <div className={styles.studyGrid}>
          <article className={styles.quizCard}>
            <span className={styles.quizBadge}>Tu práctica principal</span>
            <span className={styles.quizIcon} aria-hidden="true">
              <Icon name="quiz" size={26} />
            </span>
            <h3 className={styles.quizTitle}>Quiz estilo caso clínico</h3>
            <p className={styles.quizDesc}>
              Preguntas de opción múltiple con retroalimentación inmediata y la fuente de cada respuesta. Elige
              tus áreas, la cantidad y el modo, y practica hasta dominarlas.
            </p>
            {started && (
              <p className={styles.quizStats}>
                {history.length} {history.length === 1 ? "quiz completado" : "quizzes completados"} · {answered}{" "}
                preguntas · {pct}% de aciertos
              </p>
            )}
            <Link href="/quiz" className={styles.quizButton}>
              {started ? "Continuar practicando" : "Empezar quiz"} <Icon name="arrow" size={18} />
            </Link>
          </article>

          <Link href="/guia-hta" className={styles.studyCard}>
            <span className={styles.featureIcon} aria-hidden="true">
              <Icon name="pulse" size={20} />
            </span>
            <span className={styles.featureTitle}>Guía HTA 2025</span>
            <span className={styles.featureDesc}>
              613 preguntas por niveles para aprender de memoria la guía AHA/ACC de hipertensión.
            </span>
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderCentered}>
          <h2 className={styles.sectionTitle}>Para reforzar tu estudio</h2>
          <p className={styles.sectionLead}>Complementos que te ayudan a fijar lo que practicas en el quiz.</p>
        </div>
        <div className={styles.reinforceGrid}>
          {REINFORCE.map((f) => (
            <Link key={f.href} href={f.href} className={styles.reinforceCard}>
              <span className={styles.reinforceIcon} aria-hidden="true">
                <Glyph e={f.icon} size={18} />
              </span>
              <span>
                <span className={styles.featureTitle}>{f.title}</span>
                <span className={styles.featureDesc}>{f.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
