import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, PortatilDiedrico, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2: visibilidad de una recta en diédrico (por qué cuadrantes pasa y qué parte se ve).
// Escenario: andén de metro de noche; la recta es un tren con tres vagones y solo se ve el del primer cuadrante.
// Frases (diseño): 0 gancho · 4.6 error (toda continua) · 10.0 PASO 1 trazas V y H = 3 trozos
// 15.4 PASO 2 un punto por trozo; P'' arriba y P' abajo = 1.er cuadrante, continua
// 21.4 PASO 3 las dos arriba = 2.º; las dos abajo = 4.º; a rayas · 27.4 truco: como mucho 3 cuadrantes
// 32.8 modo diédrico (visibilidad) · 38.2 guárdalo + comenta · 43.2 cierre
// Datos: V = (x −130, cota 170, alejamiento 0) · H = (x 130, cota 0, alejamiento 150).
// x < −130: cota > 0 y alejamiento < 0 → las dos proyecciones encima de la LT → 2.º ✓
// −130 < x < 130: cota > 0 y alejamiento > 0 → r'' encima, r' debajo → 1.º ✓
// x > 130: cota < 0 y alejamiento > 0 → las dos debajo → 4.º ✓ · (r'' debajo y r' encima sería el 3.º)
const G = 1400;
const LY = G - 650;
const INI = 0;
const Z1 = 1700;
const Z2 = 2700;
const Z3 = 3700;
const Z4 = 4700;
const Z5 = 5700;
const Z6 = 6700;
const FIN = 8400;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d";
const AZUL = "#1673c9";
const VIOLETA = "#6b4cff";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

// coordenadas locales de la lámina (y hacia abajo)
const LTY = -10;
const XV = -130;
const XH = 130;
const XMIN = -285;
const XMAX = 285;
const alz = (x: number): P2 => [x, LTY - 170 + ((x - XV) / (XH - XV)) * 170];
const pla = (x: number): P2 => [x, LTY + ((x - XV) / (XH - XV)) * 150];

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
  const d = 38.8;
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

const Rot: React.FC<{ x: number; y: number; txt: string; color?: string; tam?: number; o?: number; fuente?: string }> = ({ x, y, txt, color = LAPIZ, tam = 38, o = 1, fuente = "Comic" }) =>
  o <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily={fuente} fontSize={tam} letterSpacing={1} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke" opacity={o}>{txt}</text>;


const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [4.2, INI], [5.1, Z1 - 60], [10.0, Z1 - 60], [10.8, Z2 - 60], [15.4, Z2 - 60], [16.2, Z3 - 60], [21.4, Z3 - 60], [22.2, Z4 - 60], [27.4, Z4 - 60], [28.2, Z5 - 60], [32.6, Z5 - 60], [33.4, Z6 - 20], [38.0, Z6 - 20], [38.9, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.2, 0.59], [5.1, 0.95], [10.0, 0.98], [10.8, 0.95], [15.4, 1.0], [16.2, 0.95], [21.4, 0.99], [22.2, 0.95], [27.4, 0.99], [28.2, 0.95], [32.6, 0.98], [33.4, 0.95], [38.0, 1.0], [38.9, 0.56], [43.2, 0.58]]);
  const golpe = (t > 0.9 && t < 1.3 ? Math.sin((t - 0.9) * 60) * 12 : 0) + (t > 7.4 && t < 7.8 ? Math.sin((t - 7.4) * 60) * 9 : 0) + (t > 30.9 && t < 31.3 ? Math.sin((t - 30.9) * 60) * 9 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

/* ---------- Estación ---------- */
const ANCHO = 900;
const Pared = React.memo<{ i: number }>(({ i }) => {
  const x0 = i * ANCHO;
  return (
    <g>
      {Array.from({ length: 23 }, (_, f) => Array.from({ length: 8 }, (_, c) => (
        (f * 7 + c * 3 + i) % 11 === 0 ? <rect key={`${f}-${c}`} x={x0 + c * 112.5 + (f % 2) * 56} y={G - 400 - f * 84} width={112.5} height={84} fill="#322a5c" /> : null
      )))}
      {Array.from({ length: 23 }, (_, f) => (
        <path key={f} d={`M${x0},${G - 400 - f * 84} h${ANCHO} ${Array.from({ length: 8 }, (_, c) => `M${x0 + c * 112.5 + (f % 2) * 56},${G - 400 - f * 84} v84`).join(" ")}`} stroke="#3a3168" strokeWidth={4} fill="none" />
      ))}
      <rect x={x0} y={G - 300} width={ANCHO} height={44} fill={V2.violeta} opacity={0.55} />
      <rect x={x0 + 120} y={G - 1890} width={560} height={30} rx={15} fill={PAPEL} opacity={0.75} />
      <rect x={x0 + 90} y={G - 1905} width={620} height={60} rx={30} fill={PAPEL} opacity={0.1} />
      {/* columna */}
      <rect x={x0 - 26} y={G - 2600} width={52} height={2520} fill="#453a7c" stroke={T} strokeWidth={5} />
    </g>
  );
});

const Vias: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <g>
    <rect x={a} y={G - 200} width={b - a} height={130} fill="#0b0917" />
    {Array.from({ length: Math.ceil((b - a) / 90) + 1 }, (_, i) => <rect key={i} x={Math.floor(a / 90) * 90 + i * 90} y={G - 140} width={46} height={18} fill="#3a2d3f" />)}
    <path d={`M${a},${G - 150} H${b}`} stroke="#8b86a8" strokeWidth={9} />
  </g>
);

/** Vagón de la recta: el visible va pintado; los otros, solo a rayas. */
const Vagon: React.FC<{ x: number; visible: boolean; n: string; puerta: string }> = ({ x, visible, n, puerta }) => {
  const t = useT();
  const raya = { fill: "none", stroke: PAPEL, strokeWidth: 9, strokeDasharray: "34 26", strokeDashoffset: -t * 40 };
  if (!visible) return (
    <g transform={`translate(${x},${G - 170})`} opacity={0.8}>
      <rect x={-270} y={-520} width={540} height={500} rx={44} {...raya} />
      <rect x={-210} y={-430} width={420} height={190} rx={20} {...raya} />
      <text y={-90} textAnchor="middle" fontFamily="Bloque" fontSize={100} fill={PAPEL}>{n}</text>
    </g>
  );
  const ojo = Math.sin(t * 2.5) * 16;
  return (
    <g transform={`translate(${x},${G - 170})`}>
      <rect x={-270} y={-520} width={540} height={500} rx={44} fill={V2.rosa} stroke={T} strokeWidth={10} />
      <rect x={-270} y={-190} width={540} height={34} fill={V2.lima} stroke={T} strokeWidth={6} />
      <rect x={-210} y={-440} width={420} height={210} rx={24} fill="#bfe9f5" stroke={T} strokeWidth={9} />
      {[-85, 85].map((ox) => <g key={ox}><circle cx={ox} cy={-335} r={62} fill="white" stroke={T} strokeWidth={8} /><circle cx={ox + ojo} cy={-328} r={24} fill={T} /></g>)}
      <text y={-64} textAnchor="middle" fontFamily="Comic" fontSize={92} letterSpacing={3} fill={T}>{puerta}</text>
      {[-170, 170].map((r) => <circle key={r} cx={r} cy={2} r={38} fill="#3b3f63" stroke={T} strokeWidth={9} />)}
    </g>
  );
};
const Tren: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},0)`}>
    <path d={`M-340,${G - 240} h60 M280,${G - 240} h60`} stroke={PAPEL} strokeWidth={14} />
    <Vagon x={-610} visible={false} n="2.º" puerta="" />
    <Vagon x={0} visible n="1.º" puerta="RECTA r" />
    <Vagon x={610} visible={false} n="4.º" puerta="" />
  </g>
);

/** Cartel publicitario del andén: marco con focos y la lámina dentro; hijos en coordenadas locales. */
const Cartel: React.FC<{ cx: number; titulo: string; color: string; children?: React.ReactNode }> = ({ cx, titulo, color, children }) => {
  const t = useT();
  return (
    <g transform={`translate(${cx},${LY})`}>
      {[-240, 0, 240].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 24},-452 L${x - 110},-372 H${x + 110} L${x + 24},-452 Z`} fill={PAPEL} opacity={0.22 + 0.05 * Math.sin(t * 9 + i * 2)} />
          <path d={`M${x},-400 v-40`} stroke={T} strokeWidth={10} /><rect x={x - 34} y={-470} width={68} height={30} rx={10} fill={color} stroke={T} strokeWidth={6} />
        </g>
      ))}
      <rect x={-404} y={-394} width={808} height={788} rx={18} fill={T} transform="translate(16,18)" />
      <rect x={-404} y={-394} width={808} height={788} rx={18} fill="#4a3d82" stroke={T} strokeWidth={8} />
      <rect x={-372} y={-362} width={744} height={724} fill={PAPEL} stroke={T} strokeWidth={6} />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-372 + (i + 1) * 43.5},-359 V359 M-369,${-362 + (i + 1) * 43} H369`} stroke="#ecdfc0" strokeWidth={2} />)}
      <rect x={-404} y={342} width={34 + titulo.length * 23} height={54} fill={color} stroke={T} strokeWidth={5} />
      <text x={-384} y={384} fontFamily="Comic" fontSize={42} letterSpacing={2} fill={T}>{titulo}</text>
      {children}
    </g>
  );
};

/** Zonas verticales de la lámina separadas por las trazas. */
const BANDAS: [number, number, string][] = [[-369, XV, V2.naranja], [XV, XH, V2.lima], [XH, 369, V2.cian]];
const Bandas: React.FC<{ o: number[] }> = ({ o }) => (
  <g>{BANDAS.map(([a, b, c], i) => o[i] > 0 && <rect key={i} x={a} y={-359} width={b - a} height={718} fill={c} opacity={0.3 * o[i]} />)}</g>
);

const LT: React.FC = () => (
  <g><Seg a={[-340, LTY]} b={[340, LTY]} color={T} w={6} /><path d={`M-340,${LTY + 14} h36 M304,${LTY + 14} h36`} stroke={T} strokeWidth={5} /></g>
);

/** Las dos proyecciones, por trozos: "n" normal (sin decidir), "v" vista, "o" oculta. */
const Recta: React.FC<{ e: string }> = ({ e }) => {
  const xs = [XMIN, XV, XH, XMAX];
  return (
    <g>
      {[alz, pla].map((f, j) => [0, 1, 2].map((i) => (
        <Seg key={`${j}${i}`} a={f(xs[i])} b={f(xs[i + 1])} color={j ? ROSA : AZUL} w={e[i] === "v" ? 13 : e[i] === "o" ? 7 : 8} dash={e[i] === "o" ? "15 19" : undefined} />
      )))}
    </g>
  );
};
const Nombres: React.FC = () => (
  <g><Rot x={-20} y={alz(0)[1] - 34} txt="r''" color={AZUL} tam={50} /><Rot x={-20} y={pla(0)[1] + 62} txt="r'" color={ROSA} tam={50} /></g>
);
const Trazas: React.FC<{ v?: number; h?: number; letras?: boolean }> = ({ v = 1, h = 1, letras = true }) => (
  <g>
    <Seg a={pla(XV)} b={alz(XV)} p={Math.min(1, v)} w={4} dash="9 8" /><Seg a={alz(XH)} b={pla(XH)} p={Math.min(1, h)} w={4} dash="9 8" />
    {letras && <g>
      <Pto p={pla(XV)} k={pop01(v, 0)} txt="v'" dx={-12} dy={52} /><Pto p={alz(XV)} k={pop01(v, 1)} txt="v''" dx={12} dy={-18} color={AZUL} />
      <Pto p={alz(XH)} k={pop01(h, 0)} txt="h''" dx={-8} dy={-20} color={AZUL} /><Pto p={pla(XH)} k={pop01(h, 1)} txt="h'" dx={-50} dy={42} />
    </g>}
  </g>
);
/** v en 0..1: el primer punto sale al empezar y el segundo al llegar. */
const pop01 = (v: number, cual: 0 | 1) => (cual ? (v >= 1 ? 1 : 0) : Math.min(1, v * 8));

/** Esquema de perfil: los dos planos de canto, los 4 cuadrantes, el ojo en el 1.º y la recta que cae del 2.º al 4.º. */
const Perfil: React.FC<{ e: number; luz: number[]; p: number; ojo?: number }> = ({ e, luz, p, ojo = 1 }) => {
  const q: [number, number, string, string][] = [[1, -1, "1.º", V2.lima], [-1, -1, "2.º", V2.naranja], [-1, 1, "3.º", V2.violeta], [1, 1, "4.º", V2.cian]];
  const L = (x: number): P2 => [x * e, (-55 + x * 0.9) * e];
  const xh = 55 / 0.9;
  return (
    <g>
      {q.map(([sx, sy, n, c], i) => (
        <g key={n}>
          <rect x={sx > 0 ? 0 : -140 * e} y={sy > 0 ? 0 : -130 * e} width={140 * e} height={130 * e} fill={c} opacity={0.16 + 0.5 * luz[i]} />
          <text x={sx * (i === 0 ? 92 : i === 3 ? 34 : 100) * e} y={(sy > 0 ? 112 : -88) * e} textAnchor="middle" fontFamily="Bloque" fontSize={30 * e} fill={T} opacity={0.35 + 0.65 * luz[i]}>{n}</text>
        </g>
      ))}
      <Seg a={[0, -135 * e]} b={[0, 135 * e]} color={T} w={4 * e} /><Seg a={[-145 * e, 0]} b={[145 * e, 0]} color={T} w={4 * e} />
      <Seg a={L(-85)} b={L(0)} p={crece(p, 0, 0.35)} color={VIOLETA} w={6 * e} dash={`${9 * e} ${10 * e}`} />
      <Seg a={L(0)} b={L(xh)} p={crece(p, 0.35, 0.65)} color={VIOLETA} w={7 * e} />
      <Seg a={L(xh)} b={L(135)} p={crece(p, 0.65, 1)} color={VIOLETA} w={6 * e} dash={`${9 * e} ${10 * e}`} />
      {p > 0.35 && <circle cx={0} cy={-55 * e} r={7 * e} fill={AZUL} stroke={T} strokeWidth={3} />}
      {p > 0.65 && <circle cx={xh * e} cy={0} r={7 * e} fill={ROSA} stroke={T} strokeWidth={3} />}
      {ojo > 0 && <g transform={`translate(${118 * e},${-48 * e}) scale(${0.62 * e * ojo})`}>
        <path d="M-34,0 Q0,-34 34,0 Q0,34 -34,0 Z" fill="white" stroke={T} strokeWidth={6} /><circle cx={-8} r={12} fill={T} />
      </g>}
    </g>
  );
};

const Nota: React.FC<{ x: number; y: number; desde: number; hasta: number; texto: string; luz: number[]; giro?: number }> = ({ x, y, desde, hasta, texto, luz, giro = 4 }) => {
  const t = useT();
  const k = pop(t, desde, 9) * interpolate(t, [hasta - 0.3, hasta], [1, 0], clamp);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${k}) rotate(${giro})`}>
      <rect x={-175} y={-170} width={350} height={370} fill={T} transform="translate(12,14)" />
      <rect x={-175} y={-170} width={350} height={370} fill="#fff3a8" stroke={T} strokeWidth={6} />
      <g transform="translate(0,-18)"><Perfil e={1.05} luz={luz} p={crece(t, desde + 0.4, desde + 1.4)} /></g>
      <text y={176} textAnchor="middle" fontFamily="Comic" fontSize={38} fill={T}>{texto}</text>
    </g>
  );
};

/* ---------- Zonas ---------- */
const ZonaError: React.FC = () => {
  const t = useT();
  const mal = t > 7.4;
  const par = mal && Math.sin(t * 16) > -0.2;
  const x = pop(t, 8.4, 8);
  return (
    <Cartel cx={Z1} titulo="ASÍ NO" color={V2.rojo}>
      <LT />
      {par && [alz, pla].map((f, j) => <g key={j}><Fluor a={f(XMIN)} b={f(XV)} p={1} color={V2.rojo} /><Fluor a={f(XH)} b={f(XMAX)} p={1} color={V2.rojo} /></g>)}
      {[alz, pla].map((f, j) => <Seg key={j} a={f(XMIN)} b={f(XMAX)} p={crece(t, 5.4 + j * 0.6, 6.2 + j * 0.6)} color={j ? ROSA : AZUL} w={11} />)}
      {t > 6.8 && <Nombres />}
      {x > 0 && <path d="M-225,-70 l-80,-80 m80,0 l-80,80 M305,80 l-80,80 m80,0 l-80,-80" transform={`scale(${Math.min(1, x)})`} stroke={V2.rojo} strokeWidth={20} strokeLinecap="round" />}
    </Cartel>
  );
};

const ZonaP1: React.FC = () => {
  const t = useT();
  const b = [0, 1, 2].map((i) => crece(t, 13.5 + i * 0.4, 13.8 + i * 0.4));
  return (
    <Cartel cx={Z2} titulo="PASO 1" color={V2.lima}>
      <Bandas o={b} /><LT /><Recta e="nnn" /><Nombres />
      <Trazas v={crece(t, 11.5, 12.2)} h={crece(t, 12.4, 13.1)} />
      {t > 12.2 && <circle cx={XV} cy={pla(XV)[1]} r={34 * pop(t, 11.5, 8)} fill="none" stroke={ROSA} strokeWidth={6} opacity={interpolate(t, [12.8, 13.2], [1, 0], clamp)} />}
      {["TROZO 1", "TROZO 2", "TROZO 3"].map((s, i) => <Rot key={s} x={[-262, 0, 262][i]} y={315} txt={s} color={T} tam={44} o={b[i]} />)}
    </Cartel>
  );
};

/** Flecha vertical desde la LT hacia un punto: «arriba» / «abajo». */
const Flecha: React.FC<{ x: number; y: number; p: number; color: string }> = ({ x, y, p, color }) => {
  if (p <= 0) return null;
  const s = y < LTY ? -1 : 1;
  const fin = LTY + (y - LTY) * p;
  return <g stroke={color} strokeWidth={9} strokeLinecap="round" fill="none"><path d={`M${x},${LTY} V${fin}`} /><path d={`M${x - 15},${fin - s * 17} L${x},${fin} L${x + 15},${fin - s * 17}`} /></g>;
};

const ZonaP2: React.FC = () => {
  const t = useT();
  const ok = t > 20.0;
  const q = [16.5, 16.8, 17.1].map((d) => pop(t, d, 8));
  return (
    <Cartel cx={Z3} titulo="PASO 2" color={V2.cian}>
      <Bandas o={[0.35, ok ? 1.4 : 0.6, 0.35]} /><LT />
      {ok && [alz, pla].map((f, j) => <Fluor key={j} a={f(XV)} b={f(XH)} p={crece(t, 20.0, 20.6)} color={V2.lima} />)}
      <g opacity={1}><Recta e={ok ? "nvn" : "nnn"} /></g>
      <Trazas letras={false} />
      <Flecha x={52} y={alz(0)[1] - 34} p={crece(t, 17.7, 18.2)} color={AZUL} /><Flecha x={52} y={pla(0)[1] + 34} p={crece(t, 18.7, 19.2)} color={ROSA} />
      {[-215, 0, 215].map((x, i) => (
        <g key={x} opacity={i === 1 ? 1 : 0.55}>
          <Pto p={alz(x)} k={q[i]} txt={i === 1 ? "P''" : ""} dx={-66} dy={-18} color={AZUL} /><Pto p={pla(x)} k={q[i]} txt={i === 1 ? "P'" : ""} dx={-56} dy={42} />
        </g>
      ))}
      <Rot x={0} y={-305} txt="P'' ARRIBA" color={AZUL} tam={50} o={crece(t, 17.8, 18.1)} />
      <Rot x={0} y={215} txt="P' ABAJO" color={ROSA} tam={50} o={crece(t, 18.8, 19.1)} />
      <Rot x={0} y={315} txt="1.º" color={T} tam={66} fuente="Bloque" o={crece(t, 19.5, 19.7)} />
    </Cartel>
  );
};

const ZonaP3: React.FC = () => {
  const t = useT();
  const a = t > 23.5;
  const b = t > 25.3;
  return (
    <Cartel cx={Z4} titulo="PASO 3" color={V2.naranja}>
      <Bandas o={[a ? 1.4 : 0.5, 0.5, b ? 1.4 : 0.5]} /><LT />
      <Recta e={`${a ? "o" : "n"}v${b ? "o" : "n"}`} />
      <Trazas letras={false} />
      <Flecha x={-172} y={alz(-215)[1] - 20} p={crece(t, 22.4, 22.9)} color={V2.naranja} />
      <Flecha x={172} y={pla(215)[1] + 20} p={crece(t, 24.2, 24.7)} color={VIOLETA} />
      <Pto p={alz(-215)} k={pop(t, 22.4, 8)} txt="Q''" dx={-74} dy={34} color={AZUL} /><Pto p={pla(-215)} k={pop(t, 22.7, 8)} txt="Q'" dx={-74} dy={18} />
      <Pto p={alz(215)} k={pop(t, 24.2, 8)} txt="S''" dx={4} dy={-22} color={AZUL} /><Pto p={pla(215)} k={pop(t, 24.5, 8)} txt="S'" dx={4} dy={-24} />
      <Rot x={-262} y={315} txt="2.º" color={T} tam={66} fuente="Bloque" o={crece(t, 23.4, 23.6)} /><Rot x={0} y={315} txt="1.º" color={T} tam={66} fuente="Bloque" /><Rot x={262} y={315} txt="4.º" color={T} tam={66} fuente="Bloque" o={crece(t, 25.2, 25.4)} />
    </Cartel>
  );
};

const ZonaTruco: React.FC = () => {
  const t = useT();
  const p = crece(t, 28.3, 29.9);
  const cur = crece(t, 30.6, 31.4);
  const n = 40;
  // «recta» que pisa los cuatro cuadrantes: tiene que doblarse
  const pts = Array.from({ length: Math.floor(cur * n) + 1 }, (_, i) => {
    const a = -0.35 + (i / n) * 5.3;
    return `${(Math.cos(a) * 165).toFixed(1)},${(-Math.sin(a) * 150).toFixed(1)}`;
  }).join(" ");
  return (
    <Cartel cx={Z5} titulo="TRUCO" color={V2.rosa}>
      <g transform="translate(0,-4)">
        <Perfil e={2.45} luz={[p > 0.35 ? 1 : 0, p > 0 ? 1 : 0, 0, p > 0.65 ? 1 : 0]} p={p} ojo={1} />
        {cur > 0 && <polyline points={pts} fill="none" stroke={V2.rojo} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />}
      </g>
      <Rot x={-120} y={-322} txt="PV" tam={44} color={T} /><Rot x={-330} y={-18} txt="PH" tam={44} color={T} />
    </Cartel>
  );
};

/** Quiosco del andén donde se apoya el portátil. */
const Quiosco: React.FC = () => (
  <g transform={`translate(${Z6 + 30},${G - 80})`}>
    <rect x={-400} y={-170} width={800} height={250} fill={T} transform="translate(16,0)" />
    <rect x={-400} y={-170} width={800} height={250} fill={V2.naranja} stroke={T} strokeWidth={8} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-396 + i * 100} y={-120} width={50} height={196} fill="#ffb84d" />)}
    <rect x={-480} y={-190} width={960} height={40} fill={PAPEL} stroke={T} strokeWidth={8} />
  </g>
);

const Titulo: React.FC = () => {
  const t = useT();
  const p = 0.7 + 0.3 * usePop(0, 9);
  const sal = interpolate(t, [4.3, 4.7], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1330}) scale(${p * lat * 1.12}) rotate(-4)`} opacity={sal}>
      <rect x={-720} y={-200} width={1440} height={290} fill={T} transform="translate(22,24)" />
      <rect x={-720} y={-200} width={1440} height={290} fill={V2.naranja} stroke={T} strokeWidth={12} />
      <text x={0} y={38} textAnchor="middle" fontFamily="Comic" fontSize={270} letterSpacing={10} fill={T}>DIÉDRICO</text>
      <g transform="translate(20,165) rotate(3)">
        <rect x={-730} y={-74} width={1460} height={140} fill={T} transform="translate(14,14)" />
        <rect x={-730} y={-74} width={1460} height={140} fill={V2.lima} stroke={T} strokeWidth={10} />
        <text x={0} y={24} textAnchor="middle" fontFamily="Bloque" fontSize={62} fill={T}>¿SE VE LA RECTA? · EN 3 PASOS</text>
      </g>
    </g>
  );
};

/* ---------- Primer plano ---------- */
const Mochila: React.FC<{ x: number; c: string }> = ({ x, c }) => (
  <g transform={`translate(${x},${G + 440}) rotate(-6)`}>
    <path d="M-50,-130 q50,-70 100,0" fill="none" stroke={T} strokeWidth={16} />
    <rect x={-120} y={-135} width={240} height={290} rx={60} fill={c} stroke={T} strokeWidth={8} /><rect x={-82} y={0} width={164} height={110} rx={20} fill={PAPEL} stroke={T} strokeWidth={7} />
    <path d="M-82,36 h164" stroke={T} strokeWidth={6} /><path d="M60,-120 l50,-90 l26,14 l-46,92" fill={V2.lima} stroke={T} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const Billete: React.FC<{ x: number; r: number; c: string }> = ({ x, r, c }) => (
  <g transform={`translate(${x},${G + 440}) rotate(${r})`}>
    <rect x={-190} y={-75} width={380} height={150} rx={12} fill={T} transform="translate(10,12)" /><rect x={-190} y={-75} width={380} height={150} rx={12} fill={c} stroke={T} strokeWidth={7} />
    <path d="M100,-72 V72" stroke={T} strokeWidth={6} strokeDasharray="12 10" />
    <text x={-45} y={-8} textAnchor="middle" fontFamily="Comic" fontSize={50} fill={T}>LÍNEA r</text><text x={-45} y={46} textAnchor="middle" fontFamily="Texto" fontSize={28} fill={T}>solo 1.er cuadrante</text>
    <text x={145} y={18} textAnchor="middle" fontFamily="Comic" fontSize={52} fill={T}>DT</text>
  </g>
);
const CartelEstacion: React.FC<{ x: number; texto: string }> = ({ x, texto }) => (
  <g transform={`translate(${x},${G - 1290})`}>
    <path d="M-200,-900 V-50 M200,-900 V-50" stroke={T} strokeWidth={12} />
    <rect x={-330} y={-52} width={660} height={104} fill={T} transform="translate(10,12)" /><rect x={-330} y={-52} width={660} height={104} fill="#2b2556" stroke={T} strokeWidth={7} /><rect x={-330} y={-52} width={24} height={104} fill={V2.lima} stroke={T} strokeWidth={6} />
    <text x={10} y={20} textAnchor="middle" fontFamily="Bloque" fontSize={44} fill={PAPEL}>{texto}</text>
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const c = camara(t);
  const medio = 540 / c.s + 60;
  const iz = c.x - medio, de = c.x + medio;
  const X = (z: number) => z - 470;
  const xN = tramos(t, [[0, INI - 560], [4.2, INI - 560], [5.3, X(Z1)], [10.0, X(Z1)], [11.0, X(Z2)], [15.4, X(Z2)], [16.4, X(Z3)], [21.4, X(Z3)], [22.4, X(Z4)], [27.4, X(Z4)], [28.4, X(Z5)], [32.6, X(Z5)], [33.6, X(Z6) + 20], [38.0, X(Z6) + 20], [39.2, FIN - 640]]);
  const esc = tramos(t, [[0, 2.0], [4.2, 2.0], [5.0, 1.15], [38.0, 1.15], [39.1, 1.7]]);
  const anda = [[4.2, 5.3], [10, 11], [15.4, 16.4], [21.4, 22.4], [27.4, 28.4], [32.6, 33.6], [38, 39.2]].some(([a, b]) => t > a && t < b);
  const enfadado = (t > 0.1 && t < 4.2) || (t > 7.4 && t < 10.0) || (t > 30.6 && t < 32.6);
  const sorpresa = t > 34.8 && t < 36.6;
  const brazo = (t > 0.9 && t < 2.8) || (t > 20.2 && t < 21.4) || (t > 31.2 && t < 32.6) || t > 39.2 ? "arriba"
    : [[5.3, 7.4], [11, 15.2], [16.4, 20.2], [22.4, 27.2], [28.4, 31.2], [33.6, 38]].some(([a, b]) => t > a && t < b) ? "señalar" : "abajo";
  const habla = t > 39.4 && t < 43;
  const primero = Math.floor(iz / ANCHO) - 1, ultimo = Math.floor(de / ANCHO);
  const xTren = tramos(t, [[0, 420], [1.0, 0], [3.9, 0], [5.2, -2600]]);
  const xTren2 = tramos(t, [[38.0, FIN + 2200], [39.6, FIN]]);
  return (
    <g>
      <rect x={iz} y={G - 3000} width={de - iz} height={3000} fill="#28214b" />
      {Array.from({ length: ultimo - primero + 1 }, (_, i) => <Pared key={primero + i} i={primero + i} />)}
      <rect x={iz} y={G - 3000} width={de - iz} height={3000} fill={V2.noche} opacity={0.25} />
      <Vias a={iz} b={de} />
      {t < 5.3 && <Tren x={INI + xTren} />}
      {t > 37.9 && <g opacity={0.9}><Tren x={xTren2} /></g>}
      <CartelEstacion x={Z2 + 10} texto="LÍNEA r · ANDÉN 1" /><CartelEstacion x={Z4 + 10} texto="FIN DE ZONA VISIBLE" />
      {/* andén con banda de seguridad */}
      <rect x={iz} y={G - 80} width={de - iz} height={1500} fill="#0f0d1e" />
      <rect x={iz} y={G - 80} width={de - iz} height={26} fill={V2.lima} stroke={T} strokeWidth={5} />
      {Array.from({ length: 64 }, (_, i) => <line key={i} x1={-1400 + i * 180} y1={G - 52} x2={-1560 + i * 180} y2={G + 500} stroke="#1d1836" strokeWidth={6} />)}
      <ZonaError /><ZonaP1 /><ZonaP2 /><ZonaP3 /><ZonaTruco />
      <Quiosco />
      <PortatilDiedrico x={Z6 + 30} y={G - 305} escala={0.98} desde={33.0} foco="visibilidad" />
      <Nota x={Z1 + 290} y={G - 150} desde={8.0} hasta={10.5} texto="TÚ MIRAS DESDE AQUÍ" luz={[1, 0, 0, 0]} />
      <Nota x={Z4 + 290} y={G - 110} desde={25.9} hasta={28.2} texto="¿AL REVÉS? TERCERO" luz={[0, 1, 1, 1]} giro={-4} />
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={1} andando={anda} brazo={brazo}
        boca={enfadado || sorpresa ? "o" : habla ? "hablando" : "sonrisa"} cejas={enfadado ? "enfado" : sorpresa ? "sorpresa" : undefined} escala={esc} />
      {/* primer plano: banco del andén */}
      <rect x={iz} y={G + 330} width={de - iz} height={1000} fill={V2.cian} stroke={T} strokeWidth={8} />
      {[440, 560, 680].map((y) => <rect key={y} x={iz} y={G + y} width={de - iz} height={14} fill="#1da3cc" />)}
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={-1300 + i * 460} cy={G + 385} r={14} fill="#1da3cc" stroke={T} strokeWidth={5} />)}
      <Mochila x={-660} c={V2.violeta} /><Billete x={360} r={-7} c={V2.lima} />
      <Billete x={Z1 - 250} r={6} c={V2.naranja} /><Mochila x={Z1 + 230} c={V2.rosa} />
      <Mochila x={Z5 - 340} c={V2.naranja} /><Billete x={Z5 + 170} r={-5} c={V2.lima} />
      <Billete x={Z6 - 240} r={-6} c={V2.lima} /><Mochila x={Z6 + 290} c={V2.violeta} />
      <Billete x={FIN - 560} r={5} c={V2.naranja} /><Mochila x={FIN + 660} c={V2.rosa} />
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
      <BocadilloComic x={INI + 60} y={G - 830} texto="¡¿Y EL RESTO DEL TREN?!" desde={1.0} hasta={4.2} cola={[INI - 430, G - 560]} grito tam={94} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="TODA CONTINUA" desde={5.6} hasta={7.2} color={V2.naranja} tam={64} />
      <Onomatopeya x={Z1 - 120} y={G - 330} texto="¡MEEEC!" desde={7.4} dura={1.2} color={V2.rojo} tam={80} />
      <Pegatina x={Z1 - 40} y={yS} texto="SOLO SE VE EL PRIMERO" sub="delante del PV y encima del PH" desde={8.0} hasta={10.0} color={V2.lima} tam={56} desdeLado={-1} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={G + 410} desde={10.4} texto="TRAZAS V Y H" color={V2.lima} />
      <Pegatina x={Z2} y={yS} texto="V: r' CORTA LA LT" sub="y sube hasta r''" desde={11.4} hasta={12.3} color={V2.rosa} tam={56} />
      <Pegatina x={Z2} y={yS} texto="H: r'' CORTA LA LT" sub="y baja hasta r'" desde={12.4} hasta={13.4} color={V2.cian} tam={56} desdeLado={-1} />
      <Pegatina x={Z2} y={yS} texto="3 TROZOS" desde={13.6} hasta={15.3} color={V2.lima} tam={76} />
      <Onomatopeya x={Z2 + 250} y={G - 210} texto="¡CHAS!" desde={13.6} dura={1.2} color={V2.naranja} tam={78} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={G + 410} desde={15.8} texto="3 PUNTOS" color={V2.cian} />
      <Pegatina x={Z3} y={yS} texto="MIRA LA LÍNEA DE TIERRA" sub="¿cada proyección, encima o debajo?" desde={16.5} hasta={19.3} color={V2.naranja} tam={52} />
      <Pegatina x={Z3} y={yS} texto="PRIMERO = CONTINUA" sub="P'' encima y P' debajo" desde={19.6} hasta={21.3} color={V2.lima} tam={60} desdeLado={-1} />
      <BocadilloComic x={Z3 - 290} y={G - 330} texto="¡SE VE!" desde={20.2} hasta={21.3} cola={[Z3 - 420, G - 240]} grito tam={56} color={V2.lima} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={G + 410} desde={21.8} texto="EL RESTO" color={V2.naranja} />
      <Pegatina x={Z4} y={yS} texto="LAS DOS ARRIBA: SEGUNDO" desde={22.5} hasta={24.0} color={V2.naranja} tam={58} />
      <Pegatina x={Z4} y={yS} texto="LAS DOS ABAJO: CUARTO" desde={24.2} hasta={25.8} color={V2.cian} tam={58} desdeLado={-1} />
      <Pegatina x={Z4 - 40} y={yS} texto="¡A RAYAS!" desde={26.0} hasta={27.3} color={V2.rosa} tam={84} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="3 CUADRANTES COMO MUCHO" sub="la recta solo cruza 2 planos" desde={28.6} hasta={30.4} color={V2.lima} tam={52} />
      <Onomatopeya x={Z5 + 240} y={G - 250} texto="¡¿4?!" desde={30.6} dura={1.7} color={V2.rojo} tam={100} />
      <Pegatina x={Z5} y={yS} texto="ESO YA ES UNA CURVA" sub="revisa las trazas" desde={31.2} hasta={32.6} color={V2.naranja} tam={58} desdeLado={-1} />
      {/* web */}
      <Pegatina x={Z6} y={yS} texto="VISIBILIDAD AUTOMÁTICA" sub="tú a mano, y aquí lo compruebas" desde={35.4} hasta={38.0} color={V2.lima} tam={54} />
      {/* final */}
      <Pegatina x={FIN} y={G + 250} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={41.2} hasta={43.2} color={V2.rosa} tam={62} />
    </g>
  );
};

export const visibilidad_recta_humor: DefVideo = {
  id: "visibilidad_recta_humor",
  estilo: "v2",
  D: [0, 4.6, 10.0, 15.4, 21.4, 27.4, 32.8, 38.2, 43.2],
  destacar: ["cojones", "diédrico", "rayas", "Error", "continua", "cuadrante", "uno", "trazas", "tres", "dos", "arriba", "abajo", "Segundo", "Cuarto", "Truco", "Repite", "joder", "danidemiguel", "visibilidad", "gratis", "Guárdalo", "comenta"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "whoosh"], [1.0, "golpe"], [1.0, "pop"], [3.9, "whoosh"],
    [5.4, "whoosh", 0.4], [6.0, "whoosh", 0.4], [7.4, "golpe"], [8.0, "pop"], [8.4, "golpe", 0.6],
    [10.0, "whoosh"], [10.4, "golpe"], [11.5, "tic"], [12.2, "pop", 0.6], [12.4, "tic"], [13.1, "pop", 0.6], [13.6, "golpe"], [13.9, "tic"], [14.3, "ding"],
    [15.4, "whoosh"], [15.8, "golpe"], [16.5, "tic"], [16.8, "tic"], [17.1, "tic"], [17.7, "pop"], [18.7, "pop"], [19.6, "ding"], [20.2, "pop"],
    [21.4, "whoosh"], [21.8, "golpe"], [22.4, "tic"], [22.7, "tic"], [23.5, "golpe", 0.7], [24.2, "tic"], [24.5, "tic"], [25.3, "golpe", 0.7], [26.0, "ding"],
    [27.4, "whoosh"], [28.3, "tic"], [28.9, "tic"], [29.4, "tic"], [29.9, "ding"], [30.6, "golpe"], [30.7, "whoosh", 0.5], [31.2, "pop"],
    [32.6, "whoosh"], [33.0, "pop"], [33.9, "tic"], [34.5, "tic"], [35.0, "tic"], [35.6, "ding"],
    [38.0, "whoosh"], [38.8, "golpe"], [40.1, "pop"], [40.8, "pop", 0.5], [41.1, "pop", 0.5], [41.4, "pop", 0.5],
  ],
  pasos: [[4.2, 5.3], [10.0, 11.0], [15.4, 16.4], [21.4, 22.4], [27.4, 28.4], [32.6, 33.6], [38.0, 39.2]],
};
