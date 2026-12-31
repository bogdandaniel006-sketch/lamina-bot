import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, EtiquetaV3, FUENTE_V3, PasoV3, PersonajeV3, PildoraV3, PortatilV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// GUÍA v3 (31-dic-2026): recta perpendicular a un plano por un punto, en diédrico.
// Escenario: PARQUE de día (cielo claro, ciudad lejana en azules, árboles, camino, banco, farola, fuente), con un BLOC
// DE DIBUJO GRANDE con espiral sobre un caballete, un PANEL INFORMATIVO del parque para el truco y una MESA DE PICNIC
// con el portátil. Personajes: Nora (explica, en plan reto «¿te atreves?») y Lucía (lo intenta, se equivoca y lo saca).
// Frases (diseño): 0 gancho · 4.4 error (Lucía traza perpendiculares a la LT; borra) · 9.2 PASO 1 r'' ⊥ α'' ·
// 15.0 PASO 2 r' ⊥ α' · 19.6 PASO 3 pie con plano de canto · 24.6 truco (panel: máx. pendiente vs perpendicular) ·
// 30.4 web (portátil, foco nombres) · 34.6 guárdalo + comenta · 39.6 cierre
// Construcción (coordenadas de la lámina, LT en y = 0, cota hacia arriba = y negativa; comprobada en 3D):
// α corta la LT en N = (−260, 0); α'' dirección (1, −0.6); α' dirección (1, 0.5). P'' = (−100, −260), P' = (−100, 260).
// r'' por P'' dirección (0.6, 1) ⊥ α''; corta α'' en v'' = (−27.65, −139.41) y la LT en M = (56, 0) (= h'').
// r' por P' dirección (0.5, −1) ⊥ α'; corta α' en (−28, 116). Plano de canto β: β'' = r'', β' ⊥ LT por M →
// h' = (56, 158) sobre α'; v' = (−27.65, 0); i' = v'h'; I' = i' ∩ r' = (2, 56); I'' = (2, −90) sobre r''.
const G = 1400; // suelo (pies)
const BX = 1300; // bloc grande
const LY = 610; // línea de tierra del bloc
const TX = 2950; // panel del truco
const DX = 4550; // mesa de picnic con el portátil
const FIN = 6050;
const K = 1.35;
const T = V3.tinta;
const AZ = V3.azul; // recta r
const AZO = V3.azulOscuro; // plano auxiliar β e intersección
const GRIS = "#9aa4b5"; // α (dato)
const VERDE = V3.verde;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const E = (p: P2): P2 => [p[0] * K, p[1] * K];
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);
const norm = (v: P2): P2 => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
/** Cruce de la recta a + s·da con la recta b + u·db. */
const cruce = (a: P2, da: P2, b: P2, db: P2): P2 => {
  const det = da[0] * -db[1] - da[1] * -db[0];
  const s = ((b[0] - a[0]) * -db[1] - (b[1] - a[1]) * -db[0]) / det;
  return [a[0] + da[0] * s, a[1] + da[1] * s];
};

const NA: P2 = [-260, 0];
const A2F: P2 = [250, -306]; // fin de α''
const A1F: P2 = [280, 270]; // fin de α'
const PP2: P2 = [-100, -260];
const PP1: P2 = [-100, 260];
const R2a: P2 = [-118, -290];
const M: P2 = [56, 0];
const R2b: P2 = [62, 10];
const R1a: P2 = [-110, 280];
const R1b: P2 = [20, 20];
const V2p: P2 = [-27.65, -139.41];
const V1: P2 = [-27.65, 0];
const C1: P2 = [-28, 116]; // r' corta a α'
const H1: P2 = [56, 158];
const B1F: P2 = [56, 210];
const I1: P2 = [2, 56];
const I2: P2 = [2, -90];
const IF: P2 = lerp(V1, H1, 1.18);

const camara = (t: number) => {
  const x = tramos(t, [[0, BX], [4.2, BX], [9.2, BX], [15.0, BX], [15.6, BX - 20], [19.4, BX - 20], [20.0, BX], [24.6, BX], [25.6, TX], [30.2, TX], [31.2, DX], [34.4, DX], [35.4, FIN]]);
  const y = tramos(t, [[0, 740], [4.2, 760], [5.0, 780], [9.2, 780], [9.8, 740], [14.8, 740], [15.6, 840], [19.4, 840], [20.0, 780], [24.6, 780], [25.6, 820], [30.2, 820], [31.2, 880], [34.4, 880], [35.4, 820]]);
  const s = tramos(t, [[0, 0.7], [4.2, 0.74], [5.0, 0.82], [9.2, 0.82], [9.8, 0.92], [14.8, 0.93], [15.6, 0.93], [19.4, 0.94], [20.0, 0.83], [24.6, 0.84], [25.6, 0.86], [30.2, 0.87], [31.2, 0.84], [34.4, 0.86], [35.4, 0.84], [39.6, 0.86]]);
  return { x, y, s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = GRIS, w = 5, dash, o = 1 }) => {
  if (p <= 0) return null;
  const A = E(a), B = E(lerp(a, b, p));
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Nombre: React.FC<{ p: P2; s: string; color: string; dx?: number; dy?: number; k?: number; tam?: number }> = ({ p, s, color, dx = 0, dy = -24, k = 1, tam = 44 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={tam} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;
};

const Pto: React.FC<{ p: P2; k?: number; color?: string }> = ({ p, k = 1, color = AZ }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={11 * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;
};

const Anillo: React.FC<{ p: P2; k: number; color?: string }> = ({ p, k, color = AZ }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={28 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.85} stroke={color} strokeWidth={4} />;
};

/** Marca de ángulo recto en X entre las direcciones u y w (en coordenadas ya escaladas si escala = 1). */
const Escuadra: React.FC<{ p: P2; u: P2; w: P2; a?: number; k: number; color?: string; escala?: number }> = ({ p, u, w, a = 26, k, color = VERDE, escala = K }) => {
  if (k <= 0) return null;
  const U = norm(u), W = norm(w);
  const X: P2 = [p[0] * escala, p[1] * escala];
  const q = a * Math.min(1, k);
  const d = `M${X[0] + U[0] * q},${X[1] + U[1] * q} L${X[0] + (U[0] + W[0]) * q},${X[1] + (U[1] + W[1]) * q} L${X[0] + W[0] * q},${X[1] + W[1] * q}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={Math.min(1, k)} />;
};

/** La construcción en el bloc, en el orden de la voz. */
const Construccion: React.FC = () => {
  const t = useT();
  const pl = crece(t, 4.8, 5.4);
  const pt = crece(t, 5.4, 5.8);
  const err = crece(t, 6.0, 6.9);
  const borra = 1 - crece(t, 8.4, 8.9);
  const r2 = crece(t, 10.0, 11.4);
  const q2 = crece(t, 11.8, 12.2);
  const r1 = crece(t, 15.8, 17.0);
  const q1 = crece(t, 17.4, 17.8);
  const b2 = crece(t, 20.2, 20.6);
  const b1 = crece(t, 20.8, 21.4);
  const v2 = crece(t, 21.6, 21.9);
  const v1 = crece(t, 22.0, 22.4);
  const h1 = crece(t, 22.4, 22.7);
  const ii = crece(t, 22.8, 23.4);
  const pie1 = crece(t, 23.5, 23.8);
  const sube = crece(t, 23.8, 24.2);
  const pie2 = crece(t, 24.2, 24.4);
  return (
    <g transform={`translate(${BX},${LY})`}>
      <line x1={-330 * K} y1={0} x2={330 * K} y2={0} stroke={T} strokeWidth={6} />
      <path d={`M${-330 * K},14 h40 M${330 * K - 40},14 h40`} stroke={T} strokeWidth={5} />
      {/* datos: plano α y punto P */}
      <Seg a={NA} b={A2F} p={pl} color={GRIS} w={6} />
      <Seg a={NA} b={A1F} p={pl} color={GRIS} w={6} />
      <Nombre p={A2F} s="α''" color={V3.gris} dx={-50} dy={6} k={pl} />
      <Nombre p={A1F} s="α'" color={V3.gris} dx={-46} dy={16} k={pl} />
      <Seg a={PP2} b={PP1} p={pt} color="#c3ccd9" w={3} dash="6 9" />
      <Pto p={PP2} k={pt} color={T} />
      <Pto p={PP1} k={pt} color={T} />
      <Nombre p={PP2} s="P''" color={T} dx={50} dy={-4} k={pt} />
      <Nombre p={PP1} s="P'" color={T} dx={44} dy={34} k={pt} />
      {/* error de Lucía: perpendiculares a la LT (rojo), luego las borra */}
      <Seg a={PP2} b={[-100, 0]} p={err} color={V3.rojo} w={7} o={borra} />
      <Seg a={PP1} b={[-100, 0]} p={err} color={V3.rojo} w={7} o={borra} />
      {err > 0 && borra > 0 && (
        <g opacity={borra * crece(t, 6.9, 7.1)}>
          <path d={`M${-100 * K},0 h30 v-30`} fill="none" stroke={V3.rojo} strokeWidth={5} />
          <path d={`M${-100 * K},0 h30 v30`} fill="none" stroke={V3.rojo} strokeWidth={5} />
        </g>
      )}
      {/* paso 1: r'' ⊥ α'' */}
      <Seg a={R2a} b={R2b} p={r2} color={AZ} w={7} />
      <Escuadra p={V2p} u={[1, -0.6]} w={[-0.6, -1]} k={q2} />
      <Nombre p={R2a} s="r''" color={AZ} dx={-34} dy={10} k={r2} />
      {/* paso 2: r' ⊥ α' */}
      <Seg a={R1a} b={R1b} p={r1} color={AZ} w={7} />
      <Escuadra p={C1} u={[1, 0.5]} w={[-0.5, 1]} k={q1} />
      <Nombre p={R1a} s="r'" color={AZ} dx={-30} dy={20} k={r1} />
      {/* paso 3: plano de canto β por r e intersección */}
      {b2 > 0 && (
        <g opacity={b2}>
          <line x1={E(R2a)[0]} y1={E(R2a)[1]} x2={E(M)[0]} y2={E(M)[1]} stroke={V3.azulMedio} strokeWidth={24} strokeLinecap="round" opacity={0.35} />
        </g>
      )}
      {b2 > 0 && <text x={E(R2a)[0] - 50} y={E(R2a)[1] + 50} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={40} fill={AZO} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={b2}>= β''</text>}
      <Seg a={M} b={B1F} p={b1} color={AZO} w={6} />
      <Nombre p={B1F} s="β'" color={AZO} dx={36} dy={20} k={b1} />
      <Anillo p={V2p} k={v2 * (1 - crece(t, 22.6, 23.0))} />
      <Pto p={V2p} k={v2} color={AZO} />
      <Nombre p={V2p} s="v''" color={AZO} dx={-46} dy={-12} k={v2} />
      <Seg a={V2p} b={V1} p={v1} color={V3.gris} w={4} dash="10 9" />
      <Pto p={V1} k={v1} color={AZO} />
      <Nombre p={V1} s="v'" color={AZO} dx={-34} dy={-16} k={v1} />
      <Pto p={H1} k={h1} color={AZO} />
      <Nombre p={H1} s="h'" color={AZO} dx={40} dy={10} k={h1} />
      <Seg a={V1} b={IF} p={ii} color={AZO} w={5} />
      <Nombre p={IF} s="i'" color={AZO} dx={30} dy={0} k={ii} />
      <Anillo p={I1} k={pie1 * (1 - crece(t, 24.4, 24.6))} color={VERDE} />
      <Seg a={I1} b={I2} p={sube} color={V3.gris} w={4} dash="10 9" />
      <Pto p={I1} k={pie1} color={VERDE} />
      <Pto p={I2} k={pie2} color={VERDE} />
      <Nombre p={I1} s="I'" color={VERDE} dx={40} dy={-8} k={pie1} />
      <Nombre p={I2} s="I''" color={VERDE} dx={44} dy={-6} k={pie2} />
    </g>
  );
};

/** Bloc de dibujo grande con espiral, sobre un caballete en A. Centro de la hoja (cx, cy). */
const Bloc: React.FC<{ cx: number; cy: number; w: number; h: number; children?: React.ReactNode }> = ({ cx, cy, w, h, children }) => (
  <g>
    {/* caballete */}
    <path d={`M${cx - w * 0.34},${G} L${cx - 40},${cy - h / 2 - 60} M${cx + w * 0.34},${G} L${cx + 40},${cy - h / 2 - 60} M${cx},${cy} L${cx},${G - 20}`} stroke="#b9c7d8" strokeWidth={30} strokeLinecap="round" />
    <rect x={cx - w / 2 - 30} y={cy + h / 2 + 6} width={w + 60} height={30} rx={12} fill="#9fb0c5" />
    {/* cartón trasero, hoja y espiral */}
    <rect x={cx - w / 2 - 16} y={cy - h / 2 - 16 + 16} width={w + 32} height={h + 32} rx={18} fill="rgba(20,33,61,0.12)" />
    <rect x={cx - w / 2 - 16} y={cy - h / 2 - 16} width={w + 32} height={h + 32} rx={18} fill={V3.azulOscuro} />
    <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={6} fill="white" />
    {Array.from({ length: Math.floor(w / 40) }, (_, i) => (
      Array.from({ length: Math.floor(h / 40) }, (_, j) => <circle key={`${i}-${j}`} cx={cx - w / 2 + 20 + i * 40} cy={cy - h / 2 + 50 + j * 40} r={2.6} fill="#e1eaf5" />)
    ))}
    {Array.from({ length: 16 }, (_, i) => {
      const x = cx - w / 2 + 50 + (i * (w - 100)) / 15;
      return <g key={i}><rect x={x - 6} y={cy - h / 2 - 34} width={12} height={52} rx={6} fill="#c9d3e0" /><circle cx={x} cy={cy - h / 2 + 14} r={8} fill="#eef3f9" /></g>;
    })}
    {children}
  </g>
);

/** Panel informativo del parque (truco): máxima pendiente frente a perpendicular. */
const Panel: React.FC = () => {
  const t = useT();
  const cx = TX, cy = 700, w = 940, h = 760;
  const k1 = crece(t, 25.8, 26.4);
  const l1 = crece(t, 26.4, 27.2);
  const q1 = crece(t, 27.2, 27.5);
  const k2 = crece(t, 27.8, 28.4);
  const l2 = crece(t, 28.4, 29.2);
  const q2 = crece(t, 29.2, 29.5);
  // mini diagrama: α con N = (−200, 0), α'' dir (1, −0.8), α' dir (1, 0.6); escala S
  const S = 0.85;
  const n: P2 = [-200, 0];
  const d2: P2 = [1, -0.8], d1: P2 = [1, 0.6];
  // máxima pendiente: h' sobre α', r' ⊥ α' → v' en la LT, v'' sobre α'', h'' en la LT
  const mh1: P2 = [60, 156], mv1: P2 = [153.6, 0], mv2: P2 = [153.6, -282.88], mh2: P2 = [60, 0];
  // perpendicular por P: P'' = (−40, −250), P' = (−40, 230)
  const p2: P2 = [-40, -250], p1: P2 = [-40, 230];
  const w2: P2 = [0.8, 1], w1: P2 = [0.6, -1];
  const x2 = cruce(p2, w2, n, d2), x1 = cruce(p1, w1, n, d1);
  const L = (a: P2, b: P2, p: number, color: string, wd = 5, dash?: string) => p > 0 ? <line x1={a[0] * S} y1={a[1] * S} x2={lerp(a, b, p)[0] * S} y2={lerp(a, b, p)[1] * S} stroke={color} strokeWidth={wd} strokeDasharray={dash} strokeLinecap="round" /> : null;
  const Mini: React.FC<{ ox: number; k: number; children?: React.ReactNode }> = ({ ox, k, children }) => (
    <g transform={`translate(${ox},${cy - 10})`} opacity={k}>
      <line x1={-230} y1={0} x2={230} y2={0} stroke={T} strokeWidth={5} />
      {L(n, [n[0] + 400, n[1] - 320], 1, GRIS, 4)}
      {L(n, [n[0] + 400, n[1] + 240], 1, GRIS, 4)}
      {children}
    </g>
  );
  return (
    <g>
      {/* postes y panel */}
      {[-w * 0.36, w * 0.36].map((dx) => <rect key={dx} x={cx + dx - 18} y={cy + h / 2 - 20} width={36} height={G - cy - h / 2 + 20} rx={12} fill="#9fb0c5" />)}
      <rect x={cx - w / 2 - 20} y={cy - h / 2 - 20 + 14} width={w + 40} height={h + 40} rx={30} fill="rgba(20,33,61,0.12)" />
      <rect x={cx - w / 2 - 20} y={cy - h / 2 - 20} width={w + 40} height={h + 40} rx={30} fill={AZO} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={16} fill="white" />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={90} rx={16} fill={V3.azulClaro} />
      <text x={cx} y={cy - h / 2 + 62} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={46} fill={AZO}>¿Cuál es cuál?</text>
      <line x1={cx} y1={cy - h / 2 + 120} x2={cx} y2={cy + h / 2 - 30} stroke={V3.linea} strokeWidth={4} />
      <Mini ox={cx - 235} k={k1}>
        {L(mh1, mv1, l1, AZ, 6)}
        {L(mh2, mv2, l1, AZ, 6)}
        <Escuadra p={mh1} u={[1, 0.6]} w={[0.6, -1]} k={q1} escala={S} />
        <text x={0} y={300} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={36} fill={T} opacity={q1}>Máx. pendiente</text>
        <text x={0} y={342} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.naranja} opacity={q1}>ángulo recto solo en planta</text>
      </Mini>
      <Mini ox={cx + 235} k={k2}>
        {L(p2, lerp(p2, x2, 1.25), l2, AZ, 6)}
        {L(p1, lerp(p1, x1, 1.25), l2, AZ, 6)}
        <Escuadra p={x2} u={[1, -0.8]} w={[-0.8, -1]} k={q2} escala={S} />
        <Escuadra p={x1} u={[1, 0.6]} w={[-0.6, 1]} k={q2} escala={S} />
        <text x={0} y={300} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={36} fill={T} opacity={q2}>Perpendicular</text>
        <text x={0} y={342} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={VERDE} opacity={q2}>ángulo recto en las dos</text>
      </Mini>
    </g>
  );
};

/** Pantalla del portátil: la construcción a escala, con los nombres que «se ponen solos». */
const EnPortatil: React.FC = () => {
  const t = useT();
  const b = crece(t, 31.0, 31.7);
  const nom = crece(t, 32.0, 32.5);
  const s = (p: P2): P2 => [p[0] * 0.42 + 10, p[1] * 0.42];
  const L = (a: P2, c: P2, color: string, w = 5) => <line x1={s(a)[0]} y1={s(a)[1]} x2={s(lerp(a, c, b))[0]} y2={s(lerp(a, c, b))[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  const rot = (p: P2, txt: string, color: string, dx: number, dy: number) => (
    <g opacity={nom}>
      <rect x={s(p)[0] + dx - 30} y={s(p)[1] + dy - 28} width={60} height={38} rx={10} fill={V3.azulClaro} />
      <text x={s(p)[0] + dx} y={s(p)[1] + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={color}>{txt}</text>
    </g>
  );
  return (
    <g>
      {L(NA, A2F, GRIS)}{L(NA, A1F, GRIS)}{L(R2a, R2b, AZ, 4)}{L(R1a, R1b, AZ, 4)}
      {rot(A2F, "α''", V3.gris, -34, 14)}{rot(A1F, "α'", V3.gris, -30, 4)}
      {rot(R2a, "r''", AZ, -30, 10)}{rot(R1a, "r'", AZ, -30, 6)}
    </g>
  );
};

/** Árbol de copa redonda. */
const Arbol: React.FC<{ x: number; e?: number; c?: string }> = ({ x, e = 1, c = "#8fd0bd" }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${G - 60}) scale(${e})`}>
      <rect x={-22} y={-360} width={44} height={360} rx={18} fill="#b7a08c" />
      <g transform={`rotate(${Math.sin(t * 1.1 + x) * 1.5} 0 -360)`}>
        <circle cx={0} cy={-500} r={190} fill={c} />
        <circle cx={-120} cy={-420} r={130} fill={c} />
        <circle cx={130} cy={-430} r={120} fill={c} />
        <circle cx={-40} cy={-560} r={110} fill="#a6dccb" opacity={0.7} />
      </g>
    </g>
  );
};

/** Banco del parque. */
const Banco: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${G - 60})`}>
    {[-150, 150].map((dx) => <rect key={dx} x={dx - 12} y={-150} width={24} height={150} rx={8} fill="#5c6b80" />)}
    <rect x={-210} y={-170} width={420} height={30} rx={10} fill="white" stroke="#dbe6f2" strokeWidth={3} />
    <rect x={-210} y={-270} width={420} height={26} rx={10} fill="white" stroke="#dbe6f2" strokeWidth={3} />
    <rect x={-210} y={-225} width={420} height={26} rx={10} fill="white" stroke="#dbe6f2" strokeWidth={3} />
  </g>
);

/** Farola. */
const Farola: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${G - 60})`}>
    <rect x={-12} y={-700} width={24} height={700} rx={10} fill="#5c6b80" />
    <rect x={-50} y={-760} width={100} height={70} rx={20} fill="white" stroke="#5c6b80" strokeWidth={8} />
    <rect x={-60} y={-776} width={120} height={22} rx={10} fill="#5c6b80" />
  </g>
);

/** Fuente pequeña con chorro que sube y baja. */
const Fuente: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const hh = 150 + Math.sin(t * 3) * 20;
  return (
    <g transform={`translate(${x},${G - 60})`}>
      <path d={`M-10,-120 Q0,${-120 - hh} 10,-120`} fill="none" stroke="#bfe2fd" strokeWidth={14} strokeLinecap="round" />
      <ellipse cx={0} cy={-120} rx={110} ry={22} fill="#bfe2fd" />
      <path d="M-180,-110 L180,-110 L150,0 L-150,0 Z" fill="white" stroke="#dbe6f2" strokeWidth={4} />
      <ellipse cx={0} cy={-110} rx={180} ry={26} fill="#d7ecfd" stroke="#dbe6f2" strokeWidth={4} />
    </g>
  );
};

/** Pájaro sencillo que cruza el cielo. */
const Pajaro: React.FC<{ x0: number; y: number; v: number }> = ({ x0, y, v }) => {
  const t = useT();
  const x = x0 + t * v;
  const ala = Math.sin(t * 8 + x0) * 14;
  return <path d={`M${x - 30},${y - ala} Q${x - 14},${y - 18} ${x},${y} Q${x + 14},${y - 18} ${x + 30},${y - ala}`} fill="none" stroke="#7b8fab" strokeWidth={6} strokeLinecap="round" />;
};

/** Escenario: parque de día en blanco, azul y verdes suaves. */
const Parque: React.FC = () => (
  <g>
    <rect x={-1200} y={-1800} width={9200} height={G + 1800} fill="#e4f2fe" />
    {/* ciudad lejana */}
    {Array.from({ length: 34 }, (_, i) => {
      const hgt = 280 + ((i * 97) % 260);
      return <rect key={i} x={-1200 + i * 270} y={G - 330 - hgt} width={200} height={hgt + 40} rx={10} fill={i % 3 ? "#d2e6f9" : "#c6dcf3"} />;
    })}
    {Array.from({ length: 34 }, (_, i) => (
      Array.from({ length: 3 }, (_, j) => <rect key={`${i}-${j}`} x={-1160 + i * 270} y={G - 300 - 60 - j * 70 - ((i * 97) % 260) * 0.3} width={40} height={30} rx={4} fill="#e9f3fd" />)
    ))}
    {/* colinas y césped */}
    <path d={`M-1200,${G - 300} Q0,${G - 420} 1200,${G - 300} T3600,${G - 300} T6000,${G - 300} T8400,${G - 300} V${G} H-1200 Z`} fill="#cdeadf" />
    <Arbol x={BX - 1000} e={1.05} />
    <Arbol x={BX + 820} e={0.9} c="#9fd7c6" />
    <Farola x={TX - 760} />
    <Arbol x={TX + 820} e={1.1} />
    <Fuente x={(TX + DX) / 2 + 60} />
    <Arbol x={DX + 900} e={0.95} c="#9fd7c6" />
    <Banco x={FIN - 820} />
    <Farola x={FIN + 760} />
    <Arbol x={FIN + 1100} e={1.0} />
    <Pajaro x0={BX - 900} y={120} v={60} />
    <Pajaro x0={BX - 820} y={170} v={60} />
    <Pajaro x0={TX - 600} y={60} v={45} />
    {/* camino */}
    <rect x={-1200} y={G - 70} width={9200} height={1800} fill="#dbe7f3" />
    <rect x={-1200} y={G - 70} width={9200} height={14} fill="#c7d7e8" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-1200 + i * 240} y={G + 150} width={120} height={10} rx={5} fill="#cddbea" />)}
    <rect x={-1200} y={G + 520} width={9200} height={1200} fill="#cdeadf" />
  </g>
);

/** Mesa de picnic con el portátil. */
const Picnic: React.FC = () => (
  <g>
    <path d={`M${DX - 520},${G - 40} L${DX - 380},${G - 330} M${DX + 520},${G - 40} L${DX + 380},${G - 330}`} stroke="#9fb0c5" strokeWidth={30} strokeLinecap="round" />
    <rect x={DX - 660} y={G - 120} width={1320} height={30} rx={12} fill="#e8eef6" />
    <rect x={DX - 640} y={G - 350} width={1280} height={40} rx={14} fill="white" stroke="#dbe6f2" strokeWidth={4} />
    {/* termo y libreta */}
    <g transform={`translate(${DX + 500},${G - 350})`}><rect x={-30} y={-130} width={60} height={130} rx={20} fill={AZ} /><rect x={-34} y={-150} width={68} height={30} rx={10} fill={AZO} /></g>
    <rect x={DX - 600} y={G - 380} width={170} height={30} rx={6} fill={V3.azulMedio} />
  </g>
);

/** Título del segundo 0: tarjeta azul grande sobre el bloc. */
const Titulo: React.FC = () => {
  const t = useT();
  const sal = interpolate(t, [4.0, 4.4], [1, 0], clamp);
  const p = usePop(0, 14);
  if (sal <= 0) return null;
  return (
    <g opacity={sal} transform={`translate(${BX},450) scale(${0.9 + 0.1 * p})`}>
      <rect x={-730} y={-300} width={1460} height={580} rx={50} fill="rgba(20,33,61,0.16)" transform="translate(0,18)" />
      <rect x={-730} y={-300} width={1460} height={580} rx={50} fill={AZ} />
      <rect x={-210} y={-250} width={420} height={70} rx={35} fill="white" />
      <text x={0} y={-202} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={40} fill={AZ}>DIÉDRICO · 3 pasos</text>
      <text x={0} y={-40} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={124} letterSpacing={-3} fill="white">Recta perpendicular</text>
      <text x={0} y={100} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={124} letterSpacing={-3} fill="white">a un plano</text>
      {/* escuadra de ángulo recto */}
      <g transform="translate(560,180)" opacity={0.9}>
        <path d="M-60,40 L60,40 L-60,-80 Z" fill="none" stroke="white" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-60,16 h24 v24" fill="none" stroke="white" strokeWidth={6} />
      </g>
      <text x={0} y={210} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={52} fill="#d6ebfd">por un punto, sin liarte</text>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario, en el banco del parque. */
const Final: React.FC = () => {
  const t = useT();
  const d = 35.2;
  return (
    <g>
      <TarjetaV3 x={FIN} y={300} w={820} h={180} desde={d} radio={90}>
        <rect x={-410} y={-90} width={820} height={180} rx={90} fill="white" stroke={AZ} strokeWidth={8} />
        <path d="M-300,-46 h50 v92 l-25,-22 l-25,22 Z" fill={AZ} />
        <text x={40} y={32} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={92} fill={AZ}>Guárdalo</text>
      </TarjetaV3>
      <TarjetaV3 x={FIN} y={650} w={940} h={440} desde={d + 1.0} fondo={V3.azulClaro} borde={V3.azulMedio}>
        <text x={0} y={-130} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={AZ}>COMENTA</text>
        <text x={0} y={-74} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={54} fill={T}>¿Qué paso te cuesta más?</text>
        {[1, 2, 3].map((n, i) => {
          const k = t < d + 1.8 + i * 0.25 ? 0 : Math.min(1, interpolate(t, [d + 1.8 + i * 0.25, d + 2.05 + i * 0.25], [0, 1.08], clamp));
          return (
            <g key={n} transform={`translate(${-220 + i * 220},70) scale(${k})`}>
              <rect x={-74} y={-74} width={148} height={148} rx={36} fill={i === 2 ? AZ : "white"} />
              <text y={30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={86} fill={i === 2 ? "white" : AZ}>{n}</text>
            </g>
          );
        })}
        <text x={0} y={192} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={38} fill={V3.gris}>…y qué tema quieres para el próximo vídeo</text>
      </TarjetaV3>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  // Nora a la izquierda (explica), Lucía a la derecha (dibuja)
  const xN = tramos(t, [[0, BX - 480], [24.6, BX - 480], [25.6, TX - 560], [30.2, TX - 560], [31.2, DX - 560], [34.4, DX - 560], [35.4, FIN - 300]]);
  const xL = tramos(t, [[0, BX + 480], [24.6, BX + 480], [25.6, TX + 560], [30.2, TX + 560], [31.2, DX + 560], [34.4, DX + 560], [35.4, FIN + 300]]);
  const anda = entre(t, [[24.6, 25.6], [30.2, 31.2], [34.4, 35.4]]);
  const habN = entre(t, [[2.1, 3.9], [7.0, 8.0], [10.6, 12.8], [21.8, 23.4], [27.8, 29.6], [31.8, 33.6], [36.2, 38.8]]);
  const habL = entre(t, [[0.4, 2.0], [5.6, 6.9], [8.0, 8.8], [16.0, 18.4], [20.0, 21.6], [24.2, 24.6], [26.0, 27.6], [33.6, 34.4]]);
  const brazoN = t > 35.4 ? "saludar" : entre(t, [[2.1, 3.9], [7.0, 8.0], [10.0, 14.6], [21.8, 24.4], [26.0, 29.8], [31.6, 33.8]]) ? "señalar" : "abajo";
  const brazoL = t > 35.4 ? "saludar" : entre(t, [[5.8, 7.0], [10.0, 11.6], [15.8, 17.4], [20.2, 21.6]]) ? "señalar" : entre(t, [[0.4, 2.0], [26.0, 27.6]]) ? "pensar" : t > 24.2 && t < 24.6 ? "arriba" : "abajo";
  const cejasL = entre(t, [[0.4, 2.0], [20.0, 21.6], [26.0, 27.6]]) ? "duda" : t > 7.0 && t < 7.9 ? "sorpresa" : "normal";
  return (
    <g>
      <Parque />
      <Bloc cx={BX} cy={LY + 50} w={1160} h={1000}><Construccion /></Bloc>
      <Panel />
      <Picnic />
      <PortatilV3 x={DX} y={G - 350} escala={1.1} desde={30.6} foco="nombres"><EnPortatil /></PortatilV3>
      <PersonajeV3 x={xN} y={G + 40} tipo="nora" mira={1} andando={anda} brazo={brazoN} boca={habN ? "hablando" : "sonrisa"} escala={0.95} />
      <PersonajeV3 x={xL} y={G + 40} tipo="lucia" mira={-1} andando={anda} brazo={brazoL} cejas={cejasL}
        boca={cejasL === "sorpresa" ? "o" : habL ? "hablando" : "sonrisa"} escala={0.95} lleva={t > 5 && t < 24.6 ? "lapiz" : "nada"} />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = G + 230;
  const yE = G + 380;
  const yb = G - 560;
  const cabezaN = (x: number): [number, number] => [x + 40, G - 470];
  const cabezaL = (x: number): [number, number] => [x - 40, G - 470];
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={BX + 330} y={yb} texto={"¿Perpendicular\na un plano?"} desde={0.4} hasta={2.0} cola={cabezaL(BX + 480)} tam={44} />
      <BocadilloV3 x={BX - 330} y={yb} texto={"Tres pasos.\n¿Te atreves?"} desde={2.1} hasta={3.9} cola={cabezaN(BX - 480)} tam={44} tono="azul" />
      <PildoraV3 x={BX} y={G + 300} texto="danidemiguel.com" desde={0.8} hasta={4.4} tam={58} />
      {/* error */}
      <BocadilloV3 x={BX + 330} y={yb} texto={"¿Perpendicular\na la LT?"} desde={5.6} hasta={6.9} cola={cabezaL(BX + 480)} tam={42} tono="rojo" />
      <BocadilloV3 x={BX - 330} y={yb} texto={"No: a las trazas\ndel plano"} desde={7.0} hasta={8.0} cola={cabezaN(BX - 480)} tam={42} />
      <BocadilloV3 x={BX + 330} y={yb} texto="Vale, borro" desde={8.0} hasta={8.8} cola={cabezaL(BX + 480)} tam={42} />
      <EtiquetaV3 x={BX} y={yE} texto="Error típico" sub="perpendicular a la línea de tierra" desde={4.6} hasta={9.2} tono="rojo" tam={50} />
      {/* paso 1 */}
      <PasoV3 n={1} x={BX - 560} y={yP - 60} desde={9.4} hasta={14.8} texto="r'' perpendicular a α''" />
      <EtiquetaV3 x={BX} y={yE - 90} texto="Por P'', en el alzado" sub="ángulo recto con la traza vertical" desde={10.0} hasta={14.8} tam={48} />
      <BocadilloV3 x={BX - 330} y={yb} texto={"Ángulo recto\ncon α''"} desde={12.0} hasta={14.0} cola={cabezaN(BX - 480)} tam={42} tono="azul" />
      {/* paso 2 (zoom abajo) */}
      <PasoV3 n={2} x={BX - 520} y={yP} desde={15.2} hasta={19.4} texto="r' perpendicular a α'" />
      <EtiquetaV3 x={BX} y={yE} texto="Por P', en la planta" sub="cada proyección, a su traza" desde={15.8} hasta={19.4} tam={46} />
      <BocadilloV3 x={BX + 220} y={yb + 40} texto={"Y r' con α'.\n¡Cada una la suya!"} desde={16.0} hasta={18.4} cola={cabezaL(BX + 480)} tam={38} />
      {/* paso 3 */}
      <PasoV3 n={3} x={BX - 560} y={yP} desde={19.8} hasta={24.4} texto="El pie: plano de canto" />
      <BocadilloV3 x={BX + 330} y={yb} texto={"¿Y dónde\npincha el plano?"} desde={20.0} hasta={21.6} cola={cabezaL(BX + 480)} tam={42} />
      <EtiquetaV3 x={BX} y={yE} texto="β'' = r'' · β' perpendicular a la LT" sub="cruces: v'' y h' → i'" desde={20.4} hasta={23.4} tam={42} />
      <BocadilloV3 x={BX - 330} y={yb} texto={"Donde i' corta\na r': ahí está"} desde={21.8} hasta={23.4} cola={cabezaN(BX - 480)} tam={40} tono="azul" />
      <EtiquetaV3 x={BX} y={yE} texto="Pie: I' e I''" sub="I' sobre r' · I'' subiendo a r''" desde={23.5} hasta={24.6} tono="verde" tam={48} />
      <BocadilloV3 x={BX + 330} y={yb} texto="¡Lo tengo!" desde={24.0} hasta={24.6} cola={cabezaL(BX + 480)} tam={44} tono="azul" />
      {/* truco */}
      <PildoraV3 x={TX} y={230} texto="Truco" desde={25.6} hasta={30.2} tam={48} />
      <BocadilloV3 x={TX + 240} y={G - 190} texto={"¿Y la de máxima\npendiente?"} desde={26.0} hasta={27.6} cola={[TX + 470, G - 330]} tam={40} />
      <BocadilloV3 x={TX - 240} y={G - 190} texto={"Esa, perpendicular\nsolo en planta"} desde={27.8} hasta={29.6} cola={[TX - 470, G - 330]} tam={40} tono="azul" />
      <EtiquetaV3 x={TX} y={yE} texto="Máx. pendiente: solo en planta" sub="la perpendicular al plano, en las dos" desde={26.6} hasta={30.2} tono="naranja" tam={44} />
      {/* web */}
      <PildoraV3 x={DX} y={300} texto="danidemiguel.com" desde={30.6} hasta={34.4} tam={64} />
      <BocadilloV3 x={DX - 390} y={G - 970} texto={"Las trazas salen\ncon su nombre"} desde={31.8} hasta={33.6} cola={cabezaN(DX - 560)} tam={40} tono="azul" />
      <BocadilloV3 x={DX + 410} y={G - 970} texto="¡Y gratis!" desde={33.6} hasta={34.4} cola={cabezaL(DX + 560)} tam={42} />
      <EtiquetaV3 x={DX} y={yE} texto="Modo diédrico: nombres" sub="α', α'', r', r'' automáticos, para practicar" desde={31.6} hasta={34.4} tam={50} />
    </g>
  );
};

export const perpendicular_recta_plano: DefVideo = {
  id: "perpendicular_recta_plano",
  estilo: "v3",
  D: [0, 4.4, 9.2, 15.0, 19.6, 24.6, 30.4, 34.6, 39.6],
  destacar: ["perpendicular", "diédrico", "Error", "trazas", "uno", "vertical", "dos", "horizontal", "tres", "canto", "Truco", "pendiente", "danidemiguel", "Guárdalo"],
  fondo: () => "#e4f2fe",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.4, "pop", 0.5], [0.8, "pop", 0.4], [2.1, "pop", 0.5],
    [4.8, "tic", 0.5], [5.4, "pop", 0.4], [5.6, "pop", 0.5], [6.0, "tic", 0.5], [7.0, "pop", 0.5], [8.4, "whoosh", 0.4],
    [9.4, "pop", 0.6], [10.0, "tic", 0.5], [11.8, "ding", 0.5], [12.0, "pop", 0.4],
    [15.2, "pop", 0.6], [15.8, "tic", 0.5], [16.0, "pop", 0.4], [17.4, "ding", 0.5],
    [19.8, "pop", 0.6], [20.0, "pop", 0.4], [20.2, "tic", 0.5], [20.8, "tic", 0.5], [21.6, "pop", 0.4], [22.0, "tic", 0.4], [22.8, "tic", 0.5], [23.5, "ding", 0.6], [24.0, "pop", 0.4],
    [24.6, "whoosh", 0.5], [25.8, "tic", 0.5], [26.0, "pop", 0.4], [27.2, "ding", 0.4], [27.8, "pop", 0.5], [29.2, "ding", 0.5],
    [30.2, "whoosh", 0.5], [30.6, "pop", 0.5], [31.8, "pop", 0.4], [32.0, "ding", 0.5], [33.6, "pop", 0.4],
    [34.4, "whoosh", 0.5], [35.2, "pop", 0.6], [36.2, "pop", 0.5], [37.0, "pop", 0.4], [37.25, "pop", 0.4], [37.5, "pop", 0.4],
  ],
  pasos: [[24.6, 25.6], [30.2, 31.2], [34.4, 35.4]],
};
