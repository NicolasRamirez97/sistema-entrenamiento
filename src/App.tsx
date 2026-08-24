import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Swords, Flame, Apple, TrendingUp, BookOpen, Shield, Check, X, Play,
  Plus, Minus, ChevronRight, ChevronDown, AlertTriangle, Loader2, Trash2,
  Heart, Timer, Info, MessageCircle, Send, Zap, ArrowUpCircle, ArrowDownCircle,
  Sparkles, RotateCcw, Quote
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

/* ════════════════════════════════════════════════════════════
   EL SISTEMA v3
   + Videos EN ESPAÑOL embebidos (lite embed: miniatura → iframe)
   + Juice: level-up overlay, partículas, count-up, overshoot, haptics
   + Motor de motivación: frases reales por contexto
   ════════════════════════════════════════════════════════════ */

const C = {
  bg: "#04070E", panel: "rgba(10,26,46,0.75)", line: "rgba(56,225,255,0.26)",
  cyan: "#38E1FF", amber: "#FFC46B", rose: "#FF7A8A", verde: "#5CE6A8",
  viole: "#8B7CFF", text: "#D5EBF8", dim: "#6E8FA8",
};

const RANGOS = [
  { min: 1, max: 10, r: "E", label: "Despertar" }, { min: 11, max: 25, r: "D", label: "Aprendiz" },
  { min: 26, max: 45, r: "C", label: "Constante" }, { min: 46, max: 70, r: "B", label: "Forjado" },
  { min: 71, max: 90, r: "A", label: "Élite" }, { min: 91, max: 100, r: "S", label: "Soberano" },
];
const xpNecesario = (n) => 60 + 12 * n;
const rangoDe = (n) => RANGOS.find((x) => n >= x.min && n <= x.max) || RANGOS[0];
const hoy = () => new Date().toISOString().slice(0, 10);
const diasEntre = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const vibrar = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ═══════ MOTOR DE MOTIVACIÓN — frases reales, cortas, con autor ═══════ */

const FRASES = [
  { t: "Un perdedor puede superar a un genio con esfuerzo.", a: "Rock Lee · Naruto", c: "pre" },
  { t: "Si no peleás, no podés ganar.", a: "Eren Jaeger · Attack on Titan", c: "pre" },
  { t: "Ve más allá. ¡Plus Ultra!", a: "All Might · My Hero Academia", c: "pre" },
  { t: "El talento se hace florecer; el instinto se pule.", a: "Oikawa · Haikyuu!!", c: "desc" },
  { t: "No creas en vos. Creé en mí, que creo en vos.", a: "Kamina · Gurren Lagann", c: "regreso" },
  { t: "No todo el que se esfuerza triunfa, pero todo el que triunfa se esforzó.", a: "Entrenador Kamogawa · Hajime no Ippo", c: "desc" },
  { t: "¡Voy a ser el Rey de los Piratas!", a: "Luffy · One Piece", c: "nivel" },
  { t: "He fallado una y otra vez. Por eso tengo éxito.", a: "Michael Jordan", c: "regreso" },
  { t: "Descansá al final, no en el medio.", a: "Kobe Bryant", c: "desc" },
  { t: "No cuentes los días. Hacé que los días cuenten.", a: "Muhammad Ali", c: "pre" },
  { t: "La fuerza no viene de ganar: tus luchas desarrollan tu fuerza.", a: "Arnold Schwarzenegger", c: "fin" },
  { t: "Cuando creés que estás acabado, recién vas por el 40%.", a: "David Goggins", c: "desc" },
  { t: "La disciplina es libertad.", a: "Jocko Willink", c: "racha" },
  { t: "La única forma de hacer un gran trabajo es amar lo que hacés.", a: "Steve Jobs", c: "pre" },
  { t: "Siempre parece imposible hasta que se hace.", a: "Nelson Mandela", c: "regreso" },
  { t: "No fracasé: encontré diez mil formas que no funcionan.", a: "Thomas Edison", c: "fin" },
  { t: "El éxito es ir de fracaso en fracaso sin perder el entusiasmo.", a: "atrib. Winston Churchill", c: "regreso" },
  { t: "No es que sean difíciles: no nos atrevemos, y por eso son difíciles.", a: "Séneca", c: "pre" },
  { t: "No importa qué tan despacio vayas mientras no te detengas.", a: "atrib. Confucio", c: "racha" },
  { t: "Lo que impide el camino se convierte en el camino.", a: "Marco Aurelio", c: "fin" },
];
const frase = (ctx) => {
  const pool = FRASES.filter((f) => f.c === ctx);
  const all = pool.length ? pool : FRASES;
  return all[Math.floor(Math.random() * all.length)];
};

/* ═══════ VIDEOS — español primero, inglés como respaldo ═══════ */

const V = (id, lang, titulo) => ({ id, lang, titulo });

const EJ = {
  curlup: { n: "Curl-up de McGill", g: "Core",
    video: V("2aGunzN5YWA", "EN", "McGill's Big 3 (demostración visual, guía en texto abajo)"),
    musc: "Recto abdominal sin flexionar la lumbar",
    why: "Entrena el abdomen manteniendo la columna neutra. La base de tu rehabilitación.",
    t: ["Boca arriba. UNA rodilla flexionada, la otra pierna estirada.", "Manos DEBAJO de la zona lumbar: mantienen la curva natural.", "Levantás cabeza y hombros apenas unos centímetros, como un bloque.", "La espalda baja NO se aplana. Respirás normal durante el hold."],
    e: ["Hacer un abdominal común: flexiona la lumbar, justo lo que tu disco no tolera."],
    reg: "Holds de 5 segundos, pirámide 4-2-1.", prog: "Codos despegados del piso; después holds de 12-15 s.",
    seg: "Respirá normal durante el hold, nunca aguantes el aire." },
  plancha: { n: "Plancha lateral", g: "Core",
    video: V("2aGunzN5YWA", "EN", "McGill's Big 3 (demostración visual)"),
    musc: "Cuadrado lumbar y oblicuos sin flexión",
    why: "El único ejercicio que fortalece el cuadrado lumbar sin cargar el disco.",
    t: ["De costado, codo debajo del hombro.", "Versión inicial: rodillas flexionadas a 90°.", "Subís la cadera: hombro, cadera y rodilla en línea.", "El cuerpo mira de costado, no rota."],
    e: ["Rotar hacia adelante", "Dejar caer la cadera"],
    reg: "Holds de 5 s o mano libre apoyada adelante.", prog: "Piernas estiradas; después pierna de arriba elevada.",
    seg: "Respiración continua. Presión en la cabeza = acortá el hold." },
  birddog: { n: "Bird dog", g: "Core",
    video: V("2aGunzN5YWA", "EN", "McGill's Big 3 (demostración visual)"),
    musc: "Multífidos, glúteos y estabilizadores",
    why: "Enseña a mover brazos y piernas con la columna quieta: lo que necesitás al cargar peso.",
    t: ["Cuatro patas, espalda como una mesa.", "Estirás brazo derecho + pierna izquierda a la altura del torso.", "El talón empuja una pared imaginaria. La cadera no rota."],
    e: ["Levantar la pierna alto y arquear la lumbar"],
    reg: "Solo la pierna, sin el brazo.", prog: "Dibujá un cuadrado chico con mano y pie sin mover la cadera.", seg: null },
  deadbug: { n: "Dead bug", g: "Core",
    video: V("nydnyFrPlNs", "ES", "¡Estás haciendo Dead Bugs mal! · Squat University en Español"),
    musc: "Transverso y recto abdominal",
    why: "Core en la posición más segura posible para tu disco: acostado y sin carga.",
    t: ["Boca arriba, brazos al techo, caderas y rodillas a 90°.", "Aplanás suave la lumbar contra el piso.", "Brazo derecho atrás + pierna izquierda adelante, lento."],
    e: ["Si la lumbar se despega, achicá el rango."],
    reg: "Solo piernas, brazos quietos.", prog: "Pausa de 3 s extendido; después banda entre manos y pies.",
    seg: "Exhalá al extender: ayuda a mantener la lumbar abajo." },
  pallof: { n: "Pallof press", g: "Core",
    video: V("sd5hNLEqWSw", "ES", "Cómo hacer Press Pallof de pie con banda"),
    musc: "Oblicuos y transverso, anti-rotación",
    why: "El mejor ejercicio funcional para una columna que no debe rotar bajo carga.",
    t: ["Banda a la altura del pecho, de costado al anclaje.", "Manos al pecho, alejate hasta tener tensión.", "Estirás los brazos al frente y no dejás que te rote.", "3-5 segundos y volvés."],
    e: ["Contener la respiración: exhalá al empujar"],
    reg: "Más cerca del anclaje o arrodillado.", prog: "Más lejos del anclaje o en zancada baja.",
    seg: "Exhalá al extender. Nada de apneas." },
  gato: { n: "Gato-camello", g: "Movilidad",
    video: V("8DN9X_KDrrY", "ES", "Ejercicio del Gato-Camello · Móveo Fisioterapia"),
    musc: "Movilidad segmentaria de columna",
    why: "Lubrica el disco y prepara la columna antes de cargar. Tu primer movimiento de cada sesión.",
    t: ["Cuatro patas, arqueás y redondeás MUY suave.", "Sin carga y sin forzar: lubricación, no estiramiento máximo.", "10 repes lentas al inicio de cada sesión."],
    e: ["Forzar el rango final"],
    reg: "Rango a la mitad.", prog: "No progresa: es movilidad, mantenelo suave.", seg: null },
  psoas: { n: "Estir. flexores de cadera", g: "Movilidad",
    video: V("S4q2KfF7z1E", "EN", "Hip flexor stretch · Squat University"),
    musc: "Psoas e ilíaco",
    why: "Tu antídoto contra el home office: los flexores acortados tiran de la lumbar todo el día.",
    t: ["Posición de propuesta de casamiento.", "Metés la pelvis y APRETÁS el glúteo de atrás.", "Recién ahí empujás la cadera adelante. 30 s por pierna."],
    e: ["Arquear la lumbar en vez de estirar: el apretón de glúteo lo evita"],
    reg: "De pie con el pie de atrás en silla baja.", prog: "Pie de atrás sobre el sillón (couch stretch).", seg: null },
  goblet: { n: "Sentadilla goblet", g: "Piernas",
    video: V("XANUniwN1Jg", "ES", "La técnica de sentadilla goblet, bajo la lupa"),
    musc: "Cuádriceps, glúteos, core",
    why: "El peso adelante te obliga a mantener el torso vertical: la sentadilla más segura para tu lumbar.",
    t: ["Mancuerna vertical contra el pecho.", "Pies algo más anchos que hombros, puntas apenas afuera.", "Bajás como a una silla baja, rodillas hacia afuera.", "Torso lo más VERTICAL posible.", "Tope: paralelo o donde la lumbar se quiera redondear."],
    e: ["Rodillas hacia adentro", "Talones que se levantan", "Redondear la lumbar abajo"],
    reg: "Sentadilla a un cajón (silla).", prog: "Pausa de 2 s abajo; después búlgara con más peso.",
    seg: "Exhalá al subir. Abdomen firme pero respirando." },
  bulgara: { n: "Sentadilla búlgara", g: "Piernas",
    video: V("zI_md1daD-c", "ES", "Cómo dominar la sentadilla búlgara · Powerexplosive"),
    musc: "Cuádriceps y glúteos, unilateral",
    why: "Estímulo comparable a sentadilla con barra con un tercio del peso y sin comprimir la columna.",
    t: ["Empeine del pie de atrás sobre una silla.", "Torso levemente adelante (~20°).", "Bajás hasta muslo paralelo.", "Empujás con el pie de ADELANTE."],
    e: ["Apoyar la punta en vez del empeine", "Quedar muy cerca de la silla"],
    reg: "Split squat con pie atrás en el piso.", prog: "Bajada en 4 s; después pie delantero elevado en disco.",
    seg: "Exhalá al subir en cada repetición." },
  hipthrust: { n: "Hip thrust", g: "Piernas",
    video: V("3aTb9Megbuo", "ES", "Hip thrust: tutorial completo · Powerexplosive"),
    musc: "Glúteo mayor e isquios",
    why: "Glúteos fuertes sostienen tu pelvis y descargan la lumbar.",
    t: ["Espalda alta en el borde del sillón.", "Barra en el pliegue de cadera con toalla.", "Metés la pelvis, mentón al pecho, empujás con talones.", "Arriba: línea recta. Apretás el glúteo 1 s."],
    e: ["Arquear la lumbar arriba: si la sentís, perdiste el ejercicio"],
    reg: "Puente de glúteos en el piso.", prog: "Pausa de 3 s arriba; después a una pierna.",
    seg: "Exhalá al subir. No hiperextiendas." },
  puente: { n: "Puente de glúteos", g: "Piernas",
    video: V("LWj9YiMWJk0", "ES", "Cómo hacer hip thrust / puente, tutorial"),
    musc: "Glúteo mayor",
    why: "La puerta de entrada al hip thrust: activa glúteos dormidos por años de silla.",
    t: ["Acostado, rodillas flexionadas.", "Metés la pelvis y subís apretando glúteos.", "Línea recta rodillas-hombros, sin arquear."],
    e: ["Subir de más usando la espalda baja"],
    reg: "Isométrico de 10 s arriba.", prog: "Disco sobre la cadera; después hip thrust elevado.", seg: null },
  rdl: { n: "Peso muerto rumano c/ mancuernas", g: "Piernas",
    video: V("yxLk9X5C7RU", "ES", "Peso muerto rumano con mancuernas, sin dolor de espalda"),
    musc: "Isquiotibiales y glúteos",
    why: "La bisagra de cadera es EL patrón que protege tu espalda. Acá lo entrenás con red.",
    t: ["Mancuernas adelante, rodillas APENAS flexionadas y fijas.", "Cadera hacia atrás como empujando una puerta con la cola.", "Bajás hasta media canilla O estiramiento fuerte de isquios.", "Si la lumbar se quiere redondear: tope exacto.", "Test del palo: nuca, espalda media y cola en contacto."],
    e: ["Redondear la espalda", "Buscar el piso", "Convertirlo en sentadilla"],
    reg: "Hip hinge contra la pared, sin peso.", prog: "Peso antes que rango: el rango lo manda tu espalda.",
    seg: "El más delicado de tu rutina. Filmate de costado. Exhalá al subir." },
  zancada: { n: "Zancadas caminando", g: "Piernas",
    video: V("kgSBts9RSH4", "ES", "Tutorial exprés: zancada, tips para hacerla bien"),
    musc: "Cuádriceps, glúteos, estabilidad",
    why: "Unilateral con mínimo estrés en la columna y máximo en las piernas.",
    t: ["Paso largo adelante, torso vertical.", "Rodilla de atrás casi al piso.", "Empujás con el talón de adelante."],
    e: ["Paso corto", "Inclinarte adelante"],
    reg: "Zancada estática con apoyo en silla.", prog: "Zancada inversa; después más peso.", seg: null },
  stepup: { n: "Step-ups", g: "Piernas",
    video: V("CpKJ1B4iNwc", "ES", "Step ups: técnica correcta explicada · Galvistrainer"),
    musc: "Cuádriceps y glúteos",
    why: "El más subestimado: unilateral, seguro y escalable con la altura del escalón.",
    t: ["Escalón donde el muslo quede paralelo.", "Empujás con la pierna de ARRIBA.", "Bajás controlado."],
    e: ["Rebotar con la pierna de abajo"],
    reg: "Escalón más bajo.", prog: "Escalón más alto → más peso → bajada en 3 s.", seg: null },
  nordico: { n: "Isquios con banda / nórdico", g: "Piernas",
    video: V("_e9vFU9-tkc", "EN", "Nordic hamstring progressions · E3 Rehab"),
    musc: "Isquiotibiales, excéntrico",
    why: "Isquios fuertes protegen rodilla y cadera; el nórdico es el mejor sin equipamiento.",
    t: ["Banda: boca abajo, talón a la cola.", "Nórdico: arrodillado, tobillos trabados, caés LO MÁS LENTO posible.", "Amortiguás con las manos y volvés."],
    e: ["Caer rápido sin frenar"],
    reg: "Solo banda, más repes.", prog: "Del curl con banda al nórdico (semana 6+); después más lento.", seg: null },
  gemelos: { n: "Gemelos de pie", g: "Piernas",
    video: V("0guUs90hUiY", "ES", "Elevación de gemelos sobre escalón"),
    musc: "Gastrocnemio y sóleo",
    why: "Detalle estético de pierna. Responden a rango completo y pausa en estiramiento.",
    t: ["Puntas sobre escalón, talones colgando.", "Bajás al máximo y PAUSÁS 1 s.", "Subís a punta máxima, apretás 1 s."],
    e: ["Rebotar", "Rango corto"],
    reg: "Dos piernas sin peso.", prog: "A una pierna; después con mancuerna.", seg: null },
  remoInv: { n: "Remo invertido", g: "Espalda",
    video: V("tE22yTUcRHA", "ES", "Remo invertido en casa · Ninolift"),
    musc: "Dorsal, media espalda, bíceps",
    why: "Tu tracción principal sin barra fija: ancho y grosor con el propio peso.",
    t: ["Barra sobre dos superficies firmes.", "Cuerpo recto como tabla.", "PECHO a la barra, codos a 45°.", "Apretás omóplatos arriba, bajás en 2-3 s."],
    e: ["Hundir la cadera", "Tirar solo con brazos"],
    reg: "Rodillas flexionadas, pies apoyados.", prog: "Pies sobre silla → pausa arriba → lastre.",
    seg: "Exhalá al tirar." },
  remoMan: { n: "Remo con mancuerna 1 brazo", g: "Espalda",
    video: V("ormQmIJ5gt4", "ES", "Remo a un brazo con mancuerna en casa: técnica y errores"),
    musc: "Dorsal y media espalda",
    why: "El constructor de grosor más seguro para tu lumbar: el apoyo elimina la carga en la columna.",
    t: ["Rodilla Y mano del mismo lado apoyadas.", "Torso casi paralelo pero SOSTENIDO.", "Codo hacia la cadera, pegado al costado.", "Bajás en 2-3 s hasta estirar el dorsal."],
    e: ["Rotar el torso", "Codo hacia afuera", "Sin apoyo"],
    reg: "Menos peso y torso más apoyado.", prog: "Pausa arriba → más peso → bajada en 4 s.",
    seg: "Nunca con el torso colgando sin apoyo. Exhalá al tirar." },
  press: { n: "Press de hombro sentado", g: "Hombros",
    video: V("oI3kX7cclb4", "ES", "Press militar sentado con mancuernas, paso a paso"),
    musc: "Deltoides anterior y lateral, tríceps",
    why: "Hombros grandes = la parte alta de tu V. Sentado con respaldo para proteger la lumbar.",
    t: ["Silla CON RESPALDO.", "Mancuernas a la altura de las orejas.", "Empujás arriba y algo adentro, sin trabar codos.", "Bajás en 2-3 s."],
    e: ["Arquear la espalda para levantar más"],
    reg: "Rango hasta las orejas o un brazo por vez.", prog: "Doble progresión; después press Arnold.",
    seg: "EXHALÁ AL EMPUJAR: acá es donde más sube la presión si aguantás el aire." },
  laterales: { n: "Elevaciones laterales", g: "Hombros",
    video: V("b6KtNTSHA54", "ES", "Elevaciones laterales: tutorial y técnica paso a paso"),
    musc: "Deltoides lateral",
    why: "El ejercicio que más ensancha tu silueta. Tu mejor inversión estética.",
    t: ["Inclinate apenas adelante (10-15°).", "Subís hacia los COSTADOS hasta los hombros.", "'Codos afuera y arriba', no 'levanto las manos'.", "Bajás MUY lento, 3 s: ahí está el 80%."],
    e: ["Impulso con la cadera", "Encoger hombros (si lo sentís en el cuello, bajá peso)"],
    reg: "Botellas de 1,5 L, 20 repes lentas.", prog: "Más repes (hasta 20-25) → pausa arriba → parciales extra.", seg: null },
  pullover: { n: "Pullover con mancuerna", g: "Espalda",
    video: V("SNJkorFhTZk", "EN", "Dumbbell pullover (guía en texto abajo)"),
    musc: "Dorsal en estiramiento, serrato",
    why: "Trabaja el dorsal en su posición más estirada, donde la evidencia muestra mayor estímulo.",
    t: ["Acostado, rodillas flexionadas.", "Mancuerna con dos manos sobre el pecho, codos casi fijos.", "Bajás atrás hasta estiramiento fuerte en axilas.", "Volvés tirando con la espalda."],
    e: ["Que la lumbar se despegue del piso"],
    reg: "Menos rango.", prog: "Más rango con movilidad; después más peso.",
    seg: "La lumbar pegada al piso es innegociable." },
  curl: { n: "Curl de bíceps con barra", g: "Brazos",
    video: V("jjnJHhzZUUM", "EN", "Bicep curl mistakes · Jeremy Ethier (guía en texto abajo)"),
    musc: "Bíceps braquial",
    why: "Con la barra cargás más que con mancuernas sueltas.",
    t: ["Agarre supino al ancho de hombros, codos FIJOS.", "Subís hasta cerca del pecho.", "Bajás en 2-3 s hasta estirar."],
    e: ["Balancear: ese impulso sale de tu lumbar"],
    reg: "Sentado con respaldo, mancuernas.", prog: "Bajada en 4 s; después 21s.",
    seg: "Si balanceás, bajá el peso." },
  triceps: { n: "Extensión de tríceps", g: "Brazos",
    video: null,
    musc: "Tríceps, cabeza larga",
    why: "La cabeza larga es la mitad del brazo y crece mejor estirada sobre la cabeza.",
    t: ["Sentado con respaldo, mancuerna con dos manos arriba.", "Bajás atrás flexionando SOLO los codos.", "Brazos superiores quietos."],
    e: ["Abrir los codos"],
    reg: "Extensión acostado en el mat.", prog: "Más estiramiento atrás; después más peso.",
    seg: "Exhalá al extender." },
  facepull: { n: "Face pull con banda", g: "Hombros",
    video: V("Q18p2QtQAes", "ES", "Face pull: tutorial completo · Powerexplosive"),
    musc: "Deltoides posterior, trapecio inferior",
    why: "Salud de hombro y postura: el contrapeso de las horas frente a la pantalla.",
    t: ["Banda a la altura de la cara.", "Manos a los costados de la cara, codos altos.", "Separás la banda y apretás omóplatos."],
    e: ["Codos bajos", "Tirar con la espalda baja"],
    reg: "Menos tensión.", prog: "Pausa de 2 s; después banda más dura.", seg: null },
  pajaros: { n: "Pájaros / reverse fly", g: "Hombros",
    video: V("LsT-bR_zxLo", "EN", "Rear delt fly (short, guía en texto abajo)"),
    musc: "Deltoides posterior y romboides",
    why: "Completa el hombro 3D por atrás y equilibra el press.",
    t: ["Sentado al borde, torso sobre los muslos.", "Mancuernas livianas, abrís como alas.", "Apretás 1 s arriba."],
    e: ["Peso excesivo: es un músculo chico"],
    reg: "Sin peso, más repes.", prog: "Pausa → bajada lenta → más peso.", seg: null },
};

/* ═══════ PROGRAMA ═══════ */

const s = (k, series, repMin, repMax, rir, desc, pesoInicial) => ({ k, series, repMin, repMax, rir, desc, pesoInicial });
const SESIONES = {
  reinicio: { nombre: "Protocolo de Reinicio", sub: "Fase 0 · cuerpo completo · RIR 3-4", color: C.amber,
    ej: [s("goblet", 2, 10, 12, "3-4", 90, 8), s("puente", 2, 12, 15, "3-4", 60, 0), s("remoMan", 2, 10, 12, "3-4", 90, 8), s("press", 2, 10, 12, "3-4", 90, 5), s("laterales", 2, 12, 15, "2-3", 60, 2)] },
  upper: { nombre: "Bloque Superior", sub: "Espalda en V + hombros · RIR 1-2", color: C.cyan,
    ej: [s("remoInv", 3, 8, 12, "1-2", 150, 0), s("remoMan", 3, 10, 12, "1-2", 120, 12), s("press", 3, 8, 12, "1-2", 120, 7), s("laterales", 4, 12, 20, "0-1", 60, 3), s("pullover", 2, 12, 15, "1-2", 90, 8), s("curl", 2, 10, 15, "1", 90, 12), s("triceps", 2, 10, 15, "1", 90, 6), s("facepull", 2, 15, 20, "1", 60, 0)] },
  lower: { nombre: "Bloque Inferior", sub: "Piernas · sin carga axial · RIR 1-2", color: C.viole,
    ej: [s("bulgara", 3, 8, 12, "1-2", 120, 6), s("hipthrust", 3, 10, 15, "1-2", 120, 15), s("rdl", 3, 10, 12, "2", 120, 8), s("zancada", 2, 10, 12, "1-2", 90, 6), s("nordico", 2, 6, 10, "2", 90, 0), s("gemelos", 3, 12, 20, "0-1", 60, 12), s("deadbug", 2, 10, 12, "-", 60, 0)] },
  upper2: { nombre: "Bloque Superior II", sub: "Fase 2 · rotación de estímulo · RIR 1-2", color: C.cyan,
    ej: [s("remoMan", 4, 8, 12, "1-2", 120, 14), s("remoInv", 3, 8, 12, "1-2", 150, 0), s("press", 3, 8, 12, "1-2", 120, 9), s("laterales", 4, 15, 20, "0-1", 60, 4), s("pajaros", 3, 12, 15, "1", 60, 3), s("pullover", 3, 12, 15, "1-2", 90, 10), s("curl", 3, 10, 15, "1", 90, 14), s("triceps", 3, 10, 15, "1", 90, 8), s("facepull", 2, 15, 20, "1", 60, 0)] },
  lower2: { nombre: "Bloque Inferior II", sub: "Fase 2 · rotación de estímulo · RIR 1-2", color: C.viole,
    ej: [s("goblet", 3, 8, 12, "1-2", 120, 14), s("hipthrust", 4, 10, 15, "1-2", 120, 22), s("rdl", 3, 10, 12, "2", 120, 12), s("stepup", 3, 10, 12, "1-2", 90, 8), s("nordico", 3, 6, 10, "2", 90, 0), s("gemelos", 3, 15, 20, "0-1", 60, 16), s("pallof", 2, 10, 12, "-", 60, 0)] },
  recuperacion: { nombre: "Protocolo de Recuperación", sub: "Día sin pesas · SUMA XP", color: C.verde,
    ej: [s("gato", 1, 10, 10, "-", 30, 0), s("psoas", 1, 1, 1, "-", 30, 0), s("pallof", 2, 10, 12, "-", 60, 0), s("puente", 2, 12, 15, "3", 60, 0)] },
};
const MUSCULOS = {
  reinicio: "Cuerpo completo · liviano", upper: "Espalda · hombros · brazos", lower: "Piernas · glúteos",
  upper2: "Espalda · hombros · brazos", lower2: "Piernas · glúteos", recuperacion: "Movilidad · core",
};
const FASES = [
  { nombre: "Reinicio", sesiones: 6, color: C.amber, desc: "Seis sesiones livianas a propósito: tendones y ligamentos adaptan más lento que el músculo." },
  { nombre: "Construcción", sesiones: 32, color: C.cyan, desc: "Ocho semanas de doble progresión. Acá se construye la espalda en V y las piernas." },
  { nombre: "Recalibración", sesiones: 32, color: C.viole, desc: "Mismos principios, ejercicios rotados: tu cuerpo ya se adaptó a los anteriores y necesita un estímulo nuevo." },
];
const MISION_DIARIA = [
  { k: "curlup", d: "6 → 4 → 2 holds de 10 s" }, { k: "plancha", d: "6 → 4 → 2 por lado" },
  { k: "birddog", d: "6 → 4 → 2 por lado" }, { k: "gato", d: "10 repes lentas" }, { k: "psoas", d: "30 s por pierna" },
];
const SEMANA = { 1: "upper", 2: "lower", 3: "recuperacion", 4: "upper", 5: "lower", 6: "recuperacion", 0: "recuperacion" };
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

/* ═══════ LÓGICA ═══════ */

function ultimaVez(sesiones, k) {
  for (let i = sesiones.length - 1; i >= 0; i--) {
    const e = sesiones[i].ejercicios?.find((x) => x.k === k);
    if (e && e.sets?.length) return { sets: e.sets, fecha: sesiones[i].fecha };
  }
  return null;
}
function sugerir(sesiones, ej) {
  const ult = ultimaVez(sesiones, ej.k);
  if (!ult) return { peso: ej.pesoInicial, reps: ej.repMin, motivo: "Primera vez: peso conservador, técnica primero." };
  const pesoUlt = Math.max(...ult.sets.map((x) => Number(x.peso) || 0));
  if (ult.sets.every((x) => (Number(x.reps) || 0) >= ej.repMax) && pesoUlt > 0)
    return { peso: pesoUlt + 2, reps: ej.repMin, motivo: `Llegaste al techo (${ej.repMax}) en todas. +2 kg y arrancamos en ${ej.repMin}.` };
  const mejor = Math.max(...ult.sets.map((x) => Number(x.reps) || 0));
  return { peso: pesoUlt || ej.pesoInicial, reps: Math.min(mejor + 1, ej.repMax), motivo: `Mismo peso. Objetivo: una repe más (llegaste a ${mejor}).` };
}
function estadoFase(ses) {
  const n = ses.filter((x) => x.tipo !== "recuperacion").length;
  let acum = 0;
  for (let i = 0; i < FASES.length; i++) {
    const total = FASES[i].sesiones;
    if (n < acum + total || i === FASES.length - 1) {
      const hechas = n - acum;
      return { i, info: FASES[i], hechas: Math.min(hechas, total), total, restantes: Math.max(total - hechas, 0) };
    }
    acum += total;
  }
}
const faseActual = (ses) => estadoFase(ses).i;
const tipoDelDia = (dia, fase) => {
  const base = SEMANA[dia];
  if (base === "recuperacion") return "recuperacion";
  if (fase === 0) return "reinicio";
  if (fase >= 2) return base === "upper" ? "upper2" : "lower2";
  return base;
};
const duracionEstimada = (ses) => Math.round(ses.ej.reduce((a, e) => a + e.series * (35 + e.desc) + 120, 0) / 60);
function fechasDeLaSemana() {
  const b = new Date();
  const lunes = new Date(b);
  lunes.setDate(b.getDate() - ((b.getDay() + 6) % 7));
  return [1, 2, 3, 4, 5, 6, 0].map((dia, i) => {
    const f = new Date(lunes);
    f.setDate(lunes.getDate() + i);
    return { dia, fecha: f.toISOString().slice(0, 10) };
  });
}
const esSemanaDeload = (ses) => ses.length > 0 && (Math.floor(diasEntre(ses[0].fecha, hoy()) / 7) + 1) % 9 === 0;

/* ═══════ JUICE ═══════ */

function Particulas({ n = 22, color = C.cyan }) {
  const parts = useMemo(() => Array.from({ length: n }).map((_, i) => ({
    ang: (360 / n) * i + Math.random() * 20, dist: 60 + Math.random() * 90,
    size: 3 + Math.random() * 5, dur: 0.6 + Math.random() * 0.5, delay: Math.random() * 0.1,
  })), [n]);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {parts.map((p, i) => (
        <div key={i} className="absolute left-1/2 top-1/2 particula" style={{
          width: p.size, height: p.size, background: i % 3 === 0 ? C.amber : color,
          "--tx": `${Math.cos((p.ang * Math.PI) / 180) * p.dist}px`,
          "--ty": `${Math.sin((p.ang * Math.PI) / 180) * p.dist}px`,
          animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`,
          boxShadow: `0 0 6px ${color}`,
        }} />
      ))}
    </div>
  );
}

function CountUp({ hasta, dur = 900, className, style }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, t0;
    const paso = (t) => {
      if (!t0) t0 = t;
      const p = Math.min((t - t0) / dur, 1);
      setV(Math.round(hasta * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [hasta, dur]);
  return <span className={className} style={style}>{v.toLocaleString()}</span>;
}

function LevelUpOverlay({ nivel, onCerrar }) {
  const r = rangoDe(nivel);
  useEffect(() => { vibrar([80, 60, 80, 60, 200]); }, []);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center" onClick={onCerrar}
      style={{ background: "rgba(4,7,14,0.94)", backdropFilter: "blur(10px)" }}>
      <Particulas n={30} />
      <div className="text-center relative levelup-panel px-8">
        <div className="mono text-[11px] tracking-[0.5em] uppercase pulse" style={{ color: C.cyan }}>El Sistema anuncia</div>
        <div className="levelup-num mono font-bold" style={{ color: C.cyan, fontSize: 84, textShadow: `0 0 40px ${C.cyan}, 0 0 80px rgba(56,225,255,0.4)` }}>{nivel}</div>
        <div className="text-2xl font-bold tracking-[0.3em] uppercase levelup-sub" style={{ color: C.text }}>Nivel alcanzado</div>
        <div className="mt-3 inline-flex items-center gap-2 border px-4 py-1.5 levelup-sub" style={{ borderColor: C.amber, color: C.amber }}>
          <span className="mono font-semibold">Rango {r.r}</span><span className="text-xs uppercase tracking-widest">{r.label}</span>
        </div>
        <div className="mt-6 text-[11px] tracking-widest uppercase levelup-sub" style={{ color: C.dim }}>Tocá para continuar</div>
      </div>
    </div>
  );
}

function SesionCompleta({ datos, onCerrar }) {
  const f = useMemo(() => frase("fin"), []);
  useEffect(() => { vibrar([60, 40, 60, 40, 120]); }, []);
  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-5" onClick={onCerrar}
      style={{ background: "rgba(4,7,14,0.95)", backdropFilter: "blur(10px)" }}>
      <Particulas n={26} color={C.verde} />
      <div className="w-full max-w-sm text-center levelup-panel">
        <div className="mono text-[11px] tracking-[0.4em] uppercase" style={{ color: C.verde }}>Misión cumplida</div>
        <div className="text-3xl font-bold mt-2" style={{ color: C.text }}>{datos.nombre}</div>
        <div className="grid grid-cols-3 gap-2 mt-5">
          {[["Series", datos.series], ["Volumen kg", Math.round(datos.volumen)], ["XP", datos.xp]].map(([n, v]) => (
            <div key={n} className="border p-3" style={{ borderColor: C.line, background: C.panel }}>
              <CountUp hasta={v} className="mono text-xl font-semibold" style={{ color: C.cyan }} />
              <div className="text-[8px] tracking-[0.16em] uppercase mt-1" style={{ color: C.dim }}>{n}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 border p-4 text-left" style={{ borderColor: "rgba(255,196,107,0.35)", background: "rgba(255,196,107,0.04)" }}>
          <Quote size={13} color={C.amber} />
          <p className="text-[14px] leading-relaxed mt-1.5" style={{ color: C.text }}>{f.t}</p>
          <p className="mono text-[10px] mt-2" style={{ color: C.amber }}>— {f.a}</p>
        </div>
        <div className="mt-5 text-[11px] tracking-widest uppercase" style={{ color: C.dim }}>Tocá para continuar</div>
      </div>
    </div>
  );
}

function VideoPlayer({ video }) {
  if (!video) return null;
  const abrir = () => { vibrar(12); window.open(`https://www.youtube.com/watch?v=${video.id}`, "_blank", "noopener"); };
  return (
    <button onClick={abrir} className="w-full text-left border relative overflow-hidden active:scale-[0.99] transition-transform"
      style={{ borderColor: video.lang === "ES" ? "rgba(92,230,168,0.5)" : "rgba(255,196,107,0.4)", background: "linear-gradient(135deg, rgba(56,225,255,0.06), rgba(0,0,0,0.4))" }}>
      <div className="flex items-center gap-3 p-3">
        <div className="flex items-center justify-center w-12 h-12 border-2 shrink-0 play-pulse" style={{ borderColor: C.cyan, background: "rgba(4,7,14,0.75)", clipPath: "polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)" }}>
          <Play size={20} color={C.cyan} fill={C.cyan} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="mono text-[9px] px-1.5 py-0.5 border" style={{ borderColor: video.lang === "ES" ? C.verde : C.amber, color: video.lang === "ES" ? C.verde : C.amber }}>
              {video.lang === "ES" ? "ESPAÑOL" : "INGLÉS · guía en texto"}
            </span>
          </div>
          <div className="text-[12px] mt-1 leading-snug" style={{ color: C.text }}>{video.titulo}</div>
          <div className="text-[9px] tracking-widest uppercase mt-0.5" style={{ color: C.dim }}>Ver video de técnica · se abre en YouTube</div>
        </div>
        <ChevronRight size={16} color={C.dim} className="shrink-0" />
      </div>
    </button>
  );
}

/* ═══════ UI PRIMITIVAS ═══════ */

const Panel = ({ children, className = "", glow = false, style = {}, onClick }) => (
  <div onClick={onClick} className={`relative border ${className}`} style={{
    background: C.panel, borderColor: glow ? C.cyan : C.line,
    boxShadow: glow ? "0 0 24px rgba(56,225,255,0.16), inset 0 0 32px rgba(56,225,255,0.05)" : "inset 0 0 24px rgba(56,225,255,0.03)",
    clipPath: "polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)", ...style }}>
    {children}
  </div>
);
const Eyebrow = ({ children, color = C.cyan }) => (
  <div className="text-[10px] tracking-[0.26em] uppercase font-semibold" style={{ color }}>{children}</div>
);
const Btn = ({ children, onClick, variant = "primary", className = "", disabled, big }) => {
  const st = { primary: { background: "rgba(56,225,255,0.12)", borderColor: C.cyan, color: C.cyan },
    ghost: { background: "transparent", borderColor: C.line, color: C.dim },
    verde: { background: "rgba(92,230,168,0.1)", borderColor: C.verde, color: C.verde } }[variant];
  return (
    <button onClick={onClick} disabled={disabled}
      className={`border font-semibold uppercase transition-all active:scale-[0.96] disabled:opacity-30 ${big ? "py-4 text-sm tracking-[0.18em]" : "py-2.5 px-4 text-xs tracking-[0.14em]"} ${className}`}
      style={{ ...st, clipPath: "polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)", minHeight: big ? 52 : 44 }}>
      {children}
    </button>
  );
};
const Stepper = ({ label, value, onChange, step = 1, min = 0, suffix }) => (
  <div className="flex-1">
    <div className="text-[9px] tracking-[0.2em] uppercase mb-1 text-center" style={{ color: C.dim }}>{label}</div>
    <div className="flex items-stretch border" style={{ borderColor: C.line, background: "rgba(0,0,0,0.35)" }}>
      <button onClick={() => { onChange(Math.max(min, +(value - step).toFixed(1))); vibrar(8); }} className="px-3 active:bg-white/5" style={{ minWidth: 44, minHeight: 48 }}>
        <Minus size={16} color={C.dim} className="mx-auto" />
      </button>
      <div className="flex-1 flex items-center justify-center gap-1 py-2">
        <span className="mono text-xl font-semibold" style={{ color: C.text }}>{value}</span>
        {suffix && <span className="text-[10px]" style={{ color: C.dim }}>{suffix}</span>}
      </div>
      <button onClick={() => { onChange(+(value + step).toFixed(1)); vibrar(8); }} className="px-3 active:bg-white/5" style={{ minWidth: 44, minHeight: 48 }}>
        <Plus size={16} color={C.cyan} className="mx-auto" />
      </button>
    </div>
  </div>
);
const Campo = ({ label, value, onChange, type = "text", suffix, placeholder }) => (
  <label className="block">
    <div className="text-[10px] tracking-[0.2em] uppercase mb-1.5" style={{ color: C.dim }}>{label}</div>
    <div className="flex items-center border" style={{ borderColor: C.line, background: "rgba(0,0,0,0.35)" }}>
      <input type={type} value={value} placeholder={placeholder} inputMode={type === "number" ? "decimal" : undefined}
        onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent px-3 py-3 text-base outline-none" style={{ color: C.text }} />
      {suffix && <span className="px-3 text-xs" style={{ color: C.dim }}>{suffix}</span>}
    </div>
  </label>
);

/* ═══════ APP ═══════ */

export default function App() {
  const [cargando, setCargando] = useState(true);
  const [tab, setTab] = useState("sistema");
  const [d, setD] = useState(null);
  const [toast, setToast] = useState(null);
  const [chat, setChat] = useState(null);
  const [levelUp, setLevelUp] = useState(null);
  const [fiesta, setFiesta] = useState(null);
  const guardarRef = useRef(null);

  const INICIAL = { perfil: null, nivel: 1, xp: 0, stats: { fue: 0, vit: 0, agi: 0, per: 0 },
    racha: 0, escudos: 2, ultimoDia: null, misiones: {}, sesiones: [], nutricion: {}, medidas: [] };

  useEffect(() => {
    (async () => {
      try { const guardado = localStorage.getItem("sistema:save");
      setD(guardado ? { ...INICIAL, ...JSON.parse(guardado) } : INICIAL); setD(r ? { ...INICIAL, ...JSON.parse(r.value) } : INICIAL); }
      catch { setD(INICIAL); }
      setCargando(false);
    })();
  }, []);

  const guardar = useCallback((next) => {
    setD(next);
    clearTimeout(guardarRef.current);
    guardarRef.current = setTimeout(async () => {
      try { localStorage.setItem("sistema:save", JSON.stringify(next)); } catch (e) { console.error(e); }
    }, 500);
  }, []);

  const notificar = (texto, sub) => { setToast({ texto, sub }); vibrar(20); setTimeout(() => setToast(null), 2800); };

  const sumarXP = (cantidad, stats = {}, mensaje) => {
    let { nivel, xp, racha, escudos, ultimoDia } = d;
    const f = hoy();
    if (ultimoDia !== f) {
      const gap = ultimoDia ? diasEntre(ultimoDia, f) : 1;
      if (gap === 1 || !ultimoDia) racha += 1;
      else if (gap - 1 <= escudos) { escudos -= gap - 1; racha += 1; }
      else racha = 1;
      ultimoDia = f;
      if (racha > 0 && racha % 7 === 0 && escudos < 3) escudos += 1;
    }
    xp += cantidad;
    let subio = false;
    while (nivel < 100 && xp >= xpNecesario(nivel)) { xp -= xpNecesario(nivel); nivel += 1; subio = true; }
    if (nivel >= 100) { nivel = 100; xp = Math.min(xp, xpNecesario(100)); }
    const s2 = { ...d.stats };
    Object.keys(stats).forEach((k) => { s2[k] = (s2[k] || 0) + stats[k]; });
    guardar({ ...d, nivel, xp, racha, escudos, ultimoDia, stats: s2 });
    if (subio) setLevelUp(nivel);
    else notificar(mensaje || `+${cantidad} XP`, `+${cantidad} XP`);
  };

  if (cargando || !d) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: C.bg }}>
      <Loader2 className="animate-spin" size={28} color={C.cyan} />
    </div>
  );
  if (!d.perfil) return <Onboarding onListo={(perfil) => guardar({ ...d, perfil })} />;

  const rango = rangoDe(d.nivel);
  const gap = d.ultimoDia ? diasEntre(d.ultimoDia, hoy()) : 0;
  const tabs = [
    { id: "sistema", n: "Sistema", i: Shield }, { id: "entrenar", n: "Entrenar", i: Swords },
    { id: "nutricion", n: "Comida", i: Apple }, { id: "progreso", n: "Progreso", i: TrendingUp },
    { id: "codice", n: "Códice", i: BookOpen },
  ];

  return (
    <div className="min-h-screen" style={{ background: C.bg, color: C.text, fontFamily: "'Rajdhani','Inter',system-ui,sans-serif", paddingBottom: "calc(76px + env(safe-area-inset-bottom))" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
        *{-webkit-tap-highlight-color:transparent}
        .mono{font-family:'JetBrains Mono',ui-monospace,monospace}
        @keyframes riseIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        .rise{animation:riseIn .45s cubic-bezier(.2,.8,.2,1) both}
        .rise-1{animation-delay:.05s}.rise-2{animation-delay:.1s}.rise-3{animation-delay:.15s}.rise-4{animation-delay:.2s}
        @keyframes pulseGlow{0%,100%{opacity:.5}50%{opacity:1}}
        .pulse{animation:pulseGlow 2.6s ease-in-out infinite}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:none}}
        .slideUp{animation:slideUp .3s cubic-bezier(.2,.8,.2,1) both}
        @keyframes barFill{0%{transform:scaleX(0)}70%{transform:scaleX(1.04)}100%{transform:scaleX(1)}}
        .barfill{transform-origin:left;animation:barFill .8s cubic-bezier(.2,.8,.2,1) both}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        .shimmer{background-image:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.25) 50%,transparent 60%);background-size:200% 100%;animation:shimmer 2.4s infinite}
        @keyframes particleFly{0%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(calc(-50% + var(--tx)),calc(-50% + var(--ty))) scale(0);opacity:0}}
        .particula{animation:particleFly ease-out both;border-radius:1px}
        @keyframes numPop{0%{transform:scale(.3);opacity:0}55%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
        .levelup-num{animation:numPop .7s cubic-bezier(.2,.8,.2,1) both}
        @keyframes subIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        .levelup-sub{animation:subIn .5s .35s both}
        .levelup-panel{animation:subIn .4s both}
        @keyframes dotPop{0%{transform:scale(.4)}60%{transform:scale(1.5)}100%{transform:scale(1)}}
        .dotpop{animation:dotPop .35s cubic-bezier(.2,.8,.2,1) both}
        @keyframes flamePulse{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
        .flame{animation:flamePulse 1.8s ease-in-out infinite}
        @keyframes playPulse{0%,100%{box-shadow:0 0 0 0 rgba(56,225,255,.4)}50%{box-shadow:0 0 0 12px rgba(56,225,255,0)}}
        .play-pulse{animation:playPulse 2s infinite}
        @keyframes xpFloat{0%{opacity:0;transform:translateY(6px)}20%{opacity:1}100%{opacity:0;transform:translateY(-28px)}}
        .xpfloat{animation:xpFloat 1.4s ease-out both}
        @media (prefers-reduced-motion:reduce){.rise,.pulse,.slideUp,.barfill,.shimmer,.particula,.levelup-num,.levelup-sub,.levelup-panel,.dotpop,.flame,.play-pulse,.xpfloat{animation:none!important}}
        input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
        ::-webkit-scrollbar{width:0;height:0}
      `}</style>

      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(56,225,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(56,225,255,0.03) 1px,transparent 1px)", backgroundSize: "44px 44px" }} />

      <header className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ borderColor: C.line, background: "rgba(4,7,14,0.9)", paddingTop: "env(safe-area-inset-top)" }}>
        <div className="max-w-lg mx-auto px-4 py-2.5 flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 border shrink-0" style={{ borderColor: C.cyan, background: "rgba(56,225,255,0.08)" }}>
            <span className="mono text-base font-semibold" style={{ color: C.cyan }}>{rango.r}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="mono text-lg font-semibold">Nv.{d.nivel}</span>
              <span className="text-[9px] tracking-[0.22em] uppercase truncate" style={{ color: C.dim }}>{rango.label}</span>
            </div>
            <div className="h-1.5 mt-1 w-full relative overflow-hidden" style={{ background: "rgba(56,225,255,0.12)" }}>
              <div className="h-full transition-all duration-700 relative" style={{ width: `${(d.xp / xpNecesario(d.nivel)) * 100}%`, background: C.cyan, boxShadow: `0 0 8px ${C.cyan}` }}>
                <div className="absolute inset-0 shimmer" />
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-center gap-1 justify-end">
              <Flame size={13} color={C.amber} className={d.racha > 0 ? "flame" : ""} />
              <span className="mono text-sm font-semibold" style={{ color: C.amber }}>{d.racha}</span>
            </div>
            <div className="flex gap-0.5 justify-end mt-0.5">
              {[0, 1, 2].map((i) => (
                <Shield key={i} size={9} color={i < d.escudos ? C.cyan : "rgba(110,143,168,0.3)"} fill={i < d.escudos ? C.cyan : "none"} />
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-3 pt-4 relative z-10">
        {tab === "sistema" && <Sistema d={d} sumarXP={sumarXP} guardar={guardar} irA={setTab} abrirChat={setChat} gap={gap} />}
        {tab === "entrenar" && <Entrenar d={d} sumarXP={sumarXP} guardar={guardar} abrirChat={setChat} onFiesta={setFiesta} />}
        {tab === "nutricion" && <Nutricion d={d} guardar={guardar} sumarXP={sumarXP} />}
        {tab === "progreso" && <Progreso d={d} guardar={guardar} sumarXP={sumarXP} />}
        {tab === "codice" && <Codice abrirChat={setChat} />}
      </main>

      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rise w-[90%] max-w-sm">
          <Panel glow className="px-5 py-3 text-center relative overflow-visible">
            <div className="mono text-lg font-semibold" style={{ color: C.cyan }}>{toast.texto}</div>
            <div className="text-[10px] tracking-widest uppercase xpfloat" style={{ color: C.verde }}>{toast.sub}</div>
          </Panel>
        </div>
      )}

      {!chat && !levelUp && !fiesta && (
        <button onClick={() => setChat({ general: true })} className="fixed z-40 flex items-center justify-center border active:scale-95 transition-transform"
          style={{ right: 14, bottom: "calc(88px + env(safe-area-inset-bottom))", width: 54, height: 54, background: "rgba(10,26,46,0.92)", borderColor: C.cyan, boxShadow: "0 0 20px rgba(56,225,255,0.3)", clipPath: "polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)" }}>
          <MessageCircle size={22} color={C.cyan} />
        </button>
      )}

      {chat && <Oraculo contexto={chat} perfil={d.perfil} onCerrar={() => setChat(null)} />}
      {levelUp && <LevelUpOverlay nivel={levelUp} onCerrar={() => setLevelUp(null)} />}
      {fiesta && <SesionCompleta datos={fiesta} onCerrar={() => setFiesta(null)} />}

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t backdrop-blur-md" style={{ borderColor: C.line, background: "rgba(4,7,14,0.95)", paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="max-w-lg mx-auto grid grid-cols-5">
          {tabs.map((t) => {
            const on = tab === t.id;
            return (
              <button key={t.id} onClick={() => { setTab(t.id); vibrar(10); }} className="relative py-2.5 flex flex-col items-center gap-1" style={{ minHeight: 58 }}>
                <t.i size={19} color={on ? C.cyan : C.dim} />
                <span className="text-[9px] tracking-[0.14em] uppercase" style={{ color: on ? C.cyan : C.dim }}>{t.n}</span>
                {on && <div className="absolute top-0 w-10 h-0.5" style={{ background: C.cyan, boxShadow: `0 0 8px ${C.cyan}` }} />}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/* ═══════ ONBOARDING ═══════ */

function Onboarding({ onListo }) {
  const [p, setP] = useState({ nombre: "", peso: "83", altura: "168", edad: "28", sexo: "h", actividad: "1.4", ritmo: "moderado", presion: true, lumbar: true });
  const [paso, setPaso] = useState(0);
  const pasos = [
    { t: "Identificación", c: (
      <div className="space-y-4">
        <Campo label="Nombre" value={p.nombre} onChange={(v) => setP({ ...p, nombre: v })} placeholder="¿Cómo te llamás?" />
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Peso" type="number" value={p.peso} onChange={(v) => setP({ ...p, peso: v })} suffix="kg" />
          <Campo label="Altura" type="number" value={p.altura} onChange={(v) => setP({ ...p, altura: v })} suffix="cm" />
        </div>
        <Campo label="Edad" type="number" value={p.edad} onChange={(v) => setP({ ...p, edad: v })} suffix="años" />
      </div>) },
    { t: "Actividad", c: (
      <div className="space-y-2">
        {[["1.25", "Sedentario", "Trabajo sentado, poco movimiento"], ["1.4", "Ligero", "Entrenás 3-4 veces + caminatas"], ["1.55", "Moderado", "Entrenás casi todos los días"]].map(([v, n, s2]) => (
          <button key={v} onClick={() => setP({ ...p, actividad: v })} className="w-full text-left border px-4 py-3.5" style={{ borderColor: p.actividad === v ? C.cyan : C.line, background: p.actividad === v ? "rgba(56,225,255,0.08)" : "transparent", minHeight: 52 }}>
            <div className="text-sm font-semibold" style={{ color: p.actividad === v ? C.cyan : C.text }}>{n}</div>
            <div className="text-xs" style={{ color: C.dim }}>{s2}</div>
          </button>))}
      </div>) },
    { t: "Condiciones a respetar", c: (
      <div className="space-y-3">
        {[["lumbar", "Protrusión / hernia lumbar", "Sin flexión lumbar cargada. Bisagra y unilateral."], ["presion", "Presión arterial elevada", "Sin apneas. Exhalás en el esfuerzo. Sin fallo absoluto."]].map(([k, n, s2]) => (
          <button key={k} onClick={() => setP({ ...p, [k]: !p[k] })} className="w-full text-left border px-4 py-3.5 flex gap-3" style={{ borderColor: p[k] ? C.amber : C.line, background: p[k] ? "rgba(255,196,107,0.06)" : "transparent", minHeight: 52 }}>
            <div className="mt-0.5">{p[k] ? <Check size={15} color={C.amber} /> : <div className="w-[15px] h-[15px] border" style={{ borderColor: C.line }} />}</div>
            <div>
              <div className="text-sm font-semibold" style={{ color: p[k] ? C.amber : C.text }}>{n}</div>
              <div className="text-xs mt-0.5" style={{ color: C.dim }}>{s2}</div>
            </div>
          </button>))}
        <Panel className="p-3 mt-3">
          <div className="flex gap-2">
            <AlertTriangle size={15} color={C.rose} className="shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed" style={{ color: C.dim }}>Con hernia discal y presión elevada, la validación médica antes de empezar no es opcional.</p>
          </div>
        </Panel>
      </div>) },
  ];
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: C.bg, fontFamily: "'Rajdhani',system-ui,sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap');.mono{font-family:'JetBrains Mono',monospace}@keyframes riseIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.rise{animation:riseIn .4s both}@keyframes pulseGlow{0%,100%{opacity:.5}50%{opacity:1}}.pulse{animation:pulseGlow 2.6s infinite}`}</style>
      <div className="w-full max-w-md rise">
        <div className="text-center mb-5">
          <div className="mono text-[10px] tracking-[0.4em] uppercase pulse" style={{ color: C.cyan }}>Inicializando</div>
          <h1 className="text-3xl font-bold tracking-wide mt-1" style={{ color: C.text }}>EL SISTEMA</h1>
        </div>
        <Panel glow className="p-5">
          <Eyebrow>{`Paso ${paso + 1} de ${pasos.length} · ${pasos[paso].t}`}</Eyebrow>
          <div className="mt-4">{pasos[paso].c}</div>
          <div className="flex gap-2 mt-6">
            {paso > 0 && <Btn variant="ghost" onClick={() => setPaso(paso - 1)}>Atrás</Btn>}
            <Btn className="flex-1" onClick={() => (paso < pasos.length - 1 ? setPaso(paso + 1) : onListo(p))}>
              {paso < pasos.length - 1 ? "Continuar" : "Activar sistema"}
            </Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ═══════ ORÁCULO ═══════ */

function Oraculo({ contexto, perfil, onCerrar }) {
  const ejercicio = contexto.k ? EJ[contexto.k] : null;
  const [msgs, setMsgs] = useState([{ rol: "sistema", texto: ejercicio ? `Consultando: ${ejercicio.n}. Preguntá lo que necesites.` : "Soy el Oráculo. Preguntame sobre ejercicios, rutina, nutrición o progresión." }]);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const scrollRef = useRef(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" }); }, [msgs]);

  const biblio = Object.values(EJ).map((e) => `${e.n} [${e.g}] — ${e.musc}. Técnica: ${e.t.join(" ")} Errores: ${e.e.join("; ")}. Regresión: ${e.reg} Progresión: ${e.prog}${e.seg ? ` Seguridad: ${e.seg}` : ""}`).join("\n");

  const enviar = async () => {
    if (!texto.trim() || cargando) return;
    const nuevos = [...msgs, { rol: "user", texto: texto.trim() }];
    setMsgs(nuevos); setTexto(""); setCargando(true);
    try {
      const historial = nuevos.filter((m) => m.rol !== "sistema").map((m) => ({ role: m.rol === "user" ? "user" : "assistant", content: m.texto }));
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6", max_tokens: 1000,
          system: `Sos el Oráculo, asistente de entrenamiento de la app El Sistema. Español rioplatense (voseo), directo, breve (2-6 oraciones salvo pedido de detalle), texto plano sin markdown.
PERFIL: hombre, ${perfil.edad} años, ${perfil.peso} kg, ${perfil.altura} cm. Casa: barra desmontable/mancuernas (~40 kg discos), banda, rueda, mat. Sedentario 3 años, viene de sobrepeso.
CONDICIONES CRÍTICAS: ${perfil.lumbar ? "protrusión L5 con rectificación (sin dolor hace meses). PROHIBIDO recomendar: flexión lumbar cargada/repetida, sentadilla con barra atrás, peso muerto desde el piso, remo con barra en flexión libre, buenos días, sit-ups/crunches, hiperextensiones balísticas." : ""} ${perfil.presion ? "Presión al límite: PROHIBIDO Valsalva/apneas, fallo absoluto sistemático, isométricos máximos largos. Siempre exhalar en el esfuerzo." : ""}
RUTINA: Upper/Lower 4 días + McGill Big 3 diario. Doble progresión, RIR 1-2.
BIBLIOTECA:\n${biblio}
${ejercicio ? `EJERCICIO EN CONSULTA: ${ejercicio.n}.` : ""}
REGLAS: dolor irradiado/hormigueo/pérdida de fuerza/mareo/dolor de pecho → frenar YA y consultar profesional, sin minimizar. Sustituciones solo seguras para su lumbar. Nunca recomiendes lo prohibido aunque insista. No sos médico.`,
          messages: historial,
        }),
      });
      const data = await r.json();
      const resp = data.content.filter((x) => x.type === "text").map((x) => x.text).join("");
      setMsgs([...nuevos, { rol: "asistente", texto: resp || "No pude generar respuesta. Probá de nuevo." }]);
    } catch { setMsgs([...nuevos, { rol: "asistente", texto: "Error de conexión. Verificá tu señal e intentá de nuevo." }]); }
    setCargando(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "rgba(4,7,14,0.97)", backdropFilter: "blur(8px)" }}>
      <div className="border-b flex items-center gap-3 px-4 py-3" style={{ borderColor: C.line, paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
        <Sparkles size={18} color={C.cyan} className="pulse" />
        <div className="flex-1">
          <div className="text-sm font-bold tracking-wide" style={{ color: C.cyan }}>ORÁCULO</div>
          <div className="text-[10px] tracking-widest uppercase" style={{ color: C.dim }}>{ejercicio ? ejercicio.n : "Consulta general"}</div>
        </div>
        <button onClick={onCerrar} className="p-2" style={{ minWidth: 44, minHeight: 44 }}><X size={20} color={C.dim} /></button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.rol === "user" ? "justify-end" : "justify-start"}`}>
            <div className="max-w-[85%] border px-3.5 py-2.5 text-[14px] leading-relaxed rise" style={{
              borderColor: m.rol === "user" ? C.cyan : C.line,
              background: m.rol === "user" ? "rgba(56,225,255,0.08)" : m.rol === "sistema" ? "rgba(255,196,107,0.05)" : C.panel,
              color: m.rol === "sistema" ? C.dim : C.text,
              clipPath: "polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)" }}>
              {m.texto}
            </div>
          </div>
        ))}
        {cargando && <div className="flex justify-start"><div className="border px-4 py-3" style={{ borderColor: C.line, background: C.panel }}><Loader2 size={16} color={C.cyan} className="animate-spin" /></div></div>}
      </div>
      <div className="border-t px-3 py-3 flex gap-2" style={{ borderColor: C.line, paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => e.key === "Enter" && enviar()} placeholder="Preguntá lo que necesites…"
          className="flex-1 bg-transparent border px-3.5 text-base outline-none" style={{ borderColor: C.line, color: C.text, background: "rgba(0,0,0,0.4)", minHeight: 48 }} />
        <button onClick={enviar} disabled={cargando || !texto.trim()} className="border px-4 disabled:opacity-30 active:scale-95" style={{ borderColor: C.cyan, background: "rgba(56,225,255,0.1)", minWidth: 52, minHeight: 48 }}>
          <Send size={18} color={C.cyan} />
        </button>
      </div>
    </div>
  );
}

/* ═══════ MAPA DE FASES + VISTA DE SEMANA ═══════ */

function MapaFases({ sesiones }) {
  const e = estadoFase(sesiones);
  const pct = e.total ? (e.hechas / e.total) * 100 : 0;
  const sig = FASES[e.i + 1];
  return (
    <Panel className="p-4 rise rise-1">
      <div className="flex items-center justify-between mb-1">
        <Eyebrow color={e.info.color}>Fase {e.i} · {e.info.nombre}</Eyebrow>
        <span className="mono text-xs" style={{ color: e.info.color }}>{e.hechas}/{e.total}</span>
      </div>
      <p className="text-[12px] leading-relaxed" style={{ color: C.dim }}>{e.info.desc}</p>
      <div className="h-1.5 mt-2 overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
        <div className="h-full barfill" style={{ width: `${pct}%`, background: e.info.color, boxShadow: `0 0 8px ${e.info.color}` }} />
      </div>
      <div className="flex gap-1.5 mt-3">
        {FASES.map((f, i) => (
          <div key={i} className="flex-1 border py-1.5 px-1 text-center" style={{ borderColor: i === e.i ? f.color : C.line, background: i < e.i ? `${f.color}14` : "transparent" }}>
            <div className="mono text-[11px] font-semibold" style={{ color: i <= e.i ? f.color : C.dim }}>{i < e.i ? "✓" : `F${i}`}</div>
            <div className="text-[8px] tracking-[0.1em] uppercase mt-0.5 leading-tight" style={{ color: i === e.i ? C.text : C.dim }}>{f.nombre}</div>
          </div>
        ))}
      </div>
      <p className="text-[11px] leading-relaxed mt-2.5" style={{ color: C.dim }}>
        {e.restantes > 0 && sig
          ? `Faltan ${e.restantes} sesiones de pesas para cerrar el bloque y desbloquear la Fase ${e.i + 1} · ${sig.nombre}.`
          : e.restantes > 0
            ? `Faltan ${e.restantes} sesiones para cerrar este bloque.`
            : "Bloque cerrado. El Sistema recalibra el programa."}
      </p>
    </Panel>
  );
}

function VistaSemana({ sesiones, fase, irA }) {
  const f = hoy();
  const semana = useMemo(() => fechasDeLaSemana(), []);
  return (
    <Panel className="p-4 rise rise-2">
      <div className="flex items-center justify-between mb-2">
        <Eyebrow>Tu semana</Eyebrow>
        <span className="mono text-[10px]" style={{ color: C.dim }}>{semana.filter((x) => sesiones.some((s2) => s2.fecha === x.fecha)).length}/7</span>
      </div>
      <div className="space-y-1">
        {semana.map(({ dia, fecha }) => {
          const tipo = tipoDelDia(dia, fase);
          const ses = SESIONES[tipo];
          const hecho = sesiones.some((x) => x.fecha === fecha);
          const esHoy = fecha === f;
          const pasado = fecha < f;
          return (
            <button key={fecha} onClick={() => esHoy && irA("entrenar")} className="w-full flex items-center gap-2.5 border px-2.5 py-2 text-left"
              style={{ borderColor: esHoy ? ses.color : C.line, background: esHoy ? `${ses.color}12` : "transparent", minHeight: 44, opacity: pasado && !hecho ? 0.45 : 1 }}>
              <div className="w-9 shrink-0">
                <div className="mono text-[11px] font-semibold" style={{ color: esHoy ? ses.color : C.dim }}>{DIAS[dia].slice(0, 3)}</div>
              </div>
              <div className="w-1 self-stretch shrink-0" style={{ background: ses.color, opacity: 0.7 }} />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate" style={{ color: esHoy ? C.text : C.dim }}>{ses.nombre}</div>
                <div className="text-[9px] tracking-[0.1em] uppercase truncate" style={{ color: C.dim }}>{MUSCULOS[tipo]}</div>
              </div>
              {hecho ? <Check size={15} color={C.verde} className="shrink-0" />
                : esHoy ? <ChevronRight size={15} color={ses.color} className="shrink-0" />
                : <div className="w-[15px] shrink-0" />}
            </button>
          );
        })}
      </div>
    </Panel>
  );
}

/* ═══════ SISTEMA ═══════ */

function Sistema({ d, sumarXP, guardar, irA, abrirChat, gap }) {
  const f = hoy();
  const hechas = d.misiones[f] || [];
  const fase = faseActual(d.sesiones);
  const deload = esSemanaDeload(d.sesiones);
  const diaSemana = new Date().getDay();
  const tipoHoy = tipoDelDia(diaSemana, fase);
  const est = estadoFase(d.sesiones);
  const recalibrando = est.i > 0 && est.hechas === 0 && d.sesiones.length > 0;
  const sesionHoy = SESIONES[tipoHoy];
  const yaEntreno = d.sesiones.some((x) => x.fecha === f);
  const fraseDia = useMemo(() => frase(gap >= 3 ? "regreso" : d.racha >= 14 ? "racha" : "pre"), [gap, d.racha]);

  const toggleMision = (k) => {
    const nuevas = hechas.includes(k) ? hechas.filter((x) => x !== k) : [...hechas, k];
    guardar({ ...d, misiones: { ...d.misiones, [f]: nuevas } });
    vibrar(15);
    if (nuevas.length === MISION_DIARIA.length && hechas.length < MISION_DIARIA.length)
      setTimeout(() => sumarXP(40, { agi: 1, per: 1 }, "MISIÓN DIARIA COMPLETA"), 250);
  };

  return (
    <div className="space-y-3">
      {gap >= 3 && (
        <Panel className="p-4 rise" style={{ borderColor: C.verde }}>
          <div className="text-sm font-bold" style={{ color: C.verde }}>El Sistema te esperaba.</div>
          <p className="text-[12px] leading-relaxed mt-1" style={{ color: C.dim }}>
            Volver es lo único que importa. Sin culpa, sin castigo: retomamos donde quedaste, quizás con un peso más suave hoy.
          </p>
        </Panel>
      )}

      <Panel glow className="p-4 rise">
        <div className="flex items-center justify-between mb-2">
          <Eyebrow>Hoy · {DIAS[diaSemana]}</Eyebrow>
          {yaEntreno && <span className="text-[10px] tracking-widest uppercase flex items-center gap-1" style={{ color: C.verde }}><Check size={11} /> Completada</span>}
        </div>
        <div className="text-2xl font-bold leading-tight" style={{ color: sesionHoy.color }}>{sesionHoy.nombre}</div>
        <div className="text-[13px] mt-1" style={{ color: C.text }}>{MUSCULOS[tipoHoy]}</div>
        <div className="flex gap-2 mt-3">
          {[[`${sesionHoy.ej.length}`, "Ejercicios"], [`~${duracionEstimada(sesionHoy)}`, "Minutos"], [deload ? "½" : `${sesionHoy.ej.reduce((a, e) => a + (deload ? Math.ceil(e.series / 2) : e.series), 0)}`, "Series"]].map(([v, n]) => (
            <div key={n} className="flex-1 border py-1.5 text-center" style={{ borderColor: C.line, background: "rgba(0,0,0,0.25)" }}>
              <div className="mono text-base font-semibold" style={{ color: C.cyan }}>{v}</div>
              <div className="text-[8px] tracking-[0.14em] uppercase" style={{ color: C.dim }}>{n}</div>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <Btn big onClick={() => irA("entrenar")} className="w-full">
            {yaEntreno ? "Ver entrenamiento" : tipoHoy === "recuperacion" ? "Empezar recuperación →" : "Empezar entrenamiento →"}
          </Btn>
        </div>
        {!yaEntreno && <p className="text-[10px] text-center mt-2 tracking-wide" style={{ color: C.dim }}>Un toque y el Sistema te lleva paso a paso</p>}
      </Panel>

      <Panel className="p-4 rise" style={{ borderColor: "rgba(255,196,107,0.35)" }}>
        <Quote size={13} color={C.amber} />
        <p className="text-[15px] leading-relaxed mt-1.5" style={{ color: C.text }}>{fraseDia.t}</p>
        <p className="mono text-[10px] mt-2" style={{ color: C.amber }}>— {fraseDia.a}</p>
      </Panel>

      {deload && (
        <Panel className="p-4 rise rise-1" style={{ borderColor: C.amber }}>
          <div className="flex gap-2.5">
            <RotateCcw size={16} color={C.amber} className="shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold" style={{ color: C.amber }}>SEMANA DE DELOAD</div>
              <p className="text-[12px] leading-relaxed mt-1" style={{ color: C.dim }}>Mitad de series, mismo peso, RIR 4. Es lo que te permite seguir progresando el mes que viene. Misma XP.</p>
            </div>
          </div>
        </Panel>
      )}

      {recalibrando && (
        <Panel className="p-4 rise" style={{ borderColor: est.info.color }}>
          <div className="flex gap-2.5">
            <Sparkles size={16} color={est.info.color} className="shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold" style={{ color: est.info.color }}>BLOQUE COMPLETADO · EL SISTEMA RECALIBRA</div>
              <p className="text-[12px] leading-relaxed mt-1" style={{ color: C.dim }}>
                Cerraste la fase anterior. Desde hoy entrás en Fase {est.i} · {est.info.nombre}: {est.info.desc} Los pesos que ya lograste se mantienen.
              </p>
            </div>
          </div>
        </Panel>
      )}

      <MapaFases sesiones={d.sesiones} />


      <VistaSemana sesiones={d.sesiones} fase={fase} irA={irA} />

      <Panel className="p-4 rise rise-3">
        <div className="flex items-center justify-between mb-1">
          <Eyebrow color={C.amber}>Misión diaria</Eyebrow>
          <span className="mono text-xs" style={{ color: C.dim }}>{hechas.length}/{MISION_DIARIA.length}</span>
        </div>
        <p className="text-[11px] mb-2.5" style={{ color: C.dim }}>Core y movilidad, todos los días. Esperá al menos una hora tras levantarte.</p>
        <div className="space-y-1.5">
          {MISION_DIARIA.map((m) => {
            const on = hechas.includes(m.k);
            return (
              <div key={m.k} className="flex items-center gap-2 border" style={{ borderColor: on ? "rgba(92,230,168,0.5)" : C.line, background: on ? "rgba(92,230,168,0.06)" : "transparent" }}>
                <button onClick={() => toggleMision(m.k)} className="flex items-center gap-3 flex-1 px-3 py-3 text-left" style={{ minHeight: 52 }}>
                  <div className={`w-5 h-5 border flex items-center justify-center shrink-0 ${on ? "dotpop" : ""}`} style={{ borderColor: on ? C.verde : C.line }}>
                    {on && <Check size={13} color={C.verde} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm" style={{ color: on ? C.verde : C.text }}>{EJ[m.k].n}</div>
                    <div className="text-[10px]" style={{ color: C.dim }}>{m.d}</div>
                  </div>
                </button>
                <button onClick={() => abrirChat({ k: m.k })} className="px-3 py-3" style={{ minWidth: 44 }}><MessageCircle size={15} color={C.dim} /></button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel className="p-4 rise rise-4">
        <Eyebrow>Ventana de estado</Eyebrow>
        <div className="grid grid-cols-4 gap-2 mt-2.5">
          {[["fue", "Fuerza"], ["vit", "Vitalidad"], ["agi", "Agilidad"], ["per", "Percepción"]].map(([k, n]) => (
            <div key={k} className="border p-2 text-center" style={{ borderColor: C.line, background: "rgba(0,0,0,0.25)" }}>
              <div className="mono text-lg font-semibold" style={{ color: C.cyan }}>{d.stats[k]}</div>
              <div className="text-[8px] tracking-[0.14em] uppercase mt-0.5" style={{ color: C.dim }}>{n}</div>
            </div>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed mt-2.5" style={{ color: C.dim }}>Vitalidad pesa igual que Fuerza: el Sistema premia que descanses.</p>
      </Panel>

      <Panel className="p-4 rise rise-4">
        <div className="flex gap-2.5">
          <Heart size={15} color={C.rose} className="shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed" style={{ color: C.dim }}>
            <span style={{ color: C.rose, fontWeight: 600 }}>Protocolo activo:</span> exhalás en el esfuerzo, sin apneas, sin fallo absoluto. Dolor irradiado, hormigueo o pérdida de fuerza = frenás y consultás.
          </p>
        </div>
      </Panel>
    </div>
  );
}

/* ═══════ ENTRENAR ═══════ */

function Entrenar({ d, sumarXP, guardar, abrirChat, onFiesta }) {
  const fase = faseActual(d.sesiones);
  const diaSemana = new Date().getDay();
  const tipoAuto = tipoDelDia(diaSemana, fase);
  const [tipo, setTipo] = useState(tipoAuto);
  const [registro, setRegistro] = useState({});
  const [abierto, setAbierto] = useState(null);
  const [timer, setTimer] = useState(null);
  const [modoDesc, setModoDesc] = useState("serie");
  const [proximo, setProximo] = useState(null);
  const [calentado, setCalentado] = useState(tipoAuto === "recuperacion");
  const [descEjercicio, setDescEjercicio] = useState(150);
  const [fraseDesc, setFraseDesc] = useState(null);
  const deload = esSemanaDeload(d.sesiones);
  const sesion = SESIONES[tipo];
  const disponibles = fase === 0 ? ["reinicio", "upper", "lower", "recuperacion"]
    : fase >= 2 ? ["upper2", "lower2", "recuperacion"] : ["upper", "lower", "recuperacion"];

  useEffect(() => {
    const esRecu = tipo === "recuperacion";
    setCalentado(esRecu);
    setAbierto(esRecu ? SESIONES[tipo].ej[0].k : null);
    setRegistro({});
    setTimer(null);
    setProximo(null);
  }, [tipo]);

  useEffect(() => {
    if (timer === null) return;
    if (timer <= 0) { vibrar([200, 100, 200]); setTimer(null); setFraseDesc(null); return; }
    const t = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const marcarSerie = (k, datos, descanso, objetivo) => {
    const nuevas = [...(registro[k] || []), datos];
    setRegistro({ ...registro, [k]: nuevas });
    const finEjercicio = nuevas.length >= objetivo;
    setModoDesc(finEjercicio ? "ejercicio" : "serie");
    setTimer(finEjercicio ? descEjercicio : descanso);
    setFraseDesc(finEjercicio || Math.random() < 0.4 ? frase("desc") : null);
    vibrar(finEjercicio ? [40, 60, 40] : 25);
    if (finEjercicio) {
      const reg2 = { ...registro, [k]: nuevas };
      const idx = sesion.ej.findIndex((x) => x.k === k);
      let sig = null;
      for (let i = idx + 1; i < sesion.ej.length; i++) {
        const e = sesion.ej[i];
        if ((reg2[e.k]?.length || 0) < seriesObjetivo(e)) { sig = e; break; }
      }
      setProximo(sig ? EJ[sig.k].n : null);
      setAbierto(sig ? sig.k : null);
    }
  };
  const deshacerSerie = (k) => setRegistro({ ...registro, [k]: (registro[k] || []).slice(0, -1) });

  const seriesObjetivo = (e) => (deload ? Math.max(1, Math.ceil(e.series / 2)) : e.series);
  const totalSeries = sesion.ej.reduce((a, e) => a + seriesObjetivo(e), 0);
  const hechas = Object.values(registro).flat().length;
  const volumen = Object.values(registro).flat().reduce((a, s2) => a + (Number(s2.peso) || 0) * (Number(s2.reps) || 0), 0);

  const finalizar = () => {
    const ejercicios = Object.entries(registro).map(([k, sets]) => ({ k, sets }));
    const esRecu = tipo === "recuperacion";
    const xpGanada = esRecu ? 60 : 120 + hechas * 5;
    guardar({ ...d, sesiones: [...d.sesiones, { fecha: hoy(), tipo, ejercicios, volumen, series: hechas }] });
    onFiesta({ nombre: sesion.nombre, series: hechas, volumen, xp: xpGanada });
    setTimeout(() => {
      sumarXP(xpGanada, esRecu ? { vit: 2, agi: 1 } : { fue: Math.floor(volumen / 1000), per: Math.floor(hechas / 3), vit: 1 });
      setRegistro({});
    }, 400);
  };

  return (
    <div className="space-y-3 rise">
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${disponibles.length}, minmax(0,1fr))` }}>
        {disponibles.map((k) => {
          const s2 = SESIONES[k];
          const etiqueta = { reinicio: "Fase 0", upper: "Superior", lower: "Inferior", upper2: "Superior II", lower2: "Inferior II", recuperacion: "Recuper." }[k];
          return (
            <button key={k} onClick={() => setTipo(k)} className="border py-2.5 px-1 text-[9px] tracking-[0.08em] uppercase font-semibold" style={{ borderColor: tipo === k ? s2.color : C.line, color: tipo === k ? s2.color : C.dim, background: tipo === k ? `${s2.color}14` : "transparent", minHeight: 44 }}>
              {etiqueta}
            </button>
          );
        })}
      </div>

      <Panel className="p-3.5">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-lg font-bold" style={{ color: sesion.color }}>{sesion.nombre}</div>
            <div className="text-[10px]" style={{ color: C.dim }}>{sesion.sub}{deload ? " · DELOAD: mitad de series" : ""}</div>
          </div>
          <div className="text-right">
            <div className="mono text-lg" style={{ color: C.cyan }}>{hechas}/{totalSeries}</div>
            {volumen > 0 && <div className="mono text-[10px]" style={{ color: C.dim }}>{Math.round(volumen).toLocaleString()} kg</div>}
          </div>
        </div>
        <div className="h-1 mt-2.5 overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
          <div className="h-full transition-all duration-500" style={{ width: `${totalSeries ? (hechas / totalSeries) * 100 : 0}%`, background: sesion.color, boxShadow: `0 0 8px ${sesion.color}` }} />
        </div>
      </Panel>

      {!calentado && (
        <Panel glow className="p-4 rise" style={{ borderColor: C.amber }}>
          <Eyebrow color={C.amber}>Paso 1 · Antes de tocar peso</Eyebrow>
          <div className="text-lg font-bold mt-1.5" style={{ color: C.text }}>Calentá la columna</div>
          <div className="mt-2.5 space-y-1.5">
            {[["Gato-camello", "10 repes MUY lentas, sin forzar"], ["Movilidad de cadera", "10 círculos por lado"], ["Serie de aproximación", "En el primer ejercicio: 8 repes con la mitad del peso"]].map(([t, s3], i) => (
              <div key={t} className="flex gap-2.5 items-start">
                <span className="mono text-[10px] mt-0.5 shrink-0" style={{ color: C.amber }}>{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px]" style={{ color: C.text }}>{t}</div>
                  <div className="text-[11px]" style={{ color: C.dim }}>{s3}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3.5">
            <Btn big className="w-full" onClick={() => { setCalentado(true); setAbierto(sesion.ej[0].k); vibrar(15); }}>Listo · empezar ejercicios →</Btn>
          </div>
        </Panel>
      )}

      {calentado && sesion.ej.map((e, i) => (
        <TarjetaEjercicio key={e.k + i} ej={e} datos={EJ[e.k]} sesiones={d.sesiones} registro={registro[e.k] || []}
          abierto={abierto === e.k} deload={deload} seriesObj={seriesObjetivo(e)} orden={i + 1} totalEj={sesion.ej.length}
          onAbrir={() => setAbierto(abierto === e.k ? null : e.k)}
          onSerie={(datos) => marcarSerie(e.k, datos, e.desc, seriesObjetivo(e))} onDeshacer={() => deshacerSerie(e.k)} abrirChat={abrirChat} />
      ))}

      {hechas > 0 && <Btn big className="w-full" variant="verde" onClick={finalizar}>Finalizar sesión · +{tipo === "recuperacion" ? 60 : 120 + hechas * 5} XP</Btn>}

      {timer !== null && (
        <div className="fixed left-3 right-3 z-40 slideUp" style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}>
          <Panel glow className="px-4 py-3 max-w-lg mx-auto" style={{ borderColor: modoDesc === "ejercicio" ? C.viole : C.cyan }}>
            <div className="flex items-center gap-1.5 mb-1">
              <Timer size={12} color={modoDesc === "ejercicio" ? C.viole : C.cyan} />
              <span className="text-[9px] tracking-[0.2em] uppercase font-semibold" style={{ color: modoDesc === "ejercicio" ? C.viole : C.cyan }}>
                {modoDesc === "ejercicio" ? "Ejercicio completo · descanso largo" : "Descanso entre series"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="mono text-3xl font-semibold flex-1" style={{ color: modoDesc === "ejercicio" ? C.viole : C.cyan }}>{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}</span>
              <button onClick={() => { const v = Math.max(10, timer - 30); setTimer(v); if (modoDesc === "ejercicio") setDescEjercicio(Math.max(30, descEjercicio - 30)); }} className="mono text-sm px-2.5 py-2 border" style={{ color: C.dim, borderColor: C.line, minHeight: 44 }}>−30</button>
              <button onClick={() => { setTimer(timer + 30); if (modoDesc === "ejercicio") setDescEjercicio(descEjercicio + 30); }} className="mono text-sm px-2.5 py-2 border" style={{ color: C.dim, borderColor: C.line, minHeight: 44 }}>+30</button>
              <button onClick={() => { setTimer(null); setFraseDesc(null); }} className="px-2 py-2" style={{ minWidth: 44, minHeight: 44 }}><X size={18} color={C.dim} /></button>
            </div>
            {modoDesc === "ejercicio" && (
              <div className="mt-2 pt-2 border-t flex items-center gap-2" style={{ borderColor: C.line }}>
                <span className="text-[9px] tracking-[0.16em] uppercase shrink-0" style={{ color: C.dim }}>Siguiente</span>
                <span className="text-[13px] font-semibold truncate" style={{ color: C.text }}>{proximo || "Finalizar sesión"}</span>
              </div>
            )}
            {fraseDesc && (
              <div className="mt-2 pt-2 border-t" style={{ borderColor: C.line }}>
                <p className="text-[12px] leading-snug" style={{ color: C.text }}>{fraseDesc.t}</p>
                <p className="mono text-[9px] mt-0.5" style={{ color: C.amber }}>— {fraseDesc.a}</p>
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}

function TarjetaEjercicio({ ej, datos, sesiones, registro, abierto, seriesObj, deload, orden, totalEj, onAbrir, onSerie, onDeshacer, abrirChat }) {
  const sug = useMemo(() => sugerir(sesiones, ej), [sesiones, ej]);
  const [peso, setPeso] = useState(sug.peso);
  const [reps, setReps] = useState(sug.reps);
  const [verMas, setVerMas] = useState(null);
  const ult = useMemo(() => ultimaVez(sesiones, ej.k), [sesiones, ej.k]);
  const completo = registro.length >= seriesObj;

  return (
    <Panel className="overflow-hidden" glow={abierto}>
      <button onClick={onAbrir} className="w-full flex items-center gap-2.5 p-3.5 text-left" style={{ minHeight: 60 }}>
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-semibold flex items-center gap-2" style={{ color: completo ? C.verde : C.text }}>
            {datos.n}{completo && <Check size={14} color={C.verde} className="dotpop" />}
            {datos.video?.lang === "ES" && <span className="mono text-[8px] px-1 border" style={{ borderColor: C.verde, color: C.verde }}>ES</span>}
          </div>
          <div className="mono text-[10px] mt-0.5" style={{ color: C.dim }}>
            <span style={{ color: completo ? C.verde : C.cyan }}>{orden}/{totalEj}</span> · {seriesObj} × {ej.repMin}-{ej.repMax} · RIR {ej.rir} · {ej.desc}s
          </div>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: seriesObj }).map((_, i) => (
            <div key={i} className={`w-2.5 h-2.5 ${registro[i] ? "dotpop" : ""}`} style={{ background: registro[i] ? C.cyan : "rgba(110,143,168,0.22)", boxShadow: registro[i] ? `0 0 6px ${C.cyan}` : "none" }} />
          ))}
        </div>
        {abierto ? <ChevronDown size={17} color={C.dim} /> : <ChevronRight size={17} color={C.dim} />}
      </button>

      {abierto && (
        <div className="px-3.5 pb-4 space-y-4 border-t pt-3.5" style={{ borderColor: C.line }}>
          <div className="flex items-center gap-2 border px-3 py-2" style={{ borderColor: C.line, background: "rgba(0,0,0,0.25)" }}>
            <span className="mono text-[10px] tracking-[0.16em] uppercase" style={{ color: C.cyan }}>Ejercicio {orden} de {totalEj}</span>
            <span className="text-[11px] flex-1 text-right" style={{ color: C.dim }}>
              {completo ? "Completo ✓" : `Serie ${registro.length + 1} de ${seriesObj}`}
            </span>
          </div>

          {datos.video && <VideoPlayer video={datos.video} />}

          <div className="border p-3" style={{ borderColor: "rgba(56,225,255,0.4)", background: "rgba(56,225,255,0.05)" }}>
            <div className="flex items-center gap-1.5 mb-1">
              <Zap size={12} color={C.cyan} />
              <span className="text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: C.cyan }}>Sugerencia del Sistema</span>
            </div>
            <div className="mono text-sm" style={{ color: C.text }}>{sug.peso > 0 ? `${sug.peso} kg` : "Peso corporal"} × {sug.reps} reps</div>
            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: C.dim }}>{sug.motivo}</p>
            {ult && <p className="mono text-[10px] mt-1" style={{ color: C.dim }}>Última vez ({ult.fecha}): {ult.sets.map((x) => `${x.peso || 0}×${x.reps}`).join(" · ")}</p>}
          </div>

          <div className="flex gap-2">
            <Stepper label="Peso" value={peso} onChange={setPeso} step={1} suffix="kg" />
            <Stepper label="Reps" value={reps} onChange={setReps} step={1} min={1} />
          </div>
          <div className="flex gap-2">
            {registro.length > 0 && <Btn variant="ghost" onClick={onDeshacer}><RotateCcw size={14} /></Btn>}
            <Btn big className="flex-1" onClick={() => !completo && onSerie({ peso, reps })} disabled={completo}>
              {completo ? "Series completas" : `Marcar serie ${registro.length + 1} ✓`}
            </Btn>
          </div>
          {registro.length > 0 && (
            <div className="mono text-[11px] flex flex-wrap gap-1.5" style={{ color: C.dim }}>
              {registro.map((s2, i) => <span key={i} className="border px-2 py-1 dotpop" style={{ borderColor: "rgba(92,230,168,0.4)", color: C.verde }}>{s2.peso || 0}kg × {s2.reps}</span>)}
            </div>
          )}

          <div>
            <Eyebrow>Para qué sirve</Eyebrow>
            <p className="text-[13px] leading-relaxed mt-1" style={{ color: C.text }}>{datos.why}</p>
            <p className="mono text-[10px] mt-1" style={{ color: C.dim }}>{datos.musc}</p>
          </div>
          <div>
            <Eyebrow>Técnica</Eyebrow>
            <ol className="space-y-1.5 mt-1.5">
              {datos.t.map((paso, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-relaxed" style={{ color: C.text }}>
                  <span className="mono text-[10px] mt-0.5 shrink-0" style={{ color: C.cyan }}>{String(i + 1).padStart(2, "0")}</span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Eyebrow color={C.rose}>Errores a evitar</Eyebrow>
            <div className="mt-1 space-y-1">
              {datos.e.map((x, i) => <div key={i} className="text-[12px] leading-relaxed flex gap-2" style={{ color: C.dim }}><span style={{ color: C.rose }}>—</span>{x}</div>)}
            </div>
          </div>
          {datos.seg && (
            <div className="border p-2.5 flex gap-2" style={{ borderColor: "rgba(255,122,138,0.4)", background: "rgba(255,122,138,0.05)" }}>
              <Heart size={13} color={C.rose} className="shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed" style={{ color: C.dim }}>{datos.seg}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setVerMas(verMas === "reg" ? null : "reg")} className="border px-3 py-2.5 flex items-center gap-2" style={{ borderColor: verMas === "reg" ? C.amber : C.line, minHeight: 48 }}>
              <ArrowDownCircle size={15} color={C.amber} /><span className="text-[11px] font-semibold" style={{ color: C.amber }}>Más fácil</span>
            </button>
            <button onClick={() => setVerMas(verMas === "prog" ? null : "prog")} className="border px-3 py-2.5 flex items-center gap-2" style={{ borderColor: verMas === "prog" ? C.verde : C.line, minHeight: 48 }}>
              <ArrowUpCircle size={15} color={C.verde} /><span className="text-[11px] font-semibold" style={{ color: C.verde }}>Más difícil</span>
            </button>
          </div>
          {verMas && <p className="text-[12px] leading-relaxed border p-2.5" style={{ color: C.dim, borderColor: C.line }}>{verMas === "reg" ? datos.reg : datos.prog}</p>}
          <button onClick={() => abrirChat({ k: ej.k })} className="w-full flex items-center justify-center gap-2 text-xs border px-3 py-3" style={{ borderColor: C.cyan, color: C.cyan, background: "rgba(56,225,255,0.06)", minHeight: 48 }}>
            <MessageCircle size={13} /> Consultar al Oráculo sobre este ejercicio
          </button>
        </div>
      )}
    </Panel>
  );
}

/* ═══════ NUTRICIÓN ═══════ */

function Nutricion({ d, guardar, sumarXP }) {
  const [texto, setTexto] = useState("");
  const [analizando, setAnalizando] = useState(false);
  const [error, setError] = useState(null);
  const f = hoy();
  const comidas = d.nutricion[f] || [];
  const p = d.perfil;
  const peso = Number(p.peso), altura = Number(p.altura), edad = Number(p.edad);
  const bmr = 10 * peso + 6.25 * altura - 5 * edad + (p.sexo === "h" ? 5 : -161);
  const tdee = Math.round(bmr * Number(p.actividad));
  const objetivo = Math.max(Math.round(tdee - (p.ritmo === "suave" ? 300 : 500)), 1600);
  const pesoIdeal = Math.round(24 * Math.pow(altura / 100, 2));
  const proteina = Math.round(Math.min(peso, pesoIdeal + (peso - pesoIdeal) * 0.25) * 2.2);
  const total = comidas.reduce((a, c) => ({ kcal: a.kcal + (c.kcal || 0), p: a.p + (c.p || 0), c: a.c + (c.c || 0), g: a.g + (c.g || 0) }), { kcal: 0, p: 0, c: 0, g: 0 });

  const analizar = async () => {
    if (!texto.trim()) return;
    setAnalizando(true); setError(null);
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, messages: [{ role: "user", content: `Analizador nutricional. Estimá macros (porciones típicas argentinas si no hay cantidad): "${texto}". SOLO JSON sin backticks: {"items":[{"nombre":"...","kcal":0,"p":0,"c":0,"g":0}]}` }] }),
      });
      const data = await r.json();
      const txt = data.content.filter((x) => x.type === "text").map((x) => x.text).join("");
      const parsed = JSON.parse(txt.replace(/```json|```/g, "").trim());
      guardar({ ...d, nutricion: { ...d.nutricion, [f]: [...comidas, ...parsed.items] } });
      setTexto("");
      if (comidas.length === 0) setTimeout(() => sumarXP(20, { per: 1 }, "REGISTRO NUTRICIONAL"), 200);
    } catch { setError("No se pudo analizar. Describila con más detalle."); }
    setAnalizando(false);
  };

  const Barra = ({ label, valor, meta, color }) => (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-[10px] tracking-[0.18em] uppercase" style={{ color: C.dim }}>{label}</span>
        <span className="mono text-xs" style={{ color }}>{Math.round(valor)} / {meta}</span>
      </div>
      <div className="h-1.5 overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="h-full barfill" style={{ width: `${Math.min((valor / meta) * 100, 100)}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
    </div>
  );

  return (
    <div className="space-y-3 rise">
      <Panel glow className="p-4">
        <div className="flex justify-between items-baseline mb-3">
          <Eyebrow>Hoy</Eyebrow>
          <span className="mono text-2xl font-semibold" style={{ color: total.kcal > objetivo ? C.amber : C.cyan }}>{Math.round(total.kcal)} <span className="text-xs" style={{ color: C.dim }}>/ {objetivo}</span></span>
        </div>
        <div className="space-y-3">
          <Barra label="Calorías" valor={total.kcal} meta={objetivo} color={total.kcal > objetivo ? C.amber : C.cyan} />
          <Barra label="Proteína" valor={total.p} meta={proteina} color={C.verde} />
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <div className="mono text-[11px]" style={{ color: C.dim }}>Carbos {Math.round(total.c)} g</div>
            <div className="mono text-[11px]" style={{ color: C.dim }}>Grasas {Math.round(total.g)} g</div>
          </div>
        </div>
      </Panel>

      <Panel className="p-4">
        <Eyebrow>Registrar comida</Eyebrow>
        <p className="text-[11px] mt-1 mb-2.5" style={{ color: C.dim }}>Como hablás: "milanesa de pollo al horno con puré y una manzana".</p>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={2} placeholder="¿Qué comiste?" className="w-full bg-transparent border px-3 py-3 text-base outline-none resize-none" style={{ borderColor: C.line, color: C.text, background: "rgba(0,0,0,0.35)" }} />
        <div className="mt-2.5">
          <Btn big onClick={analizar} disabled={analizando || !texto.trim()} className="w-full">
            {analizando ? <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Analizando</span> : "Calcular macros"}
          </Btn>
        </div>
        {error && <div className="text-[11px] mt-2" style={{ color: C.rose }}>{error}</div>}
      </Panel>

      {comidas.length > 0 && (
        <Panel className="p-4">
          <Eyebrow>Comidas de hoy</Eyebrow>
          <div className="space-y-1.5 mt-2">
            {comidas.map((c, i) => (
              <div key={i} className="flex items-center gap-2.5 border px-3 py-2.5 rise" style={{ borderColor: C.line }}>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] truncate">{c.nombre}</div>
                  <div className="mono text-[10px]" style={{ color: C.dim }}>{Math.round(c.kcal)} kcal · P{Math.round(c.p)} C{Math.round(c.c)} G{Math.round(c.g)}</div>
                </div>
                <button onClick={() => guardar({ ...d, nutricion: { ...d.nutricion, [f]: comidas.filter((_, x) => x !== i) } })} className="p-2" style={{ minWidth: 44, minHeight: 44 }}><Trash2 size={14} color={C.dim} /></button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel className="p-4">
        <Eyebrow>Objetivos calculados</Eyebrow>
        <div className="grid grid-cols-3 gap-2 mt-2.5 mb-3">
          {[["Manten.", tdee, "kcal"], ["Objetivo", objetivo, "kcal"], ["Proteína", proteina, "g"]].map(([n, v, u]) => (
            <div key={n} className="border p-2 text-center" style={{ borderColor: C.line }}>
              <div className="mono text-base font-semibold" style={{ color: C.cyan }}>{v}</div>
              <div className="text-[8px] tracking-[0.14em] uppercase" style={{ color: C.dim }}>{n} {u}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mb-2.5">
          {[["suave", "Suave", "-300"], ["moderado", "Moderado", "-500"]].map(([k, n, s2]) => (
            <button key={k} onClick={() => guardar({ ...d, perfil: { ...p, ritmo: k } })} className="flex-1 border py-2.5 px-2" style={{ borderColor: p.ritmo === k ? C.cyan : C.line, background: p.ritmo === k ? "rgba(56,225,255,0.07)" : "transparent", minHeight: 48 }}>
              <div className="text-[11px] font-semibold" style={{ color: p.ritmo === k ? C.cyan : C.text }}>{n}</div>
              <div className="mono text-[10px]" style={{ color: C.dim }}>{s2} kcal</div>
            </button>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed" style={{ color: C.dim }}>Meta: 0,4-0,8 kg por semana. Más rápido perdés músculo. El Sistema no baja de 1.600 kcal.</p>
      </Panel>
    </div>
  );
}

/* ═══════ PROGRESO ═══════ */

function Progreso({ d, guardar, sumarXP }) {
  const [peso, setPeso] = useState("");
  const [cintura, setCintura] = useState("");
  const registrar = () => {
    if (!peso) return;
    const nuevas = [...d.medidas.filter((m) => m.fecha !== hoy()), { fecha: hoy(), peso: Number(peso), cintura: Number(cintura) || null }].sort((a, b) => a.fecha.localeCompare(b.fecha));
    guardar({ ...d, medidas: nuevas, perfil: { ...d.perfil, peso } });
    setPeso(""); setCintura("");
    setTimeout(() => sumarXP(50, { vit: 1, per: 1 }, "MEDIDAS REGISTRADAS"), 200);
  };
  const datos = d.medidas.map((m) => ({ fecha: m.fecha.slice(5), peso: m.peso, cintura: m.cintura }));
  const volPorSesion = d.sesiones.filter((x) => x.tipo !== "recuperacion").slice(-14).map((s2, i) => ({ n: i + 1, vol: Math.round(s2.volumen) }));
  const totalVolumen = d.sesiones.reduce((a, s2) => a + s2.volumen, 0);
  const records = useMemo(() => {
    const mejores = {};
    d.sesiones.forEach((ses) => ses.ejercicios?.forEach((e) => e.sets?.forEach((st) => {
      const carga = (Number(st.peso) || 0) * (Number(st.reps) || 0);
      if (!mejores[e.k] || carga > mejores[e.k].carga) mejores[e.k] = { carga, peso: st.peso, reps: st.reps };
    })));
    return Object.entries(mejores).filter(([, v]) => v.carga > 0).sort((a, b) => b[1].carga - a[1].carga).slice(0, 6);
  }, [d.sesiones]);

  return (
    <div className="space-y-3 rise">
      <div className="grid grid-cols-3 gap-2">
        {[["Sesiones", d.sesiones.length], ["Racha", d.racha], ["Toneladas", +(totalVolumen / 1000).toFixed(1)]].map(([n, v]) => (
          <Panel key={n} className="p-3 text-center">
            <CountUp hasta={v} className="mono text-xl font-semibold" style={{ color: C.cyan }} />
            <div className="text-[8px] tracking-[0.16em] uppercase mt-0.5" style={{ color: C.dim }}>{n}</div>
          </Panel>
        ))}
      </div>

      <Panel className="p-4">
        <Eyebrow>Registrar medidas semanales</Eyebrow>
        <p className="text-[11px] mt-1 mb-2.5" style={{ color: C.dim }}>Mismo día, misma hora. La cintura no miente aunque la balanza no se mueva.</p>
        <div className="flex gap-2 items-end">
          <div className="flex-1"><Campo label="Peso" type="number" value={peso} onChange={setPeso} suffix="kg" /></div>
          <div className="flex-1"><Campo label="Cintura" type="number" value={cintura} onChange={setCintura} suffix="cm" /></div>
          <Btn onClick={registrar} disabled={!peso} className="mb-0.5" big><Plus size={16} /></Btn>
        </div>
      </Panel>

      {datos.length > 1 && (
        <Panel className="p-4">
          <Eyebrow>Evolución corporal</Eyebrow>
          <div style={{ height: 170 }} className="mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={datos} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                <CartesianGrid stroke="rgba(56,225,255,0.08)" />
                <XAxis dataKey="fecha" tick={{ fill: C.dim, fontSize: 9 }} stroke={C.line} />
                <YAxis tick={{ fill: C.dim, fontSize: 9 }} stroke={C.line} domain={["auto", "auto"]} />
                <Tooltip contentStyle={{ background: "#061220", border: `1px solid ${C.line}`, fontSize: 12 }} labelStyle={{ color: C.cyan }} />
                <Line type="monotone" dataKey="peso" stroke={C.cyan} strokeWidth={2} dot={{ r: 3, fill: C.cyan }} />
                <Line type="monotone" dataKey="cintura" stroke={C.amber} strokeWidth={2} dot={{ r: 3, fill: C.amber }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-1">
            <span className="text-[10px]" style={{ color: C.cyan }}>— Peso</span>
            <span className="text-[10px]" style={{ color: C.amber }}>— Cintura</span>
          </div>
        </Panel>
      )}

      {records.length > 0 && (
        <Panel className="p-4">
          <Eyebrow color={C.amber}>Récords personales</Eyebrow>
          <div className="space-y-1.5 mt-2">
            {records.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between border px-3 py-2" style={{ borderColor: C.line }}>
                <span className="text-[13px]">{EJ[k]?.n || k}</span>
                <span className="mono text-xs" style={{ color: C.amber }}>{v.peso} kg × {v.reps}</span>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {volPorSesion.length > 1 && (
        <Panel className="p-4">
          <Eyebrow>Volumen · últimas sesiones</Eyebrow>
          <div style={{ height: 140 }} className="mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volPorSesion} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                <CartesianGrid stroke="rgba(56,225,255,0.08)" />
                <XAxis dataKey="n" tick={{ fill: C.dim, fontSize: 9 }} stroke={C.line} />
                <YAxis tick={{ fill: C.dim, fontSize: 9 }} stroke={C.line} />
                <Tooltip contentStyle={{ background: "#061220", border: `1px solid ${C.line}`, fontSize: 12 }} labelStyle={{ color: C.cyan }} />
                <Line type="monotone" dataKey="vol" stroke={C.viole} strokeWidth={2} dot={{ r: 3, fill: C.viole }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}

      {d.sesiones.length > 0 && (
        <Panel className="p-4">
          <Eyebrow>Historial</Eyebrow>
          <div className="space-y-1.5 mt-2">
            {[...d.sesiones].reverse().slice(0, 8).map((s2, i) => (
              <div key={i} className="flex items-center justify-between border px-3 py-2" style={{ borderColor: C.line }}>
                <div>
                  <div className="text-[13px]">{SESIONES[s2.tipo]?.nombre}</div>
                  <div className="mono text-[10px]" style={{ color: C.dim }}>{s2.fecha} · {s2.series} series</div>
                </div>
                <span className="mono text-xs" style={{ color: C.cyan }}>{Math.round(s2.volumen).toLocaleString()} kg</span>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

/* ═══════ CÓDICE ═══════ */

const CODICE = [
  { t: "Cómo se gana XP", c: ["Sesión de pesas: 120 XP + 5 por serie.", "Recuperación: 60 XP. Descansar suma.", "Misión diaria: 40 XP. Nutrición: 20 XP. Medidas: 50 XP.", "Nivel 100 en 10-12 meses de constancia. Sin atajos, y eso es lo que lo hace valer."] },
  { t: "Cómo progresás", c: ["El Sistema sugiere peso y reps según tu última sesión.", "Techo de reps en todas las series → +2 kg y volvés al piso del rango.", "Si no: mismo peso, una repe más.", "Sin más peso: bajada lenta, pausa, más rango, versión más difícil."] },
  { t: "Por qué no hay castigos", c: ["Las rachas rígidas hacen abandonar tras fallar un día.", "Los escudos absorben días perdidos; recuperás uno cada 7 días activos.", "El Sistema nunca te baja de nivel."] },
  { t: "Fases y deload", c: ["Fase 0: 6 sesiones livianas a propósito (tendones adaptan lento).", "Fase 1: Upper/Lower 4 días, RIR 1-2.", "Cada 9ª semana: deload automático, mitad de series."] },
  { t: "Volumen, reps y descanso", c: ["10-20 series semanales por músculo.", "6-30 reps dan hipertrofia similar cerca del fallo.", "RIR 1-2; nunca fallo absoluto con presión elevada.", "Descanso: 2-3 min compuestos, 1-2 aislados."] },
  { t: "La espalda en V", c: ["Ancho: dorsal y redondo mayor — tracciones y pullover.", "Grosor: media espalda — remos.", "El deltoides lateral es lo que más ensancha y lo que menos peso pide.", "La cintura angosta se logra bajando grasa."] },
  { t: "Recomposición corporal", c: ["Desde sobrepeso y desentrenado: ganás músculo y perdés grasa a la vez.", "Proteína 2,0-2,4 g/kg de referencia.", "Dormir 7-9 h: con poco sueño perdés más músculo y menos grasa.", "Creatina 3-5 g diarios: el único suplemento sólido y barato."] },
  { t: "Presión arterial", c: ["Aguantar el aire (Valsalva) dispara la presión: no lo hacés.", "Exhalás al empujar o tirar.", "Sin fallo absoluto ni isométricos máximos largos.", "La fuerza bien dosificada tiende a mejorar la presión. Controlala con tu médico."] },
  { t: "Cardio y pasos", c: ["8.000-10.000 pasos diarios.", "2-3 sesiones de 20-30 min de caminata rápida o bici.", "Cero impacto por ahora: nada de correr.", "Pesas primero, cardio después."] },
  { t: "Cuándo frenás", c: ["Dolor que baja por la pierna, hormigueo, adormecimiento.", "Pérdida de fuerza en pierna o pie.", "Dolor lumbar que empeora sesión a sesión.", "Mareo, dolor de pecho o de cabeza fuerte en el esfuerzo.", "Emergencia: esfínteres o adormecimiento en la entrepierna → guardia ya."] },
];

function Codice({ abrirChat }) {
  const [abierto, setAbierto] = useState(0);
  return (
    <div className="space-y-2 rise">
      <Panel className="p-4" glow>
        <div className="flex items-center gap-2.5">
          <Sparkles size={16} color={C.cyan} />
          <div className="flex-1">
            <div className="text-sm font-semibold">¿Duda con algo?</div>
            <div className="text-[11px]" style={{ color: C.dim }}>El Oráculo conoce toda tu rutina y tu caso.</div>
          </div>
          <Btn onClick={() => abrirChat({ general: true })}>Abrir</Btn>
        </div>
      </Panel>
      {CODICE.map((s2, i) => (
        <Panel key={i} className="overflow-hidden">
          <button onClick={() => setAbierto(abierto === i ? null : i)} className="w-full flex items-center gap-3 p-3.5 text-left" style={{ minHeight: 52 }}>
            <span className="mono text-[10px]" style={{ color: C.cyan }}>{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 text-sm font-semibold">{s2.t}</span>
            {abierto === i ? <ChevronDown size={15} color={C.dim} /> : <ChevronRight size={15} color={C.dim} />}
          </button>
          {abierto === i && (
            <div className="px-3.5 pb-3.5 space-y-2 border-t pt-3" style={{ borderColor: C.line }}>
              {s2.c.map((linea, j) => <p key={j} className="text-[13px] leading-relaxed flex gap-2" style={{ color: C.dim }}><span style={{ color: C.cyan }}>—</span>{linea}</p>)}
            </div>
          )}
        </Panel>
      ))}
      <Panel className="p-3.5">
        <div className="flex gap-2">
          <Info size={13} color={C.dim} className="shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed" style={{ color: C.dim }}>Material educativo. No reemplaza el diagnóstico ni la indicación de un profesional de la salud.</p>
        </div>
      </Panel>
    </div>
  );
}
