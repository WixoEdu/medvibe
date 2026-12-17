import type { HtaRaw } from "./types";

export const q10: HtaRaw[] = [
  // ---------- Detalle obesidad ----------
  { s: "5.3.2 Obesidad y síndrome metabólico", q: "STEP 8: ¿cuánto bajó la SBP con semaglutida y con liraglutida?", a: "Semaglutida −5.7 mm Hg y liraglutida −2.9 mm Hg; la DBP bajó más con semaglutida (−5.0 vs −0.5)", w: ["Semaglutida −20 y liraglutida −15", "Sin diferencia en ninguna", "Liraglutida bajó más la SBP"], e: "En pacientes con sobrepeso u obesidad sin diabetes." },
  { s: "5.3.2 Obesidad y síndrome metabólico", q: "SURMOUNT-1 (subestudio con MAPA): ¿qué logró tirzepatida 15 mg a 36 semanas?", a: "SBP −8.0 mm Hg ajustada a placebo; ~70% del cambio mediado por la pérdida de peso", w: ["SBP −1 mm Hg", "SBP +5 mm Hg", "SBP −30 mm Hg"], e: "Con cambios similares con 5 y 10 mg." },
  { s: "5.3.2 Obesidad y síndrome metabólico", q: "Ensayo brasileño de bypass gástrico en Y de Roux más antihipertensivos (5 años): ¿qué resultado hubo?", a: "81% vs 14% lograron ≥30% de reducción en el número de fármacos; SBP 124 vs 131 mm Hg", w: ["Sin diferencias", "El grupo médico tuvo menor SBP", "Aumentó el número de fármacos"], e: "RR 5.91; 100 adultos con IMC 30-39.9." },
  { s: "5.3.2 Obesidad y síndrome metabólico", q: "LABS-2: ¿qué se observó sobre el reganancia de peso tras bypass gástrico?", a: "Es frecuente; mediana de reganancia de 27% del peso máximo perdido a los 5 años", w: ["Nunca ocurre", "Es de 2%", "Es de 100%"], e: "La reganancia puede producir empeoramiento rebote de la PA." },

  // ---------- 5.3.3 CCD ----------
  { s: "5.3.3 Enfermedad coronaria crónica", q: "En HTA y enfermedad coronaria crónica, ¿qué SBP reduce el riesgo CV y la mortalidad?", a: "SBP <130 mm Hg", w: ["<150", "<140", "<160"], e: "Con SBP <130, una DBP de 70-80 se asocia con menos eventos CV sin más eventos adversos graves." },
  { s: "5.3.3 Enfermedad coronaria crónica", q: "¿Qué fármacos han mostrado reducir eventos CV y mortalidad en CCD e HTA?", a: "IECA, ARA II y beta bloqueadores", w: ["Alfa bloqueadores", "Clonidina", "Hidralazina"], e: "Existe evidencia conflictiva sobre BB a largo plazo (>1 año) en CCD con FEVI preservada." },
  { s: "5.3.3 Enfermedad coronaria crónica", q: "Si en CCD se necesitan más antihipertensivos para el control de la PA.", a: "CCB, diuréticos tiazídicos y/o MRA", w: ["Clonidina", "Alfa bloqueadores", "Aliskiren"], e: "Sinopsis 5.3.3." },

  // ---------- 5.3.4 HF ----------
  { s: "5.3.4 Prevención de IC", q: "Recomendación 1 (COR 1, B-R): prevención de IC en hipertensos.", a: "Tratar la SBP a <130 mm Hg para disminuir el riesgo de desarrollar IC", w: ["Tratar a <140", "Tratar a <150", "No hay meta"], e: "Meta mayor que la usada en SPRINT por ser ensayos de eficacia con mediciones más estrictas." },
  { s: "5.3.4 Prevención de IC", q: "Recomendación 2 (COR 1, B-NR): DBP para prevenir IC.", a: "Tratar la DBP a <80 mm Hg", w: ["<90", "<70", "<100"], e: "Para disminuir el riesgo de IC." },
  { s: "5.3.4 Prevención de IC", q: "¿Qué porcentaje de pacientes con IC tienen hipertensión antecedente?", a: "71%", w: ["10%", "30%", "99%"], e: "La HTA en <40 años se asocia mucho con IC incidente." },
  { s: "5.3.4 Prevención de IC", q: "SPRINT: ¿qué efecto tuvo la SBP <120 sobre la IC?", a: "Redujo la incidencia de IC (HR 0.62)", w: ["Aumentó la IC", "Sin efecto", "HR 2.0"], e: "Los metaanálisis apoyan el control de la PA y no una clase específica para prevenir IC." },
  { s: "5.3.4.1 IC con FE reducida", q: "¿Cómo se define HFrEF?", a: "Fracción de eyección del ventrículo izquierdo ≤40%", w: ["≥50%", "41-49%", "<20%"], e: "5.3.4.1." },
  { s: "5.3.4.1 IC con FE reducida", q: "HFrEF e hipertensión: ¿cuál es la estrategia principal?", a: "Titular la GDMT de IC a la dosis máxima tolerada, alcanzando al menos SBP <130 mm Hg; añadir diuréticos por sobrecarga de volumen", w: ["Usar CCB no dihidropiridínicos", "Suspender la GDMT", "Usar solo clonidina"], e: "Se puede usar CCB dihidropiridínico si persiste PA alta pese a GDMT optimizada." },
  { s: "5.3.4.1 IC con FE reducida", q: "¿Qué CCB está contraindicado en HFrEF y por qué?", a: "Los no dihidropiridínicos (verapamilo, diltiazem) por su efecto inotrópico negativo", w: ["Amlodipino por hipotensión", "Todos los CCB sin excepción", "Ninguno"], e: "No recomendados para HTA en HFrEF." },
  { s: "5.3.4.1 IC con FE reducida", q: "Tabla 18: ¿qué beta bloqueadores reducen mortalidad y hospitalizaciones en HFrEF?", a: "Bisoprolol, carvedilol y metoprolol succinato", w: ["Atenolol, propranolol y nadolol", "Labetalol y pindolol", "Nebivolol y acebutolol"], e: "Incluso si es asintomático." },
  { s: "5.3.4.1 IC con FE reducida", q: "Tabla 18: ¿cuándo se recomienda MRA en HFrEF sintomática?", a: "Espironolactona o eplerenona si eGFR >30 mL/min/1.73 m² y potasio <5.0 mEq/L", w: ["eGFR <15 y potasio >6", "Siempre sin criterios", "Solo con eGFR <30"], e: "Tabla 18." },
  { s: "5.3.4.1 IC con FE reducida", q: "Tabla 18: ¿qué se recomienda en HFrEF con clase NYHA II a III?", a: "Inhibidor de neprilisina y del receptor de angiotensina (ARNi); si no es factible, IECA o ARA II", w: ["Solo diuréticos", "Aliskiren", "Clonidina"], e: "Para reducir morbimortalidad." },
  { s: "5.3.4.1 IC con FE reducida", q: "Tabla 18: iSGLT2 en HFrEF sintomática.", a: "Se recomiendan para reducir hospitalización y mortalidad CV independientemente de la presencia de diabetes tipo 2", w: ["Solo en diabéticos", "Están contraindicados", "Solo en HFpEF"], e: "Tabla 18." },
  { s: "5.3.4.1 IC con FE reducida", q: "Tabla 18: hidralazina más dinitrato de isosorbide.", a: "Recomendada en pacientes autoidentificados negros con HFrEF NYHA III-IV con terapia óptima; puede considerarse si no toleran ARNi/IECA/ARA II por intolerancia o insuficiencia renal", w: ["Primera línea en todos", "Contraindicada", "Solo en HFpEF"], e: "Tabla 18." },
  { s: "5.3.4.2 IC con FE preservada", q: "En HFpEF con hipertensión, ¿qué fármacos se indican para alcanzar SBP <130?", a: "Inhibidores RAAS, especialmente MRA, ARNi, o ARA II si ARNi no es factible; diuréticos para sobrecarga de volumen; iSGLT2", w: ["Beta bloqueadores de primera línea", "CCB no dihidropiridínicos", "Clonidina"], e: "Los BB no se recomiendan para HTA en HFpEF por sus efectos cronotrópicos negativos." },
  { s: "5.3.4.2 IC con FE preservada", q: "iSGLT2 en HFpEF.", a: "Se usan con frecuencia (con o sin diabetes) para reducir hospitalización y mortalidad CV; pueden bajar la PA, por lo que hay que ajustar otros antihipertensivos si hay hipotensión", w: ["Están contraindicados", "Elevan la PA", "Solo en diabéticos"], e: "Sinopsis 5.3.4.2." },

  // ---------- 5.3.5 FA ----------
  { s: "5.3.5 Fibrilación auricular", q: "¿Qué porcentaje de pacientes con FA tienen HTA?", a: ">80%; es la comorbilidad más común y tiene el mayor riesgo atribuible para FA", w: ["5%", "20%", "40%"], e: "Sinopsis 5.3.5." },
  { s: "5.3.5 Fibrilación auricular", q: "En adultos con FA e HTA, ¿qué meta de PA se aplica?", a: "La de las guías generales de HTA: <130/80 mm Hg", w: ["<150/90", "<110/70", "No hay meta"], e: "Los objetivos óptimos en FA siguen sin estar claros." },
  { s: "5.3.5 Fibrilación auricular", q: "¿Qué fármacos pueden reducir la FA recurrente o su carga?", a: "IECA/ARA II (evidencia limitada) y MRA", w: ["Alfa bloqueadores", "Clonidina", "Hidralazina"], e: "Se necesita evidencia más definitiva." },

  // ---------- 5.3.6 Valvulopatía ----------
  { s: "5.3.6 Valvulopatía", q: "Estenosis aórtica severa tras TAVI: ¿qué antihipertensivos se asocian con menor mortalidad?", a: "IECA o ARA II", w: ["Alfa bloqueadores", "Clonidina", "Diuréticos de asa"], e: "Sinopsis 5.3.6." },
  { s: "5.3.6 Valvulopatía", q: "Insuficiencia aórtica crónica: ¿por qué hay que tener cuidado con fármacos que bajan la frecuencia cardiaca?", a: "Hay presión de pulso amplia y los fármacos que bajan la FC pueden aumentar paradójicamente la SBP", w: ["Aumentan la DBP", "Causan edema", "Causan hiperpotasemia"], e: "IECA y ARA II se asocian con menos eventos CV y menor mortalidad." },
  { s: "5.3.6 Valvulopatía", q: "¿Para qué valvulopatías hay recomendaciones de HTA con evidencia suficientemente fuerte?", a: "Solo estenosis aórtica e insuficiencia aórtica crónica", w: ["Estenosis mitral", "Insuficiencia mitral", "Ninguna"], e: "Sinopsis 5.3.6." },

  // ---------- 5.3.7 Aorta ----------
  { s: "5.3.7 Enfermedad aórtica", q: "¿Cuánto aumenta el riesgo de ruptura de aneurisma de aorta abdominal por cada 10 mm Hg de PA?", a: "30%", w: ["3%", "10%", "100%"], e: "La HTA es un factor de riesgo importante para aneurisma torácico, abdominal y disección aórtica." },
  { s: "5.3.7 Enfermedad aórtica", q: "¿Qué meta de PA y qué fármacos se recomiendan en enfermedad aórtica con HTA?", a: "Control óptimo <130/80 mm Hg y beta bloqueadores", w: ["<150/90 y alfa bloqueadores", "<140/90 y clonidina", "No hay meta"], e: "Datos extrapolados del manejo de síndromes aórticos agudos como la disección." },

  // ---------- 5.3.8 ERC ----------
  { s: "5.3.8 HTA en ERC", q: "Recomendación 1 (COR 1, A): meta de SBP en HTA y ERC.", a: "<130 mm Hg para disminuir la mortalidad por todas las causas", w: ["<150", "<140", "<110"], e: "ERC definida por eGFR <60 o albuminuria ≥30 mg/g." },
  { s: "5.3.8 HTA en ERC", q: "Recomendación 2 (COR 1, B-R): HTA y ERC con eGFR <60 y albuminuria ≥30 mg/g.", a: "Un inhibidor RAAS (IECA o ARA II, pero no ambos) para disminuir la ECV y retrasar la progresión renal", w: ["Beta bloqueador", "Diurético de asa", "Alfa bloqueador"], e: "No se recomiendan ambos a la vez." },
];
