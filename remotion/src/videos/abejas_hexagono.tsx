import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.2 panal hexagonal · 7 cera = mucha miel · 12 solo 3 polígonos teselan
// 18 el hexágono, menos pared · 22.5 Pappus y Hales · 28.5 trazar el hexágono (lado = radio) · 33.3 web · 39.3 cierre
const G = 1400;
const FX = 1300; // marco del panal
const FY = G - 520;
const BX = [1950, 2250, 2550]; // tableros de teselas
const BY = G - 720;
const PX = 2250; // portátil
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

const hexPts = (cx: number, cy: number, r: number, giro = 30) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((giro + i * 60) * Math.PI) / 180;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");

const camara = (t: number) => {
  const x = tramos(t, [[0, 1250], [3.0, 1250], [3.8, 1300], [6.8, 1300], [7.6, 650], [9.0, 650], [10.0, 1250], [11.8, 1300], [12.6, 2250], [22.2, 2250], [23.0, 520], [28.2, 560], [29.0, 1300], [33.0, 1300], [33.8, 2250]]);
  const s = tramos(t, [[0, 0.78], [3.0, 0.8], [3.8, 1.1], [6.8, 1.12], [7.6, 0.95], [9.0, 0.95], [10.0, 1.0], [11.8, 1.05], [12.6, 0.85], [17.8, 0.86], [18.4, 0.9], [22.2, 0.92], [23.0, 0.95], [28.2, 0.97], [29.0, 1.1], [33.0, 1.12], [33.8, 1.0], [39.3, 1.05]]);
  return { x, s, y: G - 430 / s };
};

/** Abeja con alas que baten. Origen en el centro del cuerpo. */
const Abeja: React.FC<{ x: number; y: number; e?: number; mira?: 1 | -1; gafas?: boolean; gota?: boolean }> = ({ x, y, e = 1, mira = 1, gafas = false, gota = false }) => {
  const t = useT();
  const ala = 0.35 + Math.abs(Math.sin(t * 40)) * 0.65;
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 5 + x) * 6}) scale(${mira * e},${e})`}>
      <g transform={`translate(-6,-26) scale(1,${ala})`}>
        <ellipse cx={-14} cy={-22} rx={20} ry={30} fill="rgba(220,240,255,0.85)" stroke={TINTA} strokeWidth={3} transform="rotate(-20)" />
        <ellipse cx={14} cy={-20} rx={18} ry={27} fill="rgba(220,240,255,0.85)" stroke={TINTA} strokeWidth={3} transform="rotate(20)" />
      </g>
      <path d="M-46,0 L-60,6 L-46,10 Z" fill={TINTA} />
      <ellipse cx={0} cy={4} rx={48} ry={34} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
      <path d="M-24,-26 Q-30,4 -24,34 M-6,-32 Q-12,4 -6,38" fill="none" stroke={TINTA} strokeWidth={10} />
      <circle cx={42} cy={-6} r={24} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
      <path d="M44,-28 Q50,-50 62,-54 M34,-28 Q34,-50 42,-58" fill="none" stroke={TINTA} strokeWidth={3} />
      <circle cx={62} cy={-54} r={4} fill={TINTA} /><circle cx={42} cy={-58} r={4} fill={TINTA} />
      <ellipse cx={50} cy={-10} rx={4} ry={6} fill={TINTA} />
      <path d="M44,4 Q52,12 60,4" fill="none" stroke={TINTA} strokeWidth={3} strokeLinecap="round" />
      {gafas && (
        <g fill="none" stroke={TINTA} strokeWidth={3}>
          <circle cx={50} cy={-10} r={10} fill="rgba(255,255,255,0.3)" /><path d="M40,-12 L30,-14" />
        </g>
      )}
      {gota && <path d="M0,40 Q-12,58 0,68 Q12,58 0,40 Z" fill="#f59f00" stroke={TINTA} strokeWidth={3} />}
    </g>
  );
};

/** Panal en un marco de madera: las celdas aparecen desde el centro y luego se llenan de miel. */
const Panal: React.FC = () => {
  const t = useT();
  const r = 48, w = r * Math.sqrt(3), h = r * 1.5;
  const celdas: React.ReactNode[] = [];
  for (let j = -4; j <= 4; j++) {
    for (let i = -5; i <= 5; i++) {
      const cx = FX + i * w + (Math.abs(j) % 2 ? w / 2 : 0);
      const cy = FY + j * h;
      const d = Math.hypot(cx - FX, cy - FY);
      const p = t < 3.2 ? 0 : pop(t, 3.5 + (d / 380) * 2.4, 12);
      if (p <= 0.01) continue;
      const k = (Math.abs(i * 7 + j * 13) % 10) / 10;
      const miel = interpolate(t, [8.0 + k * 3.2, 8.6 + k * 3.2], [0, 1], clamp);
      celdas.push(
        <g key={`${i}_${j}`} transform={`translate(${cx},${cy}) scale(${p})`}>
          <polygon points={hexPts(0, 0, r - 2)} fill="#fff3bf" stroke="#c98a1b" strokeWidth={5} />
          {miel > 0 && <polygon points={hexPts(0, 0, (r - 8) * miel)} fill="#f59f00" opacity={0.9} />}
          {miel > 0.9 && k > 0.6 && <polygon points={hexPts(0, 0, r - 10)} fill="#ffe066" stroke="#e8a317" strokeWidth={3} />}
          {miel > 0 && <ellipse cx={-10} cy={-12} rx={8} ry={5} fill="white" opacity={0.6 * miel} />}
        </g>,
      );
    }
  }
  return (
    <g>
      {/* patas */}
      <rect x={FX - 330} y={G - 230} width={26} height={250} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
      <rect x={FX + 304} y={G - 230} width={26} height={250} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
      <rect x={FX - 370} y={G - 840} width={740} height={640} rx={16} fill="#b07d52" stroke={TINTA} strokeWidth={6} />
      <rect x={FX - 340} y={G - 810} width={680} height={580} fill="#7a5235" stroke={TINTA} strokeWidth={4} />
      <clipPath id="clipPanal"><rect x={FX - 340} y={G - 810} width={680} height={580} /></clipPath>
      <g clipPath="url(#clipPanal)">{celdas}</g>
      <rect x={FX - 400} y={G - 870} width={800} height={40} rx={10} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    </g>
  );
};

const Flor: React.FC<{ x: number; h: number; c: string; e?: number }> = ({ x, h, c, e = 1 }) => {
  const t = useT();
  const r = Math.sin(t * 1.4 + x) * 3;
  return (
    <g transform={`translate(${x},${G + 10}) scale(${e}) rotate(${r})`}>
      <path d={`M0,0 Q-14,${-h / 2} 0,${-h}`} fill="none" stroke="#2f8040" strokeWidth={10} />
      <path d={`M0,${-h * 0.4} Q30,${-h * 0.55} 46,${-h * 0.45} Q26,${-h * 0.35} 0,${-h * 0.4} Z`} fill="#3f9b4a" stroke={TINTA} strokeWidth={3} />
      <g transform={`translate(0,${-h})`}>
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx={0} cy={-30} rx={16} ry={28} fill={c} stroke={TINTA} strokeWidth={3} transform={`rotate(${i * 45})`} />
        ))}
        <circle r={22} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
      </g>
    </g>
  );
};

const Arbol: React.FC<{ x: number; e?: number }> = ({ x, e = 1 }) => (
  <g transform={`translate(${x},${G + 10}) scale(${e})`}>
    <rect x={-14} y={-160} width={28} height={160} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <circle cx={0} cy={-230} r={95} fill="#4c9a52" stroke={TINTA} strokeWidth={4} />
    <circle cx={-60} cy={-180} r={55} fill="#3f8a47" stroke={TINTA} strokeWidth={4} />
    <circle cx={60} cy={-190} r={60} fill="#56a85c" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Tablero con un teselado recortado. */
const Tablero: React.FC<{ n: 3 | 4 | 6; x: number; desde: number }> = ({ n, x, desde }) => {
  const t = useT();
  const p = pop(t, desde);
  const salida = interpolate(t, [22.4, 22.9], [1, 0], clamp);
  if (p <= 0 || salida <= 0) return null;
  const L = 130; // medio lado del tablero
  const f: React.ReactNode[] = [];
  const colores = ["#ffe066", "#ffc078", "#ffd8a8"];
  if (n === 4) {
    for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) f.push(<rect key={`${i}_${j}`} x={i * 62} y={j * 62} width={62} height={62} fill={colores[(i + j + 6) % 2]} stroke={TINTA} strokeWidth={3} />);
  } else if (n === 3) {
    const a = 72, hh = (a * Math.sqrt(3)) / 2;
    for (let j = -3; j < 3; j++) for (let i = -4; i < 4; i++) {
      const x0 = i * a + (j % 2 ? a / 2 : 0), y0 = j * hh;
      f.push(<polygon key={`u${i}_${j}`} points={`${x0},${y0 + hh} ${x0 + a / 2},${y0} ${x0 + a},${y0 + hh}`} fill={colores[0]} stroke={TINTA} strokeWidth={3} />);
      f.push(<polygon key={`d${i}_${j}`} points={`${x0 + a / 2},${y0} ${x0 + a * 1.5},${y0} ${x0 + a},${y0 + hh}`} fill={colores[2]} stroke={TINTA} strokeWidth={3} />);
    }
  } else {
    const r = 36, w = r * Math.sqrt(3);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) f.push(<polygon key={`${i}_${j}`} points={hexPts(i * w + (Math.abs(j) % 2 ? w / 2 : 0), j * r * 1.5, r)} fill={colores[(i + j + 8) % 3]} stroke={TINTA} strokeWidth={3} />);
  }
  // fase "menos pared": un polígono de área 1 destacado y su perímetro como cinta de cera
  const per = n === 3 ? 4.56 : n === 4 ? 4.0 : 3.72;
  const q = pop(t, 18.6 + (n === 3 ? 0 : n === 4 ? 0.5 : 1.0));
  const ancho = per * 58;
  return (
    <g opacity={salida}>
      <rect x={x - 8} y={BY + L} width={16} height={G - BY - L} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
      <g transform={`translate(${x},${BY}) scale(${p})`}>
        <rect x={-L - 12} y={-L - 12} width={2 * L + 24} height={2 * L + 24} rx={20} fill="white" stroke={TINTA} strokeWidth={6} />
        <clipPath id={`clipT${n}`}><rect x={-L} y={-L} width={2 * L} height={2 * L} rx={10} /></clipPath>
        <g clipPath={`url(#clipT${n})`}>{f}</g>
        <rect x={-L} y={-L} width={2 * L} height={2 * L} rx={10} fill="none" stroke={TINTA} strokeWidth={4} />
      </g>
      {q > 0 && (
        <g transform={`translate(${x},${BY + L + 110}) scale(${q})`}>
          <rect x={-ancho / 2} y={-22} width={ancho} height={44} rx={12} fill={n === 6 ? "#8ce99a" : "#ffe066"} stroke={TINTA} strokeWidth={5} />
          <text x={0} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={38} fill={TINTA}>{per.toFixed(2).replace(".", ",")}</text>
        </g>
      )}
      {n === 6 && t > 20.2 && (
        <g transform={`translate(${x},${BY - L - 60}) scale(${pop(t, 20.2)})`}>
          <path d="M-60,30 L-70,-30 L-35,0 L0,-45 L35,0 L70,-30 L60,30 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** Intento con pentágonos: queda un hueco. */
const Pentagonos: React.FC = () => {
  const t = useT();
  const p = pop(t, 12.8);
  const salida = interpolate(t, [14.9, 15.3], [1, 0], clamp);
  if (p <= 0 || salida <= 0) return null;
  const s = 110;
  const penta = (alfa: number) => {
    const pts: string[] = [];
    let x = 0, y = 0, d = alfa;
    for (let i = 0; i < 5; i++) {
      pts.push(`${x},${y}`);
      x += s * Math.cos((d * Math.PI) / 180);
      y -= s * Math.sin((d * Math.PI) / 180);
      d += 72;
    }
    return pts.join(" ");
  };
  const g0 = (324 * Math.PI) / 180, g1 = 2 * Math.PI;
  return (
    <g transform={`translate(2250,${G - 640}) scale(${p})`} opacity={salida}>
      <rect x={-260} y={-260} width={520} height={480} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      <g transform="translate(0,-10)">
        {[0, 108, 216].map((a, i) => <polygon key={i} points={penta(a)} fill={["#ffe066", "#ffc078", "#ffd8a8"][i]} stroke={TINTA} strokeWidth={5} />)}
        <path d={`M0,0 L${150 * Math.cos(g0)},${-150 * Math.sin(g0)} A150,150 0 0 0 ${150 * Math.cos(g1)},${-150 * Math.sin(g1)} Z`} fill="#ff6b6b" opacity={0.75 + 0.25 * Math.sin(t * 10)} />
      </g>
      <text x={0} y={190} textAnchor="middle" fontFamily="Rotulo" fontSize={50} fill="#e03131">pentágono: ¡hueco!</text>
    </g>
  );
};

/** Trazado del hexágono con compás (aparece por piezas). */
const Construccion: React.FC = () => {
  const t = useT();
  const p = pop(t, 28.7);
  if (p <= 0) return null;
  const R = 190, cx = FX, cy = G - 540;
  const vert = (i: number) => [cx + R * Math.cos(((-90 + i * 60) * Math.PI) / 180), cy + R * Math.sin(((-90 + i * 60) * Math.PI) / 180)];
  const paso = (i: number) => 29.7 + i * 0.4;
  const pc = pop(t, 29.1);
  const actual = Math.max(0, Math.min(5, Math.floor((t - 29.7) / 0.4)));
  const hex = pop(t, 32.2);
  // compás: punta en el vértice actual, lápiz en el siguiente
  const [ax, ay] = vert(actual), [bx, by] = vert(actual + 1);
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const nx = mx - cx, ny = my - cy, nl = Math.hypot(nx, ny);
  const hx = mx + (nx / nl) * 150, hy = my + (ny / nl) * 150;
  return (
    <g>
      <g transform={`translate(${cx},${cy}) scale(${p}) translate(${-cx},${-cy})`}>
        <rect x={cx - 330} y={cy - 320} width={660} height={640} rx={20} fill="#fdfcf7" stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1={cx - 320} y1={cy - 300 + i * 60} x2={cx + 320} y2={cy - 300 + i * 60} stroke="#d0ebff" strokeWidth={2} />)}
        {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={cx - 300 + i * 60} y1={cy - 310} x2={cx - 300 + i * 60} y2={cy + 310} stroke="#d0ebff" strokeWidth={2} />)}
      </g>
      {pc > 0 && (
        <g>
          <circle cx={cx} cy={cy} r={R * pc} fill="none" stroke="#868e96" strokeWidth={4} />
          <circle cx={cx} cy={cy} r={8} fill={TINTA} />
          <line x1={cx} y1={cy} x2={cx + R * pc} y2={cy} stroke="#e03131" strokeWidth={4} strokeDasharray="12 8" />
          <text x={cx + R / 2} y={cy - 14} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill="#e03131">r</text>
        </g>
      )}
      {Array.from({ length: 6 }, (_, i) => {
        const q = pop(t, paso(i));
        if (q <= 0) return null;
        const [x, y] = vert(i + 1);
        const ang = (-90 + (i + 1) * 60);
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${ang}) scale(${q})`}>
            <path d="M-6,-34 Q10,0 -6,34" fill="none" stroke="#1c7ed6" strokeWidth={5} />
            <circle r={9} fill="#1c7ed6" stroke={TINTA} strokeWidth={3} />
          </g>
        );
      })}
      {hex > 0 && <polygon points={hexPts(cx, cy, R, -90)} fill="rgba(255,212,59,0.35)" stroke="#1c7ed6" strokeWidth={8 * hex} strokeLinejoin="round" />}
      {t > 29.5 && t < 32.3 && (
        <g>
          <line x1={hx} y1={hy} x2={ax} y2={ay} stroke="#495057" strokeWidth={12} strokeLinecap="round" />
          <line x1={hx} y1={hy} x2={bx} y2={by} stroke="#495057" strokeWidth={12} strokeLinecap="round" />
          <line x1={hx} y1={hy} x2={bx} y2={by} stroke="#ffd43b" strokeWidth={4} strokeDasharray="20 200" />
          <circle cx={hx} cy={hy} r={16} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
          <rect x={hx - 6} y={hy - 50} width={12} height={36} fill={TINTA} transform={`rotate(${(Math.atan2(ny, nx) * 180) / Math.PI + 90},${hx},${hy})`} />
        </g>
      )}
    </g>
  );
};

const Pizarra: React.FC = () => {
  const t = useT();
  const p = pop(t, 25.7);
  if (p <= 0) return null;
  return (
    <g>
      <path d={`M660,${G} L700,${G - 420} M780,${G} L740,${G - 420}`} stroke="#8a5a32" strokeWidth={14} />
      <g transform={`translate(720,${G - 560}) scale(${p})`}>
        <rect x={-200} y={-150} width={400} height={290} rx={14} fill="#2f5d50" stroke="#8a5a32" strokeWidth={14} />
        <text x={0} y={-80} textAnchor="middle" fontFamily="Rotulo" fontSize={64} fill="white">1999</text>
        <text x={0} y={-24} textAnchor="middle" fontFamily="Sans800" fontSize={34} fill="#e9ecef">Thomas Hales</text>
        {[-1, 0, 1].map((i) => <polygon key={i} points={hexPts(i * 52, 50, 30)} fill="none" stroke="white" strokeWidth={4} />)}
        <polygon points={hexPts(26, 95, 30)} fill="none" stroke="white" strokeWidth={4} />
        <polygon points={hexPts(-26, 95, 30)} fill="none" stroke="white" strokeWidth={4} />
      </g>
      {t > 26.8 && (
        <g transform={`translate(760,${G - 360}) rotate(-12) scale(${pop(t, 26.8, 8)})`}>
          <rect x={-150} y={-38} width={300} height={76} rx={10} fill="none" stroke="#e03131" strokeWidth={7} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="#e03131">¡DEMOSTRADO!</text>
        </g>
      )}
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

/** Abejas obreras de fondo: revolotean y, en la frase de la cera, van de las flores al panal. */
const Enjambre: React.FC = () => {
  const t = useT();
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const a = t * (0.8 + i * 0.13) + i * 1.7;
        let x = FX + Math.cos(a) * (420 + i * 30), y = FY - 80 + Math.sin(a * 1.3) * 300;
        let gota = false;
        if (t > 7.4 && t < 12) {
          const ciclo = ((t - 7.4 + i * 0.37) % 2.4) / 2.4; // ida y vuelta flor ↔ panal
          const fx = 260 + (i % 3) * 200, fy = G - 230 - (i % 2) * 60;
          const u = ciclo < 0.5 ? ciclo * 2 : 2 - ciclo * 2;
          x = fx + (FX - 200 + (i % 4) * 100 - fx) * u;
          y = fy + (FY - fy) * u - Math.sin(Math.PI * u) * 180;
          gota = ciclo > 0.5;
        }
        return <Abeja key={i} x={x} y={y} e={0.55} mira={Math.cos(a) > 0 ? -1 : 1} gota={gota} />;
      })}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  // abeja protagonista
  const ax = tramos(t, [[0, 1000], [1.0, 1150], [3.4, 1150], [4.2, 960], [7.4, 960], [8.4, 520], [9.4, 520], [10.4, 1150], [12.2, 1150], [13.0, 1950], [18.8, 1950], [20.0, 2440], [22.4, 2440], [23.2, 560], [28.4, 560], [29.2, 1580], [33.2, 1580], [34.0, 1980]]);
  const ay = tramos(t, [[0, G - 760], [1.0, G - 700], [3.4, G - 700], [4.2, G - 900], [7.4, G - 900], [8.4, G - 340], [9.4, G - 340], [10.4, G - 900], [12.2, G - 900], [13.0, G - 980], [18.8, G - 980], [20.0, G - 930], [22.4, G - 930], [23.2, G - 330], [28.4, G - 330], [29.2, G - 840], [33.2, G - 840], [34.0, G - 640]]);
  const amira = [[3.4, 4.2], [7.4, 8.4], [22.4, 23.2]].some(([a, b]) => t > a && t < b) ? -1 : 1;
  const xPap = tramos(t, [[22.6, -150], [24.6, 330]], Easing.inOut(Easing.quad));
  const xNina = tramos(t, [[33.3, 2900], [34.6, 2660]], Easing.inOut(Easing.quad));
  return (
    <g>
      {/* sol */}
      <g transform="translate(2350,230)">
        {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30 + t * 12})`} x1={0} y1={-95} x2={0} y2={-130} stroke="#ffd43b" strokeWidth={12} strokeLinecap="round" />)}
        <circle r={78} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      </g>
      {[[100, 320, 1], [900, 200, 0.8], [1700, 360, 1.1]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x + t * 10},${y}) scale(${e})`}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" /><ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" /><ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
        </g>
      ))}
      {/* colinas lejanas */}
      <ellipse cx={200} cy={G + 60} rx={900} ry={360} fill="#a9d98a" stroke={TINTA} strokeWidth={4} />
      <ellipse cx={1600} cy={G + 80} rx={1000} ry={300} fill="#9bd07c" stroke={TINTA} strokeWidth={4} />
      <ellipse cx={2800} cy={G + 60} rx={800} ry={380} fill="#a9d98a" stroke={TINTA} strokeWidth={4} />
      {[-200, 1900, 2700].map((x, i) => <Arbol key={i} x={x} e={i === 1 ? 0.8 : 1} />)}
      {/* suelo */}
      <rect x={-500} y={G} width={3700} height={1300} fill="url(#prado)" />
      <Panal />
      {[[200, 260, "#ff8fab"], [380, 330, "#ffffff"], [560, 240, "#b197fc"], [-120, 300, "#ff8787"], [60, 200, "#ffd8a8"]].map(([x, h, c], i) => (
        <Flor key={i} x={x as number} h={h as number} c={c as string} />
      ))}
      <Pizarra />
      <Personaje x={xPap} y={G + 40} tipo="tales" mira={1} andando={t > 22.6 && t < 24.6} brazo={t > 24.8 && t < 28.4 ? "señalar" : "abajo"} boca={t > 24.8 && t < 26.6 ? "hablando" : "sonrisa"} escala={1.1} />
      {/* tablero/mesa del final */}
      <g>
        <rect x={PX - 470} y={G - 170} width={940} height={26} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
        <rect x={PX - 420} y={G - 144} width={22} height={170} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
        <rect x={PX + 398} y={G - 144} width={22} height={170} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
      </g>
      <PortatilLamina x={PX} y={G - 172} escala={0.75} desde={33.5} pestana="Ejercicios PAU">
        <circle cx={150} cy={190} r={90} fill="none" stroke="#868e96" strokeWidth={2} />
        <polygon points={hexPts(150, 190, 90, -90)} fill="none" stroke="#1c7ed6" strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => {
          const a = ((-90 + i * 60) * Math.PI) / 180;
          return <circle key={i} cx={150 + 90 * Math.cos(a)} cy={190 + 90 * Math.sin(a)} r={5} fill="#e03131" />;
        })}
        <circle cx={150} cy={190} r={4} fill={TINTA} />
        <line x1={150} y1={190} x2={240} y2={190} stroke="#e03131" strokeWidth={2} strokeDasharray="6 4" />
      </PortatilLamina>
      {t > 33.3 && <Personaje x={xNina} y={G + 40} tipo="nina" mira={-1} andando={t < 34.6} brazo={t > 34.8 ? "señalar" : "abajo"} boca={t > 34.8 && t < 38.5 ? "hablando" : "sonrisa"} escala={0.95} />}
      <Pentagonos />
      {([3, 4, 6] as const).map((n, i) => <Tablero key={n} n={n} x={BX[i]} desde={15.2 + i * 0.75} />)}
      <Construccion />
      {/* primer plano */}
      <rect x={-500} y={G + 260} width={3700} height={1000} fill="#4f9a45" />
      {Array.from({ length: 40 }, (_, i) => {
        const x = -450 + i * 92;
        return <path key={i} d={`M${x},${G + 270} q10,-60 18,-70 q-2,40 10,70 q8,-50 20,-56 q-4,30 6,56 Z`} fill="#3d8a3a" stroke={TINTA} strokeWidth={3} />;
      })}
      {Array.from({ length: 18 }, (_, i) => (
        <g key={`t${i}`} transform={`translate(${-400 + i * 200 + (i % 2) * 60},${G + 330 + (i % 3) * 50})`}>
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={10 * Math.cos((a * Math.PI) / 180)} cy={10 * Math.sin((a * Math.PI) / 180)} r={9} fill={["#ffffff", "#ffd43b", "#f783ac"][i % 3]} stroke={TINTA} strokeWidth={2} />)}
          <circle r={6} fill="#f59f00" />
        </g>
      ))}
      {/* flores grandes en primer plano */}
      {[[-260, 150, "#ff8fab"], [140, 120, "#b197fc"], [520, 170, "#ffffff"], [900, 130, "#ff8787"], [1240, 160, "#ffd8a8"], [1640, 140, "#ff8fab"], [2020, 170, "#b197fc"], [2420, 130, "#ffffff"], [2800, 160, "#ff8787"]].map(([x, h, c], i) => (
        <g key={`fp${i}`} transform="translate(0,560)"><Flor x={x as number} h={h as number} c={c as string} e={1.25} /></g>
      ))}
      <Enjambre />
      <Abeja x={ax} y={ay} e={1.15} mira={amira as 1 | -1} gafas gota={t > 9.4 && t < 10.6} />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={1250} y={G - 1020} texto="ABEJA GEÓMETRA" desde={1.0} hasta={3.1} hacia={[1150, G - 760]} tam={50} />
    <Etiqueta x={FX} y={G - 110} texto="CELDAS HEXAGONALES" sub="6 lados iguales" desde={4.6} hasta={6.9} tam={48} />
    <Etiqueta x={650} y={G - 760} texto="MUCHA MIEL" sub="para hacer un poco de cera" desde={7.8} hasta={11.6} hacia={[520, G - 380]} tam={50} color="#ffc078" />
    <Etiqueta x={FX} y={G - 110} texto="¡NADA DE DESPERDICIAR!" desde={10.6} hasta={11.9} tam={46} color="#ff8fab" />
    <Etiqueta x={2250} y={G - 960} texto="¿SIN HUECOS?" desde={12.8} hasta={15.0} tam={52} />
    {[["TRIÁNGULO", 15.2], ["CUADRADO", 15.95], ["HEXÁGONO", 16.7]].map(([s, d], i) => (
      <Etiqueta key={i} x={BX[i]} y={BY - 190} texto={s as string} desde={d as number} hasta={18.3} tam={36} color={i === 2 ? "#8ce99a" : "#ffd43b"} />
    ))}
    <Etiqueta x={2250} y={G - 960} texto="MISMA ÁREA" sub="¿cuánta pared?" desde={18.5} hasta={22.3} tam={48} />
    <Etiqueta x={BX[2]} y={G - 250} texto="¡MENOS CERA!" desde={20.6} hasta={22.3} tam={42} color="#8ce99a" />
    <Etiqueta x={380} y={G - 800} texto="PAPPUS DE ALEJANDRÍA" sub="siglo IV" desde={23.4} hasta={28.3} hacia={[350, G - 250]} tam={44} />
    <Etiqueta x={FX} y={G - 110} texto="LADO = RADIO" sub="el radio cabe 6 veces" desde={32.4} hasta={33.2} tam={52} color="#8ce99a" />
    <Etiqueta x={PX} y={G + 140} texto="compás · escuadra · cartabón" sub="gratis" desde={35.6} hasta={39.3} tam={44} color="#8ce99a" />
  </g>
);

export const abejas_hexagono: DefVideo = {
  id: "abejas_hexagono",
  D: [0, 3.2, 7.0, 12.0, 18.0, 22.5, 28.5, 33.3, 39.3],
  destacar: ["abejas", "geometría", "hexagonales", "cera", "miel", "tres", "triángulo", "cuadrado", "hexágono", "pared", "Pappus", "1999", "Hales", "compás", "radio", "danidemiguel.com", "gratis"],
  fondo: () => "linear-gradient(#8fd3f4, #e8f7d9 75%)",
  camara,
  Mundo,
  defs: (
    <linearGradient id="prado" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8fcf6a" /><stop offset="1" stopColor="#5aa548" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [1.0, "pop"], [3.2, "whoosh"], [3.5, "pop", 0.6], [4.0, "pop", 0.5], [4.5, "pop", 0.5], [5.0, "pop", 0.5], [4.6, "ding"],
    [7.0, "whoosh"], [7.8, "pop"], [8.4, "tic"], [9.4, "tic"], [10.6, "pop"], [11.2, "ding", 0.6],
    [12.0, "whoosh"], [12.8, "pop"], [13.6, "golpe", 0.6], [15.2, "pop"], [15.95, "pop"], [16.7, "pop"], [17.0, "ding"],
    [18.0, "whoosh"], [18.5, "pop"], [18.6, "tic"], [19.1, "tic"], [19.6, "tic"], [20.2, "ding"], [20.6, "pop"],
    [22.5, "whoosh"], [23.4, "pop"], [25.7, "pop"], [26.8, "golpe"],
    [28.5, "whoosh"], [28.7, "pop"], [29.1, "pop"], [29.7, "tic"], [30.1, "tic"], [30.5, "tic"], [30.9, "tic"], [31.3, "tic"], [31.7, "tic"], [32.2, "ding"], [32.4, "pop"],
    [33.3, "whoosh"], [33.5, "pop"], [35.6, "pop"], [37.0, "ding", 0.6],
  ],
  pasos: [[22.6, 24.6], [33.3, 34.6]],
};
