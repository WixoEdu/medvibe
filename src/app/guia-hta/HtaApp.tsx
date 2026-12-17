"use client";

import { useMemo, useState } from "react";
import type { HtaQuestion } from "@/types/content";
import { shuffle } from "@/lib/shuffle";
import ContentGate from "@/components/ui/ContentGate";
import type { ContentBundle } from "@/contexts/ContentContext";
import SourceTag from "@/components/ui/SourceTag";
import quiz from "../quiz/quiz.module.css";
import styles from "./hta.module.css";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const COUNT_OPTIONS = [20, 50, 100];

type Mode = "quiz" | "memorizar";
type Stage = "config" | "session" | "results";

interface Prepared {
  q: HtaQuestion;
  options: string[];
  correctIndex: number;
}

interface Answer {
  item: Prepared;
  selectedIndex: number | null;
}

function prepare(q: HtaQuestion): Prepared {
  const options = shuffle([q.answer, ...q.wrong]);
  return { q, options, correctIndex: options.indexOf(q.answer) };
}

export default function HtaApp() {
  return <ContentGate>{(content) => <HtaInner content={content} />}</ContentGate>;
}

function HtaInner({ content }: { content: ContentBundle }) {
  const all = content.htaQuestions;
  const sections = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of all) map.set(q.section, (map.get(q.section) ?? 0) + 1);
    return [...map.entries()];
  }, [all]);

  const [stage, setStage] = useState<Stage>("config");
  const [mode, setMode] = useState<Mode>("quiz");
  const [selectedSections, setSelectedSections] = useState<string[]>(() => sections.map(([s]) => s));
  const [count, setCount] = useState(20);

  const [items, setItems] = useState<Prepared[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  const [review, setReview] = useState<string[]>([]);

  const pool = useMemo(() => all.filter((q) => selectedSections.includes(q.section)), [all, selectedSections]);

  function toggleSection(s: string) {
    setSelectedSections((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function start() {
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    setItems(picked.map(prepare));
    setIndex(0);
    setAnswers([]);
    setSelected(null);
    setRevealed(false);
    setKnown([]);
    setReview([]);
    setStage("session");
  }

  function next(finalAnswers?: Answer[]) {
    if (finalAnswers) setAnswers(finalAnswers);
    setSelected(null);
    setRevealed(false);
    if (index + 1 >= items.length) setStage("results");
    else setIndex(index + 1);
  }

  function retryMissed() {
    const missed =
      mode === "quiz"
        ? answers.filter((a) => a.selectedIndex !== a.item.correctIndex).map((a) => a.item.q)
        : items.filter((i) => review.includes(i.q.id)).map((i) => i.q);
    if (missed.length === 0) return;
    setItems(shuffle(missed).map(prepare));
    setIndex(0);
    setAnswers([]);
    setKnown([]);
    setReview([]);
    setSelected(null);
    setRevealed(false);
    setStage("session");
  }

  if (stage === "config") {
    return (
      <div>
        <header className={quiz.pageHeader}>
          <h1 className={quiz.title}>Guía HTA 2025 AHA/ACC</h1>
          <p className={quiz.subtitle}>
            {all.length} preguntas extraídas de la guía completa para aprenderla de memoria: recomendaciones con su
            clase y nivel de evidencia, metas, fármacos, tablas y poblaciones especiales. Elige modo y secciones.
          </p>
        </header>

        <div className={quiz.configCard}>
          <div className={quiz.fieldGroup}>
            <span className={quiz.fieldLabel}>Modo</span>
            <div className={quiz.pillRow}>
              <button
                type="button"
                className={`${quiz.pillButton} ${mode === "quiz" ? quiz.pillButtonActive : ""}`}
                onClick={() => setMode("quiz")}
              >
                📝 Quiz (opción múltiple)
              </button>
              <button
                type="button"
                className={`${quiz.pillButton} ${mode === "memorizar" ? quiz.pillButtonActive : ""}`}
                onClick={() => setMode("memorizar")}
              >
                🧠 Memorizar (recuerdo activo)
              </button>
            </div>
          </div>

          <div className={quiz.fieldGroup}>
            <span className={quiz.fieldLabel}>
              Secciones ({selectedSections.length}/{sections.length}) · {pool.length} preguntas
            </span>
            <div className={styles.sectionActions}>
              <button type="button" className={styles.linkButton} onClick={() => setSelectedSections(sections.map(([s]) => s))}>
                Todas
              </button>
              <button type="button" className={styles.linkButton} onClick={() => setSelectedSections([])}>
                Ninguna
              </button>
            </div>
            <div className={styles.sectionList}>
              {sections.map(([s, n]) => {
                const active = selectedSections.includes(s);
                return (
                  <label key={s} className={`${quiz.topicOption} ${active ? quiz.topicOptionActive : ""}`}>
                    <input type="checkbox" checked={active} onChange={() => toggleSection(s)} />
                    {s} ({n})
                  </label>
                );
              })}
            </div>
          </div>

          <div className={quiz.fieldGroup}>
            <span className={quiz.fieldLabel}>Cantidad de preguntas</span>
            <div className={quiz.pillRow}>
              {COUNT_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`${quiz.pillButton} ${count === c ? quiz.pillButtonActive : ""}`}
                  onClick={() => setCount(c)}
                >
                  {c}
                </button>
              ))}
              <button
                type="button"
                className={`${quiz.pillButton} ${count >= pool.length ? quiz.pillButtonActive : ""}`}
                onClick={() => setCount(pool.length)}
              >
                Todas ({pool.length})
              </button>
            </div>
          </div>

          <button type="button" className={quiz.startButton} disabled={pool.length === 0} onClick={start}>
            Comenzar →
          </button>
        </div>
      </div>
    );
  }

  const item = items[index];

  if (stage === "session" && item && mode === "quiz") {
    return (
      <div>
        <div className={quiz.sessionTopBar}>
          <span className={quiz.progressText}>
            Pregunta {index + 1} de {items.length}
          </span>
        </div>
        <div className={quiz.progressTrack}>
          <div className={quiz.progressFill} style={{ width: `${(index / items.length) * 100}%` }} />
        </div>

        <div className={quiz.questionCard}>
          <div className={quiz.questionMeta}>
            <span className={quiz.subtopicTag}>{item.q.section}</span>
          </div>
          <p className={quiz.stem}>{item.q.stem}</p>
          <div className={quiz.options}>
            {item.options.map((opt, i) => {
              let cls = quiz.option;
              if (revealed) {
                if (i === item.correctIndex) cls += ` ${quiz.optionCorrect}`;
                else if (i === selected) cls += ` ${quiz.optionIncorrect}`;
              }
              return (
                <button
                  key={i}
                  type="button"
                  className={cls}
                  onClick={() => {
                    if (revealed) return;
                    setSelected(i);
                    setRevealed(true);
                  }}
                  disabled={revealed}
                >
                  <span className={quiz.optionLetter}>{OPTION_LETTERS[i]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className={quiz.feedback}>
              <p
                className={`${quiz.feedbackHeading} ${
                  selected === item.correctIndex ? quiz.correctHeading : quiz.incorrectHeading
                }`}
              >
                {selected === item.correctIndex ? "✅ ¡Correcto!" : "❌ Incorrecto"}
              </p>
              <p style={{ marginBottom: "0.6rem" }}>{item.q.explanation}</p>
              <SourceTag source={item.q.source} />
            </div>
          )}

          <div className={quiz.actionsRow}>
            <button
              type="button"
              className={quiz.nextButton}
              disabled={!revealed}
              onClick={() => next([...answers, { item, selectedIndex: selected }])}
            >
              {index + 1 >= items.length ? "Ver resultados" : "Siguiente →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "session" && item && mode === "memorizar") {
    function rate(ok: boolean) {
      if (ok) setKnown((k) => [...k, item.q.id]);
      else setReview((r) => [...r, item.q.id]);
      next();
    }
    return (
      <div>
        <div className={quiz.sessionTopBar}>
          <span className={quiz.progressText}>
            Tarjeta {index + 1} de {items.length}
          </span>
          <span className={styles.stats}>
            ✅ {known.length} · 🔁 {review.length}
          </span>
        </div>
        <div className={quiz.progressTrack}>
          <div className={quiz.progressFill} style={{ width: `${(index / items.length) * 100}%` }} />
        </div>

        <div className={styles.flashCard}>
          <span className={styles.flashSide}>{item.q.section}</span>
          <p className={styles.flashText}>{item.q.stem}</p>
          {revealed ? (
            <>
              <div className={styles.answerBox}>
                <span className={styles.flashSide}>Respuesta</span>
                <p className={styles.flashText}>{item.q.answer}</p>
              </div>
              <p>{item.q.explanation}</p>
              <div className={styles.rateRow}>
                <button type="button" className={quiz.nextButton} onClick={() => rate(true)}>
                  ✅ Lo sabía
                </button>
                <button type="button" className={quiz.pillButton} onClick={() => rate(false)}>
                  🔁 Repasar
                </button>
              </div>
            </>
          ) : (
            <div className={styles.rateRow}>
              <button type="button" className={quiz.nextButton} onClick={() => setRevealed(true)}>
                Mostrar respuesta
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Resultados
  const total = items.length;
  const good =
    mode === "quiz" ? answers.filter((a) => a.selectedIndex === a.item.correctIndex).length : known.length;
  const missedCount = total - good;
  const pct = total > 0 ? Math.round((good / total) * 100) : 0;

  return (
    <div className={quiz.resultsCard}>
      <div className={quiz.scoreValue}>{pct}%</div>
      <p className={quiz.scoreLabel}>
        {good} de {total} {mode === "quiz" ? "respuestas correctas" : "tarjetas dominadas"}
      </p>
      <div className={quiz.resultsActions}>
        {missedCount > 0 && (
          <button type="button" className={quiz.nextButton} onClick={retryMissed}>
            🎯 Repasar las {missedCount} falladas
          </button>
        )}
        <button type="button" className={quiz.pillButton} onClick={() => setStage("config")}>
          🔁 Nueva sesión
        </button>
      </div>

      {mode === "quiz" && (
        <div className={quiz.reviewList}>
          {answers.map((a, i) => {
            const ok = a.selectedIndex === a.item.correctIndex;
            return (
              <div key={a.item.q.id} className={quiz.reviewItem}>
                <div className={`${quiz.reviewItemHead} ${ok ? quiz.reviewOk : quiz.reviewBad}`}>
                  {ok ? "✅" : "❌"} Pregunta {i + 1} · {a.item.q.section}
                </div>
                <p className={quiz.reviewStem}>{a.item.q.stem}</p>
                {!ok && (
                  <p className={quiz.reviewAnswer}>
                    <strong>Respuesta correcta: </strong>
                    {a.item.q.answer}
                  </p>
                )}
                <p className={quiz.reviewAnswer}>{a.item.q.explanation}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
