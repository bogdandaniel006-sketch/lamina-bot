import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// MODELO DEL FORMATO «GUÍA» (problema → 3 pasos → web → guárdalo).
// Frases (diseño): 0 gancho-promesa · 4.8 el error típico · 9.2 PASO 1 exámenes anteriores · 14.2 bloques que se repiten
// 18.4 PASO 2 calendario + cronómetro · 23.4 PASO 3 corregir y lista de fallos · 29.6 web · 35.2 guárdalo · 40 cierre
const G = 1400;
const EX = 620; // mesa de exámenes + corcho
const CA = 1380; // calendario
const ME = 2020; // mesa de corrección
const LX = 2680; // portátil
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const BLOQUES = [
  { n: "geometría plana", c: "#74c0fc" },
  { n: "sistemas (diédrico…)", c: "#ffa8a8" },
  { n: "normalización", c: "#8ce99a" },
];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

const camara = (t: number) => {
  const x = tramos(t, [[0, 1350], [4.4, 1350], [5.2, 560], [9.0, 560], [9.6, EX], [17.8, EX], [18.6, CA], [23.0, CA], [23.8, ME], [29.2, ME], [30.0, LX - 120], [34.8, LX - 120], [35.6, 1420]]);
  const s = tramos(t, [[0, 0.56], [4.4, 0.58], [5.2, 1.0], [9.0, 1.02], [9.6, 0.9], [14.0, 0.92], [14.6, 0.95], [17.8, 0.97], [18.6, 0.9], [23.0, 0.92], [23.8, 0.92], [29.2, 0.95], [30.0, 0.98], [34.8, 1.02], [35.6, 0.56], [40, 0.58]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Gran insignia de paso (1, 2, 3) que se queda pegada en la pared sobre su zona. */
const Paso: React.FC<{ n: number; x: number; y: number; desde: number; texto: string }> = ({ n, x, y, desde, texto }) => {
  const t = useT();
  const p = usePop(desde, 9);
  if (t < desde) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * -20 - 4})`}>
      <rect x={-20} y={-74} width={470} height={150} rx={32} fill={TINTA} opacity={0.3} transform="translate(10,12)" />
      <rect x={-20} y={-74} width={470} height={150} rx={32} fill="white" stroke={TINTA} strokeWidth={7} />
      <circle cx={46} cy={0} r={74} fill="#ffd43b" stroke={TINTA} strokeWidth={7} />
      <text x={46} y={34} textAnchor="middle" fontFamily="Rotulo" fontSize={100} fill={TINTA}>{n}</text>
      <text x={262} y={18} textAnchor="middle" fontFamily="Rotulo" fontSize={54} fill={TINTA}>{texto}</text>
    </g>
  );
};

/** Título-promesa: grande desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 10);
  const sal = interpolate(t, [4.4, 4.9], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1350,${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-20} textAnchor="middle" fontFamily="Rotulo" fontSize={112} fill={TINTA}>PAU DE DIBUJO TÉCNICO</text>
      <rect x={-470} y={36} width={940} height={110} rx={26} fill={TINTA} />
      <text x={0} y={116} textAnchor="middle" fontFamily="Rotulo" fontSize={80} fill="#ffd43b">prepárala en 3 pasos</text>
    </g>
  );
};

/** Hoja de examen (para el montón del paso 1). */
const Examen: React.FC<{ x: number; y: number; r: number; anio: string; p: number }> = ({ x, y, r, anio, p }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y - (1 - Math.min(1, p)) * 160}) rotate(${r}) scale(${p})`}>
      <rect x={-120} y={-160} width={240} height={320} rx={8} fill="white" stroke={TINTA} strokeWidth={5} />
      <rect x={-120} y={-160} width={240} height={56} rx={8} fill="#5b3cc4" stroke={TINTA} strokeWidth={5} />
      <text x={0} y={-120} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill="white">PAU {anio}</text>
      <circle cx={-40} cy={-20} r={44} fill="none" stroke="#1c7ed6" strokeWidth={4} />
      <line x1={-100} y1={30} x2={20} y2={-60} stroke="#1c7ed6" strokeWidth={4} />
      {[60, 90, 120].map((yy) => <line key={yy} x1={-96} y1={yy} x2={96} y2={yy} stroke="#ced4da" strokeWidth={6} />)}
    </g>
  );

/** Corcho con el recuento de temas (paso 1 → bloques que se repiten). */
const Corcho: React.FC = () => {
  const t = useT();
  const p = usePop(13.0);
  if (t < 13.0) return null;
  const marcas = [5, 5, 4]; // ilustrativo: es el recuento del propio alumno
  return (
    <g transform={`translate(${EX + 40},${G - 760}) scale(${p})`}>
      <rect x={-330} y={-190} width={660} height={380} rx={16} fill="#c98b4f" stroke={TINTA} strokeWidth={7} />
      <rect x={-310} y={-170} width={620} height={340} rx={10} fill="#d9a066" />
      <circle cx={0} cy={-160} r={12} fill="#e03131" stroke={TINTA} strokeWidth={3} />
      <rect x={-290} y={-150} width={580} height={300} fill="#fffdf5" stroke={TINTA} strokeWidth={4} transform="rotate(-1.5)" />
      <text x={0} y={-104} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>¿qué cae?</text>
      {BLOQUES.map((b, i) => {
        const y = -40 + i * 74;
        const n = Math.round(interpolate(t, [14.4 + i * 0.5, 15.8 + i * 0.5], [0, marcas[i]], clamp));
        const prio = interpolate(t, [16.4, 16.8], [0, 1], clamp);
        return (
          <g key={i}>
            <rect x={-270} y={y - 30} width={300} height={50} rx={10} fill={b.c} stroke={TINTA} strokeWidth={3} opacity={0.9} />
            <text x={-120} y={y + 4} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill={TINTA}>{b.n}</text>
            {Array.from({ length: n }, (_, k) => (
              <line key={k} x1={60 + k * 26} y1={y - 26} x2={k === 4 ? 60 - 8 : 60 + k * 26} y2={y + 16}
                {...(k === 4 ? { x1: 46, y1: y - 4, x2: 172, y2: y - 22 } : {})} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
            ))}
            {i < 2 && prio > 0 && <circle cx={240} cy={y - 6} r={26 * prio} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />}
            {i < 2 && prio > 0 && <text x={240} y={y + 6} textAnchor="middle" fontFamily="Rotulo" fontSize={34 * prio} fill={TINTA}>★</text>}
          </g>
        );
      })}
    </g>
  );
};

/** Calendario de pared: un bloque por día (paso 2). */
const Calendario: React.FC = () => {
  const t = useT();
  const dias = ["L", "M", "X", "J", "V", "S", "D"];
  return (
    <g transform={`translate(${CA},${G - 760})`}>
      <rect x={-330} y={-230} width={660} height={460} rx={18} fill="white" stroke={TINTA} strokeWidth={7} />
      <rect x={-330} y={-230} width={660} height={80} rx={18} fill="#e03131" stroke={TINTA} strokeWidth={7} />
      <text x={0} y={-172} textAnchor="middle" fontFamily="Rotulo" fontSize={46} fill="white">MI PLAN</text>
      {[-200, 200].map((x) => <rect key={x} x={x - 10} y={-256} width={20} height={50} rx={8} fill="#868e96" stroke={TINTA} strokeWidth={3} />)}
      {dias.map((d, i) => <text key={d} x={-270 + i * 90} y={-112} textAnchor="middle" fontFamily="Sans800" fontSize={28} fill={TINTA}>{d}</text>)}
      {Array.from({ length: 21 }, (_, k) => {
        const i = k % 7, f = Math.floor(k / 7);
        const x = -270 + i * 90, y = -60 + f * 96;
        const p = pop(t, 19.4 + k * 0.08);
        const b = BLOQUES[k % 3];
        const examen = k === 20;
        return (
          <g key={k}>
            <rect x={x - 38} y={y - 38} width={76} height={80} rx={10} fill="#f1f3f5" stroke="#ced4da" strokeWidth={3} />
            {p > 0 && (
              <g transform={`translate(${x},${y}) scale(${p})`}>
                <rect x={-34} y={-34} width={68} height={72} rx={10} fill={examen ? "#e03131" : b.c} stroke={TINTA} strokeWidth={3} />
                {examen && <text x={0} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={22} fill="white">PAU</text>}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Cronómetro sobre la mesa (paso 2: ejercicio cronometrado). */
const Cronometro: React.FC = () => {
  const t = useT();
  const p = usePop(21.6);
  if (t < 21.6) return null;
  const ang = (t - 21.6) * 160;
  return (
    <g transform={`translate(${CA + 220},${G - 250}) scale(${p})`}>
      <rect x={-16} y={-120} width={32} height={30} rx={6} fill="#868e96" stroke={TINTA} strokeWidth={4} />
      <circle r={96} fill="white" stroke={TINTA} strokeWidth={8} />
      <circle r={96} fill="none" stroke="#ff8787" strokeWidth={14} strokeDasharray={`${(ang % 360) * 1.67} 999`} transform="rotate(-90)" opacity={0.8} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30})`} x1={0} y1={-80} x2={0} y2={-66} stroke={TINTA} strokeWidth={4} />)}
      <line x1={0} y1={0} x2={0} y2={-70} stroke="#e03131" strokeWidth={7} strokeLinecap="round" transform={`rotate(${ang})`} />
      <circle r={10} fill={TINTA} />
    </g>
  );
};

/** Lámina corregida + lista de fallos (paso 3). */
const Correccion: React.FC = () => {
  const t = useT();
  const marcas = [pop(t, 24.6), pop(t, 25.2), pop(t, 25.8)];
  const lista = pop(t, 26.6);
  const items = ["tangencias: centro mal", "diédrico: falta la traza", "cotas: sin flechas"];
  return (
    <g>
      {/* lámina sobre la mesa */}
      <g transform={`translate(${ME - 160},${G - 330}) rotate(-6)`}>
        <rect x={-170} y={-120} width={340} height={240} rx={6} fill="white" stroke={TINTA} strokeWidth={5} />
        <rect x={-158} y={-108} width={316} height={216} fill="none" stroke="#adb5bd" strokeWidth={2} />
        <circle cx={-40} cy={10} r={60} fill="none" stroke="#1c7ed6" strokeWidth={4} />
        <circle cx={70} cy={30} r={40} fill="none" stroke="#1c7ed6" strokeWidth={4} />
        <line x1={-130} y1={-60} x2={140} y2={-14} stroke="#1c7ed6" strokeWidth={4} />
        {marcas[0] > 0 && <circle cx={-40} cy={10} r={22 * marcas[0]} fill="none" stroke="#e03131" strokeWidth={6} />}
        {marcas[1] > 0 && <path d="M90,-80 l20,20 m0,-20 l-20,20" stroke="#e03131" strokeWidth={7} transform={`scale(${marcas[1]})`} />}
        {marcas[2] > 0 && <text x={-120} y={96} fontFamily="Rotulo" fontSize={38} fill="#e03131" opacity={Math.min(1, marcas[2])}>¡revisa!</text>}
      </g>
      {/* libreta de fallos */}
      {lista > 0 && (
        <g transform={`translate(${ME + 200},${G - 640}) scale(${lista}) rotate(3)`}>
          <rect x={-190} y={-200} width={380} height={400} rx={14} fill="#fff9db" stroke={TINTA} strokeWidth={6} />
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-190} cy={-170 + i * 48} r={9} fill="white" stroke={TINTA} strokeWidth={3} />)}
          <text x={0} y={-140} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="#e03131">MIS FALLOS</text>
          {items.map((it, i) => {
            const q = pop(t, 27.0 + i * 0.5);
            const hecho = t > 28.8 + i * 0.25;
            return q > 0 && (
              <g key={i} transform={`translate(-160,${-70 + i * 80}) scale(${Math.min(1.1, q)})`}>
                <rect x={0} y={-24} width={34} height={34} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
                {hecho && <path d="M6,-6 l10,12 l20,-26" fill="none" stroke="#2f9e44" strokeWidth={7} strokeLinecap="round" />}
                <text x={48} y={4} fontFamily="Sans800" fontSize={23} fill={TINTA}>{it}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Montón de apuntes con la X del error típico. */
const Apuntes: React.FC = () => {
  const t = useT();
  const x = pop(t, 6.8, 8);
  const ok = pop(t, 8.0, 8);
  const a = interpolate(t, [5.0, 5.3, 9.0, 9.4], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {x > 0 && (
        <g transform={`translate(380,${G - 560}) scale(${x}) rotate(-8)`}>
          <rect x={-180} y={-60} width={360} height={110} rx={20} fill="white" stroke={TINTA} strokeWidth={6} />
          <text x={20} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill={TINTA}>releer apuntes</text>
          <path d="M-230,-90 L230,80 M-230,80 L230,-90" stroke="#e03131" strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
      {ok > 0 && (
        <g transform={`translate(760,${G - 500}) scale(${ok}) rotate(5)`}>
          <rect x={-160} y={-56} width={320} height={104} rx={20} fill="#8ce99a" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={46} fill={TINTA}>✓ dibujar</text>
        </g>
      )}
    </g>
  );
};

/** Marcapáginas «GUÁRDALO» del final. */
const Guardalo: React.FC = () => {
  const t = useT();
  const p = usePop(35.6, 8);
  if (t < 35.6) return null;
  const lat = 1 + 0.05 * Math.sin((t - 35.6) * 6);
  return (
    <g transform={`translate(1420,${G - 1060}) scale(${p * lat})`}>
      <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} opacity={0.3} transform="translate(14,16)" />
      <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} />
      <path d="M-380,-70 L-300,-70 L-300,80 L-340,44 L-380,80 Z" fill="#ffd43b" />
      <text x={60} y={38} textAnchor="middle" fontFamily="Rotulo" fontSize={120} fill="#ffd43b">GUÁRDALO</text>
    </g>
  );
};

const Mesa: React.FC<{ x: number; w: number }> = ({ x, w }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={-w / 2} y={-210} width={w} height={36} rx={8} fill="#b07d52" stroke={TINTA} strokeWidth={6} />
    <rect x={-w / 2 + 24} y={-174} width={28} height={174} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
    <rect x={w / 2 - 52} y={-174} width={28} height={174} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[5.0, 1200], [6.0, 240], [18.6, 240], [19.6, CA - 360], [23.6, CA - 360], [24.6, ME - 420], [29.8, ME - 420], [30.8, LX - 470]]);
  const anda = (t > 5.0 && t < 6.0) || (t > 18.6 && t < 19.6) || (t > 23.6 && t < 24.6) || (t > 29.8 && t < 30.8);
  const habla = (t > 0.6 && t < 4.4) || (t > 31.4 && t < 34.8) || (t > 36.0 && t < 39.6);
  const examenes = [pop(t, 10.2), pop(t, 10.7), pop(t, 11.2), pop(t, 11.7)];
  return (
    <g>
      {/* habitación: pared, ventana, estantería, lámpara */}
      <rect x={-600} y={-400} width={4200} height={G + 400} fill="#f6e7cf" />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-600 + i * 200} y={-400} width={100} height={G + 400} fill="#f1dfc3" />)}
      <rect x={-600} y={G - 40} width={4200} height={40} fill="#e9d2ae" stroke={TINTA} strokeWidth={4} />
      <g transform={`translate(1000,${G - 900})`}>
        <rect x={-170} y={-200} width={340} height={360} rx={12} fill="#a5d8ff" stroke={TINTA} strokeWidth={7} />
        <circle cx={70} cy={-90} r={46} fill="#ffe066" />
        <path d="M-170,120 Q-60,40 40,110 Q110,60 170,100 L170,160 L-170,160 Z" fill="#8ce99a" />
        <line x1={0} y1={-200} x2={0} y2={160} stroke={TINTA} strokeWidth={7} />
        <line x1={-170} y1={-20} x2={170} y2={-20} stroke={TINTA} strokeWidth={7} />
      </g>
      <g transform={`translate(-140,${G - 820})`}>
        {[0, 200].map((y) => (
          <g key={y}>
            <rect x={-200} y={y + 120} width={400} height={20} fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-190 + i * 46} y={y + 120 - (70 + (i % 3) * 18)} width={36} height={70 + (i % 3) * 18} rx={4} fill={["#5b3cc4", "#e8590c", "#1c7ed6", "#2f9e44"][i % 4]} stroke={TINTA} strokeWidth={3} />)}
          </g>
        ))}
      </g>
      <g transform={`translate(${ME + 360},${G - 210})`}>
        <path d="M0,0 L-60,-230 L40,-330" fill="none" stroke="#495057" strokeWidth={14} strokeLinecap="round" />
        <path d="M10,-370 L110,-290 L50,-260 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
        <ellipse cx={0} cy={0} rx={60} ry={14} fill="#495057" />
      </g>
      <Calendario />
      <Corcho />
      {/* suelo */}
      <rect x={-600} y={G} width={4200} height={1300} fill="#c99a6b" />
      {Array.from({ length: 22 }, (_, i) => <line key={i} x1={-600 + i * 200} y1={G} x2={-600 + i * 200 - 120} y2={G + 1300} stroke="#b4855a" strokeWidth={5} />)}
      {/* mesas */}
      <Mesa x={EX} w={620} />
      <Mesa x={CA + 60} w={520} />
      <Mesa x={ME} w={700} />
      <Mesa x={LX} w={680} />
      {/* montón de exámenes */}
      <Examen x={EX - 170} y={G - 380} r={-10} anio="2022" p={examenes[0]} />
      <Examen x={EX - 30} y={G - 384} r={-3} anio="2023" p={examenes[1]} />
      <Examen x={EX + 110} y={G - 380} r={5} anio="2024" p={examenes[2]} />
      <Examen x={EX + 240} y={G - 376} r={11} anio="2025" p={examenes[3]} />
      <Cronometro />
      <Correccion />
      <PortatilLamina x={LX} y={G - 216} escala={0.72} desde={30.4} pestana="Ejercicios PAU">
        <text x={30} y={50} fontFamily="Sans800" fontSize={20} fill="#2b2233">PAU · Tangencias</text>
        <circle cx={120} cy={190} r={60} fill="none" stroke="#1c7ed6" strokeWidth={3} />
        <circle cx={210} cy={230} r={34} fill="none" stroke="#1c7ed6" strokeWidth={3} />
        <circle cx={168} cy={150} r={28} fill="none" stroke="#e8384f" strokeWidth={3} />
        <line x1={40} y1={300} x2={270} y2={300} stroke="#2b2233" strokeWidth={2} />
      </PortatilLamina>
      <Apuntes />
      <Personaje x={xN} y={G + 60} tipo="nina" mira={t > 29.8 && t < 31 ? 1 : t > 5 && t < 6 ? -1 : 1} andando={anda}
        brazo={t > 35.6 ? "arriba" : t > 10 && t < 17.8 ? "señalar" : t > 20 && t < 23 ? "señalar" : t > 25 && t < 29 ? "señalar" : t > 31.4 && t < 34.8 ? "señalar" : "abajo"}
        boca={habla ? "hablando" : t > 6.8 && t < 7.8 ? "o" : "sonrisa"} escala={1.05} />
      {/* primer plano: alfombra, mochila, papeles por el suelo */}
      <rect x={-600} y={G + 320} width={4200} height={1000} fill="#5b3cc4" />
      {Array.from({ length: 42 }, (_, i) => <rect key={i} x={-600 + i * 100} y={G + 320} width={50} height={22} fill="#7048e8" />)}
      {[[-200, "#e8590c"], [1700, "#1c7ed6"], [3100, "#2f9e44"]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x},${G + 380})`}>
          <rect x={-110} y={-140} width={220} height={190} rx={40} fill={c as string} stroke={TINTA} strokeWidth={6} />
          <rect x={-70} y={-60} width={140} height={80} rx={18} fill="rgba(0,0,0,0.15)" stroke={TINTA} strokeWidth={4} />
          <path d="M-60,-140 Q0,-210 60,-140" fill="none" stroke={TINTA} strokeWidth={10} />
        </g>
      ))}
      {[[500, -8], [1050, 6], [2350, -4], [2900, 9]].map(([x, r], i) => (
        <g key={`h${i}`} transform={`translate(${x},${G + 300}) rotate(${r})`}>
          <rect x={-80} y={-50} width={160} height={110} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
          <path d="M-50,30 L0,-30 L50,30 Z" fill="none" stroke="#1c7ed6" strokeWidth={4} />
        </g>
      ))}
      <Titulo />
      <Rotulos />
      <Guardalo />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Paso n={1} x={EX - 215} y={G + 440} desde={9.4} texto="exámenes" />
    <Paso n={2} x={CA - 215} y={G + 440} desde={18.6} texto="calendario" />
    <Paso n={3} x={ME - 215} y={G + 440} desde={23.6} texto="tus fallos" />
    <Etiqueta x={EX} y={G + 200} texto="EXÁMENES DE OTROS AÑOS" sub="de tu comunidad" desde={10.4} hasta={14.0} tam={52} />
    <Etiqueta x={EX} y={G + 200} texto="★ TU PRIORIDAD" sub="lo que más se repite" desde={16.6} hasta={18.3} color="#ffd43b" tam={56} />
    <Etiqueta x={CA} y={G + 200} texto="1 BLOQUE CADA DÍA" desde={20.2} hasta={23.2} color="#a5d8ff" tam={56} />
    <Etiqueta x={CA + 220} y={G - 450} texto="ejercicio completo" sub="cronometrado" desde={22.0} hasta={23.2} hacia={[CA + 220, G - 340]} color="#ffc9c9" tam={42} />
    <Etiqueta x={ME - 160} y={G + 200} texto="corrige con la solución" desde={24.4} hasta={29.4} color="#8ce99a" tam={50} />
    <Etiqueta x={ME + 200} y={G - 900} texto="repásala antes del examen" desde={28.8} hasta={29.4} color="#ffd43b" tam={40} />
    <Etiqueta x={LX} y={G + 200} texto="ejercicios tipo PAU" sub="+ mesa de dibujo online · gratis" desde={31.6} hasta={35.0} color="#8ce99a" tam={52} />
    <Etiqueta x={1420} y={G + 210} texto="1 exámenes · 2 calendario · 3 fallos" desde={36.4} hasta={40.0} color="white" tam={52} />
  </g>
);

export const pau_dt_3_pasos: DefVideo = {
  id: "pau_dt_3_pasos",
  D: [0, 4.8, 9.2, 14.2, 18.4, 23.4, 29.6, 35.2, 40.0],
  destacar: ["PAU", "guarda", "releer", "dibujando", "uno", "exámenes", "prioridad", "dos", "calendario", "cronometrado", "tres", "fallos", "danidemiguel.com", "Guárdalo", "sígueme"],
  fondo: () => "#f6e7cf",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [2.2, "tic", 0.5],
    [4.8, "whoosh"], [6.8, "golpe"], [8.0, "ding"],
    [9.2, "whoosh"], [9.4, "ding"], [10.2, "pop", 0.6], [10.7, "pop", 0.6], [11.2, "pop", 0.6], [11.7, "pop", 0.6], [10.4, "pop"],
    [13.0, "pop"], [14.4, "tic"], [14.9, "tic"], [15.4, "tic"], [16.4, "ding"], [16.6, "pop"],
    [18.4, "whoosh"], [18.6, "ding"], [19.4, "pop", 0.5], [20.2, "pop"], [21.6, "tic"], [22.0, "pop"],
    [23.4, "whoosh"], [23.6, "ding"], [24.4, "pop"], [24.6, "tic"], [25.2, "tic"], [25.8, "tic"], [26.6, "pop"], [27.0, "pop", 0.5], [27.5, "pop", 0.5], [28.0, "pop", 0.5], [28.8, "ding", 0.6],
    [29.6, "whoosh"], [30.4, "pop"], [31.6, "pop"],
    [35.2, "whoosh"], [35.6, "golpe"], [36.4, "pop"],
  ],
  pasos: [[5.0, 6.0], [18.6, 19.6], [23.6, 24.6], [29.8, 30.8]],
};
