import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, PortatilDiedrico, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2 (diédrico): plano paralelo a otro que pasa por un punto. Escenario: autovía de noche (vallas
// publicitarias con las hojas, acera, carriles PARALELOS con líneas lima, coche que pasa a toda leche en el gancho,
// quitamiedos y conos en el primer plano). Broma extra: «paralelas: nunca se cruzan, como tú y tu crush».
// Frases (diseño): 0 gancho («¿cómo cojones…?») · 4.6 error (trazar las trazas por P'' y P': P no está en ellas; y
// además no se cortan en la LT) · 9.2 PASO 1 horizontal r por P: r'' paralela a la LT, r' paralela a α'
// 14.6 PASO 2 r' corta la LT en v'; subir a r'' = v''; por v'', β'' paralela a α'' · 21.2 PASO 3 donde β'' corta la
// LT, β' paralela a α' · 26.2 truco: si las trazas son paralelas a la LT, r' no corta la LT → usa el perfil
// 31.8 modo diédrico (nombres) · 36.4 guárdalo + comenta · 41.2 cierre
// Construcción (LT en y = 0; cota hacia arriba = y negativa, alejamiento hacia abajo = y positiva):
// α corta la LT en (−300, 0); α'' dirección (1, −1); α' dirección (1, 0.8).
// P'' = (150, −70), P' = (150, 210). Horizontal r por P: r'' en y = −70; r' por P' con dirección (1, 0.8)
// → corta la LT en v' = (150 − 210/0.8, 0) = (−112.5, 0); v'' = (−112.5, −70).
// β'' por v'' con dirección (1, −1) → corta la LT en N = (−112.5 − 70, 0) = (−182.5, 0); β' desde N con dirección (1, 0.8).
// Comprobado: P'' está en r'' y P' en r' ⊂ β (r es horizontal de β: r' ∥ β'); β ∥ α (trazas del mismo nombre ∥).
const G = 1400;
const LY = G - 655; // línea de tierra de las hojas
const INI = 0;
const Z1 = 1500;
const Z2 = 2400;
const Z3 = 3300;
const Z4 = 4200;
const Z5 = 5150;
const Z6 = 6150;
const FIN = 7400;
const X0 = -1300;
const ANCHO = 10300;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d"; // plano nuevo β
const AZUL = "#1673c9"; // recta horizontal r
const NAR = "#d9580a"; // α'
const VER = "#1f8a3b"; // α''
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k];
const D1: P2 = [1, 0.8]; // dirección de las trazas horizontales
const D2: P2 = [1, -1]; // dirección de las trazas verticales
const NA: P2 = [-300, 0];
const A1F = add(NA, D1, 340);
const A2F = add(NA, D2, 300);
const PP2: P2 = [150, -70]; // P''
const PP1: P2 = [150, 210]; // P'
const V1: P2 = [150 - 210 / 0.8, 0]; // v'
const V2p: P2 = [V1[0], -70]; // v''
const NB: P2 = [V1[0] - 70, 0]; // corte de β con la LT
const B1F = add(NB, D1, 340);
const B2F = add(NB, D2, 300);
const R2a: P2 = [-170, -70];
const R2b: P2 = [270, -70];
const R1b = add(V1, D1, 332.5);
// error: «trazas» por P'' y por P'
const E2a = add(PP2, D2, -70); // corta la LT en x = 80
const E2b = add(PP2, D2, 180);
const E1b = add(PP1, D1, 70);

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [4.2, INI], [5.0, Z1 - 50], [8.8, Z1 - 50], [9.6, Z2 - 50], [14.2, Z2 - 50], [15.0, Z3 - 50], [20.8, Z3 - 50], [21.6, Z4 - 50], [25.8, Z4 - 50], [26.6, Z5 - 50], [31.4, Z5 - 50], [32.2, Z6 - 20], [36.0, Z6 - 20], [36.9, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.2, 0.58], [5.0, 0.96], [8.8, 0.99], [9.6, 0.96], [14.2, 0.99], [15.0, 0.96], [20.8, 0.99], [21.6, 0.96], [25.8, 0.99], [26.6, 0.96], [31.4, 0.98], [32.2, 0.94], [36.0, 0.97], [36.9, 0.56], [41.2, 0.58]]);
  const golpe = (t > 1.4 && t < 1.8 ? Math.sin((t - 1.4) * 60) * 10 : 0) + (t > 7.6 && t < 8.0 ? Math.sin((t - 7.6) * 60) * 8 : 0) + (t > 29.2 && t < 29.6 ? Math.sin((t - 29.2) * 60) * 10 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash, o = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.65} />;

const Txt: React.FC<{ x: number; y: number; s: string; color: string; tam?: number; k?: number }> = ({ x, y, s, color, tam = 40, k = 1 }) =>
  k <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily="Texto, 'DejaVu Sans', sans-serif" fontWeight={700} fontSize={tam} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;

const Pto: React.FC<{ p: P2; k?: number; txt?: string; dx?: number; dy?: number; color?: string; r?: number }> = ({ p, k = 1, txt, dx = 0, dy = -20, color = ROSA, r = 10 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={r} fill={color} stroke={T} strokeWidth={4} />
      {txt && <Txt x={dx} y={dy} s={txt} color={color} />}
    </g>
  );

/** Valla publicitaria de autovía con la hoja: papel crema con cuadrícula y línea de tierra, dos postes y dos focos. */
const Hoja: React.FC<{ cx: number; titulo: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, giro = -1.2, children }) => {
  const t = useT();
  return (
    <g>
      {[-250, 250].map((dx) => <rect key={dx} x={cx + dx - 18} y={LY + 300} width={36} height={G - 80 - LY - 290} fill="#4a4560" stroke={T} strokeWidth={6} />)}
      <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
        <rect x={-380} y={-365} width={760} height={730} fill={T} transform="translate(16,18)" />
        <rect x={-380} y={-365} width={760} height={730} fill={PAPEL} stroke={T} strokeWidth={6} />
        {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-363} x2={-380 + (i + 1) * 40} y2={363} stroke="#ecdfc0" strokeWidth={2} />)}
        {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-365 + (i + 1) * 40} x2={378} y2={-365 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
        {/* focos de la valla */}
        {[-200, 200].map((dx) => (
          <g key={dx}>
            <path d={`M${dx},-385 L${dx - 110},-300 L${dx + 110},-300 Z`} fill="#fff7b0" opacity={0.18 + 0.04 * Math.sin(t * 5 + dx)} />
            <rect x={dx - 34} y={-410} width={68} height={30} rx={8} fill="#c9ccd3" stroke={T} strokeWidth={5} />
          </g>
        ))}
        <rect x={-420} y={-382} width={150} height={44} fill={V2.rosa} opacity={0.85} transform="rotate(-12 -345 -360)" />
        <rect x={270} y={-382} width={150} height={44} fill={V2.lima} opacity={0.85} transform="rotate(10 345 -360)" />
        <text x={-350} y={340} fontFamily="Comic" fontSize={38} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
        <line x1={-340} y1={0} x2={345} y2={0} stroke={T} strokeWidth={6} />
        <path d="M-340,11 h30 M315,11 h30" stroke={T} strokeWidth={5} />
        {children}
      </g>
    </g>
  );
};

/** Trazas del plano dado α. */
const Alfa: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <g>
    <Seg a={NA} b={A1F} p={p} color={NAR} w={6} />
    <Seg a={NA} b={A2F} p={p} color={VER} w={6} />
    <Txt x={A1F[0] - 34} y={A1F[1] + 6} s="α'" color={NAR} tam={46} k={p} />
    <Txt x={A2F[0] - 40} y={A2F[1] + 8} s="α''" color={VER} tam={46} k={p} />
  </g>
);

/** Proyecciones del punto P. */
const Punto: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g>
    <Seg a={PP2} b={PP1} p={Math.min(1, k)} color={LAPIZ} w={2} dash="6 8" />
    <Pto p={PP2} k={k} txt="P''" dx={44} dy={-14} color={AZUL} />
    <Pto p={PP1} k={k} txt="P'" dx={40} dy={10} color={AZUL} />
  </g>
);

/** Recta horizontal r. */
const RectaR: React.FC<{ p2?: number; p1?: number; nombres?: boolean }> = ({ p2 = 1, p1 = 1, nombres = true }) => (
  <g>
    <Seg a={R2a} b={R2b} p={p2} color={AZUL} w={5} />
    <Seg a={V1} b={R1b} p={p1} color={AZUL} w={5} />
    {nombres && <Txt x={R2b[0] + 6} y={R2b[1] - 18} s="r''" color={AZUL} k={p2} />}
    {nombres && <Txt x={R1b[0] + 36} y={R1b[1] - 10} s="r'" color={AZUL} k={p1} />}
  </g>
);

/** Zona 1: el error — trazas «paralelas» por P'' y por P'. P no está en ellas y ni se cortan en la LT. */
const ZonaError: React.FC = () => {
  const t = useT();
  const pl = crece(t, 5.0, 5.6);
  const pt = pop(t, 5.6, 9);
  const e2 = crece(t, 6.2, 6.9);
  const e1 = crece(t, 6.8, 7.4);
  const mal = pop(t, 7.6, 8);
  const gap = pop(t, 8.2, 9);
  return (
    <Hoja cx={Z1} titulo="ASÍ NO" giro={1.6}>
      <Alfa p={pl} />
      <Seg a={E2a} b={E2b} p={e2} color={V2.rojo} w={6} />
      <Seg a={PP1} b={E1b} p={e1} color={V2.rojo} w={6} />
      <Seg a={PP1} b={V1} p={e1} color={V2.rojo} w={6} />
      <Punto k={pt} />
      {mal > 0 && <circle cx={PP2[0]} cy={PP2[1]} r={46 * mal} fill="none" stroke={V2.rojo} strokeWidth={8} strokeDasharray="12 8" />}
      {gap > 0 && (
        <g opacity={Math.min(1, gap)}>
          <path d={`M${V1[0]},26 L${V1[0]},60 L${E2a[0]},60 L${E2a[0]},26`} fill="none" stroke={V2.rojo} strokeWidth={6} />
          <text x={(V1[0] + E2a[0]) / 2} y={104} textAnchor="middle" fontFamily="Comic" fontSize={46} fill={V2.rojo} stroke={PAPEL} strokeWidth={8} paintOrder="stroke">¡NI SE CORTAN!</text>
        </g>
      )}
    </Hoja>
  );
};

/** Zona 2: paso 1 — horizontal r por P: r'' paralela a la LT y r' paralela a α'. */
const Zona1: React.FC = () => {
  const t = useT();
  const r2 = crece(t, 10.2, 11.0);
  const r1 = crece(t, 11.6, 12.6);
  return (
    <Hoja cx={Z2} titulo="PASO 1">
      <Alfa />
      <Fluor a={NA} b={A1F} p={crece(t, 11.2, 11.6)} color={V2.naranja} />
      <Fluor a={V1} b={R1b} p={crece(t, 12.8, 13.4)} color={V2.cian} />
      <RectaR p2={r2} p1={r1} />
      <Punto />
      {/* marcas de «paralela» */}
      {r1 >= 1 && (
        <g>
          {[add(NA, D1, 170), add(V1, D1, 170)].map((q, i) => (
            <path key={i} d={`M${q[0] - 14},${q[1] + 18} l22,-30 M${q[0] + 2},${q[1] + 28} l22,-30`} stroke={i ? AZUL : NAR} strokeWidth={5} opacity={pop(t, 12.8 + i * 0.2)} />
          ))}
        </g>
      )}
    </Hoja>
  );
};

/** Zona 3: paso 2 — v' en la LT, sube a r'' (v'') y por ahí β'' paralela a α''. */
const Zona2: React.FC = () => {
  const t = useT();
  const v1 = pop(t, 15.6, 8);
  const sube = crece(t, 16.4, 17.2);
  const v2 = pop(t, 17.3, 8);
  const b2 = crece(t, 18.4, 19.8);
  return (
    <Hoja cx={Z3} titulo="PASO 2" giro={1}>
      <Alfa />
      <RectaR />
      <Punto />
      <Seg a={V1} b={V2p} p={sube} color={LAPIZ} w={4} dash="10 8" />
      <Pto p={V1} k={v1} txt="v'" dx={-40} dy={42} color={ROSA} />
      {v1 > 0 && <circle cx={V1[0]} cy={V1[1]} r={30 * Math.min(1.2, v1)} fill="none" stroke={V2.lima} strokeWidth={8} />}
      <Fluor a={V2p} b={B2F} p={crece(t, 18.4, 19.8)} color={V2.lima} />
      <Seg a={V2p} b={B2F} p={b2} color={ROSA} w={7} />
      <Seg a={V2p} b={NB} p={b2} color={ROSA} w={7} />
      <Pto p={V2p} k={v2} txt="v''" dx={-50} dy={-16} color={ROSA} />
      <Txt x={B2F[0] + 52} y={B2F[1] + 16} s="β''" color={ROSA} tam={46} k={crece(t, 19.6, 20.0)} />
    </Hoja>
  );
};

/** Zona 4: paso 3 — desde N (β'' ∩ LT), β' paralela a α'. */
const Zona3: React.FC = () => {
  const t = useT();
  const n = pop(t, 22.2, 8);
  const b1 = crece(t, 23.0, 24.2);
  const fl = crece(t, 24.6, 25.4);
  return (
    <Hoja cx={Z4} titulo="PASO 3">
      <Alfa />
      <RectaR />
      <Punto />
      <Seg a={NB} b={B2F} color={ROSA} w={7} />
      <Txt x={B2F[0] + 52} y={B2F[1] + 16} s="β''" color={ROSA} tam={46} />
      <Pto p={V2p} txt="v''" dx={-50} dy={-16} color={ROSA} />
      <Pto p={V1} txt="v'" dx={-40} dy={42} color={ROSA} />
      <Fluor a={NB} b={B1F} p={fl} color={V2.lima} />
      <Fluor a={NB} b={B2F} p={fl} color={V2.lima} />
      <Seg a={NB} b={B1F} p={b1} color={ROSA} w={7} />
      <Txt x={B1F[0] + 46} y={B1F[1] - 4} s="β'" color={ROSA} tam={46} k={crece(t, 24.0, 24.4)} />
      {n > 0 && <circle cx={NB[0]} cy={NB[1]} r={30 * Math.min(1.2, n)} fill="none" stroke={V2.cian} strokeWidth={8} />}
      <Pto p={NB} k={n} color={ROSA} />
    </Hoja>
  );
};

/** Zona 5: truco — plano paralelo a la LT: la horizontal r' también es paralela a la LT y nunca la corta. */
const ZonaTruco: React.FC = () => {
  const t = useT();
  const pl = crece(t, 26.8, 27.5);
  const r = crece(t, 27.8, 28.8);
  const busca = crece(t, 28.8, 29.6);
  return (
    <Hoja cx={Z5} titulo="TRUCO" giro={-1.8}>
      <Seg a={[-330, -200]} b={[330, -200]} p={pl} color={VER} w={6} />
      <Seg a={[-330, 230]} b={[330, 230]} p={pl} color={NAR} w={6} />
      <Txt x={-290} y={-220} s="α''" color={VER} tam={46} k={pl} />
      <Txt x={-290} y={270} s="α'" color={NAR} tam={46} k={pl} />
      <Seg a={[-330, 110]} b={[330, 110]} p={r} color={AZUL} w={5} />
      <Txt x={300} y={92} s="r'" color={AZUL} k={r} />
      {busca > 0 && (
        <g>
          <path d={`M${-200 + busca * 400},${110} q0,-60 0,-104`} fill="none" stroke={V2.rojo} strokeWidth={5} strokeDasharray="10 8" />
          <text x={-200 + busca * 400} y={60} textAnchor="middle" fontFamily="Comic" fontSize={64} fill={V2.rojo} stroke={PAPEL} strokeWidth={9} paintOrder="stroke">?</text>
        </g>
      )}
    </Hoja>
  );
};

/** Pantalla del modo diédrico con la construcción a escala 0,45. */
const EnPortatil: React.FC = () => {
  const t = useT();
  const pl = crece(t, 32.4, 33.0);
  const b = crece(t, 33.2, 33.9);
  const nom = crece(t, 33.4, 33.7);
  const s = (p: P2): P2 => [p[0] * 0.45 - 10, p[1] * 0.45];
  const rot = (p: P2, txt: string, color: string, dx: number, dy: number) => (
    <text x={s(p)[0] + dx} y={s(p)[1] + dy} textAnchor="middle" fontFamily="Texto, 'DejaVu Sans', sans-serif" fontSize={30} fill={color} stroke="white" strokeWidth={7} paintOrder="stroke" opacity={nom}>{txt}</text>
  );
  return (
    <g>
      <Seg a={s(NA)} b={s(A1F)} p={pl} color={NAR} w={5} />
      <Seg a={s(NA)} b={s(A2F)} p={pl} color={VER} w={5} />
      <Seg a={s(NB)} b={s(B1F)} p={b} color={ROSA} w={5} />
      <Seg a={s(NB)} b={s(B2F)} p={b} color={ROSA} w={5} />
      <Seg a={s(R2a)} b={s(R2b)} p={b} color={AZUL} w={4} />
      <Seg a={s(V1)} b={s(R1b)} p={b} color={AZUL} w={4} />
      {rot(A1F, "α'", NAR, -18, -4)}{rot(A2F, "α''", VER, -20, 6)}
      {rot(B1F, "β'", ROSA, 22, 0)}{rot(B2F, "β''", ROSA, 26, 10)}
      {rot(R2b, "r''", AZUL, 18, -10)}{rot(R1b, "r'", AZUL, 20, -2)}
    </g>
  );
};

/** Coche que pasa a toda leche por la autovía (gancho). */
const Coche: React.FC<{ x: number; y: number; color: string; mira?: 1 | -1 }> = ({ x, y, color, mira = 1 }) => {
  const t = useT();
  const bote = Math.sin(t * 30) * 3;
  return (
    <g transform={`translate(${x},${y + bote}) scale(${mira},1)`}>
      <path d="M230,-60 L760,-150 L760,30 L230,10 Z" fill="#fff7b0" opacity={0.25} />
      <rect x={-230} y={-80} width={460} height={110} rx={30} fill={color} stroke={T} strokeWidth={8} />
      <path d="M-130,-80 L-80,-160 L90,-160 L150,-80 Z" fill={color} stroke={T} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-100,-86 L-66,-144 L0,-144 L0,-86 Z M18,-86 L18,-144 L78,-144 L120,-86 Z" fill={V2.cian} stroke={T} strokeWidth={5} />
      <rect x={200} y={-50} width={36} height={28} rx={6} fill="#fff7b0" stroke={T} strokeWidth={5} />
      <rect x={-236} y={-50} width={26} height={26} rx={5} fill={V2.rojo} stroke={T} strokeWidth={5} />
      {[-130, 130].map((dx) => (
        <g key={dx} transform={`translate(${dx},30) rotate(${t * 900})`}>
          <circle r={50} fill={T} /><circle r={22} fill="#c9ccd3" /><line x1={-22} y1={0} x2={22} y2={0} stroke={T} strokeWidth={5} />
        </g>
      ))}
      {[0, 1, 2].map((i) => <line key={i} x1={-260 - i * 40} y1={-60 + i * 36} x2={-400 - i * 60} y2={-60 + i * 36} stroke="white" strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
    </g>
  );
};

/** Señal de tráfico redonda («PROHIBIDO CORTARSE»: dos paralelas). */
const Senal: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  const tiembla = t > 1.4 && t < 2.4 ? Math.sin(t * 50) * 6 : 0;
  return (
    <g transform={`translate(${x},${G - 80}) rotate(${tiembla})`}>
      <rect x={-14} y={-560} width={28} height={560} fill="#c9ccd3" stroke={T} strokeWidth={6} />
      <circle cy={-700} r={170} fill={T} transform="translate(12,12)" />
      <circle cy={-700} r={170} fill="white" stroke={V2.rojo} strokeWidth={34} />
      <circle cy={-700} r={170} fill="none" stroke={T} strokeWidth={6} />
      <path d="M-90,-760 L90,-680 M-90,-700 L90,-620" stroke={T} strokeWidth={16} strokeLinecap="round" />
      <rect x={-230} y={-480} width={460} height={90} fill={V2.lima} stroke={T} strokeWidth={6} />
      <text y={-420} textAnchor="middle" fontFamily="Bloque" fontSize={34} fill={T}>NUNCA SE CORTAN</text>
    </g>
  );
};

/** Fondo: cielo nocturno con estrellas, ciudad con ventanas neón, farolas de autovía. */
const Fondo: React.FC = () => {
  const t = useT();
  const estrellas = Array.from({ length: 80 }, (_, i) => [X0 + ((i * 7919) % ANCHO), -900 + ((i * 3571) % 1400), 3 + (i % 3) * 2]);
  const edificios = Array.from({ length: 34 }, (_, i) => ({ x: X0 + i * 310, w: 220 + ((i * 53) % 90), h: 420 + ((i * 137) % 520) }));
  return (
    <g>
      <rect x={X0} y={-1200} width={ANCHO} height={G + 1200} fill={V2.noche} />
      {estrellas.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
      <g transform={`translate(${INI + 650},${G - 1420})`}>
        <circle r={120} fill={PAPEL} stroke={T} strokeWidth={6} />
        <circle cx={-30} cy={-20} r={22} fill="#ecdfc0" /><circle cx={40} cy={30} r={14} fill="#ecdfc0" />
      </g>
      {edificios.map((e, i) => (
        <g key={i}>
          <rect x={e.x} y={G - 80 - e.h} width={e.w} height={e.h} fill={i % 2 ? "#2b2450" : "#251f47"} stroke={[V2.violeta, V2.cian, V2.rosa][i % 3]} strokeWidth={5} />
          {Array.from({ length: Math.floor(e.h / 90) * 2 }, (_, j) => {
            const on = (i * 7 + j * 3) % 5 !== 0;
            return on ? <rect key={j} x={e.x + 40 + (j % 2) * (e.w - 120)} y={G - 80 - e.h + 40 + Math.floor(j / 2) * 90} width={40} height={44} fill={[V2.lima, "#fff7b0", V2.cian][(i + j) % 3]} opacity={0.55} /> : null;
          })}
        </g>
      ))}
      {/* farolas de la autovía */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = X0 + 450 + i * 900;
        return (
          <g key={i}>
            <path d={`M${x + 120},${G - 1010} L${x - 40},${G - 80} L${x + 280},${G - 80} Z`} fill="#fff7b0" opacity={0.07} />
            <rect x={x - 10} y={G - 1020} width={20} height={940} fill="#3a3360" stroke={T} strokeWidth={5} />
            <path d={`M${x},${G - 1010} q60,-40 120,0`} fill="none" stroke="#3a3360" strokeWidth={14} />
            <rect x={x + 90} y={G - 1018} width={70} height={22} rx={8} fill="#fff7b0" stroke={T} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(-0.4, 9);
  const sal = interpolate(t, [4.0, 4.4], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1150}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-740} y={-170} width={1480} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-740} y={-170} width={1480} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={22} textAnchor="middle" fontFamily="Comic" fontSize={176} letterSpacing={5} fill={T}>PLANO PARALELO</text>
      <g transform="translate(40,150) rotate(3)">
        <rect x={-600} y={-70} width={1200} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-600} y={-70} width={1200} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Bloque" fontSize={56} fill={T}>POR UN PUNTO · DIÉDRICO · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Final v2: pegatina «GUÁRDALO» + tarjeta de comentario estilo red social. */
const Final: React.FC = () => {
  const t = useT();
  const d = 36.8;
  const p = usePop(d, 8);
  const c = usePop(d + 1.3, 9);
  if (t < d) return null;
  const lat = 1 + 0.05 * Math.sin((t - d) * 6);
  return (
    <g>
      <g transform={`translate(${FIN},${G - 1120}) scale(${p * lat}) rotate(-5)`}>
        <rect x={-450} y={-110} width={900} height={220} fill={T} transform="translate(18,20)" />
        <rect x={-450} y={-110} width={900} height={220} fill={V2.lima} stroke={T} strokeWidth={10} />
        <path d="M-380,-70 L-300,-70 L-300,74 L-340,40 L-380,74 Z" fill={V2.rosa} stroke={T} strokeWidth={6} />
        <text x={60} y={58} textAnchor="middle" fontFamily="Comic" fontSize={170} letterSpacing={4} fill={T}>GUÁRDALO</text>
      </g>
      {c > 0 && (
        <g transform={`translate(${FIN},${G - 650}) scale(${c}) rotate(2)`}>
          <rect x={-580} y={-200} width={1160} height={400} rx={36} fill={T} transform="translate(18,20)" />
          <rect x={-580} y={-200} width={1160} height={400} rx={36} fill="white" stroke={T} strokeWidth={10} />
          <circle cx={-480} cy={-110} r={52} fill={V2.rosa} stroke={T} strokeWidth={6} />
          <text x={-480} y={-90} textAnchor="middle" fontFamily="Comic" fontSize={64} fill="white" stroke={T} strokeWidth={6} paintOrder="stroke">?</text>
          <text x={-400} y={-122} fontFamily="Bloque" fontSize={36} fill={LAPIZ}>@tú · ahora</text>
          <text x={-400} y={-38} fontFamily="Comic" fontSize={74} letterSpacing={2} fill={T}>¿QUÉ PASO TE CUESTA MÁS?</text>
          {["1", "2", "3"].map((n, i) => {
            const q = pop(t, d + 2.0 + i * 0.3);
            return (
              <g key={n} transform={`translate(${-200 + i * 200},80) scale(${q}) rotate(${(i - 1) * 6})`}>
                <rect x={-70} y={-70} width={140} height={140} fill={T} transform="translate(10,10)" />
                <rect x={-70} y={-70} width={140} height={140} fill={[V2.lima, V2.cian, V2.naranja][i]} stroke={T} strokeWidth={7} />
                <text y={44} textAnchor="middle" fontFamily="Comic" fontSize={130} fill={T}>{n}</text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Insignia de paso v2: número gigante en un cuadrado torcido + texto en pegatina. */
const Paso: React.FC<{ n: number; x: number; y: number; desde: number; texto: string; color: string }> = ({ n, x, y, desde, texto, color }) => {
  const t = useT();
  const p = usePop(desde, 8);
  if (t < desde) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(${(1 - p) * 25 - 3})`}>
      <rect x={60} y={-56} width={460} height={112} fill={T} transform="translate(12,12)" />
      <rect x={60} y={-56} width={460} height={112} fill="white" stroke={T} strokeWidth={7} />
      <text x={300} y={22} textAnchor="middle" fontFamily="Bloque" fontSize={50} fill={T}>{texto}</text>
      <rect x={-80} y={-90} width={180} height={180} fill={T} transform="translate(14,14) rotate(-6)" />
      <rect x={-80} y={-90} width={180} height={180} fill={color} stroke={T} strokeWidth={8} transform="rotate(-6)" />
      <text x={10} y={58} textAnchor="middle" fontFamily="Comic" fontSize={190} fill={T} transform="rotate(-6)">{n}</text>
    </g>
  );
};

/** Cono de obra (primer plano). */
const Cono: React.FC<{ x: number; r?: number }> = ({ x, r = 0 }) => (
  <g transform={`translate(${x},${G + 560}) rotate(${r})`}>
    <rect x={-110} y={-20} width={220} height={40} rx={8} fill={V2.naranja} stroke={T} strokeWidth={6} />
    <path d="M-70,-20 L-20,-230 L20,-230 L70,-20 Z" fill={V2.naranja} stroke={T} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-52,-90 L52,-90 L42,-140 L-42,-140 Z" fill="white" stroke={T} strokeWidth={4} />
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xN = tramos(t, [[0, INI - 330], [4.2, INI - 330], [5.2, Z1 - 470], [8.8, Z1 - 470], [9.8, Z2 - 470], [14.2, Z2 - 470], [15.2, Z3 - 470], [20.8, Z3 - 470], [21.8, Z4 - 470], [25.8, Z4 - 470], [26.8, Z5 - 470], [31.4, Z5 - 470], [32.4, Z6 - 520], [36.0, Z6 - 520], [37.2, FIN + 640]]);
  const anda = (t > 4.2 && t < 5.2) || (t > 8.8 && t < 9.8) || (t > 14.2 && t < 15.2) || (t > 20.8 && t < 21.8) || (t > 25.8 && t < 26.8) || (t > 31.4 && t < 32.4) || (t > 36.0 && t < 37.2);
  const enfadado = (t > 0.3 && t < 4.2) || (t > 7.6 && t < 9.0) || (t > 29.2 && t < 30.6);
  const sorpresa = t > 28.0 && t < 29.2;
  const brazo = t > 37.2 || (t > 1.4 && t < 2.4) || (t > 24.8 && t < 25.8) ? "arriba"
    : (t > 5.4 && t < 7.4) || (t > 10.0 && t < 14.0) || (t > 15.4 && t < 20.4) || (t > 22.0 && t < 24.6) || (t > 27.0 && t < 28.0) || (t > 30.6 && t < 31.4) || (t > 32.6 && t < 35.8) ? "señalar" : "abajo";
  const habla = (t > 0.3 && t < 4.2) || (t > 37.8 && t < 41.0);
  const xc = interpolate(t, [0.9, 2.6], [INI - 1500, INI + 1700], clamp);
  return (
    <g>
      <Fondo />
      {/* acera */}
      <rect x={X0} y={G - 80} width={ANCHO} height={160} fill="#3a3360" />
      <rect x={X0} y={G - 80} width={ANCHO} height={8} fill={T} />
      {Array.from({ length: Math.ceil(ANCHO / 200) }, (_, i) => <line key={i} x1={X0 + i * 200} y1={G - 72} x2={X0 + i * 200} y2={G + 80} stroke="#2b2450" strokeWidth={5} />)}
      <rect x={X0} y={G + 70} width={ANCHO} height={22} fill="#c9ccd3" stroke={T} strokeWidth={5} />
      {/* asfalto con carriles PARALELOS */}
      <rect x={X0} y={G + 92} width={ANCHO} height={1300} fill="#18152c" />
      {Array.from({ length: Math.ceil(ANCHO / 260) }, (_, i) => (
        <g key={i}>
          <rect x={X0 + i * 260} y={G + 196} width={150} height={16} fill={V2.lima} opacity={0.9} />
          <rect x={X0 + i * 260 + 120} y={G + 290} width={150} height={16} fill={V2.lima} opacity={0.5} />
        </g>
      ))}
      <Senal x={INI + 620} />
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <ZonaTruco />
      <PortatilDiedrico x={Z6 + 30} y={G - 305} escala={0.98} desde={31.8} foco="nombres"><EnPortatil /></PortatilDiedrico>
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={t > 36.0 && t < 37.2 ? -1 : 1} andando={anda} brazo={brazo}
        boca={enfadado || sorpresa ? "o" : habla ? "hablando" : "sonrisa"} cejas={sorpresa ? "sorpresa" : enfadado ? "enfado" : undefined} escala={1.1} />
      {t > 0.9 && t < 2.8 && <Coche x={xc} y={G + 230} color={V2.rosa} />}
      {/* quitamiedos + primer plano con conos */}
      <g>
        {Array.from({ length: Math.ceil(ANCHO / 300) }, (_, i) => <rect key={i} x={X0 + i * 300} y={G + 330} width={22} height={160} fill="#8f93a3" stroke={T} strokeWidth={5} />)}
        <path d={`M${X0},${G + 350} h${ANCHO} v70 h-${ANCHO} Z`} fill="#c9ccd3" stroke={T} strokeWidth={7} />
        <path d={`M${X0},${G + 385} h${ANCHO}`} stroke="#8f93a3" strokeWidth={8} />
        {Array.from({ length: Math.ceil(ANCHO / 600) }, (_, i) => <rect key={i} x={X0 + 140 + i * 600} y={G + 365} width={40} height={40} fill={V2.naranja} stroke={T} strokeWidth={4} />)}
      </g>
      <rect x={X0} y={G + 480} width={ANCHO} height={1000} fill="#2b2450" stroke={T} strokeWidth={8} />
      {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${X0 + i * 210},${G + 540 + (i % 3) * 60} l60,-10`} stroke="#3a3360" strokeWidth={8} strokeLinecap="round" />)}
      <Cono x={-150} r={-4} />
      <Cono x={1000} r={6} />
      <Cono x={2950} />
      <Cono x={3800} r={-6} />
      <Cono x={5700} r={4} />
      <Cono x={6700} r={-3} />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yS = G + 230;
  const yP = G + 430;
  return (
    <g>
      {/* gancho */}
      <BocadilloComic x={INI - 120} y={G - 560} texto="¿¡PARALELO A QUÉ!?" desde={0.4} hasta={4.2} cola={[INI - 330, G - 240]} grito tam={66} />
      <Onomatopeya x={INI + 380} y={G - 380} texto="¡FIUUM!" desde={1.4} dura={1.3} color={V2.cian} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="TRAZAS POR P'' Y P'" desde={5.4} hasta={7.4} color={V2.naranja} tam={52} />
      <Pegatina x={Z1} y={yS} texto="¡P NO TOCA LA TRAZA!" sub="su cota no es cero" desde={7.6} hasta={9.0} color={V2.rojo} tam={54} desdeLado={-1} />
      <Onomatopeya x={Z1 + 170} y={LY - 330} texto="¡ÑAAA!" desde={7.7} dura={1.3} color={V2.rojo} tam={70} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={yP} desde={9.4} texto="HORIZONTAL r" color={V2.lima} />
      <Pegatina x={Z2} y={yS} texto="r'' PARALELA A LA LT" sub="por P''" desde={10.0} hasta={11.6} color={V2.cian} tam={52} />
      <Pegatina x={Z2} y={yS} texto="r' PARALELA A α'" sub="por P'" desde={11.8} hasta={14.0} color={V2.naranja} tam={58} desdeLado={-1} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={yP} desde={14.8} texto="SUBE: v''" color={V2.cian} />
      <Pegatina x={Z3} y={yS} texto="r' CORTA LA LT: v'" desde={15.4} hasta={17.2} color={V2.rosa} tam={56} />
      <Pegatina x={Z3} y={yS} texto="POR v'': β'' PARALELA A α''" sub="traza vertical paralela" desde={17.4} hasta={20.6} color={V2.lima} tam={56} desdeLado={-1} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={yP} desde={21.4} texto="BAJA: β'" color={V2.naranja} />
      <Pegatina x={Z4} y={yS} texto="β'' CORTA LA LT" desde={21.8} hasta={22.8} color={V2.cian} tam={56} />
      <Pegatina x={Z4} y={yS} texto="DESDE AHÍ: β' PARALELA A α'" sub="traza horizontal paralela" desde={23.0} hasta={25.6} color={V2.lima} tam={56} desdeLado={-1} />
      <BocadilloComic x={Z4 + 220} y={LY + 440} texto="¡CLAVADO!" desde={24.8} hasta={25.8} cola={[Z4 + 160, LY + 290]} tam={52} color={V2.lima} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="TRAZAS PARALELAS A LA LT" desde={26.8} hasta={28.6} color={V2.rosa} tam={56} />
      <BocadilloComic x={Z5 - 40} y={LY - 300} texto="NUNCA SE CRUZAN... COMO TÚ Y TU CRUSH" desde={28.0} hasta={29.4} cola={[Z5 + 120, LY - 205]} tam={38} />
      <Onomatopeya x={Z5 + 250} y={LY - 330} texto="¡JODER!" desde={29.2} dura={1.3} color={V2.rojo} tam={74} />
      <Pegatina x={Z5} y={yS} texto="USA EL PERFIL" sub="la tercera vista" desde={29.8} hasta={31.6} color={V2.lima} tam={64} desdeLado={-1} />
      {/* web */}
      <Pegatina x={Z6} y={yS} texto="NOMBRES SOLOS" sub="para practicar" desde={33.0} hasta={36.0} color={V2.lima} tam={58} />
      {/* final */}
      <Pegatina x={FIN} y={G + 250} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={39.6} hasta={41.2} color={V2.cian} tam={50} />
    </g>
  );
};

export const plano_paralelo_humor: DefVideo = {
  id: "plano_paralelo_humor",
  estilo: "v2",
  D: [0, 4.6, 9.2, 14.6, 21.2, 26.2, 31.8, 36.4, 41.2],
  destacar: ["cojones", "paralelo", "diédrico", "Error", "traza", "uno", "horizontal", "dos", "vertical", "tierra", "tres", "Clavado", "Truco", "perfil", "Joder", "nombres", "Guárdalo", "comenta"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.4, "pop"], [1.0, "whoosh"], [1.4, "golpe"], [1.4, "whoosh"],
    [4.2, "whoosh"], [5.0, "whoosh", 0.4], [5.6, "pop", 0.6], [6.2, "whoosh", 0.4], [6.8, "whoosh", 0.4], [7.6, "golpe"], [7.7, "pop"], [8.2, "tic"],
    [8.8, "whoosh"], [9.4, "golpe"], [10.2, "whoosh", 0.4], [11.6, "whoosh", 0.4], [12.8, "ding"],
    [14.2, "whoosh"], [14.8, "golpe"], [15.6, "pop", 0.6], [16.4, "tic"], [17.3, "ding"], [18.4, "whoosh", 0.4], [19.8, "ding"],
    [20.8, "whoosh"], [21.4, "golpe"], [22.2, "pop", 0.6], [23.0, "whoosh", 0.4], [24.6, "ding"], [24.8, "pop"],
    [25.8, "whoosh"], [26.8, "whoosh", 0.4], [27.8, "whoosh", 0.4], [28.0, "pop"], [29.2, "golpe"], [29.8, "pop"],
    [31.4, "whoosh"], [31.8, "pop"], [33.0, "ding"],
    [36.0, "whoosh"], [36.8, "golpe"], [38.1, "pop"], [38.8, "pop", 0.5], [39.1, "pop", 0.5], [39.4, "pop", 0.5],
  ],
  pasos: [[4.2, 5.2], [8.8, 9.8], [14.2, 15.2], [20.8, 21.8], [25.8, 26.8], [31.4, 32.4], [36.0, 37.2]],
};
