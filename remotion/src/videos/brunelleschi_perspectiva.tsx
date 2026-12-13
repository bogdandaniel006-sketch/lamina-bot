import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho (espejo y agujero) · 5 Florencia, Brunelleschi pinta el baptisterio en una tabla
// 11.5 las líneas que se alejan se juntan en un punto · 18.5 agujero en ese punto · 22.5 mirar por detrás con el espejo
// 28 bajar el espejo: encaja con el baptisterio real · 33.5 Alberti escribe las reglas · 37.5 punto de fuga · 43 cierre
const G = 1400;
const BX = 1560; // baptisterio
const EX = 760; // caballete (centro de la tabla)
const EY = G - 380; // centro de la tabla
const TS = 300; // lado de la tabla
const PFX = BX; // punto de fuga del mundo (frase 8)
const PFY = G - 230; // línea de horizonte (altura de los ojos)
const TINTA = "#2b2233";
const VERDE = "#2f6b4f";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 1180], [4.6, 1180], [5.6, 900], [11.0, 900], [12.0, EX], [22.0, EX], [23.0, 820], [27.6, 820], [28.8, 1180], [43, 1180]]);
  const s = tramos(t, [[0, 0.7], [4.6, 0.7], [5.6, 0.92], [11.0, 0.92], [12.0, 1.45], [22.0, 1.45], [23.0, 1.0], [27.6, 1.0], [28.8, 0.72], [43, 0.76]]);
  const yo = tramos(t, [[0, 0], [11.0, 0], [12.0, -90], [22.0, -90], [23.0, 0]]);
  return { x, s, y: G - (1390 - 960) / s + yo };
};

/** Título-gancho enorme desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const salida = interpolate(t, [4.6, 5.0], [1, 0], clamp);
  if (salida <= 0) return null;
  const late = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1180,${G - 900}) scale(${salida * late}) rotate(-3)`}>
      <rect x={-462} y={-148} width={940} height={310} rx={36} fill={TINTA} opacity={0.35} />
      <rect x={-470} y={-160} width={940} height={310} rx={36} fill="#ffd43b" stroke={TINTA} strokeWidth={8} />
      <text x={0} y={-30} textAnchor="middle" fontFamily="Rotulo" fontSize={108} fill={TINTA}>LA PERSPECTIVA</text>
      <rect x={-410} y={12} width={820} height={100} rx={22} fill="#4dabf7" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={82} textAnchor="middle" fontFamily="Rotulo" fontSize={60} fill="white">¿un espejo y un agujero?</text>
    </g>
  );
};

const Nube: React.FC<{ x: number; y: number; e: number }> = ({ x, y, e }) => {
  const t = useT();
  return (
    <g transform={`translate(${x + t * 10},${y}) scale(${e})`}>
      <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" />
      <ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" />
      <ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
    </g>
  );
};

const Cipres: React.FC<{ x: number; y: number; e?: number }> = ({ x, y, e = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${e})`}>
    <rect x={-6} y={-30} width={12} height={30} fill="#7a4a2a" />
    <path d="M0,-200 Q30,-120 24,-30 Q0,-20 -24,-30 Q-30,-120 0,-200 Z" fill="#2f5d3a" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Casa florentina (ocre con tejado rojo). */
const Casa: React.FC<{ x: number; w: number; h: number; c: string }> = ({ x, w, h, c }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={0} y={-h} width={w} height={h} fill={c} stroke={TINTA} strokeWidth={4} />
    <path d={`M-14,${-h} L${w + 14},${-h} L${w + 4},${-h - 26} L-4,${-h - 26} Z`} fill="#b5532f" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: Math.floor((h - 60) / 80) }, (_, f) =>
      Array.from({ length: Math.floor(w / 60) }, (_, i) => (
        <g key={`${f}-${i}`}>
          <path d={`M${18 + i * 60},${-h + 70 + f * 80} v-26 a12,12 0 0 1 24,0 v26 z`} fill="#5b4a3a" stroke={TINTA} strokeWidth={2.5} />
          <rect x={14 + i * 60} y={-h + 70 + f * 80} width={32} height={6} fill="#efe2c4" stroke={TINTA} strokeWidth={2} />
        </g>
      )),
    )}
  </g>
);

/** El baptisterio de San Juan (alzado simplificado: octógono de mármol blanco y verde). */
const Baptisterio: React.FC = () => (
  <g transform={`translate(${BX},${G})`}>
    <ellipse cx={0} cy={6} rx={300} ry={20} fill="rgba(40,30,20,0.22)" />
    {/* caras laterales (en escorzo) */}
    <path d="M-260,0 L-260,-460 L-150,-470 L-150,0 Z" fill="#dcd6c8" stroke={TINTA} strokeWidth={5} />
    <path d="M260,0 L260,-460 L150,-470 L150,0 Z" fill="#dcd6c8" stroke={TINTA} strokeWidth={5} />
    {/* cara frontal */}
    <rect x={-150} y={-470} width={300} height={470} fill="#f4f1ea" stroke={TINTA} strokeWidth={5} />
    {/* franjas verdes: pilastras, cornisa y arcos */}
    {[-150, -60, 60, 150].map((x) => <rect key={x} x={x - 7} y={-470} width={14} height={470} fill={VERDE} />)}
    {[-205].map((x) => <rect key={x} x={x - 4} y={-465} width={8} height={465} fill={VERDE} opacity={0.7} />)}
    <rect x={205 - 4} y={-465} width={8} height={465} fill={VERDE} opacity={0.7} />
    <rect x={-262} y={-240} width={524} height={14} fill={VERDE} stroke={TINTA} strokeWidth={3} />
    {[-105, 0, 105].map((x) => (
      <g key={x}>
        <path d={`M${x - 36},-260 v-120 a36,36 0 0 1 72,0 v120`} fill="none" stroke={VERDE} strokeWidth={8} />
        <rect x={x - 16} y={-360} width={32} height={60} rx={4} fill="#5b6f86" stroke={TINTA} strokeWidth={3} />
      </g>
    ))}
    {/* puerta de bronce */}
    <rect x={-56} y={-200} width={112} height={200} fill="#d9a520" stroke={TINTA} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((f) => [0, 1].map((c) => <rect key={`${f}${c}`} x={-46 + c * 50} y={-190 + f * 38} width={42} height={30} fill="#b8860b" stroke={TINTA} strokeWidth={2} />))}
    <path d="M-80,-200 L80,-200 L70,-216 L-70,-216 Z" fill="#f4f1ea" stroke={TINTA} strokeWidth={4} />
    {/* ático y tejado piramidal */}
    <rect x={-272} y={-510} width={544} height={44} fill="#f4f1ea" stroke={TINTA} strokeWidth={5} />
    {[-220, -150, -80, 0, 80, 150, 220].map((x) => <rect key={x} x={x - 10} y={-500} width={20} height={26} fill={VERDE} />)}
    <path d="M-280,-510 L280,-510 L120,-650 L-120,-650 Z" fill="#ece7dc" stroke={TINTA} strokeWidth={5} />
    {/* linterna */}
    <rect x={-44} y={-730} width={88} height={84} fill="#f4f1ea" stroke={TINTA} strokeWidth={5} />
    {[-26, 0, 26].map((x) => <rect key={x} x={x - 7} y={-716} width={14} height={56} rx={6} fill="#5b6f86" />)}
    <path d="M-52,-730 L52,-730 L0,-800 Z" fill="#ece7dc" stroke={TINTA} strokeWidth={5} />
    <circle cx={0} cy={-810} r={12} fill="#d9a520" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Silueta del baptisterio (para la comprobación: «encaja»). */
const Silueta: React.FC<{ color: string; ancho: number }> = ({ color, ancho }) => (
  <g fill="none" stroke={color} strokeWidth={ancho} strokeDasharray="22 14" strokeLinejoin="round">
    <path d="M-260,0 L-260,-460 L-150,-470 L150,-470 L260,-460 L260,0 Z" />
    <path d="M-150,0 L-150,-470 M150,0 L150,-470 M-56,0 L-56,-200 L56,-200 L56,0" />
    <path d="M-280,-510 L280,-510 L120,-650 L-120,-650 Z M-44,-650 L-44,-730 L44,-730 L44,-650 M-52,-730 L0,-800 L52,-730" />
  </g>
);

// Dibujo de la tabla (coordenadas 0..TS). Punto de fuga de la pintura:
const PF: [number, number] = [150, 170];
const haciaPF = (x0: number, y0: number, xHasta: number): [number, number] => [xHasta, y0 + ((PF[1] - y0) * (xHasta - x0)) / (PF[0] - x0)];

/** Rectas que se alejan (las de la pintura), en el orden en que aparecen. */
const RECTAS: [number, number, number][] = [
  // [x0, y0, aparece]
  [0, 60, 12.3], [300, 60, 12.9], [0, 250, 13.5], [300, 250, 14.1],
  [40, 300, 14.8], [110, 300, 15.2], [190, 300, 15.6], [260, 300, 16.0],
];

const Tabla: React.FC<{ guias: boolean }> = ({ guias }) => {
  const t = useT();
  const [a1, b1] = [haciaPF(0, 60, 70), haciaPF(0, 250, 70)];
  const [a2, b2] = [haciaPF(300, 60, 230), haciaPF(300, 250, 230)];
  const pulso = 1 + 0.25 * Math.sin(t * 8);
  const agujero = usePop(19.0, 9);
  return (
    <g>
      <rect x={-12} y={-12} width={TS + 24} height={TS + 24} rx={6} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
      <rect x={0} y={0} width={TS} height={TS} fill="#cfe6f7" />
      <rect x={0} y={PF[1]} width={TS} height={TS - PF[1]} fill="#e3d2b0" />
      {/* casas a los lados, en perspectiva */}
      <path d={`M0,60 L${a1[0]},${a1[1]} L${b1[0]},${b1[1]} L0,250 Z`} fill="#e9c58f" stroke={TINTA} strokeWidth={2.5} />
      <path d={`M300,60 L${a2[0]},${a2[1]} L${b2[0]},${b2[1]} L300,250 Z`} fill="#e6b98a" stroke={TINTA} strokeWidth={2.5} />
      {/* baptisterio pequeño */}
      <g transform="translate(150,200) scale(0.2)">
        <path d="M-260,0 L-260,-460 L-150,-470 L-150,0 Z M260,0 L260,-460 L150,-470 L150,0 Z" fill="#dcd6c8" stroke={TINTA} strokeWidth={10} />
        <rect x={-150} y={-470} width={300} height={470} fill="#f4f1ea" stroke={TINTA} strokeWidth={10} />
        {[-150, -60, 60, 150].map((x) => <rect key={x} x={x - 10} y={-470} width={20} height={470} fill={VERDE} />)}
        <rect x={-56} y={-200} width={112} height={200} fill="#d9a520" />
        <path d="M-280,-510 L280,-510 L120,-650 L-120,-650 Z" fill="#ece7dc" stroke={TINTA} strokeWidth={10} />
        <rect x={-44} y={-730} width={88} height={84} fill="#f4f1ea" stroke={TINTA} strokeWidth={10} />
      </g>
      {/* suelo de la plaza */}
      {[40, 110, 190, 260].map((x0) => {
        const p = haciaPF(x0, 300, x0 + ((PF[0] - x0) * 100) / 130);
        return <line key={x0} x1={x0} y1={300} x2={p[0]} y2={p[1]} stroke="#b99b6a" strokeWidth={2.5} />;
      })}
      {/* rectas guía hasta el punto (frase 3) */}
      {guias && RECTAS.map(([x0, y0, d], i) => {
        const a = interpolate(t, [d, d + 0.25], [0, 1], clamp);
        if (a <= 0) return null;
        return <line key={i} x1={x0} y1={y0} x2={PF[0]} y2={PF[1]} stroke="#e8384f" strokeWidth={3} opacity={a} strokeDasharray="8 5" />;
      })}
      {guias && t > 16.6 && t < 19.0 && <circle cx={PF[0]} cy={PF[1]} r={9 * pulso} fill="#ffd43b" stroke={TINTA} strokeWidth={3} />}
      {/* el agujero (frase 4) */}
      {t > 19.0 && (
        <g>
          <circle cx={PF[0]} cy={PF[1]} r={9 * agujero} fill="#1d1a22" stroke="#5a3a22" strokeWidth={3} />
          <circle cx={PF[0]} cy={PF[1]} r={22 + 10 * Math.sin(t * 6)} fill="none" stroke="#ffd43b" strokeWidth={4} opacity={t < 22.4 ? 1 : 0} />
        </g>
      )}
    </g>
  );
};

const Caballete: React.FC = () => {
  const t = useT();
  const conTabla = t < 22.6;
  return (
    <g>
      <path d={`M${EX - 120},${G + 30} L${EX - 30},${EY - 200} M${EX + 120},${G + 30} L${EX + 30},${EY - 200} M${EX},${EY + 100} L${EX + 40},${G + 40}`} stroke="#7a4a2a" strokeWidth={16} strokeLinecap="round" />
      <rect x={EX - 175} y={EY + TS / 2 + 10} width={350} height={20} rx={6} fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
      {conTabla && <g transform={`translate(${EX - TS / 2},${EY - TS / 2})`}><Tabla guias /></g>}
      {/* paleta y pinceles en el suelo */}
      <g transform={`translate(${EX + 210},${G + 50})`}>
        <ellipse cx={0} cy={0} rx={70} ry={26} fill="#c98b4f" stroke={TINTA} strokeWidth={4} />
        {["#e8384f", "#4dabf7", "#ffd43b", "#2f6b4f"].map((c, i) => <circle key={c} cx={-40 + i * 24} cy={-4} r={9} fill={c} stroke={TINTA} strokeWidth={2} />)}
      </g>
    </g>
  );
};

/** La niña mira por el agujero (tabla del revés pegada a la cara) y sostiene el espejo. */
const NinaEspejo: React.FC = () => {
  const t = useT();
  if (t < 22.6) return null;
  const xN = tramos(t, [[22.6, 560], [24.0, 880]]);
  const andando = t < 24.0;
  const baja = interpolate(t, [28.6, 29.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const e = 1;
  const yN = G + 70;
  // espejo en la mano (brazo «señalar» = horizontal); al bajarlo, cae junto al cuerpo
  const mx = xN + tramos(baja, [[0, 112], [1, 40]]) * e;
  const my = yN + tramos(baja, [[0, -172], [1, -70]]) * e;
  return (
    <g>
      <Personaje x={xN} y={yN} tipo="nina" mira={1} andando={andando} brazo={t > 24.2 && baja < 0.5 ? "señalar" : "abajo"}
        boca={t > 29.6 && t < 33.4 ? "o" : t > 33.4 ? "sonrisa" : "cerrada"} escala={e} />
      {t > 24.2 && (
        <g>
          {/* tabla del revés delante del ojo */}
          <g transform={`translate(${xN + 52},${yN - 224})`}>
            <rect x={-8} y={-52} width={18} height={104} rx={4} fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
          </g>
          {/* espejo */}
          <g transform={`translate(${mx},${my}) rotate(${baja * 70})`}>
            <rect x={-4} y={-6} width={12} height={40} rx={5} fill="#7a4a2a" stroke={TINTA} strokeWidth={3} transform="translate(0,30)" />
            <ellipse cx={14} cy={-20} rx={24} ry={48} fill="#dbe4ee" stroke={TINTA} strokeWidth={5} />
            <path d="M4,-50 L10,-10" stroke="white" strokeWidth={5} strokeLinecap="round" />
          </g>
          {/* rayo de la mirada: ojo → agujero → espejo */}
          {baja < 0.3 && <line x1={xN + 64} y1={yN - 224} x2={mx + 2} y2={my - 22} stroke="#ffd43b" strokeWidth={5} strokeDasharray="10 8" opacity={interpolate(t, [24.6, 25.0], [0, 1], clamp)} />}
        </g>
      )}
    </g>
  );
};

/** Esquema de perfil: ojo · tabla con agujero · espejo (frase 5). */
const Esquema: React.FC = () => {
  const t = useT();
  const p = usePop(24.4);
  if (t < 24.4 || t > 28.4) return null;
  const rayo = interpolate(t, [25.2, 26.4], [0, 1], clamp);
  return (
    <g transform={`translate(780,${G - 650}) scale(${p})`}>
      <rect x={-352} y={-142} width={720} height={290} rx={30} fill={TINTA} opacity={0.35} />
      <rect x={-360} y={-150} width={720} height={290} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      {/* ojo */}
      <path d="M-300,0 Q-260,-38 -220,0 Q-260,38 -300,0 Z" fill="white" stroke={TINTA} strokeWidth={5} />
      <circle cx={-252} cy={0} r={13} fill={TINTA} />
      {/* tabla vista de canto, con la pintura mirando al espejo */}
      <rect x={-140} y={-100} width={20} height={200} fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
      <rect x={-120} y={-100} width={8} height={200} fill="#4dabf7" />
      <rect x={-142} y={-8} width={34} height={16} fill="white" />
      {/* espejo */}
      <rect x={240} y={-110} width={18} height={220} fill="#dbe4ee" stroke={TINTA} strokeWidth={4} />
      <rect x={258} y={-110} width={14} height={220} fill="#7a4a2a" stroke={TINTA} strokeWidth={3} />
      {/* rayos */}
      <line x1={-220} y1={0} x2={-220 + 460 * rayo} y2={0} stroke="#e8384f" strokeWidth={6} />
      {rayo > 0.6 && (
        <g opacity={(rayo - 0.6) * 2.5}>
          <path d="M238,0 L-110,-80 M238,0 L-110,80" stroke="#4dabf7" strokeWidth={4} strokeDasharray="10 7" fill="none" />
        </g>
      )}
      <text x={-260} y={95} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill={TINTA}>ojo</text>
      <text x={-120} y={132} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill={TINTA}>tabla</text>
      <text x={250} y={132} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill={TINTA}>espejo</text>
      <text x={60} y={-100} textAnchor="middle" fontFamily="Sans800" fontSize={28} fill="#e8384f">por el agujero</text>
    </g>
  );
};

/** Libro de Alberti (frase 7). */
const Libro: React.FC = () => {
  const t = useT();
  const p = usePop(34.0);
  if (t < 34.0 || t > 37.6) return null;
  const hoja = Math.sin(t * 3) * 4;
  return (
    <g transform={`translate(1180,${G - 520}) scale(${p}) rotate(${-4 + hoja * 0.3})`}>
      <path d="M-260,-150 Q-130,-180 0,-140 L0,150 Q-130,110 -260,140 Z" fill="#fff8e7" stroke={TINTA} strokeWidth={6} />
      <path d="M260,-150 Q130,-180 0,-140 L0,150 Q130,110 260,140 Z" fill="#fff8e7" stroke={TINTA} strokeWidth={6} />
      {/* página izquierda: título */}
      <text x={-130} y={-70} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="#7a2a2a">DE PICTURA</text>
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-220} y1={-20 + i * 30} x2={-40} y2={-20 + i * 30} stroke="#c2b59b" strokeWidth={5} />)}
      {/* página derecha: retícula en perspectiva */}
      {[40, 90, 150, 210].map((x) => <line key={x} x1={x} y1={110} x2={130} y2={-60} stroke="#1c7ed6" strokeWidth={4} />)}
      {[110, 60, 20].map((y, i) => {
        const k = (y + 60) / 170;
        return <line key={y} x1={130 - 90 * k} y1={y} x2={130 + 80 * k} y2={y} stroke="#1c7ed6" strokeWidth={3} />;
      })}
      <line x1={20} y1={-60} x2={240} y2={-60} stroke="#e8384f" strokeWidth={4} />
      <circle cx={130} cy={-60} r={9} fill="#ffd43b" stroke={TINTA} strokeWidth={3} />
    </g>
  );
};

/** Frase 8: las rectas del mundo real se van al punto de fuga. */
const Fuga: React.FC = () => {
  const t = useT();
  if (t < 37.8) return null;
  const origenes: [number, number, number][] = [
    [-260, G + 700, 38.0], [400, G + 700, 38.3], [2720, G + 700, 38.6], [3380, G + 700, 38.9],
    [-260, G - 470, 39.2], [3380, G - 470, 39.5],
  ];
  const lh = interpolate(t, [37.8, 38.3], [0, 1], clamp);
  const pulso = 1 + 0.2 * Math.sin(t * 7);
  return (
    <g>
      <line x1={-400} y1={PFY} x2={-400 + 3800 * lh} y2={PFY} stroke="#ffd43b" strokeWidth={7} strokeDasharray="24 14" />
      {origenes.map(([x0, y0, d], i) => {
        const a = interpolate(t, [d, d + 0.4], [0, 1], clamp);
        return <line key={i} x1={x0} y1={y0} x2={x0 + (PFX - x0) * a} y2={y0 + (PFY - y0) * a} stroke="#e8384f" strokeWidth={7} opacity={0.9} />;
      })}
      {t > 39.8 && <circle cx={PFX} cy={PFY} r={22 * pulso} fill="#ffd43b" stroke={TINTA} strokeWidth={6} />}
    </g>
  );
};

/** Comprobación (frase 6): la silueta pintada cae sobre el baptisterio real. */
const Encaje: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [29.2, 29.6, 33.2, 33.6], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const k = interpolate(t, [29.2, 30.6], [1.25, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  return (
    <g opacity={a} transform={`translate(${BX},${G}) scale(${k})`}>
      <Silueta color="#ffd43b" ancho={10} />
    </g>
  );
};

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: 1 | -1 }> = ({ x, y, texto, desde, hasta, cola = 1 }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 32 + 80;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2} y={-58} width={w} height={106} rx={42} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d={`M${-20 * cola},44 L${-50 * cola},94 L${20 * cola},46`} fill="white" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-22 * cola - 10} y={32} width={50} height={18} fill="white" />
      <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={52} fill={TINTA}>{texto}</text>
    </g>
  );
};

const Paloma: React.FC<{ x: number; y: number; m?: 1 | -1 }> = ({ x, y, m = 1 }) => {
  const t = useT();
  const pica = Math.sin(t * 4 + x) > 0.6 ? 10 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${m},1)`}>
      <ellipse cx={0} cy={-22} rx={30} ry={20} fill="#9aa5b1" stroke={TINTA} strokeWidth={4} />
      <circle cx={24} cy={-44 + pica} r={13} fill="#9aa5b1" stroke={TINTA} strokeWidth={4} />
      <path d={`M35,${-46 + pica} l10,4 l-10,3 z`} fill="#e8a33d" stroke={TINTA} strokeWidth={2} />
      <circle cx={27} cy={-47 + pica} r={2.5} fill={TINTA} />
      <path d="M-6,-2 v8 M6,-2 v8" stroke="#e8735a" strokeWidth={4} />
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const resalta = interpolate(t, [37.8, 38.4], [0, 1], clamp);
  return (
    <g>
      {/* cielo: nubes y colinas de la Toscana */}
      {[[100, 340, 1], [900, 220, 0.8], [1900, 300, 1.1], [2700, 200, 0.9]].map(([x, y, e], i) => <Nube key={i} x={x} y={y} e={e} />)}
      <path d={`M-400,${G - 380} Q200,${G - 560} 700,${G - 420} Q1200,${G - 300} 1700,${G - 470} Q2300,${G - 600} 3400,${G - 400} L3400,${G} L-400,${G} Z`} fill="#9cc49a" />
      {[[-150, G - 430], [380, G - 470], [2350, G - 520], [2900, G - 460]].map(([x, y], i) => <Cipres key={i} x={x} y={y} e={0.7} />)}
      {/* casas de Florencia */}
      {[[-380, 260, 430, "#e9c58f"], [-110, 230, 360, "#f0d6a8"], [2120, 240, 400, "#e6b98a"], [2380, 260, 340, "#f0d6a8"], [2660, 240, 420, "#e9c58f"]].map(([x, w, h, c], i) => (
        <Casa key={i} x={x as number} w={w as number} h={h as number} c={c as string} />
      ))}
      {/* puerta de la catedral (donde se colocó Brunelleschi) */}
      <g transform={`translate(${150},${G})`}>
        <rect x={-40} y={-560} width={280} height={560} fill="#f4f1ea" stroke={TINTA} strokeWidth={5} />
        {[-40, 240].map((x) => <rect key={x} x={x - 8} y={-560} width={16} height={560} fill={VERDE} />)}
        <rect x={-40} y={-570} width={280} height={20} fill="#e8a0a0" stroke={TINTA} strokeWidth={4} />
        <path d="M30,0 v-300 a70,70 0 0 1 140,0 v300 z" fill="#6b4a33" stroke={TINTA} strokeWidth={5} />
        <circle cx={100} cy={-420} r={50} fill="#5b6f86" stroke={TINTA} strokeWidth={5} />
        {[0, 45, 90, 135].map((a) => <line key={a} x1={100} y1={-420} x2={100 + 50 * Math.cos((a * Math.PI) / 180)} y2={-420 + 50 * Math.sin((a * Math.PI) / 180)} stroke="#a9c7e8" strokeWidth={3} />)}
      </g>
      {/* plaza */}
      <rect x={-400} y={G} width={3800} height={1200} fill="#d9c39c" />
      {/* juntas del enlosado que se van al fondo (en la frase 8 se ven en rojo) */}
      {Array.from({ length: 15 }, (_, i) => {
        const x0 = -1400 + i * 420;
        const y1 = G + 30;
        const x1 = PFX + ((x0 - PFX) * (y1 - PFY)) / (G + 900 - PFY);
        return <line key={i} x1={x0} y1={G + 900} x2={x1} y2={y1} stroke={resalta > 0 ? "#e8384f" : "#c2a878"} strokeWidth={resalta > 0 ? 6 : 5} opacity={0.6 + 0.4 * resalta} />;
      })}
      {[G + 60, G + 150, G + 280, G + 470, G + 760].map((y) => <line key={y} x1={-400} y1={y} x2={3400} y2={y} stroke="#c2a878" strokeWidth={5} />)}
      <Baptisterio />
      <Caballete />
      {/* Brunelleschi pintando */}
      <Personaje x={t < 22.6 ? 470 : tramos(t, [[22.6, 470], [23.6, 330]])} y={G + 40} tipo="maestro" mira={1}
        andando={t > 22.6 && t < 23.6} brazo={t > 5.4 && t < 11.4 ? (Math.floor(t * 2) % 2 ? "señalar" : "baston") : t > 11.4 && t < 22.4 ? "señalar" : t > 33.6 ? "arriba" : "abajo"}
        boca={t > 5.4 && t < 11.4 ? "sonrisa" : t > 25.4 && t < 28 ? "hablando" : t > 33.6 ? "sonrisa" : "cerrada"} escala={1.2} />
      <NinaEspejo />
      <Encaje />
      {/* palomas en primer plano */}
      <Paloma x={240} y={G + 420} /><Paloma x={1120} y={G + 380} m={-1} /><Paloma x={1880} y={G + 440} /><Paloma x={2400} y={G + 400} m={-1} />
      {/* primer plano: pozo de piedra y macetas */}
      <g transform={`translate(${-120},${G + 560})`}>
        <rect x={-130} y={-140} width={260} height={140} rx={14} fill="#bfb3a0" stroke={TINTA} strokeWidth={5} />
        <rect x={-150} y={-160} width={300} height={30} rx={10} fill="#d8cdb9" stroke={TINTA} strokeWidth={5} />
      </g>
      {[620, 2050, 2860].map((x, i) => (
        <g key={i} transform={`translate(${x},${G + 620})`}>
          <path d="M-70,-110 L70,-110 L50,0 L-50,0 Z" fill="#c0603a" stroke={TINTA} strokeWidth={5} />
          <circle cx={-30} cy={-140} r={38} fill="#4c9a52" stroke={TINTA} strokeWidth={4} />
          <circle cx={26} cy={-150} r={44} fill="#3f8a47" stroke={TINTA} strokeWidth={4} />
          {[-40, 0, 36].map((fx, j) => <circle key={j} cx={fx} cy={-160 + (j % 2) * 18} r={10} fill={["#ff6b6b", "#ffd43b", "#f783ac"][j]} stroke={TINTA} strokeWidth={2} />)}
        </g>
      ))}
      <Fuga />
      <Esquema />
      <Libro />
      <Titulo />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    {/* frase 2 */}
    <Etiqueta x={900} y={G + 190} texto="FLORENCIA" sub="hace unos 600 años" desde={5.4} hasta={11.2} tam={62} />
    <Etiqueta x={520} y={G - 470} texto="Brunelleschi" sub="arquitecto" desde={6.8} hasta={11.2} color="#ff8fab" hacia={[470, G - 300]} tam={46} />
    <Etiqueta x={1380} y={G - 640} texto="BAPTISTERIO" desde={8.4} hasta={11.2} color="#8ce99a" hacia={[BX - 120, G - 520]} tam={46} />
    {/* frase 3 (zoom a la tabla) */}
    <Etiqueta x={EX} y={EY + 240} texto="NO A OJO" sub="las líneas se juntan" desde={12.0} hasta={16.4} color="#ff8787" tam={44} />
    <Etiqueta x={EX} y={EY + 240} texto="¡UN SOLO PUNTO!" desde={16.6} hasta={18.6} color="#ffd43b" hacia={[EX - TS / 2 + PF[0], EY - TS / 2 + PF[1]]} tam={44} />
    {/* frase 4 */}
    <Etiqueta x={EX} y={EY + 240} texto="AGUJERO" sub="justo en ese punto" desde={19.4} hasta={22.2} color="#ffd43b" hacia={[EX - TS / 2 + PF[0], EY - TS / 2 + PF[1]]} tam={52} />
    {/* frase 6 */}
    <Etiqueta x={BX} y={G + 200} texto="¡ENCAJA!" desde={30.2} hasta={33.4} color="#8ce99a" tam={76} />
    <Bocadillo x={980} y={G - 430} texto="¡Es igual!" desde={30.8} hasta={33.4} cola={1} />
    {/* frase 7 */}
    <Etiqueta x={1180} y={G + 200} texto="ALBERTI · 1435" sub="las reglas para todos" desde={34.4} hasta={37.6} color="#a5d8ff" tam={60} />
    {/* frase 8 */}
    <Etiqueta x={PFX - 120} y={G - 560} texto="PUNTO DE FUGA" desde={39.8} color="#ffd43b" hacia={[PFX, PFY]} tam={64} />
    <Etiqueta x={760} y={PFY - 110} texto="línea de horizonte" desde={38.4} color="white" hacia={[920, PFY]} tam={42} />
    <Etiqueta x={1180} y={G + 230} texto="PERSPECTIVA CÓNICA" sub="la de tus láminas" desde={40.6} color="#ff8fab" tam={62} />
  </g>
);

export const brunelleschi_perspectiva: DefVideo = {
  id: "brunelleschi_perspectiva",
  D: [0, 5.0, 11.5, 18.5, 22.5, 28.0, 33.5, 37.5, 43.0],
  destacar: ["perspectiva", "espejo", "agujero", "Florencia", "Brunelleschi", "baptisterio", "punto", "encajaba", "Alberti", "fuga", "cónica"],
  fondo: () => "linear-gradient(#7fb8e6, #fbe8c8 70%)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.2, "pop"], [5.0, "whoosh"], [5.4, "pop"], [6.8, "pop"], [8.4, "pop"],
    [11.5, "whoosh"], [12.0, "pop"], [12.3, "tic"], [12.9, "tic"], [13.5, "tic"], [14.1, "tic"], [14.8, "tic"], [15.2, "tic"], [15.6, "tic"], [16.0, "tic"], [16.6, "ding"],
    [18.5, "whoosh", 0.5], [19.0, "golpe"], [19.4, "pop"],
    [22.5, "whoosh"], [24.4, "pop"], [25.2, "whoosh", 0.4],
    [28.0, "whoosh"], [28.8, "whoosh", 0.4], [29.2, "pop"], [30.2, "ding"], [30.8, "pop"],
    [33.5, "whoosh"], [34.0, "pop"], [34.4, "pop"],
    [37.5, "whoosh"], [38.0, "tic"], [38.3, "tic"], [38.4, "pop", 0.6], [38.6, "tic"], [38.9, "tic"], [39.2, "tic"], [39.5, "tic"], [39.8, "ding"], [40.6, "pop"],
  ],
  pasos: [[22.6, 24.0], [22.6, 23.6]],
};
