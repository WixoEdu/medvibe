"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { QuizQuestion, TopicId } from "@/types/content";
import { useFocusMode } from "@/lib/useFocusMode";
import { shuffle } from "@/lib/shuffle";
import { useQuizHistory } from "@/lib/progress/useQuizHistory";
import ContentGate from "@/components/ui/ContentGate";
import type { ContentBundle } from "@/contexts/ContentContext";
import Icon from "@/components/ui/Icon";
import SourceTag from "@/components/ui/SourceTag";
import TopicBadge from "@/components/ui/TopicBadge";
import styles from "./quiz.module.css";
import { Glyph } from "@/components/ui/Icon";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const COUNT_OPTIONS = [10, 20, 30];
const STEPS = ["Áreas", "Cantidad", "Modo"];
const SECONDS_PER_QUESTION_EXAM = 72; // ritmo aproximado ENAM (~1.2 min/pregunta)

type Mode = "practica" | "examen";
type Stage = "config" | "session" | "results";

interface Answer {
  question: QuizQuestion;
  selectedIndex: number | null;
}

export default function QuizApp() {
  return <ContentGate>{(content) => <QuizInner content={content} />}</ContentGate>;
}

function QuizInner({ content }: { content: ContentBundle }) {
  const searchParams = useSearchParams();
  const presetTopic = searchParams.get("tema") as TopicId | null;
  const getTopic = (id: string) => content.topics.find((t) => t.id === id);

  const [stage, setStage] = useState<Stage>("config");
  const [selectedTopics, setSelectedTopics] = useState<TopicId[]>(
    presetTopic && getTopic(presetTopic) ? [presetTopic] : content.topics.map((t) => t.id)
  );
  const [step, setStep] = useState(0);
  const [intro, setIntro] = useState(true);
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState<Mode>("practica");

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const { addAttempt } = useQuizHistory();
  useFocusMode(stage === "session");

  const pool = useMemo(
    () => content.questions.filter((q) => selectedTopics.includes(q.topicId)),
    [content.questions, selectedTopics]
  );

  function toggleTopic(id: TopicId) {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function startQuiz() {
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    setQuestions(picked);
    setAnswers([]);
    setIndex(0);
    setSelected(null);
    setRevealed(false);
    setSecondsLeft(picked.length * SECONDS_PER_QUESTION_EXAM);
    setStage("session");
  }

  const currentQuestion = questions[index];

  function finishQuiz(finalAnswers: Answer[]) {
    const correct = finalAnswers.filter(
      (a) => a.selectedIndex !== null && a.selectedIndex === a.question.correctIndex
    ).length;
    addAttempt({
      topicId: selectedTopics.length === 1 ? selectedTopics[0] : "mixto",
      total: finalAnswers.length,
      correct,
      mode,
    });
    setAnswers(finalAnswers);
    setStage("results");
  }

  useEffect(() => {
    if (stage !== "session" || mode !== "examen") return;
    if (secondsLeft <= 0) {
      // Se difiere con setTimeout para no despachar setState de forma
      // síncrona dentro del cuerpo del efecto.
      const t0 = setTimeout(() => finishQuiz(answers), 0);
      return () => clearTimeout(t0);
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, mode, secondsLeft]);

  function selectOption(i: number) {
    if (revealed) return;
    setSelected(i);
    if (mode === "practica") {
      setRevealed(true);
    }
  }

  function goNext() {
    const finalAnswers = [...answers, { question: currentQuestion, selectedIndex: selected }];
    setAnswers(finalAnswers);
    setSelected(null);
    setRevealed(false);
    if (index + 1 >= questions.length) {
      finishQuiz(finalAnswers);
    } else {
      setIndex(index + 1);
    }
  }

  function restart() {
    setStep(0);
    setIntro(true);
    setStage("config");
  }

  if (stage === "config" && intro) {
    return (
      <div className={styles.welcome}>
        <span className={styles.welcomeIcon}>
          <Icon name="spark" size={26} />
        </span>
        <h1 className={styles.welcomeTitle}>Te damos la bienvenida a Medvibe</h1>
        <p className={styles.welcomeText}>
          Aquí empieza tu camino hacia la residencia médica. Cada día que practicas te acerca a tu
          plaza: casos clínicos al estilo del Examen de Oposición Nacional, con retroalimentación
          inmediata y la fuente de cada respuesta.
        </p>
        <p className={styles.welcomeText}>
          Antes de empezar, arma tu plan de estudio para hoy. Solo te tomará un minuto:
        </p>
        <ol className={styles.welcomeSteps}>
          <li>
            <span className={styles.stepDot}>1</span> Elige las áreas que quieres incluir
          </li>
          <li>
            <span className={styles.stepDot}>2</span> Define cuántas preguntas vas a resolver
          </li>
          <li>
            <span className={styles.stepDot}>3</span> Escoge la modalidad: práctica o examen
          </li>
        </ol>
        <button type="button" className={styles.startButton} onClick={() => setIntro(false)}>
          Armar mi plan de estudio →
        </button>
      </div>
    );
  }

  if (stage === "config") {
    return (
      <div>
        <header className={styles.pageHeader}>
          <h1 className={styles.title}>Arma tu plan de estudio para hoy</h1>
          <p className={styles.subtitle}>
            Elige las áreas, la cantidad de preguntas y la modalidad. Después comienzas a estudiar.
          </p>
        </header>

        <div className={styles.configCard}>
          <ol className={styles.stepper} aria-label="Pasos">
            {STEPS.map((label, i) => (
              <li
                key={label}
                className={`${styles.stepItem} ${i === step ? styles.stepCurrent : ""} ${i < step ? styles.stepDone : ""}`}
                aria-current={i === step ? "step" : undefined}
              >
                <span className={styles.stepDot}>{i < step ? <Icon name="check" size={16} /> : i + 1}</span>
                <span className={styles.stepLabel}>{label}</span>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>¿Qué áreas quieres incluir?</span>
              <div className={styles.topicOptions}>
                {content.topics.map((topic) => {
                  const active = selectedTopics.includes(topic.id);
                  return (
                    <label
                      key={topic.id}
                      className={`${styles.topicOption} ${active ? styles.topicOptionActive : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleTopic(topic.id)}
                        style={{ accentColor: topic.color }}
                      />
                      <Glyph e={topic.icon} /> {topic.shortName}
                    </label>
                  );
                })}
              </div>
              {selectedTopics.length === 0 ? (
                <span className={styles.warnText}>Selecciona al menos un área.</span>
              ) : (
                <span className={styles.stepHint}>{pool.length} preguntas disponibles en las áreas elegidas.</span>
              )}
            </div>
          )}

          {step === 1 && (
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>¿Cuántas preguntas quieres responder?</span>
              <div className={styles.pillRow}>
                {COUNT_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`${styles.pillButton} ${count === c ? styles.pillButtonActive : ""}`}
                    onClick={() => setCount(c)}
                  >
                    {c}
                  </button>
                ))}
                <button
                  type="button"
                  className={`${styles.pillButton} ${count >= pool.length ? styles.pillButtonActive : ""}`}
                  onClick={() => setCount(pool.length)}
                >
                  Todas ({pool.length})
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>¿En qué modo quieres practicar?</span>
              <div className={styles.modeGrid}>
                <button
                  type="button"
                  className={`${styles.modeCard} ${mode === "practica" ? styles.modeCardActive : ""}`}
                  onClick={() => setMode("practica")}
                >
                  <Glyph e="📖" size={22} />
                  <strong>Práctica</strong>
                  <span>Ves si acertaste y la explicación después de cada pregunta.</span>
                </button>
                <button
                  type="button"
                  className={`${styles.modeCard} ${mode === "examen" ? styles.modeCardActive : ""}`}
                  onClick={() => setMode("examen")}
                >
                  <Glyph e="⏱" size={22} />
                  <strong>Examen</strong>
                  <span>Contrarreloj, con la retroalimentación al final.</span>
                </button>
              </div>
              <span className={styles.stepHint}>
                {Math.min(count, pool.length)} preguntas · {selectedTopics.length}{" "}
                {selectedTopics.length === 1 ? "área" : "áreas"} · modo {mode === "practica" ? "práctica" : "examen"}
              </span>
            </div>
          )}

          <div className={styles.stepActions}>
            {step > 0 ? (
              <button type="button" className={styles.backButton} onClick={() => setStep(step - 1)}>
                ← Atrás
              </button>
            ) : (
              <button type="button" className={styles.backButton} onClick={() => setIntro(true)}>
                ← Inicio
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                className={styles.startButton}
                disabled={step === 0 && selectedTopics.length === 0}
                onClick={() => setStep(step + 1)}
              >
                Siguiente →
              </button>
            ) : (
              <button
                type="button"
                className={styles.startButton}
                disabled={selectedTopics.length === 0 || pool.length === 0}
                onClick={startQuiz}
              >
                Comenzar quiz →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (stage === "session" && currentQuestion) {
    const topic = getTopic(currentQuestion.topicId);
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return (
      <div>
        <div className={styles.sessionTopBar}>
          <span className={styles.progressText}>
            Pregunta {index + 1} de {questions.length}
          </span>
          <button type="button" className={styles.exitButton} onClick={restart}>
            <Icon name="x" size={14} /> Salir
          </button>
          {mode === "examen" && (
            <span className={`${styles.timer} ${secondsLeft < 60 ? styles.timerLow : ""}`}>
              <Glyph e="⏱" /> {minutes}:{seconds.toString().padStart(2, "0")}
            </span>
          )}
        </div>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
        </div>

        <div className={styles.questionCard}>
          <div className={styles.questionMeta}>
            {topic && <TopicBadge topic={topic} />}
            <span className={styles.subtopicTag}>{currentQuestion.subtopic}</span>
          </div>
          <p className={styles.stem}>{currentQuestion.stem}</p>
          <div className={styles.options}>
            {currentQuestion.options.map((opt, i) => {
              let optionClass = styles.option;
              if (revealed) {
                if (i === currentQuestion.correctIndex) optionClass += ` ${styles.optionCorrect}`;
                else if (i === selected) optionClass += ` ${styles.optionIncorrect}`;
              } else if (i === selected) {
                optionClass += ` ${styles.optionSelected}`;
              }
              return (
                <button
                  key={i}
                  type="button"
                  className={optionClass}
                  onClick={() => selectOption(i)}
                  disabled={mode === "practica" && revealed}
                >
                  <span className={styles.optionLetter}>{OPTION_LETTERS[i]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className={styles.feedback}>
              <p
                className={`${styles.feedbackHeading} ${
                  selected === currentQuestion.correctIndex ? styles.correctHeading : styles.incorrectHeading
                }`}
              >
                {selected === currentQuestion.correctIndex ? <><Glyph e="✅" /> ¡Correcto!</> : <><Glyph e="❌" /> Incorrecto</>}
              </p>
              <p style={{ marginBottom: "0.6rem" }}>{currentQuestion.explanation}</p>
              <SourceTag source={currentQuestion.source} />
            </div>
          )}

          <div className={styles.actionsRow}>
            {mode === "practica" ? (
              <button type="button" className={styles.nextButton} onClick={goNext} disabled={!revealed}>
                {index + 1 >= questions.length ? "Ver resultados" : "Siguiente →"}
              </button>
            ) : (
              <button type="button" className={styles.nextButton} onClick={goNext} disabled={selected === null}>
                {index + 1 >= questions.length ? "Terminar examen" : "Siguiente →"}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Resultados
  const correctCount = answers.filter(
    (a) => a.selectedIndex !== null && a.selectedIndex === a.question.correctIndex
  ).length;
  const pct = answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0;

  // Áreas donde se falló, para sugerir refuerzo (flashcards, nemotecnias, tablas).
  const missedByTopic = new Map<TopicId, number>();
  for (const a of answers) {
    if (a.selectedIndex !== a.question.correctIndex) {
      missedByTopic.set(a.question.topicId, (missedByTopic.get(a.question.topicId) ?? 0) + 1);
    }
  }
  const weakTopics = [...missedByTopic.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <div className={styles.resultsCard}>
        <div className={styles.scoreValue}>{pct}%</div>
        <p className={styles.scoreLabel}>
          {correctCount} de {answers.length} respuestas correctas
        </p>
        <div className={styles.resultsActions}>
          <button type="button" className={styles.nextButton} onClick={restart}>
            <Glyph e="🔁" /> Nuevo quiz
          </button>
        </div>

        {weakTopics.length > 0 && (
          <section className={styles.reinforce} aria-label="Refuerza lo que fallaste">
            <h3 className={styles.reinforceTitle}>Refuerza lo que fallaste</h3>
            <p className={styles.reinforceLead}>
              Estos complementos te ayudan a fijar las áreas donde más fallaste. Después, vuelve al quiz.
            </p>
            <div className={styles.reinforceList}>
              {weakTopics.map(([topicId, missed]) => {
                const topic = getTopic(topicId);
                if (!topic) return null;
                return (
                  <div key={topicId} className={styles.reinforceRow}>
                    <div className={styles.reinforceTopic}>
                      <TopicBadge topic={topic} />
                      <span className={styles.reinforceCount}>
                        {missed} {missed === 1 ? "fallada" : "falladas"}
                      </span>
                    </div>
                    <div className={styles.reinforceLinks}>
                      <Link href={`/flashcards?tema=${topicId}`} className={styles.reinforceLink}>
                        <Icon name="cards" size={15} /> Flashcards
                      </Link>
                      <Link href={`/nemotecnias?tema=${topicId}`} className={styles.reinforceLink}>
                        <Icon name="brain" size={15} /> Nemotecnias
                      </Link>
                      <Link href={`/tablas?tema=${topicId}`} className={styles.reinforceLink}>
                        <Icon name="table" size={15} /> Tablas
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className={styles.reviewList}>
          {answers.map((a, i) => {
            const ok = a.selectedIndex === a.question.correctIndex;
            return (
              <div key={a.question.id} className={styles.reviewItem}>
                <div className={`${styles.reviewItemHead} ${ok ? styles.reviewOk : styles.reviewBad}`}>
                  <Glyph e={ok ? "✅" : "❌"} /> Pregunta {i + 1}
                </div>
                <p className={styles.reviewStem}>{a.question.stem}</p>
                <p className={styles.reviewAnswer}>
                  <strong>Tu respuesta: </strong>
                  {a.selectedIndex !== null ? a.question.options[a.selectedIndex] : "Sin responder"}
                </p>
                {!ok && (
                  <p className={styles.reviewAnswer}>
                    <strong>Respuesta correcta: </strong>
                    {a.question.options[a.question.correctIndex]}
                  </p>
                )}
                <p className={styles.reviewAnswer}>{a.question.explanation}</p>
                <SourceTag source={a.question.source} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
