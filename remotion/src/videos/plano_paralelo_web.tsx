import React from "react";
import { interpolate } from "remotion";
import { BarraLamina, CursorV3, EtiquetaV3, FUENTE_V3, PasoV3, PildoraV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// MODELO DEL ESTILO V3 (24-dic-2026, pedido por Daniel): blanco y azul de la web, sobrio, más promoción de la web,
// sin palabrotas. PLANTILLA «DENTRO DE LA WEB»: todo pasa en una maqueta de Lámina (barra de arriba, herramientas a la
// izquierda, hoja blanca, barra de lápiz abajo); un cursor va trazando cada línea como lo haría un alumno en la web.
// Mismo contenido que plano_paralelo_humor (NO se lanza: es solo el modelo visual).
// Frases (diseño): 0 gancho · 4.2 error (trazar por P'': P no está en las trazas; se deshace) · 9.0 PASO 1 horizontal r
// · 14.4 PASO 2 v' → v'' → β'' paralela a α'' · 20.8 PASO 3 β' paralela a α' · 25.6 truco (trazas paralelas a la LT →
// perfil) · 31.0 web (modo diédrico) · 35.2 guárdalo + comenta · 40.2 cierre
// Construcción (coordenadas de la lámina, LT en y = 0, cota hacia arriba = y negativa), igual que plano_paralelo_humor:
// α corta la LT en (−300, 0); α'' dirección (1, −1); α' dirección (1, 0.8). P'' = (150, −70), P' = (150, 210).
// r'' en y = −70; r' por P' con dirección (1, 0.8) → v' = (−112.5, 0); v'' = (−112.5, −70); β'' por v'' ∥ α'' → corta
// la LT en N = (−182.5, 0); β' desde N ∥ α'. En pantalla todo va escalado por K.
const K = 1.4;
const T = V3.tinta;
const AZ = V3.azul; // plano nuevo β
const AZO = V3.azulOscuro; // recta r
const GRIS = "#9aa4b5"; // α (dato)
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k];
const E = (p: P2): P2 => [p[0] * K, p[1] * K];
const D1: P2 = [1, 0.8];
const D2: P2 = [1, -1];
const NA: P2 = [-300, 0];
const A1F = add(NA, D1, 340);
const A2F = add(NA, D2, 300);
const PP2: P2 = [150, -70];
const PP1: P2 = [150, 210];
const V1: P2 = [150 - 210 / 0.8, 0];
const V2p: P2 = [V1[0], -70];
const NB: P2 = [V1[0] - 70, 0];
const B1F = add(NB, D1, 340);
const B2F = add(NB, D2, 300);
const R2a: P2 = [-170, -70];
const R2b: P2 = [270, -70];
const R1b = add(V1, D1, 332.5);
const E2a = add(PP2, D2, -70);
const E2b = add(PP2, D2, 180);
const E1b = add(PP1, D1, 70);

const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// Trazos que hace el cursor: [inicio, fin, desde, hasta] (coordenadas de la lámina, sin escalar)
const TRAZOS: [number, number, P2, P2][] = [
  [6.0, 6.7, PP2, E2b], [6.8, 7.4, PP1, V1], // error
  [10.0, 10.8, R2a, R2b], [11.4, 12.4, V1, R1b], // paso 1
  [16.2, 17.0, V1, V2p], [18.0, 19.4, NB, B2F], // paso 2
  [22.6, 23.8, NB, B1F], // paso 3
];
const cursor = (t: number): { p: P2; clic: number } => {
  let p: P2 = [380, 330];
  let clic = 0;
  for (let i = 0; i < TRAZOS.length; i++) {
    const [a, b, ini, fin] = TRAZOS[i];
    if (t >= a && t <= b) return { p: lerp(ini, fin, (t - a) / (b - a)), clic: crece(t, a, a + 0.4) };
    if (t > b) { p = fin; clic = 0; }
    const sig = TRAZOS[i + 1];
    if (sig && t > b && t < sig[0]) return { p: lerp(fin, sig[2], crece(t, sig[0] - 0.5, sig[0])), clic: 0 };
  }
  return { p, clic };
};

const camara = (t: number) => {
  const x = tramos(t, [[0, 0], [4.0, 0], [4.8, 0], [9.0, 0], [9.8, 40], [14.4, 40], [15.0, -80], [20.6, -80], [21.2, 0], [25.4, 0], [26.0, 0], [30.8, 0], [31.6, 0], [35.0, 0], [35.6, 0]]);
  const y = tramos(t, [[0, -120], [4.0, -120], [4.8, 60], [9.0, 60], [9.8, 60], [14.4, 60], [15.0, 80], [20.6, 80], [21.2, 60], [25.4, 60], [26.0, 1920], [30.8, 1920], [31.6, -40], [35.0, -40], [35.6, 3600]]);
  const s = tramos(t, [[0, 0.8], [4.0, 0.82], [4.8, 0.95], [9.0, 0.97], [9.8, 0.95], [14.4, 0.97], [15.0, 1.08], [20.6, 1.1], [21.2, 0.95], [25.4, 0.97], [26.0, 0.95], [30.8, 0.97], [31.6, 0.66], [35.0, 0.68], [35.6, 0.9], [40.2, 0.92]]);
  return { x, y, s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = GRIS, w = 5, dash, o = 1 }) => {
  if (p <= 0) return null;
  const A = E(a), B = E(lerp(a, b, p));
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Nombre: React.FC<{ p: P2; s: string; color: string; dx?: number; dy?: number; k?: number; brillo?: number }> = ({ p, s, color, dx = 0, dy = -24, k = 1, brillo = 0 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return (
    <g opacity={Math.min(1, k)}>
      {brillo > 0 && <rect x={x + dx - 40} y={y + dy - 40} width={80} height={54} rx={14} fill={V3.azulClaro} opacity={brillo} />}
      <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke">{s}</text>
    </g>
  );
};

const Pto: React.FC<{ p: P2; k?: number; color?: string }> = ({ p, k = 1, color = AZ }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={11 * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;
};

/** Anillo azul suave para señalar un punto. */
const Anillo: React.FC<{ p: P2; k: number }> = ({ p, k }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={28 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.8} stroke={AZ} strokeWidth={4} />;
};

/** La construcción en la hoja, que se va completando en el orden de la voz. */
const Construccion: React.FC = () => {
  const t = useT();
  const pl = crece(t, 4.8, 5.4);
  const pt = crece(t, 5.4, 5.8);
  // error (rojo) y «deshacer»
  const deshace = 1 - crece(t, 8.4, 8.9);
  const e2 = crece(t, 6.0, 6.7) * deshace;
  const e1 = crece(t, 6.8, 7.4) * deshace;
  const r2 = crece(t, 10.0, 10.8);
  const r1 = crece(t, 11.4, 12.4);
  const v1 = crece(t, 15.4, 15.8);
  const sube = crece(t, 16.2, 17.0);
  const v2 = crece(t, 17.0, 17.4);
  const b2 = crece(t, 18.0, 19.4);
  const nb = crece(t, 22.0, 22.4);
  const b1 = crece(t, 22.6, 23.8);
  const fin = crece(t, 24.2, 24.8);
  const nom = t > 31.8 ? 0.5 + 0.5 * Math.sin((t - 31.8) * 5) : 0; // los nombres «se encienden» en el tramo de la web
  return (
    <g>
      {/* línea de tierra (la pone sola el modo diédrico) */}
      <line x1={-340 * K} y1={0} x2={345 * K} y2={0} stroke={T} strokeWidth={6} />
      <path d={`M${-340 * K},14 h40 M${345 * K - 40},14 h40`} stroke={T} strokeWidth={5} />
      <text x={330 * K} y={-18} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>LT</text>
      {/* plano dado α */}
      <Seg a={NA} b={A1F} p={pl} color={GRIS} w={6} />
      <Seg a={NA} b={A2F} p={pl} color={GRIS} w={6} />
      <Nombre p={A1F} s="α'" color={V3.gris} dx={-40} dy={10} k={pl} />
      <Nombre p={A2F} s="α''" color={V3.gris} dx={-46} dy={10} k={pl} />
      {/* punto P */}
      <Seg a={PP2} b={PP1} p={pt} color="#c3ccd9" w={3} dash="6 9" />
      <Pto p={PP2} k={pt} color={T} />
      <Pto p={PP1} k={pt} color={T} />
      <Nombre p={PP2} s="P''" color={T} dx={52} dy={-16} k={pt} />
      <Nombre p={PP1} s="P'" color={T} dx={46} dy={14} k={pt} />
      {/* error */}
      <Seg a={E2a} b={E2b} p={e2 > 0 ? 1 : 0} color={V3.rojo} w={6} o={e2} dash="0" />
      <Seg a={PP1} b={E1b} p={e1 > 0 ? 1 : 0} color={V3.rojo} w={6} o={e1} />
      <Seg a={PP1} b={V1} p={e1 > 0 ? 1 : 0} color={V3.rojo} w={6} o={e1} />
      {/* paso 1 */}
      <Seg a={R2a} b={R2b} p={r2} color={AZO} w={6} />
      <Seg a={V1} b={R1b} p={r1} color={AZO} w={6} />
      <Nombre p={R2b} s="r''" color={AZO} dx={10} dy={-22} k={r2} brillo={nom} />
      <Nombre p={R1b} s="r'" color={AZO} dx={40} dy={-6} k={r1} brillo={nom} />
      {/* paso 2 */}
      <Anillo p={V1} k={v1 * (1 - crece(t, 20.4, 20.8))} />
      <Pto p={V1} k={v1} />
      <Nombre p={V1} s="v'" color={AZ} dx={-34} dy={46} k={v1} />
      <Seg a={V1} b={V2p} p={sube} color={V3.gris} w={4} dash="10 9" />
      <Pto p={V2p} k={v2} />
      <Nombre p={V2p} s="v''" color={AZ} dx={-50} dy={-14} k={v2} />
      <Seg a={NB} b={B2F} p={b2} color={AZ} w={8} />
      <Nombre p={B2F} s="β''" color={AZ} dx={54} dy={14} k={crece(t, 19.2, 19.6)} brillo={nom} />
      {/* paso 3 */}
      <Anillo p={NB} k={nb * (1 - crece(t, 24.6, 25.0))} />
      <Seg a={NB} b={B1F} p={b1} color={AZ} w={8} />
      <Nombre p={B1F} s="β'" color={AZ} dx={46} dy={0} k={crece(t, 23.6, 24.0)} brillo={nom} />
      {fin > 0 && (
        <g opacity={fin * (1 - crece(t, 25.4, 25.8))}>
          <line x1={E(NB)[0]} y1={0} x2={E(B2F)[0]} y2={E(B2F)[1]} stroke={V3.azulMedio} strokeWidth={24} strokeLinecap="round" opacity={0.35} />
          <line x1={E(NB)[0]} y1={0} x2={E(B1F)[0]} y2={E(B1F)[1]} stroke={V3.azulMedio} strokeWidth={24} strokeLinecap="round" opacity={0.35} />
        </g>
      )}
    </g>
  );
};

/** Barra de herramientas flotante (izquierda), como en la web: se ilumina la herramienta que se usa. */
const Herramientas: React.FC = () => {
  const t = useT();
  const activa = (t > 9.8 && t < 13) || (t > 17.8 && t < 19.6) || (t > 22.4 && t < 24) ? 2 : t > 16 && t < 17.2 ? 1 : 0;
  const iconos = [
    <line key="a" x1={-20} y1={20} x2={20} y2={-20} stroke={T} strokeWidth={5} strokeLinecap="round" />,
    <path key="b" d="M0,-22 V20 M-20,20 H20" stroke={T} strokeWidth={5} fill="none" />,
    <path key="c" d="M-22,10 L2,-16 M-6,22 L18,-4" stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />,
    <path key="d" d="M-18,18 L-4,-20 L10,18 M-12,4 H4" stroke={T} strokeWidth={5} fill="none" />,
    <path key="e" d="M-20,10 A22,22 0 0 1 20,10" stroke={T} strokeWidth={5} fill="none" />,
    <path key="f" d="M-20,-18 H20 M0,-18 V20" stroke={T} strokeWidth={5} fill="none" />,
  ];
  return (
    <g transform="translate(-470,200)">
      <rect x={-50} y={-50} width={100} height={450} rx={26} fill="white" stroke={V3.linea} strokeWidth={3} />
      {iconos.map((ic, i) => (
        <g key={i} transform={`translate(0,${i * 70}) scale(0.85)`}>
          {i === activa && <rect x={-40} y={-38} width={80} height={76} rx={18} fill={V3.azulClaro} stroke={AZ} strokeWidth={3} />}
          {ic}
        </g>
      ))}
    </g>
  );
};

/** Barra del lápiz (abajo), como en la web. */
const BarraLapiz: React.FC = () => (
  <g transform="translate(0,640)">
    <rect x={-470} y={-46} width={940} height={92} rx={22} fill="white" stroke={V3.linea} strokeWidth={3} />
    <text x={-430} y={11} fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={V3.gris}>LÁPIZ</text>
    {["0,25", "0,35", "0,50", "2H", "H", "HB"].map((s, i) => (
      <g key={s} transform={`translate(${-300 + i * 115 + (i > 2 ? 40 : 0)},0)`}>
        {(i === 0 || i === 3) && <rect x={-48} y={-30} width={96} height={60} rx={12} fill={V3.azulClaro} />}
        <text y={11} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={i === 0 || i === 3 ? AZ : T}>{s}</text>
      </g>
    ))}
  </g>
);

/** Truco: hoja 2 con un plano paralelo a la LT (debajo de la hoja principal; la cámara baja). */
const HojaTruco: React.FC = () => {
  const t = useT();
  const pl = crece(t, 26.4, 27.0);
  const r = crece(t, 27.4, 28.2);
  const busca = crece(t, 28.4, 29.4);
  const y0 = 1900;
  const L = (y: number, p: number, color: string, w = 6) => <line x1={-460} y1={y0 + y} x2={-460 + 920 * p} y2={y0 + y} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g>
      <rect x={-540} y={y0 - 560} width={1080} height={1080} rx={8} fill="white" stroke={V3.linea} strokeWidth={3} />
      <text x={-500} y={y0 - 500} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>Hoja 2 · truco</text>
      {L(0, 1, T)}
      {pl > 0 && L(-280, pl, GRIS)}
      {pl > 0 && L(300, pl, GRIS)}
      {pl > 0 && <text x={-470} y={y0 - 300} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={V3.gris} opacity={pl}>α''</text>}
      {pl > 0 && <text x={-470} y={y0 + 360} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={V3.gris} opacity={pl}>α'</text>}
      {r > 0 && L(150, r, AZO)}
      {r > 0 && <text x={440} y={y0 + 130} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={AZO} opacity={r}>r'</text>}
      {busca > 0 && (
        <g>
          <line x1={-300 + busca * 600} y1={y0 + 130} x2={-300 + busca * 600} y2={y0 + 20} stroke={V3.rojo} strokeWidth={5} strokeDasharray="10 9" />
          <circle cx={-300 + busca * 600} cy={y0 + 150} r={12} fill={V3.rojo} />
        </g>
      )}
    </g>
  );
};

/** Título del segundo 0: tarjeta blanca grande sobre la web. */
const Titulo: React.FC = () => {
  const t = useT();
  const sal = interpolate(t, [3.8, 4.2], [1, 0], clamp);
  const p = usePop(0, 14);
  if (sal <= 0) return null;
  return (
    <g opacity={sal} transform={`translate(0,-120) scale(${0.9 + 0.1 * p})`}>
      <rect x={-760} y={-300} width={1520} height={560} rx={44} fill="rgba(20,33,61,0.12)" transform="translate(0,16)" />
      <rect x={-760} y={-300} width={1520} height={560} rx={44} fill="white" stroke={V3.linea} strokeWidth={4} />
      <text x={0} y={-120} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={64} fill={AZ}>DIÉDRICO</text>
      <text x={0} y={30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={150} letterSpacing={-3} fill={T}>Plano paralelo</text>
      <text x={0} y={140} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={64} fill={V3.gris}>por un punto, en 3 pasos</text>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario (blanco y azul). */
const Final: React.FC = () => {
  const t = useT();
  const d = 35.6;
  const y0 = 3600;
  return (
    <g>
      <rect x={-900} y={y0 - 900} width={1800} height={2200} fill={V3.fondo} />
      <TarjetaV3 x={0} y={y0 - 470} w={880} h={200} desde={d} radio={100} fondo={AZ} borde={AZ}>
        <path d="M-330,-50 h56 v100 l-28,-24 l-28,24 Z" fill="white" />
        <text x={40} y={34} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={100} fill="white">Guárdalo</text>
      </TarjetaV3>
      <TarjetaV3 x={0} y={y0 + 40} w={940} h={480} desde={d + 1.0}>
        <circle cx={-370} cy={-150} r={44} fill={V3.azulClaro} />
        <text x={-370} y={-134} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={44} fill={AZ}>?</text>
        <text x={-300} y={-162} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>Comenta</text>
        <text x={-300} y={-112} fontFamily={FUENTE_V3} fontWeight={800} fontSize={52} fill={T}>¿Qué paso te cuesta más?</text>
        {[1, 2, 3].map((n, i) => {
          const k = usePopSafe(t, d + 1.8 + i * 0.25);
          return (
            <g key={n} transform={`translate(${-220 + i * 220},60) scale(${k})`}>
              <circle r={74} fill={i === 1 ? AZ : V3.azulClaro} />
              <text y={30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={86} fill={i === 1 ? "white" : AZ}>{n}</text>
            </g>
          );
        })}
        <text x={0} y={200} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={38} fill={V3.gris}>…y qué tema quieres para el próximo vídeo</text>
      </TarjetaV3>
      <PildoraV3 x={0} y={y0 + 470} texto="danidemiguel.com" desde={d + 2.4} tam={52} />
    </g>
  );
};
const usePopSafe = (t: number, d: number) => (t < d ? 0 : Math.min(1, interpolate(t, [d, d + 0.25], [0, 1.08], clamp)));

const Mundo: React.FC = () => {
  const t = useT();
  const c = cursor(t);
  const verCursor = t > 5.6 && t < 25.0;
  return (
    <g>
      {/* lienzo de la web: gris clarísimo con puntos */}
      <rect x={-1800} y={-1600} width={3600} height={6600} fill={V3.fondo} />
      {Array.from({ length: 40 }, (_, i) => Array.from({ length: 22 }, (_, j) => <circle key={`${i}-${j}`} cx={-1100 + j * 100} cy={-1300 + i * 100} r={4} fill={V3.linea} />))}
      <BarraLamina x={0} y={-830} ancho={1600} />
      {/* hoja */}
      <rect x={-540} y={-600} width={1080} height={1180} rx={8} fill="rgba(20,33,61,0.06)" transform="translate(0,12)" />
      <rect x={-540} y={-600} width={1080} height={1180} rx={8} fill="white" stroke={V3.linea} strokeWidth={3} />
      <Construccion />
      <Herramientas />
      <BarraLapiz />
      <HojaTruco />
      {verCursor && <CursorV3 x={c.p[0] * K} y={c.p[1] * K} clic={c.clic} />}
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = 790;
  const yE = 930;
  return (
    <g>
      {/* gancho */}
      <PildoraV3 x={0} y={330} texto="danidemiguel.com" desde={0.8} hasta={4.0} tam={60} />
      {/* error */}
      <EtiquetaV3 x={0} y={yE} texto="Trazas por P'' y P'" sub="el error más típico" desde={5.8} hasta={7.6} tono="rojo" tam={50} />
      <EtiquetaV3 x={0} y={yE} texto="P no está en las trazas" sub="su cota y su alejamiento no son cero" desde={7.6} hasta={9.0} tono="rojo" tam={50} />
      <PildoraV3 x={330} y={-470} texto="↶ Deshacer" desde={8.2} hasta={9.0} tam={36} fondo={V3.tinta} />
      {/* paso 1 */}
      <PasoV3 n={1} x={-480} y={yP} desde={9.2} hasta={14.2} texto="Horizontal r por P" />
      <EtiquetaV3 x={0} y={yE} texto="r'' paralela a la LT" desde={10.0} hasta={11.4} tam={48} />
      <EtiquetaV3 x={0} y={yE} texto="r' paralela a α'" sub="por P'" desde={11.4} hasta={14.2} tam={48} />
      {/* paso 2 */}
      <PasoV3 n={2} x={-560} y={yP - 60} desde={14.6} hasta={20.6} texto="Sube a v''" />
      <EtiquetaV3 x={-120} y={yE - 90} texto="r' corta la LT: v'" desde={15.4} hasta={17.6} tam={48} />
      <EtiquetaV3 x={-120} y={yE - 90} texto="Por v'': β'' paralela a α''" sub="traza vertical" desde={17.8} hasta={20.6} tam={46} />
      {/* paso 3 */}
      <PasoV3 n={3} x={-480} y={yP} desde={21.0} hasta={25.4} texto="Baja a la LT: β'" />
      <EtiquetaV3 x={0} y={yE} texto="β' paralela a α'" sub="desde el corte de β'' con la LT" desde={22.2} hasta={24.2} tam={48} />
      <EtiquetaV3 x={0} y={yE} texto="Listo: β paralelo a α" sub="trazas del mismo nombre, paralelas" desde={24.2} hasta={25.4} tono="verde" tam={48} />
      {/* truco */}
      <PildoraV3 x={-330} y={1900 - 420} texto="Truco" desde={26.0} hasta={30.8} tam={48} />
      <EtiquetaV3 x={0} y={1900 + 640} texto="r' no corta la LT" sub="trazas paralelas a la LT: no hay v'" desde={28.4} hasta={29.8} tono="naranja" tam={50} />
      <EtiquetaV3 x={0} y={1900 + 640} texto="Usa el perfil" sub="la tercera vista" desde={29.8} hasta={30.8} tam={56} />
      {/* web */}
      <PildoraV3 x={0} y={-1200} texto="Modo diédrico · gratis" desde={31.4} hasta={35.0} tam={56} />
      <EtiquetaV3 x={0} y={1000} texto="Línea de tierra y nombres" sub="automáticos, para practicar" desde={31.8} hasta={35.0} tam={58} />
      <PildoraV3 x={0} y={1230} texto="danidemiguel.com" desde={32.2} hasta={35.0} tam={64} />
    </g>
  );
};

export const plano_paralelo_web: DefVideo = {
  id: "plano_paralelo_web",
  estilo: "v3",
  D: [0, 4.2, 9.0, 14.4, 20.8, 25.6, 31.0, 35.2, 40.2],
  destacar: ["paralelo", "diédrico", "Error", "trazas", "uno", "horizontal", "dos", "vertical", "tres", "Truco", "perfil", "danidemiguel", "Guárdalo"],
  fondo: () => V3.fondo,
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.8, "pop", 0.5],
    [4.0, "whoosh", 0.5], [4.8, "tic", 0.5], [5.4, "pop", 0.4], [6.0, "tic", 0.5], [6.8, "tic", 0.5], [7.6, "pop", 0.5], [8.4, "whoosh", 0.4],
    [9.2, "pop", 0.6], [10.0, "tic", 0.5], [11.4, "tic", 0.5], [12.4, "ding", 0.5],
    [14.6, "pop", 0.6], [15.4, "pop", 0.5], [16.2, "tic", 0.5], [17.0, "ding", 0.5], [18.0, "tic", 0.5], [19.4, "ding", 0.5],
    [21.0, "pop", 0.6], [22.0, "pop", 0.5], [22.6, "tic", 0.5], [24.2, "ding", 0.6],
    [25.6, "whoosh", 0.5], [26.4, "tic", 0.5], [27.4, "tic", 0.5], [28.4, "pop", 0.5], [29.8, "ding", 0.5],
    [31.0, "whoosh", 0.5], [31.4, "pop", 0.5], [32.2, "ding", 0.5],
    [35.2, "whoosh", 0.5], [35.6, "pop", 0.6], [36.6, "pop", 0.5], [37.4, "pop", 0.4], [37.65, "pop", 0.4], [37.9, "pop", 0.4],
  ],
};
