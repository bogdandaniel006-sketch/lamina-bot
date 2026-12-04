import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA: entender el diédrico en 3 pasos (folio doblado → boceto en perspectiva → comprobar en el espacio).
// Frases (diseño): 0 gancho · 4.0 error típico · 8.0 PASO 1 folio doblado y línea de tierra · 14.2 lápiz y sus 2 proyecciones
// 20.4 PASO 2 boceto en perspectiva · 25.2 PASO 3 comprobar con el folio · 30.4 web · 37.0 guárdalo · 42.4 cierre
const G = 1400;
const ER = 150; // pizarra del error típico
const FO = 1000; // mesa con el folio doblado
const BO = 1900; // pizarra blanca con el boceto
const CO = 2500; // mesa de comprobación
const LX = 3200; // portátil
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

/** Proyección oblicua del modelo: x a lo ancho, d profundidad (0 delante → 1 en el plano vertical), z altura. */
const P = (x: number, d: number, z: number): [number, number] => [x + 100 * d, -90 * d - z];
const A3: [number, number, number] = [-120, 0.55, 110];
const B3: [number, number, number] = [130, 0.25, 190];

const camara = (t: number) => {
  const x = tramos(t, [[0, 1500], [4.0, 1500], [4.8, 360], [7.8, 360], [8.6, FO + 80], [20.2, FO + 80], [21.0, BO], [25.0, BO], [25.8, CO], [30.2, CO], [31.0, LX - 120], [36.8, LX - 120], [37.6, 1800]]);
  const s = tramos(t, [[0, 0.56], [4.0, 0.58], [4.8, 1.0], [7.8, 1.02], [8.6, 0.9], [14.0, 0.92], [14.6, 0.95], [20.2, 0.97], [21.0, 0.92], [25.0, 0.94], [25.8, 0.92], [30.2, 0.95], [31.0, 0.98], [36.8, 1.02], [37.6, 0.56], [42.4, 0.58]]);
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
      <text x={262} y={18} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill={TINTA}>{texto}</text>
    </g>
  );
};

/** Título-promesa: grande desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 10);
  const sal = interpolate(t, [3.6, 4.1], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1500,${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-700} y={-170} width={1400} height={350} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-700} y={-170} width={1400} height={350} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-10} textAnchor="middle" fontFamily="Rotulo" fontSize={170} fill={TINTA}>DIÉDRICO</text>
      <rect x={-480} y={40} width={960} height={110} rx={26} fill={TINTA} />
      <text x={0} y={120} textAnchor="middle" fontFamily="Rotulo" fontSize={80} fill="#ffd43b">entiéndelo en 3 pasos</text>
    </g>
  );
};

/**
 * Folio doblado en ángulo recto (plano horizontal + plano vertical) con un lápiz en el espacio y sus proyecciones.
 * p: aparición; lapiz/proyH/proyV: 0→1; boceto: versión a rotulador para la pizarra.
 */
const Folio: React.FC<{ x: number; y: number; esc: number; p: number; lapiz: number; proyH: number; proyV: number; lt?: number; boceto?: boolean }> =
  ({ x, y, esc, p, lapiz, proyH, proyV, lt = 0, boceto = false }) => {
    if (p <= 0) return null;
    const tr = boceto ? "#1c5fc4" : TINTA;
    const sw = boceto ? 5 : 6;
    const h = [P(-220, 0, 0), P(220, 0, 0), P(220, 1, 0), P(-220, 1, 0)];
    const v = [P(-220, 1, 0), P(220, 1, 0), P(220, 1, 240), P(-220, 1, 240)];
    const pts = (a: [number, number][]) => a.map((q) => q.join(",")).join(" ");
    const A = P(...A3), B = P(...B3);
    const A1 = P(A3[0], A3[1], 0), B1 = P(B3[0], B3[1], 0);
    const A2 = P(A3[0], 1, A3[2]), B2 = P(B3[0], 1, B3[2]);
    const lerp = (a: [number, number], b: [number, number], k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    return (
      <g transform={`translate(${x},${y}) scale(${esc * p})`}>
        <polygon points={pts(v)} fill={boceto ? "none" : "#e7f5ff"} stroke={tr} strokeWidth={sw} strokeLinejoin="round" />
        <polygon points={pts(h)} fill={boceto ? "none" : "#fff9db"} stroke={tr} strokeWidth={sw} strokeLinejoin="round" />
        {!boceto && <text x={P(170, 1, 200)[0]} y={P(170, 1, 200)[1]} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill="#1c7ed6">V</text>}
        {!boceto && <text x={P(170, 0.3, 0)[0]} y={P(170, 0.3, 0)[1] + 8} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill="#e8590c">H</text>}
        {/* pliegue = línea de tierra */}
        <line x1={P(-220, 1, 0)[0]} y1={P(-220, 1, 0)[1]} x2={P(220, 1, 0)[0]} y2={P(220, 1, 0)[1]} stroke="#e03131" strokeWidth={sw + 6 * lt} strokeLinecap="round" />
        {/* proyecciones */}
        {proyH > 0 && (
          <g opacity={Math.min(1, proyH)}>
            <line x1={A[0]} y1={A[1]} x2={lerp(A, A1, proyH)[0]} y2={lerp(A, A1, proyH)[1]} stroke="#e8590c" strokeWidth={4} strokeDasharray="8 7" />
            <line x1={B[0]} y1={B[1]} x2={lerp(B, B1, proyH)[0]} y2={lerp(B, B1, proyH)[1]} stroke="#e8590c" strokeWidth={4} strokeDasharray="8 7" />
            {proyH >= 0.95 && <line x1={A1[0]} y1={A1[1]} x2={B1[0]} y2={B1[1]} stroke="#e8590c" strokeWidth={9} strokeLinecap="round" />}
            {proyH >= 0.95 && !boceto && <text x={B1[0] + 22} y={B1[1] + 10} fontFamily="Rotulo" fontSize={36} fill="#e8590c">r'</text>}
          </g>
        )}
        {proyV > 0 && (
          <g opacity={Math.min(1, proyV)}>
            <line x1={A[0]} y1={A[1]} x2={lerp(A, A2, proyV)[0]} y2={lerp(A, A2, proyV)[1]} stroke="#1c7ed6" strokeWidth={4} strokeDasharray="8 7" />
            <line x1={B[0]} y1={B[1]} x2={lerp(B, B2, proyV)[0]} y2={lerp(B, B2, proyV)[1]} stroke="#1c7ed6" strokeWidth={4} strokeDasharray="8 7" />
            {proyV >= 0.95 && <line x1={A2[0]} y1={A2[1]} x2={B2[0]} y2={B2[1]} stroke="#1c7ed6" strokeWidth={9} strokeLinecap="round" />}
            {proyV >= 0.95 && !boceto && <text x={B2[0] + 16} y={B2[1] - 8} fontFamily="Rotulo" fontSize={36} fill="#1c7ed6">r''</text>}
          </g>
        )}
        {/* lápiz (la recta en el espacio) */}
        {lapiz > 0 && (
          <g opacity={Math.min(1, lapiz)} transform={`translate(0,${(1 - Math.min(1, lapiz)) * -80})`}>
            {boceto ? (
              <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#e03131" strokeWidth={8} strokeLinecap="round" />
            ) : (
              <>
                <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={TINTA} strokeWidth={22} strokeLinecap="round" />
                <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#ffd43b" strokeWidth={13} strokeLinecap="round" />
                <circle cx={B[0]} cy={B[1]} r={8} fill={TINTA} />
                <circle cx={A[0]} cy={A[1]} r={9} fill="#ff8fa3" stroke={TINTA} strokeWidth={3} />
              </>
            )}
          </g>
        )}
      </g>
    );
  };

/** La recta en la lámina: línea de tierra, r'' arriba y r' abajo (lo que sale al desplegar el folio). */
const Lamina2D: React.FC<{ marcas?: number }> = ({ marcas = 0 }) => {
  const a = { x: -60, z: 55, al: 54 }, b = { x: 65, z: 95, al: 90 };
  return (
    <g>
      <line x1={-130} y1={0} x2={130} y2={0} stroke="#e03131" strokeWidth={5} />
      <path d="M-130,10 h18 M112,10 h18" stroke="#e03131" strokeWidth={4} />
      {[a, b].map((q, i) => <line key={i} x1={q.x} y1={-q.z} x2={q.x} y2={q.al} stroke="#868e96" strokeWidth={2.5} strokeDasharray="6 6" />)}
      <line x1={a.x} y1={-a.z} x2={b.x} y2={-b.z} stroke="#1c7ed6" strokeWidth={6} strokeLinecap="round" />
      <line x1={a.x} y1={a.al} x2={b.x} y2={b.al} stroke="#e8590c" strokeWidth={6} strokeLinecap="round" />
      <text x={b.x + 14} y={-b.z - 6} fontFamily="Rotulo" fontSize={30} fill="#1c7ed6">r''</text>
      <text x={b.x + 14} y={b.al + 10} fontFamily="Rotulo" fontSize={30} fill="#e8590c">r'</text>
      {marcas > 0 && <path d="M90,-90 l22,24 l44,-56" fill="none" stroke="#2f9e44" strokeWidth={12} strokeLinecap="round" transform={`scale(${Math.min(1, marcas)})`} />}
    </g>
  );
};

/** Pizarra verde con trazados memorizados (el error típico). */
const PizarraError: React.FC = () => {
  const t = useT();
  const x = pop(t, 5.6, 8);
  const ok = pop(t, 6.9, 8);
  return (
    <g transform={`translate(${ER},${G - 720})`}>
      <rect x={-300} y={-210} width={600} height={400} rx={14} fill="#8a5a3b" stroke={TINTA} strokeWidth={7} />
      <rect x={-280} y={-190} width={560} height={360} rx={6} fill="#2f5d46" />
      <g stroke="#e9ecef" strokeWidth={4} fill="none" opacity={0.85}>
        <line x1={-250} y1={-20} x2={250} y2={-20} />
        <path d="M-200,-140 L-80,-60 M-200,80 L-80,40 M-200,-140 v220 M-80,-60 v100" strokeDasharray="10 8" />
        <path d="M20,-150 L200,-90 M20,110 L200,60 M40,-130 l0,230 M180,-95 l0,150" />
        <circle cx={120} cy={-20} r={12} />
      </g>
      <text x={-150} y={150} fontFamily="Rotulo" fontSize={30} fill="#e9ecef" opacity={0.8}>regla 1, regla 2…</text>
      {x > 0 && (
        <g transform={`translate(0,-20) scale(${x}) rotate(-6)`} opacity={interpolate(t, [6.9, 7.2], [1, 0.35], clamp)}>
          <rect x={-240} y={-56} width={480} height={104} rx={20} fill="white" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill={TINTA}>memorizar trazados</text>
          <path d="M-270,-80 L270,70 M-270,70 L270,-80" stroke="#e03131" strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
      {ok > 0 && (
        <g transform={`translate(70,280) scale(${ok}) rotate(4)`}>
          <rect x={-240} y={-56} width={480} height={104} rx={20} fill="#8ce99a" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill={TINTA}>✓ imagina el espacio</text>
        </g>
      )}
    </g>
  );
};

/** Interrogantes sobre la cabeza de la estudiante durante el error. */
const Dudas: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const a = interpolate(t, [4.4, 4.7, 6.7, 7.0], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {[[-50, -360, -12], [20, -400, 6], [80, -350, 16]].map(([dx, dy, r], i) => (
        <text key={i} x={x + dx} y={G + 60 + dy + Math.sin(t * 5 + i) * 10} transform={`rotate(${r} ${x + dx} ${G + 60 + dy})`}
          fontFamily="Rotulo" fontSize={80 - i * 10} fill="#e03131" stroke={TINTA} strokeWidth={3}>?</text>
      ))}
    </g>
  );
};

/** Ojos que indican desde dónde se mira (desde arriba → H, de frente → V). */
const Ojo: React.FC<{ x: number; y: number; desde: number; rot: number }> = ({ x, y, desde, rot }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde) return null;
  const parp = (t % 2.6) < 0.12 ? 0.2 : 1;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${p})`}>
      <path d="M-60,0 Q0,-48 60,0 Q0,48 -60,0 Z" fill="white" stroke={TINTA} strokeWidth={6} />
      <ellipse cx={0} cy={0} rx={20} ry={20 * parp} fill={TINTA} />
      <circle cx={-7} cy={-7} r={6} fill="white" opacity={parp} />
    </g>
  );
};

/** Tarjeta en la pared: así queda la recta en la lámina. */
const TarjetaLamina: React.FC = () => {
  const t = useT();
  const p = usePop(18.4);
  if (t < 18.4) return null;
  return (
    <g transform={`translate(${FO + 420},${G - 700}) scale(${p * 0.9}) rotate(3)`}>
      <rect x={-170} y={-150} width={340} height={300} rx={10} fill="white" stroke={TINTA} strokeWidth={6} />
      <circle cx={0} cy={-150} r={12} fill="#e03131" stroke={TINTA} strokeWidth={3} />
      <text x={0} y={-108} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill={TINTA}>en tu lámina</text>
      <g transform="translate(-10,20) scale(0.95)"><Lamina2D /></g>
    </g>
  );
};

/** Pizarra blanca con el enunciado y el boceto rápido en perspectiva (paso 2). */
const PizarraBoceto: React.FC = () => {
  const t = useT();
  const enun = pop(t, 21.2);
  const b1 = pop(t, 22.2), b2 = pop(t, 22.8), b3 = pop(t, 23.4);
  return (
    <g transform={`translate(${BO},${G})`}>
      {/* patas */}
      <path d="M-200,0 L-150,-400 M200,0 L150,-400 M0,-10 L0,-400" stroke="#868e96" strokeWidth={14} strokeLinecap="round" />
      <rect x={-290} y={-920} width={580} height={540} rx={14} fill="white" stroke={TINTA} strokeWidth={8} />
      <rect x={-200} y={-380} width={400} height={20} rx={6} fill="#adb5bd" stroke={TINTA} strokeWidth={4} />
      {enun > 0 && (
        <g transform={`translate(-150,-830) scale(${enun}) rotate(-3)`}>
          <rect x={-120} y={-60} width={240} height={130} fill="#ffec99" stroke={TINTA} strokeWidth={4} />
          <text x={0} y={-16} textAnchor="middle" fontFamily="Sans800" fontSize={24} fill={TINTA}>ENUNCIADO</text>
          <text x={0} y={18} textAnchor="middle" fontFamily="Sans800" fontSize={20} fill={TINTA}>recta r que pasa</text>
          <text x={0} y={44} textAnchor="middle" fontFamily="Sans800" fontSize={20} fill={TINTA}>por A y por B…</text>
        </g>
      )}
      <Folio x={0} y={-470} esc={0.8} p={b1} lapiz={b2} proyH={b3} proyV={b3} boceto />
      {b2 > 0 && (
        <g opacity={Math.min(1, b2)}>
          <text x={P(...A3)[0] * 0.8 - 40} y={P(...A3)[1] * 0.8 - 470 - 10} fontFamily="Rotulo" fontSize={34} fill="#e03131">A</text>
          <text x={P(...B3)[0] * 0.8 + 14} y={P(...B3)[1] * 0.8 - 470 - 10} fontFamily="Rotulo" fontSize={34} fill="#e03131">B</text>
        </g>
      )}
      {/* rotulador */}
      {b1 > 0 && (
        <g transform={`translate(${tramos(t, [[22.2, 150], [22.8, -20], [23.4, 120], [24.2, 230]])},${tramos(t, [[22.2, -520], [22.8, -640], [23.4, -560], [24.2, -420]])}) rotate(30)`}>
          <rect x={-12} y={-90} width={24} height={90} rx={8} fill="#1c5fc4" stroke={TINTA} strokeWidth={4} />
          <path d="M-8,0 L0,18 L8,0 Z" fill="#1c5fc4" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/** Mesa de comprobación (paso 3): lámina resuelta + folio + lista «COMPRUEBA». */
const Comprobar: React.FC = () => {
  const t = useT();
  const lam = pop(t, 25.8);
  const fol = pop(t, 26.2);
  const lista = pop(t, 26.6);
  const items = ["¿cuadra con el folio?", "¿cuadra con el boceto?", "¿lo ves en el espacio?"];
  return (
    <g>
      {lam > 0 && (
        <g transform={`translate(${CO - 170},${G - 300}) scale(${lam}) rotate(-5)`}>
          <rect x={-170} y={-120} width={340} height={230} rx={6} fill="white" stroke={TINTA} strokeWidth={5} />
          <rect x={-158} y={-108} width={316} height={206} fill="none" stroke="#adb5bd" strokeWidth={2} />
          <g transform="translate(0,0) scale(0.85)"><Lamina2D marcas={interpolate(t, [28.8, 29.4], [0, 1], clamp)} /></g>
        </g>
      )}
      <Folio x={CO + 170} y={G - 210} esc={0.62} p={fol} lapiz={fol} proyH={fol} proyV={fol} />
      {lista > 0 && (
        <g transform={`translate(${CO},${G - 760}) scale(${lista}) rotate(-2)`}>
          <rect x={-250} y={-170} width={500} height={340} rx={14} fill="#fff9db" stroke={TINTA} strokeWidth={6} />
          <circle cx={0} cy={-170} r={12} fill="#2f9e44" stroke={TINTA} strokeWidth={3} />
          <text x={0} y={-110} textAnchor="middle" fontFamily="Rotulo" fontSize={46} fill="#2f9e44">COMPRUEBA</text>
          {items.map((it, i) => {
            const q = pop(t, 27.2 + i * 0.6);
            const hecho = t > 27.6 + i * 0.6;
            return q > 0 && (
              <g key={i} transform={`translate(-210,${-40 + i * 76}) scale(${Math.min(1.1, q)})`}>
                <rect x={0} y={-26} width={38} height={38} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
                {hecho && <path d="M6,-6 l10,12 l22,-28" fill="none" stroke="#2f9e44" strokeWidth={7} strokeLinecap="round" />}
                <text x={56} y={4} fontFamily="Sans800" fontSize={28} fill={TINTA}>{it}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Marcapáginas «GUÁRDALO» del final. */
const Guardalo: React.FC = () => {
  const t = useT();
  const p = usePop(37.4, 8);
  if (t < 37.4) return null;
  const lat = 1 + 0.05 * Math.sin((t - 37.4) * 6);
  return (
    <g transform={`translate(1800,${G - 1060}) scale(${p * lat})`}>
      <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} opacity={0.3} transform="translate(14,16)" />
      <rect x={-470} y={-120} width={940} height={240} rx={50} fill={TINTA} />
      <path d="M-380,-70 L-300,-70 L-300,80 L-340,44 L-380,80 Z" fill="#ffd43b" />
      <text x={60} y={38} textAnchor="middle" fontFamily="Rotulo" fontSize={120} fill="#ffd43b">GUÁRDALO</text>
    </g>
  );
};

const Mesa: React.FC<{ x: number; w: number }> = ({ x, w }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={-w / 2} y={-210} width={w} height={36} rx={8} fill="#c8a27a" stroke={TINTA} strokeWidth={6} />
    <rect x={-w / 2 + 24} y={-174} width={24} height={174} fill="#6c757d" stroke={TINTA} strokeWidth={5} />
    <rect x={w / 2 - 48} y={-174} width={24} height={174} fill="#6c757d" stroke={TINTA} strokeWidth={5} />
  </g>
);

const Reloj: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={74} fill="white" stroke={TINTA} strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30})`} x1={0} y1={-62} x2={0} y2={-52} stroke={TINTA} strokeWidth={4} />)}
      <line x1={0} y1={0} x2={0} y2={-34} stroke={TINTA} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 3})`} />
      <line x1={0} y1={0} x2={0} y2={-52} stroke="#e03131" strokeWidth={4} strokeLinecap="round" transform={`rotate(${t * 36})`} />
      <circle r={7} fill={TINTA} />
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[4.2, 1300], [5.2, 560], [20.6, 560], [21.6, BO - 420], [25.4, BO - 420], [26.4, CO - 430], [30.6, CO - 430], [31.6, LX - 470]]);
  const anda = (t > 4.2 && t < 5.2) || (t > 20.6 && t < 21.6) || (t > 25.4 && t < 26.4) || (t > 30.6 && t < 31.6);
  const habla = (t > 0.5 && t < 3.6) || (t > 32.0 && t < 36.6) || (t > 37.8 && t < 41.8);
  const mira: 1 | -1 = t > 4.2 && t < 8.2 ? -1 : 1;
  const brazo = t > 37.4 ? "arriba" : (t > 5.6 && t < 7.8) || (t > 9.0 && t < 20.2) || (t > 22.0 && t < 25.0) || (t > 26.8 && t < 30.2) || (t > 32.0 && t < 36.6) ? "señalar" : "abajo";
  return (
    <g>
      {/* aula: pared, zócalo, ventana, estantería, reloj */}
      <rect x={-700} y={-400} width={4600} height={G + 400} fill="#e3f0e8" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-700 + i * 200} y={-400} width={100} height={G + 400} fill="#d8eadf" />)}
      <rect x={-700} y={G - 300} width={4600} height={300} fill="#b2d8c2" />
      <rect x={-700} y={G - 310} width={4600} height={14} fill="#8cc0a3" stroke={TINTA} strokeWidth={3} />
      <g transform={`translate(-480,${G - 860})`}>
        <rect x={-150} y={-200} width={300} height={360} rx={12} fill="#a5d8ff" stroke={TINTA} strokeWidth={7} />
        <path d="M-150,110 Q-40,40 50,100 Q110,60 150,90 L150,160 L-150,160 Z" fill="#8ce99a" />
        <circle cx={60} cy={-100} r={40} fill="#ffe066" />
        <line x1={0} y1={-200} x2={0} y2={160} stroke={TINTA} strokeWidth={7} />
        <line x1={-150} y1={-20} x2={150} y2={-20} stroke={TINTA} strokeWidth={7} />
      </g>
      <Reloj x={2370} y={G - 1080} />
      <g transform={`translate(${LX + 420},${G - 700})`}>
        {[0, 190].map((y) => (
          <g key={y}>
            <rect x={-180} y={y + 120} width={360} height={20} fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-170 + i * 48} y={y + 120 - (70 + (i % 3) * 18)} width={38} height={70 + (i % 3) * 18} rx={4} fill={["#5b3cc4", "#e8590c", "#1c7ed6", "#2f9e44"][i % 4]} stroke={TINTA} strokeWidth={3} />)}
          </g>
        ))}
      </g>
      <PizarraError />
      <TarjetaLamina />
      {/* suelo */}
      <rect x={-700} y={G} width={4600} height={1300} fill="#cfd4da" />
      {Array.from({ length: 24 }, (_, i) => <line key={i} x1={-700 + i * 200} y1={G} x2={-700 + i * 200 - 120} y2={G + 1300} stroke="#b8bec5" strokeWidth={5} />)}
      {[G + 90, G + 200].map((y) => <line key={y} x1={-700} y1={y} x2={3900} y2={y} stroke="#b8bec5" strokeWidth={5} />)}
      {/* mesas */}
      <Mesa x={FO} w={640} />
      <Mesa x={CO} w={720} />
      <Mesa x={LX} w={680} />
      <PizarraBoceto />
      {/* paso 1: folio doblado + lápiz + proyecciones */}
      <Folio x={FO - 100} y={G - 210} esc={1.1} p={pop(t, 8.6)}
        lapiz={pop(t, 14.6)} proyH={interpolate(t, [15.6, 16.4], [0, 1], clamp)} proyV={interpolate(t, [16.8, 17.6], [0, 1], clamp)}
        lt={interpolate(t, [11.0, 11.4, 13.6, 14.0], [0, 1, 1, 0], clamp)} />
      <Ojo x={FO - 100 + P(10, 0.4, 0)[0] * 1.1} y={G - 690} desde={15.4} rot={0} />
      <Ojo x={650} y={G - 420} desde={16.6} rot={-15} />
      <Comprobar />
      <PortatilLamina x={LX} y={G - 216} escala={0.72} desde={31.0} pestana="Ejercicios PAU">
        <text x={30} y={50} fontFamily="Sans800" fontSize={20} fill="#2b2233">Diédrico · la recta</text>
        <g transform="translate(150,200) scale(0.9)"><Lamina2D /></g>
      </PortatilLamina>
      <Dudas x={xN} />
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda} brazo={brazo}
        boca={habla ? "hablando" : t > 5.6 && t < 6.6 ? "o" : "sonrisa"} escala={1.05} />
      {/* primer plano: fila de pupitres, libros y escuadras */}
      <rect x={-700} y={G + 320} width={4600} height={1000} fill="#2f5d46" />
      {Array.from({ length: 46 }, (_, i) => <rect key={i} x={-700 + i * 100} y={G + 320} width={50} height={22} fill="#3d7a5c" />)}
      {[[-250, -6, "#e8590c"], [1350, 5, "#1c7ed6"], [2850, -4, "#5b3cc4"]].map(([x, r, c], i) => (
        <g key={i} transform={`translate(${x},${G + 360}) rotate(${r})`}>
          <rect x={-120} y={-70} width={240} height={46} rx={6} fill={c as string} stroke={TINTA} strokeWidth={5} />
          <rect x={-104} y={-116} width={210} height={46} rx={6} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
          <rect x={-110} y={-24} width={230} height={46} rx={6} fill="#2f9e44" stroke={TINTA} strokeWidth={5} />
        </g>
      ))}
      {[[550, -8], [2150, 10], [3550, -12]].map(([x, r], i) => (
        <g key={`e${i}`} transform={`translate(${x},${G + 330}) rotate(${r})`}>
          <path d="M-110,40 L110,40 L-110,-120 Z" fill="rgba(165,216,255,0.75)" stroke={TINTA} strokeWidth={5} />
          <path d="M-80,20 L30,20 L-80,-60 Z" fill="#2f5d46" stroke={TINTA} strokeWidth={4} />
        </g>
      ))}
      <Titulo />
      <Rotulos />
      <Guardalo />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Paso n={1} x={FO - 215} y={G + 440} desde={8.4} texto="un folio" />
    <Paso n={2} x={BO - 215} y={G + 440} desde={20.6} texto="boceto" />
    <Paso n={3} x={CO - 215} y={G + 440} desde={25.4} texto="comprueba" />
    <Etiqueta x={360} y={G + 200} texto="ERROR TÍPICO" sub="trazados de memoria" desde={4.6} hasta={7.9} color="#ffc9c9" tam={52} />
    <Etiqueta x={FO + 80} y={G + 200} texto="DOBLA UN FOLIO EN L" sub="plano horizontal + plano vertical" desde={9.4} hasta={13.8} color="#a5d8ff" tam={52} />
    <Etiqueta x={FO + 300} y={G - 120} texto="LÍNEA DE TIERRA" sub="= el pliegue" desde={11.0} hasta={14.2} hacia={[FO + 10, G - 309]} color="#ffd43b" tam={44} />
    <Etiqueta x={FO + 80} y={G + 200} texto="el lápiz = una recta" sub="arriba → r'   ·   de frente → r''" desde={14.8} hasta={20.2} color="#ffd43b" tam={52} />
    <Etiqueta x={BO} y={G + 200} texto="BOCETO RÁPIDO" sub="antes de trazar" desde={21.6} hasta={25.0} color="#a5d8ff" tam={52} />
    <Etiqueta x={CO} y={G + 200} texto="¿tiene sentido en el espacio?" desde={26.6} hasta={30.2} color="#8ce99a" tam={48} />
    <Etiqueta x={LX} y={G + 200} texto="ejercicios de diédrico" sub="+ mesa de dibujo online · gratis" desde={32.4} hasta={36.8} color="#8ce99a" tam={52} />
    <Etiqueta x={1800} y={G + 210} texto="1 folio · 2 boceto · 3 comprueba" desde={38.2} hasta={42.4} color="white" tam={52} />
  </g>
);

export const diedrico_3_pasos: DefVideo = {
  id: "diedrico_3_pasos",
  D: [0, 4.0, 8.0, 14.2, 20.4, 25.2, 30.4, 37.0, 42.4],
  destacar: ["diédrico", "guarda", "memorizar", "espacio", "uno", "folio", "tierra", "lápiz", "proyecciones", "dos", "boceto", "perspectiva", "tres", "sentido", "danidemiguel.com", "Guárdalo", "sígueme"],
  fondo: () => "#e3f0e8",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [2.0, "tic", 0.5],
    [4.0, "whoosh"], [4.6, "pop"], [5.6, "golpe"], [6.9, "ding"],
    [8.0, "whoosh"], [8.4, "ding"], [8.6, "pop"], [9.4, "pop"], [11.0, "tic"], [11.2, "pop"],
    [14.6, "whoosh", 0.6], [14.8, "pop"], [15.4, "pop", 0.6], [15.6, "tic"], [16.6, "pop", 0.6], [16.8, "tic"], [18.4, "ding"],
    [20.4, "whoosh"], [20.6, "ding"], [21.2, "pop"], [21.6, "pop"], [22.2, "tic"], [22.8, "tic"], [23.4, "tic"],
    [25.2, "whoosh"], [25.4, "ding"], [25.8, "pop", 0.6], [26.2, "pop", 0.6], [26.6, "pop"], [27.6, "tic"], [28.2, "tic"], [28.8, "ding", 0.7],
    [30.4, "whoosh"], [31.0, "pop"], [32.4, "pop"],
    [37.0, "whoosh"], [37.4, "golpe"], [38.2, "pop"],
  ],
  pasos: [[4.2, 5.2], [20.6, 21.6], [25.4, 26.4], [30.6, 31.6]],
};
