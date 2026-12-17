"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { QuizQuestion } from "@/types/content";
import { shuffle } from "@/lib/shuffle";
import { useGameScores } from "@/lib/progress/useGameScores";
import ContentGate from "@/components/ui/ContentGate";
import type { ContentBundle } from "@/contexts/ContentContext";
import styles from "./contrarreloj.module.css";
import { Glyph } from "@/components/ui/Icon";

const STARTING_LIVES = 3;
const SECONDS_PER_QUESTION = 15;

type Stage = "config" | "playing" | "done";

export default function ContrarrelojGame() {
  return <ContentGate>{(content) => <ContrarrelojInner content={content} />}</ContentGate>;
}

function ContrarrelojInner({ content }: { content: ContentBundle }) {
  const [stage, setStage] = useState<Stage>("config");
  const [queue, setQueue] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [score, setScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_QUESTION);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const { scores, addScore } = useGameScores();

  const current = queue[qIndex];
  const bestScore = useMemo(() => Math.max(0, ...scores.contrarreloj), [scores.contrarreloj]);

  function startGame() {
    setQueue(shuffle(content.questions));
    setQIndex(0);
    setLives(STARTING_LIVES);
    setScore(0);
    setSecondsLeft(SECONDS_PER_QUESTION);
    setSelected(null);
    setLocked(false);
    setStage("playing");
  }

  function nextQuestion() {
    let nextIndex = qIndex + 1;
    let nextQueue = queue;
    if (nextIndex >= queue.length) {
      nextQueue = shuffle(content.questions);
      nextIndex = 0;
      setQueue(nextQueue);
    }
    setQIndex(nextIndex);
    setSecondsLeft(SECONDS_PER_QUESTION);
    setSelected(null);
    setLocked(false);
  }

  function endGame(finalScore: number) {
    if (finalScore > bestScore) {
      addScore("contrarreloj", finalScore);
    }
    setStage("done");
  }

  function handleTimeout() {
    setLocked(true);
    const remainingLives = lives - 1;
    setLives(remainingLives);
    setTimeout(() => {
      if (remainingLives <= 0) {
        endGame(score);
      } else {
        nextQuestion();
      }
    }, 900);
  }

  useEffect(() => {
    if (stage !== "playing" || locked) return;
    if (secondsLeft <= 0) {
      // Se difiere con setTimeout para no despachar setState de forma
      // síncrona dentro del cuerpo del efecto.
      const t0 = setTimeout(handleTimeout, 0);
      return () => clearTimeout(t0);
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, secondsLeft, locked]);

  function selectAnswer(i: number) {
    if (locked) return;
    setSelected(i);
    setLocked(true);
    const correct = i === current.correctIndex;
    const nextScore = correct ? score + 1 : score;
    if (correct) setScore(nextScore);
    const remainingLives = correct ? lives : lives - 1;
    if (!correct) setLives(remainingLives);
    setTimeout(() => {
      if (remainingLives <= 0) {
        endGame(nextScore);
      } else {
        nextQuestion();
      }
    }, 900);
  }

  if (stage === "config") {
    return (
      <div>
        <header className={styles.pageHeader}>
          <Link href="/juegos" style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
            ← Volver a juegos
          </Link>
          <h1 className={styles.title}><Glyph e="⏱" /> Contrarreloj</h1>
          <p className={styles.subtitle}>
            Tienes {SECONDS_PER_QUESTION} segundos por pregunta y {STARTING_LIVES} vidas. Responde tantas
            preguntas como puedas de todas las áreas del examen antes de perderlas todas.
          </p>
        </header>
        {bestScore > 0 && (
          <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginBottom: "0.5rem" }}>
            <Glyph e="🏆" /> Tu mejor puntaje: {bestScore} respuestas correctas
          </p>
        )}
        <button type="button" className={styles.startButton} onClick={startGame}>
          Jugar →
        </button>
      </div>
    );
  }

  if (stage === "playing" && current) {
    const pct = (secondsLeft / SECONDS_PER_QUESTION) * 100;
    return (
      <div>
        <div className={styles.hud}>
          <div className={styles.hudGroup}>
            <span className={styles.livesRow}>{Array.from({ length: STARTING_LIVES }, (_, i) => (
            <Glyph key={i} e={i < lives ? "❤️" : "🖤"} size={18} />
          ))}</span>
          </div>
          <span className={styles.scoreTag}>Puntaje: {score}</span>
        </div>
        <div className={styles.timerBarTrack}>
          <div
            className={`${styles.timerBarFill} ${pct < 30 ? styles.timerBarFillLow : ""}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className={styles.questionCard}>
          <p className={styles.stem}>{current.stem}</p>
          <div className={styles.options}>
            {current.options.map((opt, i) => {
              let cls = styles.option;
              if (locked) {
                if (i === current.correctIndex) cls += ` ${styles.optionCorrect}`;
                else if (i === selected) cls += ` ${styles.optionIncorrect}`;
              }
              return (
                <button key={i} type="button" className={cls} onClick={() => selectAnswer(i)} disabled={locked}>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryValue}>{score}</div>
      <p className={styles.summaryLabel}>respuestas correctas antes de quedarte sin vidas</p>
      {bestScore > 0 && <p className={styles.summaryLabel}><Glyph e="🏆" /> Mejor puntaje guardado: {bestScore}</p>}
      <button type="button" className={styles.startButton} onClick={startGame}>
        <Glyph e="🔁" /> Jugar otra vez
      </button>
    </div>
  );
}
