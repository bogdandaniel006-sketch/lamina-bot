import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, EtiquetaV3, FUENTE_V3, PasoV3, PersonajeV3, PildoraV3, PortatilV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// MODELO DEL ESTILO V3 (24-dic-2026, pedido por Daniel): colores de la web (blanco y azul), sin palabrotas, más web,
// CONTADO POR PERSONAJES en un mundo persistente (no la página de la web de fondo: solo sus colores) y con personajes
// nuevos de dibujo plano (`PersonajeV3`). Escenario: sala de estudio luminosa (pared azul clarísimo, ventanales,
// estanterías). Lucía explica y Marco (su compañero) pregunta y se equivoca; hablan con `BocadilloV3`.
// Mismo contenido que plano_paralelo_humor (NO se lanza: es solo el modelo visual).
// Frases (diseño): 0 gancho · 4.2 error (Marco traza por P'' y P'; Lucía: P no está ahí; borra) · 9.0 PASO 1
// horizontal r · 14.4 PASO 2 v' → v'' → β'' ∥ α'' · 20.8 PASO 3 β' ∥ α' · 25.6 truco (pizarra pequeña: trazas ∥ LT →
// perfil) · 31.0 web (portátil con el modo diédrico) · 35.2 guárdalo + comenta · 40.2 cierre
// Construcción (coordenadas de la lámina, LT en y = 0, cota hacia arriba = y negativa), igual que plano_paralelo_humor:
// α corta la LT en (−300, 0); α'' dirección (1, −1); α' dirección (1, 0.8). P'' = (150, −70), P' = (150, 210).
// r'' en y = −70; r' por P' con dirección (1, 0.8) → v' = (−112.5, 0); v'' = (−112.5, −70); β'' por v'' ∥ α'' → corta
// la LT en N = (−182.5, 0); β' desde N ∥ α'. En la pizarra todo va escalado por K y centrado en (BX, LY).
const G = 1400; // suelo (pies)
const BX = 1400; // pizarra grande
const LY = 600; // línea de tierra de la pizarra grande
const TX = 3050; // pizarra del truco
const DX = 4650; // mesa con el portátil
const FIN = 6150;
const K = 1.25;
const T = V3.tinta;
const AZ = V3.azul; // plano nuevo β
const AZO = V3.azulOscuro; // recta r
const GRIS = "#9aa4b5"; // α (dato)
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k];
const E = (p: P2): P2 => [p[0] * K, p[1] * K];
const D1: P2 = [1, 0.8];
const D2: P2 = [1, -1];
const NA: P2 = [-300, 0];
const A1F = add(NA, D1, 340);
const A2F = add(NA, D2, 300);
const PP2: P2 = [150, -70];
const PP1: P2 = [150, 210];
const V1: P2 = [150 - 210 / 0.8, 0];
const V2p: P2 = [V1[0], -70];
const NB: P2 = [V1[0] - 70, 0];
const B1F = add(NB, D1, 340);
const B2F = add(NB, D2, 300);
const R2a: P2 = [-170, -70];
const R2b: P2 = [270, -70];
const R1b = add(V1, D1, 332.5);
const E2a = add(PP2, D2, -70);
const E2b = add(PP2, D2, 180);
const E1b = add(PP1, D1, 70);

const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);

const camara = (t: number) => {
  const x = tramos(t, [[0, BX], [4.2, BX], [9.0, BX], [14.4, BX], [15.0, BX - 120], [20.6, BX - 120], [21.2, BX], [25.6, BX], [26.6, TX], [30.8, TX], [31.8, DX], [35.0, DX], [36.0, FIN]]);
  const y = tramos(t, [[0, 760], [4.0, 760], [4.8, 780], [14.4, 780], [15.0, 640], [20.6, 640], [21.2, 780], [25.6, 780], [26.6, 840], [30.8, 840], [31.8, 880], [35.0, 880], [36.0, 820]]);
  const s = tramos(t, [[0, 0.7], [4.0, 0.72], [4.8, 0.82], [14.4, 0.83], [15.0, 1.02], [20.6, 1.04], [21.2, 0.82], [25.6, 0.83], [26.6, 0.86], [30.8, 0.87], [31.8, 0.84], [35.0, 0.86], [36.0, 0.84], [40.2, 0.86]]);
  return { x, y, s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = GRIS, w = 5, dash, o = 1 }) => {
  if (p <= 0) return null;
  const A = E(a), B = E(lerp(a, b, p));
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Nombre: React.FC<{ p: P2; s: string; color: string; dx?: number; dy?: number; k?: number }> = ({ p, s, color, dx = 0, dy = -24, k = 1 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;
};

const Pto: React.FC<{ p: P2; k?: number; color?: string }> = ({ p, k = 1, color = AZ }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={11 * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;
};

const Anillo: React.FC<{ p: P2; k: number }> = ({ p, k }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={28 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.85} stroke={AZ} strokeWidth={4} />;
};

/** La construcción en la pizarra grande, en el orden de la voz. */
const Construccion: React.FC = () => {
  const t = useT();
  const pl = crece(t, 4.8, 5.4);
  const pt = crece(t, 5.4, 5.8);
  const borra = 1 - crece(t, 8.3, 8.9);
  const e2 = crece(t, 6.0, 6.7);
  const e1 = crece(t, 6.8, 7.4);
  const r2 = crece(t, 10.0, 10.8);
  const r1 = crece(t, 11.4, 12.4);
  const v1 = crece(t, 15.4, 15.8);
  const sube = crece(t, 16.2, 17.0);
  const v2 = crece(t, 17.0, 17.4);
  const b2 = crece(t, 18.0, 19.4);
  const nb = crece(t, 22.0, 22.4);
  const b1 = crece(t, 22.6, 23.8);
  const fin = crece(t, 24.2, 24.8);
  return (
    <g transform={`translate(${BX},${LY})`}>
      <line x1={-340 * K} y1={0} x2={345 * K} y2={0} stroke={T} strokeWidth={6} />
      <path d={`M${-340 * K},14 h40 M${345 * K - 40},14 h40`} stroke={T} strokeWidth={5} />
      <Seg a={NA} b={A1F} p={pl} color={GRIS} w={6} />
      <Seg a={NA} b={A2F} p={pl} color={GRIS} w={6} />
      <Nombre p={A1F} s="α'" color={V3.gris} dx={-40} dy={10} k={pl} />
      <Nombre p={A2F} s="α''" color={V3.gris} dx={-46} dy={10} k={pl} />
      <Seg a={PP2} b={PP1} p={pt} color="#c3ccd9" w={3} dash="6 9" />
      <Pto p={PP2} k={pt} color={T} />
      <Pto p={PP1} k={pt} color={T} />
      <Nombre p={PP2} s="P''" color={T} dx={52} dy={-16} k={pt} />
      <Nombre p={PP1} s="P'" color={T} dx={46} dy={14} k={pt} />
      {/* error de Marco (rojo), luego lo borra */}
      <Seg a={PP2} b={E2b} p={e2} color={V3.rojo} w={6} o={borra} />
      <Seg a={PP2} b={E2a} p={e2} color={V3.rojo} w={6} o={borra} />
      <Seg a={PP1} b={E1b} p={e1} color={V3.rojo} w={6} o={borra} />
      <Seg a={PP1} b={V1} p={e1} color={V3.rojo} w={6} o={borra} />
      {/* paso 1 */}
      <Seg a={R2a} b={R2b} p={r2} color={AZO} w={6} />
      <Seg a={V1} b={R1b} p={r1} color={AZO} w={6} />
      <Nombre p={R2b} s="r''" color={AZO} dx={10} dy={-22} k={r2} />
      <Nombre p={R1b} s="r'" color={AZO} dx={40} dy={-6} k={r1} />
      {/* paso 2 */}
      <Anillo p={V1} k={v1 * (1 - crece(t, 20.4, 20.8))} />
      <Pto p={V1} k={v1} />
      <Nombre p={V1} s="v'" color={AZ} dx={-34} dy={46} k={v1} />
      <Seg a={V1} b={V2p} p={sube} color={V3.gris} w={4} dash="10 9" />
      <Pto p={V2p} k={v2} />
      <Nombre p={V2p} s="v''" color={AZ} dx={-50} dy={-14} k={v2} />
      <Seg a={NB} b={B2F} p={b2} color={AZ} w={8} />
      <Nombre p={B2F} s="β''" color={AZ} dx={54} dy={14} k={crece(t, 19.2, 19.6)} />
      {/* paso 3 */}
      <Anillo p={NB} k={nb * (1 - crece(t, 24.6, 25.0))} />
      <Seg a={NB} b={B1F} p={b1} color={AZ} w={8} />
      <Nombre p={B1F} s="β'" color={AZ} dx={46} dy={0} k={crece(t, 23.6, 24.0)} />
      {fin > 0 && (
        <g opacity={fin}>
          <line x1={E(NB)[0]} y1={0} x2={E(B2F)[0]} y2={E(B2F)[1]} stroke={V3.azulMedio} strokeWidth={24} strokeLinecap="round" opacity={0.3} />
          <line x1={E(NB)[0]} y1={0} x2={E(B1F)[0]} y2={E(B1F)[1]} stroke={V3.azulMedio} strokeWidth={24} strokeLinecap="round" opacity={0.3} />
        </g>
      )}
    </g>
  );
};

/** Pizarra blanca con marco azul sobre caballete. Centro (cx, cy), tamaño w x h. */
const Pizarra: React.FC<{ cx: number; cy: number; w: number; h: number; children?: React.ReactNode }> = ({ cx, cy, w, h, children }) => (
  <g>
    {[-w * 0.32, w * 0.32].map((dx) => <rect key={dx} x={cx + dx - 14} y={cy + h / 2 - 10} width={28} height={G - (cy + h / 2) + 10} rx={10} fill="#b9c7d8" />)}
    <rect x={cx - w / 2 - 22} y={cy - h / 2 - 22 + 14} width={w + 44} height={h + 44} rx={26} fill="rgba(20,33,61,0.10)" />
    <rect x={cx - w / 2 - 22} y={cy - h / 2 - 22} width={w + 44} height={h + 44} rx={26} fill={V3.azul} />
    <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={10} fill="white" />
    <rect x={cx - w * 0.3} y={cy + h / 2 + 18} width={w * 0.6} height={22} rx={11} fill={V3.azulOscuro} />
    <rect x={cx + w * 0.12} y={cy + h / 2 + 4} width={70} height={20} rx={6} fill={V3.azulMedio} />
    {children}
  </g>
);

/** Pizarra del truco: plano paralelo a la LT (trazas paralelas a la LT); r' tampoco corta la LT. */
const Truco: React.FC = () => {
  const t = useT();
  const pl = crece(t, 26.8, 27.4);
  const r = crece(t, 27.6, 28.4);
  const busca = crece(t, 28.6, 29.6);
  const cy = 760;
  const L = (y: number, p: number, color: string, w = 6) => <line x1={TX - 380} y1={cy + y} x2={TX - 380 + 760 * p} y2={cy + y} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  return (
    <Pizarra cx={TX} cy={cy} w={880} h={720}>
      {L(0, 1, T)}
      {pl > 0 && L(-220, pl, GRIS)}
      {pl > 0 && L(250, pl, GRIS)}
      <text x={TX - 360} y={cy - 240} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={V3.gris} opacity={pl}>α''</text>
      <text x={TX - 360} y={cy + 300} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={V3.gris} opacity={pl}>α'</text>
      {r > 0 && L(120, r, AZO)}
      <text x={TX + 330} y={cy + 100} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={AZO} opacity={r}>r'</text>
      {busca > 0 && (
        <g>
          <line x1={TX - 260 + busca * 520} y1={cy + 110} x2={TX - 260 + busca * 520} y2={cy + 16} stroke={V3.rojo} strokeWidth={5} strokeDasharray="10 9" />
          <circle cx={TX - 260 + busca * 520} cy={cy + 120} r={12} fill={V3.rojo} />
        </g>
      )}
    </Pizarra>
  );
};

/** Pantalla del portátil: la construcción a escala, con los nombres que «se ponen solos». */
const EnPortatil: React.FC = () => {
  const t = useT();
  const b = crece(t, 31.6, 32.3);
  const nom = crece(t, 32.6, 33.0);
  const s = (p: P2): P2 => [p[0] * 0.42 - 10, p[1] * 0.42];
  const L = (a: P2, c: P2, color: string, w = 5) => <line x1={s(a)[0]} y1={s(a)[1]} x2={s(lerp(a, c, b))[0]} y2={s(lerp(a, c, b))[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  const rot = (p: P2, txt: string, color: string, dx: number, dy: number) => (
    <g opacity={nom}>
      <rect x={s(p)[0] + dx - 30} y={s(p)[1] + dy - 28} width={60} height={38} rx={10} fill={V3.azulClaro} />
      <text x={s(p)[0] + dx} y={s(p)[1] + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={color}>{txt}</text>
    </g>
  );
  return (
    <g>
      {L(NA, A1F, GRIS)}{L(NA, A2F, GRIS)}{L(NB, B1F, AZ)}{L(NB, B2F, AZ)}{L(R2a, R2b, AZO, 4)}{L(V1, R1b, AZO, 4)}
      {rot(A1F, "α'", V3.gris, -18, -2)}{rot(A2F, "α''", V3.gris, -26, 8)}
      {rot(B1F, "β'", AZ, 24, 0)}{rot(B2F, "β''", AZ, 30, 10)}
      {rot(R2b, "r''", AZO, 20, -10)}{rot(R1b, "r'", AZO, 22, -4)}
    </g>
  );
};

/** Ventanal con cielo claro y nubes que se mueven despacio. */
const Ventana: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  return (
    <g>
      <rect x={x - 260} y={-120} width={520} height={760} rx={24} fill="white" />
      <clipPath id={`v${x}`}><rect x={x - 236} y={-96} width={472} height={712} rx={14} /></clipPath>
      <g clipPath={`url(#v${x})`}>
        <rect x={x - 236} y={-96} width={472} height={712} fill="#cfe8fd" />
        {[0, 1].map((i) => {
          const cx = x - 300 + ((t * 18 + i * 330 + x) % 640);
          return <g key={i} fill="white"><ellipse cx={cx} cy={80 + i * 240} rx={90} ry={34} /><ellipse cx={cx + 50} cy={60 + i * 240} rx={60} ry={40} /></g>;
        })}
        <path d={`M${x - 236},540 q120,-90 240,-20 q120,-70 232,10 v90 h-472 Z`} fill="#a9d3f7" />
      </g>
      <rect x={x - 8} y={-96} width={16} height={712} fill="white" />
      <rect x={x - 236} y={250} width={472} height={16} fill="white" />
      <rect x={x - 280} y={640} width={560} height={30} rx={10} fill="white" />
    </g>
  );
};

/** Estantería con libros azules y blancos. */
const Estanteria: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {[0, 1, 2].map((f) => (
      <g key={f}>
        <rect x={x - 230} y={60 + f * 210} width={460} height={18} rx={6} fill="white" />
        {Array.from({ length: 9 }, (_, i) => {
          const h = 120 + ((i * 37 + f * 11) % 50);
          return <rect key={i} x={x - 215 + i * 48} y={60 + f * 210 - h} width={40} height={h} rx={6} fill={[V3.azul, V3.azulMedio, "white", V3.azulOscuro, "#cfe0f3"][(i + f) % 5]} />;
        })}
      </g>
    ))}
  </g>
);

/** Planta en maceta blanca. */
const Planta: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${G})`}>
      <g transform={`rotate(${Math.sin(t * 1.2) * 2})`}>
        {[-40, -15, 10, 35].map((a, i) => <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 120} cy={-260 - Math.cos((a * Math.PI) / 180) * 60} rx={36} ry={110} fill={i % 2 ? "#5fb8a5" : "#7cc9b4"} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 120} ${-260})`} />)}
      </g>
      <path d="M-90,-180 L90,-180 L70,0 L-70,0 Z" fill="white" />
      <rect x={-100} y={-200} width={200} height={34} rx={12} fill="#eef4fb" />
    </g>
  );
};

/** Escenario: sala de estudio luminosa en blanco y azul. */
const Sala: React.FC = () => (
  <g>
    <rect x={-1200} y={-1600} width={9000} height={G + 1600} fill="#eaf4fe" />
    {Array.from({ length: 46 }, (_, i) => <rect key={i} x={-1200 + i * 200} y={-1600} width={100} height={G - 300 + 1600} fill="#e3f0fd" />)}
    <rect x={-1200} y={G - 330} width={9000} height={270} fill="white" />
    <rect x={-1200} y={G - 340} width={9000} height={16} fill="#d6e6f7" />
    <Ventana x={200} />
    <Estanteria x={2230} />
    <Ventana x={3900} />
    <Estanteria x={5420} />
    <Ventana x={6900} />
    {/* reloj */}
    <g transform={`translate(${TX + 640},150)`}><circle r={70} fill="white" stroke={V3.azul} strokeWidth={10} /><path d="M0,0 V-44 M0,0 L30,16" stroke={T} strokeWidth={7} strokeLinecap="round" /></g>
    {/* suelo */}
    <rect x={-1200} y={G - 60} width={9000} height={1600} fill="#d9e7f5" />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-1200} y1={G - 60 + i * 110} x2={7800} y2={G - 60 + i * 110} stroke="#cddeef" strokeWidth={5} />)}
    <rect x={-1200} y={G - 60} width={9000} height={10} fill="#c3d6ea" />
    <Planta x={BX - 900} />
    <Planta x={TX + 820} />
    <Planta x={FIN + 820} />
  </g>
);

/** Mesa con el portátil. */
const Mesa: React.FC = () => (
  <g>
    <rect x={DX - 620} y={G - 330} width={1240} height={36} rx={14} fill="white" />
    <rect x={DX - 620} y={G - 300} width={1240} height={14} fill="#dbe6f2" />
    {[-560, 560].map((dx) => <rect key={dx} x={DX + dx - 16} y={G - 290} width={32} height={260} rx={10} fill="#b9c7d8" />)}
    {/* taza y libros */}
    <g transform={`translate(${DX + 470},${G - 330})`}><rect x={-40} y={-90} width={80} height={90} rx={16} fill={V3.azul} /><path d="M40,-70 q34,0 34,26 q0,26 -34,26" fill="none" stroke={V3.azul} strokeWidth={12} /></g>
    {[0, 1, 2].map((i) => <rect key={i} x={DX - 560 + i * 8} y={G - 330 - 40 - i * 40} width={190} height={38} rx={8} fill={[V3.azulOscuro, "white", V3.azulMedio][i]} stroke="#dbe6f2" strokeWidth={3} />)}
  </g>
);

/** Título del segundo 0: tarjeta blanca grande sobre la pizarra. */
const Titulo: React.FC = () => {
  const t = useT();
  const sal = interpolate(t, [3.8, 4.2], [1, 0], clamp);
  const p = usePop(0, 14);
  if (sal <= 0) return null;
  return (
    <g opacity={sal} transform={`translate(${BX},420) scale(${0.9 + 0.1 * p})`}>
      <rect x={-740} y={-280} width={1480} height={520} rx={44} fill="rgba(20,33,61,0.14)" transform="translate(0,16)" />
      <rect x={-740} y={-280} width={1480} height={520} rx={44} fill="white" stroke={V3.linea} strokeWidth={4} />
      <rect x={-130} y={-230} width={260} height={64} rx={32} fill={V3.azulClaro} />
      <text x={0} y={-186} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={40} fill={AZ}>DIÉDRICO</text>
      <text x={0} y={-10} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={150} letterSpacing={-3} fill={T}>Plano paralelo</text>
      <text x={0} y={110} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={64} fill={V3.gris}>por un punto, en 3 pasos</text>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario, con los dos personajes debajo. */
const Final: React.FC = () => {
  const t = useT();
  const d = 35.8;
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
              <circle r={74} fill={i === 1 ? AZ : V3.azulClaro} />
              <text y={30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={86} fill={i === 1 ? "white" : AZ}>{n}</text>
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
  // posiciones de los personajes
  const xL = tramos(t, [[0, BX - 470], [25.6, BX - 470], [26.6, TX - 540], [30.8, TX - 540], [31.8, DX - 560], [35.0, DX - 560], [36.0, FIN - 280]]);
  const xM = tramos(t, [[0, BX + 470], [25.6, BX + 470], [26.6, TX + 540], [30.8, TX + 540], [31.8, DX + 560], [35.0, DX + 560], [36.0, FIN + 280]]);
  const anda = entre(t, [[25.6, 26.6], [30.8, 31.8], [35.0, 36.0]]);
  const habL = entre(t, [[2.4, 4.0], [7.6, 8.6], [10.0, 13.6], [15.4, 19.6], [21.6, 24.6], [29.6, 30.8], [32.2, 34.6], [37.0, 39.6]]);
  const habM = entre(t, [[0.4, 2.2], [5.8, 7.4], [8.6, 9.0], [19.6, 20.6], [24.6, 25.4], [28.0, 29.4], [34.4, 35.0]]);
  const brazoL = t > 36.0 ? "saludar" : entre(t, [[2.4, 4.0], [10.0, 13.8], [15.4, 20.4], [21.6, 24.6], [27.0, 28.4], [29.6, 30.8], [32.0, 34.8]]) ? "señalar" : t > 7.6 && t < 8.6 ? "arriba" : "abajo";
  const brazoM = t > 36.0 ? "saludar" : entre(t, [[0.4, 2.2], [28.0, 29.4]]) ? "pensar" : entre(t, [[5.8, 7.6]]) ? "señalar" : t > 24.4 && t < 25.4 ? "arriba" : "abajo";
  const cejasM = entre(t, [[0.4, 2.2], [28.0, 29.4]]) ? "duda" : t > 7.6 && t < 8.4 ? "sorpresa" : "normal";
  return (
    <g>
      <Sala />
      <Pizarra cx={BX} cy={LY + 40} w={1100} h={1000}><Construccion /></Pizarra>
      <Truco />
      <Mesa />
      <PortatilV3 x={DX} y={G - 330} escala={0.92} desde={31.2} foco="nombres"><EnPortatil /></PortatilV3>
      <PersonajeV3 x={xM} y={G + 40} tipo="marco" mira={-1} andando={anda} brazo={brazoM} cejas={cejasM}
        boca={cejasM === "sorpresa" ? "o" : habM ? "hablando" : "sonrisa"} escala={0.95} lleva={t > 5 && t < 9 ? "lapiz" : "nada"} />
      <PersonajeV3 x={xL} y={G + 40} tipo="lucia" mira={1} andando={anda} brazo={brazoL} boca={habL ? "hablando" : "sonrisa"} escala={0.95} />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = G + 230;
  const yE = G + 380;
  const cabezaL = (x: number): [number, number] => [x + 40, G - 470];
  const cabezaM = (x: number): [number, number] => [x - 40, G - 470];
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={BX + 300} y={G - 760} texto={"¿Un plano paralelo\nque pase por P?"} desde={0.4} hasta={2.3} cola={cabezaM(BX + 470)} tam={44} />
      <BocadilloV3 x={BX - 300} y={G - 760} texto={"Tres pasos. ¡Mira!"} desde={2.4} hasta={4.0} cola={cabezaL(BX - 470)} tam={44} tono="azul" />
      <PildoraV3 x={BX} y={G + 300} texto="danidemiguel.com" desde={0.8} hasta={4.0} tam={58} />
      {/* error */}
      <BocadilloV3 x={BX + 330} y={G - 700} texto={"Paralelas por P'' y P'...\n¿no?"} desde={5.8} hasta={7.5} cola={cabezaM(BX + 470)} tam={40} tono="rojo" />
      <BocadilloV3 x={BX - 320} y={G - 700} texto={"¡Ojo! P no está\nen las trazas"} desde={7.6} hasta={8.6} cola={cabezaL(BX - 470)} tam={42} />
      <BocadilloV3 x={BX + 360} y={G - 700} texto="Vale, borro" desde={8.6} hasta={9.2} cola={cabezaM(BX + 470)} tam={40} />
      <EtiquetaV3 x={BX} y={yE} texto="Error típico" sub="trazar las trazas por P'' y P'" desde={5.6} hasta={9.0} tono="rojo" tam={50} />
      {/* paso 1 */}
      <PasoV3 n={1} x={BX - 560} y={yP} desde={9.2} hasta={14.2} texto="Horizontal r por P" />
      <EtiquetaV3 x={BX} y={yE} texto="r'' paralela a la LT" desde={10.0} hasta={11.4} tam={48} />
      <EtiquetaV3 x={BX} y={yE} texto="r' paralela a α'" sub="por P'" desde={11.4} hasta={14.2} tam={48} />
      {/* paso 2 (zoom) */}
      <PasoV3 n={2} x={BX - 560} y={yP - 140} desde={14.6} hasta={20.6} texto="Sube a v''" />
      <EtiquetaV3 x={BX - 140} y={yE - 160} texto="r' corta la LT: v'" desde={15.4} hasta={17.6} tam={46} />
      <EtiquetaV3 x={BX - 140} y={yE - 160} texto="Por v'': β'' paralela a α''" sub="traza vertical" desde={17.8} hasta={20.6} tam={44} />
      <BocadilloV3 x={BX + 190} y={G - 740} texto="¡Ahí va β''!" desde={19.6} hasta={20.6} cola={cabezaM(BX + 470)} tam={42} />
      {/* paso 3 */}
      <PasoV3 n={3} x={BX - 560} y={yP} desde={21.0} hasta={25.4} texto="Baja a la LT: β'" />
      <EtiquetaV3 x={BX} y={yE} texto="β' paralela a α'" sub="desde el corte de β'' con la LT" desde={22.2} hasta={24.2} tam={48} />
      <EtiquetaV3 x={BX} y={yE} texto="Listo: β paralelo a α" sub="trazas del mismo nombre, paralelas" desde={24.2} hasta={25.4} tono="verde" tam={48} />
      <BocadilloV3 x={BX + 330} y={G - 760} texto="¡Clavado!" desde={24.6} hasta={25.4} cola={cabezaM(BX + 470)} tam={44} tono="azul" />
      {/* truco */}
      <PildoraV3 x={TX} y={300} texto="Truco" desde={26.6} hasta={30.8} tam={48} />
      <BocadilloV3 x={TX + 360} y={G - 720} texto={"¿Y si r' no corta\nla línea de tierra?"} desde={28.0} hasta={29.5} cola={cabezaM(TX + 540)} tam={40} />
      <BocadilloV3 x={TX - 330} y={G - 720} texto={"Usa el perfil,\nla tercera vista"} desde={29.6} hasta={30.8} cola={cabezaL(TX - 540)} tam={42} tono="azul" />
      <EtiquetaV3 x={TX} y={yE} texto="Trazas paralelas a la LT" sub="la horizontal no corta la LT: no hay v'" desde={27.2} hasta={30.8} tono="naranja" tam={46} />
      {/* web */}
      <PildoraV3 x={DX} y={300} texto="danidemiguel.com" desde={31.2} hasta={35.0} tam={64} />
      <BocadilloV3 x={DX - 360} y={G - 820} texto={"Practícalo en el\nmodo diédrico"} desde={32.0} hasta={34.4} cola={cabezaL(DX - 560)} tam={40} tono="azul" />
      <BocadilloV3 x={DX + 380} y={G - 820} texto="¿Gratis?" desde={34.4} hasta={35.0} cola={cabezaM(DX + 560)} tam={42} />
      <EtiquetaV3 x={DX} y={yE} texto="Línea de tierra y nombres" sub="automáticos, para practicar" desde={32.4} hasta={35.0} tam={52} />
    </g>
  );
};

export const plano_paralelo_web: DefVideo = {
  id: "plano_paralelo_web",
  estilo: "v3",
  D: [0, 4.2, 9.0, 14.4, 20.8, 25.6, 31.0, 35.2, 40.2],
  destacar: ["paralelo", "diédrico", "Error", "trazas", "uno", "horizontal", "dos", "vertical", "tres", "Truco", "perfil", "danidemiguel", "Guárdalo"],
  fondo: () => "#eaf4fe",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.4, "pop", 0.5], [0.8, "pop", 0.4], [2.4, "pop", 0.5],
    [4.8, "tic", 0.5], [5.4, "pop", 0.4], [5.8, "pop", 0.5], [6.0, "tic", 0.5], [6.8, "tic", 0.5], [7.6, "pop", 0.5], [8.3, "whoosh", 0.4],
    [9.2, "pop", 0.6], [10.0, "tic", 0.5], [11.4, "tic", 0.5], [12.4, "ding", 0.5],
    [14.6, "pop", 0.6], [15.4, "pop", 0.5], [16.2, "tic", 0.5], [17.0, "ding", 0.5], [18.0, "tic", 0.5], [19.4, "ding", 0.5], [19.6, "pop", 0.4],
    [21.0, "pop", 0.6], [22.0, "pop", 0.5], [22.6, "tic", 0.5], [24.2, "ding", 0.6], [24.6, "pop", 0.4],
    [25.6, "whoosh", 0.5], [26.8, "tic", 0.5], [27.6, "tic", 0.5], [28.0, "pop", 0.5], [29.6, "ding", 0.5],
    [30.8, "whoosh", 0.5], [31.2, "pop", 0.5], [32.0, "pop", 0.4], [32.6, "ding", 0.5], [34.4, "pop", 0.4],
    [35.0, "whoosh", 0.5], [35.8, "pop", 0.6], [36.8, "pop", 0.5], [37.6, "pop", 0.4], [37.85, "pop", 0.4], [38.1, "pop", 0.4],
  ],
  pasos: [[25.6, 26.6], [30.8, 31.8], [35.0, 36.0]],
};
