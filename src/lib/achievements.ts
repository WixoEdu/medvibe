import type { QuizAttempt, HtaLevelsState } from "./storageKeys";

export interface AchievementDef {
  key: string;
  title: string;
  desc: string;
  icon: string;
}

export interface AchievementCtx {
  history: QuizAttempt[];
  htaLevels: HtaLevelsState;
  masteredCards: number;
}

export interface AchievementState extends AchievementDef {
  unlocked: boolean;
  /** Avance 0-1 hacia el logro. */
  progress: number;
}

const DAY = 86_400_000;
const iso = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Días consecutivos con práctica, hasta hoy (o ayer si hoy aún no se practica). */
export function dayStreak(history: QuizAttempt[], now = Date.now()): number {
  const days = new Set(history.map((h) => iso(h.date)));
  let cursor = now;
  if (!days.has(iso(cursor))) cursor -= DAY;
  let n = 0;
  while (days.has(iso(cursor))) {
    n++;
    cursor -= DAY;
  }
  return n;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { key: "first_quiz", title: "Primer paso", desc: "Completa tu primer quiz.", icon: "check" },
  { key: "quiz_10", title: "Constante", desc: "Completa 10 quizzes.", icon: "quiz" },
  { key: "answers_100", title: "Cien aciertos", desc: "Acumula 100 respuestas correctas.", icon: "target" },
  { key: "answers_500", title: "Medio millar", desc: "Acumula 500 respuestas correctas.", icon: "star" },
  { key: "perfect", title: "Quiz perfecto", desc: "Saca 100% en un quiz de al menos 10 preguntas.", icon: "spark" },
  { key: "streak_3", title: "Racha de 3 días", desc: "Practica 3 días seguidos.", icon: "flame" },
  { key: "streak_7", title: "Racha de 7 días", desc: "Practica 7 días seguidos.", icon: "flame" },
  { key: "hta_1", title: "Base de HTA", desc: "Aprueba el nivel 1 de la Guía HTA.", icon: "heart" },
  { key: "hta_5", title: "Mitad de la guía", desc: "Aprueba 5 niveles de la Guía HTA.", icon: "book" },
  { key: "hta_all", title: "Guía HTA completa", desc: "Aprueba los 10 niveles de la Guía HTA.", icon: "trophy" },
  { key: "cards_25", title: "Memoria de acero", desc: "Domina 25 flashcards (caja 5).", icon: "cards" },
];

export const HTA_LEVEL_COUNT = 10;

export function computeAchievements(ctx: AchievementCtx): AchievementState[] {
  const { history, htaLevels, masteredCards } = ctx;
  const correct = history.reduce((a, h) => a + h.correct, 0);
  const streak = dayStreak(history);
  const passedLevels = Object.values(htaLevels).filter((l) => l.passed).length;
  const perfect = history.some((h) => h.total >= 10 && h.correct === h.total);

  const measure: Record<string, [number, number]> = {
    first_quiz: [history.length, 1],
    quiz_10: [history.length, 10],
    answers_100: [correct, 100],
    answers_500: [correct, 500],
    perfect: [perfect ? 1 : 0, 1],
    streak_3: [streak, 3],
    streak_7: [streak, 7],
    hta_1: [htaLevels["1"]?.passed ? 1 : 0, 1],
    hta_5: [passedLevels, 5],
    hta_all: [passedLevels, HTA_LEVEL_COUNT],
    cards_25: [masteredCards, 25],
  };

  return ACHIEVEMENTS.map((a) => {
    const [have, need] = measure[a.key];
    return { ...a, unlocked: have >= need, progress: Math.min(1, have / need) };
  });
}
