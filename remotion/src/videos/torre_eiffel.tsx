import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.2 París 1889 · 7.5 planos · 12 piezas/remaches · 17 el hierro se dilata
// 21 crece 15 cm · 26 invierno encoge · 29.5 los ingenieros calculan la dilatación · 34 cierre
const G = 1400;
const TX = 1300; // torre
const HT = 900;
const MX = 450; // mesa de dibujo
const TERM = 1900; // termómetro
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const temperatura = (t: number) => tramos(t, [[17.2, 22], [20.5, 38], [26.2, 38], [28.4, -4], [30.0, -4], [31.5, 16]]);
const estiramiento = (t: number) => tramos(t, [[21.4, 1], [23.0, 1.07], [26.4, 1.07], [28.2, 0.985], [30.5, 0.985], [31.5, 1]]);
const invierno = (t: number) => interpolate(t, [26.0, 27.0, 30.2, 31.2], [0, 1, 1, 0], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, 1300], [3.0, 1300], [7.3, 1300], [8.0, 560], [9.4, 560], [11.2, 980], [12.2, 1180], [16.6, 1240], [17.4, 1560], [20.6, 1560], [21.4, 1420], [25.8, 1460], [29.4, 1460], [30.2, 1050]]);
  const s = tramos(t, [[0, 0.74], [3.0, 0.7], [7.3, 0.7], [8.0, 1.2], [9.4, 1.15], [11.2, 0.75], [12.2, 1.0], [16.6, 0.95], [17.4, 0.72], [20.6, 0.75], [21.4, 0.68], [25.8, 0.7], [29.4, 0.7], [30.2, 0.82], [33.8, 0.86]]);
  const sc = Math.min(s * 1.28, 1.45);
  return { x, s: sc, y: G - (1390 - 960) / sc };
};

/** Celosía en X entre dos bordes (lista de puntos izquierda/derecha a la misma altura). */
const Celosia: React.FC<{ izq: [number, number][]; der: [number, number][] }> = ({ izq, der }) => {
  const l: React.ReactNode[] = [];
  for (let i = 0; i < izq.length - 1; i++) {
    l.push(<line key={`a${i}`} x1={izq[i][0]} y1={izq[i][1]} x2={der[i + 1][0]} y2={der[i + 1][1]} stroke="#6b4a33" strokeWidth={4} />);
    l.push(<line key={`b${i}`} x1={der[i][0]} y1={der[i][1]} x2={izq[i + 1][0]} y2={izq[i + 1][1]} stroke="#6b4a33" strokeWidth={4} />);
    l.push(<line key={`c${i}`} x1={izq[i][0]} y1={izq[i][1]} x2={der[i][0]} y2={der[i][1]} stroke="#6b4a33" strokeWidth={3} />);
  }
  return <>{l}</>;
};

const lerp = (a: [number, number], b: [number, number], n: number) =>
  Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as [number, number]);

const Torre: React.FC = () => {
  const t = useT();
  const k = estiramiento(t);
  // montaje por tramos (aparecen ya enteros y caen en su sitio)
  const tramo = (desde: number) => {
    if (t < 3.2) return 1;
    const p = spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping: 13, stiffness: 140 } });
    return t < desde ? 0 : p;
  };
  const piezas = [tramo(3.7), tramo(4.6), tramo(5.5), tramo(6.4)];
  const metal = "#9c6b45";
  const pata = (lado: 1 | -1) => {
    const ext = `M${lado * 290},0 Q${lado * 220},-170 ${lado * 150},-300 L${lado * 90},-300 Q${lado * 120},-200 ${lado * 150},0 Z`;
    return (
      <g>
        <path d={ext} fill={metal} stroke={TINTA} strokeWidth={6} />
        <Celosia izq={lerp([lado * 285, -10], [lado * 150, -290], 6)} der={lerp([lado * 160, -10], [lado * 95, -290], 6)} />
      </g>
    );
  };
  const cae = (p: number) => `translate(0,${(1 - p) * -160})`;
  return (
    <g transform={`translate(${TX},${G}) scale(1,${k})`}>
      <ellipse cx={0} cy={6} rx={330} ry={22} fill="rgba(40,40,30,0.22)" />
      {piezas[0] > 0 && (
        <g opacity={Math.min(1, piezas[0] * 2)} transform={cae(piezas[0])}>
          {pata(-1)}{pata(1)}
          <path d="M-150,-170 Q0,-300 150,-170" fill="none" stroke={metal} strokeWidth={16} />
          <path d="M-150,-170 Q0,-300 150,-170" fill="none" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
      {piezas[1] > 0 && (
        <g opacity={Math.min(1, piezas[1] * 2)} transform={cae(piezas[1])}>
          <rect x={-175} y={-338} width={350} height={40} rx={6} fill="#b07d52" stroke={TINTA} strokeWidth={6} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-160 + i * 38} y={-330} width={22} height={22} fill="#7a5235" />)}
          <path d="M-115,-338 L-62,-570 L62,-570 L115,-338 Z" fill={metal} stroke={TINTA} strokeWidth={6} />
          <Celosia izq={lerp([-112, -340], [-64, -566], 6)} der={lerp([112, -340], [64, -566], 6)} />
        </g>
      )}
      {piezas[2] > 0 && (
        <g opacity={Math.min(1, piezas[2] * 2)} transform={cae(piezas[2])}>
          <rect x={-92} y={-598} width={184} height={32} rx={6} fill="#b07d52" stroke={TINTA} strokeWidth={6} />
          <path d="M-56,-598 Q-30,-720 -16,-830 L16,-830 Q30,-720 56,-598 Z" fill={metal} stroke={TINTA} strokeWidth={6} />
          <Celosia izq={lerp([-54, -600], [-17, -826], 7)} der={lerp([54, -600], [17, -826], 7)} />
        </g>
      )}
      {piezas[3] > 0 && (
        <g opacity={Math.min(1, piezas[3] * 2)} transform={cae(piezas[3])}>
          <rect x={-30} y={-862} width={60} height={34} rx={6} fill="#b07d52" stroke={TINTA} strokeWidth={6} />
          <rect x={-6} y={-905} width={12} height={46} fill={metal} stroke={TINTA} strokeWidth={4} />
          <path d="M-14,-912 L0,-930 L14,-912 Z" fill="#e8384f" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

const Edificio: React.FC<{ x: number; w: number; h: number; c: string }> = ({ x, w, h, c }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={0} y={-h} width={w} height={h} fill={c} stroke={TINTA} strokeWidth={4} />
    <path d={`M-8,${-h} L${w / 2},${-h - 60} L${w + 8},${-h} Z`} fill="#6c7a93" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: Math.floor((h - 40) / 70) }, (_, f) =>
      Array.from({ length: Math.floor(w / 46) }, (_, i) => (
        <rect key={`${f}-${i}`} x={14 + i * 46} y={-h + 24 + f * 70} width={22} height={40} rx={4} fill="#a9c7e8" stroke={TINTA} strokeWidth={2.5} />
      )),
    )}
  </g>
);

const Arbol: React.FC<{ x: number; e?: number }> = ({ x, e = 1 }) => {
  const t = useT();
  const nieve = invierno(t);
  return (
    <g transform={`translate(${x},${G + 20}) scale(${e})`}>
      <rect x={-9} y={-90} width={18} height={90} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={-130} r={62} fill={nieve > 0.5 ? "#7d9c86" : "#4c9a52"} stroke={TINTA} strokeWidth={4} />
      <circle cx={-34} cy={-104} r={36} fill={nieve > 0.5 ? "#7d9c86" : "#3f8a47"} stroke={TINTA} strokeWidth={4} />
      {nieve > 0 && <path d="M-60,-150 Q0,-200 60,-150 Q30,-170 0,-168 Q-30,-170 -60,-150 Z" fill="white" opacity={nieve} />}
    </g>
  );
};

const Farola: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${G + 30})`}>
    <rect x={-6} y={-220} width={12} height={220} fill="#2f3542" />
    <rect x={-20} y={-262} width={40} height={44} rx={8} fill="#ffe8a3" stroke={TINTA} strokeWidth={4} />
    <path d="M-26,-262 L0,-286 L26,-262 Z" fill="#2f3542" />
  </g>
);

const Termometro: React.FC = () => {
  const t = useT();
  const temp = temperatura(t);
  const nivel = interpolate(temp, [-10, 45], [0.05, 1]);
  const color = temp > 30 ? "#e03131" : temp < 5 ? "#4dabf7" : "#f76707";
  const H = 380;
  return (
    <g transform={`translate(${TERM},${G})`}>
      <rect x={-34} y={-H - 20} width={68} height={H + 10} rx={34} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-16} y={-60 - (H - 70) * nivel} width={32} height={(H - 70) * nivel + 30} rx={16} fill={color} />
      <circle cx={0} cy={-40} r={52} fill={color} stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={14} y1={-100 - i * 36} x2={30} y2={-100 - i * 36} stroke={TINTA} strokeWidth={4} />)}
      {t > 17 && (
        <g transform={`translate(110,${-60 - (H - 70) * nivel})`}>
          <rect x={-10} y={-34} width={150} height={64} rx={16} fill={color} stroke={TINTA} strokeWidth={5} />
          <text x={65} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill="white">{Math.round(temp)} °C</text>
        </g>
      )}
    </g>
  );
};

const Sol: React.FC = () => {
  const t = useT();
  const fuerza = interpolate(t, [17.2, 20.0], [0.8, 1.25], clamp);
  const visible = 1 - invierno(t);
  return (
    <g transform={`translate(1950,230) scale(${fuerza})`} opacity={visible}>
      {Array.from({ length: 14 }, (_, i) => (
        <line key={i} transform={`rotate(${i * (360 / 14) + t * 15})`} x1={0} y1={-95} x2={0} y2={-135} stroke="#ffd43b" strokeWidth={12} strokeLinecap="round" />
      ))}
      <circle r={80} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      <circle r={58} fill="#ffe57a" />
      <circle cx={-26} cy={-10} r={7} fill={TINTA} /><circle cx={22} cy={-10} r={7} fill={TINTA} />
      <path d="M-24,18 Q0,40 24,18" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const Calor: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [18.5, 19.5, 26.0, 26.6], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={a * 0.8}>
      {[-1, 0, 1].map((i) => {
        const y = G - 250 - ((t * 120 + i * 140) % 500);
        const x = TX + i * 330;
        return <path key={i} d={`M${x},${y} q20,-25 0,-50 q-20,-25 0,-50 q20,-25 0,-50`} fill="none" stroke="#ff8787" strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Nieve: React.FC = () => {
  const t = useT();
  const a = invierno(t);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {Array.from({ length: 70 }, (_, i) => {
        const x = ((i * 137) % 2600) - 200 + Math.sin(t * 1.5 + i) * 25;
        const y = ((i * 263 + t * 160) % 1500) + 100;
        return <circle key={i} cx={x} cy={y} r={6 + (i % 3) * 3} fill="white" />;
      })}
      <rect x={-400} y={G + 2} width={3600} height={26} fill="white" opacity={0.9} />
    </g>
  );
};

/** Planos que vuelan de la mesa a la torre. */
const Planos: React.FC = () => {
  const t = useT();
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const d = 9.4 + i * 0.45;
        const p = interpolate(t, [d, d + 1.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (t < d - 0.4 || p >= 1) return null;
        const x0 = MX + 20, y0 = G - 250, x1 = TX + (i - 1.5) * 120, y1 = G - 300 - i * 150;
        const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 380;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${-15 + p * 40 + i * 8}) scale(${1 - p * 0.35})`} opacity={p > 0.9 ? (1 - p) * 10 : 1}>
            <rect x={-70} y={-50} width={140} height={100} rx={6} fill="#e7f1ff" stroke={TINTA} strokeWidth={4} />
            <path d="M-50,30 L-20,-30 L20,-30 L50,30 M-35,0 L35,0 M-20,-30 L0,-45 L20,-30" fill="none" stroke="#1c7ed6" strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

const Mesa: React.FC = () => (
  <g transform={`translate(${MX},${G + 30})`}>
    <rect x={-10} y={-150} width={20} height={150} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <path d="M-60,0 L0,-120 L60,0" fill="none" stroke="#7a4a2a" strokeWidth={14} />
    <g transform="translate(0,-170) rotate(-14)">
      <rect x={-130} y={-70} width={260} height={130} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
      <rect x={-112} y={-56} width={224} height={104} fill="#e7f1ff" stroke={TINTA} strokeWidth={3} />
      <path d="M-70,30 L-30,-40 L30,-40 L70,30 M-50,0 L50,0" fill="none" stroke="#1c7ed6" strokeWidth={4} />
      <rect x={-118} y={50} width={236} height={10} fill="#ffd43b" stroke={TINTA} strokeWidth={3} />
    </g>
    {[0, 1, 2].map((i) => <rect key={i} x={-190 + i * 10} y={-20 - i * 12} width={110} height={14} fill="#e7f1ff" stroke={TINTA} strokeWidth={3} />)}
  </g>
);

const Chispas: React.FC = () => {
  const t = useT();
  if (t < 12.3 || t > 16.8) return null;
  const f = (t * 2) % 1;
  if (f > 0.35) return null;
  return (
    <g transform={`translate(${TX - 225},${G - 120})`}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 10} y1={Math.sin(a) * 10} x2={Math.cos(a) * (20 + f * 90)} y2={Math.sin(a) * (20 + f * 90)} stroke="#ffd43b" strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Barra de hierro que se dilata (tarjeta tipo motion graphics). */
const Barra: React.FC = () => {
  const t = useT();
  const p = usePop(17.8);
  if (t < 17.8 || t > 21.2) return null;
  const c = interpolate(t, [18.4, 20.0], [0, 1], clamp);
  const w = 260 + 90 * c;
  const col = `rgb(${120 + 120 * c},${130 - 60 * c},${150 - 100 * c})`;
  return (
    <g transform={`translate(1560,${G - 700}) scale(${p})`}>
      <rect x={-260} y={-130} width={520} height={260} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-72} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>barra de hierro</text>
      <rect x={-w / 2} y={-30} width={w} height={60} rx={12} fill={col} stroke={TINTA} strokeWidth={5} />
      {c > 0.1 && (
        <g opacity={c}>
          <path d={`M${-w / 2 - 10},75 L${-w / 2 - 50},75 M${-w / 2 - 38},63 L${-w / 2 - 50},75 L${-w / 2 - 38},87`} stroke="#e03131" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M${w / 2 + 10},75 L${w / 2 + 50},75 M${w / 2 + 38},63 L${w / 2 + 50},75 L${w / 2 + 38},87`} stroke="#e03131" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Regla junto a la punta que marca cuánto ha crecido. */
const Regla: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [21.6, 22.0, 29.8, 30.2], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const k = estiramiento(t);
  const top = G - (HT + 30) * k;
  const base = G - (HT + 30);
  return (
    <g opacity={a}>
      <line x1={TX + 60} y1={base} x2={TX + 200} y2={base} stroke="white" strokeWidth={5} strokeDasharray="10 8" />
      <rect x={TX + 170} y={base - 170} width={44} height={300} rx={6} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={TX + 170} y1={base - 160 + i * 30} x2={TX + 190} y2={base - 160 + i * 30} stroke={TINTA} strokeWidth={4} />)}
      <line x1={TX + 30} y1={top} x2={TX + 230} y2={top} stroke={k >= 1 ? "#e03131" : "#1c7ed6"} strokeWidth={8} />
    </g>
  );
};

/** Contador con número que sube (piezas, remaches). */
const Contador: React.FC<{ x: number; y: number; hasta: number; texto: string; desde: number; fin: number; color: string }> = ({ x, y, hasta, texto, desde, fin, color }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > fin) return null;
  const n = Math.round(interpolate(t, [desde + 0.2, desde + 1.6], [0, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const num = n.toLocaleString("es-ES").replace(/,/g, ".");
  const txt = `${num} ${texto}`;
  const w = txt.length * 34 + 60;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2 + 8} y={-46} width={w} height={96} rx={24} fill={TINTA} opacity={0.35} />
      <rect x={-w / 2} y={-54} width={w} height={96} rx={24} fill={color} stroke={TINTA} strokeWidth={5} />
      <text x={0} y={10} textAnchor="middle" fontFamily="Rotulo" fontSize={60} fill={TINTA}>{txt}</text>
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
  const nieve = invierno(t);
  const xIng = tramos(t, [[29.6, MX - 60], [31.4, 960]]);
  const xNina = tramos(t, [[20.4, 2250], [21.6, 1660]]);
  const xObr = tramos(t, [[11.4, 700], [12.4, TX - 300]]);
  const martillo = t > 12.4 && t < 16.8 && (t * 2) % 1 < 0.5;
  return (
    <g>
      <Sol />
      {/* nubes */}
      {[[200, 360, 1], [1100, 230, 0.8], [2300, 420, 1.1]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x + t * 12},${y}) scale(${e})`} opacity={0.95}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill={nieve > 0.5 ? "#dee2e6" : "white"} />
          <ellipse cx={-50} cy={-14} rx={50} ry={34} fill={nieve > 0.5 ? "#dee2e6" : "white"} />
          <ellipse cx={30} cy={-28} rx={58} ry={42} fill={nieve > 0.5 ? "#dee2e6" : "white"} />
        </g>
      ))}
      {/* ciudad al fondo */}
      <g opacity={0.9}>
        {[[-300, 220, 300, "#f1e3c8"], [-60, 200, 360, "#e9d8b8"], [160, 240, 280, "#f3e7d0"], [620, 220, 330, "#eadbc0"], [1820, 230, 300, "#f1e3c8"], [2070, 210, 360, "#e9d8b8"], [2300, 260, 290, "#f3e7d0"], [2580, 220, 340, "#eadbc0"]].map(([x, w, h, c], i) => (
          <Edificio key={i} x={x as number} w={w as number} h={h as number} c={c as string} />
        ))}
      </g>
      {/* suelo: Campo de Marte */}
      <rect x={-400} y={G} width={3600} height={1200} fill={nieve > 0.5 ? "#e9f1f4" : "url(#cesped)"} />
      <path d={`M${TX - 260},${G} L${TX - 420},${G + 420} L${TX + 420},${G + 420} L${TX + 260},${G} Z`} fill={nieve > 0.5 ? "#dfe7ea" : "#e9cf9c"} />
      {[-300, 150, 820, 1760, 2250, 2600].map((x, i) => <Arbol key={i} x={x} e={i % 2 ? 0.9 : 1.05} />)}
      <Farola x={980} /><Farola x={1620} />
      {/* primer plano: adoquines, setos, flores y bancos */}
      <rect x={-400} y={G + 330} width={3600} height={700} fill={nieve > 0.5 ? "#eef3f5" : "#c9b79c"} />
      {Array.from({ length: 60 }, (_, i) => (
        <rect key={i} x={-400 + (i % 30) * 120 + (Math.floor(i / 30) % 2) * 60} y={G + 350 + Math.floor(i / 30) * 60} width={104} height={44} rx={10} fill={nieve > 0.5 ? "#dde5e9" : "#b4a184"} />
      ))}
      {[-200, 300, 700, 1900, 2300, 2700].map((x, i) => (
        <g key={`s${i}`} transform={`translate(${x},${G + 335})`}>
          <rect x={-150} y={-70} width={300} height={74} rx={36} fill={nieve > 0.5 ? "#c5d6cc" : "#3f8a47"} stroke={TINTA} strokeWidth={4} />
          {[-110, -60, -10, 40, 90].map((fx, j) => <circle key={j} cx={fx + 10} cy={-62 + (j % 2) * 10} r={10} fill={nieve > 0.5 ? "white" : ["#ff6b6b", "#ffd43b", "#f783ac"][j % 3]} stroke={TINTA} strokeWidth={2} />)}
        </g>
      ))}
      {[1000, 1600].map((x, i) => (
        <g key={`b${i}`} transform={`translate(${x},${G + 300})`}>
          <rect x={-90} y={-46} width={180} height={16} rx={6} fill="#2e7d4f" stroke={TINTA} strokeWidth={4} />
          <rect x={-90} y={-80} width={180} height={14} rx={6} fill="#2e7d4f" stroke={TINTA} strokeWidth={4} />
          <rect x={-80} y={-30} width={10} height={36} fill="#2f3542" /><rect x={70} y={-30} width={10} height={36} fill="#2f3542" />
        </g>
      ))}
      <Mesa />
      <Calor />
      <Torre />
      <Termometro />
      <Regla />
      <Chispas />
      {/* personajes */}
      <Personaje x={xIng} y={G + 40} tipo="ingeniero" mira={1} andando={t > 29.6 && t < 31.4}
        brazo={t > 8.0 && t < 9.4 ? "baston" : t > 9.4 && t < 11.2 ? "señalar" : t > 31.6 ? "señalar" : "abajo"}
        boca={t > 31.6 ? "hablando" : t > 8 && t < 11.5 ? "sonrisa" : "cerrada"} escala={1.15} />
      {t > 11.4 && (
        <Personaje x={xObr} y={G + 60} tipo="obrero" mira={1} andando={t < 12.4} brazo={martillo ? "arriba" : "señalar"} boca={t > 15.8 ? "sonrisa" : "cerrada"} escala={1.1} />
      )}
      {t > 20.4 && (
        <Personaje x={xNina} y={G + 70} tipo="nina" mira={-1} andando={t < 21.6} brazo={t > 22.4 && t < 25.8 ? "señalar" : "abajo"}
          boca={t > 22.4 && t < 25.8 ? "o" : t > 26.4 && t < 29.4 ? "hablando" : "sonrisa"} escala={0.85} />
      )}
      <Nieve />
      <Planos />
      <Barra />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const t = useT();
  const k = estiramiento(t);
  return (
    <g>
      <Etiqueta x={TX - 300} y={G - 620} texto="TORRE EIFFEL" sub="París" desde={0.6} hasta={3.1} hacia={[TX - 60, G - 700]} tam={52} />
      <Etiqueta x={TX + 300} y={G - 420} texto="¿crece?" desde={1.8} hasta={3.1} color="#ff8fab" tam={56} />
      <Etiqueta x={TX} y={G + 220} texto="PARÍS · 1889" sub="Exposición Universal" desde={3.6} hasta={7.4} tam={60} />
      <Etiqueta x={MX} y={G - 520} texto="MILES DE PLANOS" sub="dibujados pieza a pieza" desde={8.2} hasta={11.6} hacia={[MX, G - 210]} tam={48} />
      <Contador x={TX} y={G + 170} hasta={18000} texto="piezas" desde={12.4} fin={16.9} color="#ffd43b" />
      <Contador x={TX} y={G + 290} hasta={2500000} texto="remaches" desde={14.2} fin={16.9} color="#8ce99a" />
      <Etiqueta x={1560} y={G - 960} texto="EL HIERRO SE DILATA" desde={19.6} hasta={21.0} color="#ff8787" tam={56} />
      <Etiqueta x={TX + 400} y={G - (HT + 30) * k + 110} texto={k >= 1 ? "+15 cm" : "encoge"} sub={k >= 1 ? "(exagerado para que se vea)" : undefined} desde={22.6} hasta={29.8} color={k >= 1 ? "#ffd43b" : "#a5d8ff"} tam={58} />
      <Bocadillo x={1820} y={G - 330} texto="¡Ha crecido!" desde={23.4} hasta={25.8} cola={1} />
      <Etiqueta x={TX} y={G + 220} texto="INVIERNO" desde={26.4} hasta={29.4} color="#a5d8ff" tam={64} />
      <Bocadillo x={1820} y={G - 330} texto="¡Brrr!" desde={27.0} hasta={29.4} cola={1} />
      <Etiqueta x={1100} y={G - 860} texto="ΔL = α · L · ΔT" sub="dilatación térmica" desde={30.6} hasta={34.0} color="#ffd43b" tam={70} />
      <Etiqueta x={1100} y={G + 260} texto="ingeniería = calcularlo todo" desde={32.0} hasta={34.0} color="#8ce99a" tam={50} />
    </g>
  );
};

export const torre_eiffel: DefVideo = {
  id: "torre_eiffel",
  D: [0, 3.2, 7.5, 12.0, 17.0, 21.0, 26.0, 29.5, 34.0],
  destacar: ["Eiffel", "verano", "1889", "planos", "18.000", "remaches", "calor", "dilata", "15", "centímetros", "invierno", "encogerse", "ingenieros"],
  fondo: (t) => {
    const w = invierno(t);
    const h = interpolate(t, [17.2, 20.5, 26.0, 26.6], [0, 1, 1, 0], clamp);
    const r = Math.round(125 + 70 * h - 10 * w), g = Math.round(195 - 15 * h - 10 * w), b = Math.round(240 - 70 * h - 20 * w);
    return `linear-gradient(rgb(${w > 0.5 ? 150 : r},${w > 0.5 ? 165 : g},${w > 0.5 ? 185 : b}), ${w > 0.5 ? "#e3e9ee" : "#fde9c4"} 72%)`;
  },
  camara,
  Mundo,
  defs: (
    <linearGradient id="cesped" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8fcf6a" /><stop offset="1" stopColor="#5aa548" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.6, "pop"], [1.8, "pop"], [3.2, "whoosh"], [3.7, "golpe"], [4.6, "golpe"], [5.5, "golpe"], [6.4, "golpe"], [3.6, "pop", 0.6],
    [7.5, "whoosh"], [8.2, "pop"], [9.4, "whoosh", 0.5], [9.85, "whoosh", 0.4], [10.3, "whoosh", 0.4], [11.2, "whoosh", 0.5],
    [12.4, "pop"], [13.0, "golpe", 0.4], [14.0, "golpe", 0.4], [14.2, "pop"], [15.0, "golpe", 0.4], [16.0, "golpe", 0.4], [16.0, "ding"],
    [17.0, "whoosh"], [17.8, "pop"], [19.6, "ding"], [21.0, "whoosh"], [22.6, "ding"], [23.4, "pop"], [26.0, "whoosh"], [26.4, "pop"], [27.0, "pop"],
    [29.5, "whoosh"], [30.6, "ding"], [32.0, "pop"],
  ],
  pasos: [[20.4, 21.6], [11.4, 12.4], [29.6, 31.4]],
};
