import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// DATO CURIOSO (domingo) en estilo v2 + humor: la elipse de Durero con forma de huevo.
// Escenario: el taller de Durero de noche (pared oscura con cuadrícula, cuadros, ventana con luna, mesa con cesta de huevos).
// Frases (diseño): 0 gancho («¿por qué cojones…?») · 4.2 Durero, 1525, libro de geometría para artistas
// 10.4 cono cortado por un plano, la curva con dos vistas · 15.8 alzado y planta, +250 años antes que Monge
// 22.0 le sale más gorda por abajo: huevo · 27.4 «si el cono se ensancha…» ¡pues no, joder!
// 33.2 elipse perfecta, simétrica respecto a sus dos ejes · 38.2 tu elipse tiene perdón + comenta · 44.4 cierre
// Construcción (coordenadas locales de la hoja, y hacia abajo): cono en alzado con vértice (0,−320) y base y = −40,
// radio 140; planta centrada en (0,180). Plano de corte de P1 (generatriz izquierda) a P2 (generatriz derecha).
// A cada altura y el cono tiene radio r = (y+320)/2; el punto de la recta de corte de abscisa x cae en planta en
// (x, 180 ± √(r² − x²)) → la proyección de la sección (una elipse, simétrica).
const G = 1400;
const LY = G - 650;
const Z1 = 600; // Durero y su libro
const Z2 = 1500; // alzado + planta
const Z3 = 2400; // el huevo
const Z4 = 3300; // la elipse buena
const FIN = 1950;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d";
const AZUL = "#1673c9";
const VIOLETA = "#6b4cff";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

// --- geometría del cono ---
const VY = -320;
const BY = -40;
const RB = 140;
const PY = 180;
const P1: P2 = [-140 * 0.8, VY + 280 * 0.8]; // (−112, −96)
const P2p: P2 = [140 * 0.35, VY + 280 * 0.35]; // (49, −222)
const enCorte = (s: number): P2 => [P1[0] + (P2p[0] - P1[0]) * s, P1[1] + (P2p[1] - P1[1]) * s];
const radio = (y: number) => (y - VY) / 2;
const anchoPlanta = (s: number) => {
  const [x, y] = enCorte(s);
  const r = radio(y);
  return Math.sqrt(Math.max(0, r * r - x * x));
};
const SECCION: P2[] = (() => {
  const n = 60;
  const ida = Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return [enCorte(s)[0], PY - anchoPlanta(s)] as P2; });
  const vuelta = Array.from({ length: n + 1 }, (_, i) => { const s = 1 - i / n; return [enCorte(s)[0], PY + anchoPlanta(s)] as P2; });
  return [...ida, ...vuelta];
})();
const SA = 0.45; // sección auxiliar (un plano horizontal)
const AUX = enCorte(SA);
const RAUX = radio(AUX[1]);
const WAUX = anchoPlanta(SA);

// --- huevo (más gordo abajo) y elipse buena ---
const huevo = (w: number, h: number, n = 72): P2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const f = 0.78 + 0.44 * ((1 - Math.cos(a)) / 2); // arriba 0.78 · abajo 1.22
    return [w * Math.sin(a) * f, -h * Math.cos(a)];
  });
const elipse = (w: number, h: number, n = 72): P2[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [w * Math.sin(a), -h * Math.cos(a)]; });
const pts = (l: P2[]) => l.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
const parcial = (l: P2[], p: number) => l.slice(0, Math.max(2, Math.ceil(l.length * p) + 1));

const camara = (t: number) => {
  const x = tramos(t, [[0, FIN], [4.2, FIN], [5.0, Z1], [10.4, Z1], [11.2, Z2 - 60], [15.8, Z2 - 60], [16.2, Z2 + 40], [22.0, Z2 + 40], [22.8, Z3 - 60], [33.2, Z3 - 60], [34.0, Z4 - 60], [38.2, Z4 - 60], [39.0, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.2, 0.58], [5.0, 0.95], [10.4, 0.98], [11.2, 0.96], [15.8, 0.99], [16.4, 0.84], [22.0, 0.86], [22.8, 0.96], [27.4, 0.99], [28.0, 0.9], [33.2, 0.92], [34.0, 0.96], [38.2, 0.99], [39.0, 0.56], [44.4, 0.58]]);
  const golpe = (t > 1.0 && t < 1.4 ? Math.sin((t - 1.0) * 60) * 10 : 0) + (t > 22.6 && t < 23.0 ? Math.sin((t - 22.6) * 60) * 8 : 0) + (t > 31.0 && t < 31.4 ? Math.sin((t - 31.0) * 60) * 10 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;

const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.65} />;

const Pto: React.FC<{ p: P2; k: number; txt?: string; dx?: number; dy?: number; color?: string }> = ({ p, k, txt, dx = 16, dy = -16, color = ROSA }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={9} fill={color} stroke={T} strokeWidth={4} />
      {txt && <text x={dx} y={dy} fontFamily="Comic" fontSize={40} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke">{txt}</text>}
    </g>
  );

const Rot: React.FC<{ x: number; y: number; s: string; o?: number; color?: string; tam?: number }> = ({ x, y, s, o = 1, color = LAPIZ, tam = 34 }) =>
  o <= 0 ? null : <text x={x} y={y} fontFamily="Comic" fontSize={tam} letterSpacing={2} fill={color} opacity={o}>{s}</text>;

/** Hoja de papel crema con cuadrícula pegada con cinta; hijos en coordenadas locales (centro en (cx, LY)). */
const Hoja: React.FC<{ cx: number; titulo: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, giro = -1.5, children }) => (
  <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
    <rect x={-380} y={-370} width={760} height={740} fill={T} transform="translate(16,18)" />
    <rect x={-380} y={-370} width={760} height={740} fill={PAPEL} stroke={T} strokeWidth={6} />
    {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-368} x2={-380 + (i + 1) * 40} y2={368} stroke="#ecdfc0" strokeWidth={2} />)}
    {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-370 + (i + 1) * 40} x2={378} y2={-370 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
    <rect x={-420} y={-392} width={150} height={44} fill={V2.rosa} opacity={0.85} transform="rotate(-12 -345 -370)" />
    <rect x={270} y={-392} width={150} height={44} fill={V2.lima} opacity={0.85} transform="rotate(10 345 -370)" />
    <text x={-350} y={345} fontFamily="Comic" fontSize={36} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
    {children}
  </g>
);

/** Cono en alzado con el plano de corte (coordenadas locales de la hoja). */
const ConoAlzado: React.FC<{ p?: number; corte?: number }> = ({ p = 1, corte = 1 }) => (
  <g>
    <Seg a={[0, VY]} b={[-RB, BY]} p={p} color={T} w={5} />
    <Seg a={[0, VY]} b={[RB, BY]} p={p} color={T} w={5} />
    <Seg a={[-RB, BY]} b={[RB, BY]} p={p} color={T} w={5} />
    {corte > 0 && <Seg a={[P1[0] - (P2p[0] - P1[0]) * 0.35, P1[1] - (P2p[1] - P1[1]) * 0.35]} b={[P2p[0] + (P2p[0] - P1[0]) * 0.45, P2p[1] + (P2p[1] - P1[1]) * 0.45]} p={corte} color={V2.naranja} w={7} />}
  </g>
);

/** Huevo con cara (el «malo» del vídeo). */
const Huevo: React.FC<{ x: number; y: number; s: number; giro?: number; cara?: "feliz" | "susto"; grieta?: number }> = ({ x, y, s, giro = 0, cara = "feliz", grieta = 0 }) => {
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) rotate(${giro}) scale(${s})`}>
      <polygon points={pts(huevo(70, 95))} fill={T} transform="translate(10,12)" />
      <polygon points={pts(huevo(70, 95))} fill="#fffaf0" stroke={T} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={-26} cy={-36} rx={12} ry={20} fill="white" opacity={0.9} transform="rotate(20 -26 -36)" />
      <circle cx={-20} cy={10} r={9} fill={T} /><circle cx={22} cy={10} r={9} fill={T} />
      <circle cx={-34} cy={34} r={9} fill={V2.rosa} opacity={0.6} /><circle cx={36} cy={34} r={9} fill={V2.rosa} opacity={0.6} />
      {cara === "feliz"
        ? <path d="M-16,36 Q2,54 20,36" fill="none" stroke={T} strokeWidth={6} strokeLinecap="round" />
        : <ellipse cx={2} cy={44} rx={10} ry={13} fill="#7a2a2a" stroke={T} strokeWidth={5} />}
      {grieta > 0 && <path d="M-64,-14 L-40,4 L-24,-18 L-4,6 L14,-16 L34,8 L66,-10" fill="none" stroke={T} strokeWidth={6} strokeLinejoin="round" strokeDasharray={`${grieta * 200} 400`} />}
    </g>
  );
};

/** Zona 1: el libro de Durero (1525) en un atril. */
const ZonaLibro: React.FC = () => {
  const t = useT();
  const p = pop(t, 5.2, 9);
  const hoja = crece(t, 7.2, 8.4);
  return (
    <g transform={`translate(${Z1 - 60},${LY + 120})`}>
      {/* atril */}
      <path d="M-40,250 L-120,620 M40,250 L120,620 M0,250 L0,640" stroke="#7a4a2a" strokeWidth={22} strokeLinecap="round" />
      <path d="M-40,250 L-120,620 M40,250 L120,620 M0,250 L0,640" stroke={T} strokeWidth={4} fill="none" opacity={0.5} />
      {p > 0 && (
        <g transform={`scale(${p}) rotate(${-3 + (1 - p) * 20})`}>
          <path d="M-430,-260 L0,-220 L430,-260 L430,260 L0,300 L-430,260 Z" fill={T} transform="translate(18,20)" />
          <path d="M-410,-250 L0,-210 L0,290 L-410,250 Z" fill={PAPEL} stroke={T} strokeWidth={7} strokeLinejoin="round" />
          <path d="M410,-250 L0,-210 L0,290 L410,250 Z" fill={PAPEL} stroke={T} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-430,-262 L-410,-250 L-410,250 L-430,262 Z M430,-262 L410,-250 L410,250 L430,262 Z" fill="#8a3a2a" stroke={T} strokeWidth={5} />
          {/* página izquierda: título en letra gótica (aprox.) */}
          <text x={-205} y={-120} textAnchor="middle" fontFamily="Bloque" fontSize={40} fill={T}>UNDERWEYSUNG</text>
          <text x={-205} y={-70} textAnchor="middle" fontFamily="Bloque" fontSize={40} fill={T}>DER MESSUNG</text>
          <text x={-205} y={-10} textAnchor="middle" fontFamily="Texto" fontSize={26} fill={LAPIZ}>(Instrucción sobre la medida)</text>
          <text x={-205} y={110} textAnchor="middle" fontFamily="Comic" fontSize={110} fill={ROSA}>1525</text>
          <path d="M-330,170 h250 M-330,200 h210 M-330,230 h240" stroke="#d8c9a6" strokeWidth={8} strokeLinecap="round" />
          {/* página derecha: compás, polígonos y un cono */}
          <g opacity={hoja}>
            <circle cx={150} cy={-90} r={80} fill="none" stroke={AZUL} strokeWidth={5} />
            <polygon points={pts(Array.from({ length: 6 }, (_, i) => [150 + 80 * Math.cos((i * Math.PI) / 3), -90 + 80 * Math.sin((i * Math.PI) / 3)] as P2))} fill="none" stroke={ROSA} strokeWidth={5} />
            <path d="M120,220 L220,40 L320,220 Z" fill="none" stroke={T} strokeWidth={5} strokeLinejoin="round" />
            <path d="M90,200 L260,90" stroke={V2.naranja} strokeWidth={6} />
            <text x={70} y={60} fontFamily="Comic" fontSize={56} fill={VIOLETA}>?</text>
          </g>
        </g>
      )}
    </g>
  );
};

/** Zona 2: cono en alzado + planta; la curva por puntos con una sección horizontal auxiliar. */
const ZonaVistas: React.FC = () => {
  const t = useT();
  const cono = crece(t, 11.2, 12.2);
  const corte = crece(t, 12.4, 13.0);
  const planta = crece(t, 13.0, 13.6);
  const lin = crece(t, 13.6, 14.3);
  const aux = crece(t, 14.3, 14.9);
  const sec = crece(t, 15.0, 16.4);
  const rot = crece(t, 16.6, 17.0);
  return (
    <Hoja cx={Z2} titulo="DURERO, 1525" giro={-1.5}>
      <ConoAlzado p={cono} corte={corte} />
      <Pto p={P1} k={pop(t, 12.9)} /><Pto p={P2p} k={pop(t, 13.0)} />
      {/* planta: círculo de la base y el vértice en el centro */}
      {planta > 0 && <circle cx={0} cy={PY} r={RB * planta} fill="none" stroke={T} strokeWidth={5} />}
      {planta > 0 && <circle cx={0} cy={PY} r={6} fill={T} />}
      {/* líneas de referencia verticales del alzado a la planta */}
      <Seg a={P1} b={[P1[0], PY]} p={lin} dash="10 8" />
      <Seg a={P2p} b={[P2p[0], PY]} p={lin} dash="10 8" />
      {/* sección horizontal auxiliar: en el alzado una recta, en planta un círculo */}
      <Seg a={[-RAUX, AUX[1]]} b={[RAUX, AUX[1]]} p={aux} color={VIOLETA} w={3} />
      {aux > 0 && <circle cx={0} cy={PY} r={RAUX} fill="none" stroke={VIOLETA} strokeWidth={3} strokeDasharray="10 8" opacity={aux} />}
      <Seg a={AUX} b={[AUX[0], PY + WAUX]} p={aux} color={VIOLETA} w={3} dash="6 6" />
      <Pto p={AUX} k={pop(t, 14.5)} color={VIOLETA} />
      <Pto p={[AUX[0], PY - WAUX]} k={pop(t, 14.8)} color={VIOLETA} /><Pto p={[AUX[0], PY + WAUX]} k={pop(t, 14.8)} color={VIOLETA} />
      {/* la curva en planta */}
      {sec > 0 && <polyline points={pts(parcial(SECCION, sec))} fill="none" stroke={ROSA} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />}
      <Rot x={-350} y={-300} s="ALZADO" o={cono} />
      <Rot x={-350} y={60} s="PLANTA" o={planta} />
      <Rot x={170} y={-250} s="CORTE" o={corte} color={V2.naranja} />
      {rot > 0 && <line x1={-360} y1={10} x2={360} y2={10} stroke={T} strokeWidth={4} opacity={rot} strokeDasharray="30 10 4 10" />}
    </Hoja>
  );
};

/** Zona 3: lo que dibujó Durero — una curva más gorda abajo, como un huevo. */
const ZonaHuevo: React.FC = () => {
  const t = useT();
  const c = crece(t, 22.8, 24.4);
  const EG = huevo(150, 240);
  const flecha = pop(t, 24.8, 9);
  const cx = 110;
  return (
    <Hoja cx={Z3} titulo="LO QUE DIBUJÓ DURERO" giro={1.2}>
      {/* conito de recuerdo */}
      <g transform="translate(-250,-40) scale(0.55)">
        <ConoAlzado />
      </g>
      <g transform={`translate(${cx},0)`}>
        <line x1={0} y1={-270} x2={0} y2={270} stroke={LAPIZ} strokeWidth={3} strokeDasharray="14 10" opacity={c} />
        {c > 0 && <polyline points={pts(parcial([...EG, EG[0]], c))} fill="none" stroke={V2.rojo} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />}
        {flecha > 0 && (
          <g opacity={Math.min(1, flecha)}>
            <path d={`M${-150 * 0.78 - 30},-110 H${-150 * 0.78 - 5} M${150 * 0.78 + 5},-110 H${150 * 0.78 + 30}`} stroke={AZUL} strokeWidth={6} />
            <text x={0} y={-104} textAnchor="middle" fontFamily="Comic" fontSize={40} fill={AZUL}>estrecha</text>
            <path d={`M${-150 * 1.22 - 10},110 H${-150 * 1.22 + 20} M${150 * 1.22 - 20},110 H${150 * 1.22 + 10}`} stroke={V2.rojo} strokeWidth={6} />
            <text x={0} y={118} textAnchor="middle" fontFamily="Comic" fontSize={48} fill={V2.rojo}>GORDA</text>
          </g>
        )}
      </g>
    </Hoja>
  );
};

/** Zona 4: la sección de verdad — elipse perfecta con sus dos ejes de simetría. */
const ZonaElipse: React.FC = () => {
  const t = useT();
  const fant = crece(t, 34.0, 34.6);
  const c = crece(t, 34.4, 35.6);
  const e1 = crece(t, 35.8, 36.4);
  const e2 = crece(t, 36.4, 37.0);
  const ok = pop(t, 37.2, 8);
  const EL = elipse(160, 240);
  return (
    <Hoja cx={Z4} titulo="LA SECCIÓN DE VERDAD" giro={-2}>
      {fant > 0 && <polygon points={pts(huevo(150, 240))} fill="none" stroke={V2.rojo} strokeWidth={4} strokeDasharray="12 10" opacity={0.45 * fant} />}
      <Fluor a={[0, -280]} b={[0, 280]} p={e1} color={V2.lima} />
      <Fluor a={[-200, 0]} b={[200, 0]} p={e2} color={V2.cian} />
      <Seg a={[0, -280]} b={[0, 280]} p={e1} color={T} w={4} dash="30 10 4 10" />
      <Seg a={[-200, 0]} b={[200, 0]} p={e2} color={T} w={4} dash="30 10 4 10" />
      {c > 0 && <polyline points={pts(parcial([...EL, EL[0]], c))} fill="none" stroke={ROSA} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />}
      {ok > 0 && (
        <g transform={`translate(250,-250) scale(${ok}) rotate(-8)`}>
          <circle r={60} fill={V2.lima} stroke={T} strokeWidth={7} />
          <path d="M-28,2 L-8,24 L30,-22" fill="none" stroke={T} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </Hoja>
  );
};

/** Título v2 desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 9);
  const sal = interpolate(t, [3.9, 4.3], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${FIN},${G - 1170}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-760} y={-170} width={1520} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-760} y={-170} width={1520} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Comic" fontSize={176} letterSpacing={5} fill={T}>LA ELIPSE DE DURERO</text>
      <g transform="translate(40,150) rotate(3)">
        <rect x={-560} y={-70} width={1120} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-560} y={-70} width={1120} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={30} textAnchor="middle" fontFamily="Bloque" fontSize={58} fill={T}>¿POR QUÉ PARECE UN HUEVO?</text>
      </g>
    </g>
  );
};

/** Final: «tu elipse tiene perdón» + tarjeta de comentario. */
const Final: React.FC = () => {
  const t = useT();
  const d = 38.8;
  const p = usePop(d, 8);
  const c = usePop(d + 1.6, 9);
  if (t < d) return null;
  const lat = 1 + 0.05 * Math.sin((t - d) * 6);
  return (
    <g>
      <g transform={`translate(${FIN},${G - 1130}) scale(${p * lat}) rotate(-5)`}>
        <rect x={-560} y={-110} width={1120} height={220} fill={T} transform="translate(18,20)" />
        <rect x={-560} y={-110} width={1120} height={220} fill={V2.lima} stroke={T} strokeWidth={10} />
        <text x={0} y={50} textAnchor="middle" fontFamily="Comic" fontSize={128} letterSpacing={3} fill={T}>TIENES PERDÓN</text>
      </g>
      {c > 0 && (
        <g transform={`translate(${FIN},${G - 660}) scale(${c}) rotate(2)`}>
          <rect x={-580} y={-200} width={1160} height={400} rx={36} fill={T} transform="translate(18,20)" />
          <rect x={-580} y={-200} width={1160} height={400} rx={36} fill="white" stroke={T} strokeWidth={10} />
          <circle cx={-480} cy={-110} r={52} fill={V2.rosa} stroke={T} strokeWidth={6} />
          <text x={-480} y={-90} textAnchor="middle" fontFamily="Comic" fontSize={64} fill="white" stroke={T} strokeWidth={6} paintOrder="stroke">?</text>
          <text x={-400} y={-120} fontFamily="Bloque" fontSize={40} fill={LAPIZ}>@tú · ahora</text>
          <text x={-400} y={-60} fontFamily="Comic" fontSize={70} letterSpacing={2} fill={T}>¿QUÉ GENIO PILLAMOS AHORA?</text>
          {["¿EUCLIDES?", "¿DA VINCI?", "¿GAUDÍ?"].map((n, i) => {
            const q = pop(t, d + 2.4 + i * 0.3);
            return (
              <g key={n} transform={`translate(${-340 + i * 340},90) scale(${q}) rotate(${(i - 1) * 5})`}>
                <rect x={-150} y={-55} width={300} height={110} fill={T} transform="translate(10,10)" />
                <rect x={-150} y={-55} width={300} height={110} fill={[V2.lima, V2.cian, V2.naranja][i]} stroke={T} strokeWidth={7} />
                <text y={20} textAnchor="middle" fontFamily="Comic" fontSize={60} fill={T}>{n}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Marco de cuadro colgado en la pared del taller con un garabato de tiza dentro. */
const Cuadro: React.FC<{ x: number; y: number; w: number; h: number; giro: number; children?: React.ReactNode }> = ({ x, y, w, h, giro, children }) => (
  <g transform={`translate(${x},${y}) rotate(${giro})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={T} transform="translate(12,14)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#2a2450" stroke="#c9963a" strokeWidth={18} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={T} strokeWidth={5} />
    <g stroke="rgba(255,255,255,0.35)" strokeWidth={6} fill="none" strokeLinecap="round">{children}</g>
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  // estudiante
  const xE = tramos(t, [[0, FIN - 420], [4.2, FIN - 420], [5.2, Z1 - 520], [10.4, Z1 - 520], [11.4, Z2 - 500], [22.0, Z2 - 500], [23.0, Z3 - 500], [33.2, Z3 - 500], [34.2, Z4 - 500], [38.2, Z4 - 500], [39.4, FIN - 560]]);
  const andaE = (t > 4.2 && t < 5.2) || (t > 10.4 && t < 11.4) || (t > 22.0 && t < 23.0) || (t > 33.2 && t < 34.2) || (t > 38.2 && t < 39.4);
  const miraE = (t > 4.2 && t < 5.2) || (t > 38.2 && t < 39.4) ? -1 : 1;
  const enfadoE = (t > 0.3 && t < 4.2) || (t > 23.0 && t < 25.6) || (t > 30.8 && t < 33.2);
  const brazoE = (t > 1.0 && t < 2.0) || (t > 30.8 && t < 32.0) || t > 39.6 ? "arriba"
    : (t > 11.4 && t < 21.6) || (t > 25.6 && t < 27.2) || (t > 34.2 && t < 38.0) ? "señalar" : "abajo";
  const hablaE = (t > 0.3 && t < 4.2) || (t > 30.8 && t < 33.0) || (t > 39.4 && t < 44.0);
  // Durero (aparece en la zona 1 y acompaña)
  const xD = tramos(t, [[0, Z1 + 520], [10.4, Z1 + 520], [11.4, Z2 + 500], [22.0, Z2 + 500], [23.0, Z3 + 500], [33.2, Z3 + 500], [34.2, Z4 + 500], [38.2, Z4 + 500], [39.4, FIN + 560]]);
  const andaD = (t > 10.4 && t < 11.4) || (t > 22.0 && t < 23.0) || (t > 33.2 && t < 34.2) || (t > 38.2 && t < 39.4);
  const miraD = andaD ? 1 : -1;
  const hablaD = (t > 27.6 && t < 30.6);
  const brazoD = (t > 5.6 && t < 8.0) || (t > 16.2 && t < 18.0) ? "señalar" : (t > 27.6 && t < 30.6) ? "arriba" : "abajo";
  const cejasD = (t > 22.8 && t < 27.0) || (t > 34.4 && t < 44.4) ? "pena" : t > 30.8 && t < 33.2 ? "sorpresa" : undefined;
  // huevo con cara: cae en el gancho, reaparece en la zona 3 y se agrieta en la zona 4
  const caida = crece(t, 0.4, 1.0);
  const sHuevo1 = t < 4.2 ? pop(t, 0.4, 9) : 0;
  const yH1 = G - 1500 + 1300 * caida - (t > 1.0 ? Math.abs(Math.sin((t - 1.0) * 5)) * 120 * Math.max(0, 1 - (t - 1.0) / 2.5) : 0);
  const sHuevo2 = t > 24.6 && t < 33.2 ? pop(t, 24.6, 8) : 0;
  const sHuevo3 = t > 34.0 && t < 38.4 ? pop(t, 34.0, 9) * interpolate(t, [38.0, 38.4], [1, 0], clamp) : 0;
  return (
    <g>
      {/* pared del taller: pizarra oscura con cuadrícula */}
      <rect x={-900} y={-700} width={5400} height={G + 700} fill={V2.noche} />
      {Array.from({ length: 62 }, (_, i) => <line key={`v${i}`} x1={-900 + i * 90} y1={-700} x2={-900 + i * 90} y2={G} stroke={V2.lineaPizarra} strokeWidth={3} />)}
      {Array.from({ length: 24 }, (_, i) => <line key={`h${i}`} x1={-900} y1={-700 + i * 90} x2={4500} y2={-700 + i * 90} stroke={V2.lineaPizarra} strokeWidth={3} />)}
      {/* ventana con luna */}
      <g transform={`translate(${FIN + 650},${G - 1050})`}>
        <rect x={-170} y={-230} width={340} height={460} fill="#0b0a1a" stroke="#7a4a2a" strokeWidth={22} />
        <path d="M0,-230 V230 M-170,0 H170" stroke="#7a4a2a" strokeWidth={14} />
        <circle cx={-60} cy={-120} r={52} fill="#fff3a8" />
        <circle cx={-38} cy={-134} r={46} fill="#0b0a1a" />
        {[[60, -170], [110, -60], [-110, 120], [80, 150]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={5} fill="white" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}
      </g>
      {/* cuadros con garabatos de tiza */}
      <Cuadro x={Z1 + 460} y={G - 1230} w={240} h={200} giro={4}><circle cx={0} cy={0} r={60} /><path d="M-60,0 H60 M0,-60 V60" /></Cuadro>
      <Cuadro x={Z2 + 520} y={G - 1260} w={220} h={260} giro={-5}><path d="M0,-90 L-70,80 H70 Z" /></Cuadro>
      <Cuadro x={Z3 + 520} y={G - 1230} w={240} h={200} giro={3}><ellipse cx={0} cy={0} rx={80} ry={50} /></Cuadro>
      <Cuadro x={Z4 + 520} y={G - 1260} w={220} h={260} giro={-3}><path d="M-60,70 L0,-80 L60,70 M-80,20 H80" /></Cuadro>
      {[[Z1 - 450, "1525"], [Z2 - 470, "r = ?"], [Z3 - 470, "¿HUEVO?"], [Z4 - 470, "2 ejes"]].map(([x, s], i) => (
        <text key={i} x={x as number} y={G - 1200 + (i % 2) * 110} textAnchor="middle" fontFamily="Comic" fontSize={70} fill="rgba(255,255,255,0.13)" transform={`rotate(${i % 2 ? 6 : -7} ${x} ${G - 1200})`}>{s}</text>
      ))}
      <ZonaLibro />
      <ZonaVistas />
      <ZonaHuevo />
      <ZonaElipse />
      {/* suelo de madera oscura con borde neón */}
      <rect x={-900} y={G - 80} width={5400} height={1400} fill="#1a1222" />
      <rect x={-900} y={G - 80} width={5400} height={10} fill={V2.cian} />
      {Array.from({ length: 14 }, (_, i) => <line key={`s${i}`} x1={-900} y1={G - 20 + i * 60} x2={4500} y2={G - 20 + i * 60} stroke="#2a1d33" strokeWidth={6} />)}
      <Huevo x={FIN + 280} y={yH1} s={sHuevo1} giro={Math.sin(t * 8) * 8} cara={t > 1.0 ? "feliz" : "susto"} />
      <Huevo x={Z3 + 110} y={LY - 20} s={sHuevo2 * 0.9} giro={Math.sin(t * 6) * 6} cara={t > 30.8 ? "susto" : "feliz"} />
      <Huevo x={Z4 + 260} y={LY + 240} s={sHuevo3 * 0.7} giro={-10} cara="susto" grieta={crece(t, 35.0, 35.6)} />
      <Personaje x={xD} y={G + 40} tipo="maestro" mira={miraD} andando={andaD} brazo={brazoD} boca={hablaD ? "hablando" : "cerrada"} cejas={cejasD} escala={1.1} aparece={5.0} />
      <Personaje x={xE} y={G + 40} tipo="estudiante" mira={miraE} andando={andaE} brazo={brazoE}
        boca={enfadoE ? "o" : hablaE ? "hablando" : "sonrisa"} cejas={enfadoE ? "enfado" : undefined} escala={1.1} />
      {/* primer plano: mesa del taller con cesta de huevos, compás y lápices */}
      <rect x={-900} y={G + 330} width={5400} height={1000} fill="#ff8a1f" stroke={T} strokeWidth={8} />
      {Array.from({ length: 26 }, (_, i) => <line key={`m${i}`} x1={-900 + i * 220} y1={G + 345} x2={-900 + i * 220 + 160} y2={G + 1300} stroke="#ec7a12" strokeWidth={8} />)}
      {[Z1 + 300, Z3 + 600].map((x, k) => (
        <g key={k} transform={`translate(${x},${G + 430})`}>
          {[-70, 0, 70, -35, 35].map((dx, i) => (
            <polygon key={i} points={pts(huevo(34, 46))} fill="#fffaf0" stroke={T} strokeWidth={5} transform={`translate(${dx},${i < 3 ? -20 : -60}) rotate(${dx / 5})`} />
          ))}
          <path d="M-140,-10 L140,-10 L110,70 L-110,70 Z" fill="#c9963a" stroke={T} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-125,20 H125 M-115,48 H115" stroke="#8a6020" strokeWidth={5} />
        </g>
      ))}
      {[[Z2 + 300, -10], [Z4 + 500, 8]].map(([x, r], i) => (
        <g key={i} transform={`translate(${x},${G + 440}) rotate(${r})`}>
          <rect x={-220} y={-24} width={380} height={48} fill={[V2.cian, V2.violeta][i]} stroke={T} strokeWidth={6} />
          <rect x={-260} y={-24} width={46} height={48} fill={V2.rosa} stroke={T} strokeWidth={6} />
          <path d="M160,-24 L240,0 L160,24 Z" fill="#f2c48d" stroke={T} strokeWidth={6} strokeLinejoin="round" />
          <path d="M214,-8 L240,0 L214,8 Z" fill={T} />
        </g>
      ))}
      <g transform={`translate(${FIN + 120},${G + 450}) rotate(-70)`}>
        <path d="M0,-10 L-60,200 M0,-10 L60,200" stroke="#9aa3b5" strokeWidth={14} strokeLinecap="round" />
        <circle cx={0} cy={-14} r={18} fill={V2.lima} stroke={T} strokeWidth={5} />
      </g>
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const t = useT();
  const yS = G + 230;
  return (
    <g>
      {/* gancho */}
      <BocadilloComic x={FIN - 220} y={G - 560} texto="¡¿ESO ES UNA ELIPSE?!" desde={0.5} hasta={4.2} cola={[FIN - 420, G - 270]} grito tam={64} />
      <Onomatopeya x={FIN + 520} y={G - 420} texto="¡PLOF!" desde={1.0} dura={1.4} color={V2.naranja} />
      {/* Durero */}
      <Pegatina x={Z1 + 520} y={G - 400} texto="DURERO" sub="pintor alemán" desde={5.4} hasta={10.4} color={V2.rosa} tam={52} giro={4} />
      <Pegatina x={Z1} y={yS} texto="1525" desde={5.6} hasta={7.6} color={V2.lima} tam={80} />
      <Pegatina x={Z1} y={yS} texto="GEOMETRÍA PARA ARTISTAS" desde={7.8} hasta={10.4} color={V2.cian} tam={50} desdeLado={-1} />
      {/* dos vistas */}
      <Pegatina x={Z2} y={yS} texto="CONO + PLANO" desde={11.4} hasta={13.4} color={V2.naranja} tam={60} />
      <Pegatina x={Z2} y={yS} texto="2 VISTAS" sub="punto a punto" desde={13.6} hasta={15.8} color={V2.lima} tam={64} desdeLado={-1} />
      <Pegatina x={Z2 + 40} y={yS} texto="ALZADO + PLANTA = DIÉDRICO" desde={16.2} hasta={19.0} color={V2.cian} tam={46} />
      <Pegatina x={Z2 + 40} y={yS} texto="+250 AÑOS ANTES QUE MONGE" desde={19.2} hasta={22.0} color={V2.rosa} tam={46} desdeLado={-1} />
      <Onomatopeya x={Z2 + 480} y={LY - 420} texto="¡TOMA YA!" desde={19.4} dura={1.6} color={V2.lima} tam={70} />
      {/* huevo */}
      <Onomatopeya x={Z3 + 380} y={LY - 360} texto="¡ÑAAA!" desde={22.8} dura={1.5} color={V2.rojo} tam={70} />
      <Pegatina x={Z3} y={yS} texto="MÁS GORDA POR ABAJO" desde={23.4} hasta={25.6} color={V2.naranja} tam={52} />
      <BocadilloComic x={Z3 + 330} y={LY - 300} texto="¡HOLA!" desde={25.0} hasta={27.2} cola={[Z3 + 160, LY - 110]} tam={50} color={V2.lima} />
      <Pegatina x={Z3} y={yS} texto="FORMA DE HUEVO" desde={25.8} hasta={27.4} color={V2.rojo} tam={62} desdeLado={-1} />
      {/* «si el cono se ensancha…» */}
      <BocadilloComic x={Z3 + 360} y={G - 470} texto="EL CONO SE ENSANCHA..." desde={27.8} hasta={30.6} cola={[Z3 + 470, G - 250]} tam={44} />
      <BocadilloComic x={Z3 - 420} y={G - 480} texto="¡PUES NO!" desde={30.8} hasta={33.2} cola={[Z3 - 500, G - 260]} grito tam={70} color={V2.rosa} />
      <Onomatopeya x={Z3 + 120} y={LY - 120} texto="¡CRAC!" desde={31.0} dura={1.2} color={V2.naranja} tam={80} />
      {/* elipse perfecta */}
      <Pegatina x={Z4} y={yS} texto="ELIPSE PERFECTA" desde={34.4} hasta={35.8} color={V2.lima} tam={62} />
      <Pegatina x={Z4} y={yS} texto="SIMÉTRICA · 2 EJES" sub="arriba = abajo" desde={36.0} hasta={38.2} color={V2.cian} tam={56} desdeLado={-1} />
    </g>
  );
};

export const durero_elipse_huevo: DefVideo = {
  id: "durero_elipse_huevo",
  estilo: "v2",
  D: [0, 4.2, 10.4, 15.8, 22.0, 27.4, 33.2, 38.2, 44.4],
  destacar: ["cojones", "elipse", "Durero", "huevo", "geometría", "cono", "vistas", "Alzado", "planta", "diédrico", "Monge", "gorda", "joder", "perfecta", "ejes", "perdón", "genio"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.4, "whoosh"], [0.5, "pop"], [1.0, "golpe"], [1.5, "pop", 0.4], [2.1, "pop", 0.3],
    [4.2, "whoosh"], [5.0, "pop"], [5.2, "golpe", 0.6], [5.6, "pop"], [7.2, "whoosh", 0.4], [7.8, "pop"],
    [10.4, "whoosh"], [11.2, "whoosh", 0.4], [11.4, "pop"], [12.4, "tic"], [13.0, "tic"], [13.6, "pop"], [14.3, "tic"], [14.8, "tic"], [15.0, "whoosh", 0.4], [16.2, "ding"],
    [16.2, "pop"], [19.2, "pop"], [19.4, "golpe"],
    [22.0, "whoosh"], [22.8, "golpe"], [23.4, "pop"], [24.6, "pop"], [25.0, "pop", 0.6], [25.8, "pop"],
    [27.4, "whoosh", 0.4], [27.8, "pop"], [30.8, "golpe"], [31.0, "golpe", 0.7],
    [33.2, "whoosh"], [34.0, "pop", 0.6], [34.4, "pop"], [35.0, "tic"], [35.8, "whoosh", 0.4], [36.0, "pop"], [37.2, "ding"],
    [38.2, "whoosh"], [38.8, "golpe"], [40.4, "pop"], [41.2, "pop", 0.5], [41.5, "pop", 0.5], [41.8, "pop", 0.5],
  ],
  pasos: [[4.2, 5.2], [10.4, 11.4], [22.0, 23.0], [33.2, 34.2], [38.2, 39.4]],
};
