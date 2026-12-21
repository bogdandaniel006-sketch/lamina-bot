import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, PortatilDiedrico, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2 (diédrico): trazas del plano que pasa por tres puntos. Escenario: cafetería de noche (mesa coja de
// cuatro patas frente a taburete de tres, que nunca cojea: tres puntos = un plano).
// Frases (diseño): 0 gancho · 4.4 error (unir los tres puntos = triángulo/nacho) · 9.6 PASO 1 rectas r = AB y s = BC
// 14.6 PASO 2 trazas H y V de r y de s · 20.6 PASO 3 H con H → α', V con V → α'' · 26.0 truco: α' y α'' se cortan en la LT
// 31.4 modo diédrico (trazas) · 37.0 guárdalo + comenta · 42.0 cierre
// Construcción (LT en y = 0; cota hacia arriba, alejamiento hacia abajo). Plano α: corta la LT en x = −260;
// alejamiento de α' = 0,5·(x+260), cota de α'' = 0,55·(x+260). Todo se calcula de las trazas de r y s:
// r: V(−90, cota 93,5) H(270, alej. 265) · s: V(230, cota 269,5) H(−20, alej. 120) · se cortan en B ✓
const G = 1400;
const LY = G - 655; // línea de tierra de las hojas
const INI = 0;
const Z1 = 1500;
const Z2 = 2400;
const Z3 = 3300;
const Z4 = 4200;
const Z5 = 5100;
const Z6 = 6050;
const FIN = 7500;
const X0 = -1300;
const ANCHO = 10200;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d";
const AZUL = "#1673c9"; // recta r
const VIOLETA = "#6b4cff"; // recta s
const NAR = "#d9580a"; // trazas horizontales
const VER = "#1f8a3b"; // trazas verticales
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const PX = -260;
const VR = { x: -90, z: 0.55 * 170 };
const HR = { x: 270, y: 0.5 * 530 };
const VS = { x: 230, z: 0.55 * 490 };
const HS = { x: -20, y: 0.5 * 240 };
const rP = (x: number) => (HR.y * (x - VR.x)) / (HR.x - VR.x); // alejamiento de r
const rA = (x: number) => (VR.z * (HR.x - x)) / (HR.x - VR.x); // cota de r
const sP = (x: number) => (HS.y * (VS.x - x)) / (VS.x - HS.x);
const sA = (x: number) => (VS.z * (x - HS.x)) / (VS.x - HS.x);
const kr = HR.y / (HR.x - VR.x), ks = HS.y / (VS.x - HS.x);
const BX = (ks * VS.x + kr * VR.x) / (kr + ks); // corte de r' y s'
const AX = 170;
const CX = 120;
const A1: P2 = [AX, rP(AX)], A2: P2 = [AX, -rA(AX)];
const B1: P2 = [BX, rP(BX)], B2: P2 = [BX, -rA(BX)];
const C1: P2 = [CX, sP(CX)], C2: P2 = [CX, -sA(CX)];
const h1r: P2 = [HR.x, HR.y], h2r: P2 = [HR.x, 0], v1r: P2 = [VR.x, 0], v2r: P2 = [VR.x, -VR.z];
const h1s: P2 = [HS.x, HS.y], h2s: P2 = [HS.x, 0], v1s: P2 = [VS.x, 0], v2s: P2 = [VS.x, -VS.z];
const P0: P2 = [PX, 0];
const alfa1 = (x: number): P2 => [x, 0.5 * (x - PX)];
const alfa2 = (x: number): P2 => [x, -0.55 * (x - PX)];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [3.9, INI], [4.8, Z1 - 50], [9.4, Z1 - 50], [10.2, Z2 - 50], [14.4, Z2 - 50], [15.2, Z3 - 50], [20.4, Z3 - 50], [21.2, Z4 - 50], [25.8, Z4 - 50], [26.6, Z5 - 50], [31.2, Z5 - 50], [32.0, Z6 - 20], [36.7, Z6 - 20], [37.6, FIN]]);
  const s = tramos(t, [[0, 0.56], [3.9, 0.58], [4.8, 0.96], [9.4, 0.99], [10.2, 0.96], [14.4, 0.99], [15.2, 0.96], [20.4, 0.99], [21.2, 0.96], [25.8, 0.99], [26.6, 0.96], [31.2, 0.99], [32.0, 0.94], [36.7, 0.97], [37.6, 0.56], [42.0, 0.58]]);
  const golpe = (t > 1.0 && t < 1.4 ? Math.sin((t - 1.0) * 60) * 10 : 0) + (t > 7.2 && t < 7.6 ? Math.sin((t - 7.2) * 60) * 8 : 0) + (t > 24.2 && t < 24.6 ? Math.sin((t - 24.2) * 60) * 8 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash, o = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const Txt: React.FC<{ x: number; y: number; s: string; color: string; tam?: number; k?: number }> = ({ x, y, s, color, tam = 38, k = 1 }) =>
  k <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily="Comic, 'DejaVu Sans', sans-serif" fontSize={tam} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;

const Pto: React.FC<{ p: P2; k?: number; txt?: string; dx?: number; dy?: number; color?: string; r?: number; tam?: number }> = ({ p, k = 1, txt, dx = 0, dy = -18, color = ROSA, r = 9, tam = 38 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={r} fill={color} stroke={T} strokeWidth={4} />
      {txt && <Txt x={dx} y={dy} s={txt} color={color} tam={tam} />}
    </g>
  );

/** Hoja (la carta de la cafetería) con la línea de tierra. */
const Hoja: React.FC<{ cx: number; titulo: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, giro = -1.2, children }) => (
  <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
    <rect x={-380} y={-365} width={760} height={730} fill={T} transform="translate(16,18)" />
    <rect x={-380} y={-365} width={760} height={730} fill={PAPEL} stroke={T} strokeWidth={6} />
    {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-363} x2={-380 + (i + 1) * 40} y2={363} stroke="#ecdfc0" strokeWidth={2} />)}
    {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-365 + (i + 1) * 40} x2={378} y2={-365 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
    <rect x={-420} y={-388} width={150} height={44} fill={V2.rosa} opacity={0.85} transform="rotate(-12 -345 -366)" />
    <rect x={270} y={-388} width={150} height={44} fill={V2.lima} opacity={0.85} transform="rotate(10 345 -366)" />
    <text x={-350} y={340} fontFamily="Comic" fontSize={38} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
    <line x1={-340} y1={0} x2={345} y2={0} stroke={T} strokeWidth={6} />
    <path d="M-340,11 h30 M315,11 h30" stroke={T} strokeWidth={5} />
    {children}
  </g>
);

/** Los tres puntos en las dos vistas, con sus líneas de referencia. */
const Puntos: React.FC<{ letras?: boolean; k?: number }> = ({ letras = true, k = 1 }) => (
  <g>
    {[[A1, A2], [B1, B2], [C1, C2]].map(([a, b], i) => <Seg key={i} a={a} b={b} w={2.5} dash="7 7" />)}
    <Pto p={A2} k={k} txt={letras ? "A''" : undefined} dx={36} dy={-8} color={ROSA} />
    <Pto p={A1} k={k} txt={letras ? "A'" : undefined} dx={-34} dy={30} color={ROSA} />
    <Pto p={B2} k={k} txt={letras ? "B''" : undefined} dx={-10} dy={-24} color={ROSA} />
    <Pto p={B1} k={k} txt={letras ? "B'" : undefined} dx={-4} dy={52} color={ROSA} />
    <Pto p={C2} k={k} txt={letras ? "C''" : undefined} dx={-36} dy={-8} color={ROSA} />
    <Pto p={C1} k={k} txt={letras ? "C'" : undefined} dx={30} dy={36} color={ROSA} />
  </g>
);

/** Rectas r y s prolongadas (de traza a traza). */
const Rectas: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <Seg a={v2r} b={h2r} color={AZUL} w={5} /><Seg a={v1r} b={h1r} color={AZUL} w={5} />
    <Seg a={v2s} b={h2s} color={VIOLETA} w={5} /><Seg a={v1s} b={h1s} color={VIOLETA} w={5} />
  </g>
);

const Trazas: React.FC = () => (
  <g>
    <Pto p={h1r} txt="H'" dx={-8} dy={50} color={NAR} r={11} /><Pto p={h1s} txt="H'" dx={-14} dy={52} color={NAR} r={11} />
    <Pto p={v2r} txt="V''" dx={-20} dy={-20} color={VER} r={11} /><Pto p={v2s} txt="V''" dx={-16} dy={-22} color={VER} r={11} />
  </g>
);

const ZonaError: React.FC = () => {
  const t = useT();
  const p = crece(t, 5.4, 6.4);
  const nacho = pop(t, 7.2, 8);
  const x = pop(t, 8.2, 8);
  const tri = (a: P2, b: P2, c: P2) => `M${a} L${b} L${c} Z`;
  return (
    <Hoja cx={Z1} titulo="ASÍ NO" giro={1.6}>
      <g transform="translate(-20,0) scale(1.4)">
      <Seg a={A2} b={B2} p={p} color={V2.rojo} w={6} /><Seg a={B2} b={C2} p={p} color={V2.rojo} w={6} /><Seg a={C2} b={A2} p={p} color={V2.rojo} w={6} />
      <Seg a={A1} b={B1} p={p} color={V2.rojo} w={6} /><Seg a={B1} b={C1} p={p} color={V2.rojo} w={6} /><Seg a={C1} b={A1} p={p} color={V2.rojo} w={6} />
      {nacho > 0 && <g opacity={Math.min(1, nacho) * 0.85}><path d={tri(A2, B2, C2)} fill="#ffc23d" stroke="#d98a12" strokeWidth={6} strokeLinejoin="round" /><path d={tri(A1, B1, C1)} fill="#ffc23d" stroke="#d98a12" strokeWidth={6} strokeLinejoin="round" /></g>}
      <Puntos k={pop(t, 4.8)} />
      </g>
      {/* nacho gigante con cara */}
      {nacho > 0 && (
        <g transform={`translate(-190,-170) scale(${nacho}) rotate(${Math.sin(t * 8) * 6})`}>
          <path d="M-115,75 Q0,100 115,75 Q70,-20 0,-115 Q-70,-20 -115,75 Z" fill="#ffc23d" stroke={T} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-70,-10 Q-30,30 -10,0 Q0,40 25,10 Q45,40 72,-6 Q40,-60 0,-112 Q-40,-60 -70,-10 Z" fill={V2.naranja} stroke={T} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={-22} cy={-32} r={8} fill={T} /><circle cx={22} cy={-32} r={8} fill={T} />
          <path d="M-16,-10 Q0,6 16,-10" fill="none" stroke={T} strokeWidth={5} strokeLinecap="round" />
          <circle cx={-50} cy={56} r={6} fill="#d98a12" /><circle cx={40} cy={60} r={6} fill="#d98a12" />
        </g>
      )}
      {x > 0 && <path d="M-330,-60 L-230,60 M-230,-60 L-330,60" transform={`translate(20,190) scale(${x})`} stroke={V2.rojo} strokeWidth={20} strokeLinecap="round" />}
    </Hoja>
  );
};

const Zona1: React.FC = () => {
  const t = useT();
  const r = crece(t, 10.8, 11.5), s = crece(t, 11.9, 12.6), n = pop(t, 12.9);
  return (
    <Hoja cx={Z2} titulo="PASO 1">
      <g transform="translate(-20,0) scale(1.4)">
      <Seg a={A2} b={B2} p={r} color={AZUL} w={8} /><Seg a={A1} b={B1} p={r} color={AZUL} w={8} />
      <Seg a={B2} b={C2} p={s} color={VIOLETA} w={8} /><Seg a={B1} b={C1} p={s} color={VIOLETA} w={8} />
      <Puntos />
      <Txt x={98} y={-6} s="r''" color={AZUL} k={n} /><Txt x={86} y={178} s="r'" color={AZUL} k={n} />
      <Txt x={104} y={-88} s="s''" color={VIOLETA} k={n} /><Txt x={90} y={52} s="s'" color={VIOLETA} k={n} />
      </g>
      <Txt x={-210} y={-190} s="ALZADO" color={LAPIZ} tam={44} /><Txt x={-210} y={220} s="PLANTA" color={LAPIZ} tam={44} />
    </Hoja>
  );
};

const Zona2: React.FC = () => {
  const t = useT();
  const ext = crece(t, 15.2, 16.2);
  const lt = pop(t, 16.2, 8);
  const ph = crece(t, 17.6, 18.3), kh = pop(t, 18.4, 8);
  const pv = crece(t, 18.9, 19.5), kv = pop(t, 19.6, 8);
  const e = (a: P2, b: P2): P2 => [a[0] + (b[0] - a[0]) * ext, a[1] + (b[1] - a[1]) * ext];
  return (
    <Hoja cx={Z3} titulo="PASO 2" giro={1}>
      <Seg a={e(C2, v2s)} b={e(B2, h2s)} color={VIOLETA} w={5} /><Seg a={e(C1, v1s)} b={e(B1, h1s)} color={VIOLETA} w={5} />
      <Seg a={e(B2, v2r)} b={e(A2, h2r)} color={AZUL} w={5} /><Seg a={e(B1, v1r)} b={e(A1, h1r)} color={AZUL} w={5} />
      <Pto p={A2} r={6} /><Pto p={A1} r={6} /><Pto p={B2} r={6} /><Pto p={B1} r={6} /><Pto p={C2} r={6} /><Pto p={C1} r={6} />
      {/* de la LT, perpendicular a la otra vista */}
      <Seg a={h2r} b={h1r} p={ph} color={NAR} w={5} dash="12 9" /><Seg a={h2s} b={h1s} p={ph} color={NAR} w={5} dash="12 9" />
      <Seg a={v1r} b={v2r} p={pv} color={VER} w={5} dash="12 9" /><Seg a={v1s} b={v2s} p={pv} color={VER} w={5} dash="12 9" />
      {[h2r, h2s, v1r, v1s].map((q, i) => lt > 0 && (
        <g key={i} transform={`translate(${q[0]},${q[1]}) scale(${lt})`}>
          <circle r={20 + 3 * Math.sin(t * 8)} fill="none" stroke={i < 2 ? NAR : VER} strokeWidth={5} opacity={t < 19.6 ? 1 : 0.4} /><circle r={7} fill={i < 2 ? NAR : VER} stroke={T} strokeWidth={3} />
        </g>
      ))}
      <Pto p={h1r} k={kh} txt="H'" dx={-8} dy={50} color={NAR} r={11} /><Pto p={h1s} k={kh} txt="H'" dx={-14} dy={52} color={NAR} r={11} />
      <Pto p={v2r} k={kv} txt="V''" dx={-20} dy={-20} color={VER} r={11} /><Pto p={v2s} k={kv} txt="V''" dx={-16} dy={-22} color={VER} r={11} />
      <Txt x={150} y={176} s="r'" color={AZUL} k={ext} /><Txt x={-52} y={-54} s="r''" color={AZUL} k={ext} />
      <Txt x={70} y={122} s="s'" color={VIOLETA} k={ext} /><Txt x={206} y={-176} s="s''" color={VIOLETA} k={ext} />
    </Hoja>
  );
};

const Zona3: React.FC = () => {
  const t = useT();
  const a = crece(t, 21.6, 22.6), b = crece(t, 22.8, 23.8);
  const mal = pop(t, 24.2, 8);
  return (
    <Hoja cx={Z4} titulo="PASO 3">
      <Rectas o={0.45} />
      <Seg a={h1s} b={h1r} p={a} color={V2.naranja} w={24} o={0.5} />
      <Seg a={alfa1(-230)} b={alfa1(330)} p={a} color={NAR} w={9} />
      <Seg a={v2r} b={v2s} p={b} color={V2.lima} w={24} o={0.8} />
      <Seg a={alfa2(-230)} b={alfa2(330)} p={b} color={VER} w={9} />
      <Trazas />
      <Txt x={-150} y={118} s="α'" color={NAR} tam={54} k={a >= 1 ? 1 : 0} />
      <Txt x={-215} y={-74} s="α''" color={VER} tam={54} k={b >= 1 ? 1 : 0} />
      {/* «nunca mezcles»: H con V, tachado */}
      {mal > 0 && (
        <g transform={`translate(-215,-215) scale(${mal}) rotate(-6)`}>
          <rect x={-125} y={-62} width={250} height={124} fill={T} transform="translate(9,10)" />
          <rect x={-125} y={-62} width={250} height={124} fill="white" stroke={T} strokeWidth={6} />
          <text x={-62} y={26} textAnchor="middle" fontFamily="Comic" fontSize={76} fill={NAR}>H</text>
          <text x={0} y={20} textAnchor="middle" fontFamily="Comic" fontSize={60} fill={T}>+</text>
          <text x={62} y={26} textAnchor="middle" fontFamily="Comic" fontSize={76} fill={VER}>V</text>
          <path d="M-105,44 L105,-44" stroke={V2.rojo} strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
    </Hoja>
  );
};

const ZonaTruco: React.FC = () => {
  const t = useT();
  const p = crece(t, 26.8, 27.8);
  const k = pop(t, 27.9, 7);
  const mal = crece(t, 29.4, 30.0) * interpolate(t, [31.0, 31.3], [1, 0], clamp);
  // de derecha a izquierda, las dos trazas buscan la LT
  return (
    <Hoja cx={Z5} titulo="TRUCO" giro={-1.8}>
      <Seg a={alfa1(330)} b={P0} p={p} color={NAR} w={10} /><Seg a={alfa2(330)} b={P0} p={p} color={VER} w={10} />
      <Trazas />
      <Txt x={150} y={262} s="α'" color={NAR} tam={54} /><Txt x={100} y={-248} s="α''" color={VER} tam={54} />
      {k > 0 && <circle cx={PX} cy={0} r={(44 + 5 * Math.sin(t * 8)) * k} fill={V2.lima} opacity={0.6} />}
      {k > 0 && <Pto p={P0} k={k} color={ROSA} r={14} />}
      {/* una traza mal sacada: corta la LT en otro sitio */}
      {mal > 0 && (
        <g opacity={mal}>
          <Seg a={[330, -300]} b={[-90, 0]} color={V2.rojo} w={8} dash="18 13" />
          <circle cx={-90} cy={0} r={30} fill="none" stroke={V2.rojo} strokeWidth={8} />
          <Txt x={-70} y={74} s="¡MAL!" color={V2.rojo} tam={54} />
        </g>
      )}
    </Hoja>
  );
};

/** Taburete con n patas (origen en el suelo): el resultado de cada paso. Con tres, firme. */
const Taburete: React.FC<{ x: number; y: number; n: number; desde: number; escala?: number; cara?: boolean }> = ({ x, y, n, desde, escala = 1, cara }) => {
  const t = useT();
  const k = pop(t, desde, 8);
  if (k <= 0) return null;
  const giro = n >= 3 ? 0 : Math.sin(t * (n === 1 ? 9 : 6)) * (n === 1 ? 9 : 5);
  const patas = [[-62, -84], [62, 84], [0, 6]].slice(0, n);
  return (
    <g transform={`translate(${x},${y}) scale(${escala * k}) rotate(${giro})`}>
      <ellipse cx={0} cy={6} rx={110} ry={14} fill="rgba(0,0,0,0.35)" />
      {patas.map(([a, b], i) => (
        <g key={i}>
          <path d={`M${a},-190 L${b},0`} stroke={T} strokeWidth={26} strokeLinecap="round" /><path d={`M${a},-190 L${b},0`} stroke={[V2.cian, V2.violeta, V2.naranja][i]} strokeWidth={14} strokeLinecap="round" />
          <circle cx={b} cy={4} r={15} fill={ROSA} stroke={T} strokeWidth={5} />
        </g>
      ))}
      <rect x={-105} y={-232} width={210} height={52} rx={24} fill={V2.lima} stroke={T} strokeWidth={8} />
      {cara && <g><circle cx={-24} cy={-212} r={6} fill={T} /><circle cx={24} cy={-212} r={6} fill={T} /><path d="M-12,-202 Q0,-190 12,-202" fill="none" stroke={T} strokeWidth={5} strokeLinecap="round" /></g>}
    </g>
  );
};

/** Mesa coja de cuatro patas con un café a punto de caerse. */
const MesaCoja: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const g = Math.sin(t * 7) * 4;
  const salto = Math.abs(Math.sin(t * 7)) * -14;
  return (
    <g transform={`translate(${x},${G + 30}) rotate(${g})`}>
      <ellipse cx={0} cy={6} rx={240} ry={18} fill="rgba(0,0,0,0.35)" />
      {[[-170, -200, 0], [170, 200, -26], [-90, -110, -14], [90, 110, 0]].map(([a, b, c], i) => (
        <g key={i}><path d={`M${a},-290 L${b},${c}`} stroke={T} strokeWidth={28} strokeLinecap="round" /><path d={`M${a},-290 L${b},${c}`} stroke="#c98a4b" strokeWidth={15} strokeLinecap="round" /></g>
      ))}
      <rect x={-250} y={-330} width={500} height={50} rx={12} fill="#ffb84d" stroke={T} strokeWidth={9} />
      <circle cx={-34} cy={-306} r={7} fill={T} /><circle cx={34} cy={-306} r={7} fill={T} /><ellipse cx={0} cy={-296} rx={10} ry={7} fill={T} />
      <g transform={`translate(110,${-332 + salto}) rotate(${g * 2.5})`}><Taza c={V2.rosa} /></g>
    </g>
  );
};

/** Taza de café humeante (origen en la base). */
const Taza: React.FC<{ c: string }> = ({ c }) => {
  const t = useT();
  return (
    <g>
      <path d="M44,-66 q46,4 34,34 q-8,18 -38,14" fill="none" stroke={T} strokeWidth={20} /><path d="M44,-66 q46,4 34,34 q-8,18 -38,14" fill="none" stroke={c} strokeWidth={9} />
      <path d="M-52,-86 L52,-86 L38,0 L-38,0 Z" fill={c} stroke={T} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={0} cy={-86} rx={52} ry={12} fill="#5a3420" stroke={T} strokeWidth={6} />
      {[-18, 14].map((x, i) => <path key={i} d={`M${x},-106 q${12 * Math.sin(t * 3 + i)},-18 0,-34 q${-12 * Math.sin(t * 3 + i)},-18 0,-32`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={7} strokeLinecap="round" />)}
    </g>
  );
};

const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(-0.4, 9);
  const sal = interpolate(t, [3.9, 4.3], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1150}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-740} y={-170} width={1480} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-740} y={-170} width={1480} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Comic" fontSize={220} letterSpacing={8} fill={T}>DIÉDRICO</text>
      <g transform="translate(40,150) rotate(3)">
        <rect x={-640} y={-70} width={1280} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-640} y={-70} width={1280} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Bloque" fontSize={62} fill={T}>3 PUNTOS → UN PLANO · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Final v2: pegatina «GUÁRDALO» + tarjeta de comentario estilo red social. */
const Final: React.FC = () => {
  const t = useT();
  const d = 37.4;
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

/** Pared de la cafetería: azulejos, neones, estanterías con tazas y lámparas. */
const Cafeteria: React.FC = () => {
  const t = useT();
  const parpadeo = Math.sin(t * 23) > 0.94 ? 0.35 : 1;
  return (
    <g>
      <rect x={X0} y={-900} width={ANCHO} height={G + 900} fill={V2.noche} />
      {/* azulejos a media altura */}
      <rect x={X0} y={G - 430} width={ANCHO} height={350} fill="#2b2450" />
      {Array.from({ length: Math.ceil(ANCHO / 100) }, (_, i) => <line key={i} x1={X0 + i * 100} y1={G - 430} x2={X0 + i * 100} y2={G - 80} stroke="#3b3268" strokeWidth={5} />)}
      {[0, 1, 2].map((i) => <line key={i} x1={X0} y1={G - 430 + (i + 1) * 88} x2={X0 + ANCHO} y2={G - 430 + (i + 1) * 88} stroke="#3b3268" strokeWidth={5} />)}
      <rect x={X0} y={G - 446} width={ANCHO} height={18} fill={V2.violeta} />
      {/* lámparas */}
      {Array.from({ length: 15 }, (_, i) => X0 + 330 + i * 680).map((x, i) => (
        <g key={i}>
          <path d={`M${x - 60},${G - 1250} L${x - 330},${G - 80} L${x + 330},${G - 80} L${x + 60},${G - 1250} Z`} fill="rgba(255,214,120,0.06)" />
          <line x1={x} y1={-900} x2={x} y2={G - 1330} stroke={T} strokeWidth={8} />
          <path d={`M${x - 90},${G - 1250} Q${x - 80},${G - 1340} ${x},${G - 1345} Q${x + 80},${G - 1340} ${x + 90},${G - 1250} Z`} fill={[V2.rosa, V2.cian, V2.naranja][i % 3]} stroke={T} strokeWidth={7} />
          <ellipse cx={x} cy={G - 1248} rx={44} ry={14} fill="#ffe9a8" />
        </g>
      ))}
      {/* neones */}
      {[INI + 20, FIN].map((x) => (
        <g key={x} opacity={parpadeo} transform={`translate(${x},${G - 1440})`}>
          <rect x={-430} y={-110} width={860} height={150} rx={40} fill="none" stroke={V2.cian} strokeWidth={10} />
          <text x={0} y={8} textAnchor="middle" fontFamily="Comic" fontSize={110} letterSpacing={6} fill="none" stroke={V2.rosa} strokeWidth={5}>CAFÉ LA TRAZA</text>
        </g>
      ))}
      {/* estanterías con tazas y botes entre las hojas */}
      {[INI - 700, INI + 760, FIN - 760, FIN + 760].map((x, k) => (
        <g key={k}>
          <rect x={x - 200} y={G - 640} width={400} height={24} fill="#c98a4b" stroke={T} strokeWidth={6} />
          {[-140, -30, 100].map((d, i) => <g key={i} transform={`translate(${x + d},${G - 643}) scale(0.8)`}><Taza c={[V2.cian, V2.lima, V2.violeta][(i + k) % 3]} /></g>)}
        </g>
      ))}
    </g>
  );
};

/** Barra del primer plano con tazas, servilletero y churros. */
const Barra: React.FC = () => (
  <g>
    <rect x={X0} y={G + 330} width={ANCHO} height={1000} fill="#8a4f2d" stroke={T} strokeWidth={8} />
    <rect x={X0} y={G + 320} width={ANCHO} height={46} fill={V2.naranja} stroke={T} strokeWidth={7} />
    {Array.from({ length: Math.ceil(ANCHO / 260) }, (_, i) => <rect key={i} x={X0 + 30 + i * 260} y={G + 400} width={200} height={900} rx={14} fill="#a3623a" stroke="#6b3a1f" strokeWidth={8} />)}
    {[INI - 620, INI + 700, FIN - 620, FIN + 720].map((x, i) => <g key={i} transform={`translate(${x},${G + 330}) scale(1.3)`}><Taza c={[V2.lima, V2.cian][i % 2]} /></g>)}
    {[INI - 200, FIN - 160].map((x, i) => (
      <g key={i} transform={`translate(${x},${G + 326})`}>
        <ellipse cx={0} cy={-6} rx={150} ry={22} fill="white" stroke={T} strokeWidth={6} />
        {[-70, -20, 30, 75].map((d, j) => <path key={j} d={`M${d - 40},-22 q40,${-60 - j * 6} 80,-4`} fill="none" stroke={T} strokeWidth={34} strokeLinecap="round" />)}
        {[-70, -20, 30, 75].map((d, j) => <path key={`c${j}`} d={`M${d - 40},-22 q40,${-60 - j * 6} 80,-4`} fill="none" stroke="#e0a04a" strokeWidth={22} strokeLinecap="round" />)}
      </g>
    ))}
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const OX = -455;
  const xN = tramos(t, [[0, INI - 560], [3.9, INI - 560], [4.9, Z1 + OX], [9.4, Z1 + OX], [10.4, Z2 + OX], [14.4, Z2 + OX], [15.4, Z3 + OX], [20.4, Z3 + OX], [21.4, Z4 + OX], [25.8, Z4 + OX], [26.8, Z5 + OX], [31.2, Z5 + OX], [32.2, Z6 - 440], [36.7, Z6 - 440], [37.8, FIN - 720]]);
  const viajes: [number, number][] = [[3.9, 4.9], [9.4, 10.4], [14.4, 15.4], [20.4, 21.4], [25.8, 26.8], [31.2, 32.2], [36.7, 37.8]];
  const anda = viajes.some(([a, b]) => t > a && t < b);
  const en = (a: number, b: number) => t > a && t < b;
  const enfadado = en(0.3, 3.9) || en(7.2, 9.4) || en(24.2, 25.6) || en(29.4, 31.2);
  const brazo = t > 37.8 || en(1.0, 2.2) || en(28.0, 29.2) || en(24.2, 25.4) ? "arriba"
    : en(5.0, 7.2) || en(10.6, 14.2) || en(15.6, 20.2) || en(21.6, 24.0) || en(26.9, 28.0) || en(32.6, 36.5) ? "señalar" : "abajo";
  const habla = en(38.0, 41.8);
  return (
    <g>
      <Cafeteria />
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <ZonaTruco />
      {/* suelo de damero */}
      <rect x={X0} y={G - 80} width={ANCHO} height={1400} fill="#0f0d1e" />
      {Array.from({ length: Math.ceil(ANCHO / 240) }, (_, i) => [0, 1, 2].map((j) => (
        <path key={`${i}-${j}`} d={`M${X0 + i * 240 + (j % 2) * 120},${G - 70 + j * 135} h120 l-30,135 h-120 Z`} fill="#241e44" />
      )))}
      <rect x={X0} y={G - 80} width={ANCHO} height={10} fill={V2.rosa} />
      {t < 5.2 && <><MesaCoja x={INI + 10} /><Taburete x={INI + 600} y={G + 40} n={3} desde={-1} escala={1.35} cara /></>}
      <Taburete x={Z2 + 320} y={G + 60} n={1} desde={11.5} escala={0.85} />
      <Taburete x={Z3 + 320} y={G + 60} n={2} desde={18.4} escala={0.85} />
      <Taburete x={Z4 + 320} y={G + 60} n={3} desde={23.8} escala={0.85} cara />
      <Taburete x={FIN + 640} y={G + 40} n={3} desde={37.8} escala={1.25} cara />
      {/* mesa con el portátil */}
      <g>
        <path d={`M${Z6 - 300},${G - 270} V${G + 60} M${Z6 + 370},${G - 270} V${G + 60}`} stroke={T} strokeWidth={38} /><path d={`M${Z6 - 300},${G - 270} V${G + 56} M${Z6 + 370},${G - 270} V${G + 56}`} stroke="#c98a4b" strokeWidth={22} />
        <rect x={Z6 - 450} y={G - 272} width={970} height={46} rx={10} fill="#ffb84d" stroke={T} strokeWidth={8} />
      </g>
      <PortatilDiedrico x={Z6 + 30} y={G - 305} escala={0.98} desde={31.7} foco="trazas" />
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={1} andando={anda} brazo={brazo}
        boca={enfadado ? "o" : habla ? "hablando" : "sonrisa"} cejas={enfadado ? "enfado" : undefined} escala={t < 4.4 || t > 37.2 ? 1.5 : 1.1} />
      <Barra />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yS = G + 225;
  const yP = G + 420;
  return (
    <g>
      {/* gancho */}
      <BocadilloComic x={INI - 330} y={G - 620} texto="¡¿TRES PUNTOS Y YA?!" desde={0.4} hasta={3.9} cola={[INI - 520, G - 330]} grito tam={70} />
      <Onomatopeya x={INI - 40} y={G - 420} texto="¡ÑIC, ÑIC!" desde={1.0} dura={1.4} tam={72} />
      <BocadilloComic x={INI + 560} y={G - 520} texto="YO NO COJEO" desde={1.6} hasta={3.9} cola={[INI + 600, G - 290]} tam={70} color={V2.cian} />
      <Pegatina x={INI + 350} y={G + 190} texto="3 PATAS = 1 PLANO" desde={2.2} hasta={3.9} color={V2.naranja} tam={92} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="¿UNIR LOS TRES PUNTOS?" desde={5.0} hasta={7.0} color={V2.naranja} tam={54} />
      <Pegatina x={Z1} y={yS} texto="ESO ES UN NACHO" sub="y faltan las trazas" desde={7.2} hasta={9.4} color={V2.rojo} tam={64} desdeLado={-1} />
      <Onomatopeya x={Z1 - 185} y={LY - 20} texto="¡CRUNCH!" desde={7.4} dura={1.5} color={V2.rosa} tam={52} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={yP} desde={9.9} texto="DOS RECTAS" color={V2.lima} />
      <Pegatina x={Z2 - 30} y={yS} texto="RECTA r = AB" desde={10.8} hasta={11.8} color={V2.cian} tam={64} />
      <Pegatina x={Z2 - 30} y={yS} texto="RECTA s = BC" sub="se cortan en B" desde={11.9} hasta={14.2} color={V2.violeta} tam={60} desdeLado={-1} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={yP} desde={14.9} texto="SUS TRAZAS" color={V2.cian} />
      <Pegatina x={Z3 - 30} y={yS} texto="HASTA LA LÍNEA DE TIERRA" desde={15.6} hasta={17.4} color={V2.rosa} tam={50} />
      <Pegatina x={Z3 - 30} y={yS} texto="ALZADO → BAJA: H" desde={17.6} hasta={18.8} color={V2.naranja} tam={56} desdeLado={-1} />
      <Pegatina x={Z3 - 30} y={yS} texto="PLANTA → SUBE: V" desde={18.9} hasta={20.3} color={V2.lima} tam={56} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={yP} desde={20.9} texto="UNE IGUALES" color={V2.naranja} />
      <Pegatina x={Z4 - 30} y={yS} texto="H CON H" sub="traza horizontal" desde={21.6} hasta={22.7} color={V2.naranja} tam={62} />
      <Pegatina x={Z4 - 30} y={yS} texto="V CON V" sub="traza vertical" desde={22.8} hasta={24.1} color={V2.lima} tam={62} desdeLado={-1} />
      <Pegatina x={Z4 - 30} y={yS} texto="¡NUNCA H CON V!" desde={24.2} hasta={25.7} color={V2.rojo} tam={62} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="TRUCO" desde={26.5} hasta={27.8} color={V2.rosa} tam={80} />
      <BocadilloComic x={Z5 - 190} y={LY - 220} texto="¡QUEDAMOS AQUÍ!" desde={28.0} hasta={31.0} cola={[Z5 - 262, LY - 14]} tam={42} color={V2.lima} />
      <Pegatina x={Z5} y={yS} texto="SE JUNTAN EN LA LT" sub="o las dos son paralelas a ella" desde={27.9} hasta={29.3} color={V2.lima} tam={60} desdeLado={-1} />
      <Pegatina x={Z5} y={yS} texto="¿NO SE JUNTAN? REPITE" desde={29.4} hasta={31.2} color={V2.rojo} tam={56} />
      {/* web */}
      <Pegatina x={Z6 + 40} y={yS} texto="TRAZAS AUTOMÁTICAS" sub="para comprobar tu lámina" desde={33.6} hasta={36.7} color={V2.lima} tam={58} />
      {/* final */}
      <Pegatina x={FIN - 40} y={G + 200} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={39.8} hasta={42.0} color={V2.cian} tam={76} />
    </g>
  );
};

export const plano_tres_puntos_humor: DefVideo = {
  id: "plano_tres_puntos_humor",
  estilo: "v2",
  D: [0, 4.4, 9.6, 14.6, 20.6, 26.0, 31.4, 37.0, 42.0],
  destacar: ["coño", "plano", "tres", "diédrico", "Error", "nacho", "trazas", "uno", "dos", "perpendicular", "tierra", "H", "V", "joder", "Truco", "Repite", "danidemiguel", "Gratis", "Guárdalo", "comenta"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.4, "pop"], [1.0, "golpe"], [1.6, "pop"], [2.2, "whoosh", 0.5],
    [3.9, "whoosh"], [5.0, "whoosh", 0.4], [5.4, "tic"], [5.8, "tic"], [6.2, "tic"], [7.2, "golpe"], [7.4, "pop"], [8.2, "golpe", 0.6],
    [9.4, "whoosh"], [9.9, "golpe"], [10.8, "tic"], [11.5, "pop", 0.6], [11.9, "tic"], [12.9, "ding"],
    [14.4, "whoosh"], [14.9, "golpe"], [15.2, "whoosh", 0.4], [16.2, "pop"], [17.6, "whoosh", 0.4], [18.4, "ding"], [18.9, "whoosh", 0.4], [19.6, "ding"],
    [20.4, "whoosh"], [20.9, "golpe"], [21.6, "tic"], [22.6, "pop"], [22.8, "tic"], [23.8, "ding"], [24.2, "golpe"],
    [25.8, "whoosh"], [26.5, "pop"], [26.8, "whoosh", 0.4], [27.9, "ding"], [28.0, "pop"], [29.4, "golpe"],
    [31.2, "whoosh"], [31.7, "pop"], [32.1, "tic"], [33.2, "tic"], [33.7, "ding"],
    [36.7, "whoosh"], [37.4, "golpe"], [38.7, "pop"], [39.4, "pop", 0.5], [39.7, "pop", 0.5], [40.0, "pop", 0.5],
  ],
  pasos: [[3.9, 4.9], [9.4, 10.4], [14.4, 15.4], [20.4, 21.4], [25.8, 26.8], [31.2, 32.2], [36.7, 37.8]],
};
