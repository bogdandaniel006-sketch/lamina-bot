import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, EtiquetaV3, FUENTE_V3, PersonajeV3, PildoraV3, PortatilV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// DATO CURIOSO v3 (domingo): por qué los planos de antes eran azules (cianotipia, John Herschel, 1842; «blueprint»).
// Escenario: museo luminoso de arquitectura (paredes azul clarísimo, pilastras blancas, suelo de baldosas, cordones
// azules). La profe hace de guía y Nora, de visitante, pregunta. Final conectado con la web (mesa de dibujo online).
// Frases (diseño): 0 gancho (plano azul enmarcado + pancarta-título) · 5.0 copias a mano (original y copia que se
// dibuja línea a línea) · 9.6 1842 Herschel, cianotipia: el papel se vuelve azul con la luz · 17.4 dibujo en papel
// transparente encima, al sol (caballete junto al ventanal) · 22.4 las líneas tapan la luz → al lavarlo, blancas sobre
// azul · 27.4 pared de planos azules (alzado, planta, perfil) + «blueprint» · 34.4 web (portátil) · 41.4 comenta · 45.2
const G = 1400; // suelo (pies)
const Z1 = 1400; // plano enmarcado
const Z2 = 2900; // copias a mano
const Z3 = 4400; // Herschel
const Z4 = 5900; // caballete al sol
const Z5 = 7500; // pared de planos
const Z6 = 9100; // zona de práctica (portátil)
const FIN = 10600;
const T = V3.tinta;
const AZUL_PLANO = "#1663b0"; // azul de plano (cianotipia)
const SENSIBLE = "#dfe6a2"; // papel sensibilizado (amarillo verdoso)
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);
const mezcla = (c1: string, c2: string, k: number) => {
  const a = [1, 3, 5].map((i) => parseInt(c1.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(c2.slice(i, i + 2), 16));
  return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("");
};

type S4 = [number, number, number, number];
// Casa sencilla: alzado encima de la línea de suelo (y = 0) y planta debajo (sistema europeo: la fachada, con la puerta,
// queda en el lado de la planta más alejado del alzado). Coordenadas locales: x -260…260, y -380…320.
const ALZADO: S4[] = [
  [-260, 0, 260, 0],
  [-200, 0, -200, -240], [200, 0, 200, -240], [-200, -240, 200, -240],
  [-230, -240, 0, -380], [0, -380, 230, -240],
  [-40, 0, -40, -140], [-40, -140, 40, -140], [40, -140, 40, 0],
  [-160, -180, -80, -180], [-80, -180, -80, -110], [-80, -110, -160, -110], [-160, -110, -160, -180],
  [80, -180, 160, -180], [160, -180, 160, -110], [160, -110, 80, -110], [80, -110, 80, -180],
];
const PLANTA: S4[] = [
  [-200, 60, 200, 60], [200, 60, 200, 320], [-200, 60, -200, 320],
  [-200, 320, -40, 320], [40, 320, 200, 320],
  [-160, 306, -80, 306], [80, 306, 160, 306],
  [40, 60, 40, 220],
];
const CASA = [...ALZADO, ...PLANTA];
// Perfil (vista lateral): el caballete del tejado va de delante atrás, así que de lado se ve un rectángulo de tejado.
const PERFIL: S4[] = [
  [-180, 0, 180, 0], [-130, 0, -130, -240], [130, 0, 130, -240], [-130, -240, 130, -240],
  [-150, -240, -150, -380], [150, -240, 150, -380], [-150, -380, 150, -380], [-150, -240, 150, -240],
];

/** Dibujo de segmentos; con `p` < 1 se va trazando línea a línea (y devuelve la punta para la pluma). */
const Lineas: React.FC<{ segs: S4[]; color: string; w?: number; p?: number; esc?: number }> = ({ segs, color, w = 6, p = 1, esc = 1 }) => {
  const n = segs.length * p;
  return (
    <g transform={`scale(${esc})`}>
      {segs.map(([x1, y1, x2, y2], i) => {
        const k = Math.max(0, Math.min(1, n - i));
        if (k <= 0) return null;
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={color} strokeWidth={w / esc} strokeLinecap="round" />;
      })}
    </g>
  );
};
const punta = (segs: S4[], p: number, esc: number): [number, number] => {
  const n = segs.length * p;
  const i = Math.min(segs.length - 1, Math.floor(n));
  const k = Math.max(0, Math.min(1, n - i));
  const [x1, y1, x2, y2] = segs[i];
  return [(x1 + (x2 - x1) * k) * esc, (y1 + (y2 - y1) * k) * esc];
};

/** Hoja de plano azul (líneas blancas y cuadrícula suave), con cajetín. Centro (cx, cy). */
const HojaAzul: React.FC<{ cx: number; cy: number; w: number; h: number; segs: S4[]; esc: number; dy?: number; rotulo?: string; k?: number }> = ({ cx, cy, w, h, segs, esc, dy = 0, rotulo, k = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${cx},${cy + (1 - k) * 40})`} opacity={Math.min(1, k)}>
      <rect x={-w / 2} y={-h / 2 + 12} width={w} height={h} rx={6} fill="rgba(20,33,61,0.14)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={AZUL_PLANO} />
      {Array.from({ length: Math.floor(w / 50) }, (_, i) => <line key={`a${i}`} x1={-w / 2 + 25 + i * 50} y1={-h / 2} x2={-w / 2 + 25 + i * 50} y2={h / 2} stroke="white" strokeOpacity={0.08} strokeWidth={2} />)}
      {Array.from({ length: Math.floor(h / 50) }, (_, i) => <line key={`b${i}`} x1={-w / 2} y1={-h / 2 + 25 + i * 50} x2={w / 2} y2={-h / 2 + 25 + i * 50} stroke="white" strokeOpacity={0.08} strokeWidth={2} />)}
      <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} fill="none" stroke="white" strokeOpacity={0.7} strokeWidth={3} />
      <g transform={`translate(0,${dy})`}><Lineas segs={segs} color="white" w={5} esc={esc} /></g>
      {rotulo && (
        <g>
          <rect x={w / 2 - 16 - rotulo.length * 17 - 40} y={h / 2 - 16 - 54} width={rotulo.length * 17 + 40} height={54} fill="none" stroke="white" strokeOpacity={0.8} strokeWidth={3} />
          <text x={w / 2 - 16 - 20} y={h / 2 - 16 - 17} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill="white">{rotulo}</text>
        </g>
      )}
    </g>
  );
};

/** Hoja de papel blanco (tinta oscura). */
const HojaPapel: React.FC<{ cx: number; cy: number; w: number; h: number; esc: number; dy?: number; p?: number; pluma?: boolean }> = ({ cx, cy, w, h, esc, dy = 0, p = 1, pluma }) => {
  const [px, py] = punta(CASA, Math.max(0.001, p), esc);
  return (
    <g transform={`translate(${cx},${cy})`}>
      <rect x={-w / 2} y={-h / 2 + 12} width={w} height={h} rx={6} fill="rgba(20,33,61,0.12)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#fdfcf7" stroke={V3.linea} strokeWidth={3} />
      <g transform={`translate(0,${dy})`}>
        <Lineas segs={CASA} color={T} w={5} esc={esc} p={p} />
        {pluma && p > 0 && p < 1 && (
          <g transform={`translate(${px},${py}) rotate(35)`}>
            <rect x={-10} y={-150} width={20} height={120} rx={8} fill={V3.azulOscuro} />
            <path d="M-10,-30 L0,0 L10,-30 Z" fill="#c9d3e0" />
          </g>
        )}
      </g>
    </g>
  );
};

/** Pilastra blanca del museo. */
const Pilastra: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 60} y={60} width={120} height={G - 120} fill="white" />
    <rect x={x - 80} y={40} width={160} height={40} rx={8} fill="white" />
    <rect x={x - 46} y={90} width={10} height={G - 200} fill="#eef4fb" />
    <rect x={x + 36} y={90} width={10} height={G - 200} fill="#eef4fb" />
  </g>
);

/** Cordón azul entre dos postes (delante de cada pieza del museo). */
const Cordon: React.FC<{ x1: number; x2: number }> = ({ x1, x2 }) => (
  <g>
    <path d={`M${x1},${G - 170} Q${(x1 + x2) / 2},${G - 90} ${x2},${G - 170}`} fill="none" stroke={V3.azul} strokeWidth={14} strokeLinecap="round" />
    {[x1, x2].map((x) => (
      <g key={x}>
        <rect x={x - 9} y={G - 190} width={18} height={180} rx={9} fill="#b9c7d8" />
        <circle cx={x} cy={G - 196} r={16} fill="#c9d3e0" />
        <ellipse cx={x} cy={G - 10} rx={44} ry={12} fill="#b9c7d8" />
      </g>
    ))}
  </g>
);

/** Planta en maceta blanca. */
const Planta: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${G})`}>
      <g transform={`rotate(${Math.sin(t * 1.1 + x) * 2})`}>
        {[-35, -10, 15, 38].map((a, i) => <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 110} cy={-250 - Math.cos((a * Math.PI) / 180) * 50} rx={32} ry={100} fill={i % 2 ? "#5fb8a5" : "#7cc9b4"} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 110} ${-250})`} />)}
      </g>
      <path d="M-80,-170 L80,-170 L64,0 L-64,0 Z" fill="white" />
      <rect x={-90} y={-188} width={180} height={30} rx={12} fill="#eef4fb" />
    </g>
  );
};

/** Escenario: museo luminoso de arquitectura. */
const Museo: React.FC = () => {
  const t = useT();
  return (
    <g>
      <rect x={-1400} y={-1600} width={14000} height={G + 1600} fill="#eaf4fe" />
      <rect x={-1400} y={-1600} width={14000} height={1640} fill="#f3f9ff" />
      {/* haces de luz de la claraboya */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = -600 + i * 820 + Math.sin(t * 0.3 + i) * 10;
        return <path key={i} d={`M${x},-600 L${x + 180},-600 L${x + 520},${G - 100} L${x + 260},${G - 100} Z`} fill="white" opacity={0.35} />;
      })}
      <rect x={-1400} y={30} width={14000} height={26} fill="white" />
      {[2150, 3650, 5150, 6700, 8300, 9850].map((x) => <Pilastra key={x} x={x} />)}
      {/* zócalo */}
      <rect x={-1400} y={G - 170} width={14000} height={110} fill="white" />
      <rect x={-1400} y={G - 180} width={14000} height={12} fill="#d6e6f7" />
      {/* suelo de baldosas */}
      <rect x={-1400} y={G - 60} width={14000} height={1800} fill="#d9e7f5" />
      {Array.from({ length: 8 }, (_, f) => Array.from({ length: 64 }, (_, c) => ((c + f) % 2 === 0 ? <rect key={`${f}-${c}`} x={-1400 + c * 220} y={G - 60 + f * 220} width={220} height={220} fill="#d1e1f2" /> : null)))}
      <rect x={-1400} y={G - 60} width={14000} height={10} fill="#c3d6ea" />
      <Planta x={Z1 - 820} />
      <Planta x={Z3 + 790} />
      <Planta x={Z6 + 760} />
      <Planta x={FIN + 760} />
    </g>
  );
};

/** Pancarta-título colgada del techo (segundo 0). */
const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(0, 14);
  const sube = interpolate(t, [4.3, 4.9], [0, 1], { ...clamp, easing: (x) => x * x });
  if (sube >= 1) return null;
  const y = 340 - sube * 1200;
  return (
    <g transform={`translate(${Z1},${y}) rotate(${Math.sin(t * 1.6) * 0.8}) scale(${0.9 + 0.1 * p})`}>
      <line x1={-520} y1={-900} x2={-520} y2={-250} stroke="#b9c7d8" strokeWidth={8} />
      <line x1={520} y1={-900} x2={520} y2={-250} stroke="#b9c7d8" strokeWidth={8} />
      <rect x={-680} y={-250 + 16} width={1360} height={520} rx={40} fill="rgba(20,33,61,0.14)" />
      <rect x={-680} y={-250} width={1360} height={520} rx={40} fill="white" stroke={V3.linea} strokeWidth={4} />
      <rect x={-680} y={-250} width={1360} height={26} rx={13} fill={V3.azul} />
      <rect x={-200} y={-190} width={400} height={64} rx={32} fill={V3.azulClaro} />
      <text x={0} y={-146} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={38} fill={V3.azul}>DATO CURIOSO</text>
      <text x={0} y={-10} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={112} letterSpacing={-2} fill={T}>¿Por qué los planos</text>
      <text x={0} y={120} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={112} letterSpacing={-2} fill={T}>eran <tspan fill={AZUL_PLANO}>azules</tspan>?</text>
      <rect x={-120} y={170} width={240} height={14} rx={7} fill={V3.azulMedio} />
    </g>
  );
};

/** Zona 1: gran plano azul enmarcado. */
const Zona1: React.FC = () => (
  <g>
    <rect x={Z1 - 474} y={640 - 404 + 14} width={948} height={808} rx={18} fill="rgba(20,33,61,0.12)" />
    <rect x={Z1 - 474} y={640 - 404} width={948} height={808} rx={18} fill="white" />
    <HojaAzul cx={Z1} cy={640} w={900} h={760} segs={CASA} esc={0.86} dy={26} rotulo="CASA · ALZADO Y PLANTA" />
    <Cordon x1={Z1 - 270} x2={Z1 + 270} />
  </g>
);

/** Zona 2: original y copia hecha a mano, con un reloj que corre. */
const Zona2: React.FC = () => {
  const t = useT();
  const p = crece(t, 6.0, 9.3);
  const ang = Math.max(0, t - 5.8) * 260;
  return (
    <g>
      <rect x={Z2 - 600} y={330} width={1200} height={660} rx={24} fill="white" opacity={0.7} />
      <HojaPapel cx={Z2 - 290} cy={660} w={460} h={580} esc={0.66} dy={10} />
      <HojaPapel cx={Z2 + 290} cy={660} w={460} h={580} esc={0.66} dy={10} p={p} pluma />
      <PildoraV3 x={Z2 - 290} y={300} texto="Original" desde={5.6} tam={34} fondo={V3.azulClaro} color={V3.azul} />
      <PildoraV3 x={Z2 + 290} y={300} texto="Copia" desde={5.9} tam={34} />
      <g transform={`translate(${Z2},230)`}>
        <circle r={62} fill="white" stroke={V3.azul} strokeWidth={10} />
        <path d={`M0,0 L${Math.sin((ang * Math.PI) / 180) * 42},${-Math.cos((ang * Math.PI) / 180) * 42}`} stroke={T} strokeWidth={7} strokeLinecap="round" />
        <path d={`M0,0 L${Math.sin((ang * Math.PI) / 2160) * 28},${-Math.cos((ang * Math.PI) / 2160) * 28}`} stroke={T} strokeWidth={9} strokeLinecap="round" />
      </g>
      <Cordon x1={Z2 - 270} x2={Z2 + 270} />
    </g>
  );
};

/** Zona 3: cartela de Herschel, frasco de sales de hierro y una hoja que se vuelve azul con el sol. */
const Zona3: React.FC = () => {
  const t = useT();
  const sol = usePop(14.6, 12);
  const azul = crece(t, 15.0, 16.6);
  const frasco = usePop(13.0, 12);
  return (
    <g>
      <TarjetaV3 x={Z3 - 250} y={560} w={560} h={440} desde={10.6}>
        <text x={0} y={-80} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={130} fill={V3.azul}>1842</text>
        <rect x={-200} y={-30} width={400} height={6} rx={3} fill={V3.linea} />
        <text x={0} y={50} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={54} fill={T}>John Herschel</text>
        <text x={0} y={120} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={38} fill={V3.gris}>inventa la cianotipia</text>
      </TarjetaV3>
      {/* hoja sensible en la pared */}
      <g transform={`translate(${Z3 + 280},560)`}>
        <rect x={-170} y={-220 + 12} width={340} height={440} rx={6} fill="rgba(20,33,61,0.12)" />
        <rect x={-170} y={-220} width={340} height={440} rx={6} fill={mezcla(SENSIBLE, AZUL_PLANO, azul)} />
        <rect x={-170} y={-220} width={340} height={440} rx={6} fill="none" stroke="white" strokeWidth={8} />
      </g>
      {sol > 0 && (
        <g transform={`translate(${Z3 + 280},250) scale(${sol})`}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + t * 0.6;
            return <line key={i} x1={Math.cos(a) * 80} y1={Math.sin(a) * 80} x2={Math.cos(a) * 118} y2={Math.sin(a) * 118} stroke="#ffc94d" strokeWidth={12} strokeLinecap="round" />;
          })}
          <circle r={62} fill="#ffd43b" />
        </g>
      )}
      {sol > 0 && <path d={`M${Z3 + 220},330 L${Z3 + 340},330 L${Z3 + 450},340 L${Z3 + 110},340 Z`} fill="#fff3bf" opacity={0.5 * sol} />}
      {/* peana con el frasco */}
      <rect x={Z3 + 210} y={980} width={140} height={G - 980 - 40} rx={10} fill="white" />
      <rect x={Z3 + 196} y={966} width={168} height={28} rx={10} fill="#eef4fb" />
      {frasco > 0 && (
        <g transform={`translate(${Z3 + 280},966) scale(${frasco})`}>
          <rect x={-46} y={-150} width={92} height={150} rx={22} fill="#cfe8fd" opacity={0.9} />
          <rect x={-46} y={-80} width={92} height={80} rx={20} fill="#9cc93f" opacity={0.75} />
          <rect x={-26} y={-182} width={52} height={36} rx={8} fill={V3.azulOscuro} />
          <rect x={-36} y={-128} width={72} height={40} rx={8} fill="white" />
          <text y={-98} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={28} fill={T}>Fe</text>
        </g>
      )}
      <Cordon x1={Z3 - 270} x2={Z3 + 150} />
    </g>
  );
};

/** Zona 4: ventanal con sol y caballete con el marco de copia (papel sensible + dibujo transparente + cristal). */
const Zona4: React.FC = () => {
  const t = useT();
  const cx = Z4 + 60, cy = 720, w = 600, h = 760;
  const baja = crece(t, 18.6, 19.4); // el dibujo transparente baja sobre el papel
  const cristal = crece(t, 19.6, 20.0) * (1 - crece(t, 24.2, 24.5));
  const rayos = crece(t, 20.0, 20.5) * (1 - crece(t, 23.8, 24.3));
  const expone = crece(t, 20.2, 22.2);
  const levanta = crece(t, 24.4, 24.9);
  const lava = crece(t, 24.9, 25.8);
  const ondas = t > 24.9 && t < 26.2 ? 1 - crece(t, 25.8, 26.2) : 0;
  const fondoHoja = mezcla(SENSIBLE, mezcla("#5f86b8", AZUL_PLANO, lava), expone);
  const colorLineas = mezcla(SENSIBLE, "#ffffff", lava);
  const yVeg = cy - (1 - baja) * 900 - levanta * 900;
  const sol = Math.sin(t * 0.8);
  return (
    <g>
      {/* ventanal con sol */}
      <g>
        <rect x={Z4 - 760} y={120} width={440} height={560} rx={24} fill="white" />
        <rect x={Z4 - 736} y={144} width={392} height={512} rx={12} fill="#cfe8fd" />
        <circle cx={Z4 - 580} cy={300} r={70} fill="#ffd43b" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + t * 0.4;
          return <line key={i} x1={Z4 - 580 + Math.cos(a) * 88} y1={300 + Math.sin(a) * 88} x2={Z4 - 580 + Math.cos(a) * 118} y2={300 + Math.sin(a) * 118} stroke="#ffc94d" strokeWidth={10} strokeLinecap="round" />;
        })}
        <path d={`M${Z4 - 736},600 q100,-70 200,-14 q100,-50 192,10 v60 h-392 Z`} fill="#a9d3f7" />
        <rect x={Z4 - 548} y={144} width={16} height={512} fill="white" />
        <rect x={Z4 - 736} y={400} width={392} height={16} fill="white" />
      </g>
      {rayos > 0 && (
        <path d={`M${Z4 - 520},230 L${Z4 - 400},480 L${cx + w / 2},${cy + h / 2} L${cx - w / 2},${cy - h / 2} Z`} fill="#fff3bf" opacity={(0.45 + 0.08 * sol) * rayos} />
      )}
      {/* caballete */}
      <path d={`M${cx - 200},${cy + h / 2} L${cx - 300},${G - 20} M${cx + 200},${cy + h / 2} L${cx + 300},${G - 20} M${cx},${cy} L${cx},${G - 40}`} stroke="#b9c7d8" strokeWidth={26} strokeLinecap="round" />
      <rect x={cx - w / 2 - 30} y={cy - h / 2 - 30} width={w + 60} height={h + 60} rx={18} fill={V3.azul} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill={fondoHoja} />
      {/* bajo las líneas del dibujo el papel no recibe luz */}
      <g transform={`translate(${cx},${cy + 30})`}><Lineas segs={CASA} color={colorLineas} w={8} esc={0.9} /></g>
      {ondas > 0 && (
        <g opacity={ondas}>
          <clipPath id="hojaZ4"><rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} /></clipPath>
          <g clipPath="url(#hojaZ4)">
            {Array.from({ length: 7 }, (_, i) => {
              const yy = cy - h / 2 + ((i * 130 + (t - 24.9) * 420) % (h + 120)) - 60;
              return <path key={i} d={`M${cx - w / 2},${yy} q75,-26 150,0 t150,0 t150,0 t150,0`} fill="none" stroke="#e6f2fe" strokeWidth={10} opacity={0.75} />;
            })}
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill="#cfe8fd" opacity={0.25} />
          </g>
        </g>
      )}
      {/* dibujo en papel transparente (vegetal) */}
      {baja > 0 && levanta < 1 && (
        <g opacity={1 - levanta}>
          <rect x={cx - w / 2 + 10} y={yVeg - h / 2 + 10} width={w - 20} height={h - 20} fill="white" opacity={0.42} stroke="white" strokeWidth={4} />
          <g transform={`translate(${cx},${yVeg + 30})`}><Lineas segs={CASA} color={T} w={8} esc={0.9} /></g>
        </g>
      )}
      {/* cristal */}
      {cristal > 0 && (
        <g opacity={cristal}>
          <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill="#e6f2fe" opacity={0.12} />
          <path d={`M${cx - w / 2 + 60},${cy - h / 2} L${cx - w / 2 + 200},${cy - h / 2} L${cx - w / 2 + 20},${cy + h / 2} L${cx - w / 2 - 0},${cy + h / 2 - 140} Z`} fill="white" opacity={0.35} />
        </g>
      )}
      <PildoraV3 x={Z4 - 540} y={760} texto="☀ un rato al sol" desde={20.2} hasta={22.4} tam={36} fondo="#fff3bf" color={T} />
    </g>
  );
};

/** Esquema: la luz atraviesa el papel transparente salvo donde hay línea. */
const Esquema: React.FC = () => {
  const t = useT();
  const k = crece(t, 23.2, 24.0);
  return (
    <TarjetaV3 x={Z4} y={G + 250} w={940} h={320} desde={22.8} hasta={25.0}>
      <text x={-430} y={-110} fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={V3.gris}>luz</text>
      {[-260, -110, 40, 190, 340].map((x, i) => {
        const tapa = i === 2;
        const largo = tapa ? 90 : 90 + 110 * k;
        return (
          <g key={x}>
            <line x1={x} y1={-120} x2={x} y2={-120 + largo} stroke="#f0b300" strokeWidth={8} strokeLinecap="round" />
            <path d={`M${x - 14},${-120 + largo - 16} L${x},${-120 + largo} L${x + 14},${-120 + largo - 16}`} fill="none" stroke="#f0b300" strokeWidth={8} strokeLinecap="round" />
          </g>
        );
      })}
      <rect x={-330} y={-20} width={720} height={14} rx={7} fill="#dfe7f1" />
      <rect x={10} y={-34} width={60} height={42} rx={6} fill={T} />
      <text x={-430} y={-4} fontFamily={FUENTE_V3} fontWeight={600} fontSize={26} fill={V3.gris}>dibujo</text>
      <rect x={-330} y={80} width={340} height={40} fill={mezcla(SENSIBLE, AZUL_PLANO, k)} />
      <rect x={10} y={80} width={60} height={40} fill={mezcla(SENSIBLE, "#ffffff", k)} stroke={V3.linea} strokeWidth={2} />
      <rect x={70} y={80} width={320} height={40} fill={mezcla(SENSIBLE, AZUL_PLANO, k)} />
      <text x={-430} y={110} fontFamily={FUENTE_V3} fontWeight={600} fontSize={26} fill={V3.gris}>papel</text>
    </TarjetaV3>
  );
};

/** Zona 5: pared de planos azules (alzado, planta y perfil) y sus copias. */
const Zona5: React.FC = () => {
  const t = useT();
  const k1 = crece(t, 28.4, 28.8), k2 = crece(t, 29.0, 29.4), k3 = crece(t, 29.6, 30.0);
  const copias = crece(t, 30.2, 30.8);
  const hoja = (x: number, y: number, segs: S4[], esc: number, dy: number, rot: string, k: number, giro: number) => (
    <g transform={`rotate(${giro} ${x} ${y})`}>
      {copias > 0 && k > 0 && [2, 1].map((c) => <rect key={c} x={x - 210 + c * 16 * copias} y={y - 200 - c * 14 * copias} width={420} height={400} rx={6} fill={c === 2 ? "#2f78c2" : "#245f9e"} opacity={0.9} />)}
      <HojaAzul cx={x} cy={y} w={420} h={400} segs={segs} esc={esc} dy={dy} rotulo={rot} k={k} />
      {k > 0 && <circle cx={x} cy={y - 184} r={12} fill={V3.rojo} opacity={Math.min(1, k)} />}
    </g>
  );
  return (
    <g>
      {hoja(Z5 - 470, 600, ALZADO, 0.6, 114, "ALZADO", k1, -2)}
      {hoja(Z5, 540, PLANTA, 0.75, -150, "PLANTA", k2, 1.5)}
      {hoja(Z5 + 470, 600, PERFIL, 0.62, 118, "PERFIL", k3, -1)}
      <Cordon x1={Z5 - 270} x2={Z5 + 270} />
    </g>
  );
};

/** Zona 6: mesa de la zona de práctica con el portátil. */
const Zona6: React.FC = () => (
  <g>
    <PildoraV3 x={Z6} y={560} texto="Zona de práctica" desde={-1} tam={36} fondo={V3.azulClaro} color={V3.azul} />
    <rect x={Z6 - 600} y={G - 330} width={1200} height={36} rx={14} fill="white" />
    <rect x={Z6 - 600} y={G - 300} width={1200} height={14} fill="#dbe6f2" />
    <rect x={Z6 - 560} y={G - 290} width={1120} height={250} rx={12} fill="#eef4fb" />
    {[0, 1, 2].map((i) => <rect key={i} x={Z6 + 380 + i * 6} y={G - 330 - 34 - i * 34} width={170} height={32} rx={8} fill={[AZUL_PLANO, "white", V3.azulMedio][i]} stroke="#dbe6f2" strokeWidth={3} />)}
  </g>
);

/** Pantalla del portátil: alzado encima de la LT y planta debajo, como en diédrico. */
const EnPortatil: React.FC = () => {
  const t = useT();
  const p = crece(t, 35.6, 38.0);
  return <Lineas segs={CASA} color={V3.azul} w={4} esc={0.34} p={p} />;
};

/** Final: «¿Lo sabías?» + tarjeta de comentario. */
const Final: React.FC = () => {
  const t = useT();
  const d = 42.0;
  return (
    <g>
      <TarjetaV3 x={FIN} y={320} w={820} h={190} desde={d} radio={95} fondo={AZUL_PLANO} borde={AZUL_PLANO}>
        <text x={0} y={34} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={96} fill="white">¿Lo sabías?</text>
      </TarjetaV3>
      <TarjetaV3 x={FIN} y={660} w={940} h={400} desde={d + 0.9}>
        <circle cx={-370} cy={-120} r={44} fill={V3.azulClaro} />
        <text x={-370} y={-104} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={44} fill={V3.azul}>?</text>
        <text x={-300} y={-132} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>Comenta</text>
        <text x={-300} y={-84} fontFamily={FUENTE_V3} fontWeight={800} fontSize={46} fill={T}>¿Qué dato quieres el</text>
        <text x={-300} y={-30} fontFamily={FUENTE_V3} fontWeight={800} fontSize={46} fill={T}>próximo domingo?</text>
        {["Sí, lo sabía", "Ni idea"].map((s, i) => {
          const k = t < d + 1.6 + i * 0.3 ? 0 : Math.min(1, interpolate(t, [d + 1.6 + i * 0.3, d + 1.85 + i * 0.3], [0, 1.06], clamp));
          return (
            <g key={s} transform={`translate(${-200 + i * 400},100) scale(${k})`}>
              <rect x={-170} y={-50} width={340} height={100} rx={50} fill={i === 0 ? V3.azul : V3.azulClaro} />
              <text y={16} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={44} fill={i === 0 ? "white" : V3.azul}>{s}</text>
            </g>
          );
        })}
      </TarjetaV3>
    </g>
  );
};

const ZONAS: [number, number][] = [[0, Z1], [5.0, Z1], [5.8, Z2], [9.6, Z2], [10.4, Z3], [17.4, Z3], [18.2, Z4], [27.4, Z4], [28.2, Z5], [34.4, Z5], [35.2, Z6], [41.4, Z6], [42.2, FIN]];
const ANDA: [number, number][] = [[5.0, 5.8], [9.6, 10.4], [17.4, 18.2], [27.4, 28.2], [34.4, 35.2], [41.4, 42.2]];

const camara = (t: number) => {
  const x = tramos(t, ZONAS);
  const y = tramos(t, [[0, 760], [4.6, 760], [5.8, 780], [22.4, 780], [23.0, 820], [27.2, 820], [28.2, 790], [34.4, 790], [35.2, 860], [41.4, 860], [42.2, 820]]);
  const s = tramos(t, [[0, 0.7], [4.4, 0.72], [5.8, 0.82], [22.4, 0.83], [23.0, 0.9], [27.2, 0.9], [28.2, 0.82], [34.4, 0.83], [35.2, 0.84], [41.4, 0.86], [42.2, 0.84], [45.2, 0.86]]);
  return { x, y, s };
};

const Mundo: React.FC = () => {
  const t = useT();
  const zx = tramos(t, ZONAS);
  const fin = t > 42.2;
  const xP = zx - (fin ? 280 : 470);
  const xN = zx + (fin ? 280 : 470);
  const anda = entre(t, ANDA);
  const habP = entre(t, [[2.6, 4.6], [6.0, 7.8], [10.8, 12.6], [18.6, 20.4], [22.8, 25.6], [29.0, 30.8], [36.2, 38.4], [43.0, 45.0]]);
  const habN = entre(t, [[0.4, 2.4], [7.9, 9.4], [16.0, 17.3], [26.2, 27.3], [32.6, 34.2], [38.8, 41.0]]);
  const brazoP = fin ? "saludar" : entre(t, [[2.6, 4.6], [6.0, 7.8], [10.8, 12.6], [14.6, 16.0], [18.6, 20.4], [22.8, 25.6], [29.0, 30.8], [36.2, 38.4]]) ? "señalar" : "abajo";
  const brazoN = fin ? "saludar" : entre(t, [[0.4, 2.4], [38.8, 41.0]]) ? "pensar" : entre(t, [[16.0, 17.3], [26.2, 27.3], [35.6, 38.6]]) ? "señalar" : t > 32.6 && t < 34.2 ? "arriba" : "abajo";
  const cejasN = entre(t, [[0.4, 2.4]]) ? "duda" : entre(t, [[7.9, 9.4], [16.0, 17.3], [24.9, 26.0]]) ? "sorpresa" : "normal";
  return (
    <g>
      <Museo />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <Zona4 />
      <Zona5 />
      <Zona6 />
      <PortatilV3 x={Z6} y={G - 330} escala={0.92} desde={34.8}><EnPortatil /></PortatilV3>
      <PersonajeV3 x={xN} y={G + 40} tipo="nora" mira={anda ? 1 : -1} andando={anda} brazo={brazoN} cejas={cejasN}
        boca={cejasN === "sorpresa" && !habN ? "o" : habN ? "hablando" : "sonrisa"} escala={0.95} lleva={t < 5.0 ? "movil" : "nada"} />
      <PersonajeV3 x={xP} y={G + 40} tipo="profe" mira={1} andando={anda} brazo={brazoP} boca={habP ? "hablando" : "sonrisa"} escala={0.95}
        lleva={anda || (t > 30.8 && t < 34.4) ? "carpeta" : "nada"} />
      <Titulo />
      <Esquema />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yE = G + 380;
  const cabezaP = (x: number): [number, number] => [x + 40, G - 470];
  const cabezaN = (x: number): [number, number] => [x - 40, G - 470];
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={Z1 + 300} y={G - 760} texto={"¿Por qué son\nazules?"} desde={0.4} hasta={2.5} cola={cabezaN(Z1 + 470)} tam={46} />
      <BocadilloV3 x={Z1 - 300} y={G - 760} texto={"Tiene su historia.\n¡Ven!"} desde={2.6} hasta={4.7} cola={cabezaP(Z1 - 470)} tam={42} tono="azul" />
      <PildoraV3 x={Z1} y={G + 300} texto="danidemiguel.com" desde={0.8} hasta={4.8} tam={58} />
      {/* copias a mano */}
      <BocadilloV3 x={Z2 - 330} y={G - 740} texto={"Cada copia,\na mano"} desde={6.0} hasta={7.8} cola={cabezaP(Z2 - 470)} tam={42} />
      <BocadilloV3 x={Z2 + 330} y={G - 740} texto={"¿Línea a línea?"} desde={7.9} hasta={9.5} cola={cabezaN(Z2 + 470)} tam={42} />
      <EtiquetaV3 x={Z2} y={yE} texto="Copias a mano" sub="una a una, línea a línea" desde={6.2} hasta={9.5} tono="naranja" tam={50} />
      {/* Herschel */}
      <BocadilloV3 x={Z3 - 330} y={G - 740} texto={"Un científico\ninglés"} desde={10.8} hasta={12.6} cola={cabezaP(Z3 - 470)} tam={42} />
      <EtiquetaV3 x={Z3} y={yE} texto="Cianotipia" sub="papel con sales de hierro" desde={12.8} hasta={17.3} tam={52} />
      <BocadilloV3 x={Z3 + 330} y={G - 740} texto={"¡Se vuelve azul!"} desde={16.0} hasta={17.3} cola={cabezaN(Z3 + 470)} tam={42} tono="azul" />
      {/* al sol */}
      <BocadilloV3 x={Z4 - 300} y={G - 700} texto={"Dibujo transparente\nencima"} desde={18.6} hasta={20.1} cola={cabezaP(Z4 - 470)} tam={40} />
      <EtiquetaV3 x={Z4} y={yE} texto="Papel vegetal + cristal" sub="encima del papel sensible" desde={19.0} hasta={22.3} tam={48} />
      {/* lavado */}
      <BocadilloV3 x={Z4 - 280} y={G - 700} texto={"Las líneas\ntapan la luz"} desde={22.8} hasta={24.3} cola={cabezaP(Z4 - 470)} tam={40} />
      <BocadilloV3 x={Z4 - 280} y={G - 700} texto={"Y ahora, agua"} desde={24.4} hasta={25.6} cola={cabezaP(Z4 - 470)} tam={40} tono="azul" />
      <EtiquetaV3 x={Z4} y={yE} texto="Lo tapado queda blanco" sub="el resto, azul: un plano azul" desde={25.8} hasta={27.3} tono="verde" tam={46} />
      <BocadilloV3 x={Z4 + 330} y={G - 720} texto={"¡El plano azul!"} desde={26.2} hasta={27.3} cola={cabezaN(Z4 + 470)} tam={40} />
      {/* blueprint */}
      <BocadilloV3 x={Z5 - 300} y={G - 760} texto={"Planta, alzado\ny perfil"} desde={29.0} hasta={30.8} cola={cabezaP(Z5 - 470)} tam={42} />
      <EtiquetaV3 x={Z5} y={yE} texto="Durante décadas" sub="en obras y oficinas técnicas" desde={28.8} hasta={31.2} tam={50} />
      <EtiquetaV3 x={Z5} y={yE} texto="blueprint" sub="«impresión azul»: plano, en inglés" desde={31.4} hasta={34.4} tam={60} />
      <BocadilloV3 x={Z5 + 300} y={G - 760} texto={"¡Por eso se\nllama así!"} desde={32.6} hasta={34.2} cola={cabezaN(Z5 + 470)} tam={42} tono="azul" />
      {/* web */}
      <PildoraV3 x={Z6} y={330} texto="danidemiguel.com" desde={35.0} hasta={41.4} tam={64} />
      <BocadilloV3 x={Z6 - 360} y={G - 820} texto={"Y sin esperar\nal sol"} desde={36.2} hasta={38.4} cola={cabezaP(Z6 - 470)} tam={40} tono="azul" />
      <BocadilloV3 x={Z6 + 360} y={G - 820} texto={"¡Me la apunto!"} desde={38.8} hasta={41.0} cola={cabezaN(Z6 + 470)} tam={40} />
      <EtiquetaV3 x={Z6} y={yE} texto="Mesa de dibujo online" sub="gratis · compás, escuadra y cartabón" desde={36.0} hasta={41.4} tam={50} />
    </g>
  );
};

export const planos_azules_cianotipia: DefVideo = {
  id: "planos_azules_cianotipia",
  estilo: "v3",
  D: [0, 5.0, 9.6, 17.4, 22.4, 27.4, 34.4, 41.4, 45.2],
  destacar: ["azul", "mano", "Herschel", "cianotipia", "luz", "sol", "transparente", "blancas", "blueprint", "danidemiguel", "gratis", "domingo"],
  fondo: () => "#eaf4fe",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.4, "pop", 0.5], [0.8, "pop", 0.4], [2.6, "pop", 0.5], [4.3, "whoosh", 0.4],
    [5.0, "whoosh", 0.4], [5.6, "pop", 0.4], [5.9, "pop", 0.4], [6.0, "pop", 0.5], [6.4, "tic", 0.4], [7.2, "tic", 0.4], [7.9, "pop", 0.5], [8.4, "tic", 0.4], [9.2, "tic", 0.4],
    [9.6, "whoosh", 0.4], [10.6, "pop", 0.5], [10.8, "pop", 0.4], [12.8, "pop", 0.5], [13.0, "pop", 0.4], [14.6, "ding", 0.5], [16.0, "pop", 0.5], [16.6, "ding", 0.4],
    [17.4, "whoosh", 0.4], [18.6, "whoosh", 0.4], [19.0, "pop", 0.4], [19.6, "tic", 0.5], [20.2, "pop", 0.4],
    [22.8, "pop", 0.5], [23.6, "tic", 0.4], [24.4, "whoosh", 0.4], [24.9, "whoosh", 0.5], [25.8, "ding", 0.6], [26.2, "pop", 0.4],
    [27.4, "whoosh", 0.4], [28.4, "pop", 0.5], [29.0, "pop", 0.5], [29.6, "pop", 0.5], [30.2, "tic", 0.4], [31.4, "ding", 0.5], [32.6, "pop", 0.4],
    [34.4, "whoosh", 0.4], [35.0, "pop", 0.5], [35.6, "tic", 0.4], [36.2, "pop", 0.4], [38.0, "ding", 0.5], [38.8, "pop", 0.4],
    [41.4, "whoosh", 0.5], [42.0, "pop", 0.6], [42.9, "pop", 0.5], [43.6, "pop", 0.4], [43.9, "pop", 0.4],
  ],
  pasos: ANDA,
};
