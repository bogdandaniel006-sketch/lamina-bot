import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// MODELO DEL ESTILO V2 (14-dic-2026): pizarra oscura + neón, letras de cómic, pegatinas, bocadillos de cómic, humor
// en todo el vídeo y gancho con palabrota. GUÍA: pentágono inscrito sin transportador.
// Frases (diseño): 0 gancho («¿cómo coño…?») · 4.4 error típico (dar la vuelta entera, el error se acumula)
// 10.0 PASO 1 diámetros perpendiculares y M (punto medio de un radio) · 15.4 PASO 2 arco de centro M y radio MA → N
// 21.4 PASO 3 AN = lado, llevarlo desde A dos veces a cada lado · 28.0 truco: ON = lado del decágono
// 33.2 «¿sale torcido? repite el arco» · 37.6 guárdalo + comenta · 42.6 cierre
// Construcción (coordenadas locales de la lámina, centro O = (0,0), radio R, y hacia abajo):
// A = (0,−R); B = (R,0); M = (R/2,0); MA = R·√5/2; N = (R/2 − MA, 0) = (−0.618·R, 0).
// AN = R·√(1 + 0.618²) = 1.1756·R = 2R·sen 36° (lado del pentágono) ✓ · ON = 0.618·R = 2R·sen 18° (lado del decágono) ✓
const G = 1400;
const LY = G - 650; // centro de las circunferencias
const R = 230;
const Z1 = 600; // error
const Z2 = 1500; // paso 1
const Z3 = 2400; // paso 2
const Z4 = 3300; // paso 3
const Z5 = 4200; // truco + «sale torcido»
const FIN = 2400;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470"; // construcciones finas sobre el papel
const ROSA = "#e5197d"; // versiones más oscuras para que se lean sobre papel crema
const AZUL = "#1673c9";
const VIOLETA = "#6b4cff";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const A: P2 = [0, -R];
const B: P2 = [R, 0];
const M: P2 = [R / 2, 0];
const MA = (R * Math.sqrt(5)) / 2;
const N: P2 = [R / 2 - MA, 0];
const LADO = Math.hypot(N[0] - A[0], N[1] - A[1]);
const enCirc = (grados: number): P2 => [R * Math.cos((grados * Math.PI) / 180), R * Math.sin((grados * Math.PI) / 180)];
const VERT = [-90, -18, 54, 126, 198].map(enCirc); // A y los otros cuatro vértices
const DEC = Array.from({ length: 10 }, (_, i) => enCirc(-90 + 36 * i));

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, FIN], [4.0, FIN], [4.8, Z1 - 60], [10.0, Z1 - 60], [10.8, Z2 - 60], [15.4, Z2 - 60], [16.2, Z3 - 60], [21.4, Z3 - 60], [22.2, Z4 - 60], [28.0, Z4 - 60], [28.8, Z5 - 60], [37.6, Z5 - 60], [38.4, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.0, 0.58], [4.8, 0.96], [10.0, 0.99], [10.8, 0.96], [15.4, 0.99], [16.2, 0.96], [21.4, 0.99], [22.2, 0.96], [28.0, 0.99], [28.8, 0.96], [33.2, 0.98], [33.8, 0.9], [37.6, 0.92], [38.4, 0.56], [42.6, 0.58]]);
  // pequeño golpe de cámara en los momentos de humor
  const golpe = (t > 1.2 && t < 1.6 ? Math.sin((t - 1.2) * 60) * 10 : 0) + (t > 8.2 && t < 8.6 ? Math.sin((t - 8.2) * 60) * 8 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

/** Segmento que crece de a a b según p (0→1). */
const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;

/** Rotulador fluorescente: trazo gordo y translúcido bajo una línea. */
const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.65} />;

/** Arco de centro c y radio r entre los ángulos a0 y a1 (grados), dibujado hasta la fracción p. */
const Arco: React.FC<{ c: P2; r: number; a0: number; a1: number; p: number; color?: string; w?: number }> = ({ c, r, a0, a1, p, color = LAPIZ, w = 4 }) => {
  if (p <= 0) return null;
  const n = 40;
  const d = Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + (a1 - a0) * p * (i / n)) * Math.PI) / 180;
    return `${i ? "L" : "M"}${(c[0] + r * Math.cos(a)).toFixed(1)},${(c[1] + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
};
const ang = (c: P2, p: P2) => (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;

/** Punto con letra. */
const Pto: React.FC<{ p: P2; k: number; txt: string; dx?: number; dy?: number; color?: string }> = ({ p, k, txt, dx = 16, dy = -16, color = ROSA }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={10} fill={color} stroke={T} strokeWidth={4} />
      <text x={dx} y={dy} fontFamily="Comic" fontSize={46} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke">{txt}</text>
    </g>
  );

/** Hoja de papel crema con cuadrícula, pegada con cinta a la pizarra; hijos en coordenadas locales (centro O). */
const Hoja: React.FC<{ cx: number; titulo: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, giro = -1.5, children }) => (
  <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
    <rect x={-380} y={-370} width={760} height={740} fill={T} transform="translate(16,18)" />
    <rect x={-380} y={-370} width={760} height={740} fill={PAPEL} stroke={T} strokeWidth={6} />
    {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-368} x2={-380 + (i + 1) * 40} y2={368} stroke="#ecdfc0" strokeWidth={2} />)}
    {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-370 + (i + 1) * 40} x2={378} y2={-370 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
    <rect x={-420} y={-392} width={150} height={44} fill={V2.rosa} opacity={0.85} transform="rotate(-12 -345 -370)" />
    <rect x={270} y={-392} width={150} height={44} fill={V2.lima} opacity={0.85} transform="rotate(10 345 -370)" />
    <text x={-350} y={340} fontFamily="Comic" fontSize={38} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
    <circle cx={0} cy={0} r={R} fill="none" stroke={T} strokeWidth={5} />
    <circle cx={0} cy={0} r={6} fill={T} />
    {children}
  </g>
);

const Diametros: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <>
    <Seg a={[-R - 30, 0]} b={[R + 30, 0]} p={p} />
    <Seg a={[0, R + 30]} b={[0, -R - 30]} p={p} />
  </>
);

/** Zona 1: el error — llevar el lado dando la vuelta entera; un pelín largo y el último no cierra. */
const ZonaError: React.FC = () => {
  const t = useT();
  const paso = 74; // lado un poco largo: cada error se suma
  const pts = Array.from({ length: 6 }, (_, i) => enCirc(-90 + paso * i));
  const gap = pop(t, 8.2, 8);
  return (
    <Hoja cx={Z1} titulo="ASÍ NO" giro={2}>
      <Pto p={A} k={1} txt="A" dx={-46} dy={-14} />
      {pts.slice(1).map((q, i) => {
        const k = crece(t, 5.0 + i * 0.6, 5.5 + i * 0.6);
        return (
          <g key={i}>
            <Seg a={pts[i]} b={q} p={k} color={i === 4 ? V2.rojo : AZUL} w={6} />
            {k >= 1 && <circle cx={q[0]} cy={q[1]} r={9} fill={i === 4 ? V2.rojo : AZUL} stroke={T} strokeWidth={3} />}
          </g>
        );
      })}
      {gap > 0 && <circle cx={(A[0] + pts[5][0]) / 2} cy={(A[1] + pts[5][1]) / 2} r={58 * gap} fill="none" stroke={V2.rojo} strokeWidth={9} strokeDasharray="14 8" />}
    </Hoja>
  );
};

/** Zona 2: paso 1 — diámetros perpendiculares y M, punto medio del radio OB. */
const Zona1: React.FC = () => {
  const t = useT();
  const d = crece(t, 10.8, 11.8);
  const a = pop(t, 12.0);
  const m = pop(t, 13.2, 9);
  return (
    <Hoja cx={Z2} titulo="PASO 1">
      <Diametros p={d} />
      <Pto p={A} k={a} txt="A" dx={-46} dy={-14} />
      <Pto p={B} k={a} txt="B" dx={14} dy={-14} color={LAPIZ} />
      <Fluor a={[0, 0]} b={B} p={crece(t, 12.6, 13.2)} color={V2.cian} />
      {m > 0 && (
        <g>
          {/* rayitas de «dos partes iguales» */}
          <path d={`M${R / 4},-14 v28 M${R / 4 + 8},-14 v28 M${(3 * R) / 4},-14 v28 M${(3 * R) / 4 + 8},-14 v28`} stroke={ROSA} strokeWidth={4} opacity={m} />
          <Pto p={M} k={m} txt="M" dx={-14} dy={56} />
        </g>
      )}
    </Hoja>
  );
};

/** Zona 3: paso 2 — arco de centro M y radio MA hasta el diámetro: N. */
const Zona2: React.FC = () => {
  const t = useT();
  const brazo = crece(t, 16.4, 16.9);
  const arco = crece(t, 17.0, 18.6);
  const n = pop(t, 18.8, 8);
  return (
    <Hoja cx={Z3} titulo="PASO 2" giro={1}>
      <Diametros />
      <Pto p={A} k={1} txt="A" dx={-46} dy={-14} />
      <Pto p={M} k={1} txt="M" dx={-14} dy={56} />
      <Seg a={M} b={A} p={brazo} color={VIOLETA} w={3} dash="10 8" />
      <Arco c={M} r={MA} a0={ang(M, A)} a1={-180} p={arco} color={VIOLETA} w={5} />
      <Pto p={N} k={n} txt="N" dx={-18} dy={58} />
      {n > 0 && <circle cx={N[0]} cy={N[1]} r={34 * Math.min(1.2, n)} fill="none" stroke={V2.lima} strokeWidth={9} />}
    </Hoja>
  );
};

/** Zona 4: paso 3 — AN es el lado; se lleva desde A dos veces a cada lado; pentágono. */
const Zona3: React.FC = () => {
  const t = useT();
  const fl = crece(t, 22.4, 23.2);
  const arc1 = crece(t, 24.2, 25.0);
  const arc2 = crece(t, 25.4, 26.2);
  const pent = crece(t, 26.4, 27.6);
  const corte = (c: P2, q: P2, p: number, k: string) => {
    const a = ang(c, q);
    return <Arco key={k} c={c} r={LADO} a0={a - 9} a1={a + 9} p={p} color={VIOLETA} w={5} />;
  };
  return (
    <Hoja cx={Z4} titulo="PASO 3">
      <Diametros />
      <Arco c={M} r={MA} a0={ang(M, A)} a1={-180} p={1} color={VIOLETA} w={3} />
      <Fluor a={A} b={N} p={fl} />
      <Seg a={A} b={N} color={AZUL} w={5} />
      {corte(A, VERT[1], arc1, "a1")}
      {corte(A, VERT[4], arc1, "a2")}
      {corte(VERT[1], VERT[2], arc2, "a3")}
      {corte(VERT[4], VERT[3], arc2, "a4")}
      {pent > 0 && (
        <polyline points={[...VERT, VERT[0]].slice(0, 1 + Math.ceil(pent * 5)).map((q, i, arr) => {
          if (i < arr.length - 1 || pent * 5 === Math.floor(pent * 5)) return q.join(",");
          const prev = arr[i - 1];
          const f = pent * 5 - Math.floor(pent * 5);
          return `${prev[0] + (q[0] - prev[0]) * f},${prev[1] + (q[1] - prev[1]) * f}`;
        }).join(" ")} fill="none" stroke={ROSA} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      )}
      <Pto p={A} k={1} txt="A" dx={-46} dy={-14} />
      <Pto p={N} k={1} txt="N" dx={-18} dy={58} />
      {VERT.slice(1).map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={10 * (i < 2 ? arc1 >= 1 ? 1 : 0 : arc2 >= 1 ? 1 : 0)} fill={ROSA} stroke={T} strokeWidth={3} />)}
    </Hoja>
  );
};

/** Zona 5: truco — ON es el lado del decágono (dos polígonos por uno) + el pentágono torcido. */
const Zona4: React.FC = () => {
  const t = useT();
  const fl = crece(t, 29.0, 29.8);
  const dec = crece(t, 30.4, 31.8);
  return (
    <Hoja cx={Z5} titulo="TRUCO" giro={-2}>
      <Diametros />
      <Arco c={M} r={MA} a0={ang(M, A)} a1={-180} p={1} color={VIOLETA} w={3} />
      <polygon points={VERT.map((q) => q.join(",")).join(" ")} fill="none" stroke={ROSA} strokeWidth={7} strokeLinejoin="round" />
      <Fluor a={[0, 0]} b={N} p={fl} color={V2.cian} />
      <Seg a={[0, 0]} b={N} color={AZUL} w={6} />
      {dec > 0 && (
        <polyline points={[...DEC, DEC[0]].slice(0, 1 + Math.max(1, Math.ceil(dec * 10))).map((q) => q.join(",")).join(" ")}
          fill="none" stroke={AZUL} strokeWidth={5} strokeLinejoin="round" opacity={0.9} />
      )}
      <Pto p={N} k={1} txt="N" dx={-18} dy={58} />
      <text x={-20} y={-24} fontFamily="Comic" fontSize={46} fill={T} stroke={PAPEL} strokeWidth={9} paintOrder="stroke">O</text>
    </Hoja>
  );
};

/** Pentágono torcido «de arte moderno» (frase 7). */
const Torcido: React.FC = () => {
  const t = useT();
  const p = usePop(33.6, 8);
  const sal = interpolate(t, [37.4, 37.8], [1, 0], clamp);
  if (t < 33.6 || sal <= 0) return null;
  const tiembla = Math.sin(t * 9) * 4;
  return (
    <g transform={`translate(${Z5 + 330},${G - 260}) scale(${p * sal}) rotate(${8 + tiembla})`}>
      <rect x={-150} y={-150} width={300} height={300} fill={T} transform="translate(12,14)" />
      <rect x={-150} y={-150} width={300} height={300} fill="#fff3a8" stroke={T} strokeWidth={6} />
      <path d="M0,-100 L105,-20 L60,95 L-75,80 L-95,-40 L-10,-92" fill="none" stroke={V2.rojo} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={-10} cy={-92} r={8} fill={V2.rojo} />
      <circle cx={0} cy={-100} r={8} fill={V2.rojo} />
    </g>
  );
};

/** Transportador que sale volando en el gancho («sin transportador»). */
const Transportador: React.FC = () => {
  const t = useT();
  if (t < 0.2 || t > 4.4) return null;
  const vuela = crece(t, 1.2, 2.6);
  const x = FIN + 240 + vuela * 900;
  const y = G - 330 - Math.sin(vuela * Math.PI) * 420 + vuela * 200;
  return (
    <g transform={`translate(${x},${y}) rotate(${vuela * 540}) scale(${usePopSafe(t, 0.2)})`}>
      <path d="M-150,0 A150,150 0 0 1 150,0 Z" fill="rgba(57,213,255,0.55)" stroke={T} strokeWidth={6} />
      <path d="M-60,0 A60,60 0 0 1 60,0" fill="none" stroke={T} strokeWidth={4} />
      {Array.from({ length: 19 }, (_, i) => {
        const a = Math.PI - (i * Math.PI) / 18;
        return <line key={i} x1={Math.cos(a) * 150} y1={-Math.sin(a) * 150} x2={Math.cos(a) * 130} y2={-Math.sin(a) * 130} stroke={T} strokeWidth={3} />;
      })}
    </g>
  );
};
const usePopSafe = (t: number, d: number) => pop(t, d, 9);

/** Título-promesa en estilo v2: pegatina lima torcida sobre la pizarra, desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 9);
  const sal = interpolate(t, [4.0, 4.4], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${FIN},${G - 1170}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-740} y={-170} width={1480} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-740} y={-170} width={1480} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Comic" fontSize={210} letterSpacing={6} fill={T}>PENTÁGONO</text>
      <g transform="translate(60,150) rotate(3)">
        <rect x={-560} y={-70} width={1120} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-560} y={-70} width={1120} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={30} textAnchor="middle" fontFamily="Bloque" fontSize={60} fill={T}>SIN TRANSPORTADOR · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Final v2: pegatina «GUÁRDALO» + tarjeta de comentario estilo red social. */
const Final: React.FC = () => {
  const t = useT();
  const d = 38.0;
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
          <text x={-400} y={-120} fontFamily="Bloque" fontSize={40} fill={LAPIZ}>@tú · ahora</text>
          <text x={-400} y={-60} fontFamily="Comic" fontSize={74} letterSpacing={2} fill={T}>¿QUÉ PASO TE CUESTA MÁS?</text>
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

/** Lápiz gigante del primer plano. */
const Lapiz: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={-220} y={-24} width={380} height={48} fill={c} stroke={T} strokeWidth={6} />
    <rect x={-260} y={-24} width={46} height={48} fill={V2.rosa} stroke={T} strokeWidth={6} />
    <path d="M160,-24 L240,0 L160,24 Z" fill="#f2c48d" stroke={T} strokeWidth={6} strokeLinejoin="round" />
    <path d="M214,-8 L240,0 L214,8 Z" fill={T} />
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[0, FIN - 380], [4.0, FIN - 380], [5.0, Z1 - 470], [10.0, Z1 - 470], [11.0, Z2 - 470], [15.4, Z2 - 470], [16.4, Z3 - 470], [21.4, Z3 - 470], [22.4, Z4 - 470], [28.0, Z4 - 470], [29.0, Z5 - 470], [37.6, Z5 - 470], [38.8, FIN + 640]]);
  const anda = (t > 4.0 && t < 5.0) || (t > 10.0 && t < 11.0) || (t > 15.4 && t < 16.4) || (t > 21.4 && t < 22.4) || (t > 28.0 && t < 29.0) || (t > 37.6 && t < 38.8);
  const mira = (t > 4.0 && t < 5.0) || (t > 37.6 && t < 38.8) ? -1 : 1;
  const enfadado = (t > 0.3 && t < 4.0) || (t > 8.2 && t < 10.0) || (t > 33.4 && t < 35.4);
  const brazo = t > 38.0 || (t > 31.8 && t < 33.2) || (t > 1.2 && t < 2.2) ? "arriba"
    : (t > 5.0 && t < 8.0) || (t > 11.0 && t < 15.2) || (t > 16.4 && t < 21.2) || (t > 22.4 && t < 27.8) || (t > 29.0 && t < 31.6) || (t > 35.4 && t < 37.4) ? "señalar" : "abajo";
  const habla = (t > 0.3 && t < 4.0) || (t > 38.6 && t < 42.2);
  return (
    <g>
      {/* pizarra gigante de fondo con cuadrícula y garabatos de tiza */}
      <rect x={-900} y={-700} width={6200} height={G + 700} fill={V2.pizarra} />
      {Array.from({ length: 70 }, (_, i) => <line key={`v${i}`} x1={-900 + i * 90} y1={-700} x2={-900 + i * 90} y2={G} stroke={V2.lineaPizarra} strokeWidth={3} />)}
      {Array.from({ length: 24 }, (_, i) => <line key={`h${i}`} x1={-900} y1={-700 + i * 90} x2={5300} y2={-700 + i * 90} stroke={V2.lineaPizarra} strokeWidth={3} />)}
      {[[Z1 + 450, "a² + b²"], [Z2 + 450, "R/2"], [Z3 + 450, "72°?"], [Z4 + 450, "¿36°?"]].map(([x, s], i) => (
        <text key={i} x={x as number} y={G - 1180 + (i % 2) * 120} textAnchor="middle" fontFamily="Comic" fontSize={70} fill="rgba(255,255,255,0.13)" transform={`rotate(${i % 2 ? 6 : -7} ${x} ${G - 1180})`}>{s}</text>
      ))}
      {/* repisa de la pizarra */}
      <rect x={-900} y={G - 120} width={6200} height={40} fill="#3a3360" stroke={T} strokeWidth={5} />
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <Zona4 />
      <Torcido />
      {/* suelo: baldosas oscuras con un borde neón */}
      <rect x={-900} y={G - 80} width={6200} height={1400} fill="#0f0d1e" />
      <rect x={-900} y={G - 80} width={6200} height={10} fill={V2.rosa} />
      {Array.from({ length: 40 }, (_, i) => <line key={`s${i}`} x1={-900 + i * 160} y1={G - 70} x2={-900 + i * 160 - 160} y2={G + 1300} stroke="#1d1836" strokeWidth={6} />)}
      <Transportador />
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={mira} andando={anda} brazo={brazo}
        boca={enfadado ? "o" : habla ? "hablando" : "sonrisa"} cejas={enfadado ? "enfado" : undefined} escala={1.1} />
      {/* primer plano: mesa con lápices gigantes, goma y compás */}
      <rect x={-900} y={G + 330} width={6200} height={1000} fill="#ffb84d" stroke={T} strokeWidth={8} />
      {Array.from({ length: 30 }, (_, i) => <line key={`m${i}`} x1={-900 + i * 220} y1={G + 345} x2={-900 + i * 220 + 160} y2={G + 1300} stroke="#f0a43a" strokeWidth={8} />)}
      <Lapiz x={-150} y={G + 420} r={-8} c={V2.cian} />
      <Lapiz x={2450} y={G + 430} r={5} c={V2.violeta} />
      <Lapiz x={4600} y={G + 420} r={-4} c={V2.lima} />
      {[[1050, 6], [3800, -5]].map(([x, r], i) => (
        <g key={i} transform={`translate(${x},${G + 420}) rotate(${r})`}>
          <rect x={-90} y={-40} width={180} height={80} rx={10} fill="white" stroke={T} strokeWidth={6} />
          <rect x={-90} y={-40} width={70} height={80} rx={10} fill={V2.rosa} stroke={T} strokeWidth={6} />
        </g>
      ))}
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
      <BocadilloComic x={FIN - 120} y={G - 560} texto="¡¿72 GRADOS A OJO?!" desde={0.4} hasta={4.0} cola={[FIN - 360, G - 260]} grito tam={72} />
      <Onomatopeya x={FIN + 420} y={G - 640} texto="¡ZAS!" desde={1.2} dura={1.4} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="DAR LA VUELTA ENTERA" desde={5.0} hasta={8.0} color={V2.naranja} tam={52} />
      <Pegatina x={Z1} y={yS} texto="EL ERROR SE ACUMULA" sub="y el último lado no cierra" desde={8.2} hasta={10.0} color={V2.rojo} tam={52} desdeLado={-1} />
      <Onomatopeya x={Z1 + 120} y={LY - 330} texto="¡ÑAAA!" desde={8.3} dura={1.4} color={V2.rojo} tam={70} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={G + 410} desde={10.4} texto="M EN EL RADIO" color={V2.lima} />
      <Pegatina x={Z2} y={yS} texto="DIÁMETROS A 90°" desde={11.0} hasta={13.0} color={V2.cian} tam={56} />
      <Pegatina x={Z2} y={yS} texto="M = PUNTO MEDIO" sub="del radio OB" desde={13.2} hasta={15.2} color={V2.lima} tam={56} desdeLado={-1} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={G + 410} desde={15.8} texto="ARCO DESDE M" color={V2.cian} />
      <Pegatina x={Z3} y={yS} texto="CENTRO M · RADIO MA" desde={16.4} hasta={18.6} color={V2.violeta} tam={54} />
      <Pegatina x={Z3} y={yS} texto="CORTA EN N" sub="sobre el diámetro" desde={18.8} hasta={21.2} color={V2.lima} tam={60} desdeLado={-1} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={G + 410} desde={21.8} texto="AN = LADO" color={V2.naranja} />
      <Pegatina x={Z4} y={yS} texto="AN = LADO" desde={22.6} hasta={24.0} color={V2.lima} tam={66} />
      <Pegatina x={Z4} y={yS} texto="DESDE A: 2 Y 2" sub="nunca toda la vuelta" desde={24.2} hasta={27.8} color={V2.cian} tam={60} desdeLado={-1} />
      <BocadilloComic x={Z4 + 250} y={LY - 330} texto="¡CIERRA!" desde={27.0} hasta={28.0} cola={[Z4 + 60, LY - 200]} tam={50} color={V2.lima} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="TRUCO" desde={28.8} hasta={30.2} color={V2.rosa} tam={80} />
      <Pegatina x={Z5} y={yS} texto="ON = LADO DEL DECÁGONO" desde={30.4} hasta={33.0} color={V2.cian} tam={50} desdeLado={-1} />
      <Onomatopeya x={Z5 + 230} y={LY - 340} texto="¡2×1!" desde={31.8} dura={1.3} color={V2.lima} tam={84} />
      {/* sale torcido */}
      <Pegatina x={Z5 + 330} y={G - 470} texto="¿ARTE MODERNO?" desde={33.8} hasta={35.4} color={V2.naranja} tam={50} giro={6} />
      <Pegatina x={Z5} y={yS} texto="REPITE EL ARCO" sub="con el compás bien abierto" desde={35.4} hasta={37.4} color={V2.lima} tam={60} />
      {/* final */}
      <Pegatina x={FIN} y={G + 250} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={40.4} hasta={42.6} color={V2.cian} tam={50} />
    </g>
  );
};

export const pentagono_humor: DefVideo = {
  id: "pentagono_humor",
  estilo: "v2",
  D: [0, 4.4, 10.0, 15.4, 21.4, 28.0, 33.2, 37.6, 42.6],
  destacar: ["coño", "pentágono", "transportador", "Error", "acumula", "uno", "M", "dos", "N", "tres", "lado", "Truco", "decágono", "torcido", "joder", "arco", "Guárdalo", "comenta"],
  fondo: () => V2.pizarra,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.4, "pop"], [1.2, "golpe"], [1.2, "whoosh"],
    [4.0, "whoosh"], [5.0, "whoosh", 0.5], [5.5, "tic"], [6.1, "tic"], [6.7, "tic"], [7.3, "tic"], [7.9, "tic"], [8.2, "golpe"], [8.3, "pop"],
    [10.0, "whoosh"], [10.4, "golpe"], [11.0, "whoosh", 0.4], [12.0, "pop", 0.6], [13.2, "ding"],
    [15.4, "whoosh"], [15.8, "golpe"], [16.4, "pop"], [17.0, "whoosh", 0.4], [18.8, "ding"],
    [21.4, "whoosh"], [21.8, "golpe"], [22.6, "pop"], [24.2, "tic"], [25.4, "tic"], [26.4, "whoosh", 0.4], [27.0, "ding"],
    [28.0, "whoosh"], [28.8, "pop"], [30.4, "whoosh", 0.4], [31.8, "golpe"], [31.8, "ding"],
    [33.6, "pop"], [33.8, "golpe", 0.6], [35.4, "pop"],
    [37.6, "whoosh"], [38.0, "golpe"], [39.3, "pop"], [40.0, "pop", 0.5], [40.3, "pop", 0.5], [40.6, "pop", 0.5],
  ],
  pasos: [[4.0, 5.0], [10.0, 11.0], [15.4, 16.4], [21.4, 22.4], [28.0, 29.0], [37.6, 38.8]],
};
