"use client";

import { useEffect, useState } from "react";
import styles from "./SessionClock.module.css";

const KEY = "medvibe:session-seconds";

function format(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

/**
 * Cronómetro del tiempo de uso de la sesión actual: cuenta solo mientras la
 * pestaña está visible y se conserva al navegar o recargar (sessionStorage).
 */
export default function SessionClock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let secs = Number(sessionStorage.getItem(KEY) ?? 0) || 0;
    const t0 = setTimeout(() => setSeconds(secs), 0);
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      secs += 1;
      sessionStorage.setItem(KEY, String(secs));
      setSeconds(secs);
    }, 1000);
    return () => {
      clearTimeout(t0);
      clearInterval(id);
    };
  }, []);

  return (
    <span className={styles.clock} title="Tiempo que llevas usando la app en esta sesión">
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>En sesión ·</span> {format(seconds)}
    </span>
  );
}
