import React from "react";
import { interpolate, spring } from "remotion";
import { BocadilloComic, Onomatopeya, Pegatina, Personaje, PortatilDiedrico, V2, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// GUÍA humor v2 (diédrico): posiciones del plano y cómo reconocerlo por sus trazas. Escenario: plató de un concurso
// de la tele «¿QUÉ PLANO SOY?» (pantallas, focos, público, pulsador y un atril-marcador que suma aciertos).
// Frases (diseño): 0 gancho («¿por qué coño el plano horizontal no tiene traza horizontal?») · 5.0 error (buscarla:
// es paralelo al PH, nunca lo corta) · 8.6 PASO 1 solo α'' paralela a la LT = horizontal; solo α' paralela = frontal
// 14.8 PASO 2 una traza perpendicular a la LT = proyectante, se apellida como su traza oblicua (α' oblicua =
// proyectante horizontal; α'' oblicua = proyectante vertical) · 19.8 PASO 3 dos perpendiculares = de perfil; dos
// paralelas = paralelo a la LT; si no, oblicuo · 26.8 truco: en un proyectante todo cae sobre su traza oblicua
// (la planta de un triángulo del proyectante horizontal es un segmento sobre α') · 32.2 modo diédrico (trazas)
// 37.2 guárdalo + comenta · 41.8 cierre
// Convención: LT en y = 0; α'' (traza vertical, verde) arriba; α' (traza horizontal, naranja) abajo.
const G = 1400;
const LY = G - 655; // línea de tierra de las pantallas
const INI = 0;
const Z1 = 1500;
const Z2 = 2400;
const Z3 = 3300;
const Z4 = 4200;
const Z5 = 5100;
const Z6 = 6050;
const FIN = 7500;
const X0 = -1300;
const ANCHO = 10200;
const T = V2.tinta;
const PAPEL = V2.crema;
const LAPIZ = "#5c5470";
const ROSA = "#e5197d";
const NAR = "#d9580a"; // traza horizontal α'
const VER = "#1f8a3b"; // traza vertical α''
const AZUL = "#1673c9";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const pop = (t: number, desde: number, damping = 11) =>
  t < desde ? 0 : spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, INI], [4.5, INI], [5.4, Z1 - 50], [8.1, Z1 - 50], [9.0, Z2 - 50], [14.3, Z2 - 50], [15.2, Z3 - 50], [19.3, Z3 - 50], [20.2, Z4 - 50], [26.3, Z4 - 50], [27.2, Z5 - 50], [31.7, Z5 - 50], [32.6, Z6 - 20], [36.7, Z6 - 20], [37.6, FIN]]);
  const s = tramos(t, [[0, 0.56], [4.5, 0.58], [5.4, 0.96], [8.1, 0.99], [9.0, 0.96], [14.3, 0.99], [15.2, 0.96], [19.3, 0.99], [20.2, 0.96], [26.3, 0.99], [27.2, 0.96], [31.7, 0.99], [32.6, 0.94], [36.7, 0.97], [37.6, 0.56], [41.8, 0.58]]);
  const golpe = (t > 1.2 && t < 1.6 ? Math.sin((t - 1.2) * 60) * 10 : 0) + (t > 7.2 && t < 7.6 ? Math.sin((t - 7.2) * 60) * 8 : 0) + (t > 30.5 && t < 30.9 ? Math.sin((t - 30.5) * 60) * 8 : 0);
  return { x: x + golpe, s, y: G - (1390 - 960) / s };
};

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = LAPIZ, w = 4, dash, o = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

/** Rotulador fluorescente bajo una línea. */
const Fluor: React.FC<{ a: P2; b: P2; p: number; color?: string }> = ({ a, b, p, color = V2.lima }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.6} />;

const Txt: React.FC<{ x: number; y: number; s: string; color: string; tam?: number; k?: number; fuente?: string }> = ({ x, y, s, color, tam = 38, k = 1, fuente = "Comic, 'DejaVu Sans', sans-serif" }) =>
  k <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily={fuente} fontSize={tam} fill={color} stroke={PAPEL} strokeWidth={9} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;

const Pto: React.FC<{ p: P2; k?: number; txt?: string; dx?: number; dy?: number; color?: string; r?: number }> = ({ p, k = 1, txt, dx = 0, dy = -18, color = ROSA, r = 9 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
      <circle r={r} fill={color} stroke={T} strokeWidth={4} />
      {txt && <Txt x={dx} y={dy} s={txt} color={color} />}
    </g>
  );

/** Pantalla del plató: marco oscuro con luces, papel crema con cuadrícula y la línea de tierra (centro en LT). */
const Pantalla: React.FC<{ cx: number; titulo: string; giro?: number; children?: React.ReactNode }> = ({ cx, titulo, giro = -1.2, children }) => {
  const t = useT();
  return (
    <g transform={`translate(${cx},${LY}) rotate(${giro})`}>
      <rect x={-420} y={-405} width={840} height={810} rx={26} fill={T} transform="translate(18,20)" />
      <rect x={-420} y={-405} width={840} height={810} rx={26} fill="#1e1f24" stroke={T} strokeWidth={8} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={-390 + i * 60} cy={-386} r={8} fill={[V2.rosa, V2.lima, V2.cian][(i + Math.floor(t * 4)) % 3]} />
      ))}
      <rect x={-380} y={-365} width={760} height={730} fill={PAPEL} stroke={T} strokeWidth={5} />
      {Array.from({ length: 18 }, (_, i) => <line key={`v${i}`} x1={-380 + (i + 1) * 40} y1={-363} x2={-380 + (i + 1) * 40} y2={363} stroke="#ecdfc0" strokeWidth={2} />)}
      {Array.from({ length: 18 }, (_, i) => <line key={`h${i}`} x1={-378} y1={-365 + (i + 1) * 40} x2={378} y2={-365 + (i + 1) * 40} stroke="#ecdfc0" strokeWidth={2} />)}
      <text x={-350} y={340} fontFamily="Comic" fontSize={38} letterSpacing={2} fill={LAPIZ}>{titulo}</text>
      <line x1={-340} y1={0} x2={345} y2={0} stroke={T} strokeWidth={6} />
      <path d="M-340,11 h30 M315,11 h30" stroke={T} strokeWidth={5} />
      {children}
    </g>
  );
};

/** Iconos de cada posición (objeto real que se parece al plano), origen en el centro. */
const Icono: React.FC<{ tipo: "mesa" | "pared" | "puerta" | "rampa"; x: number; y: number; k: number }> = ({ tipo, x, y, k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <rect x={-62} y={-48} width={124} height={96} rx={14} fill="white" stroke={T} strokeWidth={5} />
      {tipo === "mesa" && <g><path d="M-44,-8 L44,-8 L30,-22 L-30,-22 Z" fill={V2.naranja} stroke={T} strokeWidth={4} strokeLinejoin="round" /><path d="M-36,-8 V30 M36,-8 V30 M-20,-14 V18 M20,-14 V18" stroke={T} strokeWidth={5} /></g>}
      {tipo === "pared" && <g><rect x={-42} y={-34} width={84} height={68} fill={V2.rosa} stroke={T} strokeWidth={4} />{[-17, 0, 17].map((yy) => <line key={yy} x1={-42} y1={yy} x2={42} y2={yy} stroke={T} strokeWidth={3} />)}<path d="M-14,-34 V-17 M14,-17 V0 M-14,0 V17 M14,17 V34" stroke={T} strokeWidth={3} /></g>}
      {tipo === "puerta" && <g><rect x={-38} y={-38} width={44} height={74} fill="none" stroke={T} strokeWidth={5} /><path d="M6,-38 L38,-28 L38,44 L6,36 Z" fill={V2.cian} stroke={T} strokeWidth={4} strokeLinejoin="round" /><circle cx={30} cy={6} r={4} fill={T} /></g>}
      {tipo === "rampa" && <g><path d="M-46,34 L46,34 L46,-30 Z" fill={V2.lima} stroke={T} strokeWidth={5} strokeLinejoin="round" /><circle cx={-6} cy={-8} r={9} fill={V2.rosa} stroke={T} strokeWidth={3} /></g>}
    </g>
  );
};

/** Zona 1: el error — buscar la traza horizontal del plano horizontal (no tiene). */
const ZonaError: React.FC = () => {
  const t = useT();
  const a2 = crece(t, 5.4, 6.0);
  const lupa = crece(t, 5.9, 7.1);
  const x = pop(t, 7.2, 8);
  const lx = -250 + lupa * 480;
  const ly = 150 + Math.sin(lupa * Math.PI * 3) * 60;
  return (
    <Pantalla cx={Z1} titulo="¿Y SU TRAZA HORIZONTAL?" giro={1.6}>
      <Seg a={[-300, -160]} b={[300, -160]} p={a2} color={VER} w={9} />
      <Txt x={-250} y={-186} s="α''" color={VER} tam={54} k={a2} />
      <Txt x={150} y={-100} s="cota fija" color={LAPIZ} tam={34} k={a2} fuente="Texto" />
      {lupa > 0 && x <= 0.3 && (
        <g transform={`translate(${lx},${ly}) rotate(-20)`}>
          <circle r={62} fill="rgba(57,213,255,0.25)" stroke={T} strokeWidth={10} />
          <path d="M44,44 L110,110" stroke={T} strokeWidth={22} strokeLinecap="round" />
          <text x={0} y={22} textAnchor="middle" fontFamily="Comic" fontSize={70} fill={T}>?</text>
        </g>
      )}
      {x > 0 && (
        <g transform={`translate(20,170) scale(${x})`}>
          <Txt x={0} y={-40} s="α' = ∅" color={V2.rojo} tam={76} />
          <path d="M-90,-10 L90,110 M90,-10 L-90,110" stroke={V2.rojo} strokeWidth={20} strokeLinecap="round" />
        </g>
      )}
    </Pantalla>
  );
};

/** Zona 2: paso 1 — una sola traza paralela a la LT: horizontal (α'') o frontal (α'). */
const Zona1: React.FC = () => {
  const t = useT();
  const h = crece(t, 9.6, 10.4), kh = pop(t, 10.4, 8);
  const f = crece(t, 12.2, 13.0), kf = pop(t, 13.0, 8);
  return (
    <Pantalla cx={Z2} titulo="PASO 1">
      <line x1={0} y1={-340} x2={0} y2={320} stroke={LAPIZ} strokeWidth={3} strokeDasharray="10 10" />
      {/* horizontal: solo α'' paralela */}
      <Seg a={[-320, -150]} b={[-30, -150]} p={h} color={VER} w={9} />
      <Txt x={-280} y={-176} s="α''" color={VER} tam={50} k={h} />
      <Icono tipo="mesa" x={-175} y={-270} k={kh} />
      <Txt x={-175} y={150} s="HORIZONTAL" color={VER} tam={46} k={kh} />
      {/* frontal: solo α' paralela */}
      <Seg a={[30, 150]} b={[320, 150]} p={f} color={NAR} w={9} />
      <Txt x={290} y={204} s="α'" color={NAR} tam={50} k={f} />
      <Icono tipo="pared" x={175} y={-150} k={kf} />
      <Txt x={175} y={270} s="FRONTAL" color={NAR} tam={46} k={kf} />
    </Pantalla>
  );
};

/** Zona 3: paso 2 — una traza perpendicular a la LT: proyectante; se apellida como su traza oblicua. */
const Zona2: React.FC = () => {
  const t = useT();
  const p1 = crece(t, 15.8, 16.3), o1 = crece(t, 16.3, 16.9), fl1 = crece(t, 17.5, 18.0), k1 = pop(t, 17.0, 8);
  const p2 = crece(t, 17.2, 17.7), o2 = crece(t, 17.7, 18.2), fl2 = crece(t, 18.4, 18.9), k2 = pop(t, 18.3, 8);
  const A: P2 = [-260, 0], B: P2 = [80, 0];
  return (
    <Pantalla cx={Z3} titulo="PASO 2" giro={1}>
      <line x1={0} y1={-340} x2={0} y2={320} stroke={LAPIZ} strokeWidth={3} strokeDasharray="10 10" />
      {/* proyectante horizontal: α'' perpendicular, α' oblicua */}
      <Fluor a={A} b={[-40, 230]} p={fl1} color={V2.naranja} />
      <Seg a={A} b={[-260, -280]} p={p1} color={VER} w={9} />
      <Seg a={A} b={[-40, 230]} p={o1} color={NAR} w={9} />
      <Txt x={-300} y={-220} s="α''" color={VER} tam={50} k={p1} />
      <Txt x={-70} y={180} s="α'" color={NAR} tam={50} k={o1} />
      <Icono tipo="puerta" x={-140} y={-200} k={k1} />
      <Txt x={-175} y={300} s="PROY. HORIZONTAL" color={NAR} tam={36} k={k1} />
      {/* proyectante vertical: α' perpendicular, α'' oblicua */}
      <Fluor a={B} b={[320, -250]} p={fl2} color={V2.lima} />
      <Seg a={B} b={[80, 260]} p={p2} color={NAR} w={9} />
      <Seg a={B} b={[320, -250]} p={o2} color={VER} w={9} />
      <Txt x={45} y={220} s="α'" color={NAR} tam={50} k={p2} />
      <Txt x={300} y={-160} s="α''" color={VER} tam={50} k={o2} />
      <Icono tipo="rampa" x={230} y={140} k={k2} />
      <Txt x={180} y={-290} s="PROY. VERTICAL" color={VER} tam={36} k={k2} />
    </Pantalla>
  );
};

/** Zona 4: paso 3 — de perfil, paralelo a la LT y oblicuo. */
const Zona3: React.FC = () => {
  const t = useT();
  const a = crece(t, 21.0, 21.6), ka = pop(t, 21.6, 8);
  const b = crece(t, 23.0, 23.6), kb = pop(t, 23.6, 8);
  const c = crece(t, 25.0, 25.6), kc = pop(t, 25.6, 8);
  const PC: P2 = [150, 0];
  return (
    <Pantalla cx={Z4} titulo="PASO 3">
      {[-130, 130].map((x) => <line key={x} x1={x} y1={-340} x2={x} y2={320} stroke={LAPIZ} strokeWidth={3} strokeDasharray="10 10" />)}
      {/* de perfil */}
      <Seg a={[-255, 0]} b={[-255, -260]} p={a} color={VER} w={9} />
      <Seg a={[-255, 0]} b={[-255, 260]} p={a} color={NAR} w={9} />
      <Txt x={-205} y={-200} s="α''" color={VER} tam={44} k={a} /><Txt x={-210} y={220} s="α'" color={NAR} tam={44} k={a} />
      <Txt x={-255} y={-300} s="PERFIL" color={T} tam={40} k={ka} />
      {/* paralelo a la LT */}
      <Seg a={[-110, -130]} b={[110, -130]} p={b} color={VER} w={9} />
      <Seg a={[-110, 190]} b={[110, 190]} p={b} color={NAR} w={9} />
      <Txt x={0} y={-158} s="α''" color={VER} tam={44} k={b} /><Txt x={0} y={250} s="α'" color={NAR} tam={44} k={b} />
      <Txt x={0} y={-290} s="PARALELO" color={T} tam={36} k={kb} /><Txt x={0} y={-250} s="A LA LT" color={T} tam={36} k={kb} />
      {/* oblicuo: se cortan en la LT */}
      <Seg a={PC} b={[340, -240]} p={c} color={VER} w={9} />
      <Seg a={PC} b={[340, 210]} p={c} color={NAR} w={9} />
      <Txt x={262} y={-200} s="α''" color={VER} tam={44} k={c} /><Txt x={300} y={250} s="α'" color={NAR} tam={44} k={c} />
      {kc > 0 && <circle cx={PC[0]} cy={0} r={(26 + 4 * Math.sin(t * 8)) * kc} fill="none" stroke={ROSA} strokeWidth={6} />}
      <Txt x={255} y={-290} s="OBLICUO" color={T} tam={40} k={kc} />
    </Pantalla>
  );
};

/** Zona 5: truco — triángulo en un proyectante horizontal: su planta cae entera sobre α' (una raya). */
const ZonaTruco: React.FC = () => {
  const t = useT();
  const PX = -250;
  const a1 = (x: number): P2 => [x, 0.5 * (x - PX)]; // α'
  const tri = crece(t, 27.6, 28.2);
  const ref = crece(t, 28.4, 29.2);
  const pl = pop(t, 29.3, 8);
  const fl = crece(t, 29.3, 30.0);
  const XS = [-120, 40, 200];
  const Z = [-210, -80, -250];
  const alz: P2[] = XS.map((x, i) => [x, Z[i]]);
  const pla: P2[] = XS.map((x) => a1(x));
  return (
    <Pantalla cx={Z5} titulo="TRUCO" giro={-1.8}>
      <Fluor a={a1(-250)} b={a1(330)} p={fl} color={V2.naranja} />
      <Seg a={[PX, 0]} b={[PX, -330]} color={VER} w={9} />
      <Seg a={a1(PX)} b={a1(330)} color={NAR} w={9} />
      <Txt x={PX - 40} y={-260} s="α''" color={VER} tam={50} />
      <Txt x={300} y={250} s="α'" color={NAR} tam={50} />
      {tri > 0 && <polygon points={alz.map((q) => q.join(",")).join(" ")} fill="rgba(22,115,201,0.18)" stroke={AZUL} strokeWidth={6} strokeLinejoin="round" opacity={tri} />}
      {alz.map((q, i) => <Seg key={i} a={q} b={pla[i]} p={ref} w={3} dash="8 8" />)}
      {["A''", "B''", "C''"].map((s, i) => <Pto key={s} p={alz[i]} k={tri} txt={s} dx={i === 1 ? 40 : 0} dy={i === 1 ? 10 : -20} color={AZUL} />)}
      {pl > 0 && <Seg a={pla[0]} b={pla[2]} color={AZUL} w={10} />}
      {["A'", "B'", "C'"].map((s, i) => <Pto key={s} p={pla[i]} k={pl} txt={s} dx={-30} dy={40} color={AZUL} />)}
    </Pantalla>
  );
};

/** Dibujo del portátil: plano proyectante horizontal con sus trazas automáticas. */
const PlanoPortatil: React.FC = () => {
  const t = useT();
  const e = t - 32.4;
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const r = interpolate(e, [0.9, 1.4], [0, 1], c), n = interpolate(e, [1.5, 1.7], [0, 1], c), tr = interpolate(e, [2.0, 2.2], [0, 1], c);
  const rot = (x: number, y: number, s: string, col: string, o: number) => <text x={x} y={y} textAnchor="middle" fontFamily="Comic, 'DejaVu Sans', sans-serif" fontSize={36} fill={col} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={o}>{s}</text>;
  return (
    <g>
      <line x1={-120} y1={0} x2={-120} y2={-150 * r} stroke="#1f8a3b" strokeWidth={7} strokeLinecap="round" />
      <line x1={-120} y1={0} x2={-120 + 320 * r} y2={150 * r} stroke="#d9580a" strokeWidth={7} strokeLinecap="round" />
      {rot(-160, -100, "α''", "#1f8a3b", n)}{rot(150, 110, "α'", "#d9580a", n)}
      <circle cx={-120} cy={0} r={11 * tr} fill={V2.lima} stroke={T} strokeWidth={4} />
    </g>
  );
};

/** Atril-marcador del concursante: cuenta los aciertos (resultado de cada paso). */
const Atril: React.FC<{ x: number; n: number; desde: number; escala?: number }> = ({ x, n, desde, escala = 0.85 }) => {
  const t = useT();
  const k = pop(t, desde, 8);
  const brillo = t > desde && t < desde + 1 ? 1 : 0.0;
  return (
    <g transform={`translate(${x},${G + 60}) scale(${escala})`}>
      <ellipse cx={0} cy={6} rx={150} ry={16} fill="rgba(0,0,0,0.35)" />
      <path d="M-120,0 L-100,-260 L100,-260 L120,0 Z" fill={V2.violeta} stroke={T} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-84} y={-236} width={168} height={110} rx={10} fill="#0f0d1e" stroke={T} strokeWidth={6} />
      <text x={0} y={-160} textAnchor="middle" fontFamily="Comic" fontSize={74} fill={brillo ? V2.lima : V2.cian}>{k > 0 ? `${n}/3` : `${n - 1}/3`}</text>
      <text x={0} y={-60} textAnchor="middle" fontFamily="Bloque" fontSize={34} fill="white">ACIERTOS</text>
      {/* pulsador */}
      <rect x={-50} y={-292} width={100} height={34} rx={8} fill="#c9ccd3" stroke={T} strokeWidth={6} />
      <ellipse cx={0} cy={-292 + (k > 0 && t < desde + 0.4 ? 10 : 0)} rx={40} ry={22} fill={V2.rojo} stroke={T} strokeWidth={6} />
    </g>
  );
};

/** Mesa con cara (plano horizontal hecho mueble: nunca toca el suelo). */
const MesaCara: React.FC<{ x: number; escala?: number; desde?: number }> = ({ x, escala = 1, desde = -1 }) => {
  const t = useT();
  const k = pop(t, desde, 8);
  if (k <= 0) return null;
  const flota = Math.sin(t * 3) * 8;
  return (
    <g transform={`translate(${x},${G + 40}) scale(${escala * k})`}>
      <ellipse cx={0} cy={6} rx={230} ry={18} fill="rgba(0,0,0,0.35)" />
      <g transform={`translate(0,${flota})`}>
        {[-170, 170].map((a) => <g key={a}><path d={`M${a},-280 L${a},-10`} stroke={T} strokeWidth={28} strokeLinecap="round" /><path d={`M${a},-280 L${a},-10`} stroke="#c98a4b" strokeWidth={15} strokeLinecap="round" /></g>)}
        <rect x={-240} y={-320} width={480} height={50} rx={12} fill={V2.naranja} stroke={T} strokeWidth={9} />
        <circle cx={-34} cy={-296} r={7} fill={T} /><circle cx={34} cy={-296} r={7} fill={T} />
        <path d="M-16,-284 Q0,-276 16,-284" fill="none" stroke={T} strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};

const Titulo: React.FC = () => {
  const t = useT();
  const p = usePop(-0.4, 9);
  const sal = interpolate(t, [4.5, 4.9], [1, 0], clamp);
  if (sal <= 0) return null;
  const lat = 1 + 0.03 * Math.sin(t * 6);
  return (
    <g transform={`translate(${INI},${G - 1150}) scale(${p * lat}) rotate(-4)`} opacity={sal}>
      <rect x={-740} y={-170} width={1480} height={250} fill={T} transform="translate(22,24)" />
      <rect x={-740} y={-170} width={1480} height={250} fill={V2.lima} stroke={T} strokeWidth={12} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Comic" fontSize={220} letterSpacing={8} fill={T}>DIÉDRICO</text>
      <g transform="translate(40,150) rotate(3)">
        <rect x={-640} y={-70} width={1280} height={130} fill={T} transform="translate(14,14)" />
        <rect x={-640} y={-70} width={1280} height={130} fill={V2.rosa} stroke={T} strokeWidth={10} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Bloque" fontSize={62} fill={T}>¿QUÉ PLANO ES? · 3 PASOS</text>
      </g>
    </g>
  );
};

/** Final v2: pegatina «GUÁRDALO» + tarjeta de comentario estilo red social. */
const Final: React.FC = () => {
  const t = useT();
  const d = 37.6;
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

/** Insignia de paso v2. */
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

/** Plató: telón, focos con haces de luz, neones «¿QUÉ PLANO SOY?». */
const Plato: React.FC = () => {
  const t = useT();
  const parpadeo = Math.sin(t * 23) > 0.94 ? 0.35 : 1;
  return (
    <g>
      <rect x={X0} y={-900} width={ANCHO} height={G + 900} fill={V2.noche} />
      {/* telón de pliegues */}
      {Array.from({ length: Math.ceil(ANCHO / 120) }, (_, i) => (
        <rect key={i} x={X0 + i * 120} y={-900} width={120} height={G + 820} fill={i % 2 ? "#3a1f4f" : "#47265f"} />
      ))}
      <path d={`M${X0},-900 H${X0 + ANCHO} V-760 ${Array.from({ length: Math.ceil(ANCHO / 240) }, (_, i) => `Q${X0 + ANCHO - i * 240 - 120},-640 ${X0 + ANCHO - (i + 1) * 240},-760`).join(" ")} Z`} fill={V2.rosa} stroke={T} strokeWidth={8} />
      {/* haces de luz de los focos */}
      {Array.from({ length: 15 }, (_, i) => X0 + 330 + i * 680).map((x, i) => {
        const g = Math.sin(t * 1.3 + i) * 10;
        return (
          <g key={i}>
            <path d={`M${x - 30},-620 L${x - 330 + g * 20},${G - 80} L${x + 330 + g * 20},${G - 80} L${x + 30},-620 Z`} fill={["rgba(57,213,255,0.07)", "rgba(255,79,163,0.07)", "rgba(198,244,50,0.06)"][i % 3]} />
            <rect x={x - 50} y={-680} width={100} height={70} rx={14} fill="#2b2d36" stroke={T} strokeWidth={7} />
            <circle cx={x} cy={-612} r={22} fill="#ffe9a8" stroke={T} strokeWidth={5} />
          </g>
        );
      })}
      {/* neones del programa */}
      {[INI + 20, FIN].map((x) => (
        <g key={x} opacity={parpadeo} transform={`translate(${x},${G - 1440})`}>
          <rect x={-470} y={-110} width={940} height={150} rx={40} fill="none" stroke={V2.cian} strokeWidth={10} />
          <text x={0} y={8} textAnchor="middle" fontFamily="Comic" fontSize={110} letterSpacing={6} fill="none" stroke={V2.lima} strokeWidth={5}>¿QUÉ PLANO SOY?</text>
        </g>
      ))}
      {/* cartel APLAUSOS entre zonas */}
      {[Z1 + 450, Z3 + 450, Z5 + 450].map((x, i) => (
        <g key={i} transform={`translate(${x},${G - 1180}) rotate(${i % 2 ? 4 : -4})`}>
          <rect x={-150} y={-44} width={300} height={74} rx={12} fill={T} stroke={V2.rojo} strokeWidth={6} />
          <text x={0} y={14} textAnchor="middle" fontFamily="Bloque" fontSize={40} fill={Math.sin(t * 6 + i) > 0 ? V2.rojo : "#5a2030"}>APLAUSOS</text>
        </g>
      ))}
    </g>
  );
};

/** Público del primer plano: filas de cabezas que botan. */
const Publico: React.FC = () => {
  const t = useT();
  const fiesta = t > 25.6 && t < 27 ? 2.5 : t > 37.6 ? 2 : 1;
  return (
    <g>
      <rect x={X0} y={G + 330} width={ANCHO} height={1000} fill="#17122e" stroke={T} strokeWidth={8} />
      <rect x={X0} y={G + 320} width={ANCHO} height={30} fill={V2.cian} stroke={T} strokeWidth={6} />
      {[0, 1].map((fila) =>
        Array.from({ length: Math.ceil(ANCHO / 150) }, (_, i) => {
          const x = X0 + 60 + i * 150 + fila * 75;
          const y = G + 470 + fila * 150 + Math.abs(Math.sin(t * 5 + i * 1.7)) * -14 * fiesta;
          return (
            <g key={`${fila}-${i}`}>
              <path d={`M${x - 62},${y + 160} Q${x},${y + 30} ${x + 62},${y + 160} Z`} fill={fila ? "#2a2150" : "#3a2f6a"} />
              <circle cx={x} cy={y} r={46} fill={fila ? "#2a2150" : "#3a2f6a"} />
            </g>
          );
        }),
      )}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const OX = -470;
  const xN = tramos(t, [[0, INI - 560], [4.5, INI - 560], [5.5, Z1 + OX], [8.1, Z1 + OX], [9.1, Z2 + OX], [14.3, Z2 + OX], [15.3, Z3 + OX], [19.3, Z3 + OX], [20.3, Z4 + OX], [26.3, Z4 + OX], [27.3, Z5 + OX], [31.7, Z5 + OX], [32.7, Z6 - 440], [36.7, Z6 - 440], [37.8, FIN - 720]]);
  const viajes: [number, number][] = [[4.5, 5.5], [8.1, 9.1], [14.3, 15.3], [19.3, 20.3], [26.3, 27.3], [31.7, 32.7], [36.7, 37.8]];
  const anda = viajes.some(([a, b]) => t > a && t < b);
  const en = (a: number, b: number) => t > a && t < b;
  const enfadado = en(0.3, 4.5) || en(7.2, 8.1);
  const sorpresa = en(29.3, 31.6);
  const brazo = t > 37.8 || en(1.2, 2.4) || en(25.6, 26.3) || en(30.5, 31.6) ? "arriba"
    : en(5.6, 7.2) || en(9.2, 14.2) || en(15.4, 19.2) || en(20.4, 25.4) || en(27.4, 30.4) || en(32.8, 36.5) ? "señalar" : "abajo";
  const habla = en(38.0, 41.6);
  return (
    <g>
      <Plato />
      <ZonaError />
      <Zona1 />
      <Zona2 />
      <Zona3 />
      <ZonaTruco />
      {/* escenario con borde de neón */}
      <rect x={X0} y={G - 80} width={ANCHO} height={1400} fill="#0f0d1e" />
      {Array.from({ length: Math.ceil(ANCHO / 160) }, (_, i) => <line key={i} x1={X0 + i * 160} y1={G - 70} x2={X0 + i * 160 - 120} y2={G + 330} stroke="#221c40" strokeWidth={6} />)}
      <rect x={X0} y={G - 80} width={ANCHO} height={10} fill={V2.rosa} />
      {t < 5.6 && <MesaCara x={INI + 560} escala={1.05} />}
      <MesaCara x={Z1 + 360} escala={0.7} desde={6.0} />
      <Atril x={Z2 + 330} n={1} desde={13.4} />
      <Atril x={Z3 + 330} n={2} desde={18.8} />
      <Atril x={Z4 + 330} n={3} desde={25.8} />
      {/* mesa con el portátil */}
      <g>
        <path d={`M${Z6 - 300},${G - 270} V${G + 60} M${Z6 + 370},${G - 270} V${G + 60}`} stroke={T} strokeWidth={38} /><path d={`M${Z6 - 300},${G - 270} V${G + 56} M${Z6 + 370},${G - 270} V${G + 56}`} stroke="#c98a4b" strokeWidth={22} />
        <rect x={Z6 - 450} y={G - 272} width={970} height={46} rx={10} fill="#ffb84d" stroke={T} strokeWidth={8} />
      </g>
      <PortatilDiedrico x={Z6 + 30} y={G - 305} escala={0.98} desde={32.4} foco="trazas"><PlanoPortatil /></PortatilDiedrico>
      <Atril x={FIN + 660} n={3} desde={-1} escala={1.1} />
      <Personaje x={xN} y={G + 40} tipo="estudiante" mira={1} andando={anda} brazo={brazo}
        boca={enfadado ? "o" : sorpresa ? "o" : habla ? "hablando" : "sonrisa"} cejas={enfadado ? "enfado" : sorpresa ? "sorpresa" : undefined} escala={t < 4.9 || t > 37.2 ? 1.5 : 1.1} />
      <Publico />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yS = G + 225;
  const yP = G + 420;
  return (
    <g>
      {/* gancho */}
      <BocadilloComic x={INI - 330} y={G - 620} texto="¡¿Y SU TRAZA HORIZONTAL?!" desde={0.4} hasta={4.5} cola={[INI - 520, G - 330]} grito tam={62} />
      <Onomatopeya x={INI - 20} y={G - 400} texto="¡BZZZ!" desde={1.2} dura={1.4} color={V2.rojo} tam={78} />
      <BocadilloComic x={INI + 580} y={G - 540} texto="YO NO TOCO EL SUELO" desde={2.0} hasta={4.5} cola={[INI + 560, G - 330]} tam={58} color={V2.cian} />
      {/* error */}
      <Pegatina x={Z1} y={yS} texto="¿DÓNDE ESTÁ LA HORIZONTAL?" desde={5.5} hasta={7.1} color={V2.naranja} tam={48} />
      <Pegatina x={Z1} y={yS} texto="¡NO TIENE TRAZA H!" sub="es paralelo: nunca lo corta" desde={7.2} hasta={8.4} color={V2.rojo} tam={60} desdeLado={-1} />
      <Onomatopeya x={Z1 + 200} y={LY - 330} texto="¡ÑAAA!" desde={7.3} dura={1.2} color={V2.rojo} tam={70} />
      {/* paso 1 */}
      <Paso n={1} x={Z2 - 330} y={yP} desde={9.1} texto="UNA PARALELA" color={V2.lima} />
      <Pegatina x={Z2 - 30} y={yS} texto="SOLO TRAZA VERTICAL" sub="paralela a la LT = HORIZONTAL" desde={9.6} hasta={12.0} color={V2.lima} tam={58} />
      <Pegatina x={Z2 - 30} y={yS} texto="SOLO TRAZA HORIZONTAL" sub="paralela a la LT = FRONTAL" desde={12.1} hasta={14.2} color={V2.naranja} tam={56} desdeLado={-1} />
      <BocadilloComic x={Z2 + 260} y={LY - 330} texto="¡AL REVÉS, SÍ!" desde={12.6} hasta={14.2} cola={[Z2 + 120, LY - 200]} tam={46} color={V2.lima} />
      {/* paso 2 */}
      <Paso n={2} x={Z3 - 330} y={yP} desde={15.3} texto="PERPENDICULAR" color={V2.cian} />
      <Pegatina x={Z3 - 30} y={yS} texto="UNA PERPENDICULAR" sub="= PROYECTANTE" desde={15.6} hasta={17.4} color={V2.cian} tam={60} />
      <Pegatina x={Z3 - 30} y={yS} texto="APELLIDO = LA OBLICUA" sub="traza H oblicua = proy. HORIZONTAL" desde={17.5} hasta={19.2} color={V2.lima} tam={56} desdeLado={-1} />
      {/* paso 3 */}
      <Paso n={3} x={Z4 - 330} y={yP} desde={20.3} texto="LAS DOS" color={V2.naranja} />
      <Pegatina x={Z4 - 30} y={yS} texto="DOS PERPENDICULARES" sub="= DE PERFIL" desde={20.8} hasta={22.6} color={V2.cian} tam={56} />
      <Pegatina x={Z4 - 30} y={yS} texto="DOS PARALELAS" sub="= PARALELO A LA LT" desde={22.7} hasta={24.8} color={V2.violeta} tam={62} desdeLado={-1} />
      <Pegatina x={Z4 - 30} y={yS} texto="SI NO: OBLICUO" sub="sus trazas se cortan en la LT" desde={24.9} hasta={26.2} color={V2.lima} tam={62} />
      <Onomatopeya x={Z4 + 230} y={LY - 340} texto="¡PLENO!" desde={25.8} dura={1.2} color={V2.lima} tam={80} />
      {/* truco */}
      <Pegatina x={Z5} y={yS} texto="TRUCO" desde={27.2} hasta={28.4} color={V2.rosa} tam={80} />
      <Pegatina x={Z5} y={yS} texto="TODO CAE EN LA OBLICUA" sub="la planta del triángulo es una raya" desde={28.5} hasta={30.4} color={V2.naranja} tam={52} desdeLado={-1} />
      <BocadilloComic x={Z5 + 150} y={LY + 330} texto="¡SOY UNA RAYA!" desde={29.8} hasta={31.6} cola={[Z5 + 60, LY + 150]} tam={44} color={V2.cian} />
      <Pegatina x={Z5} y={yS} texto="¡MEDIO EJERCICIO HECHO!" desde={30.5} hasta={31.9} color={V2.lima} tam={54} />
      <Onomatopeya x={Z5 - 230} y={LY - 330} texto="¡ZAS!" desde={30.5} dura={1.2} tam={80} />
      {/* web */}
      <Pegatina x={Z6 + 40} y={yS} texto="TRAZAS AUTOMÁTICAS" sub="practica las posiciones del plano" desde={33.6} hasta={36.7} color={V2.lima} tam={58} />
      {/* final */}
      <Pegatina x={FIN - 40} y={G + 200} texto="¿Y EL PRÓXIMO TEMA? DÍMELO" desde={39.8} hasta={41.8} color={V2.cian} tam={76} />
    </g>
  );
};

export const posiciones_plano_humor: DefVideo = {
  id: "posiciones_plano_humor",
  estilo: "v2",
  D: [0, 5.0, 8.6, 14.8, 19.8, 26.8, 32.2, 37.2, 41.8],
  destacar: ["coño", "horizontal", "traza", "Diédrico", "Error", "paralelo", "uno", "frontal", "dos", "Proyectante", "oblicua", "tres", "perfil", "oblicuo", "Truco", "joder", "danidemiguel", "Gratis", "Guárdalo", "comenta"],
  fondo: () => V2.noche,
  camara,
  Mundo,
  sonidos: [
    [0, "golpe"], [0.1, "pop"], [0.4, "pop"], [1.2, "golpe"], [2.0, "pop"],
    [4.5, "whoosh"], [5.4, "whoosh", 0.4], [5.5, "pop", 0.6], [5.9, "tic"], [6.3, "tic"], [6.7, "tic"], [7.2, "golpe"], [7.3, "pop"],
    [8.1, "whoosh"], [9.1, "golpe"], [9.6, "whoosh", 0.4], [10.4, "ding"], [12.2, "whoosh", 0.4], [12.6, "pop"], [13.0, "ding"], [13.4, "tic"],
    [14.3, "whoosh"], [15.3, "golpe"], [15.8, "tic"], [16.3, "tic"], [17.0, "pop"], [17.5, "whoosh", 0.4], [18.3, "pop"], [18.8, "ding"],
    [19.3, "whoosh"], [20.3, "golpe"], [21.0, "tic"], [21.6, "pop"], [23.0, "tic"], [23.6, "pop"], [25.0, "tic"], [25.6, "pop"], [25.8, "ding"], [25.8, "golpe", 0.6],
    [26.3, "whoosh"], [27.2, "pop"], [27.6, "whoosh", 0.4], [28.4, "tic"], [29.3, "ding"], [29.8, "pop"], [30.5, "golpe"],
    [31.7, "whoosh"], [32.4, "pop"], [32.8, "tic"], [33.6, "pop"], [34.4, "ding"],
    [36.7, "whoosh"], [37.6, "golpe"], [38.9, "pop"], [39.6, "pop", 0.5], [39.9, "pop", 0.5], [40.2, "pop", 0.5],
  ],
  pasos: [[4.5, 5.5], [8.1, 9.1], [14.3, 15.3], [19.3, 20.3], [26.3, 27.3], [31.7, 32.7], [36.7, 37.8]],
};
