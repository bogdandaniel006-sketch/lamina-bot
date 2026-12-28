import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, EtiquetaV3, FUENTE_V3, MovilV3, PasoV3, PersonajeV3, PildoraV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// GUÍA v3 (28-dic-2026): intersección de una recta y un plano en diédrico con un plano auxiliar de canto.
// Escenario: vagón de tren de cercanías de día (ventanas con el paisaje pasando, asientos azules, barras y asideros).
// Personajes: Nora y Marco, dinámica «a ver quién lo saca antes»: Marco se precipita (error) y Nora lo resuelve.
// Soporte: cuaderno gigante de cuadrícula en la mesita del vagón; el truco, en una hoja pegada al cristal; la web, en un
// móvil grande con el modo diédrico.
// Frases (diseño): 0 gancho · 4.0 error · 8.6 PASO 1 plano de canto β · 13.2 PASO 2 recta i · 18.0 PASO 3 punto I ·
// 23.0 truco (i'' = r'') · 27.4 web (móvil, trazas) · 31.6 guárdalo + comenta · 36.2 cierre
// Construcción (coordenadas de la lámina, LT en y = 0, cota hacia arriba = y negativa):
// α corta la LT en N = (−320, 0); α'' dirección (1, −0.9); α' dirección (1, 0.75).
// r'' de (−260, −240) a la LT en x = 200; r' de (−260, 150) a (160, 250).
// β (de canto, contiene a r): β'' sobre r'', β' perpendicular a la LT por x = 200.
// h' = α' ∩ β' = (200, 390), h'' = (200, 0); v'' = α'' ∩ r'' ≈ (−129.2, −171.7), v' = (−129.2, 0).
// i' = v'h'; I' = i' ∩ r' ≈ (62.2, 226.7); I'' sobre r'' ≈ (62.2, −71.9) (primer cuadrante).
// Error de Marco: tomar v'' (α'' ∩ r'') y α' ∩ r' ≈ (−54.9, 198.8): no están en la misma perpendicular a la LT.
const G = 1400; // suelo (pies)
const BX = 1400; // cuaderno gigante
const LY = 560; // línea de tierra del cuaderno
const TX = 2900; // hoja del truco en la ventana
const DX = 4500; // móvil con el modo diédrico
const FIN = 6050;
const K = 1.1;
const T = V3.tinta;
const AZ = V3.azul; // plano auxiliar β, recta i, punto I
const AZO = V3.azulOscuro; // recta r
const GRIS = "#9aa4b5"; // plano α (dato)
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k];
const E = (p: P2): P2 => [p[0] * K, p[1] * K];
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);
/** Corte de las rectas p1p2 y p3p4. */
const corte = (p1: P2, p2: P2, p3: P2, p4: P2): P2 => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};

const N: P2 = [-320, 0];
const DA2: P2 = [1, -0.9];
const DA1: P2 = [1, 0.75];
const A2F = add(N, DA2, 440); // fin de α''
const A1F = add(N, DA1, 560); // fin de α'
const X0 = 200; // r'' corta la LT
const r2y = (x: number) => (-240 * (X0 - x)) / 460;
const R2a: P2 = [-260, r2y(-260)];
const R2b: P2 = [160, r2y(160)];
const R1a: P2 = [-260, 150];
const R1b: P2 = [160, 250];
const B2a: P2 = [-300, r2y(-300)]; // β'' (sobre r'' alargada)
const H2: P2 = [X0, 0];
const B1F: P2 = [X0, 440]; // fin de β'
const H1 = corte(N, A1F, H2, B1F); // (200, 390)
const V2 = corte(N, A2F, R2a, H2); // v''
const V1: P2 = [V2[0], 0];
const MAL = corte(N, A1F, R1a, R1b); // α' ∩ r' (error)
const I1 = corte(V1, H1, R1a, R1b);
const I2: P2 = [I1[0], r2y(I1[0])];
const IF = add(H1, [H1[0] - V1[0], H1[1] - V1[1]], 0.08); // i' un poco más allá de h'

const camara = (t: number) => {
  const x = tramos(t, [[0, BX], [23.0, BX], [24.0, TX], [27.4, TX], [28.4, DX], [31.6, DX], [32.6, FIN]]);
  const y = tramos(t, [[0, 560], [3.6, 560], [4.4, 780], [13.2, 780], [13.8, 750], [22.8, 750], [23.2, 780], [24.0, 800], [27.4, 800], [28.4, 760], [31.6, 760], [32.6, 820]]);
  const s = tramos(t, [[0, 0.74], [3.6, 0.75], [4.4, 0.82], [13.2, 0.83], [13.8, 0.87], [22.8, 0.88], [23.2, 0.85], [24.0, 0.86], [27.4, 0.87], [28.4, 0.84], [31.6, 0.85], [32.6, 0.84], [36.2, 0.86]]);
  return { x, y, s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = GRIS, w = 5, dash, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const A = E(a), B = E(lerp(a, b, p));
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Nombre: React.FC<{ p: P2; s: string; color: string; dx?: number; dy?: number; k?: number }> = ({ p, s, color, dx = 0, dy = -24, k = 1 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={42} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;
};

const Pto: React.FC<{ p: P2; k?: number; color?: string; r?: number }> = ({ p, k = 1, color = AZ, r = 11 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;
};

const Anillo: React.FC<{ p: P2; k: number; color?: string }> = ({ p, k, color = AZ }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={26 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.85} stroke={color} strokeWidth={4} />;
};

/** La construcción en el cuaderno, en el orden de la voz. */
const Construccion: React.FC = () => {
  const t = useT();
  const al = crece(t, 4.3, 4.9);
  const rr = crece(t, 4.9, 5.5);
  const borra = 1 - crece(t, 8.1, 8.6);
  const m1 = crece(t, 6.0, 6.3);
  const m2 = crece(t, 6.5, 6.8);
  const mv = crece(t, 6.9, 7.5);
  const b2 = crece(t, 9.4, 10.4);
  const b1 = crece(t, 10.8, 11.6);
  const h = crece(t, 14.0, 14.4);
  const v = crece(t, 15.0, 15.4);
  const baja = crece(t, 15.5, 16.0);
  const i1 = crece(t, 16.3, 17.3);
  const i2 = crece(t, 17.3, 17.8);
  const p1 = crece(t, 18.8, 19.2);
  const sube = crece(t, 19.6, 20.3);
  const p2 = crece(t, 20.3, 20.6);
  const fin = crece(t, 21.2, 21.8);
  return (
    <g transform={`translate(${BX},${LY})`}>
      <line x1={-350 * K} y1={0} x2={330 * K} y2={0} stroke={T} strokeWidth={6} />
      <path d={`M${-350 * K},14 h40 M${330 * K - 40},14 h40`} stroke={T} strokeWidth={5} />
      {/* datos: plano α y recta r */}
      <Seg a={N} b={A2F} p={al} color={GRIS} w={6} />
      <Seg a={N} b={A1F} p={al} color={GRIS} w={6} />
      <Nombre p={A2F} s="α''" color={V3.gris} dx={-50} dy={6} k={al} />
      <Nombre p={A1F} s="α'" color={V3.gris} dx={-56} dy={24} k={al} />
      <Seg a={R2a} b={R2b} p={rr} color={AZO} w={6} />
      <Seg a={R1a} b={R1b} p={rr} color={AZO} w={6} />
      <Nombre p={R2a} s="r''" color={AZO} dx={-10} dy={-26} k={rr} />
      <Nombre p={R1a} s="r'" color={AZO} dx={-40} dy={14} k={rr} />
      {/* error de Marco (rojo): los dos cruces no están en la misma perpendicular a la LT */}
      <Pto p={V2} k={m1 * borra} color={V3.rojo} r={13} />
      <Pto p={MAL} k={m2 * borra} color={V3.rojo} r={13} />
      <Seg a={V2} b={[V2[0], 260]} p={mv} color={V3.rojo} w={4} dash="10 10" o={borra} />
      {/* paso 1: plano de canto β que contiene a r */}
      <Seg a={H2} b={B2a} p={b2} color={AZ} w={16} o={0.35} />
      <Nombre p={B2a} s="β''" color={AZ} dx={-30} dy={50} k={crece(t, 10.2, 10.6)} />
      <Seg a={H2} b={B1F} p={b1} color={AZ} w={8} />
      <Nombre p={B1F} s="β'" color={AZ} dx={44} dy={0} k={crece(t, 11.4, 11.8)} />
      {/* paso 2: recta i = α ∩ β */}
      <Anillo p={H1} k={h * (1 - crece(t, 17.6, 18.0))} />
      <Pto p={H1} k={h} />
      <Nombre p={H1} s="h'" color={AZ} dx={46} dy={-14} k={h} />
      <Pto p={H2} k={h} />
      <Nombre p={H2} s="h''" color={AZ} dx={46} dy={-16} k={h} />
      <Anillo p={V2} k={v * (1 - crece(t, 17.6, 18.0))} />
      <Pto p={V2} k={v} />
      <Nombre p={V2} s="v''" color={AZ} dx={50} dy={-12} k={v} />
      <Seg a={V2} b={V1} p={baja} color={V3.gris} w={4} dash="10 9" />
      <Pto p={V1} k={crece(t, 15.9, 16.2)} />
      <Nombre p={V1} s="v'" color={AZ} dx={-40} dy={46} k={crece(t, 15.9, 16.2)} />
      <Seg a={V1} b={IF} p={i1} color={AZ} w={7} />
      <Nombre p={IF} s="i'" color={AZ} dx={34} dy={30} k={crece(t, 17.0, 17.4)} />
      <Seg a={V2} b={H2} p={i2} color={V3.azulMedio} w={26} o={0.45} />
      {/* paso 3: punto I */}
      <Anillo p={I1} k={p1 * (1 - crece(t, 22.4, 22.8))} color={V3.verde} />
      <Pto p={I1} k={p1} color={V3.verde} r={13} />
      <Nombre p={I1} s="I'" color={V3.verde} dx={-36} dy={52} k={p1} />
      <Seg a={I1} b={I2} p={sube} color={V3.gris} w={4} dash="10 9" />
      <Pto p={I2} k={p2} color={V3.verde} r={13} />
      <Nombre p={I2} s="I''" color={V3.verde} dx={-10} dy={-30} k={p2} />
      {fin > 0 && (
        <g opacity={fin}>
          <circle cx={E(I1)[0]} cy={E(I1)[1]} r={40} fill="none" stroke={V3.verde} strokeWidth={6} />
          <circle cx={E(I2)[0]} cy={E(I2)[1]} r={40} fill="none" stroke={V3.verde} strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

/** Cuaderno gigante de cuadrícula con espiral, de pie sobre la mesita. */
const Cuaderno: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const cx = BX, cy = LY + 20, w = 1120, h = 1060;
  return (
    <g>
      <rect x={cx - w / 2 + 10} y={cy - h / 2 + 18} width={w} height={h} rx={24} fill="rgba(20,33,61,0.10)" />
      <rect x={cx - w / 2 - 14} y={cy - h / 2 - 6} width={w + 28} height={h + 12} rx={26} fill={V3.azul} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={16} fill="white" />
      {Array.from({ length: 23 }, (_, i) => <line key={`v${i}`} x1={cx - w / 2 + 24 + i * 48} y1={cy - h / 2 + 50} x2={cx - w / 2 + 24 + i * 48} y2={cy + h / 2 - 10} stroke="#e4eefa" strokeWidth={2} />)}
      {Array.from({ length: 21 }, (_, i) => <line key={`h${i}`} x1={cx - w / 2 + 10} y1={cy - h / 2 + 58 + i * 48} x2={cx + w / 2 - 10} y2={cy - h / 2 + 58 + i * 48} stroke="#e4eefa" strokeWidth={2} />)}
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i}><circle cx={cx - w / 2 + 70 + i * 76} cy={cy - h / 2 + 4} r={14} fill="#eaf4fe" /><rect x={cx - w / 2 + 64 + i * 76} y={cy - h / 2 - 30} width={12} height={40} rx={6} fill="#b9c7d8" /></g>
      ))}
      {children}
    </g>
  );
};

/** Mesita del vagón bajo el cuaderno. */
const Mesita: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={30} rx={12} fill="white" />
    <rect x={x - w / 2} y={y + 26} width={w} height={12} fill="#dbe6f2" />
    <rect x={x - 22} y={y + 38} width={44} height={G - 60 - y - 38} fill="#b9c7d8" />
    <rect x={x - 120} y={G - 80} width={240} height={22} rx={10} fill="#b9c7d8" />
  </g>
);

/** Ventana del tren con el paisaje pasando (el tren avanza hacia la derecha: el paisaje va a la izquierda). */
const Ventana: React.FC<{ x: number; w?: number }> = ({ x, w = 640 }) => {
  const t = useT();
  const y0 = 60, h = 680;
  const id = `vt${x}`;
  const lejos = (t * 50) % 700;
  const cerca = (t * 220) % 520;
  const postes = (t * 420) % 900;
  return (
    <g>
      <rect x={x - w / 2 - 26} y={y0 - 26} width={w + 52} height={h + 52} rx={60} fill="white" />
      <clipPath id={id}><rect x={x - w / 2} y={y0} width={w} height={h} rx={44} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x - w / 2} y={y0} width={w} height={h} fill="#cfe8fd" />
        <g fill="white" opacity={0.9}>
          <ellipse cx={x - w / 2 + ((x * 0.37 + 400 - t * 20) % (w + 300) + w + 300) % (w + 300) - 100} cy={y0 + 120} rx={90} ry={30} />
        </g>
        <g transform={`translate(${-lejos},0)`}>
          {[-1, 0, 1, 2].map((i) => <path key={i} d={`M${x - w / 2 + i * 700 - 100},${y0 + 470} q170,-150 350,-30 q170,-120 350,10 v400 h-700 Z`} fill="#a9d3f7" />)}
        </g>
        <g transform={`translate(${-cerca},0)`}>
          {[-1, 0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M${x - w / 2 + i * 520 - 100},${y0 + 560} q130,-70 260,-10 q130,-60 260,0 v300 h-520 Z`} fill="#8ccaa9" opacity={0.75} />
              <ellipse cx={x - w / 2 + i * 520 + 80} cy={y0 + 500} rx={34} ry={58} fill="#6fbf9c" />
              <rect x={x - w / 2 + i * 520 + 76} y={y0 + 540} width={8} height={30} fill="#5e9c86" />
            </g>
          ))}
        </g>
        <g transform={`translate(${-postes},0)`}>
          {[0, 1, 2].map((i) => <rect key={i} x={x - w / 2 + i * 900 + 300} y={y0} width={14} height={h} fill="#b9c7d8" opacity={0.8} />)}
          <path d={`M${x - w / 2 - 200},${y0 + 90} H${x + w / 2 + 2000}`} stroke="#b9c7d8" strokeWidth={4} />
        </g>
        <path d={`M${x - w / 2},${y0 + 40} L${x - w / 2 + 160},${y0} H${x - w / 2 + 240} L${x - w / 2},${y0 + 140} Z`} fill="white" opacity={0.35} />
      </g>
      <rect x={x - w / 2 - 30} y={y0 + h + 12} width={w + 60} height={26} rx={10} fill="#d6e6f7" />
    </g>
  );
};

/** Asiento azul del vagón (de lado). */
const Asiento: React.FC<{ x: number; mira?: 1 | -1 }> = ({ x, mira = 1 }) => (
  <g transform={`translate(${x},${G - 60}) scale(${mira},1)`}>
    <rect x={-150} y={-560} width={110} height={420} rx={46} fill={V3.azul} />
    <rect x={-140} y={-600} width={90} height={70} rx={30} fill={V3.azulOscuro} />
    <rect x={-160} y={-190} width={320} height={90} rx={34} fill={V3.azul} />
    <rect x={-120} y={-100} width={24} height={100} fill="#b9c7d8" />
    <rect x={96} y={-100} width={24} height={100} fill="#b9c7d8" />
  </g>
);

/** Barra vertical para agarrarse. */
const Barra: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 12} y={-380} width={24} height={G - 60 + 380} rx={12} fill={V3.azulMedio} />
    <rect x={x - 30} y={G - 80} width={60} height={20} rx={8} fill="#b9c7d8" />
  </g>
);

/** Interior del vagón: techo con asideros, pared con ventanas, asientos y suelo. */
const Vagon: React.FC = () => {
  const t = useT();
  const vaiven = Math.sin(t * 2.6) * 6;
  return (
    <g>
      <rect x={-1400} y={-1600} width={9600} height={G + 1600} fill="#eaf4fe" />
      {/* techo */}
      <rect x={-1400} y={-1600} width={9600} height={1220} fill="#f7fbff" />
      <rect x={-1400} y={-400} width={9600} height={20} fill="#d6e6f7" />
      <rect x={-1400} y={-300} width={9600} height={16} rx={8} fill={V3.azulMedio} />
      {Array.from({ length: 40 }, (_, i) => {
        const x = -1300 + i * 240;
        return (
          <g key={i} transform={`rotate(${vaiven * (i % 2 ? 1 : -1) * 0.6} ${x} -292)`}>
            <rect x={x - 6} y={-292} width={12} height={90} fill="#b9c7d8" />
            <circle cx={x} cy={-180} r={26} fill="none" stroke="white" strokeWidth={12} />
          </g>
        );
      })}
      {/* pared */}
      <rect x={-1400} y={800} width={9600} height={G - 60 - 800} fill="white" />
      <rect x={-1400} y={790} width={9600} height={14} fill="#d6e6f7" />
      {[-300, 520, 2140, 3700, 5250, 6050, 6900].map((x) => <Ventana key={x} x={x} />)}
      <Ventana x={TX} w={760} />
      <Ventana x={DX} w={600} />
      {/* rótulo del tren */}
      <g transform={`translate(${TX + 700},-80)`}>
        <rect x={-150} y={-46} width={300} height={92} rx={20} fill={V3.azulClaro} />
        <text y={16} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={42} fill={AZ}>Vagón 3</text>
      </g>
      <Asiento x={260} mira={1} />
      <Asiento x={3700} mira={-1} />
      <Asiento x={5300} mira={1} />
      <Asiento x={6900} mira={-1} />
      <Barra x={2520} />
      <Barra x={3420} />
      <Barra x={5000} />
      {/* suelo */}
      <rect x={-1400} y={G - 60} width={9600} height={1600} fill="#d9e7f5" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-1400} y1={G - 60 + i * 110} x2={8200} y2={G - 60 + i * 110} stroke="#cddeef" strokeWidth={5} />)}
      <rect x={-1400} y={G - 60} width={9600} height={10} fill="#c3d6ea" />
      {Array.from({ length: 30 }, (_, i) => <rect key={`d${i}`} x={-1300 + i * 320} y={G + 300} width={160} height={14} rx={7} fill="#c3d6ea" />)}
    </g>
  );
};

/** Hoja del truco pegada al cristal: alzado con r'' = β'' = i''. */
const Truco: React.FC = () => {
  const t = useT();
  const cx = TX, cy = 520, w = 680, h = 620;
  const k = crece(t, 23.2, 23.6);
  const r = crece(t, 23.8, 24.4);
  const ii = crece(t, 24.8, 25.6);
  if (k <= 0) return null;
  const S = 0.82;
  const o: P2 = [cx + 40, cy + 120]; // LT local
  const q = (p: P2): P2 => [o[0] + p[0] * S, o[1] + p[1] * S];
  const L = (a: P2, b: P2, p: number, color: string, wd: number, op = 1) => p > 0 ? <line x1={q(a)[0]} y1={q(a)[1]} x2={q(lerp(a, b, p))[0]} y2={q(lerp(a, b, p))[1]} stroke={color} strokeWidth={wd} strokeLinecap="round" opacity={op} /> : null;
  return (
    <g opacity={k} transform={`rotate(-2 ${cx} ${cy})`}>
      <rect x={cx - w / 2 + 8} y={cy - h / 2 + 14} width={w} height={h} rx={14} fill="rgba(20,33,61,0.10)" />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={14} fill="white" />
      <rect x={cx - 70} y={cy - h / 2 - 22} width={140} height={44} rx={6} fill={V3.azulMedio} opacity={0.7} transform={`rotate(4 ${cx} ${cy - h / 2})`} />
      <line x1={o[0] - 330 * S} y1={o[1]} x2={o[0] + 260 * S} y2={o[1]} stroke={T} strokeWidth={5} />
      <text x={o[0] - 340 * S} y={o[1] + 44} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>LT</text>
      {L(N, add(N, DA2, 340), 1, GRIS, 5)}
      <text x={q(add(N, DA2, 340))[0] - 40} y={q(add(N, DA2, 340))[1] + 10} fontFamily={FUENTE_V3} fontWeight={700} fontSize={36} fill={V3.gris}>α''</text>
      {L(H2, B2a, r, AZO, 6)}
      {L(V2, H2, ii, V3.azulMedio, 26, 0.5)}
      {ii > 0 && <circle cx={q(V2)[0]} cy={q(V2)[1]} r={10} fill={AZ} stroke="white" strokeWidth={4} />}
      {ii > 0 && <circle cx={q(H2)[0]} cy={q(H2)[1]} r={10} fill={AZ} stroke="white" strokeWidth={4} />}
      <text x={cx} y={cy - h / 2 + 80} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={48} fill={T} opacity={r}>r'' = β'' = i''</text>
      <text x={cx} y={cy + h / 2 - 50} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={600} fontSize={32} fill={V3.gris} opacity={ii}>en alzado ya la tienes</text>
    </g>
  );
};

/** Pantalla del móvil (600 x 1200): Lámina en modo diédrico, con las trazas que salen solas. */
const PantallaMovil: React.FC = () => {
  const t = useT();
  const e = t - 27.6;
  const lt = interpolate(e, [0.3, 0.8], [0, 1], clamp);
  const tr = interpolate(e, [1.0, 1.8], [0, 1], clamp);
  const nom = interpolate(e, [1.9, 2.3], [0, 1], clamp);
  const LTY = 560;
  const n: P2 = [150, LTY];
  const s = (p: P2): P2 => [n[0] + (p[0] - N[0]) * 0.62, LTY + p[1] * 0.62];
  const L = (a: P2, b: P2, color: string, wd = 6) => <line x1={s(a)[0]} y1={s(a)[1]} x2={s(lerp(a, b, tr))[0]} y2={s(lerp(a, b, tr))[1]} stroke={color} strokeWidth={wd} strokeLinecap="round" />;
  const chips = ["LT", "Trazas", "Nombres", "Visibilidad"];
  const rot = (p: P2, txt: string, color: string, dx: number, dy: number) => (
    <g opacity={nom}>
      <rect x={s(p)[0] + dx - 36} y={s(p)[1] + dy - 32} width={72} height={44} rx={12} fill={V3.azulClaro} />
      <text x={s(p)[0] + dx} y={s(p)[1] + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={color}>{txt}</text>
    </g>
  );
  return (
    <g>
      <rect x={0} y={60} width={600} height={110} fill="white" stroke={V3.linea} strokeWidth={3} />
      <path d="M40,140 L40,96 L84,140 Z" fill="none" stroke={AZ} strokeWidth={6} strokeLinejoin="round" />
      <text x={100} y={134} fontFamily={FUENTE_V3} fontWeight={800} fontSize={38} fill={T}>Lámina</text>
      <rect x={290} y={92} width={270} height={52} rx={14} fill={V3.azulClaro} />
      <text x={425} y={128} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={AZ}>Modo diédrico</text>
      <line x1={40} y1={LTY} x2={40 + 520 * lt} y2={LTY} stroke={T} strokeWidth={6} />
      {tr > 0 && <g>{L(N, A2F, GRIS)}{L(N, A1F, GRIS)}{L(R2a, H2, AZO, 5)}{L(R1a, R1b, AZO, 5)}</g>}
      {rot(A2F, "α''", V3.gris, -20, 10)}{rot(A1F, "α'", V3.gris, 30, 0)}
      {rot(R2a, "r''", AZO, -10, -20)}{rot(R1a, "r'", AZO, -6, 50)}
      {chips.map((c, i) => {
        const on = c === "Trazas";
        const w = c.length * 19 + 44;
        const x = [80, 225, 395, 0][i];
        const y = i < 3 ? 1000 : 1080;
        const cxx = i < 3 ? x : 300;
        return (
          <g key={c} transform={`translate(${cxx},${y}) scale(${on ? 1.1 + 0.04 * Math.sin(t * 6) : 1})`}>
            <rect x={-w / 2} y={-26} width={w} height={52} rx={26} fill={on ? AZ : V3.azulClaro} />
            <text y={11} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={on ? "white" : AZ}>{c}</text>
          </g>
        );
      })}
      <text x={300} y={1160} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>danidemiguel.com</text>
    </g>
  );
};

/** El móvil grande, apoyado en un soporte sobre la mesita. */
const Movil: React.FC = () => {
  const t = useT();
  const k = interpolate(t, [27.4, 27.9], [0, 1], clamp);
  if (k <= 0) return null;
  return (
    <g opacity={k} transform={`translate(0,${(1 - k) * 60})`}>
      <path d={`M${DX - 140},${G - 300} L${DX - 60},${G - 380} H${DX + 60} L${DX + 140},${G - 300} Z`} fill="#b9c7d8" />
      <MovilV3 x={DX} y={590} escala={0.78}><PantallaMovil /></MovilV3>
    </g>
  );
};

/** Título del segundo 0: cartel azul colgado del techo, como un letrero de estación. */
const Titulo: React.FC = () => {
  const t = useT();
  const sube = interpolate(t, [3.5, 4.0], [0, 1], clamp);
  const p = usePop(0, 14);
  if (sube >= 1) return null;
  const y = 270 - sube * 900;
  return (
    <g transform={`translate(${BX},${y})`}>
      <rect x={-420} y={-700} width={14} height={440} fill="#b9c7d8" />
      <rect x={406} y={-700} width={14} height={440} fill="#b9c7d8" />
      <g transform={`scale(${0.9 + 0.1 * p})`}>
        <rect x={-640} y={-270} width={1280} height={560} rx={44} fill="rgba(20,33,61,0.14)" transform="translate(0,16)" />
        <rect x={-640} y={-270} width={1280} height={560} rx={44} fill={AZ} />
        <rect x={-610} y={-240} width={1220} height={500} rx={30} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
        <rect x={-140} y={-210} width={280} height={66} rx={33} fill="white" />
        <text x={0} y={-164} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={40} fill={AZ}>DIÉDRICO</text>
        <text x={0} y={-30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={124} letterSpacing={-3} fill="white">Intersección</text>
        <text x={0} y={100} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={124} letterSpacing={-3} fill="white">recta-plano</text>
        <text x={0} y={200} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={58} fill="#e6f2fe">en 3 pasos →</text>
      </g>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario. */
const Final: React.FC = () => {
  const t = useT();
  const d = 32.4;
  return (
    <g>
      <TarjetaV3 x={FIN} y={320} w={860} h={190} desde={d} radio={95} fondo={AZ} borde={AZ}>
        <path d="M-320,-48 h54 v96 l-27,-23 l-27,23 Z" fill="white" />
        <text x={40} y={34} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={96} fill="white">Guárdalo</text>
      </TarjetaV3>
      <TarjetaV3 x={FIN} y={670} w={940} h={440} desde={d + 1.0}>
        <circle cx={-370} cy={-140} r={44} fill={V3.azulClaro} />
        <text x={-370} y={-124} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={44} fill={AZ}>?</text>
        <text x={-300} y={-152} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>Comenta</text>
        <text x={-300} y={-102} fontFamily={FUENTE_V3} fontWeight={800} fontSize={52} fill={T}>¿Qué paso te cuesta más?</text>
        {[1, 2, 3].map((n, i) => {
          const k = t < d + 1.8 + i * 0.25 ? 0 : Math.min(1, interpolate(t, [d + 1.8 + i * 0.25, d + 2.05 + i * 0.25], [0, 1.08], clamp));
          return (
            <g key={n} transform={`translate(${-220 + i * 220},60) scale(${k})`}>
              <circle r={74} fill={i === 2 ? AZ : V3.azulClaro} />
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
  const xN = tramos(t, [[0, BX - 470], [23.0, BX - 470], [24.0, TX - 450], [27.4, TX - 450], [28.4, DX - 560], [31.6, DX - 560], [32.6, FIN - 280]]);
  const xM = tramos(t, [[0, BX + 470], [23.0, BX + 470], [24.0, TX + 450], [27.4, TX + 450], [28.4, DX + 560], [31.6, DX + 560], [32.6, FIN + 280]]);
  const anda = entre(t, [[23.0, 24.0], [27.4, 28.4], [31.6, 32.6]]);
  const habN = entre(t, [[2.3, 3.9], [7.2, 8.1], [9.2, 12.8], [13.8, 17.8], [18.6, 21.2], [25.4, 27.0], [28.6, 30.6], [33.6, 35.6]]);
  const habM = entre(t, [[0.4, 2.2], [5.6, 6.9], [8.1, 8.6], [21.6, 22.6], [24.2, 25.2], [30.6, 31.4]]);
  const brazoN = t > 32.6 ? "saludar" : entre(t, [[9.2, 12.8], [13.8, 17.8], [18.6, 21.4], [25.4, 27.0], [28.6, 30.6]]) ? "señalar" : entre(t, [[2.3, 3.9], [7.2, 8.1]]) ? "arriba" : "abajo";
  const brazoM = t > 32.6 ? "saludar" : entre(t, [[0.4, 2.2], [24.2, 25.2]]) ? "pensar" : entre(t, [[5.6, 6.9]]) ? "señalar" : entre(t, [[21.6, 22.6]]) ? "arriba" : "abajo";
  const cejasM = entre(t, [[0.4, 2.2], [24.2, 25.2]]) ? "duda" : entre(t, [[7.3, 8.1]]) ? "pena" : entre(t, [[30.6, 31.4]]) ? "sorpresa" : "normal";
  return (
    <g>
      <Vagon />
      <Mesita x={BX} y={G - 305} w={1300} />
      <Cuaderno><Construccion /></Cuaderno>
      <Truco />
      <Mesita x={DX} y={G - 300} w={700} />
      <Movil />
      <PersonajeV3 x={xM} y={G + 40} tipo="marco" mira={-1} andando={anda} brazo={brazoM} cejas={cejasM}
        boca={cejasM === "sorpresa" ? "o" : habM ? "hablando" : cejasM === "pena" ? "cerrada" : "sonrisa"} escala={0.95} lleva={t > 5.4 && t < 8.7 ? "lapiz" : "nada"} />
      <PersonajeV3 x={xN} y={G + 40} tipo="nora" mira={1} andando={anda} brazo={brazoN} boca={habN ? "hablando" : "sonrisa"} escala={0.95}
        lleva={t > 27.4 && t < 31.6 ? "movil" : "nada"} />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = G + 220;
  const yE = G + 360;
  const cabezaN = (x: number): [number, number] => [x + 40, G - 470];
  const cabezaM = (x: number): [number, number] => [x - 40, G - 470];
  // Marco habla arriba a la derecha del cuaderno; Nora, abajo a la izquierda (zonas vacías de la construcción)
  const bM: [number, number] = [BX + 380, LY - 250];
  const bN: [number, number] = [BX - 400, LY + 300];
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={BX + 330} y={G - 640} texto={"¿Recta y plano:\ndónde se cortan?"} desde={0.4} hasta={2.2} cola={cabezaM(BX + 470)} tam={42} />
      <BocadilloV3 x={BX - 330} y={G - 640} texto={"¡A ver quién\nlo saca antes!"} desde={2.3} hasta={3.9} cola={cabezaN(BX - 470)} tam={42} tono="azul" />
      <PildoraV3 x={BX} y={G + 290} texto="danidemiguel.com" desde={0.8} hasta={3.9} tam={58} />
      {/* error */}
      <BocadilloV3 x={bM[0]} y={bM[1]} texto={"¡Ya está!\nEs aquí"} desde={5.6} hasta={7.1} cola={cabezaM(BX + 470)} tam={40} tono="rojo" />
      <BocadilloV3 x={bN[0]} y={bN[1]} texto={"No están en la\nmisma vertical"} desde={7.2} hasta={8.1} cola={cabezaN(BX - 470)} tam={36} />
      <BocadilloV3 x={bM[0]} y={bM[1]} texto="Vale, borro" desde={8.1} hasta={8.7} cola={cabezaM(BX + 470)} tam={40} />
      <EtiquetaV3 x={BX} y={yE} texto="Error típico" sub="el cruce de r'' con α'' no es el punto" desde={5.4} hasta={8.6} tono="rojo" tam={50} />
      {/* paso 1 */}
      <PasoV3 n={1} x={BX - 560} y={yP} desde={8.8} hasta={13.0} texto="Plano de canto por r" />
      <EtiquetaV3 x={BX} y={yE} texto="β'' sobre r''" sub="plano auxiliar que contiene a r" desde={9.4} hasta={10.8} tam={48} />
      <EtiquetaV3 x={BX} y={yE} texto="β' perpendicular a la LT" sub="por donde r'' corta la LT" desde={10.8} hasta={13.0} tam={46} />
      <BocadilloV3 x={bN[0]} y={bN[1]} texto={"Primero, un\nplano ayudante"} desde={9.4} hasta={10.8} cola={cabezaN(BX - 470)} tam={36} tono="azul" />
      {/* paso 2 */}
      <PasoV3 n={2} x={BX - 560} y={yP} desde={13.4} hasta={17.8} texto="Corta los dos planos" />
      <EtiquetaV3 x={BX} y={yE} texto="Cruce de trazas: h' y v''" sub="horizontal con horizontal, vertical con vertical" desde={14.0} hasta={16.2} tam={46} />
      <EtiquetaV3 x={BX} y={yE} texto="Une v' con h': i'" sub="i es la recta común de α y β" desde={16.2} hasta={17.8} tam={46} />
      {/* paso 3 */}
      <PasoV3 n={3} x={BX - 560} y={yP} desde={18.2} hasta={22.8} texto="Saca I' y sube a I''" />
      <EtiquetaV3 x={BX} y={yE} texto="i' corta a r': I'" desde={18.8} hasta={20.2} tam={48} />
      <EtiquetaV3 x={BX} y={yE} texto="Sube a r'': I''" sub="perpendicular a la LT" desde={20.2} hasta={21.3} tam={48} />
      <EtiquetaV3 x={BX} y={yE} texto="Listo: I es el punto de corte" sub="está en r y en α" desde={21.3} hasta={22.8} tono="verde" tam={46} />
      <BocadilloV3 x={bM[0]} y={bM[1]} texto={"¡Ahora sí!\nMe ganas"} desde={21.6} hasta={22.8} cola={cabezaM(BX + 470)} tam={40} tono="azul" />
      {/* truco */}
      <PildoraV3 x={TX} y={yP} texto="Truco" desde={23.4} hasta={27.2} tam={48} />
      <BocadilloV3 x={TX + 420} y={G - 560} texto={"¿Y no hay que\nsacar i''?"} desde={24.2} hasta={25.3} cola={cabezaM(TX + 450)} tam={40} />
      <BocadilloV3 x={TX - 420} y={G - 560} texto={"Ya la tienes:\nes r''"} desde={25.4} hasta={27.2} cola={cabezaN(TX - 450)} tam={40} tono="azul" />
      <EtiquetaV3 x={TX} y={yE} texto="i'' coincide con r''" sub="β es de canto: todo cae en su traza vertical" desde={24.0} hasta={27.2} tono="naranja" tam={46} />
      {/* web */}
      <PildoraV3 x={DX} y={yP} texto="danidemiguel.com" desde={27.6} hasta={31.4} tam={62} />
      <BocadilloV3 x={DX - 440} y={G - 640} texto={"Las trazas\nsalen solas"} desde={28.6} hasta={30.5} cola={cabezaN(DX - 560)} tam={40} tono="azul" />
      <BocadilloV3 x={DX + 440} y={G - 640} texto="¿Y es gratis?" desde={30.6} hasta={31.4} cola={cabezaM(DX + 560)} tam={40} />
      <EtiquetaV3 x={DX} y={yE} texto="Modo diédrico: trazas solas" sub="para practicar lo que haces a mano" desde={28.4} hasta={31.4} tam={46} />
    </g>
  );
};

export const interseccion_recta_plano: DefVideo = {
  id: "interseccion_recta_plano",
  estilo: "v3",
  D: [0, 4.0, 8.6, 13.2, 18.0, 23.0, 27.4, 31.6, 36.2],
  destacar: ["intersección", "diédrico", "Error", "uno", "canto", "dos", "trazas", "tres", "Truco", "danidemiguel", "Guárdalo"],
  fondo: () => "#eaf4fe",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.4, "pop", 0.5], [0.8, "pop", 0.4], [2.3, "pop", 0.5], [3.5, "whoosh", 0.4],
    [4.3, "tic", 0.5], [4.9, "tic", 0.5], [5.6, "pop", 0.5], [6.0, "tic", 0.5], [6.5, "tic", 0.5], [7.2, "pop", 0.5], [8.1, "whoosh", 0.4],
    [8.8, "pop", 0.6], [9.4, "tic", 0.5], [10.8, "tic", 0.5], [11.6, "ding", 0.5],
    [13.4, "pop", 0.6], [14.0, "pop", 0.5], [15.0, "pop", 0.5], [15.5, "tic", 0.5], [16.3, "tic", 0.5], [17.3, "ding", 0.5],
    [18.2, "pop", 0.6], [18.8, "pop", 0.5], [19.6, "tic", 0.5], [20.3, "pop", 0.5], [21.3, "ding", 0.6], [21.6, "pop", 0.4],
    [23.0, "whoosh", 0.5], [23.4, "pop", 0.5], [23.8, "tic", 0.5], [24.2, "pop", 0.4], [24.8, "tic", 0.5], [25.4, "ding", 0.5],
    [27.4, "whoosh", 0.5], [27.6, "pop", 0.5], [28.6, "pop", 0.4], [29.0, "ding", 0.5], [30.6, "pop", 0.4],
    [31.6, "whoosh", 0.5], [32.4, "pop", 0.6], [33.4, "pop", 0.5], [34.2, "pop", 0.4], [34.45, "pop", 0.4], [34.7, "pop", 0.4],
  ],
  pasos: [[23.0, 24.0], [27.4, 28.4], [31.6, 32.6]],
};
