import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA DE DIÉDRICO CON HUMOR: intersección de dos planos dados por sus trazas.
// Frases (diseño): 0 gancho · 3.8 error típico (unir los dos cruces de trazas) · 8.6 PASO 1 cruce de trazas horizontales = h',
// h'' en la LT · 15.0 PASO 2 cruce de trazas verticales = v'', v' en la LT · 21.4 PASO 3 une h'-v' (r') y h''-v'' (r'')
// 27.6 recta lista, choque resuelto · 30.8 truco: trazas horizontales paralelas → r'' paralela a la LT · 36.0 guárdalo + comenta · 41.0 cierre
// Construcción (coordenadas locales de cada lámina, origen en la LT, arriba = cota, abajo = alejamiento):
// plano P (verde), vértice x = −280: traza vertical cota = 0.9·(x + 280); traza horizontal alejamiento = 0.5·(x + 280).
// plano Q (naranja), vértice x = 260: traza vertical cota = 0.7·(260 − x); traza horizontal alejamiento = 0.9·(260 − x).
// Cruce de trazas verticales: x = −43.75, cota 212.6 → V (v'' ahí, v' en la LT).
// Cruce de trazas horizontales: x = 67.14, alejamiento 173.6 → H (h' ahí, h'' en la LT).
// r' = h'–v', r'' = h''–v''. Truco (otra lámina): P con trazas cota = 1.0·(x + 250), alej = 0.5·(x + 250); Q con
// cota = 1.2·(150 − x) y alej = 0.5·(x − 150) (horizontales paralelas) → r horizontal: r'' por v'' paralela a la LT y
// r' por v' paralela a las trazas horizontales.
const G = 1400;
const LY = G - 640; // altura de la línea de tierra en las láminas
const K = 1.15; // escala de las láminas
const Z1 = 600; // error
const Z2 = 1500; // paso 1
const Z3 = 2400; // paso 2
const Z4 = 3300; // paso 3
const Z5 = 4200; // truco
const FIN = 2400;
const TINTA = "#2b2233";
const AZUL = "#1c7ed6";
const ROJO = "#e03131";
const VERDE = "#2f9e44";
const NARANJA = "#e8590c";
const MORADO = "#7048e8";
const AUX = "#868e96";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

// plano P
const PX = -280;
const P2v = (x: number): P2 => [x, -0.9 * (x - PX)];
const P1h = (x: number): P2 => [x, 0.5 * (x - PX)];
// plano Q
const QX = 260;
const Q2v = (x: number): P2 => [x, -0.7 * (QX - x)];
const Q1h = (x: number): P2 => [x, 0.9 * (QX - x)];
// cruces
const VX = (0.7 * QX + 0.9 * PX) / 1.6; // −43.75
const VC = 0.9 * (VX - PX); // 212.6
const HX = (0.9 * QX + 0.5 * PX) / 1.4; // 67.14
const HA = 0.5 * (HX - PX); // 173.6
// prolongación de r'' y r' un poco más allá de sus puntos
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const R2a = lerp([HX, 0], [VX, -VC], -0.25);
const R2b = lerp([HX, 0], [VX, -VC], 1.25);
const R1a = lerp([HX, HA], [VX, 0], -0.25);
const R1b = lerp([HX, HA], [VX, 0], 1.35);

// truco
const TPX = -250;
const TQX = 150;
const TVX = (1.2 * TQX - 1.0 * (-TPX)) / 2.2; // cota igual: x + 250 = 1.2·(150 − x) → x = −31.8
const TVC = TVX - TPX; // 218.2
const TANG = (Math.atan(0.5) * 180) / Math.PI;

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, FIN], [3.4, FIN], [4.2, Z1 - 60], [8.6, Z1 - 60], [9.4, Z2 - 60], [15.0, Z2 - 60], [15.8, Z3 - 60], [21.4, Z3 - 60], [22.2, Z4 - 60], [30.8, Z4 - 60], [31.6, Z5 - 60], [36.0, Z5 - 60], [36.8, FIN]]);
  const s = tramos(t, [[0, 0.56], [3.4, 0.58], [4.2, 0.95], [8.6, 0.98], [9.4, 0.95], [15.0, 0.98], [15.8, 0.95], [21.4, 0.98], [22.2, 0.95], [27.6, 0.97], [28.4, 0.92], [30.8, 0.94], [31.6, 0.95], [36.0, 0.98], [36.8, 0.56], [41.0, 0.58]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Segmento que crece de a a b según p (0→1). */
const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = AZUL, w = 6, dash, op = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />;

/** Punto con letra que aparece con rebote. */
const Pto: React.FC<{ x: number; y: number; p: number; txt: string; dx?: number; dy?: number; color?: string }> = ({ x, y, p, txt, dx = 16, dy = -14, color = ROJO }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={11} fill={color} stroke={TINTA} strokeWidth={4} />
      <text x={dx} y={dy} fontFamily="Sans800" fontSize={34} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke">{txt}</text>
    </g>
  );

/** Texto con contorno blanco. */
const Txt: React.FC<{ x: number; y: number; txt: string; color: string; tam?: number; rot?: number }> = ({ x, y, txt, color, tam = 30, rot = 0 }) => (
  <text x={x} y={y} fontFamily="Sans800" fontSize={tam} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{txt}</text>
);

/** Anillo amarillo que resalta un punto. */
const Anillo: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) =>
  p <= 0 ? null : <circle cx={x} cy={y} r={30 * Math.min(1.2, p)} fill="none" stroke="#ffd43b" strokeWidth={8} />;

/** Marca de paralelismo (dos rayitas) sobre una recta de ángulo `ang`. */
const Marca: React.FC<{ x: number; y: number; p: number; ang?: number; color?: string }> = ({ x, y, p, ang = 0, color = MORADO }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y}) rotate(${ang}) scale(${p})`}>
      <path d="M-4,-16 l-8,32 M12,-16 l-8,32" stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  );

/** Lámina en la pared con su línea de tierra. Hijos en coordenadas locales (escaladas). */
const Lamina: React.FC<{ cx: number; titulo: string; children?: React.ReactNode }> = ({ cx, titulo, children }) => (
  <g transform={`translate(${cx},${LY})`}>
    <rect x={-390} y={-395} width={780} height={760} rx={10} fill={TINTA} opacity={0.25} transform="translate(12,14)" />
    <rect x={-390} y={-395} width={780} height={760} rx={10} fill="white" stroke={TINTA} strokeWidth={7} />
    <rect x={-372} y={-377} width={744} height={724} fill="none" stroke="#ced4da" strokeWidth={3} />
    <circle cx={-360} cy={-365} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />
    <circle cx={360} cy={-365} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />
    <text x={-350} y={335} fontFamily="Sans800" fontSize={26} fill={AUX}>{titulo}</text>
    <g transform={`scale(${K})`}>
      <line x1={-315} y1={0} x2={315} y2={0} stroke={TINTA} strokeWidth={4} />
      <line x1={-315} y1={10} x2={-275} y2={10} stroke={TINTA} strokeWidth={4} />
      <line x1={275} y1={10} x2={315} y2={10} stroke={TINTA} strokeWidth={4} />
      <text x={-312} y={-12} fontFamily="Sans800" fontSize={24} fill={TINTA}>LT</text>
      {children}
    </g>
  </g>
);

/** Los dos planos P y Q por sus trazas (lámina principal). */
const Planos: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <g opacity={op}>
    <Seg a={[PX, 0]} b={P2v(30)} color={VERDE} w={6} />
    <Seg a={[PX, 0]} b={P1h(290)} color={VERDE} w={6} />
    <Seg a={[QX, 0]} b={Q2v(-140)} color={NARANJA} w={6} />
    <Seg a={[QX, 0]} b={Q1h(-50)} color={NARANJA} w={6} />
    <Txt x={-250} y={-150} txt="P2" color={VERDE} />
    <Txt x={210} y={150} txt="P1" color={VERDE} />
    <Txt x={-190} y={-250} txt="Q2" color={NARANJA} />
    <Txt x={-70} y={290} txt="Q1" color={NARANJA} />
  </g>
);

/** Zona 1: el error típico (unir directamente los dos cruces de trazas). */
const ZonaError: React.FC = () => {
  const t = useT();
  const a = pop(t, 4.6, 9);
  const b = pop(t, 5.0, 9);
  const l = crece(t, 5.4, 6.4);
  const x = pop(t, 6.8, 8);
  return (
    <Lamina cx={Z1} titulo="el error">
      <Planos />
      <Pto x={VX} y={-VC} p={a} txt="" />
      <Pto x={HX} y={HA} p={b} txt="" />
      <Seg a={[VX, -VC]} b={[HX, HA]} p={l} color={ROJO} w={6} dash="14 10" />
      {l > 0.6 && <Txt x={20} y={-30} txt="¿r?" color={ROJO} tam={40} />}
      {x > 0 && <path d="M-50,-80 L130,100 M-50,100 L130,-80" stroke={ROJO} strokeWidth={18 * x} strokeLinecap="round" opacity={0.9} />}
    </Lamina>
  );
};

/** Zona 2: paso 1 — cruce de trazas horizontales = h'; h'' en la LT. */
const Zona1: React.FC = () => {
  const t = useT();
  const h1 = pop(t, 10.0, 9);
  const perp = crece(t, 11.6, 12.6);
  const h2 = pop(t, 12.8, 9);
  return (
    <Lamina cx={Z2} titulo="paso 1">
      <Planos />
      <Pto x={HX} y={HA} p={h1} txt="h'" dx={22} dy={44} />
      <Anillo x={HX} y={HA} p={h1} />
      <Seg a={[HX, HA]} b={[HX, 0]} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={HX} y={0} p={h2} txt="h''" dx={14} dy={-16} />
      <Anillo x={HX} y={0} p={h2} />
    </Lamina>
  );
};

/** Zona 3: paso 2 — cruce de trazas verticales = v''; v' en la LT. */
const Zona2: React.FC = () => {
  const t = useT();
  const v2 = pop(t, 16.4, 9);
  const perp = crece(t, 18.0, 19.0);
  const v1 = pop(t, 19.2, 9);
  return (
    <Lamina cx={Z3} titulo="paso 2">
      <Planos />
      <Seg a={[HX, HA]} b={[HX, 0]} color={AUX} w={3} dash="8 7" />
      <Pto x={HX} y={HA} p={1} txt="h'" dx={22} dy={44} />
      <Pto x={HX} y={0} p={1} txt="h''" dx={14} dy={-16} />
      <Pto x={VX} y={-VC} p={v2} txt="v''" dx={20} dy={-14} />
      <Anillo x={VX} y={-VC} p={v2} />
      <Seg a={[VX, -VC]} b={[VX, 0]} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={VX} y={0} p={v1} txt="v'" dx={-50} dy={44} />
      <Anillo x={VX} y={0} p={v1} />
    </Lamina>
  );
};

/** Zona 4: paso 3 — r' = h'–v' y r'' = h''–v''. */
const Zona3: React.FC = () => {
  const t = useT();
  const r1 = crece(t, 22.8, 24.2);
  const r2 = crece(t, 25.0, 26.4);
  const brillo = t > 27.6 && t < 30.8 ? 0.5 + 0.5 * Math.sin((t - 27.6) * 8) : 0;
  return (
    <Lamina cx={Z4} titulo="paso 3">
      <Planos op={0.75} />
      <Seg a={[HX, HA]} b={[HX, 0]} color={AUX} w={3} dash="8 7" />
      <Seg a={[VX, -VC]} b={[VX, 0]} color={AUX} w={3} dash="8 7" />
      {brillo > 0 && (
        <g opacity={brillo}>
          <Seg a={R1a} b={R1b} color="#ffd43b" w={22} />
          <Seg a={R2a} b={R2b} color="#ffd43b" w={22} />
        </g>
      )}
      <Seg a={R1a} b={R1b} p={r1} color={AZUL} w={8} />
      <Seg a={R2a} b={R2b} p={r2} color={AZUL} w={8} />
      {r1 >= 1 && <Txt x={R1b[0] - 64} y={R1b[1] + 8} txt="r'" color={AZUL} tam={40} />}
      {r2 >= 1 && <Txt x={R2b[0] - 74} y={R2b[1] + 8} txt="r''" color={AZUL} tam={40} />}
      <Pto x={HX} y={HA} p={1} txt="h'" dx={22} dy={44} />
      <Pto x={HX} y={0} p={1} txt="h''" dx={14} dy={-16} />
      <Pto x={VX} y={-VC} p={1} txt="v''" dx={20} dy={-14} />
      <Pto x={VX} y={0} p={1} txt="v'" dx={-50} dy={44} />
    </Lamina>
  );
};

/** Zona 5: truco — trazas horizontales paralelas → r'' paralela a la LT y r' paralela a ellas. */
const Zona4: React.FC = () => {
  const t = useT();
  const m = pop(t, 32.0);
  const v2 = pop(t, 32.8, 9);
  const perp = crece(t, 33.2, 33.8);
  const r2 = crece(t, 34.0, 35.0);
  const r1 = crece(t, 34.6, 35.6);
  return (
    <Lamina cx={Z5} titulo="truco">
      <Seg a={[TPX, 0]} b={[20, -(20 - TPX)]} color={VERDE} w={6} />
      <Seg a={[TPX, 0]} b={[TPX + 520, 260]} color={VERDE} w={6} />
      <Seg a={[TQX, 0]} b={[TQX - 230, -1.2 * 230]} color={NARANJA} w={6} />
      <Seg a={[TQX, 0]} b={[300, 75]} color={NARANJA} w={6} />
      <Txt x={-270} y={-120} txt="P2" color={VERDE} />
      <Txt x={-40} y={200} txt="P1" color={VERDE} />
      <Txt x={-150} y={-250} txt="Q2" color={NARANJA} />
      <Txt x={240} y={110} txt="Q1" color={NARANJA} />
      <Marca x={60} y={0.5 * (60 - TPX)} p={m} ang={TANG} />
      <Marca x={250} y={0.5 * (250 - TQX)} p={m} ang={TANG} />
      <Pto x={TVX} y={-TVC} p={v2} txt="v''" dx={-62} dy={-16} />
      <Seg a={[TVX, -TVC]} b={[TVX, 0]} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={TVX} y={0} p={perp >= 1 ? 1 : 0} txt="v'" dx={-50} dy={-14} />
      <Seg a={[TVX, -TVC]} b={[290, -TVC]} p={r2} color={AZUL} w={8} />
      <Seg a={[-150, -TVC]} b={[TVX, -TVC]} p={r2} color={AZUL} w={8} />
      {r2 >= 1 && <Txt x={230} y={-TVC - 18} txt="r''" color={AZUL} tam={40} />}
      <Seg a={[TVX, 0]} b={[TVX + 300, 150]} p={r1} color={AZUL} w={8} />
      {r1 >= 1 && <Txt x={TVX + 250} y={180} txt="r'" color={AZUL} tam={40} />}
      <Marca x={120} y={-TVC} p={r2 >= 1 ? 1 : 0} ang={0} color={AZUL} />
    </Lamina>
  );
};

/** Plano con cara (humor): un trozo de plano que habla con bocadillo. */
const CaraPlano: React.FC<{ x: number; y: number; desde: number; hasta: number; texto: string; color?: string; fondo?: string; ancho?: number }> = ({ x, y, desde, hasta, texto, color = VERDE, fondo = "#d3f9d8", ancho = 260 }) => {
  const t = useT();
  const p = usePop(desde, 9);
  const sal = interpolate(t, [hasta, hasta + 0.4], [1, 0], clamp);
  if (t < desde || sal <= 0) return null;
  const asoma = Math.sin(t * 4) * 6;
  return (
    <g transform={`translate(${x + asoma},${y}) scale(${p * sal})`}>
      <path d="M-60,50 L-30,-50 L60,-50 L30,50 Z" fill={fondo} stroke={color} strokeWidth={6} />
      <circle cx={-6} cy={-6} r={8} fill={TINTA} /><circle cx={22} cy={-6} r={8} fill={TINTA} />
      <circle cx={-3} cy={-9} r={3} fill="white" /><circle cx={25} cy={-9} r={3} fill="white" />
      <path d="M-4,26 Q8,16 20,26" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
      <g transform="translate(70,-90)">
        <rect x={-10} y={-40} width={ancho} height={66} rx={20} fill="white" stroke={TINTA} strokeWidth={5} />
        <path d="M10,22 L-20,52 L40,24" fill="white" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <rect x={12} y={18} width={30} height={10} fill="white" />
        <text x={ancho / 2 - 10} y={6} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill={TINTA}>{texto}</text>
      </g>
    </g>
  );
};

/** Gancho: dos planos con cara que chocan («¡PUM!») y dejan una recta. */
const Choque: React.FC = () => {
  const t = useT();
  const sal = interpolate(t, [3.4, 3.8], [1, 0], clamp);
  if (sal <= 0) return null;
  const k = interpolate(t, [0.3, 1.5], [0, 1], { ...clamp, easing: (v) => v * v });
  const rebote = t > 1.5 ? Math.sin((t - 1.5) * 18) * 14 * Math.max(0, 1 - (t - 1.5) * 1.5) : 0;
  const pum = pop(t, 1.5, 7);
  const recta = crece(t, 1.8, 2.4);
  const Plano = ({ c, f, dir }: { c: string; f: string; dir: 1 | -1 }) => (
    <g transform={`translate(${dir * (-140 - (1 - k) * 520 - rebote)},0) scale(${dir},1)`}>
      <path d="M-200,130 L-90,-150 L160,-150 L50,130 Z" fill={f} stroke={c} strokeWidth={10} />
      <circle cx={-20} cy={-20} r={16} fill={TINTA} /><circle cx={40} cy={-20} r={16} fill={TINTA} />
      <circle cx={-14} cy={-26} r={6} fill="white" /><circle cx={46} cy={-26} r={6} fill="white" />
      {t > 1.5 ? <ellipse cx={10} cy={50} rx={18} ry={22} fill="#7a2a2a" stroke={TINTA} strokeWidth={5} />
        : <path d="M-14,44 Q10,64 34,44" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />}
    </g>
  );
  return (
    <g transform={`translate(${FIN},${G - 430})`} opacity={sal}>
      <Plano c={VERDE} f="#d3f9d8" dir={1} />
      <Plano c={NARANJA} f="#ffe8cc" dir={-1} />
      {recta > 0 && <line x1={0} y1={-200 * recta} x2={0} y2={200 * recta} stroke={AZUL} strokeWidth={14} strokeLinecap="round" />}
      {pum > 0 && (
        <g transform={`translate(0,-260) scale(${pum}) rotate(-8)`}>
          <path d="M0,-110 L30,-40 L105,-60 L60,0 L110,55 L35,45 L10,115 L-20,45 L-100,70 L-55,5 L-110,-55 L-35,-40 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
          <text x={0} y={22} textAnchor="middle" fontFamily="Rotulo" fontSize={66} fill={TINTA}>¡PUM!</text>
        </g>
      )}
    </g>
  );
};

/** Sudor y «?» de la estudiante (humor). */
const Drama: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const duda = t > 0.4 && t < 3.4;
  const suda = (t > 6.8 && t < 8.4) || (t > 1.5 && t < 3.4);
  return (
    <g>
      {duda && [0, 1].map((i) => (
        <text key={i} x={x + 40 + i * 60} y={G - 330 - i * 40 + Math.sin(t * 6 + i) * 10} fontFamily="Rotulo" fontSize={70 - i * 14} fill={MORADO}>?</text>
      ))}
      {suda && <path transform={`translate(${x - 40},${G - 250 + ((t * 40) % 30)})`} d="M0,-18 Q14,0 0,12 Q-14,0 0,-18 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={3} />}
    </g>
  );
};

/** Marcador «CHOQUE RESUELTO · SIN HERIDOS». */
const Marcador: React.FC = () => {
  const t = useT();
  const d = 28.6;
  const p = usePop(d, 8);
  const sal = interpolate(t, [30.6, 31.0], [1, 0], clamp);
  if (t < d || sal <= 0) return null;
  const lat = 1 + 0.04 * Math.sin((t - d) * 7);
  return (
    <g transform={`translate(${Z4 - 60},${G - 120}) scale(${p * lat}) rotate(-3)`} opacity={sal}>
      <rect x={-340} y={-60} width={680} height={120} rx={24} fill={TINTA} opacity={0.3} transform="translate(10,12)" />
      <rect x={-340} y={-60} width={680} height={120} rx={24} fill={TINTA} stroke="#ffd43b" strokeWidth={6} />
      <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={54} fill="#ffd43b">CHOQUE RESUELTO</text>
    </g>
  );
};

/** Gran insignia de paso (1, 2, 3). */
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
  const sal = interpolate(t, [3.4, 3.9], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(${FIN},${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-780} y={-150} width={1560} height={330} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-780} y={-150} width={1560} height={330} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-20} textAnchor="middle" fontFamily="Rotulo" fontSize={104} fill={TINTA}>INTERSECCIÓN DE PLANOS</text>
      <rect x={-520} y={36} width={1040} height={110} rx={26} fill={TINTA} />
      <text x={0} y={116} textAnchor="middle" fontFamily="Rotulo" fontSize={76} fill="#ffd43b">sin choques · 3 pasos</text>
    </g>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const d = 36.4;
  const p = usePop(d, 8);
  const c = usePop(d + 1.4, 8);
  if (t < d) return null;
  const lat = 1 + 0.05 * Math.sin((t - d) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - d - 1.4) * 6 + 1);
  return (
    <g>
      <g transform={`translate(${FIN},${G - 1080}) scale(${p * lat})`}>
        <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} opacity={0.3} transform="translate(14,16)" />
        <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} />
        <path d="M-380,-70 L-300,-70 L-300,80 L-340,44 L-380,80 Z" fill="#ffd43b" />
        <text x={60} y={38} textAnchor="middle" fontFamily="Rotulo" fontSize={120} fill="#ffd43b">GUÁRDALO</text>
      </g>
      {c > 0 && (
        <g transform={`translate(${FIN},${G - 640}) scale(${c * lat2})`}>
          <rect x={-560} y={-190} width={1120} height={380} rx={60} fill={TINTA} opacity={0.3} transform="translate(14,16)" />
          <rect x={-560} y={-190} width={1120} height={380} rx={60} fill="white" stroke={TINTA} strokeWidth={10} />
          <path d="M-180,176 L-260,300 L-60,176 Z" fill="white" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
          <rect x={-172} y={166} width={104} height={18} fill="white" />
          <text x={0} y={-90} textAnchor="middle" fontFamily="Rotulo" fontSize={100} fill="#e8590c">COMENTA</text>
          <text x={0} y={0} textAnchor="middle" fontFamily="Rotulo" fontSize={56} fill={TINTA}>¿qué paso te cuesta más?</text>
          {["1", "2", "3"].map((n, i) => {
            const q = pop(t, d + 2.2 + i * 0.3);
            return (
              <g key={n} transform={`translate(${-150 + i * 150},90) scale(${q})`}>
                <circle r={50} fill="#ffd43b" stroke={TINTA} strokeWidth={7} />
                <text y={30} textAnchor="middle" fontFamily="Rotulo" fontSize={80} fill={TINTA}>{n}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[0, FIN - 420], [3.4, FIN - 420], [4.4, Z1 - 460], [8.6, Z1 - 460], [9.6, Z2 - 460], [15.0, Z2 - 460], [16.0, Z3 - 460], [21.4, Z3 - 460], [22.4, Z4 - 460], [30.8, Z4 - 460], [31.8, Z5 - 460], [36.0, Z5 - 460], [37.2, FIN + 620]]);
  const anda = (t > 3.4 && t < 4.4) || (t > 8.6 && t < 9.6) || (t > 15.0 && t < 16.0) || (t > 21.4 && t < 22.4) || (t > 30.8 && t < 31.8) || (t > 36.0 && t < 37.2);
  const mira = (t > 3.4 && t < 4.4) || (t > 36.0 && t < 37.2) ? -1 : 1;
  const sorpresa = (t > 1.5 && t < 3.4) || (t > 6.8 && t < 8.4);
  const brazo = t > 36.4 || (t > 28.6 && t < 30.6) ? "arriba"
    : (t > 4.6 && t < 6.8) || (t > 9.8 && t < 14.8) || (t > 16.2 && t < 21.2) || (t > 22.6 && t < 28.4) || (t > 32.0 && t < 35.8) ? "señalar" : "abajo";
  const habla = t > 37.4 && t < 40.6;
  return (
    <g>
      {/* aula de dibujo: pared a rayas, zócalo, reloj y escuadras colgadas */}
      <rect x={-800} y={-600} width={6000} height={G + 600} fill="#e7eefb" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-800 + i * 200} y={-600} width={100} height={G + 600} fill="#dde7f7" />)}
      <rect x={-800} y={G - 220} width={6000} height={220} fill="#bccdeb" />
      <line x1={-800} y1={G - 220} x2={5200} y2={G - 220} stroke={TINTA} strokeWidth={5} />
      {[(Z1 + Z2) / 2, (Z2 + Z3) / 2, (Z3 + Z4) / 2, (Z4 + Z5) / 2].map((x, i) => (
        <g key={i} transform={`translate(${x},${G - 840})`}>
          {i === 1 ? (
            <g>
              <circle r={56} fill="white" stroke={TINTA} strokeWidth={7} />
              <line x1={0} y1={0} x2={0} y2={-38} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
              <line x1={0} y1={0} x2={26} y2={10} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d="M-40,60 L0,-60 L40,60 Z" fill="#ffd8a8" stroke={TINTA} strokeWidth={5} />
              <path d="M-50,90 L50,90 L-50,30 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={5} />
            </g>
          )}
        </g>
      ))}
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <Zona4 />
      <CaraPlano x={Z1 + 230} y={LY - 330} desde={5.6} hasta={8.4} texto="¡esa no existe!" color={NARANJA} fondo="#ffe8cc" ancho={250} />
      <CaraPlano x={Z5 + 200} y={LY - 330} desde={31.6} hasta={35.8} texto="no nos cruzamos" ancho={260} />
      <Marcador />
      {/* suelo */}
      <rect x={-800} y={G} width={6000} height={1300} fill="#c99a6b" />
      {Array.from({ length: 31 }, (_, i) => <line key={i} x1={-800 + i * 200} y1={G} x2={-800 + i * 200 - 120} y2={G + 1300} stroke="#b4855a" strokeWidth={5} />)}
      <Choque />
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda} brazo={brazo}
        boca={sorpresa ? "o" : habla ? "hablando" : "sonrisa"} escala={1.05} />
      <Drama x={xN} />
      {/* primer plano: alfombra, mochilas y láminas por el suelo */}
      <rect x={-800} y={G + 320} width={6000} height={1000} fill="#1c7ed6" />
      {Array.from({ length: 60 }, (_, i) => <rect key={i} x={-800 + i * 100} y={G + 320} width={50} height={22} fill="#4dabf7" />)}
      {[[-200, "#e8590c"], [2400, "#5b3cc4"], [4700, "#2f9e44"]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x},${G + 380})`}>
          <rect x={-110} y={-140} width={220} height={190} rx={40} fill={c as string} stroke={TINTA} strokeWidth={6} />
          <rect x={-70} y={-60} width={140} height={80} rx={18} fill="rgba(0,0,0,0.15)" stroke={TINTA} strokeWidth={4} />
          <path d="M-60,-140 Q0,-210 60,-140" fill="none" stroke={TINTA} strokeWidth={10} />
        </g>
      ))}
      {[[1050, -6], [2850, 7], [3750, -4]].map(([x, r], i) => (
        <g key={`h${i}`} transform={`translate(${x},${G + 300}) rotate(${r})`}>
          <rect x={-80} y={-50} width={160} height={110} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
          <line x1={-60} y1={0} x2={60} y2={0} stroke={TINTA} strokeWidth={3} />
          <path d="M-50,0 L10,-40 M-50,0 L30,40" stroke={VERDE} strokeWidth={4} fill="none" />
          <path d="M50,0 L-10,-40 M50,0 L-30,40" stroke={NARANJA} strokeWidth={4} fill="none" />
        </g>
      ))}
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Paso n={1} x={Z2 - 215} y={G + 440} desde={9.2} texto="cruce de H" />
    <Paso n={2} x={Z3 - 215} y={G + 440} desde={15.6} texto="cruce de V" />
    <Paso n={3} x={Z4 - 215} y={G + 440} desde={22.0} texto="une y listo" />
    <Etiqueta x={Z1} y={G + 200} texto="¿UNIR LOS DOS CRUCES?" desde={4.6} hasta={6.6} color="#ffc9c9" tam={52} />
    <Etiqueta x={Z1} y={G + 200} texto="¡RECTA IMPOSIBLE!" sub="h'' y v' van en la LT" desde={6.8} hasta={8.4} color="#ffc9c9" tam={56} />
    <Etiqueta x={Z2} y={G + 200} texto="TRAZAS HORIZONTALES" sub="se cortan en h'" desde={9.8} hasta={12.4} color="#a5d8ff" tam={54} />
    <Etiqueta x={Z2} y={G + 200} texto="h'' EN LA LT" sub="en la perpendicular por h'" desde={12.8} hasta={14.8} color="#ffd43b" tam={58} />
    <Etiqueta x={Z3} y={G + 200} texto="TRAZAS VERTICALES" sub="se cortan en v''" desde={16.2} hasta={18.8} color="#a5d8ff" tam={54} />
    <Etiqueta x={Z3} y={G + 200} texto="v' EN LA LT" sub="en la perpendicular por v''" desde={19.2} hasta={21.2} color="#ffd43b" tam={58} />
    <Etiqueta x={Z4} y={G + 200} texto="h' + v' = r'" desde={22.8} hasta={24.8} color="#d0bfff" tam={62} />
    <Etiqueta x={Z4} y={G + 200} texto="h'' + v'' = r''" desde={25.0} hasta={27.4} color="#d0bfff" tam={62} />
    <Etiqueta x={Z4} y={G + 200} texto="RECTA INTERSECCIÓN" sub="r' y r''" desde={27.6} hasta={28.4} color="#8ce99a" tam={54} />
    <Etiqueta x={Z5} y={G + 200} texto="TRUCO" sub="trazas horizontales paralelas" desde={31.4} hasta={33.8} color="#ffc9c9" tam={66} />
    <Etiqueta x={Z5} y={G + 200} texto="r'' PARALELA A LA LT" sub="r' paralela a esas trazas" desde={34.0} hasta={35.8} color="#d0bfff" tam={54} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={39.2} hasta={41.0} color="white" tam={48} />
  </g>
);

export const interseccion_planos_humor: DefVideo = {
  id: "interseccion_planos_humor",
  D: [0, 3.8, 8.6, 15.0, 21.4, 27.6, 30.8, 36.0, 41.0],
  destacar: ["chocando", "diédrico", "Error", "existe", "uno", "horizontales", "dos", "verticales", "tres", "une", "intersección", "Choque", "Truco", "paralelas", "paralela", "Guárdalo", "comenta"],
  fondo: () => "#e7eefb",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.3, "whoosh", 0.6], [1.5, "golpe"], [1.5, "pop"], [1.8, "whoosh", 0.4],
    [3.4, "whoosh"], [4.6, "pop"], [5.0, "pop", 0.6], [5.4, "whoosh", 0.4], [5.6, "pop"], [6.8, "golpe"], [6.8, "pop"],
    [8.6, "whoosh", 0.6], [9.2, "ding"], [9.8, "pop"], [10.0, "pop"], [11.6, "whoosh", 0.4], [12.8, "ding"],
    [15.0, "whoosh"], [15.6, "ding"], [16.2, "pop"], [16.4, "pop"], [18.0, "whoosh", 0.4], [19.2, "ding"],
    [21.4, "whoosh"], [22.0, "ding"], [22.8, "whoosh", 0.5], [22.8, "pop"], [25.0, "whoosh", 0.5], [25.0, "pop"],
    [27.6, "pop"], [28.6, "golpe"],
    [30.8, "whoosh"], [31.4, "pop"], [31.6, "pop", 0.6], [32.0, "tic"], [32.8, "pop"], [34.0, "whoosh", 0.4], [34.0, "pop"], [34.6, "whoosh", 0.4],
    [36.0, "whoosh"], [36.4, "golpe"], [37.8, "pop"], [38.6, "pop", 0.5], [38.9, "pop", 0.5], [39.2, "pop", 0.5],
  ],
  pasos: [[3.4, 4.4], [8.6, 9.6], [15.0, 16.0], [21.4, 22.4], [30.8, 31.8], [36.0, 37.2]],
};
