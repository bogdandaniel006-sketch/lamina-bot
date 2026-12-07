import React from "react";
import { interpolate, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA: entender las tangencias en 3 pasos (dos reglas: radio perpendicular a la tangente y centros alineados con
// el punto de tangencia → buscar el lugar del centro: bisectriz, mediatriz o paralela → marcar los puntos de
// tangencia y unir los arcos ahí) + cierre con llamada a comentar.
// Frases (diseño): 0 gancho · 4.4 error típico · 9.4 PASO 1 · 15.0 centros alineados · 20.4 PASO 2 · 25.6 PASO 3
// 31.2 web · 36.6 guárdalo + comenta · 43.2 cierre
const G = 1400;
const ER = 300; // mesa del error típico (memorizar casos)
const Z1 = 1100; // tablero con las dos reglas
const Z2 = 1900; // tablero con la bisectriz y los centros posibles
const Z3 = 2700; // tablero con el enlace y los puntos de tangencia
const LX = 3500; // portátil
const FIN = 1900; // centro del plano final
const TINTA = "#2b2233";
const AZUL = "#1c7ed6";
const ROJO = "#e03131";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

const camara = (t: number) => {
  const x = tramos(t, [[0, 1500], [4.0, 1500], [4.8, ER + 120], [9.0, ER + 120], [9.8, Z1], [20.0, Z1], [20.8, Z2], [25.2, Z2], [26.0, Z3], [30.8, Z3], [31.6, LX - 120], [36.2, LX - 120], [37.0, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.0, 0.58], [4.8, 1.0], [9.0, 1.02], [9.8, 0.92], [14.6, 0.94], [15.4, 0.96], [20.0, 0.97], [20.8, 0.92], [25.2, 0.94], [26.0, 0.92], [30.8, 0.95], [31.6, 0.98], [36.2, 1.02], [37.0, 0.56], [43.2, 0.58]]);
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
  const sal = interpolate(t, [4.0, 4.5], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  const giro = t * 40;
  return (
    <g transform={`translate(1500,${G - 1200}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-210} width={1520} height={400} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-210} width={1520} height={400} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-150} textAnchor="middle" fontFamily="Rotulo" fontSize={56} fill={TINTA}>¿TE BLOQUEAN LAS…</text>
      <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={180} fill={TINTA}>TANGENCIAS?</text>
      <rect x={-690} y={60} width={1380} height={100} rx={26} fill={TINTA} />
      <text x={0} y={132} textAnchor="middle" fontFamily="Rotulo" fontSize={62} fill="#ffd43b">entiéndelas en 3 pasos</text>
      {/* circunferencia rodando sobre una recta, tocándola en un punto */}
      <g transform="translate(-700,-280)">
        <line x1={-80} y1={60} x2={260} y2={60} stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
        <g transform={`translate(${90 + Math.sin(t * 2) * 60},0) rotate(${giro})`}>
          <circle r={56} fill="white" stroke={AZUL} strokeWidth={9} />
          <line x1={0} y1={0} x2={0} y2={56} stroke={ROJO} strokeWidth={6} />
        </g>
        <circle cx={90 + Math.sin(t * 2) * 60} cy={60} r={12} fill={ROJO} stroke={TINTA} strokeWidth={4} />
      </g>
    </g>
  );
};

/** Tablero de dibujo de pie (tamaño lámina). Contenido en coordenadas locales (-280..280, -330..330). */
const Tablero: React.FC<{ x: number; titulo: string; color: string; children?: React.ReactNode }> = ({ x, titulo, color, children }) => (
  <g transform={`translate(${x},${G - 600})`}>
    <path d="M-200,320 L-250,600 M200,320 L250,600 M0,320 L0,600" stroke="#8a5a3b" strokeWidth={22} strokeLinecap="round" />
    <path d="M-200,320 L-250,600 M200,320 L250,600 M0,320 L0,600" stroke={TINTA} strokeWidth={4} fill="none" opacity={0.4} />
    <rect x={-310} y={-360} width={620} height={720} rx={16} fill={TINTA} opacity={0.25} transform="translate(12,14)" />
    <rect x={-310} y={-360} width={620} height={720} rx={16} fill="#b07d52" stroke={TINTA} strokeWidth={7} />
    <rect x={-284} y={-334} width={568} height={668} fill="white" stroke={TINTA} strokeWidth={4} />
    <rect x={-268} y={-318} width={536} height={636} fill="none" stroke="#adb5bd" strokeWidth={2} />
    <rect x={-268} y={-318} width={536} height={54} fill={color} stroke={TINTA} strokeWidth={3} />
    <text x={0} y={-279} textAnchor="middle" fontFamily="Rotulo" fontSize={38} fill={TINTA}>{titulo}</text>
    {children}
  </g>
);

/** Ángulo recto (cuadradito) en el punto p, entre las direcciones u y v (unitarias). */
const AnguloRecto: React.FC<{ p: [number, number]; u: [number, number]; v: [number, number]; l?: number; o?: number }> = ({ p, u, v, l = 26, o = 1 }) => (
  <path d={`M${p[0] + u[0] * l},${p[1] + u[1] * l} L${p[0] + (u[0] + v[0]) * l},${p[1] + (u[1] + v[1]) * l} L${p[0] + v[0] * l},${p[1] + v[1] * l}`}
    fill="none" stroke={ROJO} strokeWidth={4} opacity={o} />
);

/** Paso 1: las dos reglas en el tablero (arriba: recta tangente; abajo: dos circunferencias tangentes). */
const Reglas: React.FC = () => {
  const t = useT();
  // regla 1: recta y = -40, centro (-40,-150), r = 110 → T = (-40,-40)
  const rec = interpolate(t, [10.0, 10.6], [0, 1], clamp);
  const c1 = pop(t, 10.8, 10);
  const radio = interpolate(t, [11.8, 12.6], [0, 1], clamp);
  const recto = pop(t, 12.9, 8);
  const ok1 = pop(t, 13.8, 8);
  // regla 2: C1 = (-100,170) r = 80; C2 a 140 de C1 en dirección -20°, r = 60
  const a = (-20 * Math.PI) / 180;
  const C1: [number, number] = [-100, 170];
  const C2: [number, number] = [C1[0] + 140 * Math.cos(a), C1[1] + 140 * Math.sin(a)];
  const T2: [number, number] = [C1[0] + 80 * Math.cos(a), C1[1] + 80 * Math.sin(a)];
  const k1 = pop(t, 15.6, 10);
  const k2 = pop(t, 16.4, 10);
  const linea = interpolate(t, [17.4, 18.4], [0, 1], clamp);
  const pT = pop(t, 18.6, 7);
  const ok2 = pop(t, 19.2, 8);
  const ext = 90;
  const A: [number, number] = [C1[0] - ext * Math.cos(a), C1[1] - ext * Math.sin(a)];
  const B: [number, number] = [C2[0] + ext * Math.cos(a), C2[1] + ext * Math.sin(a)];
  const Bt: [number, number] = [A[0] + (B[0] - A[0]) * linea, A[1] + (B[1] - A[1]) * linea];
  const Visto = ({ x, y, s }: { x: number; y: number; s: number }) => s > 0 ? (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={34} fill="#8ce99a" stroke={TINTA} strokeWidth={5} />
      <path d="M-15,0 l10,12 l20,-24" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
    </g>
  ) : null;
  return (
    <Tablero x={Z1} titulo="LAS 2 REGLAS" color="#ffe066">
      {/* regla 1 */}
      <text x={-250} y={-225} fontFamily="Rotulo" fontSize={34} fill="#868e96">1</text>
      <line x1={-240} y1={-40} x2={-240 + 480 * rec} y2={-40} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      {c1 > 0 && <circle cx={-40} cy={-150} r={110 * c1} fill="none" stroke={AZUL} strokeWidth={6} />}
      {c1 > 0.5 && <circle cx={-40} cy={-150} r={6} fill={TINTA} />}
      {radio > 0 && <line x1={-40} y1={-150} x2={-40} y2={-150 + 110 * radio} stroke={ROJO} strokeWidth={5} strokeDasharray="12 8" />}
      {recto > 0 && <AnguloRecto p={[-40, -40]} u={[0, -1]} v={[1, 0]} l={26 * recto} />}
      {recto > 0 && <text x={10} y={-62} fontFamily="Rotulo" fontSize={34 * recto} fill={ROJO}>90°</text>}
      {radio >= 1 && <circle cx={-40} cy={-40} r={10} fill={ROJO} stroke={TINTA} strokeWidth={3} />}
      <Visto x={200} y={-170} s={ok1} />
      <line x1={-250} y1={30} x2={250} y2={30} stroke="#dee2e6" strokeWidth={3} />
      {/* regla 2 */}
      <text x={-250} y={80} fontFamily="Rotulo" fontSize={34} fill="#868e96">2</text>
      {k1 > 0 && <circle cx={C1[0]} cy={C1[1]} r={80 * k1} fill="none" stroke={AZUL} strokeWidth={6} />}
      {k2 > 0 && <circle cx={C2[0]} cy={C2[1]} r={60 * k2} fill="none" stroke="#2f9e44" strokeWidth={6} />}
      {linea > 0 && <line x1={A[0]} y1={A[1]} x2={Bt[0]} y2={Bt[1]} stroke={ROJO} strokeWidth={5} strokeDasharray="12 8" />}
      {k1 > 0.5 && <circle cx={C1[0]} cy={C1[1]} r={7} fill={TINTA} />}
      {k2 > 0.5 && <circle cx={C2[0]} cy={C2[1]} r={7} fill={TINTA} />}
      {pT > 0 && <circle cx={T2[0]} cy={T2[1]} r={11 * pT} fill={ROJO} stroke={TINTA} strokeWidth={3} />}
      {pT > 0 && <text x={T2[0] - 6} y={T2[1] + 52} fontFamily="Rotulo" fontSize={34} fill={ROJO}>T</text>}
      <Visto x={200} y={260} s={ok2} />
    </Tablero>
  );
};

/** Paso 2: el centro está en un lugar geométrico. Ángulo de 42° → bisectriz → centros posibles. */
const Bisectriz: React.FC = () => {
  const t = useT();
  const V: [number, number] = [-230, 230];
  const r1 = interpolate(t, [21.0, 21.5], [0, 1], clamp);
  const r2 = interpolate(t, [21.3, 21.8], [0, 1], clamp);
  const bis = interpolate(t, [22.0, 22.9], [0, 1], clamp);
  const ang = (42 * Math.PI) / 180;
  const h = ang / 2;
  const L = 480;
  const D = [140, 260, 380];
  return (
    <Tablero x={Z2 - 80} titulo="¿DÓNDE ESTÁ EL CENTRO?" color="#a5d8ff">
      <line x1={V[0]} y1={V[1]} x2={V[0] + L * r1} y2={V[1]} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      <line x1={V[0]} y1={V[1]} x2={V[0] + L * Math.cos(ang) * r2} y2={V[1] - L * Math.sin(ang) * r2} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      {bis > 0 && <line x1={V[0]} y1={V[1]} x2={V[0] + 520 * Math.cos(h) * bis} y2={V[1] - 520 * Math.sin(h) * bis} stroke={ROJO} strokeWidth={5} strokeDasharray="14 9" />}
      {bis > 0.3 && (
        <path d={`M${V[0] + 70},${V[1]} A70,70 0 0 0 ${V[0] + 70 * Math.cos(h)},${V[1] - 70 * Math.sin(h)} M${V[0] + 90 * Math.cos(h)},${V[1] - 90 * Math.sin(h)} A90,90 0 0 0 ${V[0] + 90 * Math.cos(ang)},${V[1] - 90 * Math.sin(ang)}`}
          fill="none" stroke={ROJO} strokeWidth={4} opacity={bis} />
      )}
      {D.map((d, i) => {
        const q = pop(t, 23.0 + i * 0.55, 10);
        const c: [number, number] = [V[0] + d * Math.cos(h), V[1] - d * Math.sin(h)];
        const r = d * Math.sin(h);
        const ultimo = i === D.length - 1;
        return q > 0 && (
          <g key={i}>
            <circle cx={c[0]} cy={c[1]} r={r * q} fill="none" stroke={ultimo ? AZUL : "#a5d8ff"} strokeWidth={ultimo ? 6 : 4} />
            <circle cx={c[0]} cy={c[1]} r={7} fill={ultimo ? TINTA : "#74c0fc"} />
            {ultimo && <circle cx={c[0]} cy={V[1]} r={9 * q} fill={ROJO} stroke={TINTA} strokeWidth={3} />}
          </g>
        );
      })}
      {bis >= 1 && <text x={-100} y={176} fontFamily="Rotulo" fontSize={34} fill={ROJO} transform="rotate(-21 -100 176)">bisectriz</text>}
    </Tablero>
  );
};

/** Fichas de los tres lugares geométricos que aparecen junto al tablero del paso 2. */
const Fichas: React.FC = () => {
  const t = useT();
  const F = [
    { n: "bisectriz", s: "tangente a 2 rectas", c: "#ffc9c9", d: <g><path d="M-50,30 L60,30 M-50,30 L40,-40" stroke={TINTA} strokeWidth={5} /><path d="M-50,30 L60,-10" stroke={ROJO} strokeWidth={5} strokeDasharray="8 6" /></g> },
    { n: "mediatriz", s: "pasa por 2 puntos", c: "#d0bfff", d: <g><line x1={-50} y1={10} x2={50} y2={10} stroke={TINTA} strokeWidth={5} /><circle cx={-50} cy={10} r={7} fill={TINTA} /><circle cx={50} cy={10} r={7} fill={TINTA} /><line x1={0} y1={-40} x2={0} y2={40} stroke={ROJO} strokeWidth={5} strokeDasharray="8 6" /></g> },
    { n: "paralela", s: "a distancia = radio", c: "#b2f2bb", d: <g><line x1={-60} y1={30} x2={60} y2={30} stroke={TINTA} strokeWidth={5} /><line x1={-60} y1={-20} x2={60} y2={-20} stroke={ROJO} strokeWidth={5} strokeDasharray="8 6" /><path d="M40,30 L40,-20" stroke={TINTA} strokeWidth={3} /></g> },
  ];
  return (
    <g>
      {F.map((f, i) => {
        const q = pop(t, 23.0 + i * 0.55, 9);
        if (q <= 0) return null;
        return (
          <g key={i} transform={`translate(${Z2 + 400},${G - 840 + i * 230}) scale(${q}) rotate(${(i - 1) * 3})`}>
            <rect x={-170} y={-95} width={340} height={190} rx={18} fill={TINTA} opacity={0.25} transform="translate(8,10)" />
            <rect x={-170} y={-95} width={340} height={190} rx={18} fill={f.c} stroke={TINTA} strokeWidth={5} />
            <g transform="translate(-95,-5)">{f.d}</g>
            <text x={70} y={-12} textAnchor="middle" fontFamily="Rotulo" fontSize={38} fill={TINTA}>{f.n}</text>
            <text x={70} y={30} textAnchor="middle" fontFamily="Sans800" fontSize={19} fill={TINTA}>{f.s}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Paso 3: enlace recta-arco-recta con los puntos de tangencia marcados; comparación con un enlace con escalón. */
const Enlace: React.FC = () => {
  const t = useT();
  const rectas = interpolate(t, [26.2, 26.8], [0, 1], clamp);
  const centro = pop(t, 27.0, 9);
  const radios = interpolate(t, [27.4, 28.0], [0, 1], clamp);
  const p1 = pop(t, 28.2, 7);
  const p2 = pop(t, 28.6, 7);
  const arco = interpolate(t, [29.0, 29.8], [0, 1], clamp);
  const mal = pop(t, 30.0, 8);
  const O: [number, number] = [-20, 20];
  const R = 160;
  const largo = (Math.PI / 2) * R;
  return (
    <g>
      <Tablero x={Z3 - 60} titulo="ENLACE" color="#b2f2bb">
        {/* recta horizontal hasta T1, recta vertical desde T2 */}
        <line x1={-250} y1={O[1] + R} x2={-250 + (O[0] + 250) * rectas} y2={O[1] + R} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
        <line x1={O[0] + R} y1={-250} x2={O[0] + R} y2={-250 + (O[1] + 250) * rectas} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
        {centro > 0 && <path d={`M${O[0] - 14 * centro},${O[1]} h${28 * centro} M${O[0]},${O[1] - 14 * centro} v${28 * centro}`} stroke={TINTA} strokeWidth={5} />}
        {radios > 0 && (
          <g stroke={ROJO} strokeWidth={4} strokeDasharray="10 7">
            <line x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] + R * radios} />
            <line x1={O[0]} y1={O[1]} x2={O[0] + R * radios} y2={O[1]} />
          </g>
        )}
        {arco > 0 && (
          <path d={`M${O[0]},${O[1] + R} A${R},${R} 0 0 0 ${O[0] + R},${O[1]}`} fill="none" stroke={AZUL} strokeWidth={9} strokeLinecap="round"
            strokeDasharray={`${largo * arco} ${largo}`} />
        )}
        {p1 > 0 && (
          <g transform={`translate(${O[0]},${O[1] + R}) scale(${p1})`}>
            <circle r={13} fill={ROJO} stroke={TINTA} strokeWidth={4} />
            <text x={-14} y={58} fontFamily="Rotulo" fontSize={38} fill={ROJO}>T1</text>
          </g>
        )}
        {p2 > 0 && (
          <g transform={`translate(${O[0] + R},${O[1]}) scale(${p2})`}>
            <circle r={13} fill={ROJO} stroke={TINTA} strokeWidth={4} />
            <text x={22} y={14} fontFamily="Rotulo" fontSize={38} fill={ROJO}>T2</text>
          </g>
        )}
        {arco >= 1 && (
          <g transform="translate(-150,-150) rotate(-6)">
            <rect x={-80} y={-36} width={160} height={72} rx={14} fill="none" stroke="#2f9e44" strokeWidth={6} />
            <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="#2f9e44">BIEN</text>
          </g>
        )}
      </Tablero>
      {/* pósit: enlace mal hecho, con escalón */}
      {mal > 0 && (
        <g transform={`translate(${Z3 + 410},${G - 760}) scale(${mal}) rotate(5)`}>
          <rect x={-150} y={-150} width={300} height={300} rx={8} fill={TINTA} opacity={0.25} transform="translate(8,10)" />
          <rect x={-150} y={-150} width={300} height={300} rx={8} fill="#ffec99" stroke={TINTA} strokeWidth={5} />
          <line x1={-120} y1={70} x2={-10} y2={70} stroke={TINTA} strokeWidth={6} />
          <path d="M-10,52 A100,100 0 0 0 90,-48" fill="none" stroke={AZUL} strokeWidth={7} />
          <line x1={110} y1={-48} x2={110} y2={-130} stroke={TINTA} strokeWidth={6} />
          <circle cx={-10} cy={62} r={30} fill="none" stroke={ROJO} strokeWidth={5} />
          <circle cx={100} cy={-48} r={30} fill="none" stroke={ROJO} strokeWidth={5} />
          <text x={0} y={135} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={ROJO}>¡ESCALÓN!</text>
          <path d="M-130,-130 L130,130 M-130,130 L130,-130" stroke={ROJO} strokeWidth={12} strokeLinecap="round" opacity={0.7} />
        </g>
      )}
      {/* compás que traza el arco */}
      {t > 28.9 && t < 30.2 && (() => {
        const ang = 90 - 90 * arco;
        const cx = Z3 - 60 + O[0];
        const cy = G - 600 + O[1];
        const px = cx + R * Math.cos((ang * Math.PI) / 180);
        const py = cy + R * Math.sin((ang * Math.PI) / 180);
        const mx = (cx + px) / 2;
        const my = Math.min(cy, py) - 150;
        return (
          <g>
            <line x1={mx} y1={my} x2={cx} y2={cy} stroke="#495057" strokeWidth={10} strokeLinecap="round" />
            <line x1={mx} y1={my} x2={px} y2={py} stroke="#868e96" strokeWidth={10} strokeLinecap="round" />
            <circle cx={mx} cy={my} r={14} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
          </g>
        );
      })()}
    </g>
  );
};

/** Error típico: un montón de fichas «caso 1, caso 2…» memorizadas que se le caen encima. */
const ErrorTipico: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [4.4, 4.8, 9.2, 9.7], [0, 1, 1, 0], clamp);
  const x = pop(t, 7.2, 8);
  if (a <= 0) return null;
  const N = 9;
  return (
    <g opacity={a}>
      {Array.from({ length: N }, (_, i) => {
        const q = pop(t, 4.9 + i * 0.22, 12);
        if (q <= 0) return null;
        const col = ["#ffc9c9", "#a5d8ff", "#b2f2bb", "#ffe066", "#d0bfff"][i % 5];
        const bx = ER + 40 + ((i * 97) % 380) - 190;
        const by = G - 300 - i * 34;
        const tiembla = t > 6.8 ? Math.sin(t * 12 + i) * 4 : 0;
        return (
          <g key={i} transform={`translate(${bx},${by - (1 - q) * 500}) rotate(${((i * 37) % 30) - 15 + tiembla})`}>
            <rect x={-110} y={-62} width={220} height={124} rx={12} fill={col} stroke={TINTA} strokeWidth={5} />
            <circle cx={-60} cy={0} r={30} fill="none" stroke={TINTA} strokeWidth={4} />
            <line x1={-100} y1={30} x2={-20} y2={30} stroke={TINTA} strokeWidth={4} />
            <text x={40} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>caso {i + 1}</text>
          </g>
        );
      })}
      {t > 6.4 && (
        <text x={ER - 330 + 40} y={G - 330 + Math.sin(t * 6) * 10} textAnchor="middle" fontFamily="Rotulo" fontSize={110} fill={ROJO}>?</text>
      )}
      {x > 0 && (
        <g transform={`translate(${ER + 80},${G - 800}) scale(${x}) rotate(-6)`}>
          <rect x={-320} y={-60} width={640} height={120} rx={22} fill="white" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="Rotulo" fontSize={50} fill={TINTA}>memorizar sin entender</text>
          <path d="M-350,-90 L350,90 M-350,90 L350,-90" stroke={ROJO} strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g>
      )}
    </g>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const p = usePop(37.0, 8);
  const c = usePop(38.4, 8);
  if (t < 37.0) return null;
  const lat = 1 + 0.05 * Math.sin((t - 37.0) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - 38.4) * 6 + 1);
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
            const q = pop(t, 39.2 + i * 0.3);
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
const Estanteria: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    {[0, 1].map((f) => (
      <g key={f} transform={`translate(0,${f * 170})`}>
        <rect x={-260} y={0} width={520} height={22} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
        {Array.from({ length: 9 }, (_, i) => {
          const h = 90 + ((i * 37 + f * 13) % 50);
          const col = ["#e8590c", "#1c7ed6", "#2f9e44", "#ae3ec9", "#f59f00", "#e03131"][(i + f * 2) % 6];
          return <rect key={i} x={-240 + i * 54} y={-h} width={44} height={h} rx={4} fill={col} stroke={TINTA} strokeWidth={4} transform={i === 6 ? `rotate(12 ${-240 + i * 54} 0)` : undefined} />;
        })}
      </g>
    ))}
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[4.2, 1350], [5.0, ER - 330], [9.4, ER - 330], [10.2, Z1 - 440], [20.2, Z1 - 440], [21.0, Z2 - 480], [25.4, Z2 - 480], [26.2, Z3 - 480], [31.4, Z3 - 480], [32.2, LX - 500], [36.6, LX - 500], [37.8, FIN + 620]]);
  const anda = (t > 4.2 && t < 5.0) || (t > 9.4 && t < 10.2) || (t > 20.2 && t < 21.0) || (t > 25.4 && t < 26.2) || (t > 31.4 && t < 32.2) || (t > 36.6 && t < 37.8);
  const habla = (t > 0.6 && t < 3.8) || (t > 32.6 && t < 36.2) || (t > 38.0 && t < 42.6);
  const mira = (t > 4.2 && t < 5.0) || (t > 36.6 && t < 37.8) ? -1 : 1;
  const señala = (t > 10.6 && t < 19.8) || (t > 21.2 && t < 25.2) || (t > 26.4 && t < 31.0) || (t > 32.4 && t < 36.2);
  return (
    <g>
      {/* habitación de estudio: pared, zócalo, ventanas, estanterías, lámpara */}
      <rect x={-800} y={-400} width={4800} height={G + 400} fill="#f3e3c8" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-800 + i * 200} y={-400} width={100} height={G - 20} fill="#efdcbc" />)}
      <rect x={-800} y={G - 380} width={4800} height={380} fill="#d9b98c" />
      <line x1={-800} y1={G - 380} x2={4000} y2={G - 380} stroke={TINTA} strokeWidth={5} />
      {[-200, 1500, 3100].map((x, i) => (
        <g key={i} transform={`translate(${x},${G - 1080})`}>
          <rect x={-180} y={-190} width={360} height={340} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={7} />
          <circle cx={90} cy={-90} r={46} fill="#ffe066" />
          <path d="M-180,90 Q-40,20 60,80 Q120,50 180,70 L180,150 L-180,150 Z" fill="#8ce99a" />
          <line x1={0} y1={-190} x2={0} y2={150} stroke={TINTA} strokeWidth={7} />
          <line x1={-180} y1={-20} x2={180} y2={-20} stroke={TINTA} strokeWidth={5} />
        </g>
      ))}
      <Estanteria x={700} y={G - 1180} />
      <Estanteria x={2300} y={G - 1180} />
      <Estanteria x={3900} y={G - 1180} />
      {/* suelo de madera */}
      <rect x={-800} y={G} width={4800} height={1300} fill="#c08a5a" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-800} y1={G + 40 + i * 70} x2={4000} y2={G + 40 + i * 70} stroke="#a8744a" strokeWidth={5} />)}
      {/* mesas y tableros */}
      <Mesa x={ER} w={760} />
      <ErrorTipico />
      <Reglas />
      <Bisectriz />
      <Fichas />
      <Enlace />
      <Mesa x={LX} w={680} />
      <PortatilLamina x={LX} y={G - 216} escala={0.72} desde={31.8} pestana="Ejercicios PAU">
        <text x={30} y={50} fontFamily="Sans800" fontSize={20} fill="#2b2233">Tangencias</text>
        <line x1={30} y1={290} x2={270} y2={290} stroke="#2b2233" strokeWidth={3} />
        <circle cx={150} cy={210} r={80} fill="none" stroke="#1c7ed6" strokeWidth={3} />
        <line x1={150} y1={210} x2={150} y2={290} stroke="#e03131" strokeWidth={2} strokeDasharray="6 4" />
        <path d="M150,272 h18 v18" fill="none" stroke="#e03131" strokeWidth={2} />
        <circle cx={150} cy={290} r={6} fill="#e03131" />
        <line x1={40} y1={110} x2={260} y2={330} stroke="#adb5bd" strokeWidth={2} strokeDasharray="5 5" opacity={t > 33.0 ? 1 : 0} />
      </PortatilLamina>
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda}
        brazo={t > 37.2 ? "arriba" : señala ? "señalar" : "abajo"}
        boca={habla ? "hablando" : t > 5.6 && t < 9.0 ? "o" : "sonrisa"} escala={1.05} />
      {/* primer plano: borde de la mesa con material de dibujo */}
      <rect x={-800} y={G + 320} width={4800} height={1000} fill="#7a4a2a" />
      <rect x={-800} y={G + 320} width={4800} height={26} fill="#9c6438" />
      {[-250, 1500, 3050].map((x, i) => (
        <g key={i} transform={`translate(${x},${G + 360})`}>
          {/* compás */}
          <path d="M0,-150 L-60,20 M0,-150 L60,20" stroke="#868e96" strokeWidth={14} strokeLinecap="round" />
          <circle cx={0} cy={-150} r={18} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
          {/* escuadra */}
          <path d="M120,20 L120,-140 L280,20 Z M145,-5 L145,-80 L220,-5 Z" fill="rgba(116,192,252,0.7)" fillRule="evenodd" stroke={TINTA} strokeWidth={5} />
        </g>
      ))}
      {[[650, -8], [2250, 6], [3800, -5]].map(([x, r], i) => (
        <g key={`l${i}`} transform={`translate(${x},${G + 300}) rotate(${r})`}>
          <rect x={-110} y={-14} width={200} height={28} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
          <path d="M90,-14 L130,0 L90,14 Z" fill="#f4d6a8" stroke={TINTA} strokeWidth={5} />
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
    <Paso n={1} x={Z1 - 215} y={G + 440} desde={9.6} texto="dos reglas" />
    <Paso n={2} x={Z2 - 215} y={G + 440} desde={20.6} texto="el centro" />
    <Paso n={3} x={Z3 - 215} y={G + 440} desde={25.8} texto="marca los T" />
    <Etiqueta x={Z1} y={G + 200} texto="RADIO PERPENDICULAR" sub="a la recta tangente" desde={11.0} hasta={14.8} tam={50} />
    <Etiqueta x={Z1} y={G + 200} texto="CENTROS Y T ALINEADOS" sub="en circunferencias tangentes" desde={15.8} hasta={20.0} color="#a5d8ff" tam={48} />
    <Etiqueta x={Z2} y={G + 200} texto="¿DÓNDE PUEDE ESTAR EL CENTRO?" desde={21.0} hasta={22.9} color="#ffd43b" tam={42} />
    <Etiqueta x={Z2} y={G + 200} texto="BISECTRIZ · MEDIATRIZ · PARALELA" desde={23.0} hasta={25.4} color="#ffc9c9" tam={40} />
    <Etiqueta x={Z3} y={G + 200} texto="MARCA LOS PUNTOS DE TANGENCIA" desde={26.4} hasta={28.9} color="#ffc9c9" tam={42} />
    <Etiqueta x={Z3} y={G + 200} texto="UNE LOS ARCOS JUSTO AHÍ" sub="sin escalones" desde={29.0} hasta={31.0} color="#8ce99a" tam={48} />
    <Etiqueta x={LX} y={G + 200} texto="mesa de dibujo online" sub="compás · mediatrices · gratis" desde={33.0} hasta={36.6} color="#8ce99a" tam={52} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={40.4} hasta={43.2} color="white" tam={48} />
  </g>
);

export const tangencias_3_pasos: DefVideo = {
  id: "tangencias_3_pasos",
  D: [0, 4.4, 9.4, 15.0, 20.4, 25.6, 31.2, 36.6, 43.2],
  destacar: ["tangencias", "guarda", "error", "memorizar", "uno", "perpendicular", "alineados", "dos", "centro", "bisectriz", "mediatriz", "paralela", "tres", "tangencia", "danidemiguel.com", "Guárdalo", "comenta", "próximo"],
  fondo: () => "#f3e3c8",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [1.6, "tic", 0.4], [2.6, "tic", 0.4],
    [4.4, "whoosh"], [4.9, "pop", 0.5], [5.3, "pop", 0.5], [5.8, "pop", 0.5], [6.2, "pop", 0.5], [6.7, "pop", 0.5], [7.2, "golpe"],
    [9.4, "whoosh"], [9.6, "ding"], [10.8, "pop"], [11.0, "pop"], [11.8, "tic", 0.5], [12.9, "ding"], [13.8, "pop"],
    [15.0, "pop", 0.6], [15.6, "pop"], [16.4, "pop"], [17.4, "whoosh", 0.5], [18.6, "ding"], [19.2, "pop"],
    [20.4, "whoosh"], [20.6, "ding"], [21.0, "pop"], [22.0, "whoosh", 0.5], [23.0, "pop"], [23.55, "pop"], [24.1, "ding"],
    [25.6, "whoosh"], [25.8, "ding"], [26.4, "pop"], [27.0, "tic", 0.5], [28.2, "pop"], [28.6, "pop"], [29.0, "whoosh", 0.5], [29.8, "ding"], [30.0, "golpe"],
    [31.2, "whoosh"], [31.8, "pop"], [33.0, "pop"],
    [36.6, "whoosh"], [37.0, "golpe"], [38.4, "pop"], [39.2, "pop", 0.6], [39.5, "pop", 0.6], [39.8, "pop", 0.6], [40.4, "ding"],
  ],
  pasos: [[4.2, 5.0], [9.4, 10.2], [20.2, 21.0], [25.4, 26.2], [31.4, 32.2], [36.6, 37.8]],
};
