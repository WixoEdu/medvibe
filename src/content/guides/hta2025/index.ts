import type { HtaQuestion } from "@/types/content";
import type { HtaRaw } from "./types";
import { q01 } from "./q01";
import { q02 } from "./q02";
import { q03 } from "./q03";
import { q04 } from "./q04";
import { q05 } from "./q05";
import { q06 } from "./q06";
import { q07 } from "./q07";
import { q08 } from "./q08";
import { q09 } from "./q09";
import { q10 } from "./q10";
import { q11 } from "./q11";
import { q12 } from "./q12";
import { q13 } from "./q13";
import { q14 } from "./q14";
import { q15 } from "./q15";

export const HTA_SOURCE = {
  label: "Guía 2025 AHA/ACC de Hipertensión Arterial en Adultos (Jones et al., Hypertension 2025)",
};

const RAW: HtaRaw[] = [...q01, ...q02, ...q03, ...q04, ...q05, ...q06, ...q07, ...q08, ...q09, ...q10, ...q11, ...q12, ...q13, ...q14, ...q15];

/**
 * Nivel 1 (base): 60 preguntas de conocimiento fundamental, tomadas por
 * cupo de las secciones esenciales (las primeras de cada una).
 */
const BASE_QUOTA: Record<string, number> = {
  "Mensajes clave": 12,
  "2.1 Definición y clasificación": 12,
  "3.1.1 Medición de la PA en consultorio": 5,
  "3.1.3 y 3.1.4 MAPA y HBPM": 4,
  "3.2.2 Bata blanca e HTA enmascarada": 3,
  "3.2.3 Formas secundarias de hipertensión": 2,
  "4. Estrategias de prevención": 2,
  "5.1 Estilo de vida": 6,
  "5.2.2 Umbral de tratamiento y riesgo CV": 4,
  "5.2.3 Selección inicial del fármaco": 1,
  "5.2.4 Monoterapia vs terapia combinada": 3,
  "5.2.5 Estrategias de adherencia": 1,
  "5.2.7 Meta de PA": 3,
  "5.3.1 Diabetes": 1,
  "5.3.8 HTA en ERC": 1,
};

/** Preguntas por nivel a partir del nivel 2 (bloques en el orden de la guía). */
const LEVEL_SIZE = 62;

const taken: Record<string, number> = {};
const base = new Set<number>();
RAW.forEach((r, i) => {
  const quota = BASE_QUOTA[r.s] ?? 0;
  if ((taken[r.s] ?? 0) < quota) {
    taken[r.s] = (taken[r.s] ?? 0) + 1;
    base.add(i);
  }
});

let restCount = 0;
const levelOf = RAW.map((_, i) => (base.has(i) ? 1 : 2 + Math.floor(restCount++ / LEVEL_SIZE)));

/** Todas las preguntas de la guía, con id estable según su posición. */
export const HTA_QUESTIONS: HtaQuestion[] = RAW.map((r, i) => ({
  id: `hta-${String(i + 1).padStart(3, "0")}`,
  level: levelOf[i],
  section: r.s,
  stem: r.q,
  answer: r.a,
  wrong: r.w,
  explanation: r.e,
  source: HTA_SOURCE,
}));
