"use client";

import Icon from "@/components/ui/Icon";
import type { AchievementState } from "@/lib/achievements";
import styles from "./Achievements.module.css";

export default function Achievements({ items, streak }: { items: AchievementState[]; streak: number }) {
  const done = items.filter((a) => a.unlocked).length;
  return (
    <section aria-label="Logros">
      <div className={styles.head}>
        <h3 className={styles.title}>Logros</h3>
        <span className={styles.count}>
          {done}/{items.length}
        </span>
        <span className={`${styles.streak} ${streak > 0 ? styles.streakOn : ""}`}>
          <Icon name="flame" size={16} /> {streak} {streak === 1 ? "día" : "días"} de racha
        </span>
      </div>
      <div className={styles.grid}>
        {items.map((a) => (
          <div key={a.key} className={`${styles.card} ${a.unlocked ? styles.unlocked : ""}`} title={a.desc}>
            <span className={styles.icon}>
              <Icon name={a.unlocked ? a.icon : "lock"} size={18} />
            </span>
            <span className={styles.body}>
              <strong>{a.title}</strong>
              <span className={styles.desc}>{a.desc}</span>
              {!a.unlocked && (
                <span className={styles.bar}>
                  <span style={{ width: `${Math.round(a.progress * 100)}%` }} />
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
