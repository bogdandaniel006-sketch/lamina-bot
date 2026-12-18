import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, PortatilDiedrico, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2 (diédrico): las posiciones de la recta. Escenario: rueda de reconocimiento de comisaría (pared con
// las rayas de altura, rectas «sospechosas» con cara, fichas policiales, cinta «NO CRUZAR»). La estudiante es la
// detective con lupa.
// Frases (diseño): 0 gancho («¿qué coño de recta…?») · 4.0 error típico (r' paralela a la LT ≠ horizontal: frontal)
// 9.6 PASO 1 r'' paralela → horizontal; r' paralela → frontal · 14.4 PASO 2 r'' punto → de punta; r' punto → vertical
// 19.8 PASO 3 las dos perpendiculares a la LT → de perfil (necesitas dos puntos) · 25.2 truco: en horizontal y
// frontal la otra proyección está en verdadera magnitud («¡mide ahí, joder!») · 31.0 modo diédrico (nombres)
// 36.4 guárdalo + comenta · 41.4 cierre
// Convenio de las fichas: LT en y = 0; alzado (r'', azul) arriba; planta (r', rosa) abajo.
const G = 1400;
const LY = G - 650; // centro de las fichas (la LT)
const INI = 0;
const Z1 = 1100; // error
const Z2 = 2100; // paso 1
const Z3 = 3100; // paso 2
const Z4 = 4100; // paso 3
const Z5 = 5100; // truco
const Z6 = 6100; // web
const FIN = 7600;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d";
const AZUL = "#1673c9";
const VERDE = "#2f9e44";
const ROJO = "#e03131";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [3.6, INI], [4.4, Z1 - 60], [9.6, Z1 - 60], [10.3, Z2 - 60], [14.4, Z2 - 60], [15.1, Z3 - 60], [19.8, Z3 - 60], [20.5, Z4 - 60], [25.2, Z4 - 60], [25.9, Z5 - 60], [31.0, Z5 - 60], [31.7, Z6 - 20], [36.4, Z6 - 20], [37.3, FIN]]);
  const s = tramos(t, [[0, 0.56], [3.6, 0.58], [4.4, 0.95], [9.6, 0.98], [10.3, 0.95], [14.4, 0.98], [15.1, 0.95], [19.8, 0.98], [20.5, 0.95], [25.2, 0.98], [25.9, 0.95], [31.0, 0.98], [31.7, 0.95], [36.4, 1.0], [37.3, 0.56], [41.4, 0.58]]);
  const golpe = (t > 1.0 && t < 1.4 ? Math.sin((t - 1.0) * 60) * 12 : 0) + (t > 8.4 && t < 8.8 ? Math.sin((t - 8.4) * 60) * 9 : 0) + (t > 29.6 && t < 30.0 ? Math.sin((t - 29.6) * 60) * 9 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

/** Segmento que crece de a a b según p (0→1). */
const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;

/** Rotulador fluorescente bajo una línea. */
const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={30} strokeLinecap="round" opacity={0.6} />;

/** Proyección: alzado (azul) o planta (rosa), gruesa. */
const Pr: React.FC<{ a: P2; b: P2; p: number; planta?: boolean }> = ({ a, b, p, planta }) => <Seg a={a} b={b} p={p} color={planta ? ROSA : AZUL} w={8} />;

/** Proyección que es un punto (recta de punta o vertical). */
const PtoGordo: React.FC<{ p: P2; k: number; planta?: boolean }> = ({ p, k, planta }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={30} fill="none" stroke={planta ? ROSA : AZUL} strokeWidth={5} strokeDasharray="8 7" />
      <circle r={15} fill={planta ? ROSA : AZUL} stroke={T} strokeWidth={4} />
    </g>
  );

/** Punto pequeño con letra. */
const Pto: React.FC<{ p: P2; k: number; txt: string; dx?: number; dy?: number; color?: string }> = ({ p, k, txt, dx = 18, dy = 14, color = ROSA }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={10} fill={color} stroke={T} strokeWidth={4} />
      <text x={dx} y={dy} fontFamily="Comic" fontSize={42} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke">{txt}</text>
    </g>
  );

/** Nombre de una proyección (r'', r'). */
const Nom: React.FC<{ x: number; y: number; txt: string; k: number; planta?: boolean }> = ({ x, y, txt, k, planta }) =>
  k <= 0 ? null : (
    <text x={x} y={y} textAnchor="middle" fontFamily="Comic" fontSize={50} fill={planta ? ROSA : AZUL} stroke={PAPEL} strokeWidth={10} paintOrder="stroke" opacity={Math.min(1, k)}>{txt}</text>
  );

/** Sello de comisaría que cae de golpe sobre la ficha. */
const Sello: React.FC<{ x: number; y: number; txt: string; color: string; k: number; giro?: number; tam?: number; tachado?: number }> = ({ x, y, txt, color, k, giro = -8, tam = 50, tachado = 0 }) => {
  if (k <= 0) return null;
  const w = txt.length * tam * 0.52 + 44;
  const h = tam * 1.35;
  const kk = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) rotate(${giro}) scale(${1 + (1 - kk) * 1.4})`} opacity={Math.min(1, kk * 2)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="rgba(255,255,255,0.35)" stroke={color} strokeWidth={7} />
      <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} fill="none" stroke={color} strokeWidth={2.5} />
      <text y={tam * 0.36} textAnchor="middle" fontFamily="Comic" fontSize={tam} letterSpacing={2} fill={color}>{txt}</text>
      {tachado > 0 && <path d={`M${-w / 2 - 10},${-h / 2 - 6} L${-w / 2 - 10 + (w + 20) * tachado},${-h / 2 - 6 + (h + 12) * tachado}`} stroke={ROJO} strokeWidth={12} strokeLinecap="round" />}
      {tachado > 0 && <path d={`M${w / 2 + 10},${-h / 2 - 6} L${w / 2 + 10 - (w + 20) * tachado},${-h / 2 - 6 + (h + 12) * tachado}`} stroke={ROJO} strokeWidth={12} strokeLinecap="round" />}
    </g>
  );
};

/** Ficha policial: papel crema con cuadrícula, cinta, nº de expediente y la línea de tierra en y = 0. */
const Ficha: React.FC<{ cx: number; titulo: string; num: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, num, giro = -1.5, children }) => (
  <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
    <rect x={-380} y={-370} width={760} height={740} fill={T} transform="translate(16,18)" />
    <rect x={-380} y={-370} width={760} height={740} fill={PAPEL} stroke={T} strokeWidth={6} />
    {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-368} x2={-380 + (i + 1) * 40} y2={368} stroke="#ecdfc0" strokeWidth={2} />)}
    {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-370 + (i + 1) * 40} x2={378} y2={-370 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
    <rect x={-420} y={-392} width={150} height={44} fill={V2.naranja} opacity={0.85} transform="rotate(-12 -345 -370)" />
    <rect x={270} y={-392} width={150} height={44} fill={V2.cian} opacity={0.85} transform="rotate(10 345 -370)" />
    <text x={-350} y={345} fontFamily="Comic" fontSize={38} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
    <text x={350} y={345} textAnchor="end" fontFamily="Bloque" fontSize={24} fill={LAPIZ}>EXP. Nº {num}</text>
    {/* línea de tierra */}
    <line x1={-345} y1={0} x2={345} y2={0} stroke={T} strokeWidth={5} />
    <path d="M-345,13 h44 M301,13 h44" stroke={T} strokeWidth={5} />
    {children}
  </g>
);

/** Recta «sospechosa» con cara (pared de la rueda de reconocimiento). */
const Sospechosa: React.FC<{ x: number; y: number; ang: number; color: string; num: string; largo?: number; cara?: "chula" | "susto"; desde?: number }> = ({ x, y, ang, color, num, largo = 520, cara = "chula", desde = 0 }) => {
  const t = useT();
  const k = pop(t, desde, 9);
  if (k <= 0) return null;
  const resp = Math.sin(t * 2.5 + x) * 2;
  return (
    <g>
      <g transform={`translate(${x},${y}) rotate(${ang + resp}) scale(${k})`}>
        <line x1={-largo / 2} y1={0} x2={largo / 2} y2={0} stroke={T} strokeWidth={40} strokeLinecap="round" />
        <line x1={-largo / 2} y1={0} x2={largo / 2} y2={0} stroke={color} strokeWidth={26} strokeLinecap="round" />
        <g transform={`rotate(${-ang - resp})`}>
          <circle cx={-26} cy={-4} r={22} fill="white" stroke={T} strokeWidth={5} />
          <circle cx={26} cy={-4} r={22} fill="white" stroke={T} strokeWidth={5} />
          <circle cx={cara === "susto" ? -26 : -20} cy={cara === "susto" ? -4 : 0} r={cara === "susto" ? 6 : 9} fill={T} />
          <circle cx={cara === "susto" ? 26 : 32} cy={cara === "susto" ? -4 : 0} r={cara === "susto" ? 6 : 9} fill={T} />
          {cara === "chula"
            ? <path d="M-48,-34 L-8,-24 M8,-24 L48,-34" stroke={T} strokeWidth={7} strokeLinecap="round" />
            : <path d="M-46,-38 q20,-12 40,0 M6,-38 q20,-12 40,0" fill="none" stroke={T} strokeWidth={6} strokeLinecap="round" />}
          {cara === "chula" ? <path d="M-14,34 q16,10 30,-4" fill="none" stroke={T} strokeWidth={6} strokeLinecap="round" /> : <ellipse cx={0} cy={38} rx={10} ry={13} fill="#7a2a2a" stroke={T} strokeWidth={4} />}
        </g>
      </g>
      <g transform={`translate(${x},${G - 210}) scale(${k}) rotate(${(x % 7) - 3})`}>
        <rect x={-80} y={-50} width={160} height={100} fill={T} transform="translate(10,10)" />
        <rect x={-80} y={-50} width={160} height={100} fill="white" stroke={T} strokeWidth={6} />
        <text y={34} textAnchor="middle" fontFamily="Comic" fontSize={92} fill={T}>{num}</text>
      </g>
    </g>
  );
};

/** Zona 1: el error — la frontal (r' paralela a la LT) fichada como horizontal. */
const ZonaError: React.FC = () => {
  const t = useT();
  const a2: P2 = [-250, -60], b2: P2 = [230, -250], a1: P2 = [-250, 150], b1: P2 = [230, 150];
  const ref = crece(t, 5.2, 5.6);
  return (
    <Ficha cx={Z1} titulo="ASÍ NO" num="01" giro={2}>
      <Seg a={a2} b={a1} p={ref} dash="10 9" w={3} />
      <Seg a={b2} b={b1} p={ref} dash="10 9" w={3} />
      <Fluor a={a1} b={b1} p={crece(t, 5.6, 6.3)} color={V2.cian} />
      <Pr a={a2} b={b2} p={crece(t, 4.4, 5.0)} />
      <Pr a={a1} b={b1} p={crece(t, 4.8, 5.4)} planta />
      <Nom x={-40} y={-185} txt="r''" k={pop(t, 5.0)} />
      <Nom x={0} y={215} txt="r'" k={pop(t, 5.4)} planta />
      <Sello x={-20} y={-300} txt="¿HORIZONTAL?" color={ROJO} k={pop(t, 7.4, 9)} tam={46} giro={-6} tachado={crece(t, 8.4, 8.8)} />
      <Sello x={150} y={285} txt="¡FRONTAL!" color={VERDE} k={pop(t, 8.6, 9)} tam={52} giro={-10} />
    </Ficha>
  );
};

/** Zona 2: paso 1 — horizontal (r'' paralela a la LT) y frontal (r' paralela a la LT). */
const Zona1: React.FC = () => {
  const t = useT();
  const hA2: P2 = [-320, -150], hB2: P2 = [-50, -150], hA1: P2 = [-320, 60], hB1: P2 = [-50, 250];
  const fA2: P2 = [50, -60], fB2: P2 = [320, -260], fA1: P2 = [50, 150], fB1: P2 = [320, 150];
  const izq = crece(t, 10.2, 10.8), der = crece(t, 12.0, 12.6);
  return (
    <Ficha cx={Z2} titulo="PASO 1" num="02">
      <line x1={0} y1={-350} x2={0} y2={300} stroke={LAPIZ} strokeWidth={3} strokeDasharray="4 12" />
      {/* horizontal */}
      <Seg a={hA2} b={hA1} p={izq} dash="10 9" w={3} />
      <Seg a={hB2} b={hB1} p={izq} dash="10 9" w={3} />
      <Fluor a={hA2} b={hB2} p={crece(t, 10.8, 11.3)} />
      <Pr a={hA2} b={hB2} p={izq} />
      <Pr a={hA1} b={hB1} p={izq} planta />
      <Nom x={-185} y={-172} txt="r''" k={pop(t, 10.8)} />
      <Nom x={-235} y={200} txt="r'" k={pop(t, 10.8)} planta />
      <Sello x={-185} y={-295} txt="HORIZONTAL" color={VERDE} k={pop(t, 11.7, 9)} tam={40} giro={-7} />
      {/* frontal */}
      <Seg a={fA2} b={fA1} p={der} dash="10 9" w={3} />
      <Seg a={fB2} b={fB1} p={der} dash="10 9" w={3} />
      <Fluor a={fA1} b={fB1} p={crece(t, 12.6, 13.0)} color={V2.cian} />
      <Pr a={fA2} b={fB2} p={der} />
      <Pr a={fA1} b={fB1} p={der} planta />
      <Nom x={150} y={-196} txt="r''" k={pop(t, 12.6)} />
      <Nom x={185} y={212} txt="r'" k={pop(t, 12.6)} planta />
      <Sello x={185} y={-310} txt="FRONTAL" color={VERDE} k={pop(t, 13.4, 9)} tam={40} giro={6} />
    </Ficha>
  );
};

/** Zona 3: paso 2 — de punta (r'' es un punto) y vertical (r' es un punto). */
const Zona2: React.FC = () => {
  const t = useT();
  const xa = -185, xb = 185;
  return (
    <Ficha cx={Z3} titulo="PASO 2" num="03" giro={1}>
      <line x1={0} y1={-350} x2={0} y2={300} stroke={LAPIZ} strokeWidth={3} strokeDasharray="4 12" />
      {/* de punta: r' perpendicular a la LT, r'' un punto */}
      <Seg a={[xa, -150]} b={[xa, 0]} p={crece(t, 15.8, 16.1)} dash="10 9" w={3} />
      <Pr a={[xa, 0]} b={[xa, 260]} p={crece(t, 15.0, 15.6)} planta />
      <PtoGordo p={[xa, -150]} k={pop(t, 15.9, 8)} />
      <Nom x={xa + 72} y={-160} txt="r''" k={pop(t, 16.1)} />
      <Nom x={xa + 52} y={170} txt="r'" k={pop(t, 15.6)} planta />
      <Sello x={xa} y={-300} txt="DE PUNTA" color={VERDE} k={pop(t, 17.1, 9)} tam={42} giro={-7} />
      {/* vertical: r'' perpendicular a la LT, r' un punto */}
      <Pr a={[xb, 0]} b={[xb, -230]} p={crece(t, 17.6, 18.1)} />
      <Seg a={[xb, 0]} b={[xb, 150]} p={crece(t, 18.2, 18.4)} dash="10 9" w={3} />
      <PtoGordo p={[xb, 150]} k={pop(t, 18.3, 8)} planta />
      <Nom x={xb + 56} y={-120} txt="r''" k={pop(t, 18.1)} />
      <Nom x={xb + 62} y={170} txt="r'" k={pop(t, 18.5)} planta />
      <Sello x={xb} y={-310} txt="VERTICAL" color={VERDE} k={pop(t, 19.0, 9)} tam={42} giro={6} />
    </Ficha>
  );
};

/** Zona 4: paso 3 — de perfil: las dos proyecciones perpendiculares a la LT; hacen falta dos puntos. */
const Zona3: React.FC = () => {
  const t = useT();
  const duda = pop(t, 21.0, 8);
  const sinDuda = interpolate(t, [23.2, 23.5], [1, 0], clamp);
  return (
    <Ficha cx={Z4} titulo="PASO 3" num="04" giro={-1}>
      <Pr a={[0, 0]} b={[0, -280]} p={crece(t, 20.3, 20.9)} />
      <Pr a={[0, 0]} b={[0, 280]} p={crece(t, 20.5, 21.1)} planta />
      {t > 21.1 && <path d="M0,-30 h30 v30 M0,30 h-30 v-30" fill="none" stroke={T} strokeWidth={4} />}
      <Nom x={-60} y={-200} txt="r''" k={pop(t, 21.0)} />
      <Nom x={-60} y={230} txt="r'" k={pop(t, 21.0)} planta />
      {duda > 0 && sinDuda > 0 && (
        <text x={180} y={-60} textAnchor="middle" fontFamily="Comic" fontSize={200} fill={V2.rosa} stroke={T} strokeWidth={8} paintOrder="stroke"
          transform={`rotate(${8 + Math.sin(t * 8) * 6} 180 -120) scale(${duda})`} opacity={sinDuda}>¿?</text>
      )}
      <Sello x={-200} y={-300} txt="DE PERFIL" color={VERDE} k={pop(t, 22.6, 9)} tam={44} giro={-7} />
      <Pto p={[0, -240]} k={pop(t, 23.4)} txt="A''" color={AZUL} />
      <Pto p={[0, -90]} k={pop(t, 23.8)} txt="B''" color={AZUL} />
      <Pto p={[0, 80]} k={pop(t, 24.2)} txt="A'" />
      <Pto p={[0, 220]} k={pop(t, 24.5)} txt="B'" />
    </Ficha>
  );
};

/** Regla que se pone sobre r' para medir la verdadera magnitud. */
const Regla: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(-20,196) rotate(22) scale(${k})`}>
      <rect x={-300} y={-24} width={600} height={48} fill={T} transform="translate(8,8)" />
      <rect x={-300} y={-24} width={600} height={48} fill="#ffe066" stroke={T} strokeWidth={5} />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-285 + i * 20} y1={24} x2={-285 + i * 20} y2={i % 5 ? 12 : 0} stroke={T} strokeWidth={3} />)}
    </g>
  );
};

/** Zona 5: truco — en la horizontal, r' está en verdadera magnitud (y en la frontal, r''). */
const Zona4: React.FC = () => {
  const t = useT();
  const A2: P2 = [-260, -150], B2: P2 = [260, -150], A1: P2 = [-260, 40], B1: P2 = [260, 250];
  const d = crece(t, 25.8, 26.3);
  return (
    <Ficha cx={Z5} titulo="TRUCO" num="05" giro={-2}>
      <Seg a={A2} b={A1} p={d} dash="10 9" w={3} />
      <Seg a={B2} b={B1} p={d} dash="10 9" w={3} />
      <Fluor a={A2} b={B2} p={crece(t, 26.4, 27.0)} color={V2.cian} />
      <Fluor a={A1} b={B1} p={crece(t, 28.2, 28.9)} />
      <Pr a={A2} b={B2} p={d} />
      <Pr a={A1} b={B1} p={d} planta />
      <Pto p={A2} k={pop(t, 26.2)} txt="A''" color={AZUL} dx={-30} dy={-22} />
      <Pto p={B2} k={pop(t, 26.2)} txt="B''" color={AZUL} dx={-30} dy={-22} />
      <Pto p={A1} k={pop(t, 26.3)} txt="A'" dx={-56} dy={-18} />
      <Pto p={B1} k={pop(t, 26.3)} txt="B'" dx={22} dy={-20} />
      <Regla k={pop(t, 29.4, 9)} />
      <Sello x={-170} y={262} txt="V. M." color={VERDE} k={pop(t, 28.8, 9)} tam={56} giro={-9} />
    </Ficha>
  );
};

/** Lupa de detective en la mano. */
const Lupa: React.FC<{ x: number; y: number; esc: number; mira: 1 | -1 }> = ({ x, y, esc, mira }) => (
  <g transform={`translate(${x},${y}) scale(${mira * esc},${esc}) rotate(-30)`}>
    <rect x={-8} y={6} width={16} height={60} rx={6} fill="#7a4a2a" stroke={T} strokeWidth={4} />
    <circle cx={0} cy={-30} r={38} fill="rgba(57,213,255,0.35)" stroke={T} strokeWidth={8} />
    <path d="M-16,-44 q10,-10 22,-6" fill="none" stroke="white" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Título-promesa v2 desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 9);
  const sal = interpolate(t, [3.6, 4.0], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1210}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-760} y={-170} width={1520} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-760} y={-170} width={1520} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Comic" fontSize={200} letterSpacing={6} fill={T}>DIÉDRICO</text>
      <g transform="translate(60,150) rotate(3)">
        <rect x={-600} y={-70} width={1200} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-600} y={-70} width={1200} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={30} textAnchor="middle" fontFamily="Bloque" fontSize={58} fill={T}>¿QUÉ RECTA ES? · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Final v2: «GUÁRDALO» + tarjeta de comentario. */
const Final: React.FC = () => {
  const t = useT();
  const d = 36.8;
  const p = usePop(d, 8);
  const c = usePop(d + 1.3, 9);
  if (t < d) return null;
  const lat = 1 + 0.05 * Math.sin((t - d) * 6);
  return (
    <g>
      <g transform={`translate(${FIN},${G - 1120}) scale(${p * lat}) rotate(-5)`}>
        <rect x={-450} y={-110} width={900} height={220} fill={T} transform="translate(18,20)" />
        <rect x={-450} y={-110} width={900} height={220} fill={V2.lima} stroke={T} strokeWidth={10} />
        <path d="M-380,-70 L-300,-70 L-300,74 L-340,40 L-380,74 Z" fill={V2.rosa} stroke={T} strokeWidth={6} />
        <text x={60} y={58} textAnchor="middle" fontFamily="Comic" fontSize={170} letterSpacing={4} fill={T}>GUÁRDALO</text>
      </g>
      {c > 0 && (
        <g transform={`translate(${FIN},${G - 650}) scale(${c}) rotate(2)`}>
          <rect x={-580} y={-200} width={1160} height={400} rx={36} fill={T} transform="translate(18,20)" />
          <rect x={-580} y={-200} width={1160} height={400} rx={36} fill="white" stroke={T} strokeWidth={10} />
          <circle cx={-480} cy={-110} r={52} fill={V2.rosa} stroke={T} strokeWidth={6} />
          <text x={-480} y={-90} textAnchor="middle" fontFamily="Comic" fontSize={64} fill="white" stroke={T} strokeWidth={6} paintOrder="stroke">?</text>
          <text x={-400} y={-120} fontFamily="Bloque" fontSize={40} fill={LAPIZ}>@tú · ahora</text>
          <text x={-400} y={-60} fontFamily="Comic" fontSize={74} letterSpacing={2} fill={T}>¿QUÉ PASO TE CUESTA MÁS?</text>
          {["1", "2", "3"].map((n, i) => {
            const q = pop(t, d + 2.0 + i * 0.3);
            return (
              <g key={n} transform={`translate(${-200 + i * 200},80) scale(${q}) rotate(${(i - 1) * 6})`}>
                <rect x={-70} y={-70} width={140} height={140} fill={T} transform="translate(10,10)" />
                <rect x={-70} y={-70} width={140} height={140} fill={[V2.lima, V2.cian, V2.naranja][i]} stroke={T} strokeWidth={7} />
                <text y={44} textAnchor="middle" fontFamily="Comic" fontSize={130} fill={T}>{n}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Insignia de paso v2. */
const Paso: React.FC<{ n: number; x: number; y: number; desde: number; texto: string; color: string }> = ({ n, x, y, desde, texto, color }) => {
  const t = useT();
  const p = usePop(desde, 8);
  if (t < desde) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * 25 - 3})`}>
      <rect x={60} y={-56} width={460} height={112} fill={T} transform="translate(12,12)" />
      <rect x={60} y={-56} width={460} height={112} fill="white" stroke={T} strokeWidth={7} />
      <text x={300} y={22} textAnchor="middle" fontFamily="Bloque" fontSize={46} fill={T}>{texto}</text>
      <rect x={-80} y={-90} width={180} height={180} fill={T} transform="translate(14,14) rotate(-6)" />
      <rect x={-80} y={-90} width={180} height={180} fill={color} stroke={T} strokeWidth={8} transform="rotate(-6)" />
      <text x={10} y={58} textAnchor="middle" fontFamily="Comic" fontSize={190} fill={T} transform="rotate(-6)">{n}</text>
    </g>
  );
};

/** Vaso de café de comisaría (primer plano). */
const Cafe: React.FC<{ x: number; r: number }> = ({ x, r }) => (
  <g transform={`translate(${x},${G + 470}) rotate(${r})`}>
    <path d="M-50,-90 L50,-90 L40,40 L-40,40 Z" fill="white" stroke={T} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-48} y={-50} width={96} height={40} fill={V2.violeta} stroke={T} strokeWidth={5} />
    <rect x={-58} y={-110} width={116} height={24} rx={8} fill={T} />
    <path d="M-10,-130 q10,-20 0,-40 M14,-130 q10,-20 0,-40" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Carpeta «EXPEDIENTE» (primer plano). */
const Carpeta: React.FC<{ x: number; r: number; c: string }> = ({ x, r, c }) => (
  <g transform={`translate(${x},${G + 470}) rotate(${r})`}>
    <path d="M-170,-70 L-60,-70 L-40,-90 L170,-90 L170,70 L-170,70 Z" fill={c} stroke={T} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-110} y={-30} width={220} height={50} fill="white" stroke={T} strokeWidth={4} />
    <text y={4} textAnchor="middle" fontFamily="Bloque" fontSize={26} fill={T}>EXPEDIENTE</text>
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const X = (z: number) => z - 470;
  const xN = tramos(t, [[0, INI - 560], [3.6, INI - 560], [4.6, X(Z1)], [9.6, X(Z1)], [10.6, X(Z2)], [14.4, X(Z2)], [15.4, X(Z3)], [19.8, X(Z3)], [20.8, X(Z4)], [25.2, X(Z4)], [26.2, X(Z5)], [31.0, X(Z5)], [32.0, X(Z6) + 20], [36.4, X(Z6) + 20], [37.6, FIN - 640]]);
  const esc = tramos(t, [[0, 1.7], [3.6, 1.7], [4.4, 1.1], [36.4, 1.1], [37.4, 1.6]]);
  const anda = [[3.6, 4.6], [9.6, 10.6], [14.4, 15.4], [19.8, 20.8], [25.2, 26.2], [31.0, 32.0], [36.4, 37.6]].some(([a, b]) => t > a && t < b);
  const enfadado = (t > 0.3 && t < 3.6) || (t > 8.4 && t < 9.6) || (t > 29.6 && t < 31.0);
  const sorpresa = (t > 16.0 && t < 16.8) || (t > 21.0 && t < 22.6);
  const brazo: "arriba" | "señalar" | "abajo" = t > 36.8 || (t > 1.0 && t < 2.0) || (t > 13.4 && t < 14.3) ? "arriba"
    : (t > 4.6 && t < 8.3) || (t > 10.6 && t < 13.3) || (t > 15.4 && t < 19.7) || (t > 20.8 && t < 25.1) || (t > 26.2 && t < 29.5) || (t > 32.0 && t < 36.3) ? "señalar" : "abajo";
  const habla = (t > 0.3 && t < 3.6) || (t > 37.4 && t < 41.0);
  const flash = interpolate(t, [1.0, 1.06, 1.5], [0, 0.85, 0], clamp);
  return (
    <g>
      {/* pared de la rueda de reconocimiento: rayas de altura */}
      <rect x={-1200} y={-800} width={10400} height={G + 800} fill={V2.pizarra} />
      {Array.from({ length: 12 }, (_, i) => {
        const y = G - 160 - i * 110;
        return (
          <g key={i}>
            <line x1={-1200} y1={y} x2={9200} y2={y} stroke={i % 2 ? V2.lineaPizarra : "rgba(198,244,50,0.22)"} strokeWidth={i % 2 ? 4 : 6} />
            {Array.from({ length: 12 }, (_, j) => (
              <text key={j} x={-1100 + j * 900} y={y - 12} fontFamily="Bloque" fontSize={34} fill="rgba(198,244,50,0.3)">{140 + i * 10}</text>
            ))}
          </g>
        );
      })}
      {/* focos del techo */}
      {[INI, Z1, Z2, Z3, Z4, Z5, Z6, FIN].map((x, i) => (
        <g key={i}>
          <path d={`M${x - 90},${G - 1500} L${x + 90},${G - 1500} L${x + 420},${G - 100} L${x - 420},${G - 100} Z`} fill="rgba(255,246,224,0.05)" />
          <rect x={x - 90} y={G - 1540} width={180} height={50} fill="#3a3360" stroke={T} strokeWidth={5} />
        </g>
      ))}
      {/* sospechosas del gancho */}
      <Sospechosa x={INI - 260} y={G - 560} ang={-28} color={V2.cian} num="1" largo={440} desde={0.1} />
      <Sospechosa x={INI + 110} y={G - 560} ang={0} color={V2.lima} num="2" largo={480} desde={0.2} cara={t > 1.0 && t < 2.0 ? "susto" : "chula"} />
      <Sospechosa x={INI + 470} y={G - 560} ang={72} color={V2.naranja} num="3" largo={440} desde={0.3} />
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <Zona4 />
      {/* suelo con borde neón */}
      <rect x={-1200} y={G - 80} width={10400} height={1400} fill="#0f0d1e" />
      <rect x={-1200} y={G - 80} width={10400} height={10} fill={V2.rosa} />
      {Array.from({ length: 70 }, (_, i) => <line key={`s${i}`} x1={-1200 + i * 160} y1={G - 70} x2={-1200 + i * 160 - 160} y2={G + 1300} stroke="#1d1836" strokeWidth={6} />)}
      <PortatilDiedrico x={Z6 + 30} y={G - 305} escala={0.98} desde={31.0} foco="nombres" />
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={1} andando={anda} brazo={brazo}
        boca={enfadado || sorpresa ? "o" : habla ? "hablando" : "sonrisa"} cejas={enfadado ? "enfado" : sorpresa ? "sorpresa" : undefined} escala={esc} />
      {brazo === "señalar" && <Lupa x={xN + 140 * esc} y={G + 40 - 200 * esc} esc={esc} mira={1} />}
      {/* primer plano: cinta policial y mesa de comisaría */}
      <g transform={`translate(0,${G + 300}) rotate(-1.2)`}>
        <rect x={-1300} y={-40} width={10600} height={80} fill="#ffd21f" stroke={T} strokeWidth={6} />
        {Array.from({ length: 17 }, (_, i) => (
          <text key={i} x={-1250 + i * 660} y={16} fontFamily="Bloque" fontSize={40} fill={T}>NO CRUZAR · DIÉDRICO ·</text>
        ))}
      </g>
      <rect x={-1200} y={G + 360} width={10400} height={1000} fill="#3a2f6b" stroke={T} strokeWidth={8} />
      {Array.from({ length: 50 }, (_, i) => <line key={`m${i}`} x1={-1200 + i * 220} y1={G + 375} x2={-1200 + i * 220 + 160} y2={G + 1300} stroke="#45397d" strokeWidth={8} />)}
      <Cafe x={INI + 560} r={4} />
      <Carpeta x={Z1 + 330} r={-4} c={V2.naranja} />
      <Cafe x={Z2 + 400} r={-5} />
      <Carpeta x={Z3 + 340} r={5} c={V2.cian} />
      <Cafe x={Z4 + 420} r={3} />
      <Carpeta x={Z5 + 330} r={-3} c={V2.rosa} />
      <Carpeta x={Z6 + 360} r={4} c={V2.lima} />
      <Cafe x={FIN + 640} r={-4} />
      {flash > 0 && <rect x={-1200} y={-800} width={10400} height={4000} fill="white" opacity={flash} />}
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yS = G + 230;
  return (
    <g>
      {/* gancho */}
      <BocadilloComic x={INI - 330} y={G - 860} texto="¡¿Y TÚ QUÉ RECTA ERES?!" desde={0.4} hasta={2.0} cola={[INI - 520, G - 420]} grito tam={66} />
      <Onomatopeya x={INI + 560} y={G - 900} texto="¡FLASH!" desde={1.0} dura={1.0} color={V2.cian} />
      <BocadilloComic x={INI + 330} y={G - 860} texto="UNA RECTA. ¿Y?" desde={2.0} hasta={3.6} cola={[INI + 110, G - 600]} tam={60} color={V2.lima} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="r' PARALELA A LA LT" desde={5.4} hasta={7.3} color={V2.cian} tam={54} />
      <Pegatina x={Z1} y={yS} texto="¡ES LA FRONTAL!" sub="has fichado a la equivocada" desde={8.5} hasta={9.6} color={V2.rojo} tam={56} desdeLado={-1} />
      <Onomatopeya x={Z1 + 300} y={LY - 120} texto="¡ÑAAA!" desde={8.5} dura={1.0} color={V2.rojo} tam={70} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={G + 440} desde={10.0} texto="¿PARALELA?" color={V2.lima} />
      <Pegatina x={Z2} y={yS} texto="r'' PARALELA = HORIZONTAL" desde={11.0} hasta={12.3} color={V2.lima} tam={48} />
      <Pegatina x={Z2} y={yS} texto="r' PARALELA = FRONTAL" desde={12.5} hasta={14.3} color={V2.cian} tam={50} desdeLado={-1} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={G + 440} desde={14.8} texto="¿UN PUNTO?" color={V2.cian} />
      <Onomatopeya x={Z3 - 180} y={LY - 330} texto="¡PLOP!" desde={15.9} dura={1.0} color={V2.violeta} tam={70} />
      <Pegatina x={Z3} y={yS} texto="r'' UN PUNTO = DE PUNTA" desde={16.8} hasta={18.0} color={V2.violeta} tam={48} />
      <Pegatina x={Z3} y={yS} texto="r' UN PUNTO = VERTICAL" desde={18.2} hasta={19.7} color={V2.naranja} tam={48} desdeLado={-1} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={G + 440} desde={20.2} texto="¿DOS A 90°?" color={V2.naranja} />
      <Pegatina x={Z4} y={yS} texto="LAS DOS PERPENDICULARES" sub="a la línea de tierra" desde={20.8} hasta={22.4} color={V2.cian} tam={46} />
      <BocadilloComic x={Z4 + 200} y={LY + 120} texto="¿Y ESTA QUÉ HACE?" desde={21.2} hasta={22.6} cola={[Z4 + 30, LY + 30]} tam={50} />
      <Pegatina x={Z4} y={yS} texto="DE PERFIL" sub="necesitas dos puntos: A y B" desde={22.6} hasta={25.1} color={V2.lima} tam={60} desdeLado={-1} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="TRUCO" desde={25.8} hasta={27.4} color={V2.rosa} tam={80} />
      <Pegatina x={Z5} y={yS} texto="LA OTRA = VERDADERA MAGNITUD" sub="horizontal: r'  ·  frontal: r''" desde={27.6} hasta={30.9} color={V2.lima} tam={44} desdeLado={-1} />
      <Onomatopeya x={Z5 + 260} y={LY - 330} texto="¡CLAC!" desde={29.5} dura={1.2} color={V2.naranja} tam={78} />
      {/* web */}
      <Pegatina x={Z6} y={yS} texto="NOMBRES SOLOS" sub="r'' arriba y r' abajo de la LT" desde={33.0} hasta={36.3} color={V2.lima} tam={58} />
      {/* final */}
      <Pegatina x={FIN} y={G + 250} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={39.4} hasta={41.4} color={V2.cian} tam={50} />
    </g>
  );
};

export const posiciones_recta_humor: DefVideo = {
  id: "posiciones_recta_humor",
  estilo: "v2",
  D: [0, 4.0, 9.6, 14.4, 19.8, 25.2, 31.0, 36.4, 41.4],
  destacar: ["coño", "recta", "diédrico", "Error", "frontal", "uno", "paralela", "Horizontal", "dos", "punto", "punta", "Vertical", "tres", "perpendiculares", "perfil", "Truco", "verdadera", "magnitud", "joder", "danidemiguel", "nombres", "Gratis", "Guárdalo", "comenta"],
  fondo: () => V2.pizarra,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.2, "pop", 0.5], [0.3, "pop", 0.5], [0.4, "pop"], [1.0, "golpe"], [1.0, "ding"], [2.0, "pop"],
    [3.6, "whoosh"], [4.4, "whoosh", 0.5], [5.0, "tic"], [5.4, "pop", 0.5], [7.4, "golpe"], [8.4, "whoosh", 0.5], [8.5, "golpe"], [8.6, "pop"],
    [9.6, "whoosh"], [10.0, "golpe"], [10.2, "whoosh", 0.4], [11.0, "pop"], [11.7, "golpe", 0.7], [12.0, "whoosh", 0.4], [12.5, "pop"], [13.4, "golpe", 0.7], [13.5, "ding"],
    [14.4, "whoosh"], [14.8, "golpe"], [15.0, "whoosh", 0.4], [15.9, "pop"], [16.8, "pop"], [17.1, "golpe", 0.7], [17.6, "whoosh", 0.4], [18.2, "pop"], [18.3, "pop", 0.6], [19.0, "golpe", 0.7], [19.1, "ding"],
    [19.8, "whoosh"], [20.2, "golpe"], [20.3, "whoosh", 0.4], [20.8, "pop"], [21.2, "pop"], [22.6, "golpe", 0.7], [23.4, "tic"], [23.8, "tic"], [24.2, "tic"], [24.5, "tic"],
    [25.2, "whoosh"], [25.8, "pop"], [26.2, "tic"], [27.6, "pop"], [28.2, "whoosh", 0.4], [28.8, "golpe", 0.7], [29.4, "golpe"], [29.5, "pop"],
    [31.0, "whoosh"], [31.4, "pop", 0.6], [33.0, "pop"], [33.0, "ding", 0.6],
    [36.4, "whoosh"], [36.8, "golpe"], [38.1, "pop"], [38.8, "pop", 0.5], [39.1, "pop", 0.5], [39.4, "pop", 0.5],
  ],
  pasos: [[3.6, 4.6], [9.6, 10.6], [14.4, 15.4], [19.8, 20.8], [25.2, 26.2], [31.0, 32.0], [36.4, 37.6]],
};
