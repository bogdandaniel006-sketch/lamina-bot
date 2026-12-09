import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA DE DIÉDRICO CON HUMOR: las trazas de una recta.
// Frases (diseño): 0 gancho · 5.8 error típico (H donde r' corta la LT) · 11.4 PASO 1 alargar r'' hasta la LT
// 16.2 perpendicular hasta r' = H · 20.2 PASO 2 V al revés · 26.6 PASO 3 comprobar (una proyección en la LT)
// 32.2 truco r' paralela a LT → sin V · 38.2 guárdalo + comenta · 43.4 cierre
// Construcción (coordenadas locales de cada lámina, origen en la LT, arriba = cota, abajo = alejamiento):
// cota(x) = 0.6·(220 − x) → h'' = (220, 0); alejamiento(x) = 0.7·(x + 160) → v' = (−160, 0).
const G = 1400;
const LY = G - 640; // altura de la línea de tierra en las láminas
const K = 1.15; // escala de las láminas
const Z1 = 600; // error + traza horizontal
const Z2 = 1500; // traza vertical
const Z3 = 2400; // comprobación
const Z4 = 3300; // truco
const FIN = 1950;
const TINTA = "#2b2233";
const AZUL = "#1c7ed6";
const ROJO = "#e03131";
const AUX = "#868e96";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const cota = (x: number) => 0.6 * (220 - x);
const alej = (x: number) => 0.7 * (x + 160);
const r2 = (x: number): [number, number] => [x, -cota(x)]; // punto de r''
const r1 = (x: number): [number, number] => [x, alej(x)]; // punto de r'

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, FIN], [5.4, FIN], [6.4, Z1 - 60], [20.2, Z1 - 60], [21.0, Z2 - 60], [26.6, Z2 - 60], [27.4, Z3 - 60], [32.2, Z3 - 60], [33.0, Z4 - 60], [38.2, Z4 - 60], [39.0, FIN]]);
  const s = tramos(t, [[0, 0.56], [5.4, 0.58], [6.4, 0.95], [20.2, 0.98], [21.0, 0.95], [26.6, 0.97], [27.4, 0.95], [32.2, 0.97], [33.0, 0.95], [38.2, 0.97], [39.0, 0.56], [43.4, 0.58]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Segmento que crece de (x1,y1) a (x2,y2) según p (0→1). */
const Seg: React.FC<{ a: [number, number]; b: [number, number]; p?: number; color?: string; w?: number; dash?: string }> = ({ a, b, p = 1, color = AZUL, w = 6, dash }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />;

/** Punto con letra que aparece con rebote. */
const Pto: React.FC<{ x: number; y: number; p: number; txt: string; dx?: number; dy?: number; color?: string }> = ({ x, y, p, txt, dx = 16, dy = -14, color = ROJO }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={11} fill={color} stroke={TINTA} strokeWidth={4} />
      <text x={dx} y={dy} fontFamily="Sans800" fontSize={34} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke">{txt}</text>
    </g>
  );

/** Lámina en la pared con su línea de tierra. Los hijos van en coordenadas locales (origen en la LT). */
const Lamina: React.FC<{ cx: number; titulo: string; children?: React.ReactNode }> = ({ cx, titulo, children }) => (
  <g transform={`translate(${cx},${LY})`}>
    <rect x={-390} y={-395} width={780} height={760} rx={10} fill={TINTA} opacity={0.25} transform="translate(12,14)" />
    <rect x={-390} y={-395} width={780} height={760} rx={10} fill="white" stroke={TINTA} strokeWidth={7} />
    <rect x={-372} y={-377} width={744} height={724} fill="none" stroke="#ced4da" strokeWidth={3} />
    <circle cx={-360} cy={-365} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />
    <circle cx={360} cy={-365} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />
    <text x={-350} y={330} fontFamily="Sans800" fontSize={26} fill={AUX}>{titulo}</text>
    <g transform={`scale(${K})`}>
      {/* línea de tierra con sus trazos en los extremos */}
      <line x1={-315} y1={0} x2={315} y2={0} stroke={TINTA} strokeWidth={4} />
      <line x1={-315} y1={10} x2={-275} y2={10} stroke={TINTA} strokeWidth={4} />
      <line x1={275} y1={10} x2={315} y2={10} stroke={TINTA} strokeWidth={4} />
      <text x={-312} y={-12} fontFamily="Sans800" fontSize={24} fill={TINTA}>LT</text>
      {children}
    </g>
  </g>
);

/** Proyecciones dadas de la recta (sin llegar a la LT, como en un enunciado). */
const RectaDada: React.FC<{ completa?: boolean }> = ({ completa }) => (
  <g>
    <Seg a={r2(completa ? -260 : -260)} b={r2(completa ? 220 : 120)} />
    <Seg a={r1(completa ? -160 : -100)} b={r1(280)} />
    <text x={-262} y={-cota(-262) - 22} fontFamily="Sans800" fontSize={32} fill={AZUL}>r''</text>
    <text x={282} y={alej(280) + 34} fontFamily="Sans800" fontSize={32} fill={AZUL}>r'</text>
  </g>
);

/** La recta «malvada»: carita pegada a r'' que se ríe del alumno. */
const CaraMalvada: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde, 9);
  const sal = interpolate(t, [hasta, hasta + 0.4], [1, 0], clamp);
  if (t < desde || sal <= 0) return null;
  const risa = Math.abs(Math.sin(t * 12)) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${p * sal})`}>
      <circle r={42} fill="#ffe3e3" stroke={TINTA} strokeWidth={5} />
      <path d="M-26,-20 L-6,-10 M26,-20 L6,-10" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      <circle cx={-12} cy={-2} r={5} fill={TINTA} /><circle cx={12} cy={-2} r={5} fill={TINTA} />
      <path d={`M-20,14 Q0,${30 + risa} 20,14 Z`} fill="#7a2a2a" stroke={TINTA} strokeWidth={4} />
      <g transform="translate(70,-74)">
        <rect x={-10} y={-40} width={220} height={66} rx={20} fill="white" stroke={TINTA} strokeWidth={5} />
        <path d="M10,22 L-20,52 L40,24" fill="white" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <rect x={12} y={18} width={30} height={10} fill="white" />
        <text x={100} y={6} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill={TINTA}>¡búscame!</text>
      </g>
    </g>
  );
};

/** Zona 1: el error típico y luego la traza horizontal. */
const ZonaH: React.FC = () => {
  const t = useT();
  const mal = interpolate(t, [7.0, 7.2, 11.2, 11.6], [0, 1, 1, 0], clamp);
  const pMal = crece(t, 7.2, 8.2);
  const hMal = pop(t, 8.4);
  const x = pop(t, 9.6, 8);
  const prolonga = crece(t, 12.4, 13.6);
  const perp = crece(t, 16.6, 17.6);
  const hBien = pop(t, 17.8, 9);
  return (
    <Lamina cx={Z1} titulo="traza horizontal H">
      <RectaDada />
      {mal > 0 && (
        <g opacity={mal}>
          <Seg a={r1(-100)} b={r1(-160)} p={pMal} color={ROJO} w={4} dash="10 8" />
          <Pto x={-160} y={0} p={hMal} txt="H ?" dx={-60} dy={56} />
          {x > 0 && <path d="M-215,-55 L-105,55 M-215,55 L-105,-55" stroke={ROJO} strokeWidth={16 * x} strokeLinecap="round" opacity={0.9} />}
        </g>
      )}
      {/* paso 1: alargar r'' hasta la LT → h'' */}
      <Seg a={r2(120)} b={r2(220)} p={prolonga} color={AZUL} w={4} dash="10 8" />
      <Pto x={220} y={0} p={pop(t, 13.8)} txt="h''" dx={14} dy={-18} />
      {/* perpendicular a la LT hasta r' → h' */}
      <Seg a={[220, 0]} b={r1(220)} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={220} y={alej(220)} p={hBien} txt="h'" dx={-58} dy={10} />
      {hBien > 0 && <circle cx={220} cy={alej(220)} r={30 * hBien} fill="none" stroke="#ffd43b" strokeWidth={8} />}
    </Lamina>
  );
};

/** Zona 2: la traza vertical (lo mismo, al revés). */
const ZonaV: React.FC = () => {
  const t = useT();
  const prolonga = crece(t, 21.8, 22.8);
  const perp = crece(t, 23.6, 24.6);
  const vBien = pop(t, 24.8, 9);
  const flecha = pop(t, 20.8);
  return (
    <Lamina cx={Z2} titulo="traza vertical V">
      <RectaDada />
      {/* recuerdo de la H ya hecha */}
      <Seg a={r2(120)} b={r2(220)} color={AZUL} w={4} dash="10 8" />
      <Pto x={220} y={alej(220)} p={1} txt="h'" dx={-58} dy={10} />
      <Pto x={220} y={0} p={1} txt="h''" dx={14} dy={-18} />
      {/* «al revés»: flecha de intercambio */}
      {flecha > 0 && (
        <g transform={`translate(140,-230) scale(${flecha})`}>
          <path d="M-60,-10 Q0,-60 60,-10" fill="none" stroke="#7048e8" strokeWidth={8} />
          <path d="M60,-10 l-24,-6 l14,-18 z" fill="#7048e8" />
          <path d="M60,20 Q0,70 -60,20" fill="none" stroke="#7048e8" strokeWidth={8} />
          <path d="M-60,20 l24,6 l-14,18 z" fill="#7048e8" />
        </g>
      )}
      {/* paso 2: alargar r' hasta la LT → v' */}
      <Seg a={r1(-100)} b={r1(-160)} p={prolonga} color={AZUL} w={4} dash="10 8" />
      <Pto x={-160} y={0} p={pop(t, 23.0)} txt="v'" dx={-50} dy={44} />
      {/* perpendicular hasta r'' → v'' */}
      <Seg a={[-160, 0]} b={r2(-160)} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={-160} y={-cota(-160)} p={vBien} txt="v''" dx={18} dy={-16} />
      {vBien > 0 && <circle cx={-160} cy={-cota(-160)} r={30 * vBien} fill="none" stroke="#ffd43b" strokeWidth={8} />}
    </Lamina>
  );
};

/** Zona 3: comprobación — cada traza tiene una proyección en la LT. */
const ZonaComprobar: React.FC = () => {
  const t = useT();
  const a1 = pop(t, 28.2, 9);
  const a2 = pop(t, 28.8, 9);
  const ok = pop(t, 29.6);
  return (
    <Lamina cx={Z3} titulo="comprobación">
      <RectaDada completa />
      <Seg a={[220, 0]} b={r1(220)} color={AUX} w={3} dash="8 7" />
      <Seg a={[-160, 0]} b={r2(-160)} color={AUX} w={3} dash="8 7" />
      <Pto x={220} y={alej(220)} p={1} txt="h'" dx={-58} dy={10} />
      <Pto x={-160} y={-cota(-160)} p={1} txt="v''" dx={18} dy={-16} />
      <Pto x={220} y={0} p={1} txt="h''" dx={14} dy={-18} />
      <Pto x={-160} y={0} p={1} txt="v'" dx={-50} dy={44} />
      {a1 > 0 && <circle cx={220} cy={0} r={34 * a1} fill="none" stroke="#ffd43b" strokeWidth={9} />}
      {a2 > 0 && <circle cx={-160} cy={0} r={34 * a2} fill="none" stroke="#ffd43b" strokeWidth={9} />}
      {ok > 0 && [[220, -70], [-160, -70]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x + (i ? -70 : 70)},${y}) scale(${ok})`}>
          <circle r={26} fill="#8ce99a" stroke={TINTA} strokeWidth={4} />
          <path d="M-12,0 l8,10 l16,-20" fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
    </Lamina>
  );
};

/** Zona 4: el truco — r' paralela a la LT, no hay traza vertical. */
const ZonaTruco: React.FC = () => {
  const t = useT();
  const dada = pop(t, 32.6);
  const marcas = pop(t, 34.0);
  const inf = interpolate(t, [34.4, 36.0], [0, 1], clamp);
  const fantasma = pop(t, 35.4, 8);
  const xF = pop(t, 36.2, 8);
  return (
    <Lamina cx={Z4} titulo="caso especial">
      {dada > 0 && (
        <g opacity={Math.min(1, dada)}>
          <Seg a={[-250, -250]} b={[250, -30]} />
          <Seg a={[-250, 140]} b={[250, 140]} />
          <text x={-262} y={-272} fontFamily="Sans800" fontSize={32} fill={AZUL}>r''</text>
          <text x={258} y={130} fontFamily="Sans800" fontSize={32} fill={AZUL}>r'</text>
        </g>
      )}
      {marcas > 0 && (
        <g transform={`scale(${marcas})`}>
          {[[0, 140], [0, 0]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x - 60},${y})`}>
              <path d="M-6,-14 l-10,28 M8,-14 l-10,28" stroke="#7048e8" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {/* r' se va al infinito sin tocar nunca la LT */}
      {inf > 0 && (
        <g opacity={inf}>
          <line x1={-250} y1={140} x2={-250 - 50 * inf} y2={140} stroke={AZUL} strokeWidth={4} strokeDasharray="8 8" />
          <line x1={250} y1={140} x2={250 + 50 * inf} y2={140} stroke={AZUL} strokeWidth={4} strokeDasharray="8 8" />
          <path d={`M${-300 - 50 * inf},140 l22,-12 l0,24 z`} fill={AZUL} />
          <path d={`M${300 + 50 * inf},140 l-22,-12 l0,24 z`} fill={AZUL} />
        </g>
      )}
      {fantasma > 0 && (
        <g transform={`translate(-150,-110) scale(${fantasma})`} opacity={0.85}>
          <path d="M-40,40 L-40,-10 Q-40,-50 0,-50 Q40,-50 40,-10 L40,40 L26,28 L13,40 L0,28 L-13,40 L-26,28 Z" fill="white" stroke={TINTA} strokeWidth={4} />
          <circle cx={-12} cy={-14} r={5} fill={TINTA} /><circle cx={12} cy={-14} r={5} fill={TINTA} />
          <text x={0} y={22} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill={ROJO}>V?</text>
          {xF > 0 && <path d="M-60,-60 L60,60 M-60,60 L60,-60" stroke={ROJO} strokeWidth={12 * xF} strokeLinecap="round" />}
        </g>
      )}
    </Lamina>
  );
};

/** Gran insignia de paso (1, 2, 3). */
const Paso: React.FC<{ n: number; x: number; y: number; desde: number; texto: string }> = ({ n, x, y, desde, texto }) => {
  const t = useT();
  const p = usePop(desde, 9);
  if (t < desde) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * -20 - 4})`}>
      <rect x={-20} y={-74} width={470} height={150} rx={32} fill={TINTA} opacity={0.3} transform="translate(10,12)" />
      <rect x={-20} y={-74} width={470} height={150} rx={32} fill="white" stroke={TINTA} strokeWidth={7} />
      <circle cx={46} cy={0} r={74} fill="#ffd43b" stroke={TINTA} strokeWidth={7} />
      <text x={46} y={34} textAnchor="middle" fontFamily="Rotulo" fontSize={100} fill={TINTA}>{n}</text>
      <text x={262} y={18} textAnchor="middle" fontFamily="Rotulo" fontSize={54} fill={TINTA}>{texto}</text>
    </g>
  );
};

/** Título-promesa: grande desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 10);
  const sal = interpolate(t, [5.2, 5.7], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(${FIN},${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-20} textAnchor="middle" fontFamily="Rotulo" fontSize={112} fill={TINTA}>TRAZAS DE UNA RECTA</text>
      <rect x={-500} y={36} width={1000} height={110} rx={26} fill={TINTA} />
      <text x={0} y={116} textAnchor="middle" fontFamily="Rotulo" fontSize={76} fill="#ffd43b">sin llorar · 3 pasos</text>
    </g>
  );
};

/** Lágrimas y sudor de la estudiante (humor). */
const Drama: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const llora = t > 0.4 && t < 5.4;
  const suda = t > 8.4 && t < 11.0;
  const ojo = { x: x + 17, y: G + 60 - 234 * 1.05 };
  return (
    <g>
      {llora && [0, 0.45].map((d, i) => {
        const f = ((t + d) % 0.9) / 0.9;
        return <path key={i} transform={`translate(${ojo.x + 14 + f * 30},${ojo.y + f * 90}) scale(${1 - f * 0.4})`} d="M0,-14 Q10,0 0,10 Q-10,0 0,-14 Z" fill="#74c0fc" stroke={TINTA} strokeWidth={3} />;
      })}
      {llora && <text x={x + 70} y={G - 330} fontFamily="Rotulo" fontSize={44} fill="#1c7ed6" opacity={0.6 + 0.4 * Math.sin(t * 8)}>buaaa</text>}
      {suda && <path transform={`translate(${x - 40},${G - 250 + ((t * 40) % 30)})`} d="M0,-18 Q14,0 0,12 Q-14,0 0,-18 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={3} />}
    </g>
  );
};

/** Marcador «DIÉDRICO 0 · TÚ 1». */
const Marcador: React.FC = () => {
  const t = useT();
  const p = usePop(30.6, 8);
  const sal = interpolate(t, [38.2, 38.6], [1, 0], clamp);
  if (t < 30.6 || sal <= 0) return null;
  const lat = 1 + 0.04 * Math.sin((t - 30.6) * 7);
  return (
    <g transform={`translate(${Z3 + 140},${G - 150}) scale(${p * lat}) rotate(-3)`} opacity={sal}>
      <rect x={-300} y={-60} width={600} height={120} rx={24} fill={TINTA} opacity={0.3} transform="translate(10,12)" />
      <rect x={-300} y={-60} width={600} height={120} rx={24} fill={TINTA} stroke="#ffd43b" strokeWidth={6} />
      <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="#ffd43b">DIÉDRICO 0 · TÚ 1</text>
    </g>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const p = usePop(38.6, 8);
  const c = usePop(40.0, 8);
  if (t < 38.6) return null;
  const lat = 1 + 0.05 * Math.sin((t - 38.6) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - 40.0) * 6 + 1);
  return (
    <g>
      <g transform={`translate(${FIN},${G - 1080}) scale(${p * lat})`}>
        <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} opacity={0.3} transform="translate(14,16)" />
        <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} />
        <path d="M-380,-70 L-300,-70 L-300,80 L-340,44 L-380,80 Z" fill="#ffd43b" />
        <text x={60} y={38} textAnchor="middle" fontFamily="Rotulo" fontSize={120} fill="#ffd43b">GUÁRDALO</text>
      </g>
      {c > 0 && (
        <g transform={`translate(${FIN},${G - 640}) scale(${c * lat2})`}>
          <rect x={-560} y={-190} width={1120} height={380} rx={60} fill={TINTA} opacity={0.3} transform="translate(14,16)" />
          <rect x={-560} y={-190} width={1120} height={380} rx={60} fill="white" stroke={TINTA} strokeWidth={10} />
          <path d="M-180,176 L-260,300 L-60,176 Z" fill="white" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
          <rect x={-172} y={166} width={104} height={18} fill="white" />
          <text x={0} y={-90} textAnchor="middle" fontFamily="Rotulo" fontSize={100} fill="#e8590c">COMENTA</text>
          <text x={0} y={0} textAnchor="middle" fontFamily="Rotulo" fontSize={56} fill={TINTA}>¿qué paso te cuesta más?</text>
          {["1", "2", "3"].map((n, i) => {
            const q = pop(t, 40.8 + i * 0.3);
            return (
              <g key={n} transform={`translate(${-150 + i * 150},90) scale(${q})`}>
                <circle r={50} fill="#ffd43b" stroke={TINTA} strokeWidth={7} />
                <text y={30} textAnchor="middle" fontFamily="Rotulo" fontSize={80} fill={TINTA}>{n}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[0, FIN - 330], [5.4, FIN - 330], [6.6, Z1 - 460], [20.2, Z1 - 460], [21.2, Z2 - 460], [26.6, Z2 - 460], [27.6, Z3 - 460], [32.2, Z3 - 460], [33.2, Z4 - 460], [38.2, Z4 - 460], [39.2, FIN + 620]]);
  const anda = (t > 5.4 && t < 6.6) || (t > 20.2 && t < 21.2) || (t > 26.6 && t < 27.6) || (t > 32.2 && t < 33.2) || (t > 38.2 && t < 39.2);
  const mira = (t > 5.4 && t < 6.6) || (t > 38.2 && t < 39.2) ? -1 : 1;
  const sorpresa = (t > 0.4 && t < 5.4) || (t > 8.4 && t < 11.0) || (t > 35.4 && t < 36.4);
  const brazo = t > 38.6 || (t > 30.6 && t < 32.2) ? "arriba"
    : (t > 12.2 && t < 20.0) || (t > 21.6 && t < 26.4) || (t > 28.0 && t < 30.4) || (t > 33.6 && t < 38.0) ? "señalar" : "abajo";
  const habla = (t > 39.4 && t < 43.0);
  return (
    <g>
      {/* aula de dibujo: pared, zócalo, reloj, láminas colgadas */}
      <rect x={-800} y={-600} width={5000} height={G + 600} fill="#e7e0f5" />
      {Array.from({ length: 25 }, (_, i) => <rect key={i} x={-800 + i * 200} y={-600} width={100} height={G + 600} fill="#e1d8f2" />)}
      <rect x={-800} y={G - 220} width={5000} height={220} fill="#cfc2ea" />
      <line x1={-800} y1={G - 220} x2={4200} y2={G - 220} stroke={TINTA} strokeWidth={5} />
      {[(Z1 + Z2) / 2, (Z2 + Z3) / 2, (Z3 + Z4) / 2].map((x, i) => (
        <g key={i} transform={`translate(${x},${G - 840})`}>
          {i === 1 ? (
            <g>
              <circle r={56} fill="white" stroke={TINTA} strokeWidth={7} />
              <line x1={0} y1={0} x2={0} y2={-38} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
              <line x1={0} y1={0} x2={26} y2={10} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d="M-40,60 L0,-60 L40,60 Z" fill="#ffd8a8" stroke={TINTA} strokeWidth={5} />
              <path d="M-50,90 L50,90 L-50,30 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={5} />
            </g>
          )}
        </g>
      ))}
      <ZonaH />
      <ZonaV />
      <ZonaComprobar />
      <ZonaTruco />
      <CaraMalvada x={Z1 - 70 * K} y={LY - cota(-70) * K} desde={6.6} hasta={11.2} />
      <Marcador />
      {/* suelo */}
      <rect x={-800} y={G} width={5000} height={1300} fill="#c99a6b" />
      {Array.from({ length: 26 }, (_, i) => <line key={i} x1={-800 + i * 200} y1={G} x2={-800 + i * 200 - 120} y2={G + 1300} stroke="#b4855a" strokeWidth={5} />)}
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda} brazo={brazo}
        boca={sorpresa ? "o" : habla ? "hablando" : "sonrisa"} escala={1.05} />
      <Drama x={xN} />
      {/* primer plano: alfombra, mochilas, láminas por el suelo */}
      <rect x={-800} y={G + 320} width={5000} height={1000} fill="#5b3cc4" />
      {Array.from({ length: 50 }, (_, i) => <rect key={i} x={-800 + i * 100} y={G + 320} width={50} height={22} fill="#7048e8" />)}
      {[[-200, "#e8590c"], [1950, "#1c7ed6"], [3800, "#2f9e44"]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x},${G + 380})`}>
          <rect x={-110} y={-140} width={220} height={190} rx={40} fill={c as string} stroke={TINTA} strokeWidth={6} />
          <rect x={-70} y={-60} width={140} height={80} rx={18} fill="rgba(0,0,0,0.15)" stroke={TINTA} strokeWidth={4} />
          <path d="M-60,-140 Q0,-210 60,-140" fill="none" stroke={TINTA} strokeWidth={10} />
        </g>
      ))}
      {[[1050, -6], [2850, 7]].map(([x, r], i) => (
        <g key={`h${i}`} transform={`translate(${x},${G + 300}) rotate(${r})`}>
          <rect x={-80} y={-50} width={160} height={110} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
          <line x1={-60} y1={0} x2={60} y2={0} stroke={TINTA} strokeWidth={3} />
          <line x1={-40} y1={-30} x2={40} y2={20} stroke={AZUL} strokeWidth={4} />
        </g>
      ))}
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Paso n={1} x={Z1 - 215} y={G + 440} desde={11.6} texto="traza H" />
    <Paso n={2} x={Z2 - 215} y={G + 440} desde={20.6} texto="traza V" />
    <Paso n={3} x={Z3 - 215} y={G + 440} desde={27.0} texto="comprueba" />
    <Etiqueta x={Z1} y={G + 200} texto="¡ESO ES v', NO LA H!" desde={9.8} hasta={11.2} color="#ffc9c9" tam={54} />
    <Etiqueta x={Z1} y={G + 200} texto="ALARGA r'' HASTA LA LT" sub="ahí está h''" desde={12.0} hasta={16.0} color="#a5d8ff" tam={52} />
    <Etiqueta x={Z1} y={G + 200} texto="PERPENDICULAR HASTA r'" sub="= h' · TRAZA HORIZONTAL" desde={16.6} hasta={20.0} color="#ffd43b" tam={52} />
    <Etiqueta x={Z2} y={G + 200} texto="AL REVÉS: r' HASTA LA LT" sub="ahí está v'" desde={21.4} hasta={23.4} color="#d0bfff" tam={50} />
    <Etiqueta x={Z2} y={G + 200} texto="PERPENDICULAR HASTA r''" sub="= v'' · TRAZA VERTICAL" desde={23.6} hasta={26.4} color="#ffd43b" tam={56} />
    <Etiqueta x={Z3} y={G + 200} texto="1 PROYECCIÓN EN LA LT" sub="y la otra, sobre la recta" desde={28.4} hasta={32.0} color="#8ce99a" tam={52} />
    <Etiqueta x={Z4} y={G + 200} texto="TRUCO" desde={32.8} hasta={34.8} color="#ffc9c9" tam={70} />
    <Etiqueta x={Z4} y={G + 200} texto="r' PARALELA A LA LT" sub="= SIN TRAZA VERTICAL" desde={35.0} hasta={38.0} color="#ffd43b" tam={52} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={41.6} hasta={43.4} color="white" tam={48} />
  </g>
);

export const trazas_recta_humor: DefVideo = {
  id: "trazas_recta_humor",
  D: [0, 5.8, 11.4, 16.2, 20.2, 26.6, 32.2, 38.2, 43.4],
  destacar: ["diédrico", "llorar", "Error", "horizontal", "uno", "alarga", "Perpendicular", "dos", "vertical", "tres", "comprueba", "Truco", "paralela", "Guárdalo", "comenta"],
  fondo: () => "#e7e0f5",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [1.0, "tic", 0.4], [2.5, "tic", 0.4],
    [5.4, "whoosh"], [6.6, "pop"], [7.2, "whoosh", 0.5], [8.4, "pop"], [9.6, "golpe"], [9.8, "pop"],
    [11.4, "whoosh", 0.6], [11.6, "ding"], [12.0, "pop"], [12.4, "whoosh", 0.4], [13.8, "pop"],
    [16.6, "whoosh", 0.4], [17.8, "ding"], [16.6, "pop"],
    [20.2, "whoosh"], [20.6, "ding"], [20.8, "pop", 0.6], [21.4, "pop"], [21.8, "whoosh", 0.4], [23.0, "pop"], [23.6, "pop"], [24.8, "ding"],
    [26.6, "whoosh"], [27.0, "ding"], [28.2, "tic"], [28.4, "pop"], [28.8, "tic"], [29.6, "ding", 0.6], [30.6, "golpe"],
    [32.2, "whoosh"], [32.6, "pop"], [32.8, "pop"], [34.0, "tic"], [35.0, "pop"], [35.4, "pop", 0.6], [36.2, "golpe"],
    [38.2, "whoosh"], [38.6, "golpe"], [40.0, "pop"], [40.8, "pop", 0.5], [41.1, "pop", 0.5], [41.4, "pop", 0.5], [41.6, "pop"],
  ],
  pasos: [[5.4, 6.6], [20.2, 21.2], [26.6, 27.6], [32.2, 33.2], [38.2, 39.2]],
};
