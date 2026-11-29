import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, Easing, useCurrentFrame } from "remotion";
import { Etiqueta, Frase, Personaje, Subtitulos, fuentes, s2f, tramos, useT, usePop, FPS, Reloj, mapa } from "./lib";
import voz from "../public/voz/tales_piramide.tiempos.json";

// ---------- Guion (tiempos provisionales; con ElevenLabs saldrán de la voz) ----------
export const FRASES: Frase[] = [
  { desde: 0.0, hasta: 4.2, texto: "¿Sabías que hace más de 2.500 años alguien midió la Gran Pirámide sin subirse a ella?", destacar: ["Pirámide"] },
  { desde: 4.2, hasta: 8.4, texto: "Fue Tales de Mileto, un sabio griego que viajó hasta Egipto.", destacar: ["Tales", "Mileto"] },
  { desde: 8.4, hasta: 12.0, texto: "Según cuentan, quiso saber cuánto medía la pirámide.", destacar: ["medía"] },
  { desde: 12.0, hasta: 15.5, texto: "Clavó su bastón en la arena y se puso a esperar.", destacar: ["bastón"] },
  { desde: 15.5, hasta: 20.5, texto: "Esperó al momento exacto en que la sombra del bastón medía igual que el bastón.", destacar: ["sombra", "igual"] },
  { desde: 20.5, hasta: 25.0, texto: "Justo entonces, la sombra de la pirámide también medía igual que su altura.", destacar: ["también", "altura"] },
  { desde: 25.0, hasta: 29.5, texto: "Midió la sombra desde el centro de la base… ¡y ya tenía la altura!", destacar: ["altura"] },
  { desde: 29.5, hasta: 34.0, texto: "Son triángulos semejantes: la idea del teorema de Tales.", destacar: ["semejantes", "Tales"] },
];
// Tiempos de diseño de cada frase → tiempos reales de la voz de Luca
const D = [0, 4.2, 8.4, 12.0, 15.5, 20.5, 25.0, 29.5, 34.0];
const R = [0, ...voz.frases.slice(1).map((f) => f.desde - 0.15), voz.frases[voz.frases.length - 1].hasta + 0.5];
export const { aDiseno, aReal } = mapa(D, R);
export const DURACION = aReal(37.5);
const DESTACAR = FRASES.flatMap((f) => f.destacar || []);

// ---------- Mundo ----------
const G = 1400; // línea del suelo
const PX = 1500, HB = 330, H = 420; // pirámide: centro, media base, altura
const BX = 900, HS = 150; // bastón

const solElev = (t: number) => tramos(t, [[15.8, 66], [19.5, 45]]) * (Math.PI / 180);

const camaraBase = (t: number) => ({
  x: tramos(t, [[0, 1500], [3.6, 1450], [4.4, 620], [7.4, 860], [8.6, 930], [11.6, 960], [12.2, 900], [15.5, 930], [16.2, 1000], [20.3, 1000], [21.2, 1640], [24.8, 1640], [25.4, 1250], [28.4, 1720], [29.6, 1260]]),
  y: 0,
  s: tramos(t, [[0, 0.72], [3.6, 0.8], [4.4, 1.15], [7.4, 1.1], [8.6, 0.95], [11.6, 1.0], [12.2, 1.45], [15.5, 1.5], [16.2, 1.05], [20.3, 1.12], [21.2, 0.72], [24.8, 0.78], [25.4, 0.9], [28.4, 0.86], [29.6, 0.58], [33.8, 0.62]]),
});

const camara = (t: number) => {
  const c = camaraBase(t);
  const sc = c.s * 1.18;
  return { x: c.x, s: sc, y: G - (1300 - 960) / sc };
};

const posTales = (t: number) => tramos(t, [[4.4, 230], [7.2, 790], [25.0, 790], [28.0, 1920]], Easing.inOut(Easing.quad));
const taleAndando = (t: number) => (t > 4.4 && t < 7.2) || (t > 25.0 && t < 28.0);

const Palmera: React.FC<{ x: number; y: number; e?: number; fase?: number }> = ({ x, y, e = 1, fase = 0 }) => {
  const t = useT();
  const r = Math.sin(t * 1.3 + fase) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${e})`}>
      <path d="M0,0 Q-14,-120 10,-260" fill="none" stroke="#8a5a32" strokeWidth={22} strokeLinecap="round" />
      <path d="M0,0 Q-14,-120 10,-260" fill="none" stroke="#2b2233" strokeWidth={4} strokeDasharray="4 18" />
      <g transform={`translate(10,-260) rotate(${r})`}>
        {[-150, -110, -60, -20, 25, 70].map((a, i) => (
          <path key={i} transform={`rotate(${a})`} d="M0,0 Q60,-30 120,10 Q60,-10 0,0 Z" fill={i % 2 ? "#3f9b4a" : "#2f8040"} stroke="#2b2233" strokeWidth={3} />
        ))}
        <circle cx={-6} cy={8} r={9} fill="#6b3f1f" /><circle cx={8} cy={10} r={9} fill="#6b3f1f" />
      </g>
    </g>
  );
};

const Piramide: React.FC<{ x: number; base: number; alto: number; tono?: number }> = ({ x, base, alto, tono = 1 }) => {
  const hilera = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <g opacity={tono}>
      <polygon points={`${x - base},${G} ${x},${G - alto} ${x},${G}`} fill="#f2c477" stroke="#2b2233" strokeWidth={5} />
      <polygon points={`${x},${G - alto} ${x + base},${G} ${x},${G}`} fill="#d49a4f" stroke="#2b2233" strokeWidth={5} />
      {hilera.map((i) => {
        const yy = G - (alto * i) / 13;
        const w = base * (1 - i / 13);
        return <line key={i} x1={x - w} y1={yy} x2={x + w} y2={yy} stroke="#b07a3a" strokeWidth={2.5} opacity={0.7} />;
      })}
    </g>
  );
};

const Nube: React.FC<{ x: number; y: number; e?: number }> = ({ x, y, e = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${e})`} opacity={0.92}>
    <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" />
    <ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" />
    <ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
  </g>
);

const Pajaro: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const t = useT();
  const a = Math.sin(t * 12 + x) * 10;
  return <path transform={`translate(${x},${y})`} d={`M-18,${a * 0.4} Q-9,${-8 + a * 0.2} 0,0 Q9,${-8 + a * 0.2} 18,${a * 0.4}`} fill="none" stroke="#2b2233" strokeWidth={4} strokeLinecap="round" />;
};


const Camello: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const t = useT();
  const c = Math.sin(t * 1.6) * 4;
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={6} rx={110} ry={14} fill="rgba(60,30,10,0.2)" />
      {[-70, -40, 40, 70].map((lx, i) => <rect key={i} x={lx - 9} y={-110} width={18} height={112} rx={8} fill="#c48a4a" stroke="#2b2233" strokeWidth={4} />)}
      <path d="M-100,-100 Q-100,-170 -40,-170 Q-20,-230 10,-170 Q40,-220 70,-160 Q100,-150 100,-100 Z" fill="#d49a58" stroke="#2b2233" strokeWidth={5} />
      <g transform={`rotate(${c},-95,-140)`}>
        <path d="M-95,-130 Q-140,-170 -140,-230 L-112,-240 Q-110,-180 -78,-150 Z" fill="#d49a58" stroke="#2b2233" strokeWidth={5} />
        <ellipse cx={-145} cy={-240} rx={34} ry={20} fill="#d49a58" stroke="#2b2233" strokeWidth={5} />
        <circle cx={-152} cy={-246} r={4} fill="#2b2233" />
      </g>
      <path d="M-30,-175 L-30,-195 L45,-185 L45,-165 Z" fill="#c92a2a" stroke="#2b2233" strokeWidth={4} />
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const th = solElev(t);
  const sx = BX - 1050 * Math.cos(th), sy = G - 1050 * Math.sin(th);
  const sombraBaston = HS / Math.tan(th);
  const puntaPir = PX + H / Math.tan(th);
  const xT = posTales(t);
  const anda = taleAndando(t);

  // bastón: en la mano hasta 12.6, luego clavado
  const clavado = t >= 12.6;
  const caida = interpolate(t, [12.2, 12.6], [-70, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const polvo = interpolate(t, [12.6, 13.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const rayos = interpolate(t, [16.8, 17.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const triang = interpolate(t, [29.9, 30.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulso = 0.35 + 0.15 * Math.sin(t * 6);
  const cotaAlt = interpolate(t, [21.6, 22.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const medida = Math.max(0, Math.min(xT, puntaPir) - PX);
  const metros = Math.round((medida / H) * 146);

  const egX = tramos(t, [[8.4, 1320], [9.6, 1100]]);
  const egAnda = t > 8.4 && t < 9.6;

  return (
    <g>
      {/* sol */}
      <g transform={`translate(${sx},${sy})`}>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} transform={`rotate(${i * 30 + t * 12})`} x1={0} y1={-92} x2={0} y2={-128} stroke="#ffd43b" strokeWidth={12} strokeLinecap="round" />
        ))}
        <circle r={78} fill="#ffd43b" stroke="#2b2233" strokeWidth={5} />
        <circle r={56} fill="#ffe57a" />
      </g>
      <Nube x={300 + t * 14} y={420} e={1.1} />
      <Nube x={1300 + t * 10} y={300} e={0.8} />
      <Nube x={2100 + t * 12} y={480} e={1.2} />
      {[0, 1, 2].map((i) => {
        const bx = ((t * 90 + i * 140) % 2800) - 200;
        return <Pajaro key={i} x={bx} y={620 + i * 30 + Math.sin(t * 2 + i) * 10} />;
      })}

      {/* dunas lejanas y pirámides menores */}
      <path d={`M-400,${G - 40} Q200,${G - 170} 700,${G - 60} Q1200,${G - 150} 1800,${G - 50} Q2400,${G - 170} 3000,${G - 60} L3000,${G} L-400,${G} Z`} fill="#f0cf8f" />
      <Piramide x={2250} base={170} alto={210} tono={0.85} />
      <Piramide x={2560} base={110} alto={135} tono={0.75} />

      {/* Nilo */}
      <path d={`M-400,${G - 10} L520,${G - 10} Q560,${G + 40} 420,${G + 120} L-400,${G + 140} Z`} fill="#3aa0d8" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={-200 + i * 150 + Math.sin(t * 2 + i) * 20} y1={G + 30 + i * 22} x2={-120 + i * 150 + Math.sin(t * 2 + i) * 20} y2={G + 30 + i * 22} stroke="white" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      ))}
      <Palmera x={120} y={G + 20} e={1.1} />
      <Palmera x={380} y={G + 10} e={0.85} fase={1.5} />
      <Palmera x={2700} y={G + 30} e={1.0} fase={0.7} />

      {/* suelo */}
      <rect x={-400} y={G} width={3600} height={1200} fill="url(#arena)" />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 197) % 3000 - 300} cy={G + 60 + ((i * 89) % 500)} r={4 + (i % 3) * 2} fill="#c99a55" opacity={0.6} />
      ))}


      {/* primer plano */}
      <path d={`M-400,${G + 420} Q300,${G + 340} 900,${G + 430} Q1600,${G + 330} 2300,${G + 420} Q2800,${G + 360} 3200,${G + 400} L3200,${G + 1200} L-400,${G + 1200} Z`} fill="#d99a4e" />
      <path d={`M-400,${G + 420} Q300,${G + 340} 900,${G + 430} Q1600,${G + 330} 2300,${G + 420} Q2800,${G + 360} 3200,${G + 400}`} fill="none" stroke="#2b2233" strokeWidth={5} opacity={0.5} />
      {[[300, 470, 1], [1150, 455, 0.8], [2050, 480, 1.2]].map(([x, dy, e], i) => (
        <g key={i} transform={`translate(${x},${G + dy}) scale(${e})`}>
          <path d="M-70,0 Q-60,-50 -10,-56 Q50,-60 70,0 Z" fill="#a8743f" stroke="#2b2233" strokeWidth={5} />
          <path d="M-30,-30 Q0,-44 30,-36" fill="none" stroke="#c99a55" strokeWidth={6} />
        </g>
      ))}
      {[[620, 470], [690, 490], [1720, 470]].map(([x, dy], i) => (
        <g key={`a${i}`} transform={`translate(${x},${G + dy})`}>
          <path d="M-26,0 Q-44,-50 -20,-80 L-14,-96 L14,-96 L20,-80 Q44,-50 26,0 Z" fill="#c8693a" stroke="#2b2233" strokeWidth={5} />
          <path d="M-30,-50 h60" stroke="#8a3f1e" strokeWidth={6} />
        </g>
      ))}
      <Camello x={2350} y={G + 150} />

      {/* sombra de la pirámide */}
      {puntaPir > PX + HB && (
        <polygon points={`${PX + HB - 40},${G} ${puntaPir},${G + 8} ${PX + HB - 40},${G + 26}`} fill="rgba(70,40,20,0.55)" />
      )}
      <Piramide x={PX} base={HB} alto={H} />

      {/* rayos de sol paralelos */}
      {rayos > 0 && t < 34 && (
        <g opacity={rayos * 0.9}>
          <line x1={sx} y1={sy} x2={BX + sombraBaston} y2={G} stroke="#ffb703" strokeWidth={6} strokeDasharray="16 12" />
          {t > 20.6 && <line x1={PX - 700 * Math.cos(th)} y1={G - H - 700 * Math.sin(th)} x2={puntaPir} y2={G} stroke="#ffb703" strokeWidth={6} strokeDasharray="16 12" />}
        </g>
      )}

      {/* triángulos semejantes */}
      {triang > 0 && (
        <g opacity={triang}>
          <polygon points={`${BX},${G - HS} ${BX},${G} ${BX + sombraBaston},${G}`} fill="#ffd43b" opacity={pulso + 0.2} stroke="#e8590c" strokeWidth={6} />
          <polygon points={`${PX},${G - H} ${PX},${G} ${puntaPir},${G}`} fill="#ffd43b" opacity={pulso} stroke="#e8590c" strokeWidth={8} />
          <path d={`M${BX + 60},${G - HS - 40} Q${(BX + PX) / 2},${G - H - 260} ${PX - 30},${G - H - 40}`} fill="none" stroke="white" strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-t * 60} />
        </g>
      )}

      {/* cotas de la pirámide */}
      {cotaAlt > 0 && t < 34 && (
        <g>
          <line x1={PX} y1={G} x2={PX} y2={G - H * cotaAlt} stroke="white" strokeWidth={7} strokeDasharray="14 10" />
          <line x1={PX} y1={G + 2} x2={PX + (puntaPir - PX) * cotaAlt} y2={G + 2} stroke="white" strokeWidth={7} strokeDasharray="14 10" />
        </g>
      )}
      {t > 25 && t < 34 && medida > 0 && (
        <g>
          <line x1={PX} y1={G + 70} x2={PX + medida} y2={G + 70} stroke="#2b2233" strokeWidth={8} />
          <line x1={PX} y1={G + 50} x2={PX} y2={G + 90} stroke="#2b2233" strokeWidth={8} />
          <line x1={PX + medida} y1={G + 50} x2={PX + medida} y2={G + 90} stroke="#2b2233" strokeWidth={8} />
          <rect x={PX + medida / 2 - 95} y={G + 98} width={190} height={66} rx={16} fill="white" stroke="#2b2233" strokeWidth={5} />
          <text x={PX + medida / 2} y={G + 146} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="#2b2233">{metros} m</text>
        </g>
      )}

      {/* sombra del bastón y bastón */}
      {clavado && <polygon points={`${BX},${G - 4} ${BX + sombraBaston},${G + 3} ${BX},${G + 10}`} fill="rgba(70,40,20,0.55)" />}
      {clavado && <line x1={BX} y1={G + 6} x2={BX} y2={G - HS} stroke="#7a4a2a" strokeWidth={12} strokeLinecap="round" />}
      {clavado && <line x1={BX} y1={G + 6} x2={BX} y2={G - HS} stroke="#2b2233" strokeWidth={3} strokeDasharray="2 20" />}
      {polvo > 0 && polvo < 1 && [0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={BX + (i - 2) * 22 * (0.5 + polvo)} cy={G - 6 - polvo * 30 * (1 + (i % 2))} r={14 * (1 - polvo) + 4} fill="#e7c48a" opacity={1 - polvo} />
      ))}

      {/* personajes */}
      {t >= 8.4 && (
        <Personaje x={egX} y={G + 30} tipo="egipcio" mira={t < 10.2 ? -1 : 1} andando={egAnda}
          brazo={t > 10.2 && t < 12 ? "señalar" : t > 23.6 && t < 25.2 ? "arriba" : "abajo"}
          boca={t > 23.6 && t < 25.2 ? "o" : t > 9.8 && t < 11.4 ? "hablando" : "sonrisa"} escala={1.05} />
      )}
      {t >= 4.4 && (
        <g>
          <Personaje x={xT} y={G + 40} tipo="tales" mira={1} andando={anda}
            brazo={!clavado ? "baston" : t > 28.2 && t < 34 ? "arriba" : t > 18.6 && t < 20.4 ? "señalar" : "abajo"}
            boca={t > 28.2 ? "sonrisa" : t > 18.8 && t < 20.4 ? "o" : "cerrada"} escala={1.1} />
          {!clavado && (() => {
            const bx = interpolate(t, [12.2, 12.6], [xT + 58, BX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const by = G + 6 + caida - (t < 12.2 ? 40 : 0);
            return <line x1={bx} y1={by} x2={bx} y2={by - HS} stroke="#7a4a2a" strokeWidth={12} strokeLinecap="round" />;
          })()}
        </g>
      )}
    </g>
  );
};

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: 1 | -1 }> = ({ x, y, texto, desde, hasta, cola = 1 }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 30 + 70;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2} y={-55} width={w} height={100} rx={40} fill="white" stroke="#2b2233" strokeWidth={6} />
      <path d={`M${-20 * cola},40 L${-50 * cola},90 L${20 * cola},42`} fill="white" stroke="#2b2233" strokeWidth={6} strokeLinejoin="round" />
      <rect x={-22 * cola - 10} y={30} width={50} height={16} fill="white" />
      <text x={0} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={48} fill="#2b2233">{texto}</text>
    </g>
  );
};

/** Capa de etiquetas en coordenadas del mundo (se mueven con la cámara). */
const Rotulos: React.FC = () => {
  const t = useT();
  const th = solElev(t);
  const sb = HS / Math.tan(th);
  const pp = PX + H / Math.tan(th);
  return (
    <g>
      <Etiqueta x={1500} y={800} texto="GRAN PIRÁMIDE" sub="Guiza, Egipto" desde={1.0} hasta={4.0} hacia={[1500, 985]} />
      <Etiqueta x={1500} y={G + 230} texto="hace +2.500 años" desde={2.4} hasta={4.0} color="#ff8fab" tam={54} />
      <Etiqueta x={790} y={940} texto="TALES DE MILETO" sub="sabio griego · s. VI a. C." desde={5.6} hasta={8.4} hacia={[790, 1150]} />
      <Bocadillo x={760} y={1010} texto="¿Cuánto medirá?" desde={9.0} hasta={11.9} cola={1} />
      <Bocadillo x={1240} y={1020} texto="¡Ni idea!" desde={10.4} hasta={11.9} cola={-1} />
      <Etiqueta x={BX - 30} y={G + 200} texto="BASTÓN" desde={12.9} hasta={15.6} hacia={[BX, G - HS / 2]} color="#ffffff" tam={40} />
      <Etiqueta x={BX - 150} y={G - HS / 2} texto="altura" desde={17.4} hasta={20.4} color="#ffffff" tam={38} />
      <Etiqueta x={BX + sb / 2 + 30} y={G + 80} texto="sombra" desde={17.9} hasta={20.4} color="#ffffff" tam={38} />
      <Etiqueta x={BX + 60} y={G + 200} texto="SOMBRA = ALTURA" desde={19.4} hasta={20.4} color="#ffd43b" tam={50} />
      <Etiqueta x={PX - 150} y={G - H / 2} texto="altura" desde={22.0} hasta={25.0} color="#ffffff" tam={50} />
      <Etiqueta x={(PX + pp) / 2 + 40} y={G + 150} texto="sombra" desde={22.6} hasta={25.0} color="#ffffff" tam={50} />
      <Etiqueta x={PX} y={760} texto="¡TAMBIÉN IGUALES!" desde={23.4} hasta={25.0} color="#ffd43b" tam={62} />
      <Etiqueta x={PX - 120} y={G + 290} texto="mitad de la base" sub="+ la sombra" desde={25.4} hasta={29.4} color="#ffffff" tam={44} />
      <Etiqueta x={1720} y={830} texto="ALTURA ≈ 146 m" sub="(la original)" desde={28.3} hasta={29.4} color="#ffd43b" tam={60} />
      <Etiqueta x={1200} y={700} texto="TRIÁNGULOS SEMEJANTES" desde={30.6} hasta={34.0} color="#ffd43b" tam={70} />
      <Etiqueta x={1250} y={G + 300} texto="TEOREMA DE TALES" sub="la proporción no cambia" desde={32.0} hasta={34.0} color="#8ce99a" tam={80} />
    </g>
  );
};

const Cierre: React.FC = () => {
  const t = useT();
  const d = 34.0;
  if (t < d) return null;
  const p = interpolate(t, [d, d + 0.45], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p2 = interpolate(t, [d + 0.4, d + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <AbsoluteFill style={{ background: "#5b3cc4", transform: `translateY(${(1 - p) * 1920}px)`, justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: "Rotulo", fontSize: 76, color: "white", textAlign: "center", padding: "0 80px", lineHeight: 1.15 }}>¿Practicas Dibujo Técnico para la PAU?</div>
      <div style={{ marginTop: 60, transform: `scale(${p2})`, background: "#ffd43b", border: "8px solid #2b2233", borderRadius: 36, padding: "26px 54px", fontFamily: "Rotulo", fontSize: 96, color: "#2b2233", boxShadow: "14px 14px 0 #2b2233" }}>danidemiguel.com</div>
      <div style={{ marginTop: 44, fontFamily: "Sans800", fontSize: 46, color: "#e5dbff" }}>Láminas y ejercicios gratis</div>
    </AbsoluteFill>
  );
};

const Sonidos: React.FC = () => {
  const ev: [number, string, number?][] = [
    [0, "whoosh"], [1.0, "pop"], [2.4, "pop"], [4.2, "whoosh"], [5.6, "pop"], [8.4, "whoosh", 0.6], [9.0, "pop"], [10.4, "pop"],
    [12.6, "golpe"], [12.9, "pop"], [16.2, "whoosh", 0.5], [17.4, "pop"], [17.9, "pop"], [19.4, "ding"], [20.5, "whoosh"],
    [22.0, "pop"], [22.6, "pop"], [23.4, "ding"], [25.4, "pop"], [28.3, "ding"], [29.5, "whoosh"], [30.6, "pop"], [32.0, "ding"], [34.0, "whoosh"], [34.5, "pop"],
  ];
  const pasos: number[] = [];
  for (let s = 4.5; s < 7.2; s += 0.35) pasos.push(s);
  for (let s = 9.0; s < 9.6; s += 0.35) pasos.push(s);
  for (let s = 25.1; s < 28.0; s += 0.35) pasos.push(s);
  return (
    <>
      <Audio src={staticFile("sfx/musica.wav")} volume={0.16} />
      <Audio src={staticFile("voz/tales_piramide.mp3")} volume={1} />
      {ev.map(([s, n, v], i) => (
        <Sequence key={i} from={s2f(aReal(s))} durationInFrames={s2f(1.5)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={(v ?? 0.9) * 0.6} /></Sequence>
      ))}
      {pasos.map((s, i) => (
        <Sequence key={`p${i}`} from={s2f(aReal(s))} durationInFrames={s2f(0.2)}><Audio src={staticFile("sfx/paso.wav")} volume={0.4} /></Sequence>
      ))}
    </>
  );
};

export const TalesPiramide: React.FC = () => {
  const frame = useCurrentFrame();
  const t = aDiseno(frame / FPS);
  const c = camara(t);
  const atardecer = interpolate(t, [15.8, 19.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cielo1 = atardecer ? `rgb(${120 + 60 * atardecer},${190 - 30 * atardecer},${235 - 60 * atardecer})` : "rgb(120,190,235)";
  const tr = `translate(540px,960px) scale(${c.s}) translate(${-c.x}px,${-c.y}px)`;
  return (
    <Reloj.Provider value={aDiseno}>
    <AbsoluteFill style={{ background: `linear-gradient(${cielo1}, #fde2b5 70%)` }}>
      <style>{fuentes}</style>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="arena" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d08c" /><stop offset="1" stopColor="#e2a85c" />
          </linearGradient>
        </defs>
        <g style={{ transform: tr }}>
          <Mundo />
          <Rotulos />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 700, background: "linear-gradient(rgba(20,10,30,0.35), rgba(20,10,30,0))" }} />
      <Subtitulos frases={voz.frases} destacar={DESTACAR} />
      <Cierre />
      <Sonidos />
    </AbsoluteFill>
    </Reloj.Provider>
  );
};
