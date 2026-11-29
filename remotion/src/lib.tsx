import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing, staticFile } from "remotion";

export const FPS = 30;
export const s2f = (s: number) => Math.round(s * FPS);

/** Interpolación por tramos con suavizado. keys: [[segundo, valor], ...] */
export const tramos = (t: number, keys: [number, number][], ease = Easing.inOut(Easing.cubic)) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) return interpolate(t, [t0, t1], [v0, v1], { easing: ease });
  }
  return keys[keys.length - 1][1];
};

/** Reloj: convierte el tiempo real (el de la voz) al tiempo "de diseño" de la animación. */
export const Reloj = React.createContext<(t: number) => number>((t) => t);
export const useT = () => React.useContext(Reloj)(useCurrentFrame() / FPS);

/** Mapa a tramos entre tiempos de diseño (D) y tiempos reales (R). */
export const mapa = (D: number[], R: number[]) => {
  const f = (a: number[], b: number[]) => (t: number) => {
    if (t <= a[0]) return b[0] + (t - a[0]);
    for (let i = 0; i < a.length - 1; i++) if (t <= a[i + 1]) return b[i] + ((t - a[i]) / (a[i + 1] - a[i])) * (b[i + 1] - b[i]);
    return b[b.length - 1] + (t - a[a.length - 1]);
  };
  return { aDiseno: f(R, D), aReal: f(D, R) };
};

/** Valor 0→1 con rebote que empieza en el segundo `desde`. */
export const usePop = (desde: number, damping = 11) => {
  const t = useT();
  const { fps } = useVideoConfig();
  return spring({ frame: Math.round((t - desde) * FPS), fps, config: { damping, stiffness: 160, mass: 0.7 } });
};

export const fuentes = `
@font-face { font-family: Rotulo; src: url(${staticFile("fuentes/Rotulo.ttf")}); }
@font-face { font-family: Sans800; src: url(${staticFile("fuentes/Sans800.ttf")}); }
@font-face { font-family: Subtitulo; src: url(${staticFile("fuentes/Subtitulo.ttf")}); }
`;

const TINTA = "#2b2233";

/** Personaje ilustrado. Origen en los pies. */
export const Personaje: React.FC<{
  x: number; y: number; tipo: "tales" | "egipcio"; mira?: 1 | -1; andando?: boolean;
  brazo?: "abajo" | "señalar" | "arriba" | "baston"; boca?: "cerrada" | "hablando" | "sonrisa" | "o";
  escala?: number; aparece?: number;
}> = ({ x, y, tipo, mira = 1, andando = false, brazo = "abajo", boca = "cerrada", escala = 1, aparece }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fase = t * 9;
  const swing = andando ? Math.sin(fase) * 22 : 0;
  const bob = andando ? Math.abs(Math.sin(fase)) * -7 : Math.sin(t * 2.2) * 1.5;
  const parpadeo = (t % 3.3) < 0.12 ? 0.15 : 1;
  const hablando = boca === "hablando" ? 0.4 + Math.abs(Math.sin(t * 14)) * 0.8 : 0;
  const pop = aparece !== undefined ? spring({ frame: frame - s2f(aparece), fps: FPS, config: { damping: 12 } }) : 1;

  const piel = tipo === "tales" ? "#eeb98f" : "#b97a4b";
  const sombraPiel = tipo === "tales" ? "#d89b70" : "#9a6038";
  const ropa = tipo === "tales" ? "#f4f1ea" : "#fbf7ee";

  const anguloDelantero =
    brazo === "señalar" ? -100 : brazo === "arriba" ? -155 : brazo === "baston" ? -25 : -swing * 0.8 + 6;
  const anguloTrasero = andando ? swing * 0.8 + 6 : 10;

  const Brazo = ({ ang, delante }: { ang: number; delante: boolean }) => (
    <g transform={`translate(${delante ? 22 : -18},-168) rotate(${ang})`}>
      <path d="M-11,0 Q-14,40 -9,72 L9,72 Q14,40 11,0 Z" fill={tipo === "tales" ? ropa : piel} stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={80} r={12} fill={piel} stroke={TINTA} strokeWidth={4} />
    </g>
  );

  return (
    <g transform={`translate(${x},${y + bob}) scale(${mira * escala * pop},${escala * pop})`}>
      <ellipse cx={0} cy={4 - bob} rx={48} ry={9} fill="rgba(60,30,10,0.25)" />
      {/* piernas */}
      <g transform={`translate(-10,-62) rotate(${swing})`}>
        <rect x={-8} y={0} width={16} height={58} rx={7} fill={piel} stroke={TINTA} strokeWidth={4} />
        <path d="M-10,52 h28 a6,6 0 0 1 0,12 h-28 z" fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      </g>
      <g transform={`translate(10,-62) rotate(${-swing})`}>
        <rect x={-8} y={0} width={16} height={58} rx={7} fill={piel} stroke={TINTA} strokeWidth={4} />
        <path d="M-10,52 h28 a6,6 0 0 1 0,12 h-28 z" fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      </g>
      <Brazo ang={anguloTrasero} delante={false} />
      {/* cuerpo */}
      {tipo === "tales" ? (
        <g>
          <path d="M-36,-178 Q-46,-110 -52,-48 Q0,-38 52,-48 Q46,-110 36,-178 Q0,-192 -36,-178 Z" fill={ropa} stroke={TINTA} strokeWidth={4} />
          <path d="M-30,-176 Q8,-120 44,-60" fill="none" stroke="#3b6fd8" strokeWidth={16} strokeLinecap="round" />
          <path d="M-20,-120 Q-24,-80 -30,-52 M10,-110 Q8,-80 12,-50" fill="none" stroke="#d8d2c4" strokeWidth={3} />
        </g>
      ) : (
        <g>
          <path d="M-30,-178 Q-34,-130 -30,-100 L30,-100 Q34,-130 30,-178 Q0,-188 -30,-178 Z" fill={piel} stroke={TINTA} strokeWidth={4} />
          <path d="M-30,-104 L-42,-50 Q0,-42 42,-50 L30,-104 Z" fill={ropa} stroke={TINTA} strokeWidth={4} />
          <path d="M-8,-102 L0,-52 L8,-102" fill="#e9d9b0" stroke={TINTA} strokeWidth={3} />
          <path d="M-30,-176 Q0,-150 30,-176" fill="none" stroke="#e7b424" strokeWidth={13} />
          <path d="M-30,-176 Q0,-150 30,-176" fill="none" stroke="#2e7dd1" strokeWidth={4} strokeDasharray="6 8" />
        </g>
      )}
      {/* cabeza */}
      <g transform="translate(0,-214)">
        <rect x={-10} y={14} width={20} height={20} fill={piel} stroke={TINTA} strokeWidth={4} />
        {tipo === "egipcio" && <path d="M-40,-8 Q-44,-48 0,-50 Q44,-48 40,-8 L42,30 L24,30 L22,-4 L-22,-4 L-24,30 L-42,30 Z" fill="#1d1a22" />}
        <circle cx={0} cy={-6} r={36} fill={piel} stroke={TINTA} strokeWidth={4} />
        <circle cx={-34} cy={-2} r={8} fill={sombraPiel} stroke={TINTA} strokeWidth={3} />
        {tipo === "tales" && (
          <>
            <path d="M-34,-20 Q-40,-40 -22,-44 M34,-20 Q40,-38 26,-44" fill="none" stroke="#c9c9c9" strokeWidth={10} strokeLinecap="round" />
            <path d="M-30,6 Q-30,52 0,58 Q30,52 30,6 Q16,20 0,18 Q-16,20 -30,6 Z" fill="#d9d9d9" stroke={TINTA} strokeWidth={4} />
            <path d="M-18,-26 q8,-5 16,0 M6,-26 q8,-5 16,0" fill="none" stroke="#9c9c9c" strokeWidth={5} strokeLinecap="round" />
          </>
        )}
        {tipo === "egipcio" && (
          <path d="M-38,-14 Q-36,-46 0,-46 Q36,-46 38,-14 Q20,-30 0,-28 Q-20,-30 -38,-14 Z" fill="#1d1a22" />
        )}
        {/* ojos */}
        <ellipse cx={-6} cy={-10} rx={5} ry={7 * parpadeo} fill={TINTA} />
        <ellipse cx={16} cy={-10} rx={5} ry={7 * parpadeo} fill={TINTA} />
        {tipo === "egipcio" && <path d="M-14,-12 h-8 M24,-12 h8" stroke={TINTA} strokeWidth={3} />}
        <path d="M30,-2 q8,6 0,10" fill="none" stroke={TINTA} strokeWidth={3} />
        {/* boca */}
        {boca === "sonrisa" && <path d="M0,12 Q10,22 22,12" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />}
        {boca === "cerrada" && <path d="M2,14 h16" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />}
        {boca === "hablando" && <ellipse cx={11} cy={14} rx={8} ry={3 + hablando * 5} fill="#7a2a2a" stroke={TINTA} strokeWidth={3} />}
        {boca === "o" && <ellipse cx={11} cy={15} rx={6} ry={8} fill="#7a2a2a" stroke={TINTA} strokeWidth={3} />}
      </g>
      <Brazo ang={anguloDelantero} delante />
    </g>
  );
};

/** Etiqueta tipo motion graphics con línea guía hacia un punto. */
export const Etiqueta: React.FC<{
  x: number; y: number; texto: string; desde: number; hasta?: number; color?: string;
  hacia?: [number, number]; tam?: number; sub?: string;
}> = ({ x, y, texto, desde, hasta, color = "#ffd43b", hacia, tam = 44, sub }) => {
  const t = useT();
  const p = usePop(desde);
  const salida = hasta !== undefined ? interpolate(t, [hasta, hasta + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (t < desde || salida <= 0) return null;
  const linea = interpolate(t, [desde, desde + 0.4], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ancho = texto.length * tam * 0.56 + 56;
  const alto = tam + (sub ? tam * 0.75 : 0) + 34;
  return (
    <g opacity={salida}>
      {hacia && (
        <>
          <line x1={x} y1={y} x2={x + (hacia[0] - x) * linea} y2={y + (hacia[1] - y) * linea} stroke="white" strokeWidth={5} strokeDasharray="10 9" />
          <circle cx={hacia[0]} cy={hacia[1]} r={11 * linea} fill={color} stroke={TINTA} strokeWidth={4} />
        </>
      )}
      <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * -8})`}>
        <rect x={-ancho / 2 + 8} y={-alto / 2 + 10} width={ancho} height={alto} rx={22} fill={TINTA} opacity={0.35} />
        <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={22} fill={color} stroke={TINTA} strokeWidth={5} />
        <text x={0} y={sub ? -alto / 2 + tam + 12 : tam * 0.36} textAnchor="middle" fontFamily="Rotulo" fontSize={tam} fill={TINTA}>{texto}</text>
        {sub && <text x={0} y={alto / 2 - 22} textAnchor="middle" fontFamily="Sans800" fontSize={tam * 0.6} fill={TINTA}>{sub}</text>}
      </g>
    </g>
  );
};

export type Frase = { desde: number; hasta: number; texto: string; destacar?: string[] };

/** Subtítulos arriba: una sola línea corta; la palabra que se dice va resaltada con un recuadro. */
const MAX_CHARS = 20;
const trozos = (palabras: string[]) => {
  const out: number[][] = [];
  let cur: number[] = [], len = 0;
  palabras.forEach((p, i) => {
    if (cur.length && len + 1 + p.length > MAX_CHARS) { out.push(cur); cur = []; len = 0; }
    cur.push(i); len += (len ? 1 : 0) + p.length;
  });
  if (cur.length) out.push(cur);
  // evita una palabra suelta al final: la junta con la línea anterior
  if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2].push(...out.pop()!);
  return out;
};

export type Palabra = { p: string; desde: number; hasta: number };
export type FraseVoz = { texto: string; desde: number; hasta: number; palabras: Palabra[] };

export const Subtitulos: React.FC<{ frases: FraseVoz[]; destacar?: string[] }> = ({ frases, destacar = [] }) => {
  const t = useCurrentFrame() / FPS; // tiempo real de la voz
  const k = frases.findIndex((f, i) => t >= f.desde - 0.05 && t < (i + 1 < frases.length ? frases[i + 1].desde - 0.05 : f.hasta + 0.6));
  if (k < 0) return null;
  const f = frases[k];
  const palabras = f.palabras.map((w) => w.p);
  let actual = -1;
  f.palabras.forEach((w, i) => { if (t >= w.desde - 0.03) actual = i; });
  if (actual < 0) actual = 0;
  const grupo = trozos(palabras).find((g) => g.includes(actual))!;
  const tg = f.palabras[grupo[0]].desde;
  const entrada = interpolate(t, [tg - 0.05, tg + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, display: "flex", justifyContent: "center", whiteSpace: "nowrap",
      transform: `scale(${0.92 + 0.08 * entrada})`, opacity: entrada }}>
      {grupo.map((i) => {
        const p = palabras[i];
        const es = i === actual && t <= f.palabras[i].hasta + 0.25;
        const clave = destacar.some((d) => p.toLowerCase().includes(d.toLowerCase()));
        return (
          <span key={i} style={{
            display: "inline-block", margin: "0 5px", padding: "4px 14px", borderRadius: 16,
            fontFamily: "Subtitulo", fontSize: 60, lineHeight: 1.1,
            background: es ? "#ffd43b" : "transparent",
            color: es ? "#1d1a22" : clave ? "#ffd43b" : "white",
            transform: `scale(${es ? 1.08 : 1}) rotate(${es ? -2 : 0}deg)`,
            WebkitTextStroke: es ? "0px" : "10px #1d1a22", paintOrder: "stroke fill",
            boxShadow: es ? "6px 6px 0 #1d1a22" : "none",
          }}>{p}</span>
        );
      })}
    </div>
  );
};
