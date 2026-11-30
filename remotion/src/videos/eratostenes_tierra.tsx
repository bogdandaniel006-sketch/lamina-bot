import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 4.2 Eratóstenes, Biblioteca · 8.4 Siena: el sol llega al fondo del pozo
// 14.4 Alejandría: el palo hace sombra (7°) · 20 rayos paralelos → mismo ángulo en el centro (zoom out)
// 26 7° = 1/50 de vuelta · 30.2 ×50 la distancia · 34 resultado (ángulos entre paralelas) · 39.4 cierre
// El suelo es un arco de la Tierra de verdad: Siena arriba del todo y Alejandría 7,2° más a la izquierda.
const G = 1400;
const R = 11940; // radio de la Tierra en el dibujo (las ciudades quedan a 1.500 unidades)
const CX = 2100, CY = G + R; // centro de la Tierra (Siena justo encima)
const ALEJ = -7.2; // ángulo de Alejandría
const HP = 400; // altura del palo
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const rad = (g: number) => (g * Math.PI) / 180;
const enA = (a: number): [number, number] => [CX + R * Math.sin(rad(a)), CY - R * Math.cos(rad(a))];
const angDeX = (x: number) => (Math.asin((x - CX) / R) * 180) / Math.PI;
const [AX, AY] = enA(ALEJ);
// palo de Alejandría: punta y extremo de la sombra (los rayos bajan en vertical)
const PUNTA: [number, number] = [AX + HP * Math.sin(rad(ALEJ)), AY - HP * Math.cos(rad(ALEJ))];
const SOMBRA = HP * Math.tan(rad(-ALEJ));
const FIN_SOMBRA: [number, number] = [AX - SOMBRA * Math.cos(rad(ALEJ)), AY - SOMBRA * Math.sin(rad(ALEJ))];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

// cámara: [segundo, x, y, zoom]; el zoom se interpola en escala logarítmica
const K: [number, number, number, number][] = [
  [0, 1300, G - 782, 0.55], [3.8, 1290, G - 740, 0.58], [4.6, 620, G - 330, 1.0], [8.0, 600, G - 310, 1.05],
  [8.9, 2100, G - 450, 0.95], [13.6, 2100, G - 380, 1.12], [14.6, 640, G - 250, 1.25], [19.6, 640, G - 250, 1.3],
  [21.6, 1500, G + 3700, 0.108], [25.4, 1500, G + 3700, 0.104], [26.8, 2100, G + 10000, 0.04], [33.6, 2100, G + 10000, 0.039],
  [34.8, 760, G - 300, 1.05], [39.4, 760, G - 290, 1.1],
];
const camara = (t: number) => {
  const x = tramos(t, K.map(([a, b]) => [a, b] as [number, number]));
  const y = tramos(t, K.map(([a, , c]) => [a, c] as [number, number]));
  const s = Math.exp(tramos(t, K.map(([a, , , d]) => [a, Math.log(d)] as [number, number])));
  return { x, y, s };
};
const espacio = (t: number) => interpolate(t, [20.6, 21.8, 33.8, 34.6], [0, 1, 1, 0], clamp);

/** Coloca a sus hijos de pie sobre la Tierra en el ángulo `a` (grados). */
const Sobre: React.FC<{ a: number; dy?: number; children: React.ReactNode }> = ({ a, dy = 0, children }) => {
  const [x, y] = enA(a);
  return <g transform={`translate(${x},${y}) rotate(${a}) translate(0,${dy})`}>{children}</g>;
};

const Palmera: React.FC<{ e?: number; fase?: number }> = ({ e = 1, fase = 0 }) => {
  const t = useT();
  const r = Math.sin(t * 1.3 + fase) * 4;
  return (
    <g transform={`scale(${e})`}>
      <path d="M0,0 Q-14,-120 10,-260" fill="none" stroke="#8a5a32" strokeWidth={22} strokeLinecap="round" />
      <path d="M0,0 Q-14,-120 10,-260" fill="none" stroke={TINTA} strokeWidth={4} strokeDasharray="4 18" />
      <g transform={`translate(10,-260) rotate(${r})`}>
        {[-150, -110, -60, -20, 25, 70].map((a, i) => (
          <path key={i} transform={`rotate(${a})`} d="M0,0 Q60,-30 120,10 Q60,-10 0,0 Z" fill={i % 2 ? "#3f9b4a" : "#2f8040"} stroke={TINTA} strokeWidth={3} />
        ))}
      </g>
    </g>
  );
};

const Biblioteca: React.FC = () => (
  <g>
    <rect x={-240} y={-40} width={480} height={40} fill="#e9dcc0" stroke={TINTA} strokeWidth={5} />
    <rect x={-220} y={-260} width={440} height={220} fill="#f4ead4" stroke={TINTA} strokeWidth={5} />
    {[-180, -110, -40, 40, 110, 180].map((x) => (
      <g key={x}>
        <rect x={x - 16} y={-250} width={32} height={210} fill="#fffaf0" stroke={TINTA} strokeWidth={4} />
        <rect x={x - 24} y={-262} width={48} height={14} fill="#e9dcc0" stroke={TINTA} strokeWidth={3} />
      </g>
    ))}
    <rect x={-26} y={-150} width={52} height={110} rx={26} fill="#5c3d2e" stroke={TINTA} strokeWidth={4} />
    <path d="M-250,-262 L0,-370 L250,-262 Z" fill="#e9dcc0" stroke={TINTA} strokeWidth={5} />
    <text x={0} y={-290} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill={TINTA}>ΒΙΒΛΙΟΘΗΚΗ</text>
    {/* rollos */}
    {[-150, -75, 75, 150].map((x) => <ellipse key={x} cx={x} cy={-60} rx={14} ry={8} fill="#f3d9a4" stroke={TINTA} strokeWidth={3} />)}
  </g>
);

const Faro: React.FC = () => {
  const t = useT();
  const llama = 1 + Math.sin(t * 12) * 0.12;
  return (
    <g>
      <rect x={-110} y={-260} width={220} height={260} fill="#efe3c8" stroke={TINTA} strokeWidth={5} />
      <rect x={-75} y={-470} width={150} height={210} fill="#f4ead4" stroke={TINTA} strokeWidth={5} />
      <rect x={-45} y={-600} width={90} height={130} fill="#efe3c8" stroke={TINTA} strokeWidth={5} />
      {[-60, 0, 60].map((x) => <rect key={x} x={x - 12} y={-200} width={24} height={40} rx={10} fill="#5c3d2e" />)}
      <rect x={-14} y={-420} width={28} height={40} rx={12} fill="#5c3d2e" />
      <path d={`M0,${-600 - 90 * llama} Q40,-640 22,-600 L-22,-600 Q-40,-640 0,${-600 - 90 * llama} Z`} fill="#ff922b" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

const Camello: React.FC<{ andando: boolean }> = ({ andando }) => {
  const t = useT();
  const sw = andando ? Math.sin(t * 7) * 14 : 0;
  return (
    <g>
      {[-60, -30, 40, 70].map((x, i) => (
        <rect key={x} x={x - 8} y={-110} width={16} height={110} rx={7} fill="#c8955a" stroke={TINTA} strokeWidth={4} transform={`rotate(${i % 2 ? sw : -sw},${x},-110)`} />
      ))}
      <path d="M-90,-110 Q-90,-170 -40,-170 Q-20,-230 10,-170 Q30,-220 60,-170 Q100,-170 100,-110 Z" fill="#d9a66b" stroke={TINTA} strokeWidth={5} />
      <path d="M90,-140 Q130,-160 130,-230 L160,-230 Q165,-205 150,-200 Q150,-140 100,-110 Z" fill="#d9a66b" stroke={TINTA} strokeWidth={5} />
      <circle cx={146} cy={-218} r={5} fill={TINTA} />
      <path d="M-90,-130 q-20,20 -10,50" fill="none" stroke={TINTA} strokeWidth={5} />
    </g>
  );
};

/** Sol con cara, justo encima de Siena. */
const Sol: React.FC = () => {
  const t = useT();
  return (
    <g transform={`translate(${CX},${G - 1180})`}>
      {Array.from({ length: 14 }, (_, i) => <line key={i} transform={`rotate(${i * (360 / 14) + t * 15})`} x1={0} y1={-100} x2={0} y2={-140} stroke="#ffd43b" strokeWidth={12} strokeLinecap="round" />)}
      <circle r={85} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      <circle r={62} fill="#ffe57a" />
      <circle cx={-26} cy={-10} r={7} fill={TINTA} /><circle cx={22} cy={-10} r={7} fill={TINTA} />
      <path d="M-24,18 Q0,40 24,18" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

/** Rayos de sol verticales y paralelos que llegan hasta el suelo. */
const Rayos: React.FC<{ s: number }> = ({ s }) => {
  const t = useT();
  const a = interpolate(t, [8.9, 9.6], [0, 1], clamp);
  if (a <= 0) return null;
  const sw = Math.max(5, 3 / s);
  const fluye = -t * 300;
  const lista: React.ReactNode[] = [];
  for (let x = -700; x <= 3000; x += 170) {
    const ys = CY - Math.sqrt(R * R - (x - CX) * (x - CX));
    lista.push(<line key={x} x1={x} y1={G - 4200} x2={x} y2={ys} stroke="#ffe066" strokeWidth={sw} strokeDasharray={`${sw * 6} ${sw * 4}`} strokeDashoffset={fluye} opacity={0.55} />);
  }
  return <g opacity={a}>{lista}</g>;
};

/** Pozo de Siena en corte: el rayo llega al agua del fondo. */
const Pozo: React.FC = () => {
  const t = useT();
  const baja = interpolate(t, [10.2, 11.2], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const brillo = t > 11.2 ? 0.6 + 0.4 * Math.sin(t * 10) : 0;
  return (
    <g transform={`translate(${CX},${G})`}>
      <rect x={-60} y={0} width={120} height={380} fill="#3b2f2a" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-60} y1={60 + i * 55} x2={60} y2={60 + i * 55} stroke="#5c4a40" strokeWidth={4} />)}
      <rect x={-56} y={320} width={112} height={56} fill="#339af0" />
      <path d="M-110,0 L-110,-80 L-60,-80 L-60,0 Z M60,0 L60,-80 L110,-80 L110,0 Z" fill="#c9b18f" stroke={TINTA} strokeWidth={5} />
      {[-95, -75].map((x) => <line key={x} x1={x} y1={-80} x2={x} y2={0} stroke="#a58e6c" strokeWidth={3} />)}
      {baja > 0 && <rect x={-30} y={-1300} width={60} height={(1300 + 330) * baja} fill="#ffe066" opacity={0.75} />}
      {brillo > 0 && (
        <g transform="translate(0,330)" opacity={brillo}>
          {Array.from({ length: 8 }, (_, i) => <line key={i} transform={`rotate(${i * 45})`} x1={0} y1={14} x2={0} y2={48} stroke="white" strokeWidth={7} strokeLinecap="round" />)}
          <circle r={18} fill="white" />
        </g>
      )}
    </g>
  );
};

/** Palo de Alejandría con su sombra y el ángulo con el rayo. */
const PaloAlejandria: React.FC = () => {
  const t = useT();
  const crece = interpolate(t, [15.0, 16.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const angulo = pop(t, 17.4);
  return (
    <g>
      <Sobre a={ALEJ}>
        <path d={`M0,-4 L${-SOMBRA * crece},-4 L${-SOMBRA * crece},6 L0,6 Z`} fill="rgba(40,20,10,0.55)" />
        <rect x={-8} y={-HP} width={16} height={HP} rx={6} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
        <ellipse cx={0} cy={2} rx={30} ry={8} fill="#c9b18f" stroke={TINTA} strokeWidth={3} />
      </Sobre>
      {crece > 0 && <line x1={PUNTA[0]} y1={PUNTA[1] - 700} x2={FIN_SOMBRA[0]} y2={FIN_SOMBRA[1] + 2} stroke="#fab005" strokeWidth={8} strokeDasharray="22 12" opacity={crece} />}
      {angulo > 0 && (
        <path d={`M${PUNTA[0]},${PUNTA[1]} L${PUNTA[0]},${PUNTA[1] + 220 * angulo} A${220 * angulo},${220 * angulo} 0 0 0 ${PUNTA[0] + 220 * angulo * Math.sin(rad(-ALEJ))},${PUNTA[1] + 220 * angulo * Math.cos(rad(ALEJ))} Z`}
          fill="#ff922b" stroke={TINTA} strokeWidth={4} opacity={0.9} />
      )}
    </g>
  );
};

/** Geometría del zoom: radios al centro, ángulo en el centro, 1/50 y las 50 porciones. */
const Geometria: React.FC<{ s: number }> = ({ s }) => {
  const t = useT();
  const sw = 4 / s;
  const lineas = interpolate(t, [21.2, 22.2], [0, 1], clamp);
  const ang = pop(t, 23.4);
  const quesito = pop(t, 27.4);
  const nPorciones = Math.floor(interpolate(t, [30.8, 33.4], [1, 50], clamp));
  const distancia = interpolate(t, [30.2, 30.8], [0, 1], clamp);
  const fuera = interpolate(t, [33.9, 34.5], [1, 0], clamp);
  if (lineas <= 0 || fuera <= 0) return null;
  const porcion = (k: number, r: number) => {
    const a0 = rad(-97.2 + 7.2 * k), a1 = rad(-90 + 7.2 * k);
    return `M${CX},${CY} L${CX + r * Math.cos(a0)},${CY + r * Math.sin(a0)} A${r},${r} 0 0 1 ${CX + r * Math.cos(a1)},${CY + r * Math.sin(a1)} Z`;
  };
  return (
    <g opacity={fuera}>
      {t > 30.8 && Array.from({ length: nPorciones }, (_, k) => k === 0 ? null : (
        <path key={k} d={porcion(k, R - 30)} fill={k % 2 ? "#ff922b" : "#ffd43b"} opacity={0.6} stroke={TINTA} strokeWidth={sw * 0.6} />
      ))}
      {quesito > 0 && <path d={porcion(0, (R - 30) * quesito)} fill="#ffd43b" opacity={0.9} stroke={TINTA} strokeWidth={sw} />}
      {/* rayos paralelos destacados */}
      <line x1={CX} y1={G - 4200} x2={CX} y2={G - 4200 + (CY - G + 4200) * lineas} stroke="#fab005" strokeWidth={sw * 2.5} />
      <line x1={PUNTA[0]} y1={G - 4200} x2={PUNTA[0]} y2={G - 4200 + (FIN_SOMBRA[1] - G + 4200) * lineas} stroke="#fab005" strokeWidth={sw * 2.5} />
      {/* radio por Alejandría (prolonga el palo) */}
      <line x1={CX} y1={CY} x2={CX + (PUNTA[0] - CX) * lineas} y2={CY + (PUNTA[1] - CY) * lineas} stroke="#e03131" strokeWidth={sw * 2} strokeDasharray={`${sw * 8} ${sw * 5}`} />
      {ang > 0 && (
        <g>
          <path d={porcion(0, 3200 * ang)} fill="#ff922b" stroke={TINTA} strokeWidth={sw} />
          <path d={`M${PUNTA[0]},${PUNTA[1]} L${PUNTA[0]},${PUNTA[1] + 3200 * ang} A${3200 * ang},${3200 * ang} 0 0 0 ${PUNTA[0] + 3200 * ang * Math.sin(rad(-ALEJ))},${PUNTA[1] + 3200 * ang * Math.cos(rad(ALEJ))} Z`} fill="#ff922b" stroke={TINTA} strokeWidth={sw} />
        </g>
      )}
      {distancia > 0 && (
        <path d={`M${AX},${AY} A${R},${R} 0 0 1 ${CX},${G}`} fill="none" stroke="#e03131" strokeWidth={sw * 4 * distancia} strokeLinecap="round" />
      )}
      <circle cx={CX} cy={CY} r={sw * 4} fill={TINTA} />
    </g>
  );
};

const Estrellas: React.FC = () => {
  const t = useT();
  const a = espacio(t);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {Array.from({ length: 140 }, (_, i) => {
        const x = CX - 16000 + ((i * 7919) % 32000);
        const y = G - 14000 + ((i * 104729) % 52000);
        return <circle key={i} cx={x} cy={y} r={60 + (i % 4) * 40 + Math.sin(t * 3 + i) * 20} fill="white" />;
      })}
    </g>
  );
};

/** La Tierra: corteza de arena, Nilo, roca, manto y núcleo (se ven al alejar la cámara). */
const Tierra: React.FC<{ s: number }> = ({ s }) => {
  const t = useT();
  const nilo = (r: number, a0: number, a1: number) => {
    const [x0, y0] = [CX + r * Math.sin(rad(a0)), CY - r * Math.cos(rad(a0))];
    const [x1, y1] = [CX + r * Math.sin(rad(a1)), CY - r * Math.cos(rad(a1))];
    return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
  };
  const xBarco = -11 + ((t * 0.18) % 9);
  return (
    <g>
      <circle cx={CX} cy={CY} r={R} fill="#f0c987" stroke={TINTA} strokeWidth={Math.max(6, 3 / s)} />
      <circle cx={CX} cy={CY} r={R - 70} fill="#e3b36b" />
      <path d={nilo(R - 175, -14, 6)} fill="none" stroke={TINTA} strokeWidth={150} />
      <path d={nilo(R - 175, -14, 6)} fill="none" stroke="#4dabf7" strokeWidth={140} />
      <path d={nilo(R - 150, -14, 6)} fill="none" stroke="#a5d8ff" strokeWidth={10} strokeDasharray="60 90" strokeDashoffset={-t * 80} />
      <circle cx={CX} cy={CY} r={R - 260} fill="#d39a55" />
      <circle cx={CX} cy={CY} r={R - 600} fill="#b5703a" stroke={TINTA} strokeWidth={Math.max(6, 2 / s)} />
      <circle cx={CX} cy={CY} r={R * 0.55} fill="#f76707" stroke={TINTA} strokeWidth={Math.max(6, 2 / s)} />
      <circle cx={CX} cy={CY} r={R * 0.22} fill="#ffd43b" stroke={TINTA} strokeWidth={Math.max(6, 2 / s)} />
      {/* papiros en la orilla del Nilo y faluca */}
      {[-12.6, -11.2, -9.1, -5.6, -4.1, -2.2, 1.8, 3.4, 5.0].map((a, i) => (
        <Sobre key={i} a={a} dy={96}>
          {[-24, 0, 24].map((x) => <g key={x}><path d={`M${x},0 L${x * 1.6},-90`} stroke="#2f8040" strokeWidth={6} /><path d={`M${x * 1.6 - 18},-90 L${x * 1.6},-118 L${x * 1.6 + 18},-90 Z`} fill="#69b34c" stroke={TINTA} strokeWidth={3} /></g>)}
        </Sobre>
      ))}
      <Sobre a={xBarco} dy={110}>
        <path d="M-90,0 Q0,40 90,0 Z" fill="#8a5a32" stroke={TINTA} strokeWidth={5} />
        <path d="M0,-4 L0,-170 L80,-20 Z" fill="white" stroke={TINTA} strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={-180} stroke={TINTA} strokeWidth={5} />
      </Sobre>
    </g>
  );
};

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: 1 | -1 }> = ({ x, y, texto, desde, hasta, cola = 1 }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 30 + 80;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2} y={-58} width={w} height={106} rx={42} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d={`M${-20 * cola},44 L${-50 * cola},94 L${20 * cola},46`} fill="white" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-22 * cola - 10} y={32} width={50} height={18} fill="white" />
      <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={50} fill={TINTA}>{texto}</text>
    </g>
  );
};

/** Tarjeta final: dos paralelas cortadas por una secante, ángulos alternos iguales. */
const Alternos: React.FC = () => {
  const t = useT();
  const p = pop(t, 36.4);
  if (p <= 0) return null;
  return (
    <g transform={`translate(1030,${G - 520}) scale(${p})`}>
      <rect x={-190} y={-170} width={380} height={300} rx={24} fill="white" stroke={TINTA} strokeWidth={6} />
      <line x1={-90} y1={-140} x2={-90} y2={100} stroke="#fab005" strokeWidth={10} />
      <line x1={90} y1={-140} x2={90} y2={100} stroke="#fab005" strokeWidth={10} />
      <line x1={-150} y1={110} x2={150} y2={-150} stroke="#e03131" strokeWidth={7} />
      <path d="M-90,32 L-90,-18 A50,50 0 0 1 -52,0 Z" fill="#ff922b" stroke={TINTA} strokeWidth={3} transform="translate(0,0)" />
      <path d="M90,-124 L90,-74 A50,50 0 0 1 52,-92 Z" fill="#ff922b" stroke={TINTA} strokeWidth={3} />
      <text x={0} y={118} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill={TINTA}>ángulos alternos = iguales</text>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const { s } = camara(t);
  const xEra = tramos(t, [[4.8, 360], [6.6, 760]], Easing.inOut(Easing.quad));
  const aEra = angDeX(xEra);
  const xCam = tramos(t, [[0, 950], [4.2, 1450]], Easing.linear);
  const brazoEra = t > 34.2 ? "arriba" : t > 16.2 && t < 20 ? "señalar" : t > 6.8 && t < 8.4 ? "baston" : "abajo";
  return (
    <g>
      <Estrellas />
      {/* nubes */}
      {[[300, G - 900, 1], [1200, G - 1050, 0.8], [2600, G - 880, 1.1]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x + t * 10},${y}) scale(${e})`} opacity={1 - espacio(t)}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" /><ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" /><ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
        </g>
      ))}
      <Sol />
      <Rayos s={s} />
      {/* dunas lejanas medio enterradas */}
      {[[-300, 520, 190], [900, 620, 160], [1500, 520, 210], [2700, 600, 200]].map(([x, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={CY - Math.sqrt(R * R - (x - CX) ** 2) + 40} rx={rx} ry={ry} fill="#f5d9a0" stroke={TINTA} strokeWidth={4} />
      ))}
      <Tierra s={s} />
      {/* Alejandría */}
      <Sobre a={angDeX(-60)}><Faro /></Sobre>
      <Sobre a={angDeX(330)}><Biblioteca /></Sobre>
      <Sobre a={angDeX(-260)}><Palmera e={0.9} fase={1} /></Sobre>
      <Sobre a={angDeX(980)}><Palmera fase={2} /></Sobre>
      <PaloAlejandria />
      {/* caravana por el desierto */}
      <Sobre a={angDeX(xCam)}><Camello andando={t < 4.2} /></Sobre>
      <Sobre a={angDeX(xCam - 170)}><Personaje x={0} y={0} tipo="egipcio" mira={1} andando={t < 4.2} escala={0.85} /></Sobre>
      {/* Siena */}
      <Sobre a={angDeX(1760)}><Palmera e={1.1} /></Sobre>
      <Sobre a={angDeX(2480)}><Palmera fase={3} /></Sobre>
      <Sobre a={angDeX(2640)}><Palmera e={0.85} fase={4} /></Sobre>
      <Sobre a={angDeX(2300)}>
        <rect x={-8} y={-HP} width={16} height={HP} rx={6} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
        <ellipse cx={0} cy={2} rx={30} ry={8} fill="#c9b18f" stroke={TINTA} strokeWidth={3} />
      </Sobre>
      <Pozo />
      <Personaje x={1930} y={G} tipo="egipcio" mira={1} brazo={t > 11.4 && t < 14.2 ? "señalar" : "abajo"} boca={t > 11.4 && t < 14.2 ? "o" : "sonrisa"} escala={1.05} />
      <Sobre a={aEra}>
        <Personaje x={0} y={0} tipo="tales" mira={t > 6.7 ? -1 : 1} andando={t > 4.8 && t < 6.6} brazo={brazoEra} boca={(t > 16.6 && t < 19.5) || t > 34.4 ? "hablando" : "sonrisa"} escala={1.1} />
      </Sobre>
      <Geometria s={s} />
      <Alternos />
      <Rotulos s={s} />
    </g>
  );
};

const Rotulos: React.FC<{ s: number }> = () => (
  <g>
    <Etiqueta x={AX} y={G - 760} texto="ALEJANDRÍA" desde={0.8} hasta={4.1} hacia={[AX, AY - 60]} tam={48} />
    <Etiqueta x={CX} y={G - 760} texto="SIENA" desde={1.4} hasta={4.1} hacia={[CX, G - 90]} tam={48} />
    <Etiqueta x={1350} y={G + 260} texto="¿con un palo?" desde={2.6} hasta={4.1} tam={52} color="#ff8fab" />
    <Etiqueta x={560} y={G - 690} texto="ERATÓSTENES" sub="director de la Biblioteca" desde={5.6} hasta={8.3} hacia={[760, G - 200]} tam={48} />
    <Bocadillo x={900} y={G - 420} texto="¡Hola!" desde={6.8} hasta={8.3} cola={-1} />
    <Etiqueta x={CX} y={G - 820} texto="SIENA" sub="hoy Asuán" desde={9.0} hasta={14.3} tam={52} />
    <Etiqueta x={CX - 250} y={G + 330} texto="MEDIODÍA · SOLSTICIO" sub="de verano" desde={9.6} hasta={14.3} tam={44} color="#ffc078" />
    <Etiqueta x={2420} y={G - 560} texto="sin sombra" desde={11.6} hasta={14.3} hacia={[2300, G - 10]} tam={40} color="#8ce99a" />
    <Bocadillo x={1930} y={G - 400} texto="¡Al fondo!" desde={11.4} hasta={14.2} cola={1} />
    <Etiqueta x={AX - 20} y={G - 520} texto="¡SÍ HAY SOMBRA!" desde={16.0} hasta={19.9} tam={40} color="#ffc078" />
    <Etiqueta x={AX + 290} y={G - 360} texto="≈ 7,2°" desde={17.8} hasta={19.9} hacia={[PUNTA[0] + 12, PUNTA[1] + 160]} tam={58} />
    <Etiqueta x={-200} y={G + 900} texto="RAYOS PARALELOS" desde={21.8} hasta={25.9} tam={430} hacia={[PUNTA[0], G - 300]} />
    <Etiqueta x={2100} y={G + 6200} texto="mismo ángulo" sub="7,2°" desde={23.6} hasta={25.9} tam={420} color="#ff922b" hacia={[2010, G + 9300]} />
    <Etiqueta x={2100} y={G + 9500} texto="1/50 de vuelta" sub="360° ÷ 50 = 7,2°" desde={27.6} hasta={30.1} tam={1100} />
    <Etiqueta x={2100} y={G + 9500} texto="distancia × 50" sub="5.000 estadios × 50 = 250.000" desde={31.0} hasta={34.0} tam={1050} color="#8ce99a" />
    <Etiqueta x={570} y={G - 640} texto="¡LA TIERRA ENTERA!" sub="muy cerca del valor real" desde={34.8} hasta={39.4} tam={48} />
  </g>
);

export const eratostenes_tierra: DefVideo = {
  id: "eratostenes_tierra",
  D: [0, 4.2, 8.4, 14.4, 20.0, 26.0, 30.2, 34.0, 39.4],
  destacar: ["2.200", "Tierra", "palo", "Eratóstenes", "Alejandría", "Siena", "solsticio", "pozos", "sombra", "siete", "paralelos", "centro", "cincuentava", "cincuenta", "paralelas"],
  fondo: (t) => {
    const e = espacio(t);
    const mezcla = (a: number[], b: number[]) => a.map((v, i) => Math.round(v + (b[i] - v) * e));
    const [r1, g1, b1] = mezcla([120, 196, 240], [14, 16, 40]);
    const [r2, g2, b2] = mezcla([253, 233, 196], [36, 30, 70]);
    return `linear-gradient(rgb(${r1},${g1},${b1}), rgb(${r2},${g2},${b2}) 75%)`;
  },
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.8, "pop"], [1.4, "pop"], [2.6, "pop"],
    [4.2, "whoosh"], [5.6, "pop"], [6.8, "pop"],
    [8.4, "whoosh"], [9.0, "pop"], [9.6, "pop", 0.6], [10.2, "whoosh", 0.6], [11.2, "ding"], [11.4, "pop"], [11.6, "pop", 0.6],
    [14.4, "whoosh"], [15.0, "tic"], [16.0, "pop"], [17.4, "tic"], [17.8, "ding"],
    [20.0, "whoosh"], [21.2, "whoosh", 0.6], [21.8, "pop"], [23.4, "tic"], [23.6, "ding"],
    [26.0, "whoosh"], [27.4, "pop"], [27.6, "ding"],
    [30.2, "whoosh", 0.6], [30.8, "tic"], [31.3, "tic"], [31.8, "tic"], [32.3, "tic"], [32.8, "tic"], [33.3, "tic"], [31.0, "pop"], [33.4, "ding"],
    [34.0, "whoosh"], [34.8, "pop"], [36.4, "pop"], [37.2, "ding", 0.6],
  ],
  pasos: [[4.8, 6.6]],
};
