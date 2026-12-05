import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA: no quedarte sin tiempo en el examen de DT en 3 pasos (leer todo y empezar por lo que dominas → hora límite
// por ejercicio → si te atascas, salta y vuelve; repaso final) + cierre con llamada a comentar.
// Frases (diseño): 0 gancho · 5.4 error típico · 9.6 PASO 1 · 15.0 PASO 2 · 20.4 PASO 3 · 25.4 repasar y remarcar
// 28.8 web · 34.0 guárdalo + comenta · 40.6 cierre
const G = 1400;
const ER = 300; // pupitre del error típico
const Z1 = 1050; // examen leído entero
const Z2 = 1800; // reloj de pared + hora límite
const Z3 = 2600; // saltar y volver + repaso
const LX = 3400; // portátil
const FIN = 1800; // centro del plano final
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const EJ = [
  { n: "1", t: "polígonos", c: "#74c0fc" },
  { n: "2", t: "tangencias", c: "#8ce99a" },
  { n: "3", t: "diédrico", c: "#ffa8a8" },
  { n: "4", t: "vistas", c: "#ffe066" },
];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

const camara = (t: number) => {
  const x = tramos(t, [[0, 1500], [5.0, 1500], [5.8, ER + 120], [9.2, ER + 120], [10.0, Z1], [14.6, Z1], [15.4, Z2], [20.0, Z2], [20.8, Z3], [28.4, Z3], [29.2, LX - 120], [33.6, LX - 120], [34.4, FIN]]);
  const s = tramos(t, [[0, 0.56], [5.0, 0.58], [5.8, 1.0], [9.2, 1.02], [10.0, 0.92], [14.6, 0.94], [15.4, 0.92], [20.0, 0.94], [20.8, 0.9], [25.2, 0.92], [25.8, 0.98], [28.4, 1.0], [29.2, 0.98], [33.6, 1.02], [34.4, 0.56], [40.6, 0.58]]);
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
  const sal = interpolate(t, [5.0, 5.5], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1500,${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-170} width={1520} height={350} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-170} width={1520} height={350} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-24} textAnchor="middle" fontFamily="Rotulo" fontSize={130} fill={TINTA}>¿TE FALTA TIEMPO?</text>
      <rect x={-690} y={36} width={1380} height={110} rx={26} fill={TINTA} />
      <text x={0} y={114} textAnchor="middle" fontFamily="Rotulo" fontSize={60} fill="#ffd43b">examen de dibujo técnico · 3 pasos</text>
    </g>
  );
};

/** Reloj de agujas. `vel` = grados por segundo del minutero. */
const RelojAgujas: React.FC<{ x: number; y: number; r: number; vel: number; desde?: number; rojo?: number }> = ({ x, y, r, vel, desde = 0, rojo = 0 }) => {
  const t = useT();
  const ang = 60 + (t - desde) * vel;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={r + 14} fill={TINTA} opacity={0.25} transform="translate(8,10)" />
      <circle r={r + 14} fill="#e9ecef" stroke={TINTA} strokeWidth={8} />
      <circle r={r} fill="white" stroke={TINTA} strokeWidth={4} />
      {rojo > 0 && (
        <path d={`M0,0 L0,${-r} A${r},${r} 0 ${rojo > 0.5 ? 1 : 0} 1 ${r * Math.sin(rojo * 2 * Math.PI)},${-r * Math.cos(rojo * 2 * Math.PI)} Z`} fill="#ff8787" opacity={0.7} />
      )}
      {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30})`} x1={0} y1={-r + 6} x2={0} y2={-r + (i % 3 === 0 ? 34 : 20)} stroke={TINTA} strokeWidth={i % 3 === 0 ? 8 : 4} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={TINTA} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ang / 12 + 300})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke="#e03131" strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang})`} />
      <circle r={r * 0.08} fill={TINTA} />
    </g>
  );
};

/** Hoja de examen grande con los 4 ejercicios. */
const HojaExamen: React.FC = () => {
  const t = useT();
  const lector = interpolate(t, [10.4, 12.4], [0, 3.99], clamp);
  const leyendo = t > 10.3 && t < 12.6;
  const estrella = pop(t, 12.8, 8);
  return (
    <g transform={`translate(${Z1 + 40},${G - 520}) rotate(-2)`}>
      <rect x={-250} y={-300} width={500} height={600} rx={10} fill={TINTA} opacity={0.25} transform="translate(12,14)" />
      <rect x={-250} y={-300} width={500} height={600} rx={10} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-250} y={-300} width={500} height={80} rx={10} fill="#5b3cc4" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-246} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="white">EXAMEN · DT</text>
      {EJ.map((e, i) => {
        const y = -180 + i * 120;
        const marcado = leyendo && Math.floor(lector) === i;
        const leido = t > 10.4 + (i + 1) * 0.5;
        return (
          <g key={i}>
            <rect x={-220} y={y} width={440} height={100} rx={14} fill={marcado ? "#fff3bf" : "#f8f9fa"} stroke={TINTA} strokeWidth={4} />
            <circle cx={-170} cy={y + 50} r={32} fill={e.c} stroke={TINTA} strokeWidth={4} />
            <text x={-170} y={y + 66} textAnchor="middle" fontFamily="Rotulo" fontSize={46} fill={TINTA}>{e.n}</text>
            <text x={-120} y={y + 64} fontFamily="Rotulo" fontSize={44} fill={TINTA}>{e.t}</text>
            {leido && <path d={`M150,${y + 50} l14,16 l28,-34`} fill="none" stroke="#2f9e44" strokeWidth={8} strokeLinecap="round" />}
          </g>
        );
      })}
      {/* estrella en «tangencias»: lo que mejor dominas */}
      {estrella > 0 && (
        <g transform={`translate(250,-10) scale(${estrella}) rotate(${(1 - estrella) * 90})`}>
          <path d="M0,-60 L17,-20 L60,-18 L26,10 L38,52 L0,28 L-38,52 L-26,10 L-60,-18 L-17,-20 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** Pósit en la esquina del examen con la hora límite de cada ejercicio (paso 2). Horas ilustrativas. */
const Plan: React.FC = () => {
  const t = useT();
  const p = usePop(16.0, 9);
  if (t < 16.0) return null;
  const filas = [["2", "10:25"], ["1", "10:50"], ["3", "11:15"], ["4", "11:35"]];
  return (
    <g transform={`translate(${Z2 + 230},${G - 470}) scale(${p}) rotate(4)`}>
      <rect x={-190} y={-230} width={380} height={460} rx={8} fill={TINTA} opacity={0.25} transform="translate(10,12)" />
      <rect x={-190} y={-230} width={380} height={460} rx={8} fill="#ffec99" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-170} textAnchor="middle" fontFamily="Rotulo" fontSize={46} fill={TINTA}>ACABO A LAS…</text>
      {filas.map(([n, h], i) => {
        const q = pop(t, 16.8 + i * 0.6);
        const hecho = t > 19.0 + i * 0.25;
        return q > 0 && (
          <g key={i} transform={`translate(-150,${-100 + i * 84}) scale(${Math.min(1.1, q)})`}>
            <circle cx={24} cy={0} r={26} fill={EJ[Number(n) - 1].c} stroke={TINTA} strokeWidth={4} />
            <text x={24} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill={TINTA}>{n}</text>
            <text x={70} y={14} fontFamily="Sans800" fontSize={26} fill={TINTA}>→</text>
            <text x={110} y={16} fontFamily="Rotulo" fontSize={46} fill="#e03131">{h}</text>
            {hecho && <path d="M250,-4 l12,14 l24,-30" fill="none" stroke="#2f9e44" strokeWidth={7} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
};

/** Paso 3: hoja atascada → flecha al siguiente → flecha de vuelta; repaso y remarcado. */
const SaltarVolver: React.FC = () => {
  const t = useT();
  const atasco = interpolate(t, [21.0, 22.0], [0, 1], clamp);
  const salto = interpolate(t, [22.4, 23.2], [0, 1], clamp);
  const ok = pop(t, 23.4, 8);
  const vuelta = interpolate(t, [24.2, 25.0], [0, 1], clamp);
  const remarca = interpolate(t, [26.0, 27.6], [3, 9], clamp);
  const repaso = pop(t, 27.8, 8);
  const Hoja = ({ x, r, e, children }: { x: number; r: number; e: number; children?: React.ReactNode }) => (
    <g transform={`translate(${x},${G - 440}) rotate(${r})`}>
      <rect x={-190} y={-240} width={380} height={460} rx={8} fill={TINTA} opacity={0.25} transform="translate(10,12)" />
      <rect x={-190} y={-240} width={380} height={460} rx={8} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-190} y={-240} width={380} height={70} rx={8} fill={EJ[e].c} stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-190} textAnchor="middle" fontFamily="Rotulo" fontSize={42} fill={TINTA}>{EJ[e].n} · {EJ[e].t}</text>
      {children}
    </g>
  );
  return (
    <g>
      <Hoja x={Z3 - 230} r={-4} e={2}>
        {/* diédrico a medias: línea de tierra y trazos borrados */}
        <line x1={-160} y1={20} x2={160} y2={20} stroke={TINTA} strokeWidth={remarca > 3 ? remarca * 0.6 : 3} />
        <line x1={-100} y1={-110} x2={60} y2={-30} stroke="#1c7ed6" strokeWidth={remarca} strokeLinecap="round" />
        <line x1={-100} y1={150} x2={60} y2={90} stroke="#1c7ed6" strokeWidth={remarca} strokeLinecap="round" />
        {t < 26 && Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M${-120 + i * 30},${60 + (i % 2) * 30} q30,-40 60,0 t60,0`} fill="none" stroke="#adb5bd" strokeWidth={5} opacity={atasco} />
        ))}
        {t < 25.2 && atasco > 0 && <text x={110} y={-80} textAnchor="middle" fontFamily="Rotulo" fontSize={110 * atasco} fill="#e03131">?</text>}
      </Hoja>
      <Hoja x={Z3 + 230} r={4} e={3}>
        {/* vistas: planta y alzado sencillos */}
        <rect x={-110} y={-120} width={220} height={100} fill="none" stroke="#1c7ed6" strokeWidth={remarca} />
        <rect x={-110} y={30} width={220} height={120} fill="none" stroke="#1c7ed6" strokeWidth={remarca} />
        <line x1={-20} y1={30} x2={-20} y2={150} stroke="#1c7ed6" strokeWidth={remarca} />
        {ok > 0 && (
          <g transform={`translate(120,-150) scale(${ok})`}>
            <circle r={44} fill="#8ce99a" stroke={TINTA} strokeWidth={5} />
            <path d="M-20,0 l14,16 l26,-32" fill="none" stroke={TINTA} strokeWidth={9} strokeLinecap="round" />
          </g>
        )}
      </Hoja>
      {/* flecha «salta» */}
      {salto > 0 && (
        <g opacity={salto}>
          <path d={`M${Z3 - 120},${G - 760} Q${Z3},${G - 900} ${Z3 - 120 + 240 * salto},${G - 760}`} fill="none" stroke="#e8590c" strokeWidth={14} strokeLinecap="round" />
          {salto > 0.95 && <path d={`M${Z3 + 120},${G - 760} l-40,-6 l20,-34 z`} fill="#e8590c" stroke={TINTA} strokeWidth={4} />}
        </g>
      )}
      {/* flecha «vuelve al final» */}
      {vuelta > 0 && (
        <g opacity={vuelta}>
          <path d={`M${Z3 + 140},${G - 180} Q${Z3},${G - 40} ${Z3 + 140 - 280 * vuelta},${G - 180}`} fill="none" stroke="#5b3cc4" strokeWidth={14} strokeLinecap="round" />
          {vuelta > 0.95 && <path d={`M${Z3 - 140},${G - 180} l40,6 l-20,34 z`} fill="#5b3cc4" stroke={TINTA} strokeWidth={4} />}
        </g>
      )}
      {/* lápiz que remarca */}
      {t > 25.8 && t < 28.4 && (
        <g transform={`translate(${Z3 + 180 + Math.sin(t * 9) * 60},${G - 470 + Math.cos(t * 7) * 40}) rotate(35)`}>
          <rect x={-14} y={-150} width={28} height={130} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
          <path d="M-14,-20 L0,20 L14,-20 Z" fill="#f4d6a8" stroke={TINTA} strokeWidth={4} />
          <path d="M-5,8 L0,20 L5,8 Z" fill={TINTA} />
        </g>
      )}
      {repaso > 0 && (
        <g transform={`translate(${Z3},${G - 860}) scale(${repaso}) rotate(-6)`}>
          <rect x={-200} y={-56} width={400} height={112} rx={20} fill="none" stroke="#2f9e44" strokeWidth={10} />
          <text x={0} y={22} textAnchor="middle" fontFamily="Rotulo" fontSize={62} fill="#2f9e44">REPASADO ✓</text>
        </g>
      )}
    </g>
  );
};

/** Error típico: atascarse en el ejercicio 1 mientras el reloj corre. */
const ErrorTipico: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [5.4, 5.8, 9.4, 9.9], [0, 1, 1, 0], clamp);
  const borrones = Math.floor(interpolate(t, [6.0, 8.6], [0, 6], clamp));
  const x = pop(t, 7.6, 8);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      <g transform={`translate(${ER - 40},${G - 420}) rotate(-3)`}>
        <rect x={-180} y={-200} width={360} height={400} rx={8} fill="white" stroke={TINTA} strokeWidth={6} />
        <rect x={-180} y={-200} width={360} height={66} rx={8} fill={EJ[0].c} stroke={TINTA} strokeWidth={6} />
        <text x={0} y={-152} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>1 · polígonos</text>
        {Array.from({ length: borrones }, (_, i) => (
          <circle key={i} cx={-20 + (i % 3) * 20} cy={40 + (i % 2) * 14} r={70 + i * 8} fill="none" stroke={i === borrones - 1 ? "#1c7ed6" : "#ced4da"} strokeWidth={5} />
        ))}
      </g>
      <RelojAgujas x={ER + 260} y={G - 520} r={80} vel={140} desde={5.4} rojo={interpolate(t, [5.6, 9.2], [0.1, 0.92], clamp)} />
      {x > 0 && (
        <g transform={`translate(${ER + 80},${G - 820}) scale(${x}) rotate(-6)`}>
          <rect x={-290} y={-60} width={580} height={120} rx={22} fill="white" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={52} fill={TINTA}>atascarte en el 1</text>
          <path d="M-320,-90 L320,90 M-320,90 L320,-90" stroke="#e03131" strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
    </g>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const p = usePop(34.4, 8);
  const c = usePop(35.8, 8);
  if (t < 34.4) return null;
  const lat = 1 + 0.05 * Math.sin((t - 34.4) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - 35.8) * 6 + 1);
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
            const q = pop(t, 36.6 + i * 0.3);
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

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[5.2, 1350], [6.2, ER - 330], [9.6, ER - 330], [10.4, Z1 - 420], [15.2, Z1 - 420], [16.0, Z2 - 400], [20.6, Z2 - 400], [21.4, Z3 - 560], [29.0, Z3 - 560], [29.8, LX - 500], [34.0, LX - 500], [35.2, FIN + 620]]);
  const anda = (t > 5.2 && t < 6.2) || (t > 9.6 && t < 10.4) || (t > 15.2 && t < 16.0) || (t > 20.6 && t < 21.4) || (t > 29.0 && t < 29.8) || (t > 34.0 && t < 35.2);
  const habla = (t > 0.6 && t < 4.8) || (t > 30.4 && t < 33.6) || (t > 35.4 && t < 40.0);
  const mira = (t > 5.2 && t < 6.2) || (t > 34.0 && t < 35.2) ? -1 : 1;
  return (
    <g>
      {/* aula: pared, pizarra, reloj de pared, ventanas */}
      <rect x={-800} y={-400} width={4800} height={G + 400} fill="#dbe9e1" />
      <rect x={-800} y={G - 420} width={4800} height={420} fill="#c7dccf" />
      <line x1={-800} y1={G - 420} x2={4000} y2={G - 420} stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(${Z1 - 200},${G - 980})`}>
        <rect x={-560} y={-170} width={1120} height={340} rx={10} fill="#8a5a3b" stroke={TINTA} strokeWidth={7} />
        <rect x={-540} y={-150} width={1080} height={300} fill="#2f5d50" />
        <text x={-480} y={-70} fontFamily="Rotulo" fontSize={52} fill="#e9ecef" opacity={0.9}>EXAMEN · DIBUJO TÉCNICO</text>
        <text x={-480} y={10} fontFamily="Sans800" fontSize={34} fill="#e9ecef" opacity={0.7}>lee todo antes de empezar</text>
        <circle cx={330} cy={40} r={70} fill="none" stroke="#e9ecef" strokeWidth={4} opacity={0.6} />
        <line x1={230} y1={110} x2={460} y2={-20} stroke="#e9ecef" strokeWidth={4} opacity={0.6} />
      </g>
      <RelojAgujas x={Z2 - 150} y={G - 820} r={150} vel={40} />
      {[Z3 - 260, Z3 + 260, LX].map((x, i) => (
        <g key={i} transform={`translate(${x},${G - 1050})`}>
          <rect x={-170} y={-180} width={340} height={320} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={7} />
          <path d="M-170,90 Q-40,20 60,80 Q120,50 170,70 L170,140 L-170,140 Z" fill="#8ce99a" />
          <line x1={0} y1={-180} x2={0} y2={140} stroke={TINTA} strokeWidth={7} />
        </g>
      ))}
      {/* suelo */}
      <rect x={-800} y={G} width={4800} height={1300} fill="#b8c2cc" />
      {Array.from({ length: 26 }, (_, i) => <line key={i} x1={-800 + i * 200} y1={G} x2={-800 + i * 200 - 120} y2={G + 1300} stroke="#a3adb8" strokeWidth={5} />)}
      {/* pupitres */}
      <Mesa x={ER} w={760} />
      <Mesa x={Z1} w={640} />
      <Mesa x={Z2 + 100} w={640} />
      <Mesa x={Z3} w={1000} />
      <Mesa x={LX} w={680} />
      <ErrorTipico />
      <HojaExamen />
      <Plan />
      {/* reloj pequeño en el pupitre del paso 2 */}
      {t > 15.6 && <RelojAgujas x={Z2 - 120} y={G - 300} r={60} vel={90} desde={15.6} />}
      <SaltarVolver />
      <PortatilLamina x={LX} y={G - 216} escala={0.72} desde={29.4} pestana="Ejercicios PAU">
        <text x={30} y={50} fontFamily="Sans800" fontSize={20} fill="#2b2233">PAU · Tangencias</text>
        <circle cx={120} cy={190} r={60} fill="none" stroke="#1c7ed6" strokeWidth={3} />
        <circle cx={210} cy={230} r={34} fill="none" stroke="#1c7ed6" strokeWidth={3} />
        <circle cx={168} cy={150} r={28} fill="none" stroke="#e8384f" strokeWidth={3} />
        <text x={200} y={340} fontFamily="Rotulo" fontSize={34} fill="#e03131">{`${Math.max(0, 25 - Math.floor((t - 29.4) * 2))}:00`}</text>
      </PortatilLamina>
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda}
        brazo={t > 34.6 ? "arriba" : t > 10.6 && t < 14.8 ? "señalar" : t > 16.2 && t < 20.2 ? "señalar" : t > 21.6 && t < 28.6 ? "señalar" : t > 30.2 && t < 33.6 ? "señalar" : "abajo"}
        boca={habla ? "hablando" : t > 6.4 && t < 9.2 ? "o" : "sonrisa"} escala={1.05} />
      {/* primer plano: estuches, hojas y una mochila */}
      <rect x={-800} y={G + 320} width={4800} height={1000} fill="#364fc7" />
      {Array.from({ length: 48 }, (_, i) => <rect key={i} x={-800 + i * 100} y={G + 320} width={50} height={22} fill="#4263eb" />)}
      {[[-300, "#e8590c"], [1450, "#2f9e44"], [3000, "#e03131"]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x},${G + 380})`}>
          <rect x={-110} y={-140} width={220} height={190} rx={40} fill={c as string} stroke={TINTA} strokeWidth={6} />
          <rect x={-70} y={-60} width={140} height={80} rx={18} fill="rgba(0,0,0,0.15)" stroke={TINTA} strokeWidth={4} />
          <path d="M-60,-140 Q0,-210 60,-140" fill="none" stroke={TINTA} strokeWidth={10} />
        </g>
      ))}
      {[[650, -8], [2200, 6], [3700, -5]].map(([x, r], i) => (
        <g key={`h${i}`} transform={`translate(${x},${G + 300}) rotate(${r})`}>
          <rect x={-90} y={-24} width={180} height={50} rx={24} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
          <line x1={-60} y1={0} x2={60} y2={0} stroke={TINTA} strokeWidth={4} />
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
    <Paso n={1} x={Z1 - 215} y={G + 440} desde={9.8} texto="lee todo" />
    <Paso n={2} x={Z2 - 215} y={G + 440} desde={15.2} texto="hora límite" />
    <Paso n={3} x={Z3 - 215} y={G + 440} desde={20.6} texto="salta y vuelve" />
    <Etiqueta x={Z1} y={G + 200} texto="LEE TODO EL EXAMEN" desde={10.6} hasta={12.8} tam={54} />
    <Etiqueta x={Z1} y={G + 200} texto="★ EMPIEZA POR LO QUE DOMINAS" desde={13.0} hasta={14.8} color="#ffd43b" tam={46} />
    <Etiqueta x={Z2} y={G + 200} texto="HORA LÍMITE POR EJERCICIO" sub="apúntala en una esquina" desde={16.4} hasta={20.2} color="#a5d8ff" tam={48} />
    <Etiqueta x={Z3} y={G + 200} texto="¿ATASCADO? PASA AL SIGUIENTE" desde={21.6} hasta={24.2} color="#ffc9c9" tam={46} />
    <Etiqueta x={Z3} y={G + 200} texto="Y VUELVE AL FINAL" desde={24.3} hasta={25.4} color="#d0bfff" tam={54} />
    <Etiqueta x={Z3} y={G + 200} texto="ÚLTIMOS MINUTOS: REPASA" sub="y remarca las soluciones" desde={25.6} hasta={28.6} color="#8ce99a" tam={48} />
    <Etiqueta x={LX} y={G + 200} texto="ejercicios tipo PAU" sub="entrena con reloj · gratis" desde={30.6} hasta={34.0} color="#8ce99a" tam={52} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={37.8} hasta={40.6} color="white" tam={48} />
  </g>
);

export const tiempo_examen_3_pasos: DefVideo = {
  id: "tiempo_examen_3_pasos",
  D: [0, 5.4, 9.6, 15.0, 20.4, 25.4, 28.8, 34.0, 40.6],
  destacar: ["tiempo", "guarda", "error", "uno", "dominas", "dos", "hora", "tres", "atascas", "siguiente", "repasar", "remarcar", "danidemiguel.com", "Guárdalo", "comenta", "próximo"],
  fondo: () => "#dbe9e1",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [2.4, "tic", 0.5], [3.4, "tic", 0.5],
    [5.4, "whoosh"], [6.0, "tic", 0.5], [6.6, "tic", 0.5], [7.2, "tic", 0.5], [7.6, "golpe"], [8.4, "tic", 0.5],
    [9.6, "whoosh"], [9.8, "ding"], [10.6, "pop"], [10.9, "tic", 0.5], [11.4, "tic", 0.5], [11.9, "tic", 0.5], [12.4, "tic", 0.5], [12.8, "ding"], [13.0, "pop"],
    [15.0, "whoosh"], [15.2, "ding"], [16.0, "pop"], [16.4, "pop"], [16.8, "pop", 0.5], [17.4, "pop", 0.5], [18.0, "pop", 0.5], [18.6, "pop", 0.5], [19.0, "ding", 0.6],
    [20.4, "whoosh"], [20.6, "ding"], [21.6, "pop"], [22.4, "whoosh", 0.6], [23.4, "ding"], [24.2, "whoosh", 0.6], [24.3, "pop"],
    [25.4, "pop"], [26.0, "tic", 0.4], [26.6, "tic", 0.4], [27.2, "tic", 0.4], [27.8, "golpe"],
    [28.8, "whoosh"], [29.4, "pop"], [30.6, "pop"],
    [34.0, "whoosh"], [34.4, "golpe"], [35.8, "pop"], [36.6, "pop", 0.6], [36.9, "pop", 0.6], [37.2, "pop", 0.6], [37.8, "ding"],
  ],
  pasos: [[5.2, 6.2], [9.6, 10.4], [15.2, 16.0], [20.6, 21.4], [29.0, 29.8], [34.0, 35.2]],
};
