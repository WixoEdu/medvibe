"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useContent } from "@/contexts/ContentContext";
import { useQuizHistory } from "@/lib/progress/useQuizHistory";
import { useLeitnerState } from "@/lib/progress/useLeitnerState";
import { LEITNER_BOXES } from "@/lib/leitner";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { STORAGE_KEYS, EMPTY_HTA_LEVELS, type HtaLevelsState } from "@/lib/storageKeys";
import { computeAchievements, dayStreak, HTA_LEVEL_COUNT } from "@/lib/achievements";
import LineChart from "@/components/ui/LineChart";
import Achievements from "./Achievements";
import styles from "./ProgressSummary.module.css";
import { Glyph } from "@/components/ui/Icon";

export default function ProgressSummary() {
  const { user, authAvailable } = useAuth();
  const { content } = useContent();
  const { history, hydrated } = useQuizHistory();
  const { state: leitner } = useLeitnerState();
  const [htaLevels] = useLocalStorage<HtaLevelsState>(STORAGE_KEYS.htaLevels, EMPTY_HTA_LEVELS);

  if (!hydrated) {
    return <div className={styles.empty}>Cargando tu progreso…</div>;
  }

  const masteredCards = Object.values(leitner).filter((e) => e.box === LEITNER_BOXES).length;

  const achievements = computeAchievements({ history, htaLevels, masteredCards });
  const streak = dayStreak(history);
  const passedLevels = Object.values(htaLevels).filter((l) => l.passed).length;

  // Precisión por día (ponderada por número de preguntas).
  const byDay = new Map<string, { c: number; t: number }>();
  for (const h of history) {
    const d = new Date(h.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const cur = byDay.get(key) ?? { c: 0, t: 0 };
    byDay.set(key, { c: cur.c + h.correct, t: cur.t + h.total });
  }
  const accuracy = [...byDay.entries()]
    .filter(([, v]) => v.t > 0)
    .map(([x, v]) => ({ x, y: (v.c / v.t) * 100 }));

  return (
    <div>
      {authAvailable && !user && (
        <p className={styles.syncNote}>
          <Glyph e="💾" /> Tu progreso se guarda solo en este navegador.{" "}
          <Link href="/registro" className={styles.syncLink}>
            Crea una cuenta
          </Link>{" "}
          para sincronizarlo entre dispositivos.
        </p>
      )}
      {user && <p className={styles.syncNote}><Glyph e="☁" /> Progreso sincronizado en la nube con tu cuenta.</p>}

      {history.length === 0 ? (
        <p className={styles.empty}>Todavía no tienes intentos de quiz guardados. Resuelve tu primer quiz para ver tu progreso aquí.</p>
      ) : (
        <div className={styles.grid}>
          <div className={styles.stat}>
            <div className={styles.value}>{history.length}</div>
            <div className={styles.label}>Quiz completados</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.value}>
              {(() => {
                const totalAnswered = history.reduce((acc, h) => acc + h.total, 0);
                const totalCorrect = history.reduce((acc, h) => acc + h.correct, 0);
                return totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
              })()}
              %
            </div>
            <div className={styles.label}>
              Precisión global ({history.reduce((acc, h) => acc + h.correct, 0)}/
              {history.reduce((acc, h) => acc + h.total, 0)})
            </div>
          </div>
          <div className={styles.stat}>
            <div className={styles.value}>
              {masteredCards}/{content ? content.flashcards.length : "…"}
            </div>
            <div className={styles.label}>Flashcards dominadas (caja 5)</div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Precisión por día</h3>
          <LineChart series={[{ name: "Aciertos", color: "var(--color-primary)", points: accuracy }]} unit="%" min={0} max={100} />
        </div>
      )}

      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>
          Guía HTA 2025 · {passedLevels}/{HTA_LEVEL_COUNT} niveles
        </h3>
        <div className={styles.levelBar}>
          {Array.from({ length: HTA_LEVEL_COUNT }, (_, i) => {
            const lp = htaLevels[String(i + 1)];
            return (
              <span
                key={i}
                className={`${styles.levelSeg} ${lp?.passed ? styles.levelSegDone : ""}`}
                title={`Nivel ${i + 1}${lp ? ` · mejor ${lp.best}%` : ""}`}
              />
            );
          })}
        </div>
      </div>

      <div className={styles.panel}>
        <Achievements items={achievements} streak={streak} />
      </div>
    </div>
  );
}
