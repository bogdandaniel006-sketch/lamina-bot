import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA: las vistas de una pieza en sistema europeo (alzado, planta debajo, perfil izquierdo a la DERECHA).
// Frases (diseño): 0 gancho · 3.6 error típico (perfil a la izquierda) · 9.6 PASO 1 elegir el alzado
// 15.2 PASO 2 planta debajo, perfil izq. a la derecha · 20.4 por qué (la vista cae detrás de la pieza)
// 26.0 PASO 3 líneas de referencia (anchura/altura) · 31.6 profundidad con la recta a 45° · 38.0 guárdalo · 43.2 cierre
//
// Pieza: bloque en L. Base 3×2 (ancho×fondo) y 1 de alto; columna a la izquierda de 1×2 y 1 más de alto.
// Alzado = L (sin aristas ocultas). Planta = rectángulo 3×2 con la arista del escalón. Perfil izquierdo = cuadrado
// 2×2 con la arista del escalón OCULTA (discontinua) a media altura.
const G = 1400;
const ER = 350; // lámina con el error
const TB = 1300; // mesa con la pieza (paso 1) y final
const LAM = 2500; // lámina grande (pasos 2 y 3)
const FIN = 1300;
const TINTA = "#2b2233";
const AZUL = "#1c7ed6";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// Vistas en la lámina grande (u = 120)
const U = 120;
const AX = 2080; // izquierda del alzado y la planta
const AT = G - 840; // arriba del alzado
const AB = G - 600; // abajo del alzado
const PT = G - 520; // arriba de la planta (lado de atrás)
const PB = G - 280; // abajo de la planta
const FX = 2520; // izquierda del perfil
const AR = AX + 3 * U; // derecha del alzado (2440)

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const camara = (t: number) => {
  const x = tramos(t, [[0, 1300], [3.2, 1300], [4.0, ER + 40], [9.2, ER + 40], [10.0, TB], [14.8, TB], [15.6, LAM], [25.6, LAM], [26.4, LAM + 20], [37.6, LAM + 20], [38.4, FIN]]);
  const s = tramos(t, [[0, 0.56], [3.2, 0.58], [4.0, 1.0], [9.2, 1.02], [10.0, 1.0], [14.8, 1.02], [15.6, 0.92], [25.6, 0.93], [26.4, 0.95], [37.6, 0.96], [38.4, 0.56], [43.2, 0.58]]);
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
  const sal = interpolate(t, [3.2, 3.7], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.025 * Math.sin(t * 5);
  return (
    <g transform={`translate(1300,${G - 1180}) scale(${p * lat})`} opacity={sal}>
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill={TINTA} opacity={0.3} transform="translate(16,18)" />
      <rect x={-760} y={-150} width={1520} height={330} rx={44} fill="#ffd43b" stroke={TINTA} strokeWidth={10} />
      <text x={0} y={-20} textAnchor="middle" fontFamily="Rotulo" fontSize={112} fill={TINTA}>VISTAS DE UNA PIEZA</text>
      <rect x={-560} y={36} width={1120} height={110} rx={26} fill={TINTA} />
      <text x={0} y={114} textAnchor="middle" fontFamily="Rotulo" fontSize={72} fill="#ffd43b">colócalas bien en 3 pasos</text>
    </g>
  );
};

// --- dibujos de las vistas (en un sistema local con u = tamaño de unidad) ---
const Alzado: React.FC<{ u: number; c?: string; w?: number }> = ({ u, c = TINTA, w = 6 }) => (
  <path d={`M0,${2 * u} L${3 * u},${2 * u} L${3 * u},${u} L${u},${u} L${u},0 L0,0 Z`} fill="#fff9db" stroke={c} strokeWidth={w} strokeLinejoin="round" />
);
const Planta: React.FC<{ u: number; c?: string; w?: number }> = ({ u, c = TINTA, w = 6 }) => (
  <g>
    <rect x={0} y={0} width={3 * u} height={2 * u} fill="#e7f5ff" stroke={c} strokeWidth={w} />
    <line x1={u} y1={0} x2={u} y2={2 * u} stroke={c} strokeWidth={w} />
  </g>
);
const Perfil: React.FC<{ u: number; c?: string; w?: number }> = ({ u, c = TINTA, w = 6 }) => (
  <g>
    <rect x={0} y={0} width={2 * u} height={2 * u} fill="#ebfbee" stroke={c} strokeWidth={w} />
    <line x1={0} y1={u} x2={2 * u} y2={u} stroke={c} strokeWidth={w * 0.7} strokeDasharray={`${u * 0.14} ${u * 0.1}`} />
  </g>
);

/** Ojo con flecha de mirada (mira hacia la derecha si dir = 1). */
const Ojo: React.FC<{ x: number; y: number; p: number; dir?: 1 | -1 }> = ({ x, y, p, dir = 1 }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x},${y}) scale(${dir * p},${p})`}>
      <path d="M-44,0 Q0,-36 44,0 Q0,36 -44,0 Z" fill="white" stroke={TINTA} strokeWidth={6} />
      <circle cx={10} cy={0} r={15} fill="#4dabf7" stroke={TINTA} strokeWidth={4} />
      <circle cx={14} cy={-2} r={6} fill={TINTA} />
    </g>
  );

/** Pieza en L en perspectiva caballera, sobre la mesa. */
const Pieza: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  const P = (a: number, b: number, c: number) => `${x + a * k + b * k * 0.36},${y - c * k - b * k * 0.36}`;
  const poly = (pts: [number, number, number][], fill: string) => (
    <polygon points={pts.map((q) => P(...q)).join(" ")} fill={fill} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
  );
  return (
    <g>
      {poly([[3, 0, 0], [3, 2, 0], [3, 2, 1], [3, 0, 1]], "#e8590c")}
      {poly([[1, 0, 1], [3, 0, 1], [3, 2, 1], [1, 2, 1]], "#ffc078")}
      {poly([[1, 0, 1], [1, 2, 1], [1, 2, 2], [1, 0, 2]], "#e8590c")}
      {poly([[0, 0, 2], [1, 0, 2], [1, 2, 2], [0, 2, 2]], "#ffc078")}
      {poly([[0, 0, 0], [3, 0, 0], [3, 0, 1], [1, 0, 1], [1, 0, 2], [0, 0, 2]], "#ff922b")}
    </g>
  );
};

/** Zona del error: perfil a la IZQUIERDA (mal) → se va a la DERECHA (bien). */
const ZonaError: React.FC = () => {
  const t = useT();
  const u = 70;
  const ax = ER - 105, ay = G - 660;
  const ap = pop(t, 4.0);
  const pf = pop(t, 4.6);
  const mal = pop(t, 5.8, 8);
  const mueve = interpolate(t, [7.4, 8.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ok = pop(t, 8.3, 8);
  const px = interpolate(mueve, [0, 1], [ax - 60 - 2 * u, ax + 3 * u + 60]);
  return (
    <g>
      {/* caballete */}
      <path d={`M${ER - 250},${G} L${ER - 180},${G - 860} M${ER + 250},${G} L${ER + 180},${G - 860} M${ER},${G} L${ER},${G - 300}`} stroke="#8a5a3b" strokeWidth={22} strokeLinecap="round" />
      <rect x={ER - 360} y={G - 860} width={720} height={540} rx={10} fill="white" stroke={TINTA} strokeWidth={7} />
      <rect x={ER - 340} y={G - 840} width={680} height={500} fill="none" stroke="#adb5bd" strokeWidth={3} />
      <rect x={ER - 420} y={G - 330} width={840} height={26} rx={8} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
      {ap > 0 && (
        <g transform={`translate(${ax},${ay}) scale(${ap})`}>
          <Alzado u={u} w={5} />
          <text x={1.5 * u} y={2 * u + 46} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill={TINTA}>ALZADO</text>
        </g>
      )}
      {pf > 0 && (
        <g transform={`translate(${px},${ay}) scale(${pf})`}>
          <Perfil u={u} w={5} c={mueve > 0.5 ? "#2f9e44" : TINTA} />
          <text x={u} y={2 * u + 46} textAnchor="middle" fontFamily="Sans800" fontSize={24} fill={TINTA}>PERFIL IZQ.</text>
        </g>
      )}
      {mal > 0 && mueve < 0.2 && (
        <g transform={`translate(${ax - 60 - u},${ay + u}) scale(${mal})`} opacity={1 - mueve * 5}>
          <path d="M-110,-110 L110,110 M-110,110 L110,-110" stroke="#e03131" strokeWidth={22} strokeLinecap="round" />
        </g>
      )}
      {mueve > 0 && mueve < 1 && (
        <path d={`M${ax - 60},${ay - 50} Q${ax + 1.5 * u},${ay - 200} ${ax + 3 * u + 140},${ay - 50}`} fill="none" stroke="#2f9e44" strokeWidth={10} strokeDasharray="20 14" />
      )}
      {ok > 0 && (
        <g transform={`translate(${ax + 3 * u + 60 + u},${ay - 70}) scale(${ok})`}>
          <circle r={46} fill="#8ce99a" stroke={TINTA} strokeWidth={6} />
          <path d="M-20,2 l14,16 l28,-34" fill="none" stroke={TINTA} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Paso 1: dos candidatas a alzado sobre la mesa de la pieza. */
const Candidatas: React.FC = () => {
  const t = useT();
  const a = pop(t, 10.8);
  const b = pop(t, 11.8);
  const veredicto = pop(t, 12.8, 8);
  const sal = interpolate(t, [15.0, 15.4], [1, 0], clamp);
  const u = 60;
  return (
    <g opacity={sal}>
      {a > 0 && (
        <g transform={`translate(${TB - 190},${G - 640}) scale(${a}) rotate(-3)`}>
          <rect x={-140} y={-120} width={280} height={240} rx={16} fill="white" stroke={TINTA} strokeWidth={6} />
          <g transform={`translate(${-1.5 * u},${-u - 10})`}><Alzado u={u} w={5} /></g>
          <text x={0} y={100} textAnchor="middle" fontFamily="Sans800" fontSize={24} fill={TINTA}>vista de frente</text>
          {veredicto > 0 && (
            <g transform={`translate(118,-104) scale(${veredicto})`}>
              <circle r={40} fill="#8ce99a" stroke={TINTA} strokeWidth={6} />
              <path d="M-18,2 l12,14 l26,-30" fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
            </g>
          )}
        </g>
      )}
      {b > 0 && (
        <g transform={`translate(${TB + 190},${G - 640}) scale(${b}) rotate(3)`}>
          <rect x={-140} y={-120} width={280} height={240} rx={16} fill="white" stroke={TINTA} strokeWidth={6} />
          <g transform={`translate(${-u},${-u - 10})`}><Perfil u={u} w={5} /></g>
          <text x={0} y={100} textAnchor="middle" fontFamily="Sans800" fontSize={24} fill={TINTA}>vista lateral</text>
          {veredicto > 0 && (
            <g transform={`translate(118,-104) scale(${veredicto})`}>
              <circle r={40} fill="#ffc9c9" stroke={TINTA} strokeWidth={6} />
              <path d="M-16,-16 L16,16 M-16,16 L16,-16" stroke="#e03131" strokeWidth={8} strokeLinecap="round" />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Lámina grande: pasos 2 y 3. */
const LaminaGrande: React.FC = () => {
  const t = useT();
  const al = pop(t, 15.8);
  const pl = interpolate(t, [16.8, 17.6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const pe = interpolate(t, [18.2, 19.0], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  // por qué: ojo a la izquierda y mirada que atraviesa la pieza
  const ojo = pop(t, 20.8);
  const rayo = crece(t, 21.6, 23.2);
  const brillo = t > 23.2 && t < 25.6 ? 1 + 0.06 * Math.sin((t - 23.2) * 10) : 1;
  const salePorque = interpolate(t, [25.6, 26.0], [1, 0], clamp);
  // paso 3: líneas de referencia
  const v = crece(t, 26.8, 27.8);
  const h = crece(t, 28.6, 29.6);
  // profundidad: recta a 45°
  const r45 = crece(t, 32.0, 33.0);
  const hp = crece(t, 33.4, 34.2);
  const vp = crece(t, 34.6, 35.4);
  const okp = pop(t, 35.8, 8);
  const L = { stroke: AZUL, strokeWidth: 4, strokeDasharray: "14 9" };
  return (
    <g>
      {/* tablero */}
      <rect x={LAM - 560} y={G - 940} width={1120} height={780} rx={14} fill="#8a5a3b" stroke={TINTA} strokeWidth={7} />
      <rect x={LAM - 530} y={G - 910} width={1060} height={720} fill="white" stroke={TINTA} strokeWidth={4} />
      <rect x={LAM - 510} y={G - 890} width={1020} height={680} fill="none" stroke="#adb5bd" strokeWidth={3} />
      {/* cajetín */}
      <g transform={`translate(${LAM + 250},${G - 250})`}>
        <rect x={0} y={0} width={250} height={50} fill="white" stroke={TINTA} strokeWidth={3} />
        <text x={125} y={34} textAnchor="middle" fontFamily="Sans800" fontSize={22} fill={TINTA}>SISTEMA EUROPEO</text>
      </g>
      <path d={`M${LAM - 300},${G - 160} L${LAM - 360},${G} M${LAM + 300},${G - 160} L${LAM + 360},${G}`} stroke="#8a5a3b" strokeWidth={22} strokeLinecap="round" />

      {/* paso 3: líneas de referencia (debajo de las vistas) */}
      {v > 0 && (
        <g>
          <line x1={AX} y1={AB} x2={AX} y2={AB + (PB - AB) * v} {...L} />
          <line x1={AX + U} y1={G - 720} x2={AX + U} y2={G - 720 + (PB - G + 720) * v} {...L} />
          <line x1={AR} y1={AB} x2={AR} y2={AB + (PB - AB) * v} {...L} />
        </g>
      )}
      {h > 0 && (
        <g>
          <line x1={AX + U} y1={AT} x2={AX + U + (FX + 2 * U + 20 - AX - U) * h} y2={AT} {...L} />
          <line x1={AR} y1={G - 720} x2={AR + (FX + 2 * U + 20 - AR) * h} y2={G - 720} {...L} />
          <line x1={AR} y1={AB} x2={AR + (FX + 2 * U + 20 - AR) * h} y2={AB} {...L} />
        </g>
      )}
      {r45 > 0 && <line x1={FX - 30} y1={PT - 30} x2={FX - 30 + 300 * r45} y2={PT - 30 + 300 * r45} stroke="#e8590c" strokeWidth={7} />}
      {r45 >= 1 && (
        <g>
          <path d={`M${FX + 50},${PT} A50,50 0 0 1 ${FX + 35},${PT + 35}`} fill="none" stroke="#e8590c" strokeWidth={4} />
          <text x={FX + 70} y={PT + 22} fontFamily="Rotulo" fontSize={34} fill="#e8590c">45°</text>
        </g>
      )}
      {hp > 0 && (
        <g>
          <line x1={AR} y1={PT} x2={AR + (FX - AR) * hp} y2={PT} {...L} stroke="#e8590c" />
          <line x1={AR} y1={PB} x2={AR + (FX + 2 * U - AR) * hp} y2={PB} {...L} stroke="#e8590c" />
        </g>
      )}
      {vp > 0 && (
        <g>
          <line x1={FX} y1={PT} x2={FX} y2={PT + (AB - PT) * vp} {...L} stroke="#e8590c" />
          <line x1={FX + 2 * U} y1={PB} x2={FX + 2 * U} y2={PB + (AB - PB) * vp} {...L} stroke="#e8590c" />
        </g>
      )}

      {/* vistas */}
      {al > 0 && (
        <g transform={`translate(${AX + 1.5 * U},${AT + U}) scale(${al}) translate(${-1.5 * U},${-U})`}>
          <Alzado u={U} c={h >= 1 && v >= 1 ? "#2f9e44" : TINTA} />
          <text x={1.5 * U} y={2 * U + 32} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill={TINTA}>ALZADO</text>
        </g>
      )}
      {pl > 0 && (
        <g transform={`translate(${AX},${AT + (PT - AT) * pl})`} opacity={Math.min(1, pl * 2)}>
          <Planta u={U} c={v >= 1 ? "#2f9e44" : TINTA} />
          <text x={1.5 * U} y={2 * U + 32} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill={TINTA}>PLANTA</text>
        </g>
      )}
      {pe > 0 && (
        <g transform={`translate(${AX + (FX - AX) * pe + U},${AT + U}) scale(${brillo}) translate(${-U},${-U})`} opacity={Math.min(1, pe * 2)}>
          <Perfil u={U} c={okp > 0 ? "#2f9e44" : h >= 1 ? "#2f9e44" : TINTA} />
          <text x={U} y={-18} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill={TINTA}>PERFIL IZQ.</text>
        </g>
      )}

      {/* por qué */}
      {salePorque > 0 && (
        <g opacity={salePorque}>
          <Ojo x={AX - 80} y={G - 720} p={ojo} />
          {rayo > 0 && (
            <g>
              <line x1={AX - 30} y1={G - 720} x2={AX - 30 + (FX + U - AX + 30) * rayo} y2={G - 720} stroke="#e8590c" strokeWidth={9} strokeDasharray="22 14" />
              <path d={`M${AX - 30 + (FX + U - AX + 30) * rayo},${G - 720} l-30,-20 l0,40 z`} fill="#e8590c" />
            </g>
          )}
        </g>
      )}
      {okp > 0 && (
        <g transform={`translate(${FX + 2 * U + 20},${PB - 40}) scale(${okp}) rotate(-8)`}>
          <rect x={-130} y={-50} width={260} height={100} rx={20} fill="#8ce99a" stroke={TINTA} strokeWidth={6} />
          <text x={0} y={18} textAnchor="middle" fontFamily="Rotulo" fontSize={52} fill={TINTA}>✓ CUADRA</text>
        </g>
      )}
    </g>
  );
};

/** Final: marcapáginas «GUÁRDALO» + bocadillo «COMENTA». */
const Final: React.FC = () => {
  const t = useT();
  const p = usePop(38.4, 8);
  const c = usePop(39.6, 8);
  if (t < 38.4) return null;
  const lat = 1 + 0.05 * Math.sin((t - 38.4) * 6);
  const lat2 = 1 + 0.04 * Math.sin((t - 39.6) * 6 + 1);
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
            const q = pop(t, 40.4 + i * 0.3);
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
  const xN = tramos(t, [[3.8, 1640], [4.8, ER + 470], [9.8, ER + 470], [10.8, TB - 420], [15.4, TB - 420], [16.4, LAM - 480], [38.0, LAM - 480], [39.0, FIN + 640]]);
  const anda = (t > 3.8 && t < 4.8) || (t > 9.8 && t < 10.8) || (t > 15.4 && t < 16.4) || (t > 38.0 && t < 39.0);
  const habla = (t > 0.4 && t < 3.2) || (t > 39.4 && t < 43.0);
  const mira = (t > 3.8 && t < 9.8) || t > 38.0 ? -1 : 1;
  const brazo: "arriba" | "señalar" | "abajo" = t > 38.8 ? "arriba" : (t > 5.6 && t < 9.4) || (t > 11 && t < 15) || (t > 16 && t < 37.6) ? "señalar" : "abajo";
  const boca: "hablando" | "o" | "sonrisa" = habla ? "hablando" : (t > 5.8 && t < 7.2) || (t > 20.8 && t < 22.4) ? "o" : "sonrisa";
  return (
    <g>
      {/* aula: pared, zócalo, ventana, estantería, reloj */}
      <rect x={-800} y={-400} width={4800} height={G + 400} fill="#e7e1f5" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-800 + i * 200} y={-400} width={100} height={G + 400} fill="#dfd7f0" />)}
      <rect x={-800} y={G - 380} width={4800} height={380} fill="#cfc4ea" />
      <line x1={-800} y1={G - 380} x2={4000} y2={G - 380} stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(${TB},${G - 1000})`}>
        <rect x={-180} y={-200} width={360} height={380} rx={12} fill="#a5d8ff" stroke={TINTA} strokeWidth={7} />
        <circle cx={70} cy={-90} r={46} fill="#ffe066" />
        <path d="M-180,130 Q-60,50 40,120 Q110,70 180,110 L180,180 L-180,180 Z" fill="#8ce99a" />
        <line x1={0} y1={-200} x2={0} y2={180} stroke={TINTA} strokeWidth={7} />
        <line x1={-180} y1={-10} x2={180} y2={-10} stroke={TINTA} strokeWidth={7} />
      </g>
      <g transform={`translate(${ER - 560},${G - 900})`}>
        {[0, 200].map((y) => (
          <g key={y}>
            <rect x={-160} y={y + 120} width={320} height={20} fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-150 + i * 50} y={y + 120 - (70 + (i % 3) * 18)} width={40} height={70 + (i % 3) * 18} rx={4} fill={["#5b3cc4", "#e8590c", "#1c7ed6", "#2f9e44"][i % 4]} stroke={TINTA} strokeWidth={3} />)}
          </g>
        ))}
      </g>
      <g transform={`translate(${LAM + 820},${G - 900})`}>
        <circle r={80} fill="white" stroke={TINTA} strokeWidth={8} />
        <line x1={0} y1={0} x2={0} y2={-56} stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
        <line x1={0} y1={0} x2={40} y2={10} stroke={TINTA} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 20})`} />
        <circle r={8} fill={TINTA} />
      </g>
      <ZonaError />
      <LaminaGrande />
      {/* suelo */}
      <rect x={-800} y={G} width={4800} height={1300} fill="#c99a6b" />
      {Array.from({ length: 24 }, (_, i) => <line key={i} x1={-800 + i * 200} y1={G} x2={-800 + i * 200 - 120} y2={G + 1300} stroke="#b4855a" strokeWidth={5} />)}
      {/* mesa con la pieza */}
      <Mesa x={TB} w={640} />
      <Pieza x={TB - 150} y={G - 212} k={90} />
      <Candidatas />
      <Personaje x={xN} y={G + 60} tipo="nina" mira={mira} andando={anda} brazo={brazo} boca={boca} escala={1.05} />
      {/* primer plano: alfombra, mochilas, láminas por el suelo */}
      <rect x={-800} y={G + 320} width={4800} height={1000} fill="#1c7ed6" />
      {Array.from({ length: 48 }, (_, i) => <rect key={i} x={-800 + i * 100} y={G + 320} width={50} height={22} fill="#339af0" />)}
      {[[-260, "#e8590c"], [1900, "#5b3cc4"], [3250, "#2f9e44"]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x},${G + 380})`}>
          <rect x={-110} y={-140} width={220} height={190} rx={40} fill={c as string} stroke={TINTA} strokeWidth={6} />
          <rect x={-70} y={-60} width={140} height={80} rx={18} fill="rgba(0,0,0,0.15)" stroke={TINTA} strokeWidth={4} />
          <path d="M-60,-140 Q0,-210 60,-140" fill="none" stroke={TINTA} strokeWidth={10} />
        </g>
      ))}
      {[[620, -8], [1050, 6], [2350, -4], [2900, 9]].map(([x, r], i) => (
        <g key={`h${i}`} transform={`translate(${x},${G + 300}) rotate(${r})`}>
          <rect x={-80} y={-50} width={160} height={110} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
          <path d="M-50,30 L-50,-20 L-10,-20 L-10,5 L50,5 L50,30 Z" fill="none" stroke={AZUL} strokeWidth={4} />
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
    <Paso n={1} x={TB - 215} y={G + 440} desde={9.8} texto="el alzado" />
    <Paso n={2} x={LAM - 530} y={G + 440} desde={15.4} texto="colócalas" />
    <Paso n={3} x={LAM + 40} y={G + 440} desde={26.2} texto="comprueba" />
    <Etiqueta x={ER} y={G + 200} texto="MAL: perfil izq. a la izquierda" desde={5.8} hasta={7.3} color="#ffc9c9" tam={44} />
    <Etiqueta x={ER} y={G + 200} texto="SISTEMA EUROPEO" sub="perfil izq. a la DERECHA" desde={7.6} hasta={9.4} color="#8ce99a" tam={52} />
    <Etiqueta x={TB} y={G + 200} texto="ALZADO = la vista que más cuenta" desde={10.8} hasta={12.6} color="#ffd43b" tam={46} />
    <Etiqueta x={TB} y={G + 200} texto="más detalle · menos aristas ocultas" desde={12.8} hasta={15.0} color="#a5d8ff" tam={44} />
    <Etiqueta x={LAM - 260} y={G + 200} texto="PLANTA: debajo del alzado" desde={17.0} hasta={18.2} color="#a5d8ff" tam={46} />
    <Etiqueta x={LAM} y={G + 200} texto="PERFIL IZQ.: a su DERECHA" desde={18.4} hasta={20.4} color="#8ce99a" tam={48} />
    <Etiqueta x={LAM} y={G + 200} texto="miras desde la IZQUIERDA..." desde={20.8} hasta={23.0} color="#ffd43b" tam={48} />
    <Etiqueta x={LAM} y={G + 200} texto="...y la vista cae DETRÁS" sub="al otro lado: a la derecha" desde={23.2} hasta={25.8} color="#ffc078" tam={48} />
    <Etiqueta x={LAM} y={G + 200} texto="alzado y planta: misma ANCHURA" desde={27.0} hasta={28.5} color="#a5d8ff" tam={46} />
    <Etiqueta x={LAM} y={G + 200} texto="alzado y perfil: misma ALTURA" desde={28.8} hasta={31.4} color="#a5d8ff" tam={46} />
    <Etiqueta x={LAM} y={G + 200} texto="PROFUNDIDAD: recta a 45°" sub="de la planta al perfil" desde={32.2} hasta={37.6} color="#ffc078" tam={50} />
    <Etiqueta x={FIN} y={G + 220} texto="¿y el próximo tema? dímelo" desde={41.4} hasta={44.0} color="white" tam={48} />
  </g>
);

export const vistas_europeo_3_pasos: DefVideo = {
  id: "vistas_europeo_3_pasos",
  D: [0, 3.6, 9.6, 15.2, 20.4, 26.0, 31.6, 38.0, 43.2],
  destacar: ["vistas", "guarda", "error", "izquierda", "derecha", "uno", "alzado", "ocultas", "dos", "planta", "perfil", "detrás", "tres", "anchura", "altura", "profundidad", "cuarenta", "grados", "Guárdalo", "comenta"],
  fondo: () => "#e7e1f5",
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [1.8, "tic", 0.5],
    [3.6, "whoosh"], [4.0, "pop"], [4.6, "pop"], [5.8, "golpe"], [7.4, "whoosh", 0.6], [8.3, "ding"],
    [9.6, "whoosh"], [9.8, "ding"], [10.4, "pop", 0.6], [10.8, "pop"], [11.8, "pop"], [12.8, "ding"], [13.0, "golpe", 0.5],
    [15.2, "whoosh"], [15.4, "ding"], [15.8, "pop"], [16.8, "whoosh", 0.5], [17.0, "pop"], [18.2, "whoosh", 0.5], [18.4, "pop"],
    [20.4, "whoosh", 0.6], [20.8, "pop"], [21.6, "whoosh", 0.6], [23.2, "ding"],
    [26.0, "whoosh"], [26.2, "ding"], [26.8, "tic"], [27.0, "pop"], [28.6, "tic"], [28.8, "pop"],
    [31.6, "whoosh", 0.6], [32.0, "tic"], [32.2, "pop"], [33.4, "tic"], [34.6, "tic"], [35.8, "ding"],
    [38.0, "whoosh"], [38.4, "golpe"], [39.6, "pop"], [40.4, "pop", 0.5], [40.7, "pop", 0.5], [41.0, "pop", 0.5], [41.4, "pop"],
  ],
  pasos: [[3.8, 4.8], [9.8, 10.8], [15.4, 16.4], [38.0, 39.0]],
};
