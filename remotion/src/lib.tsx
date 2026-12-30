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
@font-face { font-family: Comic; src: url(${staticFile("fuentes/Comic.woff2")}) format("woff2"); }
@font-face { font-family: Bloque; src: url(${staticFile("fuentes/Bloque.woff2")}) format("woff2"); }
@font-face { font-family: Texto; src: url(${staticFile("fuentes/Texto.ttf")}); }
@font-face { font-family: Inter; font-weight: 500; src: url(${staticFile("fuentes/Inter500.woff2")}) format("woff2"); }
@font-face { font-family: Inter; font-weight: 700; src: url(${staticFile("fuentes/Inter700.woff2")}) format("woff2"); }
@font-face { font-family: Inter; font-weight: 800; src: url(${staticFile("fuentes/Inter800.woff2")}) format("woff2"); }
`;

const TINTA = "#2b2233";

/** Personaje ilustrado. Origen en los pies. */
export const Personaje: React.FC<{
  x: number; y: number; tipo: "tales" | "egipcio" | "ingeniero" | "obrero" | "nina" | "romano" | "maestro" | "monge" | "oficial" | "estudiante"; mira?: 1 | -1; andando?: boolean;
  brazo?: "abajo" | "señalar" | "arriba" | "baston"; boca?: "cerrada" | "hablando" | "sonrisa" | "o";
  escala?: number; aparece?: number; cejas?: "enfado" | "sorpresa" | "pena";
}> = ({ x, y, tipo, mira = 1, andando = false, brazo = "abajo", boca = "cerrada", escala = 1, aparece, cejas }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fase = t * 9;
  const swing = andando ? Math.sin(fase) * 22 : 0;
  const bob = andando ? Math.abs(Math.sin(fase)) * -7 : Math.sin(t * 2.2) * 1.5;
  const parpadeo = (t % 3.3) < 0.12 ? 0.15 : 1;
  const hablando = boca === "hablando" ? 0.4 + Math.abs(Math.sin(t * 14)) * 0.8 : 0;
  const pop = aparece !== undefined ? spring({ frame: frame - s2f(aparece), fps: FPS, config: { damping: 12 } }) : 1;

  const PIEL: Record<string, [string, string]> = {
    tales: ["#eeb98f", "#d89b70"], egipcio: ["#b97a4b", "#9a6038"], ingeniero: ["#f1c6a0", "#d9a37c"],
    obrero: ["#d79d6e", "#b97f52"], nina: ["#8d5a3b", "#6f4329"], romano: ["#e8b48a", "#cf9468"], maestro: ["#e9b892", "#cc9870"],
    monge: ["#f1c6a0", "#d9a37c"], oficial: ["#e8b48a", "#cf9468"], estudiante: ["#e2a77c", "#c4865c"],
  };
  const [piel, sombraPiel] = PIEL[tipo];
  const ropa = tipo === "tales" || tipo === "romano" ? "#f4f1ea" : "#fbf7ee";
  const MANGA: Record<string, string> = { tales: ropa, egipcio: piel, ingeniero: "#34384f", obrero: "#3d6fb6", nina: piel, romano: ropa, maestro: "#8a5a3b", monge: "#2f4f8f", oficial: "#1f3a7a", estudiante: "#ff4fa3" };
  const PIERNA: Record<string, string> = { tales: piel, egipcio: piel, ingeniero: "#2b2e40", obrero: "#6b5a46", nina: piel, romano: piel, maestro: "#5a4632", monge: "#f4f1ea", oficial: "#f4f1ea", estudiante: "#3b3f63" };

  const anguloDelantero =
    brazo === "señalar" ? -100 : brazo === "arriba" ? -155 : brazo === "baston" ? -25 : -swing * 0.8 + 6;
  const anguloTrasero = andando ? swing * 0.8 + 6 : 10;

  const Brazo = ({ ang, delante }: { ang: number; delante: boolean }) => (
    <g transform={`translate(${delante ? 22 : -18},-168) rotate(${ang})`}>
      <path d="M-11,0 Q-14,40 -9,72 L9,72 Q14,40 11,0 Z" fill={MANGA[tipo]} stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={80} r={12} fill={piel} stroke={TINTA} strokeWidth={4} />
    </g>
  );

  return (
    <g transform={`translate(${x},${y + bob}) scale(${mira * escala * pop},${escala * pop})`}>
      <ellipse cx={0} cy={4 - bob} rx={48} ry={9} fill="rgba(60,30,10,0.25)" />
      {/* piernas */}
      <g transform={`translate(-10,-62) rotate(${swing})`}>
        <rect x={-8} y={0} width={16} height={58} rx={7} fill={PIERNA[tipo]} stroke={TINTA} strokeWidth={4} />
        <path d="M-10,52 h28 a6,6 0 0 1 0,12 h-28 z" fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      </g>
      <g transform={`translate(10,-62) rotate(${-swing})`}>
        <rect x={-8} y={0} width={16} height={58} rx={7} fill={PIERNA[tipo]} stroke={TINTA} strokeWidth={4} />
        <path d="M-10,52 h28 a6,6 0 0 1 0,12 h-28 z" fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      </g>
      <Brazo ang={anguloTrasero} delante={false} />
      {/* cuerpo */}
      {tipo === "tales" && (
        <g>
          <path d="M-36,-178 Q-46,-110 -52,-48 Q0,-38 52,-48 Q46,-110 36,-178 Q0,-192 -36,-178 Z" fill={ropa} stroke={TINTA} strokeWidth={4} />
          <path d="M-30,-176 Q8,-120 44,-60" fill="none" stroke="#3b6fd8" strokeWidth={16} strokeLinecap="round" />
          <path d="M-20,-120 Q-24,-80 -30,-52 M10,-110 Q8,-80 12,-50" fill="none" stroke="#d8d2c4" strokeWidth={3} />
        </g>
      )}
      {tipo === "egipcio" && (
        <g>
          <path d="M-30,-178 Q-34,-130 -30,-100 L30,-100 Q34,-130 30,-178 Q0,-188 -30,-178 Z" fill={piel} stroke={TINTA} strokeWidth={4} />
          <path d="M-30,-104 L-42,-50 Q0,-42 42,-50 L30,-104 Z" fill={ropa} stroke={TINTA} strokeWidth={4} />
          <path d="M-8,-102 L0,-52 L8,-102" fill="#e9d9b0" stroke={TINTA} strokeWidth={3} />
          <path d="M-30,-176 Q0,-150 30,-176" fill="none" stroke="#e7b424" strokeWidth={13} />
          <path d="M-30,-176 Q0,-150 30,-176" fill="none" stroke="#2e7dd1" strokeWidth={4} strokeDasharray="6 8" />
        </g>
      )}
      {tipo === "ingeniero" && (
        <g>
          <path d="M-34,-178 Q-38,-120 -36,-56 L36,-56 Q38,-120 34,-178 Q0,-190 -34,-178 Z" fill="#34384f" stroke={TINTA} strokeWidth={4} />
          <path d="M-12,-180 L0,-130 L12,-180 Z" fill="white" stroke={TINTA} strokeWidth={3} />
          <path d="M-4,-170 L4,-170 L6,-136 L0,-128 L-6,-136 Z" fill="#c92a2a" stroke={TINTA} strokeWidth={2} />
          <circle cx={0} cy={-110} r={3} fill="#e9ecef" /><circle cx={0} cy={-88} r={3} fill="#e9ecef" />
          <path d="M-36,-60 L36,-60 L34,-52 L-34,-52 Z" fill="#2b2e40" />
        </g>
      )}
      {tipo === "obrero" && (
        <g>
          <path d="M-34,-178 Q-38,-120 -34,-56 L34,-56 Q38,-120 34,-178 Q0,-190 -34,-178 Z" fill="#3d6fb6" stroke={TINTA} strokeWidth={4} />
          <path d="M-24,-176 L-20,-120 M24,-176 L20,-120" stroke="#6b5a46" strokeWidth={9} />
          <path d="M-26,-124 L26,-124 L32,-56 L-32,-56 Z" fill="#6b5a46" stroke={TINTA} strokeWidth={4} />
          <rect x={-12} y={-112} width={24} height={16} rx={3} fill="#8a7458" stroke={TINTA} strokeWidth={2} />
        </g>
      )}
      {tipo === "nina" && (
        <g>
          <path d="M-26,-178 Q-30,-140 -50,-56 Q0,-46 50,-56 Q30,-140 26,-178 Q0,-188 -26,-178 Z" fill="#e8384f" stroke={TINTA} strokeWidth={4} />
          <path d="M-20,-180 Q0,-160 20,-180" fill="white" stroke={TINTA} strokeWidth={3} />
          <path d="M-40,-80 Q0,-72 40,-80" fill="none" stroke="#ffd43b" strokeWidth={6} />
        </g>
      )}
      {tipo === "romano" && (
        <g>
          <path d="M-36,-178 Q-46,-110 -52,-48 Q0,-38 52,-48 Q46,-110 36,-178 Q0,-192 -36,-178 Z" fill={ropa} stroke={TINTA} strokeWidth={4} />
          <path d="M-30,-176 Q8,-120 44,-60" fill="none" stroke="#7b2d8e" strokeWidth={18} strokeLinecap="round" />
          <path d="M-30,-176 Q8,-120 44,-60" fill="none" stroke="#e7b424" strokeWidth={3} strokeDasharray="4 10" />
          <path d="M-20,-120 Q-24,-80 -30,-52 M10,-110 Q8,-80 12,-50" fill="none" stroke="#d8d2c4" strokeWidth={3} />
        </g>
      )}
      {tipo === "maestro" && (
        <g>
          <path d="M-34,-178 Q-40,-120 -46,-50 Q0,-40 46,-50 Q40,-120 34,-178 Q0,-190 -34,-178 Z" fill="#8a5a3b" stroke={TINTA} strokeWidth={4} />
          <path d="M-38,-104 Q0,-96 38,-104" fill="none" stroke="#3b2a1a" strokeWidth={9} />
          <rect x={14} y={-112} width={16} height={20} rx={3} fill="#c9a26b" stroke={TINTA} strokeWidth={2} />
          <path d="M-26,-180 Q0,-150 26,-180" fill="#c9b38a" stroke={TINTA} strokeWidth={4} />
        </g>
      )}
      {tipo === "monge" && (
        <g>
          <path d="M-34,-178 Q-40,-120 -46,-48 Q0,-40 46,-48 Q40,-120 34,-178 Q0,-190 -34,-178 Z" fill="#2f4f8f" stroke={TINTA} strokeWidth={4} />
          <path d="M-14,-176 L-14,-70 L14,-70 L14,-176 Z" fill="#e7b424" stroke={TINTA} strokeWidth={3} />
          {[-150, -126, -102, -78].map((cy) => <circle key={cy} cx={0} cy={cy} r={3} fill="#8a5a1a" />)}
          <path d="M-12,-184 Q0,-164 12,-184 L6,-152 L-6,-152 Z" fill="white" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
      {tipo === "oficial" && (
        <g>
          <path d="M-34,-178 Q-40,-120 -46,-48 Q0,-40 46,-48 Q40,-120 34,-178 Q0,-190 -34,-178 Z" fill="#1f3a7a" stroke={TINTA} strokeWidth={4} />
          <path d="M-14,-178 L-20,-110 L-8,-110 Z M14,-178 L20,-110 L8,-110 Z" fill="#c92a2a" stroke={TINTA} strokeWidth={3} />
          <path d="M-30,-176 L30,-64" stroke="white" strokeWidth={9} />
          <path d="M-44,-180 Q-30,-192 -18,-180 M18,-180 Q30,-192 44,-180" fill="none" stroke="#e7b424" strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
      {tipo === "estudiante" && (
        <g>
          <path d="M-38,-180 Q-44,-120 -42,-54 L42,-54 Q44,-120 38,-180 Q0,-194 -38,-180 Z" fill="#ff4fa3" stroke={TINTA} strokeWidth={4} />
          <path d="M-24,-100 L24,-100 L28,-70 L-28,-70 Z" fill="#e0378a" stroke={TINTA} strokeWidth={3} />
          <path d="M-8,-180 L-10,-130 M8,-180 L10,-130" stroke="white" strokeWidth={4} strokeLinecap="round" />
          <path d="M-42,-60 L42,-60 L42,-52 L-42,-52 Z" fill="#c6f432" stroke={TINTA} strokeWidth={3} />
          <text x={0} y={-140} textAnchor="middle" fontFamily="Bloque" fontSize={22} fill="#c6f432" stroke={TINTA} strokeWidth={1}>DT</text>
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
        {tipo === "ingeniero" && (
          <>
            <path d="M-2,4 Q10,-2 26,4 Q30,12 22,10 Q12,6 10,8 Q4,12 -2,4 Z" fill="#5a3a22" stroke={TINTA} strokeWidth={2} />
            <path d="M-48,-30 L48,-30 Q46,-24 0,-22 Q-46,-24 -48,-30 Z" fill="#1d1a22" />
            <path d="M-30,-30 Q-32,-74 0,-74 Q32,-74 30,-30 Z" fill="#1d1a22" stroke={TINTA} strokeWidth={3} />
            <rect x={-30} y={-40} width={60} height={8} fill="#7a4a2a" />
          </>
        )}
        {tipo === "obrero" && (
          <>
            <path d="M-38,-18 Q-38,-50 0,-50 Q36,-50 40,-24 L62,-20 Q60,-14 38,-16 Z" fill="#6b4a2a" stroke={TINTA} strokeWidth={4} />
            <path d="M-36,-6 Q-38,10 -30,18" fill="none" stroke="#3b2a1a" strokeWidth={6} />
          </>
        )}
        {tipo === "nina" && (
          <>
            <path d="M-38,-6 Q-40,-46 0,-46 Q38,-46 38,-10 Q20,-30 -6,-26 Q-26,-24 -38,-6 Z" fill="#2a1a12" />
            <circle cx={-44} cy={-2} r={16} fill="#2a1a12" stroke={TINTA} strokeWidth={3} />
            <circle cx={42} cy={-26} r={15} fill="#2a1a12" stroke={TINTA} strokeWidth={3} />
            <circle cx={-34} cy={-12} r={6} fill="#e8384f" /><circle cx={32} cy={-34} r={6} fill="#e8384f" />
          </>
        )}
        {tipo === "romano" && (
          <>
            <path d="M-36,-12 Q-40,-46 0,-46 Q38,-46 36,-14 Q24,-30 0,-30 Q-24,-30 -36,-12 Z" fill="#4a2e1c" />
            {[-30, -18, -4, 10, 24].map((cx) => <circle key={cx} cx={cx} cy={-36} r={8} fill="#4a2e1c" />)}
            {[-36, -26, -14, -2, 10, 22, 32].map((cx, i) => <ellipse key={i} cx={cx} cy={-40 + Math.abs(cx) * 0.18} rx={9} ry={5} transform={`rotate(${cx * 0.9} ${cx} ${-40 + Math.abs(cx) * 0.18})`} fill="#5aa548" stroke={TINTA} strokeWidth={2} />)}
            <path d="M-28,8 Q-26,40 4,42 Q28,40 30,8 Q18,22 4,20 Q-12,22 -28,8 Z" fill="#4a2e1c" />
          </>
        )}
        {tipo === "maestro" && (
          <>
            <path d="M-40,-14 Q-42,-56 0,-56 Q42,-56 40,-14 Q36,-30 0,-32 Q-36,-30 -40,-14 Z" fill="#7a2a2a" stroke={TINTA} strokeWidth={4} />
            <path d="M-38,-6 Q-40,6 -34,14" fill="none" stroke="#6b4a2a" strokeWidth={7} />
            <path d="M-24,12 Q-20,42 6,44 Q28,40 28,14 Q16,24 4,22 Q-10,24 -24,12 Z" fill="#8a6a4a" />
          </>
        )}
        {tipo === "monge" && (
          <>
            <path d="M-38,-8 Q-42,-50 0,-48 Q38,-48 38,-14 Q20,-32 0,-30 Q-20,-30 -38,-8 Z" fill="#eceff1" stroke={TINTA} strokeWidth={3} />
            <circle cx={-40} cy={-6} r={12} fill="#eceff1" stroke={TINTA} strokeWidth={3} />
            <circle cx={-40} cy={16} r={11} fill="#eceff1" stroke={TINTA} strokeWidth={3} />
            <path d="M-50,22 l-10,-8 l0,16 z M-50,22 l-10,10" fill="#1d1a22" stroke={TINTA} strokeWidth={2} />
          </>
        )}
        {tipo === "oficial" && (
          <>
            <circle cx={-38} cy={4} r={11} fill="#dee2e6" stroke={TINTA} strokeWidth={3} />
            <path d="M-62,-26 Q0,-92 62,-26 Q0,-42 -62,-26 Z" fill="#1d1a22" stroke={TINTA} strokeWidth={3} />
            <circle cx={0} cy={-46} r={8} fill="white" stroke="#c92a2a" strokeWidth={4} />
            <path d="M4,6 Q12,0 24,6" fill="none" stroke="#5a3a22" strokeWidth={5} strokeLinecap="round" />
          </>
        )}
        {tipo === "estudiante" && (
          <>
            <path d="M-40,-8 Q-50,-40 -26,-50 Q-20,-66 0,-58 Q14,-72 28,-56 Q46,-56 40,-30 Q42,-16 36,-8 Q30,-30 10,-34 Q-10,-26 -30,-30 Q-38,-22 -40,-8 Z" fill="#3a2418" stroke={TINTA} strokeWidth={3} />
            <path d="M-6,-54 q6,-16 16,-12" fill="none" stroke="#3a2418" strokeWidth={6} strokeLinecap="round" />
          </>
        )}
        {/* ojos */}
        <ellipse cx={-6} cy={-10} rx={5} ry={7 * parpadeo} fill={TINTA} />
        <ellipse cx={16} cy={-10} rx={5} ry={7 * parpadeo} fill={TINTA} />
        {tipo === "egipcio" && <path d="M-14,-12 h-8 M24,-12 h8" stroke={TINTA} strokeWidth={3} />}
        <path d="M30,-2 q8,6 0,10" fill="none" stroke={TINTA} strokeWidth={3} />
        {tipo === "estudiante" && (
          <g fill="rgba(255,255,255,0.25)" stroke={TINTA} strokeWidth={4}>
            <circle cx={-6} cy={-10} r={13} /><circle cx={18} cy={-10} r={13} />
            <path d="M7,-10 h-2 M-19,-12 L-34,-16" fill="none" />
          </g>
        )}
        {cejas === "enfado" && <path d="M-16,-28 L2,-20 M8,-20 L28,-28" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />}
        {cejas === "sorpresa" && <path d="M-16,-30 q10,-8 20,0 M8,-30 q10,-8 20,0" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />}
        {cejas === "pena" && <path d="M-16,-22 L2,-30 M8,-30 L28,-22" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />}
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

/**
 * Portátil con la web Lámina (danidemiguel.com) abierta: barra superior, pestañas de ejercicios, herramientas a la
 * izquierda y una lámina blanca donde se dibuja `children` (coordenadas de la lámina: 0..300 x 0..380).
 * Para los finales que conectan con la web. Aparece con rebote en `desde`.
 */
export const PortatilLamina: React.FC<{
  x: number; y: number; escala?: number; desde: number; pestana?: string; children?: React.ReactNode;
}> = ({ x, y, escala = 1, desde, pestana = "Ejercicios PAU", children }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde) return null;
  const herramientas = ["M0,10 L10,0", "M0,10 h12 M6,4 v12", "M2,12 L8,0 L14,12", "M0,8 a7,7 0 0 1 14,0", "M0,12 L12,12 L0,0 Z", "M0,6 h14", "M3,0 h8 M7,0 v12"];
  return (
    <g transform={`translate(${x},${y}) scale(${escala * p})`}>
      {/* pantalla */}
      <rect x={-390} y={-500} width={780} height={500} rx={24} fill="#2b2233" />
      <rect x={-372} y={-482} width={744} height={464} rx={10} fill="#1e1f24" />
      <rect x={-372} y={-482} width={744} height={34} fill="#16171b" />
      <path d="M-356,-458 l10,-12 l10,12 z" fill="#4dabf7" />
      <text x={-330} y={-458} fontFamily="Sans800" fontSize={17} fill="white">Lámina</text>
      <rect x={-250} y={-476} width={120} height={22} rx={6} fill="#25324a" />
      <text x={-190} y={-460} textAnchor="middle" fontFamily="Sans800" fontSize={13} fill="#74c0fc">Ejercicios</text>
      <text x={-100} y={-460} fontFamily="Sans800" fontSize={13} fill="#74c0fc">✦ Hecho por Dani de Miguel</text>
      <rect x={-372} y={-448} width={744} height={24} fill="#1a1b20" />
      {["homología", "afinidad", "inversión", "tangencias", pestana].map((s, i) => (
        <text key={i} x={-350 + i * 140} y={-431} fontFamily="Sans800" fontSize={13} fill={i === 4 ? "white" : "#adb5bd"}>{s}</text>
      ))}
      {/* herramientas */}
      <rect x={-358} y={-410} width={56} height={300} rx={12} fill="#26272d" />
      {herramientas.map((d, i) => (
        <g key={i} transform={`translate(-338,${-396 + i * 40})`}>
          {i === 3 && <rect x={-8} y={-8} width={30} height={30} rx={7} fill="#2f6fd6" />}
          <path d={d} fill="none" stroke="white" strokeWidth={2.5} />
        </g>
      ))}
      {/* lámina */}
      <g transform="translate(-150,-412)">
        <rect x={0} y={0} width={300} height={380} fill="white" />
        <rect x={12} y={12} width={276} height={356} fill="none" stroke="#adb5bd" strokeWidth={1.5} />
        {children}
      </g>
      <rect x={110} y={-60} width={240} height={26} rx={13} fill="#26272d" />
      <text x={230} y={-42} textAnchor="middle" fontFamily="Sans800" fontSize={13} fill="#adb5bd">LÁPIZ 0,25 · 2H  H  HB</text>
      {/* teclado */}
      <path d="M-430,0 L430,0 L470,40 L-470,40 Z" fill="#c9ccd3" stroke="#2b2233" strokeWidth={5} />
      <rect x={-60} y={6} width={120} height={10} rx={5} fill="#a5a9b2" />
      {/* URL */}
      <g transform="translate(0,-530)">
        <rect x={-170} y={-28} width={340} height={50} rx={25} fill="#ffd43b" stroke="#2b2233" strokeWidth={5} />
        <text x={0} y={8} textAnchor="middle" fontFamily="Rotulo" fontSize={32} fill="#2b2233">danidemiguel.com</text>
      </g>
    </g>
  );
};


/* ==================================================================================================================
 * ESTILO V2 (desde el 14-dic-2026, pedido por Daniel: TikTok veía todos los vídeos iguales).
 * Pizarra oscura + colores neón, letras de cómic (Comic = Bangers, Bloque = Archivo Black, Texto = Poppins Bold),
 * pegatinas torcidas con sombra dura en vez de etiquetas redondeadas, bocadillos de cómic y subtítulos sin recuadro.
 * Úsalo en todos los vídeos nuevos (con `estilo: "v2"` en el DefVideo). Modelo: src/videos/pentagono_humor.tsx.
 * ================================================================================================================== */
export const V2 = {
  noche: "#16132b", // fondo / pizarra
  pizarra: "#221d3f",
  lineaPizarra: "#2e2852",
  tinta: "#121018",
  lima: "#c6f432",
  rosa: "#ff4fa3",
  cian: "#39d5ff",
  naranja: "#ff8a1f",
  violeta: "#9b7bff",
  crema: "#fff6e0",
  rojo: "#ff3b4e",
};

/** Pegatina (sustituye a Etiqueta en el estilo v2): rectángulo torcido, sombra dura, entra deslizando con estiramiento. */
export const Pegatina: React.FC<{
  x: number; y: number; texto: string; desde: number; hasta?: number; color?: string; tam?: number; sub?: string;
  giro?: number; hacia?: [number, number]; desdeLado?: 1 | -1;
}> = ({ x, y, texto, desde, hasta, color = V2.lima, tam = 52, sub, giro = -3, hacia, desdeLado = 1 }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  if (t < desde) return null;
  const k = spring({ frame: Math.round((t - desde) * FPS), fps, config: { damping: 13, stiffness: 190, mass: 0.6 } });
  const salida = hasta !== undefined ? interpolate(t, [hasta, hasta + 0.25], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (salida <= 0) return null;
  const dx = (1 - k) * 700 * desdeLado;
  const estira = 1 + (1 - k) * 0.6;
  const ancho = texto.length * tam * 0.5 + 70;
  const alto = tam + (sub ? tam * 0.7 : 0) + 40;
  const linea = interpolate(t, [desde + 0.15, desde + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g opacity={salida}>
      {hacia && linea > 0 && (
        <>
          <path d={`M${x},${y} Q${(x + hacia[0]) / 2 + 60},${Math.min(y, hacia[1]) - 80} ${x + (hacia[0] - x) * linea},${y + (hacia[1] - y) * linea}`}
            fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
          <circle cx={hacia[0]} cy={hacia[1]} r={14 * linea} fill={color} stroke={V2.tinta} strokeWidth={5} />
        </>
      )}
      <g transform={`translate(${x + dx},${y}) rotate(${giro}) scale(${estira},${1 / estira})`}>
        <rect x={-ancho / 2 + 12} y={-alto / 2 + 12} width={ancho} height={alto} fill={V2.tinta} />
        <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} fill={color} stroke={V2.tinta} strokeWidth={6} />
        <text x={0} y={sub ? -alto / 2 + tam + 14 : tam * 0.36} textAnchor="middle" fontFamily="Comic" fontSize={tam * 1.1} letterSpacing={2} fill={V2.tinta}>{texto}</text>
        {sub && <text x={0} y={alto / 2 - 22} textAnchor="middle" fontFamily="Texto" fontSize={tam * 0.55} fill={V2.tinta}>{sub}</text>}
      </g>
    </g>
  );
};

/** Bocadillo de cómic con cola (habla un personaje u objeto). cola = punto al que apunta la cola. */
export const BocadilloComic: React.FC<{
  x: number; y: number; texto: string; desde: number; hasta?: number; cola: [number, number]; tam?: number;
  grito?: boolean; color?: string;
}> = ({ x, y, texto, desde, hasta, cola, tam = 46, grito = false, color = "white" }) => {
  const t = useT();
  const p = usePop(desde, 8);
  const salida = hasta !== undefined ? interpolate(t, [hasta, hasta + 0.25], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (t < desde || salida <= 0) return null;
  const w = texto.length * tam * 0.5 + 80;
  const h = tam + 56;
  const tiembla = grito ? Math.sin(t * 40) * 3 : 0;
  // contorno: elipse normal o estrella de grito
  const n = 22;
  const puntos = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = grito && i % 2 ? 0.8 : 1.12;
    return `${(Math.cos(a) * w * 0.62 * r).toFixed(1)},${(Math.sin(a) * h * 0.85 * r).toFixed(1)}`;
  }).join(" ");
  const cx = cola[0] - x, cy = cola[1] - y;
  return (
    <g opacity={salida} transform={`translate(${x + tiembla},${y}) scale(${p})`}>
      <path d={`M${-w * 0.12},${h * 0.3} L${cx},${cy} L${w * 0.12},${h * 0.3} Z`} fill={color} stroke={V2.tinta} strokeWidth={6} strokeLinejoin="round" />
      {grito
        ? <polygon points={puntos} fill={color} stroke={V2.tinta} strokeWidth={6} strokeLinejoin="round" />
        : <ellipse rx={w * 0.62} ry={h * 0.85} fill={color} stroke={V2.tinta} strokeWidth={6} />}
      <path d={`M${-w * 0.1},${h * 0.32} L${w * 0.1},${h * 0.32}`} stroke={color} strokeWidth={10} />
      <text x={0} y={tam * 0.36} textAnchor="middle" fontFamily="Comic" fontSize={tam} letterSpacing={1.5} fill={V2.tinta}>{texto}</text>
    </g>
  );
};

/** Golpe de cómic («¡ZAS!», «¡PUM!») con estrella de puntas. */
export const Onomatopeya: React.FC<{ x: number; y: number; texto: string; desde: number; dura?: number; color?: string; tam?: number }> = ({ x, y, texto, desde, dura = 1.2, color = V2.naranja, tam = 80 }) => {
  const t = useT();
  const p = usePop(desde, 7);
  if (t < desde || t > desde + dura + 0.3) return null;
  const sal = interpolate(t, [desde + dura, desde + dura + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const r = texto.length * tam * 0.32 + 60;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const k = i % 2 ? 0.62 : 1;
    return `${(Math.cos(a) * r * k).toFixed(1)},${(Math.sin(a) * r * 0.7 * k).toFixed(1)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x},${y}) scale(${p * sal}) rotate(${-8 + Math.sin(t * 30) * 2})`}>
      <polygon points={pts} fill={color} stroke={V2.tinta} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={tam * 0.35} textAnchor="middle" fontFamily="Comic" fontSize={tam} fill="white" stroke={V2.tinta} strokeWidth={10} paintOrder="stroke">{texto}</text>
    </g>
  );
};

/** Subtítulos v2: letra Bloque en mayúsculas, sin recuadro; la palabra que suena sale en lima, más grande y dando un saltito. */
export const SubtitulosV2: React.FC<{ frases: FraseVoz[]; destacar?: string[] }> = ({ frases, destacar = [] }) => {
  const t = useCurrentFrame() / FPS;
  const k = frases.findIndex((f, i) => t >= f.desde - 0.05 && t < (i + 1 < frases.length ? frases[i + 1].desde - 0.05 : f.hasta + 0.6));
  if (k < 0) return null;
  const f = frases[k];
  const palabras = f.palabras.map((w) => w.p);
  let actual = -1;
  f.palabras.forEach((w, i) => { if (t >= w.desde - 0.03) actual = i; });
  if (actual < 0) actual = 0;
  // trozos de máx. 16 caracteres
  const grupos: number[][] = [];
  let cur: number[] = [], len = 0;
  palabras.forEach((p, i) => {
    if (cur.length && len + 1 + p.length > 16) { grupos.push(cur); cur = []; len = 0; }
    cur.push(i); len += (len ? 1 : 0) + p.length;
  });
  if (cur.length) grupos.push(cur);
  if (grupos.length > 1 && grupos[grupos.length - 1].length === 1) grupos[grupos.length - 2].push(...grupos.pop()!);
  const grupo = grupos.find((g) => g.includes(actual))!;
  const tg = f.palabras[grupo[0]].desde;
  const entrada = interpolate(t, [tg - 0.05, tg + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 320, left: 30, right: 30, display: "flex", justifyContent: "center", whiteSpace: "nowrap",
      transform: `translateY(${(1 - entrada) * 30}px) rotate(-2deg)`, opacity: entrada }}>
      {grupo.map((i) => {
        const p = palabras[i];
        const w = f.palabras[i];
        const es = i === actual && t <= w.hasta + 0.25;
        const salto = es ? Math.max(0, Math.sin(Math.min(1, (t - w.desde) / 0.18) * Math.PI)) * -14 : 0;
        const clave = destacar.some((d) => p.toLowerCase().includes(d.toLowerCase()));
        return (
          <span key={i} style={{
            display: "inline-block", margin: "0 9px", fontFamily: "Bloque", fontSize: es ? 72 : 64, lineHeight: 1.1,
            textTransform: "uppercase", color: es ? V2.lima : clave ? V2.rosa : "white",
            transform: `translateY(${salto}px)`,
            WebkitTextStroke: "12px #121018", paintOrder: "stroke fill",
            textShadow: "6px 7px 0 #121018",
          }}>{p}</span>
        );
      })}
    </div>
  );
};

/**
 * Portátil v2 con el MODO DIÉDRICO de danidemiguel.com (16-dic-2026, pedido por Daniel). Dibujo esquemático (no es una
 * captura): sale sola la línea de tierra, se dibuja la recta r y aparecen automáticos los nombres (r'' arriba y r'
 * abajo de la LT), las trazas H y V y la visibilidad (continuo en el primer diedro, discontinuo fuera).
 * Tarda unos 3 s en completarse desde `desde`. `foco` resalta la función que toca en el vídeo. Con `children` se
 * sustituye la recta de ejemplo por el dibujo del vídeo (coordenadas: LT en y = 0, x de -300 a 300, y de -165 a 165).
 * Ocupa 860 x 560 (escala 1), con la base en (x, y).
 */
export const PortatilDiedrico: React.FC<{
  x: number; y: number; escala?: number; desde: number; hasta?: number;
  foco?: "lt" | "nombres" | "trazas" | "visibilidad"; children?: React.ReactNode;
}> = ({ x, y, escala = 1, desde, hasta, foco, children }) => {
  const t = useT();
  const p = usePop(desde, 9);
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const sal = hasta !== undefined ? interpolate(t, [hasta, hasta + 0.25], [1, 0], c) : 1;
  if (t < desde || sal <= 0) return null;
  const e = t - desde;
  const va = (a: number, b: number) => interpolate(e, [a, b], [0, 1], c);
  const lt = va(0.4, 0.8), recta = va(0.9, 1.4), nombres = va(1.5, 1.7), trazas = va(2.0, 2.2), vis = va(2.5, 2.8);
  // V = (-130, cota 120) y H = (130, alejamiento 110): r'' une v''-h'' y r' une v'-h'
  const alz = (px: number) => -120 + ((px + 130) / 260) * 120;
  const pla = (px: number) => ((px + 130) / 260) * 110;
  const tramo = (f: (n: number) => number, a: number, b: number, color: string, dash?: string) => (
    <line x1={a} y1={f(a)} x2={b} y2={f(b)} stroke={color} strokeWidth={7} strokeDasharray={dash} strokeLinecap="round" />
  );
  const rotulo = (px: number, py: number, s: string, color: string, o: number) => (
    <text x={px} y={py} textAnchor="middle" fontFamily="Comic" fontSize={36} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={o}>{s}</text>
  );
  const punto = (px: number, py: number, color: string) => <circle cx={px} cy={py} r={9 * trazas} fill={color} stroke={V2.tinta} strokeWidth={4} />;
  const AZ = "#1673c9", RO = "#e5197d";
  const chips: [string, string, number][] = [["lt", "LT", lt], ["nombres", "NOMBRES", nombres], ["trazas", "TRAZAS", trazas], ["visibilidad", "VISIBILIDAD", vis]];
  return (
    <g transform={`translate(${x},${y}) scale(${escala * p})`} opacity={sal}>
      <rect x={-380} y={-500} width={760} height={500} rx={22} fill={V2.tinta} transform="translate(14,14)" />
      <rect x={-380} y={-500} width={760} height={500} rx={22} fill="#1e1f24" stroke={V2.tinta} strokeWidth={8} />
      <rect x={-352} y={-474} width={704} height={52} rx={10} fill="#2b2d36" />
      <text x={-330} y={-437} fontFamily="Bloque" fontSize={28} fill="white">MODO DIÉDRICO</text>
      <rect x={236} y={-464} width={96} height={32} rx={16} fill={V2.lima} stroke={V2.tinta} strokeWidth={4} /><circle cx={314} cy={-448} r={12} fill={V2.tinta} />
      <rect x={-322} y={-410} width={644} height={340} fill="white" stroke={V2.tinta} strokeWidth={5} />
      <g transform="translate(0,-240)">
        <line x1={-300} y1={0} x2={-300 + 600 * lt} y2={0} stroke={V2.tinta} strokeWidth={6} />
        {lt >= 1 && <path d="M-300,11 h30 M270,11 h30" stroke={V2.tinta} strokeWidth={5} />}
        {children ?? (
          <g>
            {recta > 0 && (
              <g opacity={recta}>
                {tramo(alz, -130, 130, AZ)}{tramo(pla, -130, 130, RO)}
                {tramo(alz, -205, -130, AZ, vis > 0.5 ? "12 14" : undefined)}{tramo(alz, 130, 220, AZ, vis > 0.5 ? "12 14" : undefined)}
                {tramo(pla, -205, -130, RO, vis > 0.5 ? "12 14" : undefined)}{tramo(pla, 130, 220, RO, vis > 0.5 ? "12 14" : undefined)}
              </g>
            )}
            {trazas > 0 && <g opacity={trazas}><path d="M-130,-120 V0 M130,0 V110" stroke="#5c5470" strokeWidth={3} strokeDasharray="8 7" /></g>}
            {punto(-130, -120, AZ)}{punto(-130, 0, RO)}{punto(130, 110, RO)}{punto(130, 0, AZ)}
            {rotulo(10, -82, "r''", AZ, nombres)}{rotulo(-10, 98, "r'", RO, nombres)}
            {rotulo(-92, -124, "v''", AZ, trazas)}{rotulo(-152, 42, "v'", RO, trazas)}{rotulo(92, 134, "h'", RO, trazas)}{rotulo(152, -18, "h''", AZ, trazas)}
          </g>
        )}
      </g>
      {chips.map(([id, s, o], i) => (
        <g key={id} transform={`translate(${[-304, -186, 0, 214][i]},-38) scale(${o * (foco === id ? 1.12 + 0.04 * Math.sin(t * 7) : 1)})`}>
          <rect x={-[38, 76, 70, 100][i]} y={-19} width={[76, 152, 140, 200][i]} height={38} rx={8} fill={!foco || foco === id ? V2.lima : "#4a4d5a"} stroke={V2.tinta} strokeWidth={4} />
          <text y={9} textAnchor="middle" fontFamily="Bloque" fontSize={22} fill={!foco || foco === id ? V2.tinta : "white"}>{s}</text>
        </g>
      ))}
      <path d="M-430,0 L430,0 L460,36 L-460,36 Z" fill="#c9ccd3" stroke={V2.tinta} strokeWidth={7} strokeLinejoin="round" />
      <g transform="translate(0,-524) rotate(-2)">
        <rect x={-200} y={-36} width={400} height={62} fill={V2.rosa} stroke={V2.tinta} strokeWidth={6} />
        <text y={11} textAnchor="middle" fontFamily="Bloque" fontSize={36} fill={V2.tinta}>danidemiguel.com</text>
      </g>
    </g>
  );
};

/* ==================================================================================================================
 * ESTILO V3 (desde el 24-dic-2026, pedido por Daniel): colores de la web (blanco y azul), más sobrio y «normalito»,
 * más promoción de danidemiguel.com, sin palabrotas. Letra Inter (como una web), tarjetas blancas redondeadas con
 * sombra suave, píldoras azules (como la etiqueta «danidemiguel.com» de los carruseles) y subtítulos en caja blanca.
 * Úsalo con `estilo: "v3"` en el DefVideo. Modelo: src/videos/plano_paralelo_web.tsx (mundo con personajes PersonajeV3).
 * La web NO va de fondo: solo sus colores (BarraLamina/CursorV3 quedan como piezas sueltas, p. ej. dentro de una pantalla).
 * ================================================================================================================== */
export const V3 = {
  fondo: "#f4f7fb", // gris azulado muy claro
  blanco: "#ffffff",
  azul: "#1f96f3", // azul de la píldora de la web
  azulOscuro: "#1167b1",
  azulClaro: "#e6f2fe",
  azulMedio: "#74c0fc",
  tinta: "#14213d",
  gris: "#7b8599",
  linea: "#dfe7f1",
  rojo: "#e5484d",
  verde: "#2fa66a",
  naranja: "#f08c2e",
};
export const FUENTE_V3 = "Inter, 'DejaVu Sans', sans-serif";

const entradaV3 = (t: number, desde: number, hasta?: number) => {
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const a = interpolate(t, [desde, desde + 0.35], [0, 1], { ...c, easing: Easing.out(Easing.cubic) });
  const b = hasta !== undefined ? interpolate(t, [hasta, hasta + 0.3], [1, 0], c) : 1;
  return Math.min(a, b);
};

/** Tarjeta blanca redondeada con sombra suave; entra subiendo y con fundido. Hijos en coordenadas locales (centro). */
export const TarjetaV3: React.FC<{
  x: number; y: number; w: number; h: number; desde?: number; hasta?: number; radio?: number; fondo?: string; borde?: string;
  children?: React.ReactNode;
}> = ({ x, y, w, h, desde = -1, hasta, radio = 28, fondo = V3.blanco, borde = V3.linea, children }) => {
  const t = useT();
  const k = entradaV3(t, desde, hasta);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y + (1 - k) * 40})`} opacity={k}>
      <rect x={-w / 2} y={-h / 2 + 10} width={w} height={h} rx={radio} fill="rgba(20,33,61,0.08)" />
      <rect x={-w / 2} y={-h / 2 + 4} width={w} height={h} rx={radio} fill="rgba(20,33,61,0.06)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={radio} fill={fondo} stroke={borde} strokeWidth={3} />
      {children}
    </g>
  );
};

/** Píldora azul con texto blanco (como «danidemiguel.com» en los carruseles). */
export const PildoraV3: React.FC<{ x: number; y: number; texto: string; desde: number; hasta?: number; tam?: number; fondo?: string; color?: string }> = ({ x, y, texto, desde, hasta, tam = 44, fondo = V3.azul, color = V3.blanco }) => {
  const t = useT();
  const k = entradaV3(t, desde, hasta);
  if (k <= 0) return null;
  const w = texto.length * tam * 0.6 + tam * 1.4;
  const h = tam * 1.9;
  return (
    <g transform={`translate(${x},${y}) scale(${0.85 + 0.15 * k})`} opacity={k}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fondo} />
      <text y={tam * 0.36} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={tam} fill={color}>{texto}</text>
    </g>
  );
};

/** Etiqueta v3: tarjeta blanca con barra de color a la izquierda, texto oscuro y subtítulo gris; línea guía opcional. */
export const EtiquetaV3: React.FC<{
  x: number; y: number; texto: string; sub?: string; desde: number; hasta?: number; tam?: number; tono?: "azul" | "rojo" | "verde" | "naranja";
  hacia?: [number, number];
}> = ({ x, y, texto, sub, desde, hasta, tam = 46, tono = "azul", hacia }) => {
  const t = useT();
  const k = entradaV3(t, desde, hasta);
  if (k <= 0) return null;
  const color = { azul: V3.azul, rojo: V3.rojo, verde: V3.verde, naranja: V3.naranja }[tono];
  const w = Math.max(texto.length * tam * 0.58, sub ? sub.length * tam * 0.33 : 0) + 110;
  const h = tam * 1.5 + (sub ? tam * 0.8 : 0) + 20;
  return (
    <g opacity={k}>
      {hacia && <path d={`M${x},${y} L${x + (hacia[0] - x) * k},${y + (hacia[1] - y) * k}`} stroke={color} strokeWidth={5} strokeDasharray="2 10" strokeLinecap="round" />}
      {hacia && <circle cx={hacia[0]} cy={hacia[1]} r={12 * k} fill={color} stroke={V3.blanco} strokeWidth={4} />}
      <g transform={`translate(${x},${y + (1 - k) * 30})`}>
        <rect x={-w / 2} y={-h / 2 + 8} width={w} height={h} rx={22} fill="rgba(20,33,61,0.10)" />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={V3.blanco} stroke={V3.linea} strokeWidth={3} />
        <rect x={-w / 2} y={-h / 2} width={18} height={h} rx={9} fill={color} />
        <text x={-w / 2 + 50} y={sub ? -h / 2 + tam * 1.25 : tam * 0.36} fontFamily={FUENTE_V3} fontWeight={800} fontSize={tam} fill={V3.tinta}>{texto}</text>
        {sub && <text x={-w / 2 + 50} y={h / 2 - 26} fontFamily={FUENTE_V3} fontWeight={500} fontSize={tam * 0.58} fill={V3.gris}>{sub}</text>}
      </g>
    </g>
  );
};

/** Paso v3: círculo azul con el número + tarjeta con el texto del paso. */
export const PasoV3: React.FC<{ n: number; x: number; y: number; desde: number; hasta?: number; texto: string; color?: string }> = ({ n, x, y, desde, hasta, texto, color = V3.azul }) => {
  const t = useT();
  const k = entradaV3(t, desde, hasta);
  const p = usePop(desde, 12);
  if (k <= 0) return null;
  const w = texto.length * 27 + 150;
  return (
    <g transform={`translate(${x},${y})`} opacity={k}>
      <rect x={0} y={-48 + 8} width={w} height={96} rx={48} fill="rgba(20,33,61,0.10)" />
      <rect x={0} y={-48} width={w} height={96} rx={48} fill={V3.blanco} stroke={V3.linea} strokeWidth={3} />
      <text x={120} y={16} fontFamily={FUENTE_V3} fontWeight={800} fontSize={46} fill={V3.tinta}>{texto}</text>
      <g transform={`scale(${p})`}>
        <circle cx={48} cy={0} r={62} fill={color} stroke={V3.blanco} strokeWidth={8} />
        <text x={48} y={26} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={74} fill={V3.blanco}>{n}</text>
      </g>
    </g>
  );
};

/** Barra superior de la web Lámina en modo claro (dibujo esquemático, no captura). Centro en (x, y). */
export const BarraLamina: React.FC<{ x: number; y: number; ancho?: number; modo?: string }> = ({ x, y, ancho = 1400, modo = "Modo diédrico" }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-ancho / 2} y={-50} width={ancho} height={100} fill={V3.blanco} stroke={V3.linea} strokeWidth={3} />
    <path d={`M${-ancho / 2 + 40},20 L${-ancho / 2 + 40},-22 L${-ancho / 2 + 82},20 Z`} fill="none" stroke={V3.azul} strokeWidth={6} strokeLinejoin="round" />
    <text x={-ancho / 2 + 100} y={14} fontFamily={FUENTE_V3} fontWeight={800} fontSize={38} fill={V3.tinta}>Lámina</text>
    <rect x={-ancho / 2 + 290} y={-28} width={modo.length * 21 + 50} height={56} rx={14} fill={V3.azulClaro} />
    <text x={-ancho / 2 + 315} y={12} fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={V3.azul}>{modo}</text>
    <text x={ancho / 2 - 40} y={12} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={V3.azul}>✦ danidemiguel.com</text>
  </g>
);

/** Cursor de ratón (flecha). Con `clic` dibuja una onda azul. */
export const CursorV3: React.FC<{ x: number; y: number; clic?: number; escala?: number }> = ({ x, y, clic = 0, escala = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${escala})`}>
    {clic > 0 && clic < 1 && <circle r={20 + clic * 50} fill="none" stroke={V3.azul} strokeWidth={6} opacity={1 - clic} />}
    <path d="M0,0 L0,62 L16,48 L28,74 L40,68 L28,43 L50,43 Z" fill={V3.tinta} stroke={V3.blanco} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** Móvil (marco) con contenido dentro; hijos en coordenadas de pantalla 600 x 1200 con origen arriba a la izquierda. */
export const MovilV3: React.FC<{ x: number; y: number; escala?: number; children?: React.ReactNode }> = ({ x, y, escala = 1, children }) => (
  <g transform={`translate(${x},${y}) scale(${escala})`}>
    <rect x={-336} y={-656} width={672} height={1312} rx={80} fill="rgba(20,33,61,0.12)" transform="translate(0,16)" />
    <rect x={-336} y={-656} width={672} height={1312} rx={80} fill={V3.tinta} />
    <g transform="translate(-300,-600)">
      <rect width={600} height={1200} rx={50} fill={V3.blanco} />
      {children}
    </g>
    <rect x={-70} y={-640} width={140} height={30} rx={15} fill={V3.tinta} />
  </g>
);

/** Subtítulos v3: caja blanca redondeada, texto oscuro en Inter; la palabra que suena en azul. */
export const SubtitulosV3: React.FC<{ frases: FraseVoz[]; destacar?: string[] }> = ({ frases, destacar = [] }) => {
  const t = useCurrentFrame() / FPS;
  const k = frases.findIndex((f, i) => t >= f.desde - 0.05 && t < (i + 1 < frases.length ? frases[i + 1].desde - 0.05 : f.hasta + 0.6));
  if (k < 0) return null;
  const f = frases[k];
  const palabras = f.palabras.map((w) => w.p);
  let actual = -1;
  f.palabras.forEach((w, i) => { if (t >= w.desde - 0.03) actual = i; });
  if (actual < 0) actual = 0;
  const grupos: number[][] = [];
  let cur: number[] = [], len = 0;
  palabras.forEach((p, i) => {
    if (cur.length && len + 1 + p.length > 22) { grupos.push(cur); cur = []; len = 0; }
    cur.push(i); len += (len ? 1 : 0) + p.length;
  });
  if (cur.length) grupos.push(cur);
  if (grupos.length > 1 && grupos[grupos.length - 1].length === 1) grupos[grupos.length - 2].push(...grupos.pop()!);
  const grupo = grupos.find((g) => g.includes(actual))!;
  const tg = f.palabras[grupo[0]].desde;
  const entrada = interpolate(t, [tg - 0.05, tg + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "white", borderRadius: 30, padding: "16px 34px", boxShadow: "0 10px 30px rgba(20,33,61,0.18)", whiteSpace: "nowrap",
        transform: `translateY(${(1 - entrada) * 16}px)`, opacity: 0.4 + 0.6 * entrada, border: `3px solid ${V3.linea}` }}>
        {grupo.map((i) => {
          const p = palabras[i];
          const w = f.palabras[i];
          const es = i === actual && t <= w.hasta + 0.25;
          const clave = destacar.some((d) => p.toLowerCase().includes(d.toLowerCase()));
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 8px", fontFamily: "Inter", fontWeight: 800, fontSize: 58, lineHeight: 1.15,
              color: es ? V3.azul : clave ? V3.azulOscuro : V3.tinta, textDecoration: clave && !es ? `underline 5px ${V3.azulMedio}` : "none" }}>{p}</span>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------------------------
 * ESTILO V3 · PERSONAJES (24-dic-2026, Daniel: «contado por personajes como antes, sin poner la página de fondo, solo
 * sus colores, y los personajes hechos de otra manera»). Dibujo plano y moderno: sin contorno negro, formas redondeadas,
 * ropa en azules y blancos, cara sencilla (ojos de punto, cejas, mejillas). Origen en los pies; mide ~560 a escala 1.
 * ------------------------------------------------------------------------------------------------------------------ */
export type TipoV3 = "lucia" | "marco" | "profe" | "nora" | "hugo" | "abuela";
const ESTILOS_V3: Record<TipoV3, { piel: string; pelo: string; camisa: string; detalle: string; pantalon: string; zapato: string }> = {
  lucia: { piel: "#f2c7a5", pelo: "#3b2a24", camisa: "#1f96f3", detalle: "#ffffff", pantalon: "#1d3557", zapato: "#ffffff" },
  marco: { piel: "#c98f65", pelo: "#1c1c24", camisa: "#ffffff", detalle: "#1f96f3", pantalon: "#5c6b80", zapato: "#1d3557" },
  profe: { piel: "#e8b894", pelo: "#b8bfc9", camisa: "#1d3557", detalle: "#74c0fc", pantalon: "#2b3a52", zapato: "#14213d" },
  nora: { piel: "#8d5a3b", pelo: "#14110f", camisa: "#74c0fc", detalle: "#1167b1", pantalon: "#ffffff", zapato: "#1f96f3" },
  // añadidos el 30-dic-2026: Hugo (sudadera marino con capucha, flequillo) y la abuela (rebeca azul, moño blanco)
  hugo: { piel: "#f0c29e", pelo: "#6b4a2f", camisa: "#1d4e89", detalle: "#ffffff", pantalon: "#9fb3c8", zapato: "#ffffff" },
  abuela: { piel: "#f1cfb4", pelo: "#e3e8ef", camisa: "#3b82c4", detalle: "#ffffff", pantalon: "#1d3557", zapato: "#5c6b80" },
};

export const PersonajeV3: React.FC<{
  x: number; y: number; tipo?: TipoV3; mira?: 1 | -1; andando?: boolean;
  brazo?: "abajo" | "señalar" | "arriba" | "pensar" | "saludar"; boca?: "cerrada" | "hablando" | "sonrisa" | "o";
  cejas?: "normal" | "duda" | "sorpresa" | "pena"; escala?: number; lleva?: "nada" | "lapiz" | "movil" | "carpeta";
}> = ({ x, y, tipo = "lucia", mira = 1, andando = false, brazo = "abajo", boca = "sonrisa", cejas = "normal", escala = 1, lleva = "nada" }) => {
  const t = useT();
  const c = ESTILOS_V3[tipo];
  const fase = andando ? t * 9 : 0;
  const pierna = andando ? Math.sin(fase) * 22 : 0;
  const bote = andando ? Math.abs(Math.sin(fase)) * -10 : Math.sin(t * 2.2) * 2.5;
  const parpadeo = (t * 1.0) % 3.4 < 0.12;
  const habla = boca === "hablando" ? Math.abs(Math.sin(t * 14)) : 0;
  // brazos: ángulos desde la vertical hacia abajo, positivos hacia delante (+x). [brazo, antebrazo]
  const ANG: Record<string, [number, number]> = { abajo: [12, 6], señalar: [84, 90], arriba: [164, 176], pensar: [20, 200], saludar: [130, 168 + Math.sin(t * 10) * 18] };
  const brazoP = (hx: number, a1: number, a2: number) => {
    const r1 = (a1 * Math.PI) / 180, r2 = (a2 * Math.PI) / 180;
    const ax = hx + 95 * Math.sin(r1), ay = -330 + 95 * Math.cos(r1);
    return { ax, ay, bx: ax + 90 * Math.sin(r2), by: ay + 90 * Math.cos(r2) };
  };
  const [d1, d2] = ANG[brazo];
  const angDel = d1;
  const atr = andando ? -pierna * 0.9 - 6 : -8;
  const del = brazoP(56, d1, d2);
  const tra = brazoP(-56, atr, atr - 4);
  const brazoSVG = (b: { ax: number; ay: number; bx: number; by: number }, hx: number, manga: string) => (
    <g>
      <path d={`M${hx},-330 L${b.ax},${b.ay} L${b.bx},${b.by}`} fill="none" stroke={manga} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${b.ax},${b.ay} L${b.bx},${b.by}`} fill="none" stroke={c.piel} strokeWidth={30} strokeLinecap="round" />
      <circle cx={b.bx} cy={b.by} r={20} fill={c.piel} />
    </g>
  );
  const manga = c.camisa;
  return (
    <g transform={`translate(${x},${y}) scale(${escala * mira},${escala})`}>
      <ellipse cx={0} cy={6} rx={120} ry={18} fill="rgba(20,33,61,0.12)" />
      <g transform={`translate(0,${bote})`}>
        {/* brazo trasero */}
        {brazoSVG(tra, -56, manga)}
        {/* piernas */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 30},-190) rotate(${s * pierna})`}>
            <rect x={-24} y={0} width={48} height={185} rx={22} fill={c.pantalon} />
            <path d="M-26,172 h70 a18,18 0 0 1 0,24 h-70 Z" fill={c.zapato} stroke="rgba(20,33,61,0.25)" strokeWidth={3} />
          </g>
        ))}
        {/* torso */}
        <path d="M-78,-345 Q-82,-370 -40,-376 L40,-376 Q82,-370 78,-345 L86,-180 Q86,-160 66,-160 L-66,-160 Q-86,-160 -86,-180 Z" fill={c.camisa} />
        {tipo === "lucia" && <g><path d="M-40,-376 Q0,-330 40,-376 M-12,-352 v42 M12,-352 v42" stroke={c.detalle} strokeWidth={7} fill="none" strokeLinecap="round" /><rect x={-52} y={-250} width={104} height={50} rx={18} fill="#1a86dc" /></g>}
        {tipo === "marco" && <g><path d="M-30,-376 L0,-340 L30,-376" fill="none" stroke={c.detalle} strokeWidth={9} /><rect x={-55} y={-290} width={110} height={26} rx={13} fill={c.detalle} /></g>}
        {tipo === "profe" && <g><path d="M-26,-376 L0,-300 L26,-376 Z" fill="#ffffff" /><path d="M0,-350 L-10,-300 L0,-280 L10,-300 Z" fill={c.detalle} /></g>}
        {tipo === "nora" && <path d="M-80,-250 H84" stroke={c.detalle} strokeWidth={22} />}
        {tipo === "hugo" && <g><path d="M-56,-378 Q0,-404 56,-378 Q34,-346 0,-348 Q-34,-346 -56,-378 Z" fill="#163e6e" /><path d="M-14,-350 v48 M14,-350 v48" stroke={c.detalle} strokeWidth={6} strokeLinecap="round" /><rect x={-56} y={-250} width={112} height={56} rx={20} fill="#163e6e" /></g>}
        {tipo === "abuela" && <g><path d="M-30,-376 L0,-330 L30,-376 Z" fill="#ffffff" />{[-300, -260, -220].map((yb) => <circle key={yb} cx={0} cy={yb} r={7} fill={c.detalle} />)}<path d="M-82,-190 H86" stroke="#2f6fae" strokeWidth={14} /></g>}
        {/* cabeza */}
        <g transform="translate(0,-440)">
          <rect x={-18} y={40} width={36} height={40} fill={c.piel} />
          {tipo === "lucia" && <path d="M40,-40 Q110,-10 90,70 Q80,20 50,0 Z" fill={c.pelo} />}
          {tipo === "nora" && <circle cx={0} cy={-50} r={74} fill={c.pelo} />}
          {tipo === "abuela" && <circle cx={-6} cy={-80} r={36} fill={c.pelo} />}
          <circle cx={0} cy={0} r={70} fill={c.piel} />
          {tipo === "lucia" && <path d="M-72,6 Q-80,-78 0,-78 Q76,-78 72,0 Q40,-40 -10,-36 Q-50,-30 -72,6 Z" fill={c.pelo} />}
          {tipo === "marco" && <path d="M-72,-4 Q-86,-60 -40,-74 Q-20,-96 10,-82 Q50,-96 66,-60 Q86,-40 72,-6 Q60,-40 30,-44 Q-20,-30 -72,-4 Z" fill={c.pelo} />}
          {tipo === "profe" && <g><path d="M-72,-6 Q-70,-50 -40,-62 L-58,-4 Z M72,-6 Q70,-50 40,-62 L58,-4 Z" fill={c.pelo} /><circle cx={-26} cy={-6} r={20} fill="none" stroke={V3.tinta} strokeWidth={5} /><circle cx={30} cy={-6} r={20} fill="none" stroke={V3.tinta} strokeWidth={5} /><path d="M-6,-6 h16" stroke={V3.tinta} strokeWidth={5} /></g>}
          {tipo === "nora" && <path d="M-70,-10 Q-60,-70 0,-72 Q60,-70 70,-10 Q30,-46 -70,-10 Z" fill={c.pelo} />}
          {tipo === "hugo" && <path d="M-72,-2 Q-80,-74 0,-78 Q74,-76 72,-4 Q62,-30 34,-34 L14,-18 L-4,-34 Q-40,-32 -72,-2 Z" fill={c.pelo} />}
          {tipo === "abuela" && <path d="M-72,4 Q-78,-72 0,-74 Q78,-72 72,4 Q64,-36 0,-44 Q-64,-36 -72,4 Z" fill={c.pelo} />}
          {/* cara (mira hacia +x) */}
          {parpadeo
            ? <path d="M-34,-4 h16 M24,-4 h16" stroke={V3.tinta} strokeWidth={5} strokeLinecap="round" />
            : <g fill={V3.tinta}><ellipse cx={-26} cy={-4} rx={7} ry={cejas === "sorpresa" ? 11 : 9} /><ellipse cx={32} cy={-4} rx={7} ry={cejas === "sorpresa" ? 11 : 9} /></g>}
          {cejas !== "normal" && (
            <path d={{ duda: "M-38,-26 l22,-6 M20,-34 l24,4", sorpresa: "M-38,-30 q12,-10 24,0 M20,-30 q12,-10 24,0", pena: "M-38,-30 l22,8 M20,-22 l24,-8" }[cejas]}
              stroke={V3.tinta} strokeWidth={5} fill="none" strokeLinecap="round" />
          )}
          <circle cx={-40} cy={22} r={11} fill="#ff8fa3" opacity={0.35} />
          <circle cx={48} cy={22} r={11} fill="#ff8fa3" opacity={0.35} />
          {boca === "sonrisa" && <path d="M-8,26 Q6,42 22,26" stroke={V3.tinta} strokeWidth={5} fill="none" strokeLinecap="round" />}
          {boca === "cerrada" && <path d="M-4,32 h20" stroke={V3.tinta} strokeWidth={5} strokeLinecap="round" />}
          {boca === "hablando" && <ellipse cx={8} cy={32} rx={12} ry={4 + habla * 10} fill={V3.tinta} />}
          {boca === "o" && <ellipse cx={8} cy={34} rx={10} ry={13} fill={V3.tinta} />}
        </g>
        {/* brazo delantero y lo que lleva */}
        {brazoSVG(del, 56, manga)}
        {lleva === "lapiz" && <g transform={`translate(${del.bx},${del.by}) rotate(${-angDel - 30})`}><rect x={-8} y={-70} width={16} height={90} rx={4} fill="#ffd43b" /><path d="M-8,-70 L0,-92 L8,-70 Z" fill="#f2c48d" /></g>}
        {lleva === "movil" && <rect x={del.bx - 26} y={del.by - 70} width={52} height={92} rx={10} fill={V3.tinta} />}
        {lleva === "carpeta" && <rect x={del.bx - 20} y={del.by - 80} width={90} height={120} rx={8} fill={V3.azulMedio} transform={`rotate(-8 ${del.bx} ${del.by})`} />}
      </g>
    </g>
  );
};

/** Bocadillo v3: rectángulo blanco redondeado con borde azul y cola hacia quien habla. `cola` en coordenadas del mundo. */
export const BocadilloV3: React.FC<{
  x: number; y: number; texto: string; desde: number; hasta?: number; cola: [number, number]; tam?: number; tono?: "blanco" | "azul" | "rojo";
}> = ({ x, y, texto, desde, hasta, cola, tam = 42, tono = "blanco" }) => {
  const t = useT();
  const k = entradaV3(t, desde, hasta);
  const p = usePop(desde, 12);
  if (k <= 0) return null;
  const lineas = texto.split("\n");
  const w = Math.max(...lineas.map((l) => l.length)) * tam * 0.56 + 70;
  const h = lineas.length * tam * 1.25 + 44;
  const fondo = tono === "azul" ? V3.azul : V3.blanco;
  const borde = tono === "rojo" ? V3.rojo : V3.azul;
  const color = tono === "azul" ? V3.blanco : V3.tinta;
  const cx = cola[0] - x, cy = cola[1] - y;
  const bx = Math.max(-w / 2 + 40, Math.min(w / 2 - 40, cx * 0.4));
  return (
    <g opacity={k} transform={`translate(${x},${y}) scale(${0.7 + 0.3 * p})`}>
      <rect x={-w / 2} y={-h / 2 + 8} width={w} height={h} rx={30} fill="rgba(20,33,61,0.10)" />
      <path d={`M${bx - 26},${h / 2 - 4} L${cx},${cy} L${bx + 26},${h / 2 - 4} Z`} fill={fondo} stroke={borde} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={30} fill={fondo} stroke={borde} strokeWidth={5} />
      <rect x={bx - 22} y={h / 2 - 12} width={44} height={14} fill={fondo} />
      {lineas.map((l, i) => (
        <text key={i} x={0} y={-h / 2 + 22 + tam * 0.95 + i * tam * 1.25} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={tam} fill={color}>{l}</text>
      ))}
    </g>
  );
};

/** Portátil v3 con el MODO DIÉDRICO de danidemiguel.com (esquema, no captura). Base en (x, y); 860 x 560 a escala 1.
 * Hijos: dibujo de la pantalla con la LT en y = 0, x de -300 a 300, y de -150 a 150. `foco` resalta una función. */
export const PortatilV3: React.FC<{
  x: number; y: number; escala?: number; desde: number; hasta?: number; foco?: "lt" | "nombres" | "trazas" | "visibilidad"; children?: React.ReactNode;
}> = ({ x, y, escala = 1, desde, hasta, foco, children }) => {
  const t = useT();
  const k = entradaV3(t, desde, hasta);
  if (k <= 0) return null;
  const e = t - desde;
  const lt = interpolate(e, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chips: [string, string][] = [["lt", "LT"], ["nombres", "Nombres"], ["trazas", "Trazas"], ["visibilidad", "Visibilidad"]];
  return (
    <g transform={`translate(${x},${y + (1 - k) * 40}) scale(${escala})`} opacity={k}>
      <rect x={-380} y={-500} width={760} height={500} rx={26} fill="rgba(20,33,61,0.12)" transform="translate(0,14)" />
      <rect x={-380} y={-500} width={760} height={500} rx={26} fill="#dfe7f1" />
      <rect x={-352} y={-474} width={704} height={448} rx={10} fill="white" />
      <rect x={-352} y={-474} width={704} height={60} rx={10} fill={V3.blanco} stroke={V3.linea} strokeWidth={3} />
      <text x={-326} y={-434} fontFamily={FUENTE_V3} fontWeight={800} fontSize={28} fill={V3.tinta}>Lámina</text>
      <rect x={-200} y={-462} width={190} height={36} rx={10} fill={V3.azulClaro} />
      <text x={-105} y={-436} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={24} fill={V3.azul}>Modo diédrico</text>
      <g transform="translate(0,-230)">
        <line x1={-300} y1={0} x2={-300 + 600 * lt} y2={0} stroke={V3.tinta} strokeWidth={5} />
        {children}
      </g>
      {chips.map(([id, s], i) => {
        const on = !foco || foco === id;
        const w = s.length * 15 + 40;
        return (
          <g key={id} transform={`translate(${-250 + i * 160},-62) scale(${foco === id ? 1.1 + 0.04 * Math.sin(t * 6) : 1})`}>
            <rect x={-w / 2} y={-20} width={w} height={40} rx={20} fill={on ? V3.azul : V3.azulClaro} />
            <text y={9} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={22} fill={on ? "white" : V3.azul}>{s}</text>
          </g>
        );
      })}
      <path d="M-440,0 L440,0 L470,34 L-470,34 Z" fill="#c9d3e0" />
      <rect x={-70} y={0} width={140} height={14} rx={7} fill="#aebbcc" />
    </g>
  );
};
