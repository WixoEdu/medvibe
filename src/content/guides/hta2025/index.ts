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

/** Todas las preguntas de la guía, con id estable según su posición. */
export const HTA_QUESTIONS: HtaQuestion[] = RAW.map((r, i) => ({
  id: `hta-${String(i + 1).padStart(3, "0")}`,
  section: r.s,
  stem: r.q,
  answer: r.a,
  wrong: r.w,
  explanation: r.e,
  source: HTA_SOURCE,
}));
