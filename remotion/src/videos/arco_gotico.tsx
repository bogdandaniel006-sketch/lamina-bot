import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, PortatilLamina, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.8 suelo de yeso, compás y regla · 9.2 plantillas y piedras a medida
// 13.4 arco apuntado = 2 arcos · 17.4 empuja menos, muros más altos · 22.8 arbotantes y vidrieras
// 27.2 cómo trazarlo · 32.4 web · 37.8 cierre
const G = 1400;
const TF = 620; // suelo de trazas
const BX = 1170; // banco del cantero
const CX = 1800; // catedral
const L = 520; // luz del arco (y radio)
const ALT = (L * Math.sqrt(3)) / 2; // altura del arco apuntado equilátero
const LX = 2620; // portátil
const TINTA = "#2b2233";
const PIEDRA = "#d8c9a8";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

/** Altura de los arranques del arco (los muros suben en la frase 5). */
const H = (t: number) => tramos(t, [[19.6, 360], [21.0, 470]]);

const camara = (t: number) => {
  const x = tramos(t, [[0, 1500], [3.6, 1500], [4.4, TF], [8.8, TF], [9.6, BX], [12.4, BX + 40], [13.2, CX], [17.2, CX], [17.8, CX], [22.6, CX], [27.0, CX], [27.6, CX], [32.2, CX], [33.0, LX - 120]]);
  const s = tramos(t, [[0, 0.58], [3.6, 0.6], [4.4, 1.05], [8.8, 1.08], [9.6, 1.05], [12.4, 1.0], [13.2, 0.74], [17.2, 0.76], [17.8, 0.62], [22.6, 0.64], [23.2, 0.62], [27.0, 0.64], [27.6, 0.78], [32.2, 0.8], [33.0, 0.98], [37.8, 1.02]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Puntos de un arco apuntado (dos arcos de radio L con centros en los arranques). */
const arcoPath = (cx: number, ya: number, luz: number, r: number) => {
  const xa = cx - luz / 2, xb = cx + luz / 2;
  const h = Math.sqrt(r * r - (r - luz / 2) ** 2);
  return `M${xa},${ya} A${r},${r} 0 0 1 ${cx},${ya - h} A${r},${r} 0 0 1 ${xb},${ya}`;
};

/** Dovelas del arco grande (anillo de piedras). */
const Dovelas: React.FC<{ ya: number }> = ({ ya }) => {
  const t = useT();
  const n = 7;
  const r1 = L, r2 = L + 46;
  const out: React.ReactNode[] = [];
  const llegada = pop(t, 12.9, 9);
  [-1, 1].forEach((lado) => {
    const c = [CX - (lado * L) / 2, ya];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 60, a1 = ((i + 1) / n) * 60;
      const p = (a: number, r: number) => {
        const rad = (a * Math.PI) / 180;
        return [c[0] + lado * r * Math.cos(rad), c[1] - r * Math.sin(rad)];
      };
      const pts = [p(a0, r1), p(a1, r1), p(a1, r2), p(a0, r2)];
      const clave = lado === 1 && i === n - 1;
      if (clave && t < 12.9) continue;
      out.push(
        <path key={`${lado}-${i}`} d={`M${pts.map((q) => q.join(",")).join(" L")} Z`} fill={clave ? "#f1d9a0" : PIEDRA} stroke={TINTA} strokeWidth={4}
          transform={clave ? `translate(0,${(1 - llegada) * -120})` : undefined} />,
      );
    }
  });
  return <>{out}</>;
};

/** Catedral en sección transversal. */
const Catedral: React.FC = () => {
  const t = useT();
  const h = H(t);
  const ya = G - h;
  const vid = interpolate(t, [24.6, 25.4], [0, 1], clamp);
  const arbo = [pop(t, 23.2), pop(t, 23.7)];
  const muroW = 70;
  const xi = CX - L / 2, xd = CX + L / 2;
  const apice = ya - ALT;
  const COLS = ["#e03131", "#1c7ed6", "#f59f00", "#2f9e44", "#ae3ec9"];
  return (
    <g>
      {/* naves laterales */}
      {[-1, 1].map((lado) => (
        <g key={lado}>
          <rect x={lado > 0 ? xd + muroW : CX - L / 2 - muroW - 260} y={G - 300} width={260} height={300} fill="#cdbd9b" stroke={TINTA} strokeWidth={5} />
          <path d={`M${lado > 0 ? xd + muroW : xi - muroW},${G - 300} L${lado > 0 ? xd + muroW + 280 : xi - muroW - 280},${G - 250} L${lado > 0 ? xd + muroW + 280 : xi - muroW - 280},${G - 300} Z`} fill="#6c7a93" stroke={TINTA} strokeWidth={4} />
          <path d={arcoPath(lado > 0 ? xd + muroW + 130 : xi - muroW - 130, G - 70, 150, 150)} fill="#5a4a3a" stroke={TINTA} strokeWidth={4} />
          {/* contrafuerte con pináculo */}
          <rect x={lado > 0 ? xd + muroW + 260 : xi - muroW - 330} y={G - h + 40} width={70} height={h - 40} fill="#c4b28d" stroke={TINTA} strokeWidth={5} />
          <path d={`M${lado > 0 ? xd + muroW + 260 : xi - muroW - 330},${G - h + 40} L${lado > 0 ? xd + muroW + 295 : xi - muroW - 295},${G - h - 60} L${lado > 0 ? xd + muroW + 330 : xi - muroW - 260},${G - h + 40} Z`} fill="#c4b28d" stroke={TINTA} strokeWidth={5} />
          {/* arbotante */}
          {arbo[lado > 0 ? 1 : 0] > 0 && (
            <g transform={`translate(${lado > 0 ? xd + muroW + 260 : xi - muroW - 260},${G - h + 60}) scale(${arbo[lado > 0 ? 1 : 0]})`}>
              <path d={lado > 0 ? `M0,0 Q-150,-40 -260,-90 L-260,-50 Q-150,-6 0,40 Z` : `M0,0 Q150,-40 260,-90 L260,-50 Q150,-6 0,40 Z`} fill="#bba57d" stroke={TINTA} strokeWidth={5} />
            </g>
          )}
        </g>
      ))}
      {/* muros de la nave central */}
      <rect x={xi - muroW} y={ya} width={muroW} height={h} fill={PIEDRA} stroke={TINTA} strokeWidth={5} />
      <rect x={xd} y={ya} width={muroW} height={h} fill={PIEDRA} stroke={TINTA} strokeWidth={5} />
      {/* tejado */}
      <path d={`M${xi - muroW - 30},${ya - 40} L${CX},${apice - 190} L${xd + muroW + 30},${ya - 40} Z`} fill="#5f6b80" stroke={TINTA} strokeWidth={6} />
      <path d={`M${xi - muroW},${ya} L${xi - muroW},${ya - 40} L${CX},${apice - 150} L${xd + muroW},${ya - 40} L${xd + muroW},${ya} Z`} fill="#cdbd9b" stroke={TINTA} strokeWidth={5} />
      <rect x={CX - 8} y={apice - 300} width={16} height={120} fill="#5f6b80" stroke={TINTA} strokeWidth={4} />
      <path d={`M${CX - 30},${apice - 270} h60 M${CX},${apice - 300} v-20`} stroke={TINTA} strokeWidth={6} />
      {/* interior: fondo con ventanales */}
      <path d={`${arcoPath(CX, ya, L, L)} L${xd},${G} L${xi},${G} Z`} fill="#8f7d66" />
      {[-130, 130].map((dx) => (
        <path key={dx} d={`${arcoPath(CX + dx, ya + 40, 120, 120)} L${CX + dx + 60},${G - 80} L${CX + dx - 60},${G - 80} Z`} fill={vid > 0 ? "#2b3a67" : "#d0d7de"} stroke={TINTA} strokeWidth={4} />
      ))}
      <circle cx={CX} cy={ya - ALT + 170} r={64} fill={vid > 0 ? "#2b3a67" : "#d0d7de"} stroke={TINTA} strokeWidth={4} />
      {vid > 0 && (
        <g opacity={vid}>
          {[-130, 130].map((dx) =>
            Array.from({ length: 12 }, (_, i) => (
              <rect key={`${dx}-${i}`} x={CX + dx - 50 + (i % 3) * 34} y={ya + 30 + Math.floor(i / 3) * 70 + (i % 2) * 8} width={30} height={60} rx={4} fill={COLS[(i * 3 + (dx > 0 ? 1 : 0)) % 5]} stroke={TINTA} strokeWidth={2} />
            )),
          )}
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${CX},${ya - ALT + 170} L${CX + 60 * Math.cos((i * Math.PI) / 4)},${ya - ALT + 170 + 60 * Math.sin((i * Math.PI) / 4)} A60,60 0 0 1 ${CX + 60 * Math.cos(((i + 1) * Math.PI) / 4)},${ya - ALT + 170 + 60 * Math.sin(((i + 1) * Math.PI) / 4)} Z`} fill={COLS[i % 5]} stroke={TINTA} strokeWidth={2} />
          ))}
          {/* luz de colores en el suelo */}
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={CX - 200 + i * 100} cy={G - 6} rx={46} ry={10} fill={COLS[i]} opacity={0.45 + 0.15 * Math.sin(t * 3 + i)} />
          ))}
        </g>
      )}
      {/* el arco de dovelas */}
      <Dovelas ya={ya} />
    </g>
  );
};

/** Construcción del arco: dos arcos de radio = luz con centro en cada arranque. */
const Construccion: React.FC = () => {
  const t = useT();
  const ya = G - H(t);
  const fase1 = interpolate(t, [13.6, 14.0, 17.2, 17.6], [0, 1, 1, 0], clamp);
  const fase2 = interpolate(t, [27.6, 28.0, 32.3, 32.6], [0, 1, 1, 0], clamp);
  const a = Math.max(fase1, fase2);
  if (a <= 0) return null;
  const xa = CX - L / 2, xb = CX + L / 2;
  // en la frase 1 los arcos salen a la vez que el texto; en la 7, paso a paso
  const p1 = fase2 > 0 ? pop(t, 29.0) : pop(t, 14.4);
  const p2 = fase2 > 0 ? pop(t, 30.6) : pop(t, 15.4);
  const compas = fase2 > 0 ? (t < 30.4 ? xa : xb) : -9999;
  const abre = fase2 > 0 ? interpolate(t, [28.0, 28.8], [0.2, 1], clamp) : 0;
  return (
    <g opacity={a}>
      <line x1={xa - 60} y1={ya} x2={xb + 60} y2={ya} stroke="white" strokeWidth={5} strokeDasharray="14 10" />
      {p1 > 0 && (
        <g opacity={Math.min(1, p1)}>
          <path d={`M${xb},${ya} A${L},${L} 0 0 0 ${CX},${ya - ALT}`} fill="none" stroke="#ffd43b" strokeWidth={9} transform={`rotate(${(1 - p1) * -20} ${xa} ${ya})`} />
          <line x1={xa} y1={ya} x2={CX} y2={ya - ALT} stroke="#ffd43b" strokeWidth={4} strokeDasharray="10 8" />
        </g>
      )}
      {p2 > 0 && (
        <g opacity={Math.min(1, p2)}>
          <path d={`M${xa},${ya} A${L},${L} 0 0 1 ${CX},${ya - ALT}`} fill="none" stroke="#ff8fab" strokeWidth={9} transform={`rotate(${(1 - p2) * 20} ${xb} ${ya})`} />
          <line x1={xb} y1={ya} x2={CX} y2={ya - ALT} stroke="#ff8fab" strokeWidth={4} strokeDasharray="10 8" />
        </g>
      )}
      {[xa, xb].map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={ya} r={16} fill={i ? "#ff8fab" : "#ffd43b"} stroke={TINTA} strokeWidth={5} />
          <text x={x} y={ya + 70} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="white" stroke={TINTA} strokeWidth={8} paintOrder="stroke">{i ? "B" : "A"}</text>
        </g>
      ))}
      {p1 > 0 && p2 > 0 && <circle cx={CX} cy={ya - ALT} r={14} fill="white" stroke={TINTA} strokeWidth={5} />}
      {/* compás gigante (frase 7) */}
      {fase2 > 0 && <Compas x={compas} y={ya} abre={abre} lado={t < 30.4 ? 1 : -1} />}
    </g>
  );
};

/** Compás: punta en (x, y), la otra pata hacia `lado`; abre 0..1 → apertura L. */
const Compas: React.FC<{ x: number; y: number; abre: number; lado: 1 | -1; e?: number }> = ({ x, y, abre, lado, e = 1 }) => {
  const d = L * abre * e;
  const alto = 360 * e;
  const top: [number, number] = [x + (lado * d) / 2, y - Math.sqrt(Math.max(0, alto * alto - (d / 2) ** 2))];
  return (
    <g>
      <line x1={x} y1={y} x2={top[0]} y2={top[1]} stroke="#495057" strokeWidth={16 * e} strokeLinecap="round" />
      <line x1={x + lado * d} y1={y} x2={top[0]} y2={top[1]} stroke="#868e96" strokeWidth={16 * e} strokeLinecap="round" />
      <line x1={x} y1={y} x2={top[0]} y2={top[1]} stroke={TINTA} strokeWidth={3} />
      <circle cx={top[0]} cy={top[1]} r={22 * e} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      <rect x={top[0] - 7 * e} y={top[1] - 56 * e} width={14 * e} height={36 * e} rx={5} fill="#495057" stroke={TINTA} strokeWidth={3} />
      <circle cx={x + lado * d} cy={y} r={8 * e} fill="#1c7ed6" stroke={TINTA} strokeWidth={3} />
    </g>
  );
};

/** Suelo de yeso con las trazas (visto en escorzo). */
const SueloTrazas: React.FC = () => {
  const t = useT();
  const lineas = [pop(t, 4.6), pop(t, 5.4), pop(t, 6.0), pop(t, 6.8)];
  return (
    <g transform={`translate(${TF},${G + 130})`}>
      <path d="M-430,-90 L430,-90 L500,120 L-500,120 Z" fill="#f4efe2" stroke={TINTA} strokeWidth={6} />
      <path d="M-500,120 L500,120 L500,150 L-500,150 Z" fill="#d6cbb2" stroke={TINTA} strokeWidth={5} />
      {/* trazas viejas, muy suaves */}
      <g transform="scale(1,0.36)" opacity={0.25}>
        <path d={arcoPath(-250, 220, 220, 220)} fill="none" stroke="#868e96" strokeWidth={5} />
        <path d={arcoPath(260, 220, 180, 140)} fill="none" stroke="#868e96" strokeWidth={5} />
      </g>
      <g transform="translate(0,90) scale(1,0.36)">
        {lineas[0] > 0 && <line x1={-300 * lineas[0]} y1={0} x2={300 * lineas[0]} y2={0} stroke="#c92a2a" strokeWidth={8} />}
        {lineas[1] > 0 && <path d="M220,0 A440,440 0 0 0 0,-381" fill="none" stroke="#1c7ed6" strokeWidth={8} opacity={Math.min(1, lineas[1])} />}
        {lineas[2] > 0 && <path d="M-220,0 A440,440 0 0 1 0,-381" fill="none" stroke="#1c7ed6" strokeWidth={8} opacity={Math.min(1, lineas[2])} />}
        {lineas[3] > 0 && <path d={arcoPath(0, 0, 440, 440)} fill="none" stroke="#1d1a22" strokeWidth={6} transform={`translate(0,${-60 * (1 - Math.min(1, lineas[3]))})`} />}
        {lineas[3] > 0 && <path d={arcoPath(0, 0, 360, 360)} fill="none" stroke="#1d1a22" strokeWidth={6} />}
        {[-220, 220].map((x) => <circle key={x} cx={x} cy={0} r={14} fill="#c92a2a" />)}
      </g>
      {/* compás y regla sobre el suelo */}
      {t > 4.8 && (
        <g transform="translate(250,40) rotate(-12)">
          <rect x={-200} y={-10} width={300} height={22} rx={4} fill="#c98b4f" stroke={TINTA} strokeWidth={4} />
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={-190 + i * 30} y1={-10} x2={-190 + i * 30} y2={2} stroke={TINTA} strokeWidth={3} />)}
        </g>
      )}
    </g>
  );
};

/** Banco del cantero: bloque que se convierte en dovela con su plantilla. */
const BancoCantero: React.FC = () => {
  const t = useT();
  const pl = pop(t, 9.8);
  const tallado = interpolate(t, [10.8, 12.0], [0, 1], clamp);
  const vuela = interpolate(t, [12.2, 12.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const golpe = t > 10.8 && t < 12.0 && (t * 2.5) % 1 < 0.3;
  const yBloque = G - 150;
  // dovela que viaja a la clave del arco
  const yaF = G - H(t);
  const destino: [number, number] = [CX + 20, yaF - ALT - 10];
  const bx = BX + (destino[0] - BX) * vuela;
  const by = yBloque - 40 + (destino[1] - (yBloque - 40)) * vuela - Math.sin(Math.PI * vuela) * 300;
  const forma = `M${-80 + 26 * tallado},-50 L${80 - 26 * tallado},-50 L80,40 L-80,40 Z`;
  return (
    <g>
      {/* banco */}
      <rect x={BX - 130} y={G - 100} width={260} height={30} rx={6} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
      <rect x={BX - 110} y={G - 70} width={24} height={70} fill="#6b4a33" stroke={TINTA} strokeWidth={4} />
      <rect x={BX + 86} y={G - 70} width={24} height={70} fill="#6b4a33" stroke={TINTA} strokeWidth={4} />
      {/* plantilla de madera */}
      {pl > 0 && (
        <g transform={`translate(${BX + 40},${G - 300}) scale(${pl}) rotate(-8)`}>
          <path d="M-60,-40 L60,-40 L80,40 L-80,40 Z" fill="none" stroke="#c98b4f" strokeWidth={14} strokeLinejoin="round" />
          <path d="M-60,-40 L60,-40 L80,40 L-80,40 Z" fill="none" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
      {/* bloque → dovela */}
      {vuela < 1 && (
        <g transform={`translate(${bx},${vuela > 0 ? by : yBloque - 40}) rotate(${vuela * 180})`}>
          <path d={forma} fill={tallado > 0.95 ? "#f1d9a0" : PIEDRA} stroke={TINTA} strokeWidth={5} transform="scale(1,-1)" />
        </g>
      )}
      {golpe && (
        <g transform={`translate(${BX - 60},${yBloque - 60})`}>
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return <rect key={i} x={Math.cos(a) * 50} y={Math.sin(a) * 50} width={12} height={12} fill={PIEDRA} stroke={TINTA} strokeWidth={2} />;
          })}
        </g>
      )}
    </g>
  );
};

/** Tarjetas comparativas: medio punto vs apuntado con flechas de empuje. */
const Comparacion: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [17.6, 17.9, 22.6, 22.9], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const p1 = pop(t, 17.8), p2 = pop(t, 18.4);
  const f = interpolate(t, [18.8, 19.6], [0, 1], clamp);
  const tarjeta = (x: number, p: number, apuntado: boolean) => (
    <g transform={`translate(${x},${G + 260}) scale(${p * 1.25})`}>
      <rect x={-230} y={-170} width={460} height={300} rx={26} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-120} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>{apuntado ? "apuntado" : "medio punto"}</text>
      <path d={apuntado ? arcoPath(0, 80, 200, 200) : "M-100,80 A100,100 0 0 1 100,80"} fill="none" stroke={TINTA} strokeWidth={16} />
      <rect x={-120} y={80} width={40} height={40} fill={PIEDRA} stroke={TINTA} strokeWidth={4} />
      <rect x={80} y={80} width={40} height={40} fill={PIEDRA} stroke={TINTA} strokeWidth={4} />
      {f > 0 && [-1, 1].map((l) => {
        const len = (apuntado ? 50 : 110) * f;
        return (
          <g key={l}>
            <line x1={l * 122} y1={70} x2={l * (122 + len)} y2={70} stroke="#e03131" strokeWidth={12} strokeLinecap="round" />
            <path d={`M${l * (122 + len + 14)},70 l${-l * 24},-16 l0,32 Z`} fill="#e03131" />
            <line x1={l * 100} y1={60} x2={l * 100} y2={60 + 60 * f} stroke="#1c7ed6" strokeWidth={10} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
  return <g opacity={a}>{tarjeta(CX - 330, p1, false)}{tarjeta(CX + 330, p2, true)}</g>;
};

const Arbol: React.FC<{ x: number; e?: number }> = ({ x, e = 1 }) => (
  <g transform={`translate(${x},${G}) scale(${e})`}>
    <rect x={-10} y={-90} width={20} height={90} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <circle cx={0} cy={-140} r={66} fill="#4c9a52" stroke={TINTA} strokeWidth={4} />
    <circle cx={36} cy={-110} r={38} fill="#3f8a47" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Casita: React.FC<{ x: number; w: number; h: number }> = ({ x, w, h }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={0} y={-h} width={w} height={h} fill="#f3e7d0" stroke={TINTA} strokeWidth={4} />
    {[0.2, 0.5, 0.8].map((f) => <line key={f} x1={w * f} y1={-h} x2={w * f} y2={0} stroke="#7a4a2a" strokeWidth={10} />)}
    <line x1={0} y1={-h / 2} x2={w} y2={-h / 2} stroke="#7a4a2a" strokeWidth={10} />
    <path d={`M-16,${-h} L${w / 2},${-h - 90} L${w + 16},${-h} Z`} fill="#a0522d" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Grúa de rueda medieval (fondo). */
const Grua: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${G})`}>
      <path d="M-20,0 L0,-560 L20,0 Z" fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
      <line x1={0} y1={-540} x2={-260} y2={-500} stroke="#8a5a3b" strokeWidth={18} />
      <line x1={-240} y1={-500} x2={-240} y2={-300 + Math.sin(t) * 40} stroke={TINTA} strokeWidth={4} />
      <rect x={-270} y={-300 + Math.sin(t) * 40} width={60} height={44} fill={PIEDRA} stroke={TINTA} strokeWidth={4} />
      <g transform={`translate(70,-110) rotate(${t * 40})`}>
        <circle r={100} fill="none" stroke="#8a5a3b" strokeWidth={14} />
        {[0, 45, 90, 135].map((a) => <line key={a} transform={`rotate(${a})`} x1={-100} y1={0} x2={100} y2={0} stroke="#8a5a3b" strokeWidth={8} />)}
      </g>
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
  const xMae = tramos(t, [[3.9, 140], [5.0, 330], [26.8, 330], [27.8, 1180]]);
  const xCan = tramos(t, [[9.2, 1560], [10.2, BX - 160]]);
  const xNina = tramos(t, [[32.4, 2960], [33.6, LX - 400]]);
  const golpe = t > 10.8 && t < 12.0 && (t * 2.5) % 1 < 0.5;
  return (
    <g>
      {/* nubes */}
      {[[100, G - 1250, 1], [1200, G - 1350, 0.8], [2400, G - 1200, 1.1]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x + t * 10},${y}) scale(${e})`}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" />
          <ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" />
          <ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
        </g>
      ))}
      {/* colinas, pueblo medieval y grúa */}
      <path d={`M-500,${G - 220} Q200,${G - 420} 900,${G - 260} Q1600,${G - 400} 2300,${G - 240} Q2900,${G - 380} 3400,${G - 260} L3400,${G} L-500,${G} Z`} fill="#a9c98a" />
      {[[-380, 200, 230], [-120, 170, 280], [2700, 200, 240], [2960, 180, 300]].map(([x, w, h], i) => <Casita key={i} x={x} w={w} h={h} />)}
      <Grua x={2420} />
      {[-200, 920, 2280, 3150].map((x, i) => <Arbol key={i} x={x} e={i % 2 ? 0.9 : 1.05} />)}
      {/* suelo de obra */}
      <rect x={-500} y={G} width={3900} height={1300} fill="#c9a97a" />
      {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-480 + i * 98} cy={G + 40 + (i % 3) * 26} rx={22} ry={8} fill="#b8966a" />)}
      <Catedral />
      <BancoCantero />
      <SueloTrazas />
      <Construccion />
      {/* mesa del portátil */}
      <g transform={`translate(${LX},${G})`}>
        <rect x={-340} y={-180} width={680} height={34} rx={8} fill="#8a5a3b" stroke={TINTA} strokeWidth={5} />
        <rect x={-300} y={-146} width={30} height={146} fill="#6b4a33" stroke={TINTA} strokeWidth={4} />
        <rect x={270} y={-146} width={30} height={146} fill="#6b4a33" stroke={TINTA} strokeWidth={4} />
      </g>
      <PortatilLamina x={LX} y={G - 186} escala={0.7} desde={32.8} pestana="Ejercicios PAU">
        <line x1={50} y1={300} x2={250} y2={300} stroke="#868e96" strokeWidth={2} />
        <path d="M250,300 A200,200 0 0 0 150,127" fill="none" stroke="#1c7ed6" strokeWidth={4} />
        <path d="M50,300 A200,200 0 0 1 150,127" fill="none" stroke="#e8384f" strokeWidth={4} />
        <path d="M50,300 L50,350 M250,300 L250,350" stroke="#2b2233" strokeWidth={4} />
        <circle cx={50} cy={300} r={5} fill="#e03131" /><circle cx={250} cy={300} r={5} fill="#e03131" /><circle cx={150} cy={127} r={5} fill="#2b2233" />
        <text x={40} y={330} fontFamily="Sans800" fontSize={18} fill="#2b2233">A</text>
        <text x={252} y={330} fontFamily="Sans800" fontSize={18} fill="#2b2233">B</text>
        <path d="M50,300 L150,127" stroke="#adb5bd" strokeWidth={1.5} strokeDasharray="5 4" />
        <text x={70} y={60} fontFamily="Sans800" fontSize={20} fill="#2b2233">ARCO APUNTADO</text>
      </PortatilLamina>
      {/* personajes */}
      <Personaje x={xMae} y={G + 30} tipo="maestro" mira={1} andando={(t > 3.9 && t < 5.0) || (t > 26.8 && t < 27.8)}
        brazo={(t > 5.2 && t < 8.8) || (t > 28.0 && t < 32.2) ? "señalar" : t > 14.4 && t < 17.0 ? "arriba" : "abajo"}
        boca={(t > 5.2 && t < 8.6) || (t > 28.0 && t < 32.0) ? "hablando" : "sonrisa"} escala={1.15} />
      {t > 9.2 && (
        <Personaje x={xCan} y={G + 50} tipo="obrero" mira={1} andando={t < 10.2} brazo={golpe ? "arriba" : t > 12.2 && t < 13.4 ? "señalar" : "abajo"}
          boca={t > 12.2 && t < 13.6 ? "sonrisa" : "cerrada"} escala={1.05} />
      )}
      {t > 32.4 && (
        <Personaje x={xNina} y={G + 40} tipo="nina" mira={1} andando={t < 33.6} brazo={t > 33.8 ? "señalar" : "abajo"}
          boca={t > 33.8 && t < 37.4 ? "hablando" : "sonrisa"} escala={0.95} />
      )}
      <Comparacion />
      {/* primer plano: sillares, herramientas y hierba */}
      <rect x={-500} y={G + 330} width={3900} height={900} fill="#9c8462" />
      {Array.from({ length: 26 }, (_, i) => (
        <g key={i} transform={`translate(${-460 + i * 150},${G + 330 + (i % 2) * 30})`}>
          <rect x={-60} y={-50} width={120} height={66} rx={6} fill={i % 3 ? PIEDRA : "#c8b48e"} stroke={TINTA} strokeWidth={4} />
          <line x1={-40} y1={-30} x2={30} y2={-30} stroke="#b9a882" strokeWidth={4} />
        </g>
      ))}
      {Array.from({ length: 34 }, (_, i) => {
        const x = -480 + i * 115;
        return <path key={`h${i}`} d={`M${x},${G + 300} q10,-50 16,-58 q-2,34 8,58 q8,-42 18,-46 q-4,26 6,46 Z`} fill="#5f8f45" stroke={TINTA} strokeWidth={3} />;
      })}
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const t = useT();
  const ya = G - H(t);
  return (
    <g>
      <Etiqueta x={CX} y={G + 210} texto="CATEDRAL GÓTICA" desde={0.5} hasta={3.7} tam={64} />
      <Etiqueta x={950} y={G - 700} texto="¿dibujada en el suelo?" desde={1.7} hasta={3.7} hacia={[TF + 80, G + 60]} color="#ff8fab" tam={50} />
      <Etiqueta x={TF + 60} y={G - 640} texto="SUELO DE YESO" sub="trazas a tamaño real" desde={5.0} hasta={9.1} hacia={[TF + 120, G + 70]} tam={52} />
      <Etiqueta x={TF - 260} y={G + 320} texto="compás" desde={6.0} hasta={9.1} color="#a5d8ff" tam={44} />
      <Etiqueta x={TF + 280} y={G + 320} texto="regla" desde={6.4} hasta={9.1} color="#ffe8cc" tam={44} />
      <Etiqueta x={BX + 40} y={G - 520} texto="PLANTILLA" desde={10.0} hasta={13.3} hacia={[BX + 40, G - 340]} tam={50} />
      <Etiqueta x={BX - 40} y={G + 220} texto="piedra a medida" desde={11.4} hasta={13.3} color="#8ce99a" tam={48} />
      <Etiqueta x={CX} y={G + 220} texto="ARCO APUNTADO" sub="= 2 arcos de circunferencia" desde={13.8} hasta={17.3} tam={60} />
      <Etiqueta x={CX + 560} y={ya - 560} texto="más alto" desde={20.0} hasta={22.7} hacia={[CX + L / 2 + 70, ya]} color="#8ce99a" tam={56} />
      <Etiqueta x={CX} y={G - 1330} texto="empuja menos hacia los lados" desde={19.4} hasta={22.7} color="#ff8787" tam={58} />
      <Etiqueta x={CX - 600} y={G - 760} texto="ARBOTANTES" desde={23.6} hasta={27.0} hacia={[CX - L / 2 - 170, G - H(t) - 10]} tam={50} />
      <Etiqueta x={CX + 580} y={G - 800} texto="VIDRIERAS" desde={25.0} hasta={27.0} hacia={[CX + 130, G - H(t) + 160]} color="#b197fc" tam={50} />
      <Etiqueta x={CX} y={G + 220} texto="radio = AB" sub="pincha en A, luego en B" desde={28.4} hasta={32.2} color="#ffd43b" tam={58} />
      <Bocadillo x={LX - 380} y={G - 470} texto="¡Lo practico!" desde={36.0} hasta={37.8} cola={-1} />
      <Etiqueta x={LX} y={G + 200} texto="compás · escuadra · cartabón" sub="gratis" desde={34.4} hasta={37.8} color="#8ce99a" tam={44} />
    </g>
  );
};

export const arco_gotico: DefVideo = {
  id: "arco_gotico",
  D: [0, 3.8, 9.2, 13.4, 17.4, 22.8, 27.2, 32.4, 37.8],
  destacar: ["góticas", "suelo", "yeso", "compás", "plantillas", "apuntado", "circunferencia", "altos", "arbotantes", "vidrieras", "danidemiguel.com"],
  fondo: (t) => {
    const v = interpolate(t, [24.6, 25.4], [0, 1], clamp);
    return `linear-gradient(rgb(${Math.round(130 + 20 * v)},${Math.round(196 - 10 * v)},${Math.round(236 - 10 * v)}), #fbe8c8 72%)`;
  },
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.5, "pop"], [1.7, "pop"],
    [3.8, "whoosh"], [4.6, "tic"], [5.0, "pop"], [5.4, "tic"], [6.0, "tic"], [6.4, "pop", 0.6], [6.8, "ding", 0.6],
    [9.2, "whoosh"], [9.8, "pop"], [10.8, "golpe", 0.5], [11.2, "golpe", 0.5], [11.4, "pop"], [11.6, "golpe", 0.5], [12.2, "whoosh"], [12.9, "golpe"],
    [13.4, "whoosh"], [13.8, "pop"], [14.4, "tic"], [15.4, "tic"], [16.0, "ding"],
    [17.4, "whoosh"], [17.8, "pop"], [18.4, "pop"], [19.4, "pop"], [19.6, "whoosh", 0.5], [20.0, "ding"],
    [22.8, "whoosh"], [23.2, "golpe"], [23.6, "golpe"], [24.6, "ding"], [25.0, "pop"],
    [27.2, "whoosh"], [28.0, "tic"], [28.4, "pop"], [29.0, "tic"], [30.4, "tic"], [30.6, "tic"], [31.2, "ding"],
    [32.4, "whoosh"], [32.8, "pop"], [34.4, "pop"], [36.0, "pop"],
  ],
  pasos: [[3.9, 5.0], [9.2, 10.2], [26.8, 27.8], [32.4, 33.6]],
};
