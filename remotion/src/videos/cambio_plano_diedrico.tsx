import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, EtiquetaV3, FUENTE_V3, PasoV3, PersonajeV3, PildoraV3, PortatilV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// GUÍA v3 (1-ene-2027): cambio de plano vertical en diédrico.
// Escenario: estudio de arquitectura luminoso (ventanales con la ciudad, maquetas blancas en peanas, lámparas de brazo,
// barra con planos enrollados). La construcción va en un ROLLO DE PAPEL grande colgado de una barra; el truco en un
// tablero de pared con chinchetas; la web en la mesa del estudio. Personajes: Marco le enseña a Hugo, que llega con la
// carpeta, se equivoca (quiere llevar el alejamiento) y al final lo saca.
// Frases (diseño): 0 gancho (cartel que se desenrolla) · 3.6 error (alejamiento en rojo / cota en azul) · 8.6 PASO 1
// nueva LT₁ · 13.4 PASO 2 perpendicular por P' · 18.0 PASO 3 llevar la cota → P₁'' · 24.0 truco (LT₁ ∥ r' → r₁'' en VM)
// · 29.8 web (portátil, modo diédrico, foco LT) · 35.8 guárdalo + comenta · 41.0 cierre
// Construcción (coordenadas de la lámina, LT en y = 0, cota hacia arriba = y negativa):
// P'' = (−160, −150) (cota 150), P' = (−160, 120). LT₁ con dirección d = (0.8, −0.6) y normal n = (0.6, 0.8) (hacia
// el nuevo alzado); pie F = P' + 90·n = (−106, 192); P₁'' = F + 150·n = (−16, 312) (misma cota, al otro lado de LT₁).
// Truco: A' = (−200, 150), B' = (150, 60), cotas 60 y 200; LT₁ ∥ r' a 60 por debajo; A₁'' = A' + 120·n, B₁'' = B' + 260·n;
// |A₁''B₁''| = √(361,4² + 140²) = verdadera magnitud.
const G = 1400; // suelo (pies)
const BX = 1400; // rollo grande
const OY = 670; // línea de tierra del rollo (mundo)
const TX = 3050; // tablero del truco
const DX = 4650; // mesa con el portátil
const FIN = 6150;
const K = 1.2;
const T = V3.tinta;
const AZ = V3.azul;
const AZO = V3.azulOscuro;
const GRIS = "#9aa4b5";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k];
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);

// rollo
const E = (p: P2): P2 => [p[0] * K, p[1] * K];
const DL: P2 = [0.8, -0.6];
const NL: P2 = [0.6, 0.8];
const P2v: P2 = [-160, -150];
const P1: P2 = [-160, 120];
const P0: P2 = [-160, 0];
const F = add(P1, NL, 90);
const PN = add(F, NL, 150);
const L1a = add(F, DL, -225);
const L1b = add(F, DL, 270);

// truco
const KT = 1.0;
const TY = 684;
const A1: P2 = [-200, 150];
const B1: P2 = [150, 60];
const A2: P2 = [-200, -60];
const B2: P2 = [150, -200];
const lr = Math.hypot(350, -90);
const DR: P2 = [350 / lr, -90 / lr];
const NR: P2 = [90 / lr, 350 / lr];
const AN = add(A1, NR, 120);
const BN = add(B1, NR, 260);
const T1a = add(add(A1, NR, 60), DR, -110);
const T1b = add(add(B1, NR, 60), DR, 130);

const camara = (t: number) => {
  const x = tramos(t, [[0, BX], [13.4, BX], [14.0, BX], [23.4, BX], [25.0, TX], [29.8, TX], [30.8, DX], [35.8, DX], [36.8, FIN]]);
  const y = tramos(t, [[0, 700], [3.4, 760], [4.0, 780], [13.4, 780], [14.0, 760], [23.4, 760], [25.0, 840], [29.8, 840], [30.8, 880], [35.8, 880], [36.8, 820]]);
  const s = tramos(t, [[0, 0.6], [3.4, 0.72], [4.0, 0.82], [13.4, 0.83], [14.0, 1.0], [23.4, 1.02], [25.0, 0.86], [29.8, 0.87], [30.8, 0.84], [35.8, 0.86], [36.8, 0.84], [41.0, 0.86]]);
  return { x, y, s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number; e?: (p: P2) => P2 }> = ({ a, b, p = 1, color = GRIS, w = 5, dash, o = 1, e = E }) => {
  if (p <= 0 || o <= 0) return null;
  const A = e(a), B = e(lerp(a, b, p));
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Nombre: React.FC<{ p: P2; s: string; color: string; dx?: number; dy?: number; k?: number; e?: (p: P2) => P2; tam?: number }> = ({ p, s, color, dx = 0, dy = -24, k = 1, e = E, tam = 44 }) => {
  if (k <= 0) return null;
  const [x, y] = e(p);
  return <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={tam} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;
};

const Pto: React.FC<{ p: P2; k?: number; color?: string; e?: (p: P2) => P2 }> = ({ p, k = 1, color = AZ, e = E }) => {
  if (k <= 0) return null;
  const [x, y] = e(p);
  return <circle cx={x} cy={y} r={11 * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;
};

const Anillo: React.FC<{ p: P2; k: number }> = ({ p, k }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={30 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.85} stroke={AZ} strokeWidth={4} />;
};

/** Cota de medida vertical (con topes) a la izquierda de la referencia. */
const Medida: React.FC<{ a: P2; b: P2; dx: number; color: string; texto: string; k: number; o?: number }> = ({ a, b, dx, color, texto, k, o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const A = E([a[0] + dx, a[1]]), B = E(lerp([a[0] + dx, a[1]], [b[0] + dx, b[1]], k));
  const M = E([a[0] + dx, (a[1] + b[1]) / 2]);
  return (
    <g opacity={o}>
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${A[0] - 16},${A[1]} h32 M${B[0] - 16},${B[1]} h32`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <text x={M[0] + 26} y={M[1] + 14} textAnchor="start" fontFamily={FUENTE_V3} fontWeight={800} fontSize={40} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={k}>{texto}</text>
    </g>
  );
};

/** La construcción en el rollo, en el orden de la voz. */
const Construccion: React.FC = () => {
  const t = useT();
  const base = crece(t, 3.8, 4.4);
  const ale = crece(t, 4.8, 5.6);
  const aleO = 1 - crece(t, 7.9, 8.4);
  const cota = crece(t, 6.8, 7.5);
  const lt1 = crece(t, 9.4, 10.6);
  const perp = crece(t, 14.2, 15.4);
  const rect = crece(t, 15.6, 16.0);
  const lleva = crece(t, 19.4, 20.8);
  const arco = crece(t, 20.6, 21.1);
  const pn = crece(t, 21.2, 21.6);
  const fin = crece(t, 22.2, 22.8);
  const Fw = E(F);
  const q = 18;
  const c1 = E(add(F, DL, q)), c2 = E(add(add(F, DL, q), NL, -q)), c3 = E(add(F, NL, -q));
  const ang = Math.atan2(NL[1], NL[0]);
  const arcP = (a: number): P2 => [Fw[0] + 150 * K * Math.cos(a), Fw[1] + 150 * K * Math.sin(a)];
  const a0 = arcP(ang - 0.22), a1 = arcP(ang + 0.22);
  return (
    <g transform={`translate(${BX},${OY})`}>
      {/* LT original */}
      <line x1={-340 * K} y1={0} x2={345 * K} y2={0} stroke={T} strokeWidth={6} />
      <path d={`M${-340 * K},14 h40 M${345 * K - 40},14 h40`} stroke={T} strokeWidth={5} />
      <text x={345 * K - 10} y={-20} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={40} fill={T}>LT</text>
      <Seg a={P2v} b={P1} p={base} color="#c3ccd9" w={3} dash="6 9" />
      <Pto p={P2v} k={base} color={T} />
      <Pto p={P1} k={base} color={T} />
      <Nombre p={P2v} s="P''" color={T} dx={50} dy={-14} k={base} />
      <Nombre p={P1} s="P'" color={T} dx={-44} dy={14} k={base} />
      {/* error: el alejamiento (rojo) frente a la cota (azul) */}
      <Medida a={P1} b={P0} dx={44} color={V3.rojo} texto="alejamiento" k={ale} o={aleO} />
      <Medida a={P2v} b={P0} dx={44} color={AZ} texto="cota" k={cota} />
      {/* paso 1: nueva línea de tierra */}
      <Seg a={L1a} b={L1b} p={lt1} color={T} w={6} />
      {lt1 >= 1 && (() => {
        const m1 = E(add(L1a, NL, -12)), m2 = E(add(add(L1a, DL, 34), NL, -12));
        const m3 = E(add(add(L1b, DL, -34), NL, -12)), m4 = E(add(L1b, NL, -12));
        return <path d={`M${m1[0]},${m1[1]} L${m2[0]},${m2[1]} M${m3[0]},${m3[1]} L${m4[0]},${m4[1]}`} stroke={T} strokeWidth={5} />;
      })()}
      <Nombre p={L1a} s="LT₁" color={T} dx={-10} dy={56} k={crece(t, 10.4, 10.8)} />
      <Anillo p={P1} k={crece(t, 11.2, 11.6) * (1 - crece(t, 13.0, 13.4))} />
      {crece(t, 11.2, 11.6) > 0 && <Pto p={P1} color={T} />}
      {/* paso 2: perpendicular por P' */}
      <Seg a={P1} b={add(PN, NL, 40)} p={perp} color={V3.gris} w={4} dash="10 9" />
      {rect > 0 && <path d={`M${c1[0]},${c1[1]} L${c2[0]},${c2[1]} L${c3[0]},${c3[1]}`} fill="none" stroke={AZ} strokeWidth={4} opacity={rect} />}
      <Pto p={F} k={rect} color={V3.gris} />
      {/* paso 3: llevar la cota */}
      <Seg a={F} b={PN} p={lleva} color={AZ} w={9} />
      {arco > 0 && <path d={`M${a0[0]},${a0[1]} A${150 * K},${150 * K} 0 0 1 ${a1[0]},${a1[1]}`} fill="none" stroke={AZ} strokeWidth={4} opacity={arco} />}
      <Nombre p={lerp(F, PN, 0.5)} s="cota" color={AZ} dx={70} dy={0} k={crece(t, 20.2, 20.6)} tam={38} />
      <Pto p={PN} k={pn} color={AZ} />
      <Nombre p={PN} s="P₁''" color={AZ} dx={96} dy={30} k={pn} />
      {fin > 0 && (() => {
        const [x, y] = E(PN);
        return <circle cx={x} cy={y} r={46} fill="none" stroke={V3.verde} strokeWidth={6} opacity={fin} />;
      })()}
    </g>
  );
};

/** Rollo de papel colgado de una barra (soporte de la construcción). */
const Rollo: React.FC<{ cx: number; top: number; w: number; h: number; children?: React.ReactNode }> = ({ cx, top, w, h, children }) => {
  const t = useT();
  const mece = Math.sin(t * 1.1) * 1.2;
  return (
    <g>
      <rect x={cx - w / 2 - 120} y={top - 46} width={w + 240} height={26} rx={13} fill="#b9c7d8" />
      {[-w / 2 - 100, w / 2 + 100].map((dx) => <rect key={dx} x={cx + dx - 14} y={top - 120} width={28} height={90} rx={10} fill="#b9c7d8" />)}
      <g transform={`rotate(${mece * 0.2} ${cx} ${top})`}>
        <rect x={cx - w / 2 - 40} y={top - 40} width={w + 80} height={52} rx={26} fill={V3.azul} />
        <rect x={cx - w / 2} y={top + 14} width={w} height={h} fill="rgba(20,33,61,0.08)" transform="translate(0,14)" />
        <rect x={cx - w / 2} y={top} width={w} height={h} fill="white" />
        {Array.from({ length: Math.floor(w / 60) }, (_, i) => <line key={i} x1={cx - w / 2 + 30 + i * 60} y1={top + 10} x2={cx - w / 2 + 30 + i * 60} y2={top + h - 10} stroke="#eef4fb" strokeWidth={3} />)}
        {Array.from({ length: Math.floor(h / 60) }, (_, i) => <line key={i} x1={cx - w / 2 + 10} y1={top + 30 + i * 60} x2={cx + w / 2 - 10} y2={top + 30 + i * 60} stroke="#eef4fb" strokeWidth={3} />)}
        <rect x={cx - w / 2 - 30} y={top + h - 10} width={w + 60} height={40} rx={20} fill={V3.azulOscuro} />
        {children}
      </g>
    </g>
  );
};

/** Tablero de pared con chinchetas: el truco (LT₁ paralela a r' → r₁'' en verdadera magnitud). */
const Truco: React.FC = () => {
  const t = useT();
  const e = (p: P2): P2 => [TX + p[0] * KT, TY + p[1] * KT];
  const base = crece(t, 25.0, 25.6);
  const lt1 = crece(t, 25.9, 26.8);
  const ref = crece(t, 26.9, 27.5);
  const r1 = crece(t, 27.6, 28.5);
  const vm = crece(t, 28.5, 28.9);
  const cy = 740, w = 920, h = 720;
  return (
    <g>
      <rect x={TX - w / 2 - 20} y={cy - h / 2 - 20 + 12} width={w + 40} height={h + 40} rx={22} fill="rgba(20,33,61,0.10)" />
      <rect x={TX - w / 2 - 20} y={cy - h / 2 - 20} width={w + 40} height={h + 40} rx={22} fill={V3.azulMedio} />
      <rect x={TX - w / 2} y={cy - h / 2} width={w} height={h} rx={10} fill="white" />
      {[[-w / 2 + 30, -h / 2 + 30], [w / 2 - 30, -h / 2 + 30], [-w / 2 + 30, h / 2 - 30], [w / 2 - 30, h / 2 - 30]].map(([dx, dy], i) => (
        <g key={i}><circle cx={TX + dx} cy={cy + dy + 4} r={14} fill="rgba(20,33,61,0.15)" /><circle cx={TX + dx} cy={cy + dy} r={14} fill={i % 2 ? AZ : AZO} /></g>
      ))}
      <line x1={TX - 380} y1={TY} x2={TX + 380} y2={TY} stroke={T} strokeWidth={5} />
      <text x={TX + 380} y={TY - 16} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={34} fill={T}>LT</text>
      <Seg a={A2} b={B2} p={base} color={AZO} w={6} e={e} />
      <Seg a={A1} b={B1} p={base} color={AZO} w={6} e={e} />
      <Seg a={A2} b={A1} p={base} color="#c3ccd9" w={3} dash="6 9" e={e} />
      <Seg a={B2} b={B1} p={base} color="#c3ccd9" w={3} dash="6 9" e={e} />
      <Nombre p={B2} s="r''" color={AZO} dx={44} dy={0} k={base} e={e} tam={38} />
      <Nombre p={A1} s="r'" color={AZO} dx={-36} dy={-8} k={base} e={e} tam={38} />
      <Seg a={T1a} b={T1b} p={lt1} color={T} w={5} e={e} />
      <Nombre p={T1b} s="LT₁" color={T} dx={20} dy={-20} k={lt1} e={e} tam={36} />
      <Seg a={A1} b={AN} p={ref} color={V3.gris} w={3} dash="8 8" e={e} />
      <Seg a={B1} b={BN} p={ref} color={V3.gris} w={3} dash="8 8" e={e} />
      <Seg a={AN} b={BN} p={r1} color={AZ} w={9} e={e} />
      <Nombre p={BN} s="r₁''" color={AZ} dx={20} dy={50} k={r1} e={e} tam={38} />
      {vm > 0 && (() => {
        const [x, y] = e(lerp(AN, BN, 0.5));
        return (
          <g opacity={vm} transform={`translate(${x},${y + 70})`}>
            <rect x={-60} y={-30} width={120} height={56} rx={28} fill={V3.verde} />
            <text y={12} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={34} fill="white">VM</text>
          </g>
        );
      })()}
    </g>
  );
};

/** Pantalla del portátil: LT automática y el punto con sus nombres. */
const EnPortatil: React.FC = () => {
  const t = useT();
  const k = crece(t, 31.0, 31.5);
  const nom = crece(t, 31.8, 32.2);
  const rot = (x: number, y: number, txt: string) => (
    <g opacity={nom}>
      <rect x={x - 32} y={y - 28} width={64} height={38} rx={10} fill={V3.azulClaro} />
      <text x={x} y={y} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={AZ}>{txt}</text>
    </g>
  );
  return (
    <g opacity={k}>
      <line x1={-80} y1={-90} x2={-80} y2={80} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="6 8" />
      <circle cx={-80} cy={-90} r={9} fill={T} />
      <circle cx={-80} cy={80} r={9} fill={T} />
      {rot(-30, -86, "P''")}{rot(-34, 92, "P'")}
      <g opacity={nom}>
        <rect x={190} y={-46} width={80} height={38} rx={10} fill={V3.azulClaro} />
        <text x={230} y={-18} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={AZ}>LT</text>
      </g>
    </g>
  );
};

/** Ventanal con la ciudad de fondo. */
const Ventanal: React.FC<{ x: number; w?: number }> = ({ x, w = 900 }) => {
  const t = useT();
  const id = `vc${x}`;
  return (
    <g>
      <rect x={x - w / 2 - 24} y={-220} width={w + 48} height={900} rx={20} fill="white" />
      <clipPath id={id}><rect x={x - w / 2} y={-196} width={w} height={852} rx={10} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x - w / 2} y={-196} width={w} height={852} fill="#d6ecfd" />
        {[0, 1].map((i) => {
          const cx = x - w / 2 - 150 + ((t * 14 + i * 480 + x * 0.3) % (w + 300));
          return <g key={i} fill="white"><ellipse cx={cx} cy={-60 + i * 160} rx={100} ry={34} /><ellipse cx={cx + 56} cy={-82 + i * 160} rx={64} ry={40} /></g>;
        })}
        {Array.from({ length: 9 }, (_, i) => {
          const bh = 200 + ((i * 97 + x) % 260);
          const bx = x - w / 2 + i * (w / 8) - 30;
          return (
            <g key={i}>
              <rect x={bx} y={656 - bh} width={w / 8 - 14} height={bh} fill={i % 2 ? "#b7d9f7" : "#c7e2fa"} />
              {Array.from({ length: Math.floor(bh / 70) }, (_, j) => <rect key={j} x={bx + 16} y={656 - bh + 24 + j * 70} width={w / 8 - 46} height={22} rx={4} fill="#e3f1fd" />)}
            </g>
          );
        })}
      </g>
      {[1, 2].map((i) => <rect key={i} x={x - w / 2 + (w / 3) * i - 8} y={-196} width={16} height={852} fill="white" />)}
      <rect x={x - w / 2 - 40} y={660} width={w + 80} height={28} rx={10} fill="white" />
    </g>
  );
};

/** Maqueta blanca sobre peana. */
const Maqueta: React.FC<{ x: number; v?: number }> = ({ x, v = 0 }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={-150} y={-420} width={300} height={420} fill="white" />
    <rect x={-150} y={-420} width={300} height={22} fill="#eef4fb" />
    <g transform="translate(0,-420)">
      {v === 0 ? (
        <g>
          <rect x={-110} y={-170} width={90} height={170} fill="#f7fafd" stroke="#dbe6f2" strokeWidth={3} />
          <rect x={-10} y={-250} width={70} height={250} fill="white" stroke="#dbe6f2" strokeWidth={3} />
          <rect x={60} y={-110} width={60} height={110} fill={V3.azulClaro} stroke="#dbe6f2" strokeWidth={3} />
        </g>
      ) : (
        <g>
          <path d="M-120,0 L-120,-120 L0,-200 L120,-120 L120,0 Z" fill="white" stroke="#dbe6f2" strokeWidth={3} />
          <rect x={-30} y={-80} width={60} height={80} fill={V3.azulClaro} />
        </g>
      )}
    </g>
  </g>
);

/** Lámpara de brazo (de mesa de dibujo) en la pared. */
const Lampara: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-20} y={-30} width={40} height={60} rx={10} fill="#b9c7d8" />
    <path d="M0,0 L110,-90 L210,-10" fill="none" stroke="#b9c7d8" strokeWidth={14} strokeLinecap="round" />
    <path d="M180,-30 L260,-40 L250,40 Z" fill={V3.azul} />
  </g>
);

/** Barra con planos enrollados en la pared. */
const Planos: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},380)`}>
    <rect x={-260} y={-10} width={520} height={20} rx={10} fill="#b9c7d8" />
    {Array.from({ length: 7 }, (_, i) => (
      <g key={i} transform={`translate(${-220 + i * 72},0) rotate(${(i % 3) * 4 - 4})`}>
        <rect x={-22} y={-10} width={44} height={260} rx={22} fill={[V3.azulClaro, "white", "#cfe0f3"][i % 3]} stroke="#dbe6f2" strokeWidth={3} />
        <ellipse cx={0} cy={250} rx={22} ry={10} fill="#e3edf8" />
      </g>
    ))}
  </g>
);

/** Escenario: estudio de arquitectura luminoso. */
const Estudio: React.FC = () => (
  <g>
    <rect x={-1200} y={-1600} width={9000} height={G + 1600} fill="#eef5fd" />
    <rect x={-1200} y={G - 380} width={9000} height={320} fill="#e2eefb" />
    <rect x={-1200} y={G - 390} width={9000} height={14} fill="#d2e3f5" />
    <Ventanal x={-50} w={760} />
    <Planos x={2230} />
    <Lampara x={2080} y={880} />
    <Ventanal x={3850} w={800} />
    <Planos x={5450} />
    <Ventanal x={6950} w={760} />
    {/* suelo de baldosas grandes */}
    <rect x={-1200} y={G - 60} width={9000} height={1600} fill="#dce8f4" />
    {Array.from({ length: 50 }, (_, i) => <line key={i} x1={-1200 + i * 200} y1={G - 60} x2={-1200 + i * 200 - 120} y2={G + 1400} stroke="#cfdeee" strokeWidth={5} />)}
    {Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1={-1200} y1={G - 60 + i * 150} x2={7800} y2={G - 60 + i * 150} stroke="#cfdeee" strokeWidth={5} />)}
    <rect x={-1200} y={G - 60} width={9000} height={10} fill="#c3d6ea" />
    <Maqueta x={BX - 920} v={0} />
    <Maqueta x={TX + 830} v={1} />
    <Maqueta x={FIN + 860} v={0} />
  </g>
);

/** Mesa del estudio con el portátil. */
const Mesa: React.FC = () => (
  <g>
    <rect x={DX - 620} y={G - 330} width={1240} height={36} rx={14} fill="white" />
    <rect x={DX - 620} y={G - 300} width={1240} height={14} fill="#dbe6f2" />
    {[-560, 560].map((dx) => <rect key={dx} x={DX + dx - 16} y={G - 290} width={32} height={260} rx={10} fill="#b9c7d8" />)}
    <g transform={`translate(${DX + 460},${G - 330})`}>
      <rect x={-60} y={-30} width={120} height={30} rx={8} fill={V3.azulOscuro} />
      <rect x={-50} y={-60} width={100} height={30} rx={8} fill="white" stroke="#dbe6f2" strokeWidth={3} />
      <rect x={-8} y={-150} width={16} height={90} rx={4} fill="#ffd43b" transform="rotate(12 0 -60)" />
    </g>
    <g transform={`translate(${DX - 480},${G - 330})`}>
      <rect x={-30} y={-220} width={60} height={220} rx={30} fill={V3.azulClaro} stroke="#dbe6f2" strokeWidth={3} />
      <rect x={30} y={-180} width={60} height={180} rx={30} fill="white" stroke="#dbe6f2" strokeWidth={3} />
    </g>
  </g>
);

/** Título del segundo 0: cartel que se desenrolla desde la barra del rollo. */
const Titulo: React.FC = () => {
  const t = useT();
  const baja = interpolate(t, [0, 0.6], [0.05, 1], clamp);
  const txt = interpolate(t, [0.35, 0.7], [0, 1], clamp);
  const sal = interpolate(t, [3.2, 3.6], [1, 0], clamp);
  const p = usePop(0.3, 14);
  if (sal <= 0) return null;
  const top = 100, H = 620;
  return (
    <g opacity={sal}>
      <rect x={BX - 760} y={top + 16} width={1520} height={H * baja} rx={30} fill="rgba(20,33,61,0.14)" />
      <rect x={BX - 760} y={top} width={1520} height={H * baja} rx={30} fill="white" stroke={V3.linea} strokeWidth={4} />
      <rect x={BX - 790} y={top - 30} width={1580} height={56} rx={28} fill={AZO} />
      <rect x={BX - 790} y={top + H * baja - 30} width={1580} height={56} rx={28} fill={AZ} />
      <g opacity={txt} transform={`translate(${BX},${top + 330}) scale(${0.9 + 0.1 * p})`}>
        <rect x={-140} y={-220} width={280} height={66} rx={33} fill={V3.azulClaro} />
        <text x={0} y={-174} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={42} fill={AZ}>DIÉDRICO</text>
        <text x={0} y={0} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={156} letterSpacing={-3} fill={T}>Cambio de plano</text>
        <text x={0} y={120} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={66} fill={V3.gris}>sin perderte, en 3 pasos</text>
      </g>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario. */
const Final: React.FC = () => {
  const t = useT();
  const d = 36.6;
  return (
    <g>
      <TarjetaV3 x={FIN} y={330} w={880} h={200} desde={d} radio={100} fondo={AZO} borde={AZO}>
        <path d="M-330,-50 h56 v100 l-28,-24 l-28,24 Z" fill="white" />
        <text x={40} y={34} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={96} fill="white">Guárdalo</text>
      </TarjetaV3>
      <TarjetaV3 x={FIN} y={690} w={960} h={440} desde={d + 1.0}>
        <text x={0} y={-130} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={V3.gris}>COMENTA</text>
        <text x={0} y={-74} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={54} fill={T}>¿Qué paso te cuesta más?</text>
        {[1, 2, 3].map((n, i) => {
          const k = t < d + 1.8 + i * 0.25 ? 0 : Math.min(1, interpolate(t, [d + 1.8 + i * 0.25, d + 2.05 + i * 0.25], [0, 1.08], clamp));
          return (
            <g key={n} transform={`translate(${-230 + i * 230},70) scale(${k})`}>
              <rect x={-80} y={-70} width={160} height={140} rx={34} fill={i === 2 ? AZ : V3.azulClaro} />
              <text y={30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={86} fill={i === 2 ? "white" : AZ}>{n}</text>
            </g>
          );
        })}
        <text x={0} y={190} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={38} fill={V3.gris}>…y qué tema quieres para el próximo vídeo</text>
      </TarjetaV3>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xH = tramos(t, [[0, BX - 520], [24.0, BX - 520], [25.0, TX - 560], [29.8, TX - 560], [30.8, DX + 560], [35.8, DX + 560], [36.8, FIN + 300]]);
  const xM = tramos(t, [[0, BX + 520], [24.0, BX + 520], [25.0, TX + 560], [29.8, TX + 560], [30.8, DX - 560], [35.8, DX - 560], [36.8, FIN - 300]]);
  const anda = entre(t, [[24.0, 25.0], [29.8, 30.8], [35.8, 36.8]]);
  // en la mesa se cruzan: Marco a la izquierda (mira a la derecha), Hugo a la derecha
  const mirH: 1 | -1 = t > 30.8 && !anda ? -1 : 1;
  const mirM: 1 | -1 = anda || t > 30.8 ? 1 : -1;
  const habH = entre(t, [[0.5, 2.0], [4.6, 6.4], [22.6, 23.6], [25.2, 26.6], [33.8, 35.4]]);
  const habM = entre(t, [[2.0, 3.4], [6.6, 8.2], [9.2, 12.8], [13.8, 17.6], [18.4, 22.4], [27.8, 29.6], [31.0, 33.6], [37.2, 40.4]]);
  const brazoM = t > 36.8 ? "saludar" : entre(t, [[2.0, 3.4], [6.8, 8.2], [9.4, 12.8], [14.0, 17.6], [18.6, 22.2], [27.6, 29.6], [31.2, 33.6]]) ? "señalar" : "abajo";
  const brazoH = t > 36.8 ? "saludar" : entre(t, [[0.5, 2.0], [25.2, 26.6]]) ? "pensar" : entre(t, [[4.6, 6.4]]) ? "señalar" : entre(t, [[22.6, 23.6]]) ? "arriba" : "abajo";
  const cejasH = entre(t, [[0.5, 2.0], [25.2, 26.6]]) ? "duda" : entre(t, [[7.0, 7.9], [33.8, 34.6]]) ? "sorpresa" : "normal";
  return (
    <g>
      <Estudio />
      <Rollo cx={BX} top={160} w={1100} h={1040}><Construccion /></Rollo>
      <Truco />
      <Mesa />
      <PortatilV3 x={DX} y={G - 330} escala={0.92} desde={30.2} foco="lt"><EnPortatil /></PortatilV3>
      <PersonajeV3 x={xM} y={G + 40} tipo="marco" mira={mirM} andando={anda} brazo={brazoM} boca={habM ? "hablando" : "sonrisa"} escala={0.95} />
      <PersonajeV3 x={xH} y={G + 40} tipo="hugo" mira={mirH} andando={anda} brazo={brazoH} cejas={cejasH}
        boca={cejasH === "sorpresa" ? "o" : habH ? "hablando" : "sonrisa"} escala={0.95} lleva={t < 4.4 ? "carpeta" : t < 8.4 ? "lapiz" : "nada"} />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = G + 230;
  const yE = G + 380;
  const cabH = (x: number): [number, number] => [x + 40, G - 470];
  const cabM = (x: number): [number, number] => [x - 40, G - 470];
  const hL = BX - 520, mR = BX + 520;
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={hL - 60} y={G - 700} texto={"¿Cambio de plano?\nMe pierdo"} desde={0.5} hasta={2.0} cola={cabH(hL)} tam={42} />
      <BocadilloV3 x={mR + 40} y={G - 700} texto={"Tres pasos. ¡Ven!"} desde={2.0} hasta={3.5} cola={cabM(mR)} tam={44} tono="azul" />
      <PildoraV3 x={BX} y={G + 300} texto="danidemiguel.com" desde={0.8} hasta={3.8} tam={58} />
      {/* error */}
      <BocadilloV3 x={hL + 40} y={G - 830} texto={"¿Llevo el\nalejamiento?"} desde={4.8} hasta={6.5} cola={cabH(hL)} tam={40} tono="rojo" />
      <BocadilloV3 x={mR - 20} y={G - 830} texto={"No: se conserva\nla cota"} desde={6.6} hasta={8.4} cola={cabM(mR)} tam={40} tono="azul" />
      <EtiquetaV3 x={BX} y={yE} texto="Error típico" sub="llevar el alejamiento: se conserva la cota" desde={4.6} hasta={8.6} tono="rojo" tam={50} />
      {/* paso 1 */}
      <PasoV3 n={1} x={BX - 560} y={yP} desde={8.8} hasta={13.2} texto="Nueva línea de tierra" />
      <EtiquetaV3 x={BX} y={yE} texto="LT₁ donde la necesites" sub="cambias el plano vertical" desde={9.8} hasta={11.2} tam={48} />
      <EtiquetaV3 x={BX} y={yE} texto="P' no se mueve" sub="la planta es la misma" desde={11.2} hasta={13.2} tam={48} />
      {/* paso 2 (zoom) */}
      <PasoV3 n={2} x={BX - 520} y={yP - 140} desde={13.6} hasta={17.8} texto="Perpendicular por P'" />
      <EtiquetaV3 x={BX + 40} y={yE - 180} texto="Perpendicular a LT₁" sub="pasando por P'" desde={15.2} hasta={17.8} tam={46} />
      {/* paso 3 (zoom) */}
      <PasoV3 n={3} x={BX - 520} y={yP - 140} desde={18.2} hasta={23.4} texto="Lleva la cota" />
      <EtiquetaV3 x={BX + 40} y={yE - 180} texto="Misma cota, desde LT₁" sub="al otro lado de LT₁" desde={19.2} hasta={22.2} tam={46} />
      <EtiquetaV3 x={BX + 40} y={yE - 180} texto="Listo: P₁''" sub="el nuevo alzado de P" desde={22.2} hasta={23.6} tono="verde" tam={48} />
      <BocadilloV3 x={hL + 20} y={G - 830} texto="¡Sale!" desde={22.6} hasta={23.8} cola={cabH(hL)} tam={46} tono="azul" />
      {/* truco */}
      <PildoraV3 x={TX} y={300} texto="Truco" desde={24.8} hasta={29.8} tam={48} />
      <BocadilloV3 x={TX - 400} y={G - 780} texto={"¿Y esto\npara qué sirve?"} desde={25.2} hasta={26.8} cola={cabH(TX - 560)} tam={40} />
      <BocadilloV3 x={TX + 400} y={G - 780} texto={"Verdadera\nmagnitud"} desde={27.8} hasta={29.8} cola={cabM(TX + 560)} tam={42} tono="azul" />
      <EtiquetaV3 x={TX} y={yE} texto="LT₁ paralela a r'" sub="r queda frontal: r₁'' en verdadera magnitud" desde={26.0} hasta={29.8} tono="naranja" tam={46} />
      {/* web */}
      <PildoraV3 x={DX} y={300} texto="danidemiguel.com" desde={30.2} hasta={35.8} tam={64} />
      <BocadilloV3 x={DX - 380} y={G - 820} texto={"Practícalo en el\nmodo diédrico"} desde={31.0} hasta={33.6} cola={[DX - 520, G - 470]} tam={40} tono="azul" />
      <BocadilloV3 x={DX + 400} y={G - 820} texto="¿Y es gratis?" desde={33.8} hasta={35.6} cola={[DX + 520, G - 470]} tam={42} />
      <EtiquetaV3 x={DX} y={yE} texto="Línea de tierra automática" sub="para practicar cambios de plano" desde={31.4} hasta={35.8} tam={50} />
    </g>
  );
};

export const cambio_plano_diedrico: DefVideo = {
  id: "cambio_plano_diedrico",
  estilo: "v3",
  D: [0, 3.6, 8.6, 13.4, 18.0, 24.0, 29.8, 35.8, 41.0],
  destacar: ["Cambio", "plano", "diédrico", "Error", "alejamiento", "cota", "uno", "dos", "tres", "perpendicular", "Truco", "magnitud", "danidemiguel", "Guárdalo"],
  fondo: () => "#eef5fd",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.5, "pop", 0.5], [0.8, "pop", 0.4], [2.0, "pop", 0.5],
    [3.8, "tic", 0.5], [4.6, "pop", 0.5], [4.8, "tic", 0.5], [6.6, "pop", 0.5], [6.8, "tic", 0.5], [7.9, "whoosh", 0.4],
    [8.8, "pop", 0.6], [9.4, "tic", 0.5], [10.6, "ding", 0.5], [11.2, "pop", 0.4],
    [13.6, "pop", 0.6], [14.2, "tic", 0.5], [15.6, "ding", 0.5],
    [18.2, "pop", 0.6], [19.4, "tic", 0.5], [20.6, "tic", 0.4], [21.2, "ding", 0.5], [22.2, "ding", 0.6], [22.6, "pop", 0.4],
    [24.0, "whoosh", 0.5], [24.8, "pop", 0.5], [25.2, "pop", 0.4], [25.9, "tic", 0.5], [26.9, "tic", 0.4], [27.6, "tic", 0.5], [28.5, "ding", 0.5],
    [29.8, "whoosh", 0.5], [30.2, "pop", 0.5], [31.0, "pop", 0.4], [31.8, "ding", 0.5], [33.8, "pop", 0.4],
    [35.8, "whoosh", 0.5], [36.6, "pop", 0.6], [37.6, "pop", 0.5], [38.4, "pop", 0.4], [38.65, "pop", 0.4], [38.9, "pop", 0.4],
  ],
  pasos: [[24.0, 25.0], [29.8, 30.8], [35.8, 36.8]],
};
