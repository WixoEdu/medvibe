"use client";

import Link from "next/link";
import { useQuizHistory } from "@/lib/progress/useQuizHistory";
import Icon, { Glyph } from "@/components/ui/Icon";
import styles from "./page.module.css";

type Card = { icon: string; title: string; desc: string; href: string };

/** Práctica ligera e interactiva. */
const PRACTICE: Card[] = [
  {
    icon: "🃏",
    title: "Flashcards",
    desc: "Repasa con repetición espaciada lo que más te cuesta del quiz.",
    href: "/flashcards",
  },
  {
    icon: "🎮",
    title: "Juegos",
    desc: "Memoria, Contrarreloj y Ahorcado médico para repasar sin aburrirte.",
    href: "/juegos",
  },
];

/** Material de consulta: se lee y se aprende, sin resultados. */
const LIBRARY: Card[] = [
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
    icon: "🗓",
    title: "Plan de 15 días",
    desc: "Calendario de estudio para organizar tu repaso día a día.",
    href: "/plan-15-dias",
  },
];

function CardGrid({ cards }: { cards: Card[] }) {
  return (
    <div className={styles.reinforceGrid}>
      {cards.map((f) => (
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
  );
}

export default function HomeApp() {
  const { history, hydrated } = useQuizHistory();
  const answered = history.reduce((acc, h) => acc + h.total, 0);
  const correct = history.reduce((acc, h) => acc + h.correct, 0);
  const pct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const started = hydrated && history.length > 0;

  return (
    <div>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          <span>Prepárate para tu residencia</span>
          <span>médica en Guatemala</span>
        </h1>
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
              {started ? "Continuar estudiando" : "Empezar a estudiar"} <Icon name="arrow" size={18} />
            </Link>
          </article>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderCentered}>
          <h2 className={styles.sectionTitle}>Practica</h2>
          <p className={styles.sectionLead}>Actividades interactivas para fijar lo que ves en el quiz.</p>
        </div>
        <CardGrid cards={PRACTICE} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderCentered}>
          <h2 className={styles.sectionTitle}>Biblioteca</h2>
          <p className={styles.sectionLead}>Material de consulta para leer, repasar y aprender a tu ritmo.</p>
        </div>
        <CardGrid cards={LIBRARY} />
      </section>
    </div>
  );
}
