"use client";

import { useMemo, useState } from "react";
import type { HtaQuestion } from "@/types/content";
import { shuffle } from "@/lib/shuffle";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { STORAGE_KEYS, EMPTY_HTA_LEVELS, type HtaLevelsState } from "@/lib/storageKeys";
import { useFocusMode } from "@/lib/useFocusMode";
import { useQuizHistory } from "@/lib/progress/useQuizHistory";
import Icon from "@/components/ui/Icon";
import ContentGate from "@/components/ui/ContentGate";
import type { ContentBundle } from "@/contexts/ContentContext";
import SourceTag from "@/components/ui/SourceTag";
import quiz from "../quiz/quiz.module.css";
import styles from "./hta.module.css";
import { Glyph } from "@/components/ui/Icon";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const COUNT_OPTIONS = [20, 50, 100];

type Mode = "quiz" | "memorizar";
type View = "niveles" | "libre";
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

const PASS_PCT = 70;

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

  const levels = useMemo(() => {
    const map = new Map<number, HtaQuestion[]>();
    for (const q of all) map.set(q.level, [...(map.get(q.level) ?? []), q]);
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [all]);

  const [progress, setProgress] = useLocalStorage<HtaLevelsState>(STORAGE_KEYS.htaLevels, EMPTY_HTA_LEVELS);
  const [view, setView] = useState<View>("niveles");
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>("config");
  const { addAttempt } = useQuizHistory();
  useFocusMode(stage === "session");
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

  function startLevel(level: number) {
    const qs = levels.find(([l]) => l === level)?.[1] ?? [];
    setActiveLevel(level);
    begin(shuffle(qs));
  }

  function start() {
    setActiveLevel(null);
    begin(shuffle(pool).slice(0, Math.min(count, pool.length)));
  }

  function begin(picked: HtaQuestion[]) {
    setItems(picked.map(prepare));
    setIndex(0);
    setAnswers([]);
    setSelected(null);
    setRevealed(false);
    setKnown([]);
    setReview([]);
    setStage("session");
  }

  function finishLevel(correct: number) {
    if (activeLevel === null || items.length === 0) return;
    const pct = Math.round((correct / items.length) * 100);
    setProgress((prev) => {
      const old = prev[activeLevel];
      return {
        ...prev,
        [activeLevel]: {
          best: Math.max(old?.best ?? 0, pct),
          passed: (old?.passed ?? false) || pct >= PASS_PCT,
          attempts: (old?.attempts ?? 0) + 1,
        },
      };
    });
  }

  function next(finalAnswers?: Answer[]) {
    if (finalAnswers) setAnswers(finalAnswers);
    setSelected(null);
    setRevealed(false);
    if (index + 1 >= items.length) {
      if (finalAnswers && mode === "quiz") {
        addAttempt({
          topicId: "hta2025",
          total: finalAnswers.length,
          correct: finalAnswers.filter((a) => a.selectedIndex === a.item.correctIndex).length,
          mode: "practica",
        });
      }
      if (finalAnswers && mode === "quiz" && items.length === levelSize(activeLevel)) {
        finishLevel(finalAnswers.filter((a) => a.selectedIndex === a.item.correctIndex).length);
      }
      setStage("results");
    }
    else setIndex(index + 1);
  }

  function levelSize(l: number | null) {
    return levels.find(([x]) => x === l)?.[1].length ?? -1;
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
            clase y nivel de evidencia, metas, fármacos, tablas y poblaciones especiales. Avanza por niveles: el nivel 1 son 60 preguntas de conocimiento base y cada nivel siguiente se desbloquea al aprobar el anterior.
          </p>
        </header>

        <div className={styles.tabs}>
          <button
            type="button"
            className={`${quiz.pillButton} ${view === "niveles" ? quiz.pillButtonActive : ""}`}
            onClick={() => setView("niveles")}
          >
            <Glyph e="🏆" /> Niveles
          </button>
          <button
            type="button"
            className={`${quiz.pillButton} ${view === "libre" ? quiz.pillButtonActive : ""}`}
            onClick={() => setView("libre")}
          >
            <Glyph e="🎛" /> Práctica libre
          </button>
        </div>

        <div className={quiz.configCard} style={{ marginBottom: "1rem" }}>
        <div className={quiz.fieldGroup}>
          <span className={quiz.fieldLabel}>Modo</span>
          <div className={quiz.pillRow}>
            <button
              type="button"
              className={`${quiz.pillButton} ${mode === "quiz" ? quiz.pillButtonActive : ""}`}
              onClick={() => setMode("quiz")}
            >
              <Glyph e="📝" /> Quiz (opción múltiple)
            </button>
            <button
              type="button"
              className={`${quiz.pillButton} ${mode === "memorizar" ? quiz.pillButtonActive : ""}`}
              onClick={() => setMode("memorizar")}
            >
              <Glyph e="🧠" /> Memorizar (recuerdo activo)
            </button>
          </div>
        </div>

          {mode === "memorizar" && view === "niveles" && (
            <span className={styles.stats}>
              En modo Memorizar repasas el nivel con tarjetas; para aprobar el nivel usa el modo Quiz.
            </span>
          )}
        </div>

        {view === "niveles" && (
          <div className={styles.levelGrid}>
            {levels.map(([level, qs], idx) => {
              const prog = progress[level];
              const unlocked = idx === 0 || Boolean(progress[levels[idx - 1][0]]?.passed);
              const label = (sec: string) => sec.match(/^(Tablas?\s[\d y]+|[\d.]+)/)?.[0].trim() ?? sec.slice(0, 14);
              const title = `${label(qs[0].section)} → ${label(qs[qs.length - 1].section)}`;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={!unlocked}
                  className={`${styles.levelCard} ${prog?.passed ? styles.levelDone : ""}`}
                  onClick={() => startLevel(level)}
                >
                  <span className={styles.levelNum}>{unlocked ? prog?.passed ? <Icon name="check" size={20} /> : level : <Icon name="lock" size={18} />}</span>
                  <span className={styles.levelBody}>
                    <strong>
                      Nivel {level}
                      {level === 1 ? " · Conocimiento base" : ""}
                    </strong>
                    <span className={styles.stats}>
                      {qs.length} preguntas · {level === 1 ? "lo esencial de la guía" : `secciones ${title}`}
                    </span>
                    <span className={styles.stats}>
                      {prog ? `Mejor: ${prog.best}% · ${prog.attempts} intento(s)` : unlocked ? "Sin intentos" : `Aprueba el nivel ${level - 1} (≥${PASS_PCT}%)`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {view === "libre" && (
        <div className={quiz.configCard}>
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
        )}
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
          <button type="button" className={quiz.exitButton} onClick={() => setStage("config")}>
            <Icon name="x" size={14} /> Salir
          </button>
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
                {selected === item.correctIndex ? <><Glyph e="✅" /> ¡Correcto!</> : <><Glyph e="❌" /> Incorrecto</>}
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
            <Glyph e="✅" /> {known.length} · <Glyph e="🔁" /> {review.length}
          </span>
          <button type="button" className={quiz.exitButton} style={{ marginLeft: "1rem" }} onClick={() => setStage("config")}>
            <Icon name="x" size={14} /> Salir
          </button>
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
                  <Glyph e="✅" /> Lo sabía
                </button>
                <button type="button" className={quiz.pillButton} onClick={() => rate(false)}>
                  <Glyph e="🔁" /> Repasar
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
        {mode === "quiz" && activeLevel !== null && items.length === levelSize(activeLevel) && (
          <span className={styles.stats}>
            {pct >= PASS_PCT ? <><Glyph e="🎉" /> ¡Nivel {activeLevel} aprobado!</> : `Necesitas ${PASS_PCT}% para aprobar el nivel.`}
          </span>
        )}
        {mode === "quiz" && activeLevel !== null && items.length === levelSize(activeLevel) && pct >= PASS_PCT && levelSize(activeLevel + 1) > 0 && (
          <button type="button" className={quiz.nextButton} onClick={() => startLevel(activeLevel + 1)}>
            <Glyph e="➡" /> Nivel {activeLevel + 1}
          </button>
        )}
        {missedCount > 0 && (
          <button type="button" className={quiz.nextButton} onClick={retryMissed}>
            <Glyph e="🎯" /> Repasar las {missedCount} falladas
          </button>
        )}
        <button type="button" className={quiz.pillButton} onClick={() => setStage("config")}>
          <Glyph e="🔁" /> Nueva sesión
        </button>
      </div>

      {mode === "quiz" && (
        <div className={quiz.reviewList}>
          {answers.map((a, i) => {
            const ok = a.selectedIndex === a.item.correctIndex;
            return (
              <div key={a.item.q.id} className={quiz.reviewItem}>
                <div className={`${quiz.reviewItemHead} ${ok ? quiz.reviewOk : quiz.reviewBad}`}>
                  <Glyph e={ok ? "✅" : "❌"} /> Pregunta {i + 1} · {a.item.q.section}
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
