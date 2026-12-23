import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, PortatilDiedrico, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2 (diédrico): la recta de máxima pendiente de un plano. Escenario: pista de esquí de noche (carteles de
// pista con las hojas, telesilla, nieve, red naranja de seguridad, cartel «PISTA NEGRA: DIÉDRICO» y una bola de nieve
// que baja por la máxima pendiente y acaba en la cara de la estudiante).
// Frases (diseño): 0 gancho · 4.0 error (las dos proyecciones perpendiculares a las trazas = recta perpendicular al
// plano, no está en él) · 9.2 PASO 1 r' perpendicular a α' → h' (sobre α') y v' (en la LT)
// 14.6 PASO 2 v'' sobre α'' encima de v', h'' en la LT encima de h' · 21.0 PASO 3 unir h''-v'' = r'' (no es
// perpendicular a α'') · 25.4 truco: por ahí rueda una bola y su ángulo con el PH es el del plano · 31.0 modo diédrico
// (trazas) · 35.6 guárdalo + comenta · 40.2 cierre
// Construcción (LT en y = 0; alejamiento hacia abajo, cota hacia arriba). Plano α oblicuo que corta la LT en x = PX:
// α' (traza horizontal): y = K1·(x − PX); α'' (traza vertical): y = −K2·(x − PX).
// h' = (HX, K1·(HX − PX)) sobre α'; r' perpendicular a α' → corta la LT en v' = (HX + K1²·(HX − PX), 0) ✓
// v'' = (v'x, −K2·(v'x − PX)) sobre α''; h'' = (HX, 0). r'' = h''v''. Comprobado: (v' − h')·(1, K1) = 0.
const G = 1400;
const LY = G - 655; // línea de tierra de las hojas
const INI = 0;
const Z1 = 1500;
const Z2 = 2400;
const Z3 = 3300;
const Z4 = 4200;
const Z5 = 5150;
const Z6 = 6150;
const FIN = 7400;
const X0 = -1300;
const ANCHO = 10300;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d"; // recta de máxima pendiente
const NAR = "#d9580a"; // traza horizontal α'
const VER = "#1f8a3b"; // traza vertical α''
const AZUL = "#1673c9";
const NIEVE = "#dfe5ff";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const PX = -300;
const K1 = 0.55;
const K2 = 0.6;
const a1 = (x: number): P2 => [x, K1 * (x - PX)];
const a2 = (x: number): P2 => [x, -K2 * (x - PX)];
const P0: P2 = [PX, 0];
const A1F = a1(300); // final de α' en la hoja
const A2F = a2(250); // final de α'' en la hoja
const HX = 40;
const H1 = a1(HX); // h'
const VX = HX + K1 * K1 * (HX - PX);
const V1: P2 = [VX, 0]; // v'
const V2p = a2(VX); // v''
const H2: P2 = [HX, 0]; // h''
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const R1a = lerp(H1, V1, -0.35), R1b = lerp(H1, V1, 1.2); // r' prolongada
const R2a = lerp(H2, V2p, -0.12), R2b = lerp(H2, V2p, 1.12); // r'' prolongada
const uni = (v: P2): P2 => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
// Error: recta por A perpendicular al plano (r' ⊥ α', r'' ⊥ α'')
const EA1: P2 = [-70, 105];
const EA2: P2 = [-70, -120];
const n1 = uni([K1, -1]);
const n2 = uni([K2, 1]);
const U1 = uni([1, K1]);
const dPie = (EA1[0] - PX) * U1[0] + EA1[1] * U1[1];
const PIE: P2 = [PX + U1[0] * dPie, U1[1] * dPie]; // pie de la perpendicular desde A' a α'

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [3.6, INI], [4.4, Z1 - 50], [8.8, Z1 - 50], [9.6, Z2 - 50], [14.2, Z2 - 50], [15.0, Z3 - 50], [20.6, Z3 - 50], [21.4, Z4 - 50], [25.0, Z4 - 50], [25.8, Z5 + 90], [30.6, Z5 + 90], [31.4, Z6 - 20], [35.2, Z6 - 20], [36.1, FIN]]);
  const s = tramos(t, [[0, 0.56], [3.6, 0.58], [4.4, 0.96], [8.8, 0.99], [9.6, 0.96], [14.2, 0.99], [15.0, 0.96], [20.6, 0.99], [21.4, 0.96], [25.0, 0.99], [25.8, 0.9], [30.6, 0.93], [31.4, 0.94], [35.2, 0.97], [36.1, 0.56], [40.2, 0.58]]);
  const golpe = (t > 1.2 && t < 1.6 ? Math.sin((t - 1.2) * 60) * 10 : 0) + (t > 7.2 && t < 7.6 ? Math.sin((t - 7.2) * 60) * 8 : 0) + (t > 28.4 && t < 28.8 ? Math.sin((t - 28.4) * 60) * 10 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash, o = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.65} />;

const Txt: React.FC<{ x: number; y: number; s: string; color: string; tam?: number; k?: number }> = ({ x, y, s, color, tam = 40, k = 1 }) =>
  k <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily="Texto, 'DejaVu Sans', sans-serif" fontWeight={700} fontSize={tam} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;

const Pto: React.FC<{ p: P2; k?: number; txt?: string; dx?: number; dy?: number; color?: string; r?: number }> = ({ p, k = 1, txt, dx = 0, dy = -20, color = ROSA, r = 10 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={r} fill={color} stroke={T} strokeWidth={4} />
      {txt && <Txt x={dx} y={dy} s={txt} color={color} />}
    </g>
  );

/** Escuadrita de ángulo recto en el punto o, entre las direcciones u y w. */
const Recto: React.FC<{ o: P2; u: P2; w: P2; k: number; color?: string }> = ({ o, u, w, k, color = ROSA }) => {
  if (k <= 0) return null;
  const s = 26 * Math.min(1, k);
  const p1: P2 = [o[0] + u[0] * s, o[1] + u[1] * s];
  const p2: P2 = [p1[0] + w[0] * s, p1[1] + w[1] * s];
  const p3: P2 = [o[0] + w[0] * s, o[1] + w[1] * s];
  return <path d={`M${p1} L${p2} L${p3}`} fill="none" stroke={color} strokeWidth={4} />;
};

/** Cartel de pista con la hoja: papel crema con cuadrícula y línea de tierra, sobre dos postes clavados en la nieve. */
const Hoja: React.FC<{ cx: number; titulo: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, giro = -1.2, children }) => (
  <g>
    {[-250, 250].map((dx) => <rect key={dx} x={cx + dx - 16} y={LY + 300} width={32} height={G - 80 - LY - 290} fill="#7a4a2a" stroke={T} strokeWidth={6} />)}
    <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
      <rect x={-380} y={-365} width={760} height={730} fill={T} transform="translate(16,18)" />
      <rect x={-380} y={-365} width={760} height={730} fill={PAPEL} stroke={T} strokeWidth={6} />
      {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-363} x2={-380 + (i + 1) * 40} y2={363} stroke="#ecdfc0" strokeWidth={2} />)}
      {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-365 + (i + 1) * 40} x2={378} y2={-365 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
      {/* nieve acumulada encima del cartel */}
      <path d="M-392,-362 q60,-40 130,-14 q70,-34 150,-6 q80,-30 160,-4 q70,-30 140,-2 q60,-26 120,10 Z" fill="white" stroke={T} strokeWidth={5} />
      <rect x={-420} y={-330} width={150} height={44} fill={V2.rosa} opacity={0.85} transform="rotate(-12 -345 -308)" />
      <rect x={270} y={-330} width={150} height={44} fill={V2.lima} opacity={0.85} transform="rotate(10 345 -308)" />
      <text x={-350} y={340} fontFamily="Comic" fontSize={38} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
      <line x1={-340} y1={0} x2={345} y2={0} stroke={T} strokeWidth={6} />
      <path d="M-340,11 h30 M315,11 h30" stroke={T} strokeWidth={5} />
      {children}
    </g>
  </g>
);

/** Trazas del plano α. */
const Plano: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <g>
    <Seg a={P0} b={A1F} p={p} color={NAR} w={6} />
    <Seg a={P0} b={A2F} p={p} color={VER} w={6} />
    <Txt x={A1F[0] - 30} y={A1F[1] - 4} s="α'" color={NAR} tam={46} k={p} />
    <Txt x={A2F[0] + 44} y={A2F[1] + 30} s="α''" color={VER} tam={46} k={p} />
  </g>
);

/** Zona 1: el error — las dos proyecciones perpendiculares a las trazas: es la recta perpendicular al plano. */
const ZonaError: React.FC = () => {
  const t = useT();
  const pl = crece(t, 4.4, 5.0);
  const a = pop(t, 5.0);
  const r1 = crece(t, 5.4, 6.2);
  const r2 = crece(t, 6.2, 7.0);
  const x = pop(t, 7.2, 8);
  const e1a: P2 = [EA1[0] - n1[0] * 150, EA1[1] - n1[1] * 150], e1b: P2 = [EA1[0] + n1[0] * 200, EA1[1] + n1[1] * 200];
  const e2a: P2 = [EA2[0] - n2[0] * 170, EA2[1] - n2[1] * 170], e2b: P2 = [EA2[0] + n2[0] * 100, EA2[1] + n2[1] * 100];
  return (
    <Hoja cx={Z1} titulo="ASÍ NO" giro={1.6}>
      <Plano p={pl} />
      <Seg a={EA1} b={EA2} w={2.5} dash="7 7" p={a > 0 ? 1 : 0} />
      <Pto p={EA1} k={a} txt="A'" dx={-36} dy={34} color={AZUL} />
      <Pto p={EA2} k={a} txt="A''" dx={-44} dy={-8} color={AZUL} />
      <Seg a={e1a} b={e1b} p={r1} color={V2.rojo} w={7} />
      <Seg a={e2a} b={e2b} p={r2} color={V2.rojo} w={7} />
      <Recto o={PIE} u={uni([-1, -K1])} w={[-n1[0], -n1[1]]} k={r1 >= 1 ? 1 : 0} color={V2.rojo} />
      {x > 0 && (
        <g transform={`translate(-10,10) scale(${x}) rotate(-8)`}>
          <path d="M-230,-200 L230,200 M230,-200 L-230,200" stroke={V2.rojo} strokeWidth={30} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
    </Hoja>
  );
};

/** Zona 2: paso 1 — r' perpendicular a α'; h' sobre α' y v' en la LT. */
const Zona1: React.FC = () => {
  const t = useT();
  const r = crece(t, 10.2, 11.2);
  const ang = pop(t, 11.3);
  const fl = crece(t, 11.0, 11.6);
  return (
    <Hoja cx={Z2} titulo="PASO 1">
      <Plano />
      <Fluor a={P0} b={A1F} p={fl} color={V2.naranja} />
      <Seg a={R1a} b={R1b} p={r} color={ROSA} w={7} />
      <Recto o={H1} u={uni([-1, -K1])} w={uni([V1[0] - H1[0], V1[1] - H1[1]])} k={ang} />
      <Pto p={H1} k={pop(t, 11.8, 8)} txt="h'" dx={-36} dy={34} color={NAR} />
      <Pto p={V1} k={pop(t, 12.6, 8)} txt="v'" dx={40} dy={40} color={VER} />
      <Txt x={R1b[0] + 34} y={R1b[1] + 10} s="r'" color={ROSA} tam={48} k={crece(t, 11.2, 11.5)} />
    </Hoja>
  );
};

/** Zona 3: paso 2 — v'' sobre α'' (encima de v') y h'' en la LT (encima de h'). */
const Zona2: React.FC = () => {
  const t = useT();
  const sube = crece(t, 15.6, 16.4);
  const baja = crece(t, 18.0, 18.6);
  return (
    <Hoja cx={Z3} titulo="PASO 2" giro={1}>
      <Plano />
      <Seg a={R1a} b={R1b} color={ROSA} w={6} />
      <Pto p={H1} txt="h'" dx={-36} dy={34} color={NAR} />
      <Pto p={V1} txt="v'" dx={40} dy={40} color={VER} />
      <Seg a={V1} b={V2p} p={sube} w={3.5} dash="9 8" />
      <Pto p={V2p} k={pop(t, 16.5, 8)} txt="v''" dx={-48} dy={-6} color={VER} />
      {pop(t, 16.5, 8) > 0 && <circle cx={V2p[0]} cy={V2p[1]} r={34 * Math.min(1.2, pop(t, 16.5, 8))} fill="none" stroke={V2.lima} strokeWidth={8} />}
      <Seg a={H1} b={H2} p={baja} w={3.5} dash="9 8" />
      <Pto p={H2} k={pop(t, 18.7, 8)} txt="h''" dx={-44} dy={-14} color={NAR} />
      {pop(t, 18.7, 8) > 0 && <circle cx={H2[0]} cy={H2[1]} r={34 * Math.min(1.2, pop(t, 18.7, 8))} fill="none" stroke={V2.lima} strokeWidth={8} />}
    </Hoja>
  );
};

/** Zona 4: paso 3 — unir h'' con v'': r''. */
const Zona3: React.FC = () => {
  const t = useT();
  const r = crece(t, 21.8, 22.8);
  const fl = crece(t, 22.8, 23.4);
  return (
    <Hoja cx={Z4} titulo="PASO 3">
      <Plano />
      <Seg a={R1a} b={R1b} color={ROSA} w={6} />
      <Seg a={V1} b={V2p} w={2.5} dash="9 8" />
      <Seg a={H1} b={H2} w={2.5} dash="9 8" />
      <Pto p={H1} txt="h'" dx={-36} dy={34} color={NAR} />
      <Pto p={V1} txt="v'" dx={40} dy={40} color={VER} />
      <Fluor a={R2a} b={R2b} p={fl} />
      <Seg a={R2a} b={R2b} p={r} color={ROSA} w={8} />
      <Pto p={V2p} txt="v''" dx={-48} dy={-6} color={VER} />
      <Pto p={H2} txt="h''" dx={-44} dy={-14} color={NAR} />
      <Txt x={R1b[0] + 34} y={R1b[1] + 10} s="r'" color={ROSA} tam={48} />
      <Txt x={R2b[0] + 46} y={R2b[1] + 6} s="r''" color={ROSA} tam={52} k={crece(t, 22.8, 23.1)} />
    </Hoja>
  );
};

/** Zona 5: el truco — ladera de nieve (vista de lado); la bola baja por la máxima pendiente y acaba en la estudiante. */
const TOP: P2 = [Z5 - 330, G - 560];
const BOT: P2 = [Z5 + 290, G - 80];
const ZonaTruco: React.FC = () => {
  const t = useT();
  const fl = crece(t, 25.9, 26.4);
  const baja = crece(t, 26.2, 27.8);
  const rueda = crece(t, 27.8, 28.4);
  const arco = crece(t, 28.6, 29.4);
  const bola = t >= 26.0 && t < 28.4;
  const k = baja * baja;
  const pos: P2 = rueda > 0 ? [BOT[0] + rueda * 200, BOT[1] - 40 - rueda * 30] : [TOP[0] + (BOT[0] - TOP[0]) * k, TOP[1] + (BOT[1] - TOP[1]) * k - 34];
  const r = 26 + 34 * (baja * 0.7 + rueda * 0.3);
  const angF = (Math.atan2(TOP[1] - BOT[1], TOP[0] - BOT[0]) * 180) / Math.PI + 360; // ≈ 217,7°
  const arcoD = Array.from({ length: 31 }, (_, i) => {
    const a = ((180 + (angF - 180) * arco * (i / 30)) * Math.PI) / 180;
    return `${i ? "L" : "M"}${(BOT[0] + 170 * Math.cos(a)).toFixed(1)},${(BOT[1] + 170 * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <g>
      {/* ladera */}
      <path d={`M${TOP} L${BOT} L${TOP[0]},${BOT[1]} Z`} fill={NIEVE} stroke={T} strokeWidth={8} strokeLinejoin="round" />
      {[0.25, 0.5, 0.75].map((f, i) => <path key={i} d={`M${TOP[0] + 30},${TOP[1] + (BOT[1] - TOP[1]) * f + 20} q80,-20 ${(BOT[0] - TOP[0]) * f - 80},-6`} fill="none" stroke="#b9c3f0" strokeWidth={6} strokeLinecap="round" />)}
      {/* banderín de salida */}
      <line x1={TOP[0] + 10} y1={TOP[1]} x2={TOP[0] + 10} y2={TOP[1] - 170} stroke={T} strokeWidth={8} />
      <path d={`M${TOP[0] + 14},${TOP[1] - 170} l110,32 l-110,32 Z`} fill={V2.rosa} stroke={T} strokeWidth={6} strokeLinejoin="round" />
      <Fluor a={TOP} b={BOT} p={fl} color={V2.rosa} />
      {arco > 0 && <path d={arcoD} fill="none" stroke={V2.lima} strokeWidth={10} strokeLinecap="round" />}
      {arco >= 1 && <text x={BOT[0] - 250} y={BOT[1] - 40} fontFamily="Comic, 'DejaVu Sans', sans-serif" fontSize={80} fill={V2.lima} stroke={T} strokeWidth={10} paintOrder="stroke">α</text>}
      {bola && (
        <g transform={`translate(${pos[0]},${pos[1]}) rotate(${(baja + rueda) * 720})`}>
          <circle r={r} fill="white" stroke={T} strokeWidth={6} />
          <path d={`M${-r * 0.5},${-r * 0.2} q${r * 0.3},${-r * 0.3} ${r * 0.6},0`} fill="none" stroke="#b9c3f0" strokeWidth={5} />
        </g>
      )}
      {/* nieve pegada a la estudiante después del ¡PLOF! */}
      {t >= 28.4 && t < 31.0 && (
        <g transform={`translate(${Z5 + 540},${G - 220}) scale(${pop(t, 28.4, 7)})`}>
          {[[-30, -10, 34], [20, 8, 26], [-4, 30, 22], [36, -30, 18]].map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} fill="white" stroke={T} strokeWidth={4} />)}
        </g>
      )}
    </g>
  );
};

/** Pantalla del modo diédrico con el plano y su recta de máxima pendiente (a escala 0,5). */
const EnPortatil: React.FC = () => {
  const t = useT();
  const pl = crece(t, 31.6, 32.2);
  const r = crece(t, 32.6, 33.4);
  const s = (p: P2): P2 => [p[0] * 0.5 + 10, p[1] * 0.5];
  return (
    <g>
      <Seg a={s(P0)} b={s(A1F)} p={pl} color={NAR} w={6} />
      <Seg a={s(P0)} b={s(A2F)} p={pl} color={VER} w={6} />
      <Seg a={s(R1a)} b={s(R1b)} p={r} color={ROSA} w={6} />
      <Seg a={s(R2a)} b={s(R2b)} p={r} color={ROSA} w={6} />
      {r >= 1 && (
        <g>
          {[[s(H1), NAR], [s(V1), VER], [s(V2p), VER], [s(H2), NAR]].map(([p, c], i) => <circle key={i} cx={(p as P2)[0]} cy={(p as P2)[1]} r={8} fill={c as string} stroke={T} strokeWidth={3} />)}
          <text x={s(A1F)[0] - 20} y={s(A1F)[1] - 6} fontFamily="Texto, 'DejaVu Sans', sans-serif" fontSize={34} fill={NAR} stroke="white" strokeWidth={7} paintOrder="stroke">α'</text>
          <text x={s(A2F)[0] + 12} y={s(A2F)[1] + 26} fontFamily="Texto, 'DejaVu Sans', sans-serif" fontSize={34} fill={VER} stroke="white" strokeWidth={7} paintOrder="stroke">α''</text>
        </g>
      )}
    </g>
  );
};

/** Cartel de pista negra (rombo) con «DIÉDRICO». */
const PistaNegra: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const tiembla = t > 1.2 && t < 2.2 ? Math.sin(t * 50) * 6 : 0;
  return (
    <g transform={`translate(${x},${G - 80}) rotate(${tiembla})`}>
      <rect x={-14} y={-560} width={28} height={560} fill="#7a4a2a" stroke={T} strokeWidth={6} />
      <rect x={-260} y={-720} width={520} height={210} fill={T} transform="translate(12,12)" />
      <rect x={-260} y={-720} width={520} height={210} fill="white" stroke={T} strokeWidth={8} />
      <path d="M-230,-615 l50,-60 l50,60 l-50,60 Z" fill={T} />
      <text x={60} y={-640} textAnchor="middle" fontFamily="Bloque" fontSize={40} fill={T}>PISTA NEGRA</text>
      <text x={60} y={-560} textAnchor="middle" fontFamily="Comic" fontSize={74} fill={V2.rosa} stroke={T} strokeWidth={4} paintOrder="stroke">DIÉDRICO</text>
    </g>
  );
};

/** Fondo: cielo nocturno con estrellas, luna, montañas con borde neón, telesilla, nieve cayendo. */
const Fondo: React.FC = () => {
  const t = useT();
  const estrellas = Array.from({ length: 90 }, (_, i) => [X0 + ((i * 7919) % ANCHO), -900 + ((i * 3571) % 1500), 3 + (i % 3) * 2]);
  const picos = Array.from({ length: 16 }, (_, i) => X0 + i * 700);
  const cable = (x: number) => G - 1180 + ((x - X0) / ANCHO) * 260;
  return (
    <g>
      <rect x={X0} y={-1200} width={ANCHO} height={G + 1200} fill={V2.noche} />
      {estrellas.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
      <g transform={`translate(${INI + 650},${G - 1420})`}>
        <circle r={120} fill={PAPEL} stroke={T} strokeWidth={6} />
        <circle cx={-30} cy={-20} r={22} fill="#ecdfc0" /><circle cx={40} cy={30} r={14} fill="#ecdfc0" />
      </g>
      {/* montañas */}
      {picos.map((x, i) => {
        const h = 520 + ((i * 37) % 4) * 90;
        return (
          <g key={i}>
            <path d={`M${x - 520},${G - 80} L${x},${G - 80 - h} L${x + 520},${G - 80} Z`} fill={i % 2 ? "#2b2450" : "#251f47"} stroke={i % 2 ? V2.cian : V2.violeta} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M${x - 130},${G - 80 - h + 130} L${x},${G - 80 - h} L${x + 130},${G - 80 - h + 130} l-45,30 l-40,-34 l-45,34 Z`} fill="white" stroke={T} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      })}
      {/* telesilla */}
      <line x1={X0} y1={cable(X0)} x2={X0 + ANCHO} y2={cable(X0 + ANCHO)} stroke={T} strokeWidth={6} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = X0 + ((i * 760 + t * 120) % ANCHO);
        const y = cable(x);
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(t * 2 + i) * 4})`}>
            <line x1={0} y1={0} x2={0} y2={90} stroke={T} strokeWidth={6} />
            <path d="M-50,90 h100 v40 h-100 Z" fill={[V2.rosa, V2.cian, V2.naranja][i % 3]} stroke={T} strokeWidth={5} />
          </g>
        );
      })}
    </g>
  );
};

/** Copos de nieve cayendo por delante de todo (menos de los rótulos). */
const Copos: React.FC = () => {
  const t = useT();
  return (
    <g>
      {Array.from({ length: 120 }, (_, i) => {
        const x = X0 + ((i * 6151) % ANCHO) + Math.sin(t * 1.3 + i) * 30;
        const y = -700 + ((((i * 2689) % 2600) + t * (70 + (i % 5) * 18)) % 2600);
        return <circle key={i} cx={x} cy={y} r={4 + (i % 3) * 2.5} fill="white" opacity={0.75} />;
      })}
    </g>
  );
};

const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(-0.4, 9);
  const sal = interpolate(t, [3.6, 4.0], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1150}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-740} y={-170} width={1480} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-740} y={-170} width={1480} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={22} textAnchor="middle" fontFamily="Comic" fontSize={168} letterSpacing={5} fill={T}>MÁXIMA PENDIENTE</text>
      <g transform="translate(40,150) rotate(3)">
        <rect x={-560} y={-70} width={1120} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-560} y={-70} width={1120} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Bloque" fontSize={62} fill={T}>EN DIÉDRICO · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Final v2: pegatina «GUÁRDALO» + tarjeta de comentario estilo red social. */
const Final: React.FC = () => {
  const t = useT();
  const d = 36.0;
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
          <text x={-400} y={-122} fontFamily="Bloque" fontSize={36} fill={LAPIZ}>@tú · ahora</text>
          <text x={-400} y={-38} fontFamily="Comic" fontSize={74} letterSpacing={2} fill={T}>¿QUÉ PASO TE CUESTA MÁS?</text>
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

/** Insignia de paso v2: número gigante en un cuadrado torcido + texto en pegatina. */
const Paso: React.FC<{ n: number; x: number; y: number; desde: number; texto: string; color: string }> = ({ n, x, y, desde, texto, color }) => {
  const t = useT();
  const p = usePop(desde, 8);
  if (t < desde) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * 25 - 3})`}>
      <rect x={60} y={-56} width={460} height={112} fill={T} transform="translate(12,12)" />
      <rect x={60} y={-56} width={460} height={112} fill="white" stroke={T} strokeWidth={7} />
      <text x={300} y={22} textAnchor="middle" fontFamily="Bloque" fontSize={50} fill={T}>{texto}</text>
      <rect x={-80} y={-90} width={180} height={180} fill={T} transform="translate(14,14) rotate(-6)" />
      <rect x={-80} y={-90} width={180} height={180} fill={color} stroke={T} strokeWidth={8} transform="rotate(-6)" />
      <text x={10} y={58} textAnchor="middle" fontFamily="Comic" fontSize={190} fill={T} transform="rotate(-6)">{n}</text>
    </g>
  );
};

/** Esquís cruzados con bastones (primer plano). */
const Esquis: React.FC<{ x: number; c: string }> = ({ x, c }) => (
  <g transform={`translate(${x},${G + 470})`}>
    {[-14, 14].map((r, i) => (
      <g key={i} transform={`rotate(${r})`}>
        <rect x={-230} y={-14} width={460} height={28} rx={14} fill={c} stroke={T} strokeWidth={6} />
        <path d="M230,-14 q40,-10 30,-40" fill="none" stroke={T} strokeWidth={6} />
      </g>
    ))}
    <line x1={-120} y1={-150} x2={60} y2={90} stroke="#c9ccd3" strokeWidth={10} />
    <circle cx={60} cy={90} r={18} fill="none" stroke={T} strokeWidth={5} />
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[0, INI - 330], [3.6, INI - 330], [4.6, Z1 - 470], [8.8, Z1 - 470], [9.8, Z2 - 470], [14.2, Z2 - 470], [15.2, Z3 - 470], [20.6, Z3 - 470], [21.6, Z4 - 470], [24.8, Z4 - 470], [26.0, Z5 + 540], [30.6, Z5 + 540], [31.6, Z6 - 470], [35.2, Z6 - 470], [36.4, FIN + 640]]);
  const anda = (t > 3.6 && t < 4.6) || (t > 8.8 && t < 9.8) || (t > 14.2 && t < 15.2) || (t > 20.6 && t < 21.6) || (t > 24.8 && t < 26.0) || (t > 30.6 && t < 31.6) || (t > 35.2 && t < 36.4);
  const mira = t > 26.0 && t < 30.6 ? -1 : 1;
  const enfadado = (t > 0.3 && t < 3.6) || (t > 7.2 && t < 9.0) || (t > 23.4 && t < 24.8);
  const sorpresa = t > 28.4 && t < 30.0;
  const brazo = t > 36.4 || (t > 1.2 && t < 2.2) || (t > 28.4 && t < 29.4) ? "arriba"
    : (t > 4.8 && t < 7.0) || (t > 10.0 && t < 14.0) || (t > 15.4 && t < 20.4) || (t > 21.8 && t < 23.2) || (t > 29.6 && t < 30.6) || (t > 31.8 && t < 35.0) ? "señalar" : "abajo";
  const habla = (t > 0.3 && t < 3.6) || (t > 37.0 && t < 40.0);
  return (
    <g>
      <Fondo />
      {/* nieve del suelo */}
      <rect x={X0} y={G - 80} width={ANCHO} height={1400} fill={NIEVE} />
      <rect x={X0} y={G - 80} width={ANCHO} height={8} fill={T} />
      {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${X0 + i * 220},${G + 60 + (i % 3) * 70} q60,-18 120,0`} fill="none" stroke="#b9c3f0" strokeWidth={6} strokeLinecap="round" />)}
      <PistaNegra x={INI + 560} />
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <ZonaTruco />
      <PortatilDiedrico x={Z6 + 30} y={G - 305} escala={0.98} desde={31.0} foco="trazas"><EnPortatil /></PortatilDiedrico>
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={mira} andando={anda} brazo={brazo}
        boca={enfadado || sorpresa ? "o" : habla ? "hablando" : "sonrisa"} cejas={sorpresa ? "sorpresa" : enfadado ? "enfado" : undefined} escala={1.1} />
      {/* red naranja de seguridad + primer plano de nieve con esquís */}
      <g>
        {Array.from({ length: Math.ceil(ANCHO / 260) }, (_, i) => <rect key={i} x={X0 + i * 260} y={G + 150} width={16} height={200} fill={T} />)}
        <rect x={X0} y={G + 160} width={ANCHO} height={120} fill="none" stroke={V2.naranja} strokeWidth={8} />
        {Array.from({ length: Math.ceil(ANCHO / 40) }, (_, i) => <path key={i} d={`M${X0 + i * 40},${G + 160} l40,120 M${X0 + i * 40 + 40},${G + 160} l-40,120`} stroke={V2.naranja} strokeWidth={4} opacity={0.8} />)}
      </g>
      <path d={`M${X0},${G + 340} ${Array.from({ length: 52 }, (_, i) => `Q${X0 + i * 200 + 100},${G + 300} ${X0 + (i + 1) * 200},${G + 340}`).join(" ")} L${X0 + ANCHO},${G + 1400} L${X0},${G + 1400} Z`} fill="#f4f6ff" stroke={T} strokeWidth={8} />
      <Esquis x={-150} c={V2.cian} />
      <Esquis x={2900} c={V2.rosa} />
      <Esquis x={5700} c={V2.lima} />
      {[[1000, V2.rosa], [3800, V2.cian]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x},${G + 440})`}>
          <circle r={70} fill="white" stroke={T} strokeWidth={6} />
          <circle cx={0} cy={-96} r={44} fill="white" stroke={T} strokeWidth={6} />
          <circle cx={-14} cy={-104} r={6} fill={T} /><circle cx={14} cy={-104} r={6} fill={T} />
          <path d="M0,-94 l34,8 l-34,6 Z" fill={V2.naranja} stroke={T} strokeWidth={3} />
          <rect x={-46} y={-62} width={92} height={18} fill={c as string} stroke={T} strokeWidth={4} />
        </g>
      ))}
      <Copos />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yS = G + 230;
  const yP = G + 430;
  return (
    <g>
      {/* gancho */}
      <BocadilloComic x={INI - 120} y={G - 560} texto="¿¡PENDIENTE DE QUÉ!?" desde={0.4} hasta={3.6} cola={[INI - 330, G - 240]} grito tam={66} />
      <Onomatopeya x={INI + 420} y={G - 860} texto="¡ZAS!" desde={1.2} dura={1.4} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="LAS DOS PERPENDICULARES" desde={5.2} hasta={7.0} color={V2.naranja} tam={48} />
      <Pegatina x={Z1} y={yS} texto="¡ES PERPENDICULAR AL PLANO!" sub="lo atraviesa: no está dentro" desde={7.2} hasta={9.0} color={V2.rojo} tam={52} desdeLado={-1} />
      <Onomatopeya x={Z1 + 150} y={LY - 330} texto="¡ÑAAA!" desde={7.3} dura={1.4} color={V2.rojo} tam={70} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={yP} desde={9.4} texto="r' A 90°" color={V2.lima} />
      <Pegatina x={Z2} y={yS} texto="r' PERPENDICULAR" sub="a la traza horizontal" desde={10.2} hasta={12.2} color={V2.naranja} tam={50} />
      <Pegatina x={Z2} y={yS} texto="h' Y v'" sub="en la traza horizontal y en la LT" desde={12.4} hasta={14.4} color={V2.lima} tam={60} desdeLado={-1} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={yP} desde={14.8} texto="SUBE Y BAJA" color={V2.cian} />
      <Pegatina x={Z3} y={yS} texto="v'' EN LA TRAZA VERTICAL" sub="justo encima de v'" desde={15.4} hasta={17.8} color={V2.cian} tam={56} />
      <Pegatina x={Z3} y={yS} texto="h'' EN LA LÍNEA DE TIERRA" desde={18.0} hasta={20.8} color={V2.lima} tam={48} desdeLado={-1} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={yP} desde={21.2} texto="UNE: r''" color={V2.naranja} />
      <Pegatina x={Z4} y={yS} texto="h'' CON v'' = r''" desde={21.6} hasta={23.2} color={V2.lima} tam={58} />
      <Pegatina x={Z4} y={yS} texto="r'' NO ES PERPENDICULAR" sub="y está bien así" desde={23.4} hasta={25.2} color={V2.rosa} tam={48} desdeLado={-1} />
      <BocadilloComic x={Z4 + 230} y={LY - 220} texto="¿PERPENDICULAR? ¡JA!" desde={23.6} hasta={25.0} cola={[Z4 + 90, LY - 130]} tam={46} color={V2.lima} />
      {/* truco */}
      <Pegatina x={Z5 + 90} y={yS} texto="POR AQUÍ RUEDA LA BOLA" desde={26.0} hasta={28.2} color={V2.rosa} tam={50} />
      <Onomatopeya x={Z5 + 540} y={G - 430} texto="¡PLOF!" desde={28.4} dura={1.3} color={V2.cian} tam={80} />
      <Pegatina x={Z5 + 90} y={yS} texto="SU ÁNGULO = EL DEL PLANO" sub="con el plano horizontal" desde={28.6} hasta={30.8} color={V2.lima} tam={48} desdeLado={-1} />
      {/* web */}
      <Pegatina x={Z6} y={yS} texto="TRAZAS SOLAS" sub="para practicar" desde={32.2} hasta={35.2} color={V2.lima} tam={58} />
      {/* final */}
      <Pegatina x={FIN} y={G + 250} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={38.8} hasta={40.2} color={V2.cian} tam={50} />
    </g>
  );
};

export const maxima_pendiente_humor: DefVideo = {
  id: "maxima_pendiente_humor",
  estilo: "v2",
  D: [0, 4.0, 9.2, 14.6, 21.0, 25.4, 31.0, 35.6, 40.2],
  destacar: ["coño", "pendiente", "diédrico", "Error", "perpendicular", "uno", "horizontal", "dos", "vertical", "tierra", "tres", "Truco", "bola", "inclinación", "joder", "trazas", "Guárdalo", "comenta"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.4, "pop"], [1.2, "golpe"], [1.2, "whoosh"],
    [3.6, "whoosh"], [4.4, "whoosh", 0.4], [5.0, "pop", 0.6], [5.4, "whoosh", 0.4], [6.2, "whoosh", 0.4], [7.2, "golpe"], [7.3, "pop"],
    [8.8, "whoosh"], [9.4, "golpe"], [10.2, "whoosh", 0.4], [11.3, "tic"], [11.8, "pop", 0.6], [12.6, "ding"],
    [14.2, "whoosh"], [14.8, "golpe"], [15.6, "whoosh", 0.4], [16.5, "ding"], [18.0, "whoosh", 0.4], [18.7, "ding"],
    [20.6, "whoosh"], [21.2, "golpe"], [21.8, "whoosh", 0.4], [22.8, "ding"], [23.6, "pop"],
    [25.0, "whoosh"], [26.0, "pop"], [26.2, "whoosh", 0.6], [27.8, "whoosh", 0.5], [28.4, "golpe"], [28.4, "pop"], [28.6, "ding"],
    [30.6, "whoosh"], [31.0, "pop"], [32.2, "pop"], [32.6, "ding", 0.6],
    [35.2, "whoosh"], [36.0, "golpe"], [37.3, "pop"], [38.0, "pop", 0.5], [38.3, "pop", 0.5], [38.6, "pop", 0.5],
  ],
  pasos: [[3.6, 4.6], [8.8, 9.8], [14.2, 15.2], [20.6, 21.6], [24.8, 26.0], [30.6, 31.6], [35.2, 36.4]],
};
