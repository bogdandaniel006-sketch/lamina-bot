import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2: verdadera magnitud de un segmento en diédrico (triángulo de la diferencia de cotas).
// Escenario: biblioteca de noche; las láminas cuelgan con pinzas de una guirnalda de luces.
// Frases (diseño): 0 gancho · 4.6 error (medir una proyección) · 10.0 PASO 1 diferencia de cotas en el alzado
// 15.4 PASO 2 perpendicular por B' y llevar la diferencia · 21.0 PASO 3 unir con A' = longitud real
// 26.6 truco: ángulo en A' = ángulo con el PH · 31.8 A'B' paralela a LT → A''B'' ya está en verdadera magnitud
// 37.2 guárdalo + comenta · 42.2 cierre
// Datos (unidad U): Δx = 4, Δalejamiento = 3, Δcota = 6 → planta √(16+9) = 5 · alzado √(16+36) = 7,2
// real √(25+36) = 7,8 ✓ · ángulo con el PH = atan(6/5) = 50° ✓
const G = 1400;
const LY = G - 650;
const U = 44;
const INI = 0;
const Z1 = 1500;
const Z2 = 2500;
const Z3 = 3500;
const Z4 = 4500;
const Z5 = 5500;
const Z6 = 6500;
const FIN = 8000;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d";
const AZUL = "#1673c9";
const VIOLETA = "#6b4cff";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

// coordenadas locales de la lámina (y hacia abajo). LT en y = LTY; alzado arriba, planta abajo.
const LTY = -30;
const XA = -160;
const XB = XA + 4 * U;
const A2: P2 = [XA, LTY - 0.7 * U];
const B2: P2 = [XB, A2[1] - 6 * U];
const A1: P2 = [XA, LTY + 4.2 * U];
const B1: P2 = [XB, A1[1] - 3 * U];
const E2: P2 = [XB, A2[1]]; // pie de la diferencia de cotas en el alzado
// perpendicular a A'B' por B' (A'B' tiene dirección (0.8, −0.6); la perpendicular, (0.6, 0.8))
const C1: P2 = [B1[0] + 0.6 * 6 * U, B1[1] + 0.8 * 6 * U];
const perp = (k: number): P2 => [B1[0] + 0.6 * k * U, B1[1] + 0.8 * k * U];
const mezcla = (a: P2, b: P2, p: number): P2 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

/** Segmento que crece de a a b según p (0→1). */
const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;

/** Rotulador fluorescente: trazo gordo y translúcido bajo una línea. */
const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.65} />;

/** Punto con letra. */
const Pto: React.FC<{ p: P2; k: number; txt: string; dx?: number; dy?: number; color?: string }> = ({ p, k, txt, dx = 16, dy = -16, color = ROSA }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={10} fill={color} stroke={T} strokeWidth={4} />
      <text x={dx} y={dy} fontFamily="Comic" fontSize={46} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke">{txt}</text>
    </g>
  );

/** Insignia de paso v2: número gigante en un cuadrado torcido + texto en pegatina. */
const Paso: React.FC<{ n: number; x: number; y: number; desde: number; texto: string; color: string }> = ({ n, x, y, desde, texto, color }) => {
  const t = useT();
  const p = usePop(desde, 8);
  if (t < desde) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * 25 - 3})`}>
      <rect x={60} y={-56} width={460} height={112} fill={T} transform="translate(12,12)" />
      <rect x={60} y={-56} width={460} height={112} fill="white" stroke={T} strokeWidth={7} />
      <text x={318} y={18} textAnchor="middle" fontFamily="Bloque" fontSize={42} fill={T}>{texto}</text>
      <rect x={-80} y={-90} width={180} height={180} fill={T} transform="translate(14,14) rotate(-6)" />
      <rect x={-80} y={-90} width={180} height={180} fill={color} stroke={T} strokeWidth={8} transform="rotate(-6)" />
      <text x={10} y={58} textAnchor="middle" fontFamily="Comic" fontSize={190} fill={T} transform="rotate(-6)">{n}</text>
    </g>
  );
};

/** Final v2: pegatina «GUÁRDALO» + tarjeta de comentario estilo red social. */
const Final: React.FC = () => {
  const t = useT();
  const d = 37.8;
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
          <text x={-400} y={-138} fontFamily="Bloque" fontSize={36} fill={LAPIZ}>@tú · ahora</text>
          <text x={-400} y={-54} fontFamily="Comic" fontSize={74} letterSpacing={2} fill={T}>¿QUÉ PASO TE CUESTA MÁS?</text>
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

const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [4.2, INI], [5.1, Z1 - 60], [10.0, Z1 - 60], [10.8, Z2 - 60], [15.4, Z2 - 60], [16.2, Z3 - 60], [21.0, Z3 - 60], [21.8, Z4 - 60], [26.6, Z4 - 60], [27.4, Z5 - 60], [31.8, Z5 - 60], [32.6, Z6 - 60], [37.0, Z6 - 60], [37.9, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.2, 0.59], [5.1, 0.95], [10.0, 0.98], [10.8, 0.95], [15.4, 1.0], [16.2, 0.95], [21.0, 0.99], [21.8, 0.95], [26.6, 0.99], [27.4, 0.95], [31.8, 0.99], [32.6, 0.95], [37.0, 0.98], [37.9, 0.56], [42.2, 0.58]]);
  const golpe = (t > 0.5 && t < 0.9 ? Math.sin((t - 0.5) * 60) * 12 : 0) + (t > 7.4 && t < 7.9 ? Math.sin((t - 7.4) * 60) * 9 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

/** Estantería de fondo: un módulo con libros apagados (para que destaque lo de delante). */
const ANCHO_MOD = 800;
const azar = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const LOMOS = ["#3d3470", "#4a2a5e", "#24476b", "#54384a", "#364d3f", "#2f2a58"];
const Modulo = React.memo<{ i: number }>(({ i }) => {
  const x0 = i * ANCHO_MOD;
  const libros: React.ReactNode[] = [];
  for (let f = 0; f < 10; f++) {
    const base = G - 100 - f * 260;
    let x = x0 + 30;
    let n = 0;
    while (x < x0 + ANCHO_MOD - 70) {
      const k = i * 1000 + f * 60 + n++;
      const w = 34 + azar(k) * 36;
      const h = 140 + azar(k + 0.3) * 70;
      if (azar(k + 0.7) > 0.12) {
        libros.push(<g key={k}><rect x={x} y={base - h} width={w} height={h} fill={LOMOS[Math.floor(azar(k + 0.5) * 6)]} stroke={T} strokeWidth={4} />
          <rect x={x + 6} y={base - h + 24} width={w - 12} height={10} fill="rgba(255,255,255,0.12)" /></g>);
      }
      x += w + 3;
    }
    libros.push(<rect key={`b${f}`} x={x0} y={base} width={ANCHO_MOD} height={26} fill="#33295c" stroke={T} strokeWidth={4} />);
  }
  return <g>{libros}<rect x={x0 - 14} y={G - 2800} width={28} height={2730} fill="#3b3069" stroke={T} strokeWidth={4} /></g>;
});

/** Ventanal con luna (gancho y final). */
const Ventana: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${G - 560})`}>
      <rect x={-800} y={-480} width={1600} height={900} fill="#4a3d82" stroke={T} strokeWidth={10} />
      <rect x={-760} y={-440} width={1520} height={820} fill="#10204a" stroke={T} strokeWidth={8} />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={-730 + azar(i) * 1460} cy={-410 + azar(i + 40) * 560} r={3 + azar(i + 80) * 4} fill="white" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
      <circle cx={560} cy={-270} r={95} fill={PAPEL} /><circle cx={525} cy={-295} r={17} fill="#e3d6b4" /><circle cx={590} cy={-240} r={24} fill="#e3d6b4" />
      <path d="M-756,376 V190 h160 v-90 h130 v130 h170 v-70 h190 v110 h150 v-150 h120 v90 h200 v-50 h180 v70 h212 V376 Z" fill="#0a1230" />
      {Array.from({ length: 16 }, (_, i) => <rect key={`w${i}`} x={-730 + i * 92} y={270 + (i % 3) * 30} width={18} height={22} fill={i % 4 ? V2.naranja : V2.lima} opacity={0.65} />)}
      <path d="M0,-440 V380" stroke="#4a3d82" strokeWidth={24} />
    </g>
  );
};

/** Guirnalda de luces de la que cuelgan las láminas. */
const Guirnalda: React.FC = () => {
  const t = useT();
  const yG = G - 1075;
  return (
    <g>
      {[Z1, Z2, Z3, Z4, Z5, Z6].map((z, j) => (
        <g key={z}>
          <path d={`M${z - 500},${yG - 60} Q${z},${yG + 90} ${z + 500},${yG - 60}`} fill="none" stroke={T} strokeWidth={8} />
          {Array.from({ length: 11 }, (_, i) => {
            const u = i / 10;
            const on = Math.sin(t * 5 + i * 1.7 + j) > -0.3;
            return <g key={i}><circle cx={z - 500 + u * 1000} cy={yG - 60 + 300 * u * (1 - u) + 20} r={on ? 30 : 0} fill={[V2.lima, V2.rosa, V2.cian, V2.naranja][(i + j) % 4]} opacity={0.2} />
              <circle cx={z - 500 + u * 1000} cy={yG - 60 + 300 * u * (1 - u) + 20} r={14} fill={on ? [V2.lima, V2.rosa, V2.cian, V2.naranja][(i + j) % 4] : "#4b4470"} stroke={T} strokeWidth={4} /></g>;
          })}
        </g>
      ))}
    </g>
  );
};

/** Lámina colgada con pinzas, se balancea un poco; hijos en coordenadas locales. */
const Lamina: React.FC<{ cx: number; titulo: string; color: string; children?: React.ReactNode }> = ({ cx, titulo, color, children }) => {
  const t = useT();
  const giro = Math.sin(t * 1.3 + cx) * 0.7;
  return (
    <g transform={`translate(${cx},${LY}) rotate(${giro} 0 -380)`}>
      <rect x={-380} y={-370} width={760} height={740} fill={T} transform="translate(16,18)" />
      <rect x={-380} y={-370} width={760} height={740} fill={PAPEL} stroke={T} strokeWidth={6} />
      {Array.from({ length: 17 }, (_, i) => <line key={`v${i}`} x1={XA + (i - 4) * U} y1={-367} x2={XA + (i - 4) * U} y2={367} stroke="#ecdfc0" strokeWidth={2} />)}
      {Array.from({ length: 16 }, (_, i) => <line key={`h${i}`} x1={-377} y1={LTY + (i - 7) * U} x2={377} y2={LTY + (i - 7) * U} stroke="#ecdfc0" strokeWidth={2} />)}
      {[-250, 250].map((x) => (
        <g key={x} transform={`translate(${x},-375)`}>
          <rect x={-17} y={-50} width={34} height={96} rx={6} fill={color} stroke={T} strokeWidth={6} /><path d="M-17,-8 h34" stroke={T} strokeWidth={6} />
        </g>
      ))}
      <rect x={-380} y={318} width={30 + titulo.length * 22} height={52} fill={color} stroke={T} strokeWidth={5} />
      <text x={-362} y={358} fontFamily="Comic" fontSize={40} letterSpacing={2} fill={T}>{titulo}</text>
      {children}
    </g>
  );
};

const Rot: React.FC<{ x: number; y: number; txt: string; color?: string; tam?: number; o?: number }> = ({ x, y, txt, color = LAPIZ, tam = 38, o = 1 }) =>
  o <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily="Comic" fontSize={tam} letterSpacing={1} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke" opacity={o}>{txt}</text>;

/** Línea de tierra + las dos proyecciones del segmento con sus líneas de referencia. */
const Vistas: React.FC<{ a1?: P2; b1?: P2; letras?: boolean }> = ({ a1 = A1, b1 = B1, letras = true }) => (
  <g>
    <Seg a={[-340, LTY]} b={[340, LTY]} color={T} w={6} />
    <path d={`M-340,${LTY + 14} h36 M304,${LTY + 14} h36`} stroke={T} strokeWidth={5} />
    <Seg a={A2} b={a1} w={3} dash="9 8" /><Seg a={B2} b={b1} w={3} dash="9 8" />
    <Seg a={A2} b={B2} color={AZUL} w={9} /><Seg a={a1} b={b1} color={ROSA} w={9} />
    {letras && (
      <g>
        <Pto p={A2} k={1} txt="A''" dx={-58} dy={-8} color={AZUL} /><Pto p={B2} k={1} txt="B''" dx={-64} dy={12} color={AZUL} />
        <Pto p={a1} k={1} txt="A'" dx={-54} dy={14} /><Pto p={b1} k={1} txt="B'" dx={18} dy={-12} />
      </g>
    )}
  </g>
);

/** Regla apoyada en el segmento a-b, por el lado indicado, con la medida. */
const Regla: React.FC<{ a: P2; b: P2; k: number; color: string; medida: string; lado?: number }> = ({ a, b, k, color, medida, lado = 1 }) => {
  if (k <= 0) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const g = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g transform={`translate(${a[0]},${a[1]}) rotate(${g}) translate(0,${lado * (8 + (1 - k) * 200)})`} opacity={Math.min(1, k)}>
      <rect x={-22} y={lado > 0 ? 0 : -66} width={L + 44} height={66} fill={color} stroke={T} strokeWidth={5} />
      {Array.from({ length: Math.floor((L / U) * 2) + 1 }, (_, i) => <line key={i} x1={(i * U) / 2} y1={0} x2={(i * U) / 2} y2={lado * (i % 2 ? 12 : 22)} stroke={T} strokeWidth={4} />)}
      <text x={L / 2} y={lado > 0 ? 58 : -28} textAnchor="middle" fontFamily="Comic" fontSize={38} fill={T}>{medida}</text>
    </g>
  );
};

/** Polígrafo: la proyección miente. */
const Poligrafo: React.FC = () => {
  const t = useT();
  const k = pop(t, 5.8, 9) * interpolate(t, [10.3, 10.6], [1, 0], clamp);
  if (k <= 0) return null;
  const loco = t > 7.4 ? 1 : 0.15;
  const onda = Array.from({ length: 50 }, (_, i) => `${-118 + i * 4.8},${-40 + Math.sin(i * 1.9 + t * 16) * 46 * loco * (0.5 + 0.5 * Math.sin(i * 0.7 + t * 5))}`).join(" ");
  const luz = t > 7.4 && Math.sin(t * 24) > 0;
  return (
    <g transform={`translate(${Z1 + 300},${G - 160}) scale(${k}) rotate(${t > 7.4 ? Math.sin(t * 40) * 1.5 : 0})`}>
      <rect x={-160} y={-120} width={320} height={230} rx={16} fill={T} transform="translate(12,14)" />
      <rect x={-160} y={-120} width={320} height={230} rx={16} fill={V2.violeta} stroke={T} strokeWidth={7} />
      <rect x={-130} y={-98} width={260} height={116} fill="#0c2417" stroke={T} strokeWidth={6} />
      <polyline points={onda} fill="none" stroke={t > 7.4 ? V2.rojo : V2.lima} strokeWidth={5} strokeLinejoin="round" />
      <text x={-40} y={78} textAnchor="middle" fontFamily="Comic" fontSize={40} fill={T}>POLÍGRAFO</text>
      <circle cx={110} cy={64} r={26} fill={luz ? V2.rojo : "#6b1f2c"} stroke={T} strokeWidth={6} />
      {luz && <circle cx={110} cy={64} r={48} fill={V2.rojo} opacity={0.35} />}
    </g>
  );
};

const ZonaError: React.FC = () => {
  const t = useT();
  return (
    <Lamina cx={Z1} titulo="ASÍ NO" color={V2.rojo}>
      <Vistas />
      <Regla a={A1} b={B1} k={pop(t, 5.7)} color={V2.naranja} medida="5 cm" />
      <Regla a={A2} b={B2} k={pop(t, 6.5)} color={V2.cian} medida="7,2 cm" lado={-1} />
      {t > 8.6 && <g transform={`translate(215,-215) scale(${pop(t, 8.6, 8)}) rotate(8)`}>
        <rect x={-120} y={-62} width={240} height={124} fill={V2.lima} stroke={T} strokeWidth={6} />
        <text y={-12} textAnchor="middle" fontFamily="Comic" fontSize={42} fill={T}>EL REAL:</text><text y={44} textAnchor="middle" fontFamily="Comic" fontSize={58} fill={T}>7,8 cm</text>
      </g>}
    </Lamina>
  );
};

/** Barra fluorescente de la diferencia de cotas, entre p y q. */
const Barra: React.FC<{ p: P2; q: P2; k?: number }> = ({ p, q, k = 1 }) => (
  <g><Fluor a={p} b={q} p={k} color={V2.lima} /><Seg a={p} b={q} p={k} color={T} w={5} /></g>
);

const ZonaP1: React.FC = () => {
  const t = useT();
  const o = crece(t, 13.0, 13.4);
  return (
    <Lamina cx={Z2} titulo="PASO 1" color={V2.lima}>
      <Barra p={E2} q={B2} k={crece(t, 12.4, 13.3)} />
      <Vistas />
      <Seg a={A2} b={[XB + 60, A2[1]]} p={crece(t, 11.4, 12.2)} color={VIOLETA} w={4} dash="10 8" />
      {o > 0 && <path d={`M${XB + 34},${B2[1]} h26 V${E2[1]} h-26`} fill="none" stroke={ROSA} strokeWidth={6} opacity={o} />}
      <Rot x={XB + 178} y={-205} txt="DIFERENCIA" color={ROSA} tam={44} o={o} />
      <Rot x={XB + 178} y={-158} txt="DE COTAS: 6" color={ROSA} tam={44} o={o} />
      <Rot x={-285} y={-200} txt="ALZADO" o={1} /><Rot x={-285} y={90} txt="PLANTA" o={1} />
    </Lamina>
  );
};

const AngRecto: React.FC<{ o: number }> = ({ o }) => {
  const a: P2 = [B1[0] - 0.8 * 26, B1[1] + 0.6 * 26];
  const c: P2 = [B1[0] + 0.6 * 26, B1[1] + 0.8 * 26];
  const m: P2 = [a[0] + 0.6 * 26, a[1] + 0.8 * 26];
  return <path d={`M${a} L${m} L${c}`} fill="none" stroke={T} strokeWidth={5} opacity={o} />;
};

const ZonaP2: React.FC = () => {
  const t = useT();
  const v = interpolate(t, [18.7, 19.8], [0, 1], clamp);
  const e = v * v * (3 - 2 * v);
  return (
    <Lamina cx={Z3} titulo="PASO 2" color={V2.cian}>
      <g opacity={0.5}><Barra p={E2} q={B2} /></g>
      <Seg a={B1} b={perp(7)} p={crece(t, 16.9, 17.8)} color={VIOLETA} w={4} dash="10 8" />
      {t > 18.5 && <Barra p={mezcla(E2, B1, e)} q={mezcla(B2, C1, e)} />}
      <Vistas />
      <AngRecto o={crece(t, 17.6, 17.9)} />
      <Pto p={C1} k={pop(t, 19.8, 8)} txt="(B)" dx={22} dy={14} color={VIOLETA} />
      <Rot x={215} y={110} txt="6" tam={54} color={VIOLETA} o={crece(t, 19.8, 20.1)} />
      <Rot x={XB + 60} y={-180} txt="6" tam={54} color={VIOLETA} />
    </Lamina>
  );
};

/** Post-it en perspectiva: el triángulo de pie sobre el plano horizontal. */
const Postit: React.FC<{ x: number; y: number; desde: number; hasta: number; angulo?: boolean }> = ({ x, y, desde, hasta, angulo }) => {
  const t = useT();
  const k = pop(t, desde, 9) * interpolate(t, [hasta - 0.3, hasta], [1, 0], clamp);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${k}) rotate(4)`}>
      <rect x={-165} y={-165} width={330} height={320} fill={T} transform="translate(12,14)" />
      <rect x={-165} y={-165} width={330} height={320} fill="#fff3a8" stroke={T} strokeWidth={6} />
      <path d="M-140,85 L-60,20 L145,20 L80,85 Z" fill="#bfe9f5" stroke={T} strokeWidth={4} />
      <path d="M-85,66 L75,40 L75,-95 Z" fill={V2.lima} opacity={0.55} />
      <path d="M75,40 V-95" stroke={T} strokeWidth={6} /><path d="M-85,66 L75,40" stroke={ROSA} strokeWidth={7} strokeLinecap="round" />
      <path d="M-85,66 L75,-95" stroke={AZUL} strokeWidth={9} strokeLinecap="round" />
      <path d="M61,42 v-15 l14,-3" fill="none" stroke={T} strokeWidth={4} />
      {angulo && <path d="M-85,66 L-36,58 A50,50 0 0 0 -50,31 Z" fill={V2.naranja} stroke={T} strokeWidth={4} />}
      <text x={-30} y={-52} textAnchor="middle" fontFamily="Comic" fontSize={42} fill={AZUL}>REAL</text>
      <text x={108} y={-18} textAnchor="middle" fontFamily="Comic" fontSize={42} fill={T}>6</text>
      <text x={0} y={134} textAnchor="middle" fontFamily="Comic" fontSize={38} fill={T}>{angulo ? "EL MISMO ÁNGULO" : "ASÍ ES EN 3D"}</text>
    </g>
  );
};

const Triangulo: React.FC<{ p: number }> = ({ p }) => {
  const t = useT();
  return (
    <g>
      {p >= 1 && <polygon points={[A1, B1, C1].map((q) => q.join(",")).join(" ")} fill={V2.lima} opacity={0.28 + 0.1 * Math.sin(t * 6)} />}
      <Barra p={B1} q={C1} />
      <Fluor a={A1} b={C1} p={p} color={V2.cian} />
      <Seg a={A1} b={C1} p={p} color={VIOLETA} w={11} />
    </g>
  );
};

const ZonaP3: React.FC = () => {
  const t = useT();
  return (
    <Lamina cx={Z4} titulo="PASO 3" color={V2.naranja}>
      <Triangulo p={crece(t, 22.2, 23.2)} />
      <Vistas />
      <AngRecto o={1} />
      <Pto p={C1} k={1} txt="(B)" dx={22} dy={14} color={VIOLETA} />
      <Regla a={A1} b={C1} k={pop(t, 23.8, 9)} color={V2.lima} medida="7,8 cm" />
    </Lamina>
  );
};

const ZonaTruco: React.FC = () => {
  const t = useT();
  const k = crece(t, 27.8, 28.5);
  const a0 = Math.atan2(B1[1] - A1[1], B1[0] - A1[0]);
  const a1 = a0 + (Math.atan2(C1[1] - A1[1], C1[0] - A1[0]) - a0) * k;
  const r = 96;
  return (
    <Lamina cx={Z5} titulo="TRUCO" color={V2.rosa}>
      <Triangulo p={1} />
      {k > 0 && <path d={`M${A1} L${A1[0] + r * Math.cos(a0)},${A1[1] + r * Math.sin(a0)} A${r},${r} 0 0 1 ${A1[0] + r * Math.cos(a1)},${A1[1] + r * Math.sin(a1)} Z`} fill={V2.naranja} stroke={T} strokeWidth={5} />}
      <Vistas />
      <AngRecto o={1} />
      <Pto p={C1} k={1} txt="(B)" dx={22} dy={14} color={VIOLETA} />
      <Rot x={A1[0] + 62} y={A1[1] + 8} txt="50°" tam={38} color={T} o={crece(t, 28.5, 28.8)} />
    </Lamina>
  );
};

const ZonaParalela: React.FC = () => {
  const t = useT();
  const y = LTY + 2.8 * U;
  return (
    <Lamina cx={Z6} titulo="REGALO" color={V2.lima}>
      <Fluor a={[XA - 40, y]} b={[XB + 40, y]} p={crece(t, 32.8, 33.5)} color={V2.cian} />
      <Vistas a1={[XA, y]} b1={[XB, y]} />
      {[y, LTY].map((yy) => <path key={yy} d={`M-82,${yy - 14} l12,14 l-12,14 M-66,${yy - 14} l12,14 l-12,14`} fill="none" stroke={T} strokeWidth={5} opacity={crece(t, 33.4, 33.7)} />)}
      <Regla a={A2} b={B2} k={pop(t, 35.7, 9)} color={V2.lima} medida="¡ESTA SÍ!" lado={-1} />
    </Lamina>
  );
};

/** El triángulo, despedido (frase 7). */
const TrianguloTriste: React.FC = () => {
  const t = useT();
  const k = pop(t, 34.2, 8);
  if (k <= 0) return null;
  const cae = crece(t, 35.6, 36.8);
  return (
    <g transform={`translate(${Z6 + 300 + cae * 40},${G - 90}) scale(${k}) rotate(${cae * 12})`}>
      <path d="M-130,60 L130,60 L130,-150 Z" fill={V2.violeta} stroke={T} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={40} cy={-8} r={10} fill={T} /><circle cx={88} cy={-8} r={10} fill={T} />
      <path d="M22,-28 l26,-14 M80,-42 l26,14" stroke={T} strokeWidth={7} strokeLinecap="round" />
      <path d="M48,36 q16,-18 32,0" fill="none" stroke={T} strokeWidth={6} strokeLinecap="round" />
      <path d={`M36,${8 + ((t * 40) % 34)} q-9,14 0,18 q9,-4 0,-18`} fill={V2.cian} stroke={T} strokeWidth={3} />
    </g>
  );
};

/** Gancho: el mismo segmento, con dos medidas y cara de no haber roto un plato. */
const Sospechoso: React.FC<{ x: number; desde: number; vista: string; medida: string; largo: number; giro: number; color: string; seg: string }> = ({ x, desde, vista, medida, largo, giro, color, seg }) => {
  const t = useT();
  const k = pop(t, desde, 8);
  const sal = interpolate(t, [4.6, 5.0], [1, 0], clamp);
  if (k <= 0 || sal <= 0) return null;
  return (
    <g transform={`translate(${x},${G - 590}) scale(${k}) rotate(${Math.sin(t * 3 + x) * 2})`} opacity={sal}>
      <rect x={-260} y={-290} width={520} height={560} fill={T} transform="translate(18,20)" />
      <rect x={-260} y={-290} width={520} height={560} fill={PAPEL} stroke={T} strokeWidth={9} />
      <rect x={-260} y={-290} width={520} height={100} fill={color} stroke={T} strokeWidth={9} />
      <text y={-212} textAnchor="middle" fontFamily="Comic" fontSize={84} letterSpacing={4} fill={T}>{vista}</text>
      <g transform={`translate(0,-38) rotate(${giro})`}>
        <path d={`M${-largo / 2},0 H${largo / 2}`} stroke={T} strokeWidth={70} strokeLinecap="round" /><path d={`M${-largo / 2},0 H${largo / 2}`} stroke={seg} strokeWidth={54} strokeLinecap="round" />
        <g transform={`rotate(${-giro})`}>
          <circle cx={-24} r={20} fill="white" stroke={T} strokeWidth={5} /><circle cx={24} r={20} fill="white" stroke={T} strokeWidth={5} />
          <circle cx={-24 + Math.sin(t * 5) * 9} r={8} fill={T} /><circle cx={24 + Math.sin(t * 5) * 9} r={8} fill={T} />
        </g>
      </g>
      <text y={232} textAnchor="middle" fontFamily="Comic" fontSize={130} fill={T}>{medida}</text>
    </g>
  );
};

const Titulo: React.FC = () => {
  const t = useT();
  const p = 0.6 + 0.4 * usePop(0, 9);
  const sal = interpolate(t, [4.3, 4.7], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1310}) scale(${p * lat * 1.16}) rotate(-4)`} opacity={sal}>
      <rect x={-760} y={-170} width={1520} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-760} y={-170} width={1520} height={250} fill={V2.cian} stroke={T} strokeWidth={12} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Comic" fontSize={200} letterSpacing={4} fill={T}>¿CUÁNTO MIDE?</text>
      <g transform="translate(40,150) rotate(3)">
        <rect x={-640} y={-70} width={1280} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-640} y={-70} width={1280} height={130} fill={V2.lima} stroke={T} strokeWidth={10} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Bloque" fontSize={56} fill={T}>VERDADERA MAGNITUD · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Pila de libros gigantes del primer plano. */
const Libros: React.FC<{ x: number; c: string[] }> = ({ x, c }) => (
  <g>{c.map((k, i) => <g key={i} transform={`translate(${x + (i % 2) * 26},${G + 470 - i * 74}) rotate(${i % 2 ? 2 : -2})`}>
    <rect x={-190} y={-36} width={380} height={72} rx={8} fill={k} stroke={T} strokeWidth={7} /><rect x={150} y={-24} width={40} height={48} fill={PAPEL} stroke={T} strokeWidth={5} /><path d="M-140,-34 V34" stroke={T} strokeWidth={6} /></g>)}</g>
);
/** Cinta métrica. */
const Cinta: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${G + 420})`}>
    <rect x={40} y={34} width={330} height={34} fill={V2.lima} stroke={T} strokeWidth={6} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${100 + i * 26},36 v${i % 2 ? 10 : 18}`} stroke={T} strokeWidth={4} />)}
    <rect x={-80} y={-80} width={170} height={150} rx={40} fill={V2.naranja} stroke={T} strokeWidth={8} /><circle cx={5} cy={-5} r={38} fill={PAPEL} stroke={T} strokeWidth={7} />
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const c = camara(t);
  const medio = 540 / c.s + 60;
  const X = (z: number) => z - 470;
  const xN = tramos(t, [[0, INI], [4.2, INI], [5.3, X(Z1)], [10.0, X(Z1)], [11.0, X(Z2)], [15.4, X(Z2)], [16.4, X(Z3)], [21.0, X(Z3)], [22.0, X(Z4)], [26.6, X(Z4)], [27.6, X(Z5)], [31.8, X(Z5)], [32.8, X(Z6)], [37.0, X(Z6)], [38.2, FIN - 640]]);
  const esc = tramos(t, [[0, 2.1], [4.2, 2.1], [5.0, 1.15], [37.0, 1.15], [38.1, 1.7]]);
  const anda = [[4.2, 5.3], [10, 11], [15.4, 16.4], [21, 22], [26.6, 27.6], [31.8, 32.8], [37, 38.2]].some(([a, b]) => t > a && t < b);
  const enfadado = (t > 0.1 && t < 4.2) || (t > 7.4 && t < 10.0) || (t > 24.6 && t < 25.8);
  const sorpresa = t > 28.6 && t < 31.4;
  const brazo = (t > 0.4 && t < 2.0) || (t > 24.2 && t < 26.4) || t > 38.2 ? "arriba"
    : [[5.3, 7.4], [11, 15.2], [16.4, 20.8], [22, 24.2], [27.6, 31.6], [32.8, 34.2], [35.6, 37]].some(([a, b]) => t > a && t < b) ? "señalar" : "abajo";
  const habla = t > 38.4 && t < 42;
  const primero = Math.floor((c.x - medio) / ANCHO_MOD);
  const ultimo = Math.floor((c.x + medio) / ANCHO_MOD);
  return (
    <g>
      <rect x={c.x - medio} y={G - 3000} width={medio * 2} height={3000} fill="#1a1534" />
      {Array.from({ length: ultimo - primero + 1 }, (_, i) => <Modulo key={primero + i} i={primero + i} />)}
      <rect x={c.x - medio} y={G - 3000} width={medio * 2} height={3000} fill={V2.noche} opacity={0.42} />
      <Ventana x={INI} /><Ventana x={FIN} />
      {/* suelo de la biblioteca */}
      <rect x={c.x - medio} y={G - 80} width={medio * 2} height={1500} fill="#0f0d1e" />
      <rect x={c.x - medio} y={G - 80} width={medio * 2} height={10} fill={V2.cian} />
      {Array.from({ length: 60 }, (_, i) => <line key={i} x1={-1400 + i * 180} y1={G - 70} x2={-1560 + i * 180} y2={G + 500} stroke="#1d1836" strokeWidth={6} />)}
      <Guirnalda />
      <ZonaError /><ZonaP1 /><ZonaP2 /><ZonaP3 /><ZonaTruco /><ZonaParalela />
      <Poligrafo />
      <Postit x={Z4 + 290} y={G - 170} desde={24.6} hasta={27.2} />
      <Postit x={Z5 + 290} y={G - 170} desde={29.2} hasta={32.4} angulo />
      <TrianguloTriste />
      <Sospechoso x={-560} desde={0.3} vista="ALZADO" medida="7,2 cm" largo={280} giro={-56} color={V2.naranja} seg={V2.cian} />
      <Sospechoso x={560} desde={1.5} vista="PLANTA" medida="5 cm" largo={195} giro={-37} color={V2.violeta} seg={V2.rosa} />
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={t > 2.2 && t < 3.2 ? -1 : 1} andando={anda} brazo={brazo}
        boca={enfadado || sorpresa ? "o" : habla ? "hablando" : "sonrisa"} cejas={enfadado ? "enfado" : sorpresa ? "sorpresa" : undefined} escala={esc} />
      {/* primer plano: mesa de la biblioteca */}
      <rect x={c.x - medio} y={G + 330} width={medio * 2} height={1000} fill={V2.violeta} stroke={T} strokeWidth={8} />
      {Array.from({ length: 48 }, (_, i) => <line key={`m${i}`} x1={-1400 + i * 220} y1={G + 345} x2={-1240 + i * 220} y2={G + 1300} stroke="#8465ee" strokeWidth={8} />)}
      <Libros x={-640} c={[V2.rosa, V2.lima, V2.naranja]} /><Cinta x={420} />
      <Libros x={Z1 - 330} c={[V2.cian, V2.rosa]} /><Cinta x={Z1 + 130} />
      <Libros x={Z5 + 250} c={[V2.naranja, V2.lima]} /><Cinta x={Z5 - 420} />
      <Libros x={Z6 - 330} c={[V2.rosa, V2.cian]} /><Cinta x={Z6 + 130} />
      <Libros x={FIN + 620} c={[V2.cian, V2.naranja, V2.lima]} /><Cinta x={FIN - 700} />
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
      <BocadilloComic x={INI} y={G - 720} texto="¡¿CUÁL?!" desde={2.2} hasta={4.2} cola={[INI + 20, G - 470]} grito tam={96} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="MEDIR UNA PROYECCIÓN" desde={5.6} hasta={7.3} color={V2.naranja} tam={54} />
      <Onomatopeya x={Z1 + 230} y={G - 360} texto="¡MENTIRA!" desde={7.4} dura={1.6} color={V2.rojo} tam={74} />
      <Pegatina x={Z1} y={yS} texto="SALE MÁS CORTO" sub="que el segmento de verdad" desde={8.4} hasta={10.0} color={V2.rojo} tam={62} desdeLado={-1} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={G + 410} desde={10.4} texto="MIDE LA SUBIDA" color={V2.lima} />
      <Pegatina x={Z2} y={yS} texto="EN EL ALZADO" desde={11.2} hasta={12.8} color={V2.cian} tam={60} />
      <Pegatina x={Z2} y={yS} texto="DIFERENCIA DE COTAS" sub="lo que B está más alto que A" desde={13.0} hasta={15.3} color={V2.lima} tam={54} desdeLado={-1} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={G + 410} desde={15.8} texto="LLÉVALA A 90°" color={V2.cian} />
      <Pegatina x={Z3} y={yS} texto="PERPENDICULAR POR B'" sub="a la proyección A'B', en la planta" desde={16.8} hasta={18.6} color={V2.naranja} tam={52} />
      <Pegatina x={Z3} y={yS} texto="LA MISMA DIFERENCIA" desde={18.9} hasta={20.9} color={V2.lima} tam={56} desdeLado={-1} />
      <Onomatopeya x={Z3 + 330} y={G - 190} texto="¡CLAC!" desde={19.8} dura={1.0} color={V2.naranja} tam={70} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={G + 410} desde={21.4} texto="UNE CON A'" color={V2.naranja} />
      <Pegatina x={Z4} y={yS} texto="HIPOTENUSA = REAL" sub="verdadera magnitud" desde={23.6} hasta={26.5} color={V2.lima} tam={58} />
      <BocadilloComic x={Z4 - 350} y={G - 365} texto="¡POR FIN!" desde={24.4} hasta={26.4} cola={[Z4 - 450, G - 260]} grito tam={56} color={V2.cian} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="ÁNGULO EN A'" desde={27.8} hasta={29.1} color={V2.naranja} tam={64} />
      <Pegatina x={Z5} y={yS} texto="= ÁNGULO CON EL PH" sub="dos respuestas con un triángulo" desde={29.3} hasta={31.7} color={V2.rosa} tam={56} desdeLado={-1} />
      <Onomatopeya x={Z5 + 250} y={LY - 250} texto="¡2×1!" desde={30.2} dura={1.3} color={V2.naranja} tam={84} />
      {/* paralela */}
      <Pegatina x={Z6} y={yS} texto="A'B' PARALELA A LA LT" desde={32.6} hasta={34.2} color={V2.cian} tam={54} />
      <BocadilloComic x={Z6 + 250} y={G - 350} texto="¿Y YO QUÉ?" desde={34.5} hasta={36.8} cola={[Z6 + 350, G - 190]} tam={50} />
      <Pegatina x={Z6} y={yS} texto="MIDE EL ALZADO" sub="A''B'' ya es la longitud real" desde={35.6} hasta={37.0} color={V2.lima} tam={62} desdeLado={-1} />
      {/* final */}
      <Pegatina x={FIN} y={G + 250} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={40.2} hasta={42.2} color={V2.cian} tam={62} />
    </g>
  );
};

export const verdadera_magnitud_humor: DefVideo = {
  id: "verdadera_magnitud_humor",
  estilo: "v2",
  D: [0, 4.6, 10.0, 15.4, 21.0, 26.6, 31.8, 37.2, 42.2],
  destacar: ["cojones", "distinto", "Error", "Miente", "corto", "uno", "cotas", "dos", "perpendicular", "tres", "hipotenusa", "real", "joder", "Truco", "ángulo", "inclinación", "paralela", "leches", "alzado", "Guárdalo", "comenta"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.3, "pop"], [0.5, "golpe"], [1.5, "golpe"], [2.2, "pop"],
    [4.2, "whoosh"], [5.7, "whoosh", 0.5], [5.8, "pop"], [6.5, "tic"], [7.4, "golpe"], [7.5, "tic"], [7.7, "tic"], [7.9, "tic"], [8.6, "ding"],
    [10.0, "whoosh"], [10.4, "golpe"], [11.4, "whoosh", 0.4], [12.4, "whoosh", 0.4], [13.2, "ding"],
    [15.4, "whoosh"], [15.8, "golpe"], [16.9, "whoosh", 0.4], [17.7, "tic"], [18.7, "whoosh"], [19.8, "golpe"],
    [21.0, "whoosh"], [21.4, "golpe"], [22.2, "whoosh", 0.4], [23.6, "ding"], [23.8, "pop"], [24.4, "pop"], [24.6, "pop", 0.6],
    [26.6, "whoosh"], [27.8, "whoosh", 0.4], [28.5, "pop"], [29.2, "pop"], [30.2, "golpe"], [30.2, "ding"],
    [31.8, "whoosh"], [32.8, "whoosh", 0.4], [33.5, "tic"], [34.2, "pop"], [34.5, "pop"], [35.7, "ding"],
    [37.0, "whoosh"], [37.8, "golpe"], [39.1, "pop"], [39.8, "pop", 0.5], [40.1, "pop", 0.5], [40.4, "pop", 0.5],
  ],
  pasos: [[4.2, 5.3], [10.0, 11.0], [15.4, 16.4], [21.0, 22.0], [26.6, 27.6], [31.8, 32.8], [37.0, 38.2]],
};
