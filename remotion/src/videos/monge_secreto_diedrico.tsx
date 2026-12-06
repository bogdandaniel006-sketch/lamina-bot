import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.4 Monge, escuela militar · 7.8 muros de la fortaleza, fuego enemigo, cálculos
// 12.4 dos planos (horizontal y vertical) · 17.0 no le creyeron · 20.0 secreto militar → París, geometría descriptiva
// 25.0 planta y alzado · 28.6 web · 33.5 cierre
const G = 1400;
const FX = 600; // fortaleza
const MX = 1300; // mesa de Monge
const DX = 1300; // diagrama de los dos planos
const DY = G - 470;
const PX = 1850; // pizarra
const CX = 2330; // cañón enemigo (cima de la colina)
const LX = 500; // portátil
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 1300], [3.2, 1300], [4.0, 1250], [7.6, 1250], [8.4, 1400], [12.2, 1400], [12.9, 1300], [16.8, 1300], [17.4, 1250], [20.6, 1250], [21.6, 1550], [22.6, 1800], [24.8, 1800], [25.4, 1850], [28.4, 1850], [29.4, 430]]);
  const s = tramos(t, [[0, 0.85], [3.2, 0.85], [4.0, 1.15], [7.6, 1.15], [8.4, 0.54], [12.2, 0.54], [12.9, 1.0], [16.8, 1.0], [17.4, 1.1], [20.6, 1.05], [21.6, 0.8], [22.6, 0.95], [24.8, 0.95], [25.4, 1.2], [28.4, 1.2], [29.4, 1.0], [33.5, 1.04]]);
  const yo = tramos(t, [[0, 0], [12.2, 0], [12.9, -120], [16.8, -120], [17.4, 0], [28.4, 0], [29.4, 150]]);
  return { x, s, y: G - (1390 - 960) / s + yo };
};

/** Título-gancho enorme desde el segundo 0. */
const Titulo: React.FC = () => {
  const t = useT();
  const salida = interpolate(t, [3.1, 3.5], [1, 0], clamp);
  if (salida <= 0) return null;
  const late = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1300,560) scale(${salida * late}) rotate(-3)`}>
      <rect x={-392} y={-138} width={800} height={290} rx={36} fill={TINTA} opacity={0.35} />
      <rect x={-400} y={-150} width={800} height={290} rx={36} fill="#ffd43b" stroke={TINTA} strokeWidth={8} />
      <text x={0} y={-20} textAnchor="middle" fontFamily="Rotulo" fontSize={112} fill={TINTA}>EL DIÉDRICO</text>
      <rect x={-330} y={22} width={660} height={86} rx={20} fill="#e8384f" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={84} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="white">¿secreto militar?</text>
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

const Arbol: React.FC<{ x: number; e?: number }> = ({ x, e = 1 }) => (
  <g transform={`translate(${x},${G + 20}) scale(${e})`}>
    <rect x={-9} y={-90} width={18} height={90} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <circle cx={0} cy={-130} r={62} fill="#4c9a52" stroke={TINTA} strokeWidth={4} />
    <circle cx={-34} cy={-104} r={36} fill="#3f8a47" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Fortaleza abaluartada (alzado). */
const Fortaleza: React.FC = () => {
  const t = useT();
  const ondea = Math.sin(t * 6) * 8;
  return (
    <g>
      {/* edificios interiores */}
      <rect x={FX - 230} y={G - 330} width={200} height={140} fill="#e9d8b8" stroke={TINTA} strokeWidth={4} />
      <path d={`M${FX - 245},${G - 330} L${FX - 130},${G - 400} L${FX - 15},${G - 330} Z`} fill="#a54a3a" stroke={TINTA} strokeWidth={4} />
      <rect x={FX + 10} y={G - 300} width={170} height={110} fill="#f1e3c8" stroke={TINTA} strokeWidth={4} />
      <path d={`M${FX - 2},${G - 300} L${FX + 95},${G - 352} L${FX + 192},${G - 300} Z`} fill="#a54a3a" stroke={TINTA} strokeWidth={4} />
      {[0, 1, 2].map((i) => <rect key={i} x={FX - 205 + i * 60} y={G - 300} width={26} height={34} rx={4} fill="#a9c7e8" stroke={TINTA} strokeWidth={2.5} />)}
      {/* bandera */}
      <rect x={FX + 240} y={G - 470} width={8} height={270} fill="#5a4632" />
      <path d={`M${FX + 248},${G - 466} Q${FX + 300},${G - 480 + ondea} ${FX + 350},${G - 460} L${FX + 350},${G - 400} Q${FX + 300},${G - 420 + ondea} ${FX + 248},${G - 406} Z`} fill="#2f4f8f" stroke={TINTA} strokeWidth={3} />
      {/* muralla en talud */}
      <path d={`M${FX - 390},${G} L${FX - 330},${G - 200} L${FX + 330},${G - 200} L${FX + 390},${G} Z`} fill="#c8b48a" stroke={TINTA} strokeWidth={6} />
      <rect x={FX - 345} y={G - 222} width={690} height={26} rx={6} fill="#b39d72" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 4 }, (_, f) =>
        Array.from({ length: 9 }, (_, i) => (
          <rect key={`${f}-${i}`} x={FX - 330 + i * 74 + (f % 2) * 36 - f * 12} y={G - 180 + f * 44} width={60} height={30} rx={4} fill="none" stroke="#9c8862" strokeWidth={3} />
        )),
      )}
      {[-200, 0, 200].map((dx) => <rect key={dx} x={FX + dx - 14} y={G - 222} width={28} height={16} fill={TINTA} />)}
      {/* balas apiladas */}
      {[[FX + 430, 0], [FX + 456, 0], [FX + 482, 0], [FX + 443, -24], [FX + 469, -24], [FX + 456, -48]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={G + 8 + y} r={13} fill="#3b3b45" stroke={TINTA} strokeWidth={3} />
      ))}
    </g>
  );
};

/** Colina enemiga con cañón. */
const Colina: React.FC = () => {
  const t = useT();
  const disparos = [8.6, 9.7, 10.8];
  const retro = disparos.reduce((a, d) => a + (t > d && t < d + 0.25 ? (1 - (t - d) / 0.25) * 18 : 0), 0);
  return (
    <g>
      <path d={`M1980,${G + 10} Q2150,${G - 250} 2350,${G - 250} Q2560,${G - 250} 2800,${G + 10} Z`} fill="#86b96a" stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(${CX + retro},${G - 252})`}>
        <g transform="rotate(14)">
          <rect x={-130} y={-30} width={150} height={38} rx={16} fill="#3b3b45" stroke={TINTA} strokeWidth={5} />
          <rect x={-140} y={-34} width={18} height={46} rx={6} fill="#2b2b33" stroke={TINTA} strokeWidth={4} />
        </g>
        <circle cx={0} cy={0} r={34} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
        <circle cx={0} cy={0} r={8} fill={TINTA} />
        {[0, 60, 120].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 30} y2={Math.sin((a * Math.PI) / 180) * 30} stroke={TINTA} strokeWidth={4} transform={`rotate(${a})`} />)}
      </g>
      {disparos.map((d, i) => {
        const h = interpolate(t, [d, d + 0.6], [0, 1], clamp);
        if (t < d || h >= 1) return null;
        return <circle key={i} cx={CX - 150 - h * 40} cy={G - 300 - h * 30} r={20 + h * 60} fill="white" opacity={1 - h} />;
      })}
    </g>
  );
};

/** Balas que vuelan de la colina a la fortaleza (el "fuego enemigo"). */
const Balas: React.FC = () => {
  const t = useT();
  return (
    <g>
      {/* líneas de tiro */}
      {t > 8.4 && t < 12.6 && (
        <g opacity={interpolate(t, [8.4, 8.9, 12.2, 12.6], [0, 0.8, 0.8, 0], clamp)}>
          {[0, 1, 2].map((i) => (
            <line key={i} x1={CX - 150} y1={G - 290} x2={FX - 120 + i * 140} y2={G - 300 + i * 30} stroke="#e03131" strokeWidth={6} strokeDasharray="16 12" />
          ))}
        </g>
      )}
      {[8.6, 9.7, 10.8].map((d, i) => {
        const p = interpolate(t, [d, d + 1.1], [0, 1], clamp);
        if (t < d || t > d + 1.6) return null;
        const x0 = CX - 150, y0 = G - 300, x1 = FX + 220 - i * 150, y1 = G - 230;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 420;
        const polvo = interpolate(t, [d + 1.1, d + 1.6], [0, 1], clamp);
        return (
          <g key={i}>
            {p < 1 && <circle cx={x} cy={y} r={18} fill="#2b2b33" stroke={TINTA} strokeWidth={3} />}
            {polvo > 0 && polvo < 1 && <circle cx={x1} cy={y1} r={30 + polvo * 70} fill="#e9d8b8" opacity={1 - polvo} />}
          </g>
        );
      })}
    </g>
  );
};

const Escuela: React.FC = () => (
  <g>
    <rect x={1030} y={G - 380} width={560} height={380} fill="#efe2c6" stroke={TINTA} strokeWidth={5} />
    <path d={`M1010,${G - 380} L1310,${G - 500} L1610,${G - 380} Z`} fill="#6c7a93" stroke={TINTA} strokeWidth={5} />
    {Array.from({ length: 2 }, (_, f) =>
      Array.from({ length: 6 }, (_, i) => (
        <rect key={`${f}-${i}`} x={1060 + i * 88} y={G - 330 + f * 120} width={40} height={70} rx={18} fill="#a9c7e8" stroke={TINTA} strokeWidth={3} />
      )),
    )}
    <rect x={1150} y={G - 440} width={320} height={44} rx={8} fill="#2f4f8f" stroke={TINTA} strokeWidth={4} />
    <text x={1310} y={G - 408} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill="white">ÉCOLE DU GÉNIE</text>
  </g>
);

/** Mesa de dibujo de Monge, con su lámina. */
const Mesa: React.FC = () => {
  const t = useT();
  const brillo = interpolate(t, [17.0, 17.4, 19.6, 20.0], [0, 1, 1, 0], clamp);
  return (
    <g transform={`translate(${MX},${G + 30})`}>
      <rect x={-10} y={-150} width={20} height={150} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      <path d="M-60,0 L0,-120 L60,0" fill="none" stroke="#7a4a2a" strokeWidth={14} />
      <g transform="translate(0,-170) rotate(-12)">
        {brillo > 0 && <rect x={-150} y={-90} width={300} height={170} rx={20} fill="#ffd43b" opacity={brillo * 0.7} />}
        <rect x={-130} y={-70} width={260} height={130} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
        <rect x={-112} y={-56} width={224} height={104} fill="#fbf7ee" stroke={TINTA} strokeWidth={3} />
        <line x1={-100} y1={-4} x2={100} y2={-4} stroke={TINTA} strokeWidth={3} />
        <line x1={-20} y1={-40} x2={-20} y2={34} stroke="#adb5bd" strokeWidth={2} strokeDasharray="5 4" />
        <circle cx={-20} cy={-36} r={5} fill="#e8384f" /><circle cx={-20} cy={30} r={5} fill="#1c7ed6" />
        <path d="M30,-40 L80,-40 L80,-20 L30,-20 Z M30,10 L80,10 L80,36 L30,36 Z" fill="none" stroke="#1c7ed6" strokeWidth={3} />
      </g>
    </g>
  );
};

/** Montón de cálculos que crece (el método largo). */
const Calculos: React.FC = () => {
  const t = useT();
  const n = Math.floor(interpolate(t, [9.2, 12.0], [0, 14], clamp));
  const fuera = interpolate(t, [16.8, 17.4], [1, 0], clamp);
  if (n <= 0 || fuera <= 0) return null;
  const simbolos = ["x²", "√", "÷", "∑", "tg α", "π"];
  return (
    <g opacity={fuera}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${1130 + Math.sin(i * 2.1) * 10},${G + 40 - i * 16}) rotate(${Math.sin(i * 1.7) * 6})`}>
          <rect x={-70} y={-14} width={140} height={16} rx={3} fill="#fbf7ee" stroke={TINTA} strokeWidth={3} />
        </g>
      ))}
      {t > 9.6 && t < 12.8 && simbolos.map((s, i) => {
        const f = ((t - 9.6) * 0.6 + i / simbolos.length) % 1;
        return (
          <text key={i} x={1130 + Math.sin(i * 2.4) * 110} y={G - n * 16 - f * 260} textAnchor="middle" fontFamily="Rotulo" fontSize={52}
            fill="#e03131" opacity={Math.sin(Math.PI * f)}>{s}</text>
        );
      })}
    </g>
  );
};

/** Los dos planos de proyección, en perspectiva, con un punto P y sus proyecciones. */
const DosPlanos: React.FC = () => {
  const t = useT();
  const p = usePop(12.6);
  const pP = usePop(13.4), pP1 = usePop(15.0), pP2 = usePop(15.5);
  if (t < 12.6) return null;
  const P: [number, number] = [20, -200], P1: [number, number] = [20, 0], P2: [number, number] = [80, -260], F: [number, number] = [80, -60];
  const l1 = interpolate(t, [14.2, 14.9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const l2 = interpolate(t, [14.6, 15.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ref = interpolate(t, [15.6, 16.2], [0, 1], clamp);
  const Punto = ({ q, k, c, txt }: { q: [number, number]; k: number; c: string; txt: string }) => (
    <g transform={`translate(${q[0]},${q[1]}) scale(${k})`}>
      <circle r={15} fill={c} stroke={TINTA} strokeWidth={4} />
      <text x={22} y={-14} fontFamily="Rotulo" fontSize={44} fill={TINTA} stroke="white" strokeWidth={8} paintOrder="stroke">{txt}</text>
    </g>
  );
  return (
    <g transform={`translate(${DX},${DY}) scale(${p})`}>
      <path d="M-220,-60 L340,-60 L340,-400 L-220,-400 Z" fill="rgba(255,212,59,0.55)" stroke={TINTA} strokeWidth={5} />
      <path d="M-320,40 L240,40 L340,-60 L-220,-60 Z" fill="rgba(116,192,252,0.6)" stroke={TINTA} strokeWidth={5} />
      <line x1={-240} y1={-60} x2={360} y2={-60} stroke="#e03131" strokeWidth={7} />
      {ref > 0 && (
        <g opacity={ref}>
          <line x1={P1[0]} y1={P1[1]} x2={F[0]} y2={F[1]} stroke={TINTA} strokeWidth={3} strokeDasharray="8 7" />
          <line x1={P2[0]} y1={P2[1]} x2={F[0]} y2={F[1]} stroke={TINTA} strokeWidth={3} strokeDasharray="8 7" />
        </g>
      )}
      {l1 > 0 && <line x1={P[0]} y1={P[1]} x2={P[0] + (P1[0] - P[0]) * l1} y2={P[1] + (P1[1] - P[1]) * l1} stroke="#1c7ed6" strokeWidth={6} />}
      {l2 > 0 && <line x1={P[0]} y1={P[1]} x2={P[0] + (P2[0] - P[0]) * l2} y2={P[1] + (P2[1] - P[1]) * l2} stroke="#e8384f" strokeWidth={6} />}
      {t > 15.0 && <Punto q={P1} k={pP1} c="#1c7ed6" txt="P'" />}
      {t > 15.5 && <Punto q={P2} k={pP2} c="#e8384f" txt="P''" />}
      {t > 13.4 && <Punto q={P} k={pP * 1.2} c="#ffd43b" txt="P" />}
    </g>
  );
};

/** Sello de SECRETO MILITAR que cae sobre el método. */
const Sello: React.FC = () => {
  const t = useT();
  if (t < 20.2) return null;
  const p = interpolate(t, [20.2, 20.45], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const k = 2.4 - 1.4 * p;
  return (
    <g transform={`translate(${DX + 40},${DY - 200}) rotate(-12) scale(${k})`} opacity={p}>
      <rect x={-290} y={-70} width={580} height={130} rx={18} fill="rgba(255,255,255,0.85)" stroke="#c92a2a" strokeWidth={12} />
      <text x={0} y={22} textAnchor="middle" fontFamily="Rotulo" fontSize={72} fill="#c92a2a">SECRETO MILITAR</text>
      <g transform="translate(250,-80)">
        <path d="M-26,0 L-26,-26 A26,26 0 0 1 26,-26 L26,0" fill="none" stroke={TINTA} strokeWidth={10} />
        <rect x={-40} y={-4} width={80} height={64} rx={10} fill="#ffd43b" stroke={TINTA} strokeWidth={6} />
        <circle cx={0} cy={24} r={8} fill={TINTA} />
      </g>
    </g>
  );
};

/** Pizarra de París: geometría descriptiva, planta y alzado. */
const Pizarra: React.FC = () => {
  const t = useT();
  const ph = usePop(23.0);
  const pd = usePop(25.2);
  return (
    <g>
      <path d={`M${PX - 200},${G + 30} L${PX - 150},${G - 600} M${PX + 200},${G + 30} L${PX + 150},${G - 600}`} stroke="#7a4a2a" strokeWidth={16} />
      <rect x={PX - 270} y={G - 590} width={540} height={410} rx={10} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
      <rect x={PX - 252} y={G - 572} width={504} height={374} fill="#2f5d4a" />
      {t > 23.0 && (
        <text x={PX} y={G - 520} textAnchor="middle" fontFamily="Rotulo" fontSize={36 * ph} fill="white">GEOMETRÍA DESCRIPTIVA</text>
      )}
      {t > 25.2 && (
        <g opacity={Math.min(1, pd)}>
          <line x1={PX - 210} y1={G - 380} x2={PX + 210} y2={G - 380} stroke="white" strokeWidth={5} />
          <path d={`M${PX - 210},${G - 370} l30,0 M${PX + 180},${G - 370} l30,0`} stroke="white" strokeWidth={4} />
          <line x1={PX - 20} y1={G - 470} x2={PX - 20} y2={G - 270} stroke="white" strokeWidth={3} strokeDasharray="8 7" />
          <circle cx={PX - 20} cy={G - 470} r={11} fill="#ff8787" />
          <circle cx={PX - 20} cy={G - 270} r={11} fill="#74c0fc" />
          <text x={PX} y={G - 474} fontFamily="Rotulo" fontSize={40} fill="#ff8787">P''</text>
          <text x={PX} y={G - 252} fontFamily="Rotulo" fontSize={40} fill="#74c0fc">P'</text>
          <path d={`M${PX + 60},${G - 500} L${PX + 180},${G - 500} L${PX + 180},${G - 420} L${PX + 60},${G - 420} Z`} fill="none" stroke="#ff8787" strokeWidth={4} />
          <path d={`M${PX + 60},${G - 340} L${PX + 180},${G - 340} L${PX + 180},${G - 230} L${PX + 60},${G - 230} Z M${PX + 60},${G - 285} L${PX + 180},${G - 285}`} fill="none" stroke="#74c0fc" strokeWidth={4} />
        </g>
      )}
      <rect x={PX - 220} y={G - 200} width={440} height={16} fill="#8a5a3b" stroke={TINTA} strokeWidth={3} />
      <rect x={PX - 160} y={G - 210} width={40} height={10} rx={4} fill="white" />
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

const Mundo: React.FC = () => {
  const t = useT();
  const xMonge = tramos(t, [[21.4, 1450], [23.0, 1640]]);
  const xOfi = tramos(t, [[7.8, 820], [8.8, 1110]]);
  const xNina = tramos(t, [[29.2, -260], [30.4, 120]]);
  const mongeAnda = t > 21.4 && t < 23.0;
  const brazoMonge =
    t > 12.8 && t < 16.6 ? "señalar" : t > 17.0 && t < 18.2 ? "arriba" : t > 23.2 && t < 28.6 ? "señalar" : "abajo";
  const bocaMonge =
    (t > 12.8 && t < 16.4) || (t > 23.2 && t < 28.4) ? "hablando" : t > 8.8 && t < 12.2 ? "o" : "sonrisa";
  return (
    <g>
      {/* lejos: nubes y colinas */}
      <Nube x={150} y={420} e={1} /><Nube x={1150} y={300} e={0.8} /><Nube x={2250} y={460} e={1.1} />
      <path d={`M-400,${G} Q100,${G - 260} 600,${G - 150} Q1100,${G - 60} 1500,${G - 200} Q2000,${G - 330} 2500,${G - 160} Q2900,${G - 60} 3200,${G} Z`} fill="#b7d7a0" opacity={0.8} />
      <Escuela />
      <Colina />
      {/* suelo */}
      <rect x={-400} y={G} width={3600} height={1200} fill="url(#hierbaM)" />
      <path d={`M${MX - 300},${G} L${MX - 500},${G + 330} L${MX + 700},${G + 330} L${MX + 400},${G} Z`} fill="#e9cf9c" />
      <Fortaleza />
      {[-260, 1000, 2700].map((x, i) => <Arbol key={i} x={x} e={i % 2 ? 0.9 : 1.05} />)}
      {/* primer plano */}
      <rect x={-400} y={G + 330} width={3600} height={700} fill="#c9b79c" />
      {Array.from({ length: 60 }, (_, i) => (
        <rect key={i} x={-400 + (i % 30) * 120 + (Math.floor(i / 30) % 2) * 60} y={G + 350 + Math.floor(i / 30) * 60} width={104} height={44} rx={10} fill="#b4a184" />
      ))}
      {[1100, 1500, 2150, 2600].map((x, i) => (
        <g key={`s${i}`} transform={`translate(${x},${G + 335})`}>
          <rect x={-150} y={-70} width={300} height={74} rx={36} fill="#3f8a47" stroke={TINTA} strokeWidth={4} />
          {[-110, -60, -10, 40, 90].map((fx, j) => <circle key={j} cx={fx + 10} cy={-62 + (j % 2) * 10} r={10} fill={["#ff6b6b", "#ffd43b", "#f783ac"][j % 3]} stroke={TINTA} strokeWidth={2} />)}
        </g>
      ))}
      <Balas />
      <Mesa />
      <Calculos />
      <Pizarra />
      <DosPlanos />
      <Sello />
      {/* personajes */}
      {t > 7.8 && (
        <Personaje x={xOfi} y={G + 50} tipo="oficial" mira={1} andando={t < 8.8}
          brazo={t > 9.0 && t < 12.2 ? "señalar" : "abajo"}
          boca={t > 9.0 && t < 11.6 ? "hablando" : t > 17.8 && t < 20.0 ? "o" : "cerrada"} escala={1.1} />
      )}
      <Personaje x={xMonge} y={G + 40} tipo="monge" mira={t > 21.4 ? 1 : -1} andando={mongeAnda} brazo={brazoMonge} boca={bocaMonge} escala={1.1} />
      {t > 23.4 && (
        <>
          <Personaje x={2210} y={G + 70} tipo="obrero" mira={-1} brazo="abajo" boca={t > 25.4 ? "o" : "cerrada"} escala={0.85} aparece={23.4} />
          <Personaje x={2330} y={G + 80} tipo="ingeniero" mira={-1} brazo={t > 26 && t < 28 ? "señalar" : "abajo"} boca="sonrisa" escala={0.85} aparece={23.6} />
        </>
      )}
      {/* web: mesa con el portátil */}
      {t > 28.6 && (
        <g>
          <rect x={LX - 380} y={G + 205} width={760} height={30} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
          <rect x={LX - 340} y={G + 235} width={22} height={200} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
          <rect x={LX + 318} y={G + 235} width={22} height={200} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
        </g>
      )}
      <PortatilLamina x={LX} y={G + 170} escala={0.72} desde={28.9}>
        <text x={150} y={50} textAnchor="middle" fontFamily="Sans800" fontSize={18} fill="#2b2233">DIÉDRICO · punto P</text>
        <line x1={30} y1={190} x2={270} y2={190} stroke="#2b2233" strokeWidth={3} />
        <path d="M30,198 h24 M246,198 h24" stroke="#2b2233" strokeWidth={3} />
        <line x1={150} y1={100} x2={150} y2={290} stroke="#adb5bd" strokeWidth={1.5} strokeDasharray="5 4" />
        <circle cx={150} cy={110} r={6} fill="#e8384f" /><circle cx={150} cy={280} r={6} fill="#1c7ed6" />
        <text x={160} y={106} fontFamily="Sans800" fontSize={20} fill="#e8384f">P''</text>
        <text x={160} y={300} fontFamily="Sans800" fontSize={20} fill="#1c7ed6">P'</text>
      </PortatilLamina>
      {t > 29.2 && (
        <Personaje x={xNina} y={G + 200} tipo="nina" mira={1} andando={t < 30.4} brazo={t > 30.6 ? "señalar" : "abajo"}
          boca={t > 30.6 && t < 33 ? "hablando" : "sonrisa"} escala={0.95} />
      )}
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Titulo />
    <Etiqueta x={1130} y={700} texto="ESCUELA MILITAR" sub="Francia · siglo XVIII" desde={4.0} hasta={7.6} tam={44} />
    <Etiqueta x={1440} y={830} texto="GASPARD MONGE" sub="joven dibujante" desde={4.6} hasta={7.6} hacia={[1450, 1160]} color="#8ce99a" tam={52} />
    <Etiqueta x={1000} y={G - 640} texto="¿MUROS SEGUROS?" desde={8.4} hasta={12.2} hacia={[FX + 200, G - 215]} tam={80} />
    <Etiqueta x={2050} y={G - 560} texto="FUEGO ENEMIGO" desde={9.0} hasta={12.2} hacia={[CX - 60, G - 290]} color="#ff8787" tam={64} />
    <Etiqueta x={1250} y={G + 230} texto="CÁLCULOS LARGUÍSIMOS" desde={10.6} hasta={12.2} hacia={[1130, G - 140]} color="#ff8fab" tam={70} />
    <Etiqueta x={DX + 60} y={DY - 470} texto="PLANO VERTICAL" desde={12.9} hasta={16.8} color="#ffd43b" tam={44} />
    <Etiqueta x={DX - 80} y={DY + 120} texto="PLANO HORIZONTAL" desde={13.2} hasta={16.8} color="#74c0fc" tam={44} />
    <Etiqueta x={1450} y={G - 560} texto="¡RESUELTO!" desde={17.3} hasta={20.0} color="#8ce99a" tam={60} />
    <Bocadillo x={1150} y={G - 330} texto="¿Ya? ¡Imposible!" desde={18.0} hasta={20.0} cola={1} />
    <Etiqueta x={PX} y={G - 790} texto="PARÍS" sub="geometría descriptiva" desde={23.2} hasta={24.9} color="#8ce99a" tam={56} />
    <Etiqueta x={PX + 170} y={G - 640} texto="ALZADO" desde={25.6} hasta={28.4} hacia={[PX - 20, G - 470]} color="#ff8787" tam={52} />
    <Etiqueta x={PX + 210} y={G - 140} texto="PLANTA" desde={26.2} hasta={28.4} hacia={[PX - 20, G - 270]} color="#74c0fc" tam={52} />
    <Etiqueta x={PX - 150} y={G - 60} texto="LÍNEA DE TIERRA" desde={26.8} hasta={28.4} hacia={[PX - 120, G - 380]} color="#ffd43b" tam={40} />
    <Etiqueta x={560} y={980} texto="ejercicios de DIÉDRICO" desde={30.2} hasta={33.5} color="#ffd43b" tam={50} />
    <Etiqueta x={760} y={G + 330} texto="GRATIS" desde={31.4} hasta={33.5} color="#8ce99a" tam={56} />
  </g>
);

export const monge_secreto_diedrico: DefVideo = {
  id: "monge_secreto_diedrico",
  D: [0, 3.4, 7.8, 12.4, 17.0, 20.0, 25.0, 28.6, 33.5],
  destacar: ["diédrico", "secreto", "militar", "Monge", "fortaleza", "enemigo", "dibujando", "planos", "creyeron", "París", "geometría", "descriptiva", "planta", "alzado", "danidemiguel.com", "gratis"],
  fondo: (t) => {
    const c = interpolate(t, [28.6, 33.5], [0, 1], clamp);
    return `linear-gradient(rgb(${Math.round(142 + 40 * c)},${Math.round(201 - 10 * c)},${Math.round(240 - 30 * c)}), #fde9c4 72%)`;
  },
  camara,
  Mundo,
  defs: (
    <linearGradient id="hierbaM" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8fcf6a" /><stop offset="1" stopColor="#5aa548" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.3, "pop"], [3.4, "whoosh"], [4.0, "pop"], [4.6, "pop"],
    [7.8, "whoosh"], [8.4, "pop"], [8.6, "golpe"], [9.0, "pop"], [9.7, "golpe"], [10.8, "golpe"], [10.6, "pop"],
    [9.6, "tic", 0.5], [10.2, "tic", 0.5], [11.0, "tic", 0.5], [11.6, "tic", 0.5],
    [12.4, "whoosh"], [12.6, "pop"], [12.9, "pop", 0.6], [13.2, "pop", 0.6], [13.4, "ding"], [14.2, "whoosh", 0.5], [15.0, "pop"], [15.5, "pop"],
    [17.0, "whoosh"], [17.3, "ding"], [18.0, "pop"],
    [20.0, "whoosh", 0.6], [20.45, "golpe"], [21.6, "whoosh"], [23.0, "pop"], [23.2, "ding"], [23.4, "pop", 0.5],
    [25.0, "whoosh"], [25.2, "tic"], [25.6, "pop"], [26.2, "pop"], [26.8, "pop"],
    [28.6, "whoosh"], [28.9, "pop"], [30.2, "ding"], [31.4, "pop"],
  ],
  pasos: [[7.8, 8.8], [21.4, 23.0], [29.2, 30.4]],
};
