import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA: no perder puntos por limpieza en la lámina de DT en 3 pasos (construcciones finas con lápiz duro → no borrar
// las construcciones → remarcar solo la solución con lápiz blando y un papel bajo la mano) + web + comenta.
// Frases (diseño): 0 gancho · 4.0 error típico · 9.4 PASO 1 · 14.4 se borra sin surco · 17.8 PASO 2 · 22.8 PASO 3
// 29.0 web · 35.2 guárdalo + comenta · 41.8 cierre
const G = 1400;
const ER = 300; // mesa del error típico
const Z1 = 1050; // trazo fino
const Z2 = 1800; // no borrar las construcciones
const Z3 = 2600; // remarcar la solución
const LX = 3400; // portátil
const FIN = 1800; // centro del plano final
const TINTA = "#2b2233";
const FINO = "#868e96";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

const camara = (t: number) => {
  const x = tramos(t, [[0, 1500], [4.0, 1500], [4.8, ER + 120], [9.2, ER + 120], [10.0, Z1], [17.6, Z1], [18.4, Z2], [22.6, Z2], [23.4, Z3], [28.8, Z3], [29.6, LX - 120], [34.8, LX - 120], [35.6, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.0, 0.58], [4.8, 1.0], [9.2, 1.02], [10.0, 0.92], [17.6, 0.94], [18.4, 0.92], [22.6, 0.94], [23.4, 0.92], [28.8, 0.96], [29.6, 0.98], [34.8, 1.02], [35.6, 0.56], [41.8, 0.58]]);
  return { x, s, y: G - (1390 - 960) / s };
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
  const sal = interpolate(t, [3.7, 4.2], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1500,${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-170} width={1520} height={350} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-170} width={1520} height={350} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-24} textAnchor="middle" fontFamily="Rotulo" fontSize={118} fill={TINTA}>¿LÁMINA SUCIA?</text>
      <rect x={-690} y={36} width={1380} height={110} rx={26} fill={TINTA} />
      <text x={0} y={114} textAnchor="middle" fontFamily="Rotulo" fontSize={60} fill="#ffd43b">no pierdas puntos · 3 pasos</text>
    </g>
  );
};

/** Arco de circunferencia (ángulos en grados, sentido de las agujas en pantalla). */
const arco = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + r * Math.cos((a * Math.PI) / 180)},${cy + r * Math.sin((a * Math.PI) / 180)}`;
  return `M${p(a0)} A${r},${r} 0 0 1 ${p(a1)}`;
};
// Mediatriz del segmento AB: A(-150,60), B(150,60), arcos de radio 200 que se cortan en (0,-72) y (0,192).
const ARCOS = [arco(-150, 60, 200, -56, -26), arco(-150, 60, 200, 26, 56), arco(150, 60, 200, -154, -124), arco(150, 60, 200, 124, 154)];

/**
 * Lámina con la construcción de una mediatriz. `dib` = 0..1 cuánto está trazado; `cons`/`sol` = grosor de las
 * construcciones y de la solución; `colSol` = color de la solución; `sucia` = 0..1 manchas del error típico.
 */
const Lamina: React.FC<{
  x: number; y: number; r?: number; dib?: number; cons?: number; colCons?: string; sol?: number; colSol?: string;
  sucia?: number; brillo?: number; children?: React.ReactNode;
}> = ({ x, y, r = 0, dib = 1, cons = 3, colCons = FINO, sol = 3, colSol = FINO, sucia = 0, brillo = 0, children }) => {
  const d = (k: number) => ({ pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - interpolate(dib, [k * 0.2, k * 0.2 + 0.35], [0, 1], clamp) });
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {/* tablero */}
      <rect x={-270} y={-330} width={540} height={650} rx={16} fill={TINTA} opacity={0.25} transform="translate(12,14)" />
      <rect x={-270} y={-330} width={540} height={650} rx={16} fill="#c08a5a" stroke={TINTA} strokeWidth={6} />
      <rect x={-235} y={-300} width={470} height={590} fill="#fffdf8" stroke={TINTA} strokeWidth={4} />
      <rect x={-215} y={-280} width={430} height={550} fill="none" stroke="#ced4da" strokeWidth={3} />
      <text x={-195} y={-238} fontFamily="Sans800" fontSize={28} fill={TINTA}>MEDIATRIZ DE AB</text>
      {[[-232, -298], [232, -298], [-232, 288], [232, 288]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={9} fill="#e03131" stroke={TINTA} strokeWidth={3} />)}
      {/* manchas y surcos del error típico */}
      {sucia > 0 && (
        <g opacity={sucia}>
          <ellipse cx={-60} cy={40} rx={150} ry={70} fill="#adb5bd" opacity={0.55} />
          <ellipse cx={90} cy={160} rx={110} ry={60} fill="#adb5bd" opacity={0.5} />
          <ellipse cx={20} cy={-120} rx={120} ry={50} fill="#ced4da" opacity={0.6} />
          {[[-170, -180, 120, 210], [-120, -40, 160, -150], [-180, 230, 170, 120]].map(([a, b, c, e], i) => (
            <line key={i} x1={a} y1={b} x2={c} y2={e} stroke="#ced4da" strokeWidth={5} strokeDasharray="14 8" />
          ))}
          {[[-140, 250], [-110, 262], [130, 240], [160, 255], [40, 270]].map(([cx, cy], i) => <ellipse key={`m${i}`} cx={cx} cy={cy} rx={9} ry={5} fill="#f8a5c2" stroke={TINTA} strokeWidth={2} />)}
        </g>
      )}
      {/* construcciones */}
      {ARCOS.map((a, i) => <path key={i} d={a} fill="none" stroke={colCons} strokeWidth={cons} strokeLinecap="round" {...d(1)} />)}
      {brillo > 0 && [[0, -72], [0, 192]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={40 + 10 * Math.sin(brillo * 8 + i)} fill="none" stroke="#fab005" strokeWidth={8} opacity={0.9} />
      ))}
      {/* solución: segmento AB y mediatriz */}
      <line x1={-150} y1={60} x2={150} y2={60} stroke={colSol} strokeWidth={sol} strokeLinecap="round" {...d(0)} />
      <line x1={0} y1={-200} x2={0} y2={250} stroke={colSol} strokeWidth={sol} strokeLinecap="round" {...d(2)} />
      <circle cx={-150} cy={60} r={6} fill={TINTA} /><circle cx={150} cy={60} r={6} fill={TINTA} />
      <text x={-185} y={100} fontFamily="Sans800" fontSize={30} fill={TINTA}>A</text>
      <text x={160} y={100} fontFamily="Sans800" fontSize={30} fill={TINTA}>B</text>
      {children}
    </g>
  );
};

/** Lápiz con la dureza escrita. Origen en la punta. */
const Lapiz: React.FC<{ x: number; y: number; r?: number; mina: string; color: string }> = ({ x, y, r = 35, mina, color }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={-16} y={-210} width={32} height={180} fill={color} stroke={TINTA} strokeWidth={4} />
    <rect x={-16} y={-236} width={32} height={28} rx={6} fill="#ffa8a8" stroke={TINTA} strokeWidth={4} />
    <path d="M-16,-30 L0,12 L16,-30 Z" fill="#f4d6a8" stroke={TINTA} strokeWidth={4} />
    <path d="M-5,0 L0,12 L5,0 Z" fill={TINTA} />
    <text x={0} y={-110} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill={TINTA} transform="rotate(-90 0 -110)">{mina}</text>
  </g>
);

/** Goma de borrar. */
const Goma: React.FC<{ x: number; y: number; r?: number; e?: number }> = ({ x, y, r = -15, e = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${e})`}>
    <rect x={-70} y={-34} width={140} height={68} rx={12} fill="#ffa8a8" stroke={TINTA} strokeWidth={5} />
    <rect x={-8} y={-34} width={78} height={68} rx={0} fill="#4dabf7" stroke={TINTA} strokeWidth={5} />
    <text x={31} y={10} textAnchor="middle" fontFamily="Rotulo" fontSize={26} fill="white">GOMA</text>
  </g>
);

/** Error típico: líneas negras apretadas, borrar mil veces → manchas y surcos. */
const ErrorTipico: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [4.0, 4.4, 9.2, 9.7], [0, 1, 1, 0], clamp);
  const dib = interpolate(t, [4.6, 6.0], [0, 1], clamp);
  const sucia = interpolate(t, [6.2, 8.0], [0, 1], clamp);
  const borrando = t > 6.2 && t < 8.0;
  const x = pop(t, 7.6, 8);
  const menos = pop(t, 8.4, 8);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      <Lamina x={ER - 20} y={G - 530} r={-2} dib={dib} cons={8} colCons="#343a40" sol={9} colSol="#212529" sucia={sucia}>
        {t > 4.6 && t < 6.1 && <Lapiz x={-150 + dib * 300} y={60 - Math.sin(dib * 9) * 120} r={30} mina="HB" color="#343a40" />}
        {borrando && <Goma x={Math.sin(t * 16) * 110} y={40 + Math.cos(t * 7) * 60} r={-15 + Math.sin(t * 16) * 12} />}
        {/* aprieta tanto que la mina se parte */}
        {t > 5.2 && t < 6.2 && <text x={140} y={-120} fontFamily="Rotulo" fontSize={70} fill="#e03131">¡CRAC!</text>}
      </Lamina>
      {x > 0 && (
        <g transform={`translate(${ER + 100},${G - 980}) scale(${x}) rotate(-6)`}>
          <rect x={-300} y={-60} width={600} height={120} rx={22} fill="white" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={52} fill={TINTA}>apretar y borrar</text>
          <path d="M-330,-90 L330,90 M-330,90 L330,-90" stroke="#e03131" strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
      {menos > 0 && (
        <g transform={`translate(${ER + 380},${G - 640}) scale(${menos}) rotate(8)`}>
          <circle r={95} fill="#e03131" stroke={TINTA} strokeWidth={7} />
          <text y={-4} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="white">MENOS</text>
          <text y={42} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill="white">PUNTOS</text>
        </g>
      )}
    </g>
  );
};

/** Paso 1: trazo fino con lápiz duro; una línea equivocada se borra sin dejar surco. */
const TrazoFino: React.FC = () => {
  const t = useT();
  const dib = interpolate(t, [10.2, 13.4], [0, 1], clamp);
  const malo = interpolate(t, [11.0, 11.8], [0, 1], clamp) * interpolate(t, [14.8, 16.0], [1, 0], clamp);
  const goma = t > 14.6 && t < 16.2;
  const ok = pop(t, 16.2, 8);
  return (
    <Lamina x={Z1 + 40} y={G - 530} r={-2} dib={dib}>
      {/* línea equivocada, también fina */}
      <line x1={-180} y1={-160} x2={180} y2={220} stroke={FINO} strokeWidth={3} opacity={malo} pathLength={1} strokeDasharray="1 1"
        strokeDashoffset={1 - interpolate(t, [11.0, 11.8], [0, 1], clamp)} />
      {t > 10.2 && t < 13.6 && <Lapiz x={Math.sin(t * 4) * 140} y={60 + Math.cos(t * 3) * 140} r={30} mina="2H" color="#a5d8ff" />}
      {goma && <Goma x={-100 + interpolate(t, [14.8, 16.0], [0, 220], clamp)} y={-60 + interpolate(t, [14.8, 16.0], [0, 230], clamp) + Math.sin(t * 20) * 20} />}
      {ok > 0 && (
        <g transform={`translate(150,-150) scale(${ok})`}>
          <circle r={50} fill="#8ce99a" stroke={TINTA} strokeWidth={6} />
          <path d="M-22,0 l15,18 l30,-36" fill="none" stroke={TINTA} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
    </Lamina>
  );
};

/** Paso 2: las construcciones se quedan (brillan) y la goma, prohibida. */
const NoBorres: React.FC = () => {
  const t = useT();
  const brillo = t > 18.6 && t < 22.8 ? t - 18.6 : 0;
  const prohibido = pop(t, 19.4, 8);
  const ojo = pop(t, 20.6, 8);
  return (
    <g>
      <Lamina x={Z2 + 40} y={G - 530} r={1.5} brillo={brillo} />
      {prohibido > 0 && (
        <g transform={`translate(${Z2 + 380},${G - 760}) scale(${prohibido})`}>
          <circle r={100} fill="white" stroke="#e03131" strokeWidth={16} />
          <Goma x={0} y={0} r={-20} e={0.9} />
          <line x1={-70} y1={-70} x2={70} y2={70} stroke="#e03131" strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
      {ojo > 0 && (
        <g transform={`translate(${Z2 + 40},${G - 900}) scale(${ojo}) rotate(-4)`}>
          <rect x={-250} y={-55} width={500} height={110} rx={22} fill="#d0bfff" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={54} fill={TINTA}>se ve el proceso</text>
        </g>
      )}
    </g>
  );
};

/** Paso 3: remarcar solo la solución con lápiz blando y un papel bajo la mano. */
const Remarca: React.FC = () => {
  const t = useT();
  const sol = interpolate(t, [24.0, 26.6], [3, 10], clamp);
  const col = t > 24.0 ? "#212529" : FINO;
  const papel = pop(t, 24.4, 10);
  const sello = pop(t, 27.0, 7);
  const lapizX = t < 25.3 ? interpolate(t, [24.0, 25.3], [-150, 150], clamp) : Math.sin(t * 5) * 8;
  const lapizY = t < 25.3 ? 60 : interpolate(t, [25.3, 26.6], [-200, 250], clamp);
  return (
    <Lamina x={Z3 + 40} y={G - 530} r={-1.5} sol={sol} colSol={col}>
      {papel > 0 && t < 28.8 && (
        <g transform={`translate(${lapizX + 70},${lapizY + 130}) scale(${papel}) rotate(-8)`}>
          <rect x={-110} y={-70} width={220} height={140} fill="white" stroke={TINTA} strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fontFamily="Sans800" fontSize={22} fill={TINTA}>papel bajo la mano</text>
        </g>
      )}
      {t > 23.8 && t < 26.8 && <Lapiz x={lapizX} y={lapizY} r={30} mina="HB" color="#ffd43b" />}
      {sello > 0 && (
        <g transform={`translate(70,-150) scale(${sello}) rotate(-10)`}>
          <rect x={-170} y={-50} width={340} height={100} rx={18} fill="rgba(255,255,255,0.85)" stroke="#2f9e44" strokeWidth={9} />
          <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={54} fill="#2f9e44">LIMPIA ✓</text>
        </g>
      )}
    </Lamina>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const p = usePop(35.6, 8);
  const c = usePop(37.0, 8);
  if (t < 35.6) return null;
  const lat = 1 + 0.05 * Math.sin((t - 35.6) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - 37.0) * 6 + 1);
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
            const q = pop(t, 37.8 + i * 0.3);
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

const Mesa: React.FC<{ x: number; w: number }> = ({ x, w }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={-w / 2} y={-210} width={w} height={36} rx={8} fill="#b07d52" stroke={TINTA} strokeWidth={6} />
    <rect x={-w / 2 + 24} y={-174} width={28} height={174} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
    <rect x={w / 2 - 52} y={-174} width={28} height={174} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
  </g>
);

/** Estantería con libros (fondo). */
const Estanteria: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${G - 1080})`}>
    {[0, 150].map((y) => (
      <g key={y}>
        <rect x={-230} y={y + 110} width={460} height={18} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={-215 + i * 48} y={y + 110 - (80 + ((i * 37 + y) % 40))} width={38} height={80 + ((i * 37 + y) % 40)} rx={4}
            fill={["#e8590c", "#5b3cc4", "#2f9e44", "#1c7ed6", "#e03131", "#fab005"][(i + y / 150) % 6]} stroke={TINTA} strokeWidth={4} />
        ))}
      </g>
    ))}
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[3.8, 1350], [4.8, ER - 330], [9.4, ER - 330], [10.2, Z1 - 420], [17.6, Z1 - 420], [18.4, Z2 - 420], [22.6, Z2 - 420], [23.4, Z3 - 420], [28.8, Z3 - 420], [29.6, LX - 500], [34.8, LX - 500], [36.0, FIN + 620]]);
  const anda = (t > 3.8 && t < 4.8) || (t > 9.4 && t < 10.2) || (t > 17.6 && t < 18.4) || (t > 22.6 && t < 23.4) || (t > 28.8 && t < 29.6) || (t > 34.8 && t < 36.0);
  const habla = (t > 0.4 && t < 3.6) || (t > 30.2 && t < 34.6) || (t > 36.2 && t < 41.2);
  const mira = (t > 3.8 && t < 4.8) || (t > 34.8 && t < 36.0) ? -1 : 1;
  return (
    <g>
      {/* habitación de estudio: pared, estanterías, ventanas, lámpara */}
      <rect x={-800} y={-400} width={4800} height={G + 400} fill="#f3e6d3" />
      <rect x={-800} y={G - 420} width={4800} height={420} fill="#e7d3b8" />
      <line x1={-800} y1={G - 420} x2={4000} y2={G - 420} stroke={TINTA} strokeWidth={5} />
      {[ER + 330, Z2 - 300].map((x) => <Estanteria key={x} x={x} />)}
      {[Z1 - 120, Z3 + 60, LX + 60].map((x, i) => (
        <g key={i} transform={`translate(${x},${G - 1150})`}>
          <rect x={-170} y={-180} width={340} height={320} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={7} />
          <circle cx={90} cy={-90} r={40} fill="#ffe066" />
          <path d="M-170,90 Q-40,20 60,80 Q120,50 170,70 L170,140 L-170,140 Z" fill="#8ce99a" />
          <line x1={0} y1={-180} x2={0} y2={140} stroke={TINTA} strokeWidth={7} />
          <line x1={-170} y1={-20} x2={170} y2={-20} stroke={TINTA} strokeWidth={7} />
        </g>
      ))}
      {/* suelo de madera */}
      <rect x={-800} y={G} width={4800} height={1300} fill="#d9b48a" />
      {Array.from({ length: 26 }, (_, i) => <line key={i} x1={-800 + i * 200} y1={G} x2={-800 + i * 200 - 120} y2={G + 1300} stroke="#c49a6c" strokeWidth={5} />)}
      {/* mesas */}
      <Mesa x={ER} w={760} />
      <Mesa x={Z1} w={700} />
      <Mesa x={Z2 + 60} w={700} />
      <Mesa x={Z3} w={760} />
      <Mesa x={LX} w={680} />
      <ErrorTipico />
      <TrazoFino />
      <NoBorres />
      <Remarca />
      <PortatilLamina x={LX} y={G - 216} escala={0.72} desde={29.6} pestana="Ejercicios PAU">
        <text x={30} y={50} fontFamily="Sans800" fontSize={20} fill="#2b2233">Capa 2H · construcciones</text>
        {[[60, 190, 130, -56, -26], [60, 190, 130, 26, 56], [240, 190, 130, -154, -124], [240, 190, 130, 124, 154]].map(([cx, cy, r, a0, a1], i) => (
          <path key={i} d={arco(cx, cy, r, a0, a1)} fill="none" stroke="#adb5bd" strokeWidth={2} />
        ))}
        <line x1={60} y1={190} x2={240} y2={190} stroke="#2b2233" strokeWidth={interpolate(t, [31, 33], [2, 5], clamp)} />
        <line x1={150} y1={80} x2={150} y2={320} stroke="#2b2233" strokeWidth={interpolate(t, [31, 33], [2, 5], clamp)} />
        <text x={30} y={355} fontFamily="Sans800" fontSize={20} fill="#2b2233">Capa HB · solución</text>
      </PortatilLamina>
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda}
        brazo={t > 35.8 ? "arriba" : (t > 10.4 && t < 17.4) || (t > 18.6 && t < 22.4) || (t > 23.6 && t < 28.6) || (t > 30.0 && t < 34.6) ? "señalar" : "abajo"}
        boca={habla ? "hablando" : t > 5.2 && t < 9.2 ? "o" : "sonrisa"} escala={1.05} />
      {/* primer plano: borde del escritorio con material de dibujo */}
      <rect x={-800} y={G + 320} width={4800} height={1000} fill="#8a5a3b" />
      {Array.from({ length: 48 }, (_, i) => <rect key={i} x={-800 + i * 100} y={G + 320} width={50} height={22} fill="#a0714a" />)}
      {[-300, 1450, 3000].map((x, i) => (
        <g key={i} transform={`translate(${x},${G + 400}) rotate(${i % 2 ? 6 : -6})`}>
          {/* escuadra */}
          <path d="M-120,60 L-120,-120 L60,60 Z M-96,36 L-96,-62 L2,36 Z" fill="rgba(165,216,255,0.85)" fillRule="evenodd" stroke={TINTA} strokeWidth={5} />
        </g>
      ))}
      {[650, 2200, 3700].map((x, i) => (
        <g key={`r${i}`} transform={`translate(${x},${G + 380}) rotate(${[-8, 5, -4][i]})`}>
          <rect x={-160} y={-26} width={320} height={52} rx={6} fill="#ffe066" stroke={TINTA} strokeWidth={5} />
          {Array.from({ length: 15 }, (_, k) => <line key={k} x1={-140 + k * 20} y1={-26} x2={-140 + k * 20} y2={k % 5 === 0 ? 4 : -8} stroke={TINTA} strokeWidth={3} />)}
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
    <Paso n={1} x={Z1 - 215} y={G + 440} desde={9.6} texto="trazo fino" />
    <Paso n={2} x={Z2 - 215} y={G + 440} desde={18.0} texto="no las borres" />
    <Paso n={3} x={Z3 - 215} y={G + 440} desde={23.0} texto="remarca al final" />
    <Etiqueta x={Z1} y={G + 200} texto="CONSTRUCCIONES FINAS" sub="lápiz duro · sin apretar" desde={10.6} hasta={14.3} color="#a5d8ff" tam={48} />
    <Etiqueta x={Z1} y={G + 200} texto="SE BORRA SIN SURCO ✓" desde={14.6} hasta={17.6} color="#8ce99a" tam={52} />
    <Etiqueta x={Z2} y={G + 200} texto="NO BORRES LAS CONSTRUCCIONES" sub="muestran cómo llegaste" desde={18.8} hasta={22.6} color="#ffc9c9" tam={44} />
    <Etiqueta x={Z3} y={G + 200} texto="REMARCA SOLO LA SOLUCIÓN" sub="lápiz blando · papel bajo la mano" desde={23.8} hasta={28.8} color="#ffd43b" tam={46} />
    <Etiqueta x={LX} y={G + 200} texto="capas de lápiz 2H · H · HB" sub="mesa de dibujo online · gratis" desde={30.4} hasta={35.0} color="#8ce99a" tam={48} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={39.0} hasta={41.8} color="white" tam={48} />
  </g>
);

export const limpieza_lamina_3_pasos: DefVideo = {
  id: "limpieza_lamina_3_pasos",
  D: [0, 4.0, 9.4, 14.4, 17.8, 22.8, 29.0, 35.2, 41.8],
  destacar: ["sucia", "guarda", "error", "apretar", "uno", "finas", "duro", "surco", "dos", "construcciones", "tres", "remarca", "solución", "blando", "danidemiguel.com", "Guárdalo", "comenta", "próximo"],
  fondo: () => "#f3e6d3",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"],
    [4.0, "whoosh"], [4.6, "tic", 0.5], [5.0, "tic", 0.5], [5.2, "golpe", 0.7], [6.4, "tic", 0.4], [6.8, "tic", 0.4], [7.2, "tic", 0.4], [7.6, "golpe"], [8.4, "pop"],
    [9.4, "whoosh"], [9.6, "ding"], [10.6, "pop"], [10.8, "tic", 0.3], [11.6, "tic", 0.3], [12.4, "tic", 0.3], [13.2, "tic", 0.3],
    [14.6, "pop"], [15.0, "tic", 0.4], [15.5, "tic", 0.4], [16.2, "ding"],
    [17.8, "whoosh"], [18.0, "ding"], [18.8, "pop"], [19.4, "golpe", 0.7], [20.6, "pop"],
    [22.8, "whoosh"], [23.0, "ding"], [23.8, "pop"], [24.0, "tic", 0.4], [24.4, "pop", 0.6], [25.0, "tic", 0.4], [25.8, "tic", 0.4], [27.0, "golpe"],
    [29.0, "whoosh"], [29.6, "pop"], [30.4, "pop"],
    [35.2, "whoosh"], [35.6, "golpe"], [37.0, "pop"], [37.8, "pop", 0.6], [38.1, "pop", 0.6], [38.4, "pop", 0.6], [39.0, "ding"],
  ],
  pasos: [[3.8, 4.8], [9.4, 10.2], [17.6, 18.4], [22.6, 23.4], [28.8, 29.6], [34.8, 36.0]],
};
