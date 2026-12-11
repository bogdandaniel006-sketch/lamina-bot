import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA DE DIÉDRICO CON HUMOR: meter un punto en un plano (pertenencia punto-plano) con una horizontal del plano.
// Frases (diseño): 0 gancho · 5.4 error típico (A' sobre la traza horizontal) · 10.8 PASO 1 h'' paralela a la LT por A''
// 16.2 donde corta la traza vertical (v'') baja a la LT (v') · 20.8 PASO 2 h' paralela a la traza horizontal
// 25.4 PASO 3 de A'' baja hasta h' = A' · 30.4 truco: horizontales paralelas a la traza horizontal · 36.6 guárdalo + comenta · 41.6 cierre
// Construcción (coordenadas locales de cada lámina, origen en la LT, arriba = cota, abajo = alejamiento):
// vértice del plano O = (−260, 0); traza vertical: cota = 0.75·(x + 260); traza horizontal: alejamiento = 0.45·(x + 260).
// Plano: alej/0.45 + cota/0.75 = x + 260. A'' = (150, cota 150) → v'' = (−60, 150), v' = (−60, 0), h' por v' con pendiente 0.45
// → A' = (150, alej 94.5). Comprobación: 94.5/0.45 + 150/0.75 = 210 + 200 = 410 = 150 + 260 ✓.
const G = 1400;
const LY = G - 640; // altura de la línea de tierra en las láminas
const K = 1.15; // escala de las láminas
const Z1 = 600; // error
const Z2 = 1500; // paso 1
const Z3 = 2400; // paso 2
const Z4 = 3300; // paso 3 + truco
const FIN = 1950;
const TINTA = "#2b2233";
const AZUL = "#1c7ed6";
const ROJO = "#e03131";
const VERDE = "#2f9e44";
const MORADO = "#7048e8";
const AUX = "#868e96";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const OX = -260;
const KV = 0.75;
const KH = 0.45;
const trV = (x: number): [number, number] => [x, -KV * (x - OX)]; // punto de la traza vertical
const trH = (x: number): [number, number] => [x, KH * (x - OX)]; // punto de la traza horizontal
const AX = 150;
const AC = 150; // cota de A
const VX = OX + AC / KV; // −60: x de v'' y v'
const hp = (x: number): [number, number] => [x, KH * (x - VX)]; // punto de h'
const AA = KH * (AX - VX); // alejamiento de A = 94.5
const ANG = (Math.atan(KH) * 180) / Math.PI;
// segunda horizontal (truco), cota 260
const C2 = 260;
const VX2 = OX + C2 / KV;
const hp2 = (x: number): [number, number] => [x, KH * (x - VX2)];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, FIN], [5.0, FIN], [6.0, Z1 - 60], [10.8, Z1 - 60], [11.6, Z2 - 60], [20.8, Z2 - 60], [21.6, Z3 - 60], [25.4, Z3 - 60], [26.2, Z4 - 60], [36.6, Z4 - 60], [37.4, FIN]]);
  const s = tramos(t, [[0, 0.56], [5.0, 0.58], [6.0, 0.95], [10.8, 0.98], [11.6, 0.95], [20.8, 0.98], [21.6, 0.95], [25.4, 0.97], [26.2, 0.95], [36.6, 0.98], [37.4, 0.56], [41.6, 0.58]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Segmento que crece de a a b según p (0→1). */
const Seg: React.FC<{ a: [number, number]; b: [number, number]; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = AZUL, w = 6, dash, op = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />;

/** Punto con letra que aparece con rebote. */
const Pto: React.FC<{ x: number; y: number; p: number; txt: string; dx?: number; dy?: number; color?: string }> = ({ x, y, p, txt, dx = 16, dy = -14, color = ROJO }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={11} fill={color} stroke={TINTA} strokeWidth={4} />
      <text x={dx} y={dy} fontFamily="Sans800" fontSize={34} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke">{txt}</text>
    </g>
  );

/** Marca de paralelismo (dos rayitas) sobre una recta de ángulo `ang`. */
const Marca: React.FC<{ x: number; y: number; p: number; ang?: number; color?: string }> = ({ x, y, p, ang = ANG, color = MORADO }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y}) rotate(${ang}) scale(${p})`}>
      <path d="M-4,-16 l-8,32 M12,-16 l-8,32" stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  );

/** Anillo amarillo que resalta un punto. */
const Anillo: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) =>
  p <= 0 ? null : <circle cx={x} cy={y} r={30 * Math.min(1.2, p)} fill="none" stroke="#ffd43b" strokeWidth={8} />;

/** Lámina en la pared con su línea de tierra, el plano (sus dos trazas) y A''. Hijos en coordenadas locales. */
const Lamina: React.FC<{ cx: number; titulo: string; children?: React.ReactNode }> = ({ cx, titulo, children }) => (
  <g transform={`translate(${cx},${LY})`}>
    <rect x={-390} y={-395} width={780} height={760} rx={10} fill={TINTA} opacity={0.25} transform="translate(12,14)" />
    <rect x={-390} y={-395} width={780} height={760} rx={10} fill="white" stroke={TINTA} strokeWidth={7} />
    <rect x={-372} y={-377} width={744} height={724} fill="none" stroke="#ced4da" strokeWidth={3} />
    <circle cx={-360} cy={-365} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />
    <circle cx={360} cy={-365} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />
    <text x={-350} y={335} fontFamily="Sans800" fontSize={26} fill={AUX}>{titulo}</text>
    <g transform={`scale(${K})`}>
      <line x1={-315} y1={0} x2={315} y2={0} stroke={TINTA} strokeWidth={4} />
      <line x1={-315} y1={10} x2={-275} y2={10} stroke={TINTA} strokeWidth={4} />
      <line x1={275} y1={10} x2={315} y2={10} stroke={TINTA} strokeWidth={4} />
      <text x={-312} y={-12} fontFamily="Sans800" fontSize={24} fill={TINTA}>LT</text>
      {/* el plano: traza vertical (arriba) y traza horizontal (abajo) */}
      <Seg a={[OX, 0]} b={trV(166)} color={VERDE} w={6} />
      <Seg a={[OX, 0]} b={trH(300)} color={VERDE} w={6} />
      <text x={150} y={-296} fontFamily="Sans800" fontSize={22} fill={VERDE}>traza vertical</text>
      <text x={-200} y={50} fontFamily="Sans800" fontSize={22} fill={VERDE} transform={`rotate(${ANG} -200 50)`}>traza horizontal</text>
      <Pto x={AX} y={-AC} p={1} txt="A''" dx={16} dy={-16} color={AZUL} />
      {children}
    </g>
  </g>
);

/** El plano, con cara, asomándose detrás de su traza (humor). */
const CaraPlano: React.FC<{ x: number; y: number; desde: number; hasta: number; texto: string; ancho?: number }> = ({ x, y, desde, hasta, texto, ancho = 230 }) => {
  const t = useT();
  const p = usePop(desde, 9);
  const sal = interpolate(t, [hasta, hasta + 0.4], [1, 0], clamp);
  if (t < desde || sal <= 0) return null;
  const asoma = Math.sin(t * 4) * 6;
  return (
    <g transform={`translate(${x + asoma},${y}) scale(${p * sal})`}>
      <path d="M-60,50 L-30,-50 L60,-50 L30,50 Z" fill="#d3f9d8" stroke={VERDE} strokeWidth={6} />
      <circle cx={-6} cy={-6} r={8} fill={TINTA} /><circle cx={22} cy={-6} r={8} fill={TINTA} />
      <circle cx={-3} cy={-9} r={3} fill="white" /><circle cx={25} cy={-9} r={3} fill="white" />
      <path d="M-4,20 Q8,30 20,20" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
      <g transform="translate(70,-90)">
        <rect x={-10} y={-40} width={ancho} height={66} rx={20} fill="white" stroke={TINTA} strokeWidth={5} />
        <path d="M10,22 L-20,52 L40,24" fill="white" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <rect x={12} y={18} width={30} height={10} fill="white" />
        <text x={ancho / 2 - 10} y={6} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill={TINTA}>{texto}</text>
      </g>
    </g>
  );
};

/** Zona 1: el error típico (A' sobre la traza horizontal). */
const ZonaError: React.FC = () => {
  const t = useT();
  const perp = crece(t, 6.6, 7.6);
  const mal = pop(t, 7.8);
  const x = pop(t, 9.0, 8);
  const yMal = trH(AX)[1];
  return (
    <Lamina cx={Z1} titulo="el error">
      <Seg a={[AX, -AC]} b={[AX, yMal]} p={perp} color={ROJO} w={4} dash="10 8" />
      <Pto x={AX} y={yMal} p={mal} txt="A' ?" dx={20} dy={44} />
      {x > 0 && <path d={`M${AX - 55},${yMal - 55} L${AX + 55},${yMal + 55} M${AX - 55},${yMal + 55} L${AX + 55},${yMal - 55}`} stroke={ROJO} strokeWidth={16 * x} strokeLinecap="round" opacity={0.9} />}
    </Lamina>
  );
};

/** Zona 2: paso 1 — horizontal por A'' (h'' paralela a la LT), v'' y v'. */
const Zona1: React.FC = () => {
  const t = useT();
  const h2 = crece(t, 11.8, 13.0);
  const vpp = pop(t, 16.4, 9);
  const perp = crece(t, 17.0, 18.0);
  const vp = pop(t, 18.2, 9);
  return (
    <Lamina cx={Z2} titulo="paso 1">
      <Seg a={[AX, -AC]} b={[VX, -AC]} p={h2} color={AZUL} w={6} />
      {h2 >= 1 && <Seg a={[AX, -AC]} b={[280, -AC]} color={AZUL} w={6} />}
      {t > 13.2 && <text x={230} y={-AC - 18} fontFamily="Sans800" fontSize={32} fill={AZUL} stroke="white" strokeWidth={8} paintOrder="stroke">h''</text>}
      <Pto x={VX} y={-AC} p={vpp} txt="v''" dx={-62} dy={-14} />
      <Anillo x={VX} y={-AC} p={vpp} />
      <Seg a={[VX, -AC]} b={[VX, 0]} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={VX} y={0} p={vp} txt="v'" dx={-48} dy={44} />
    </Lamina>
  );
};

/** Zona 3: paso 2 — h' por v' paralela a la traza horizontal. */
const Zona2: React.FC = () => {
  const t = useT();
  const hP = crece(t, 21.8, 23.2);
  const m = pop(t, 23.6);
  return (
    <Lamina cx={Z3} titulo="paso 2">
      <Seg a={[VX, -AC]} b={[280, -AC]} color={AZUL} w={6} />
      <text x={230} y={-AC - 18} fontFamily="Sans800" fontSize={32} fill={AZUL} stroke="white" strokeWidth={8} paintOrder="stroke">h''</text>
      <Seg a={[VX, -AC]} b={[VX, 0]} color={AUX} w={3} dash="8 7" />
      <Pto x={VX} y={-AC} p={1} txt="v''" dx={-62} dy={-14} />
      <Pto x={VX} y={0} p={1} txt="v'" dx={-48} dy={44} />
      <Seg a={[VX, 0]} b={hp(290)} p={hP} color={AZUL} w={6} />
      {t > 23.4 && <text x={285} y={hp(285)[1] + 40} fontFamily="Sans800" fontSize={32} fill={AZUL} stroke="white" strokeWidth={8} paintOrder="stroke">h'</text>}
      <Marca x={200} y={hp(200)[1]} p={m} />
      <Marca x={220} y={trH(220)[1]} p={m} />
    </Lamina>
  );
};

/** Zona 4: paso 3 — de A'' baja hasta h' (A'), y el truco con otra horizontal. */
const Zona3: React.FC = () => {
  const t = useT();
  const perp = crece(t, 26.8, 28.0);
  const a = pop(t, 28.2, 9);
  const otra = crece(t, 31.4, 33.0);
  const m = pop(t, 33.2);
  return (
    <Lamina cx={Z4} titulo="paso 3 + truco">
      <Seg a={[VX, -AC]} b={[280, -AC]} color={AZUL} w={6} />
      <text x={230} y={-AC - 18} fontFamily="Sans800" fontSize={32} fill={AZUL} stroke="white" strokeWidth={8} paintOrder="stroke">h''</text>
      <Seg a={[VX, -AC]} b={[VX, 0]} color={AUX} w={3} dash="8 7" />
      <Pto x={VX} y={-AC} p={1} txt="v''" dx={-62} dy={-14} />
      <Pto x={VX} y={0} p={1} txt="v'" dx={-48} dy={44} />
      <Seg a={[VX, 0]} b={hp(290)} color={AZUL} w={6} />
      <text x={285} y={hp(285)[1] + 40} fontFamily="Sans800" fontSize={32} fill={AZUL} stroke="white" strokeWidth={8} paintOrder="stroke">h'</text>
      <Seg a={[AX, -AC]} b={[AX, AA]} p={perp} color={AUX} w={3} dash="8 7" />
      <Pto x={AX} y={AA} p={a} txt="A'" dx={-56} dy={44} color={AZUL} />
      <Anillo x={AX} y={AA} p={a} />
      {/* truco: otra horizontal del plano (más alta) → su h' también es paralela a la traza horizontal */}
      {otra > 0 && (
        <g opacity={0.85}>
          <Seg a={[VX2, -C2]} b={[300, -C2]} p={otra} color={MORADO} w={4} dash="12 8" />
          <Seg a={[VX2, -C2]} b={[VX2, 0]} p={otra} color={AUX} w={3} dash="6 6" />
          <Seg a={[VX2, 0]} b={hp2(300)} p={otra} color={MORADO} w={4} dash="12 8" />
        </g>
      )}
      <Marca x={250} y={hp(250)[1]} p={m} />
      <Marca x={250} y={hp2(250)[1]} p={m} />
      <Marca x={230} y={trH(230)[1]} p={m} />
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
  const sal = interpolate(t, [4.8, 5.3], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(${FIN},${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-20} textAnchor="middle" fontFamily="Rotulo" fontSize={112} fill={TINTA}>PUNTO EN UN PLANO</text>
      <rect x={-520} y={36} width={1040} height={110} rx={26} fill={TINTA} />
      <text x={0} y={116} textAnchor="middle" fontFamily="Rotulo" fontSize={76} fill="#ffd43b">sin drama · 3 pasos</text>
    </g>
  );
};

/** El plano «escondido» del gancho: solo se le ven las trazas y los ojos. */
const PlanoEscondido: React.FC = () => {
  const t = useT();
  const p = usePop(0.6, 9);
  const sal = interpolate(t, [4.8, 5.3], [1, 0], clamp);
  if (t < 0.6 || sal <= 0) return null;
  const mira = Math.sin(t * 3) * 10;
  return (
    <g transform={`translate(${FIN + 420},${G - 420}) scale(${p * sal})`}>
      <line x1={-220} y1={60} x2={140} y2={-260} stroke={VERDE} strokeWidth={12} strokeLinecap="round" />
      <line x1={-220} y1={60} x2={220} y2={200} stroke={VERDE} strokeWidth={12} strokeLinecap="round" />
      <line x1={-300} y1={60} x2={300} y2={60} stroke={TINTA} strokeWidth={8} />
      <g transform="translate(20,-90)">
        <ellipse cx={-26} cy={0} rx={24} ry={30} fill="white" stroke={TINTA} strokeWidth={5} />
        <ellipse cx={26} cy={0} rx={24} ry={30} fill="white" stroke={TINTA} strokeWidth={5} />
        <circle cx={-26 + mira} cy={6} r={11} fill={TINTA} />
        <circle cx={26 + mira} cy={6} r={11} fill={TINTA} />
      </g>
      {t > 1.6 && (
        <g transform="translate(120,-260)">
          <rect x={-10} y={-44} width={300} height={70} rx={22} fill="white" stroke={TINTA} strokeWidth={5} />
          <text x={140} y={4} textAnchor="middle" fontFamily="Rotulo" fontSize={38} fill={TINTA}>¿me buscas?</text>
        </g>
      )}
    </g>
  );
};

/** Sudor y «?» de la estudiante (humor). */
const Drama: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const duda = t > 0.4 && t < 5.0;
  const suda = (t > 7.8 && t < 10.4) || (t > 0.4 && t < 5.0);
  return (
    <g>
      {duda && [0, 1].map((i) => (
        <text key={i} x={x + 40 + i * 60} y={G - 330 - i * 40 + Math.sin(t * 6 + i) * 10} fontFamily="Rotulo" fontSize={70 - i * 14} fill={MORADO}>?</text>
      ))}
      {suda && <path transform={`translate(${x - 40},${G - 250 + ((t * 40) % 30)})`} d="M0,-18 Q14,0 0,12 Q-14,0 0,-18 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={3} />}
    </g>
  );
};

/** Marcador «DIÉDRICO 0 · TÚ 1». */
const Marcador: React.FC = () => {
  const t = useT();
  const d = 34.8;
  const p = usePop(d, 8);
  const sal = interpolate(t, [36.6, 37.0], [1, 0], clamp);
  if (t < d || sal <= 0) return null;
  const lat = 1 + 0.04 * Math.sin((t - d) * 7);
  return (
    <g transform={`translate(${Z4 - 60},${G - 120}) scale(${p * lat}) rotate(-3)`} opacity={sal}>
      <rect x={-300} y={-60} width={600} height={120} rx={24} fill={TINTA} opacity={0.3} transform="translate(10,12)" />
      <rect x={-300} y={-60} width={600} height={120} rx={24} fill={TINTA} stroke="#ffd43b" strokeWidth={6} />
      <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="#ffd43b">DIÉDRICO 0 · TÚ 1</text>
    </g>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const d = 37.0;
  const p = usePop(d, 8);
  const c = usePop(d + 1.4, 8);
  if (t < d) return null;
  const lat = 1 + 0.05 * Math.sin((t - d) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - d - 1.4) * 6 + 1);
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
            const q = pop(t, d + 2.2 + i * 0.3);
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
  const xN = tramos(t, [[0, FIN - 330], [5.0, FIN - 330], [6.2, Z1 - 460], [10.8, Z1 - 460], [11.8, Z2 - 460], [20.8, Z2 - 460], [21.8, Z3 - 460], [25.4, Z3 - 460], [26.4, Z4 - 460], [36.6, Z4 - 460], [37.6, FIN + 620]]);
  const anda = (t > 5.0 && t < 6.2) || (t > 10.8 && t < 11.8) || (t > 20.8 && t < 21.8) || (t > 25.4 && t < 26.4) || (t > 36.6 && t < 37.6);
  const mira = (t > 5.0 && t < 6.2) || (t > 36.6 && t < 37.6) ? -1 : 1;
  const sorpresa = (t > 0.4 && t < 5.0) || (t > 7.8 && t < 10.4);
  const brazo = t > 37.0 || (t > 34.8 && t < 36.6) ? "arriba"
    : (t > 6.4 && t < 9.0) || (t > 11.6 && t < 20.6) || (t > 21.6 && t < 25.2) || (t > 26.4 && t < 34.6) ? "señalar" : "abajo";
  const habla = t > 37.8 && t < 41.2;
  return (
    <g>
      {/* aula de dibujo: pared, zócalo, reloj y escuadras colgadas */}
      <rect x={-800} y={-600} width={5000} height={G + 600} fill="#e3f0e6" />
      {Array.from({ length: 25 }, (_, i) => <rect key={i} x={-800 + i * 200} y={-600} width={100} height={G + 600} fill="#dcebdf" />)}
      <rect x={-800} y={G - 220} width={5000} height={220} fill="#b9d8c0" />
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
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <CaraPlano x={Z1 + 230} y={LY - 330} desde={6.2} hasta={10.6} texto="¡ahí no!" ancho={200} />
      <Marcador />
      {/* suelo */}
      <rect x={-800} y={G} width={5000} height={1300} fill="#c99a6b" />
      {Array.from({ length: 26 }, (_, i) => <line key={i} x1={-800 + i * 200} y1={G} x2={-800 + i * 200 - 120} y2={G + 1300} stroke="#b4855a" strokeWidth={5} />)}
      <PlanoEscondido />
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda} brazo={brazo}
        boca={sorpresa ? "o" : habla ? "hablando" : "sonrisa"} escala={1.05} />
      <Drama x={xN} />
      {/* primer plano: alfombra, mochilas, láminas por el suelo */}
      <rect x={-800} y={G + 320} width={5000} height={1000} fill="#2f9e44" />
      {Array.from({ length: 50 }, (_, i) => <rect key={i} x={-800 + i * 100} y={G + 320} width={50} height={22} fill="#40c057" />)}
      {[[-200, "#e8590c"], [1950, "#5b3cc4"], [3800, "#1c7ed6"]].map(([x, c], i) => (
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
          <path d="M-50,0 L10,-40 M-50,0 L30,40" stroke={VERDE} strokeWidth={4} fill="none" />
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
    <Paso n={1} x={Z2 - 215} y={G + 440} desde={11.2} texto="h'' por A''" />
    <Paso n={2} x={Z3 - 215} y={G + 440} desde={21.2} texto="h' paralela" />
    <Paso n={3} x={Z4 - 215} y={G + 440} desde={26.0} texto="baja a h'" />
    <Etiqueta x={Z1} y={G + 200} texto="¿A' SOBRE LA TRAZA HORIZONTAL?" desde={6.2} hasta={8.9} color="#ffc9c9" tam={46} />
    <Etiqueta x={Z1} y={G + 200} texto="SOLO SI COTA = 0" sub="(A'' en la LT)" desde={9.2} hasta={10.6} color="#ffc9c9" tam={56} />
    <Etiqueta x={Z2} y={G + 200} texto="h'' PARALELA A LA LT" sub="recta horizontal por A''" desde={11.4} hasta={15.9} color="#a5d8ff" tam={54} />
    <Etiqueta x={Z2} y={G + 200} texto="CORTA LA TRAZA VERTICAL" sub="en v'' · baja a la LT: v'" desde={16.4} hasta={20.6} color="#ffd43b" tam={50} />
    <Etiqueta x={Z3} y={G + 200} texto="h' PARALELA A LA" sub="TRAZA HORIZONTAL" desde={22.0} hasta={25.2} color="#d0bfff" tam={56} />
    <Etiqueta x={Z4} y={G + 200} texto="DONDE CORTA A h'" sub="= A' · el punto está en el plano" desde={26.6} hasta={30.2} color="#8ce99a" tam={54} />
    <Etiqueta x={Z4} y={G + 200} texto="TRUCO" desde={30.6} hasta={32.4} color="#ffc9c9" tam={70} />
    <Etiqueta x={Z4} y={G + 200} texto="TODAS LAS h' PARALELAS" sub="a la traza horizontal" desde={32.6} hasta={34.6} color="#d0bfff" tam={54} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={40.0} hasta={41.6} color="white" tam={48} />
  </g>
);

export const punto_en_plano_humor: DefVideo = {
  id: "punto_en_plano_humor",
  D: [0, 5.4, 10.8, 16.2, 20.8, 25.4, 30.4, 36.6, 41.6],
  destacar: ["plano", "esconde", "Error", "cota", "uno", "horizontal", "vertical", "dos", "paralela", "tres", "Truco", "Diédrico", "Guárdalo", "comenta"],
  fondo: () => "#e3f0e6",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.6, "pop", 0.6], [1.6, "pop", 0.5], [2.6, "tic", 0.4],
    [5.0, "whoosh"], [6.2, "pop"], [6.6, "whoosh", 0.4], [7.8, "pop"], [9.0, "golpe"], [9.2, "pop"],
    [10.8, "whoosh", 0.6], [11.2, "ding"], [11.4, "pop"], [11.8, "whoosh", 0.4],
    [16.4, "ding"], [16.4, "pop"], [17.0, "whoosh", 0.4], [18.2, "pop"],
    [20.8, "whoosh"], [21.2, "ding"], [21.8, "whoosh", 0.4], [22.0, "pop"], [23.6, "tic"],
    [25.4, "whoosh"], [26.0, "ding"], [26.6, "pop"], [26.8, "whoosh", 0.4], [28.2, "ding"],
    [30.6, "pop"], [31.4, "whoosh", 0.4], [32.6, "pop"], [33.2, "tic"], [34.8, "golpe"],
    [36.6, "whoosh"], [37.0, "golpe"], [38.4, "pop"], [39.2, "pop", 0.5], [39.5, "pop", 0.5], [39.8, "pop", 0.5], [40.0, "pop"],
  ],
  pasos: [[5.0, 6.2], [10.8, 11.8], [20.8, 21.8], [25.4, 26.4], [36.6, 37.6]],
};
