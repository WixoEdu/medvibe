/**
 * Pregunta de la Guía HTA 2025 en formato compacto.
 * `a` es la respuesta correcta y `w` las 3 incorrectas: el orden de las
 * opciones se baraja al momento de usarlas (ver ../hta2025.ts).
 */
export interface HtaRaw {
  /** Sección de la guía, ej. "3.1.1 Medición de la PA en consultorio". */
  s: string;
  q: string;
  a: string;
  w: [string, string, string];
  e: string;
}
