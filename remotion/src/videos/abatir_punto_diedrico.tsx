import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, EtiquetaV3, FUENTE_V3, PasoV3, PersonajeV3, PildoraV3, PortatilV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// GUÍA v3 (29-dic-2026): abatir un punto de un plano sobre el plano horizontal (charnela = traza horizontal α').
// Escenario: aula de dibujo con ventanales con persianas, tableros inclinados al fondo, corcho y la mesa del profe;
// la construcción va en una lámina sujeta a un TABLERO DE DIBUJO grande con paralex. Personajes: Lucía (dibuja) y la
// profe (corrige). Dinámica: «la profe corrige»: Lucía trae el abatimiento mal hecho (radio = cota) y lo rehace.
// Frases (diseño): 0 gancho · 4.2 error (radio = cota, se queda corto) · 8.4 PASO 1 perpendicular a α' por A' → M ·
// 13.4 PASO 2 paralela a α' por A' con la cota → C, MC = radio · 19.2 PASO 3 centro M, gira C hasta la perpendicular
// → (A) · 24.6 truco (corcho: (A) más lejos de la charnela que A', hipotenusa > cateto) · 29.6 web (portátil, trazas)
// · 35.0 guárdalo + comenta · 39.6 cierre.
// Construcción (coordenadas de la lámina: LT en y = 0, alzado arriba = y negativa, planta abajo = y positiva):
// α corta la LT en N = (−300, 0); α' dirección (1, 0.8); α'' dirección (1, −1). Plano: −4(x+300) + 5·alej + 4·cota = 0.
// A = (x 100, alejamiento 200, cota 150) está en α (su horizontal: v'' = (−150, −150) sobre α''). A'' = (100, −150),
// A' = (100, 200). M = pie de la perpendicular a α' por A' ≈ (41.5, 273.2); A'M ≈ 93.7. C = A' + 150 en la dirección de
// α' ≈ (217.1, 293.7); radio MC ≈ 176.9 (> 150 y > 93.7). (A) = M + 176.9 hacia A' ≈ (151.9, 135.1).
const G = 1400; // suelo (pies)
const BX = 1400; // tablero de dibujo
const LY = 500; // línea de tierra de la lámina
const TX = 3050; // corcho del truco
const DX = 4600; // mesa de la profe con el portátil
const FIN = 6100;
const K = 1.5;
const T = V3.tinta;
const AZ = V3.azul;
const AZO = V3.azulOscuro;
const GRIS = "#9aa4b5";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type P2 = [number, number];

const add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k];
const E = (p: P2): P2 => [p[0] * K, p[1] * K];
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);

const NA: P2 = [-300, 0];
const nn = Math.hypot(1, 0.8);
const W: P2 = [1 / nn, 0.8 / nn]; // dirección de α' (charnela)
const U: P2 = [0.8 / nn, -1 / nn]; // perpendicular a α' (hacia la LT)
const A1F: P2 = [100, 320]; // fin de α'
const A2F: P2 = [-120, -180]; // fin de α''
const AV: P2 = [100, -150]; // A''
const AH: P2 = [100, 200]; // A'
const COTA = 150;
const tM = (AH[0] - NA[0]) * W[0] + (AH[1] - NA[1]) * W[1];
const M = add(NA, W, tM);
const dAM = Math.hypot(AH[0] - M[0], AH[1] - M[1]);
const C = add(AH, W, COTA);
const R = Math.hypot(C[0] - M[0], C[1] - M[1]);
const AB = add(M, U, R); // (A) abatido
const ERR = add(M, U, COTA); // el error: radio = cota
const angC = Math.atan2(C[1] - M[1], C[0] - M[0]);
const angA = Math.atan2(AB[1] - M[1], AB[0] - M[0]);
const PERP0 = add(M, U, -70);
const PERP1 = add(M, U, R + 50);
const PAR0 = add(AH, W, -50);
const PAR1 = add(AH, W, COTA + 50);
const HV: P2 = [-150, -150]; // v'' de la horizontal de A
const HH: P2 = [-150, 0]; // v'

const Seg: React.FC<{ a: P2; b: P2; p?: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color = GRIS, w = 5, dash, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const A = E(a), B = E(lerp(a, b, p));
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Nombre: React.FC<{ p: P2; s: string; color: string; dx?: number; dy?: number; k?: number; tam?: number }> = ({ p, s, color, dx = 0, dy = -24, k = 1, tam = 44 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={tam} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, k)}>{s}</text>;
};

const Pto: React.FC<{ p: P2; k?: number; color?: string; r?: number }> = ({ p, k = 1, color = AZ, r = 11 }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;
};

const Anillo: React.FC<{ p: P2; k: number; color?: string }> = ({ p, k, color = AZ }) => {
  if (k <= 0) return null;
  const [x, y] = E(p);
  return <circle cx={x} cy={y} r={28 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.85} stroke={color} strokeWidth={4} />;
};

/** Arco de centro c y radio r (lámina) desde el ángulo a0 hasta a0 + (a1 − a0)·p. */
const Arco: React.FC<{ c: P2; r: number; a0: number; a1: number; p: number; color: string; w?: number; o?: number; dash?: string }> = ({ c, r, a0, a1, p, color, w = 5, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const n = 40;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * p * (i / n);
    const q = E([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
    return `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  });
  return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

/** Compás abierto entre el centro c y la punta q (lámina). */
const Compas: React.FC<{ c: P2; q: P2; o: number }> = ({ c, q, o }) => {
  if (o <= 0) return null;
  const A = E(c), B = E(q);
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const L = Math.hypot(dx, dy);
  const h = Math.max(120, 260 - L * 0.2);
  const ax = mx + (dy / L) * h * -1, ay = my + (-dx / L) * h * -1;
  const top: P2 = ay < my ? [ax, ay] : [mx - (dy / L) * h * -1, my + (dx / L) * h * -1];
  return (
    <g opacity={o}>
      <line x1={top[0]} y1={top[1]} x2={A[0]} y2={A[1]} stroke="#8a96a8" strokeWidth={12} strokeLinecap="round" />
      <line x1={top[0]} y1={top[1]} x2={B[0]} y2={B[1]} stroke={AZO} strokeWidth={12} strokeLinecap="round" />
      <circle cx={top[0]} cy={top[1]} r={18} fill={AZ} stroke="white" strokeWidth={4} />
      <circle cx={B[0]} cy={B[1]} r={7} fill={T} />
    </g>
  );
};

/** La construcción en la lámina del tablero, en el orden de la voz. */
const Construccion: React.FC = () => {
  const t = useT();
  const base = crece(t, 3.8, 4.4);
  const pts = crece(t, 4.2, 4.6);
  // error (traído de casa): radio = cota
  const err = crece(t, 4.8, 6.0);
  const borra = 1 - crece(t, 7.8, 8.3);
  // paso 1
  const charn = crece(t, 9.0, 9.4) * (1 - crece(t, 10.8, 11.2));
  const perp = crece(t, 9.8, 10.8);
  const m = crece(t, 11.0, 11.4);
  const recto = crece(t, 11.4, 11.8);
  // paso 2
  const par = crece(t, 14.0, 14.9);
  const cotaV = crece(t, 15.2, 15.8);
  const cotaH = crece(t, 16.0, 16.8);
  const c = crece(t, 16.8, 17.1);
  const hip = crece(t, 17.6, 18.4);
  // paso 3
  const giro = crece(t, 19.8, 21.8);
  const compas = crece(t, 19.6, 19.9) * (1 - crece(t, 22.0, 22.4));
  const ab = crece(t, 21.8, 22.2);
  const fin = crece(t, 23.0, 23.6);
  const tip: P2 = [M[0] + R * Math.cos(angC + (angA - angC) * giro), M[1] + R * Math.sin(angC + (angA - angC) * giro)];
  // ángulo recto en M
  const q1 = add(M, U, 22), q2 = add(add(M, U, 22), W, 22), q3 = add(M, W, 22);
  const qA = (p: P2) => E(p).join(",");
  const q4 = add(AH, W, 18), q5 = add(add(AH, W, 18), U, 18), q6 = add(AH, U, 18);
  return (
    <g transform={`translate(${BX},${LY})`}>
      {/* línea de tierra */}
      <line x1={-330 * K} y1={0} x2={320 * K} y2={0} stroke={T} strokeWidth={6} />
      <path d={`M${-330 * K},14 h40 M${320 * K - 40},14 h40`} stroke={T} strokeWidth={5} />
      {/* plano α (dato) */}
      {charn > 0 && <Seg a={NA} b={A1F} color={V3.azulMedio} w={26} o={0.45 * charn} />}
      <Seg a={NA} b={A1F} p={base} color={GRIS} w={6} />
      <Seg a={NA} b={A2F} p={base} color={GRIS} w={6} />
      <Nombre p={[-170, 104]} s="α'" color={V3.gris} dx={-40} dy={40} k={base} />
      <Nombre p={A2F} s="α''" color={V3.gris} dx={-50} dy={10} k={base} />
      {/* A está en α: su horizontal, muy suave */}
      <Seg a={HV} b={AV} p={pts} color="#d3dae5" w={3} dash="4 10" />
      <Seg a={HH} b={AH} p={pts} color="#d3dae5" w={3} dash="4 10" />
      <Seg a={AV} b={AH} p={pts} color="#c3ccd9" w={3} dash="6 9" />
      <Pto p={AV} k={pts} color={T} />
      <Pto p={AH} k={pts} color={T} />
      <Nombre p={AV} s="A''" color={T} dx={52} dy={-12} k={pts} />
      <Nombre p={AH} s="A'" color={T} dx={-48} dy={-6} k={pts} />
      {/* error de Lucía (rojo), luego lo borra */}
      <Arco c={M} r={COTA} a0={-0.45} a1={-1.25} p={err} color={V3.rojo} w={5} o={borra} />
      <Pto p={ERR} k={crece(t, 5.6, 6.0) * borra} color={V3.rojo} />
      <Nombre p={ERR} s="(A)?" color={V3.rojo} dx={70} dy={-10} k={crece(t, 5.8, 6.2) * borra} />
      {/* paso 1: perpendicular a la charnela por A' */}
      <Seg a={PERP0} b={PERP1} p={perp} color={AZO} w={5} dash="14 10" />
      <polyline points={`${qA(q1)} ${qA(q2)} ${qA(q3)}`} fill="none" stroke={AZO} strokeWidth={4} opacity={recto} />
      <Anillo p={M} k={m * (1 - crece(t, 13.0, 13.4))} />
      <Pto p={M} k={m} color={AZO} />
      <Nombre p={M} s="M" color={AZO} dx={-10} dy={58} k={m} />
      {/* paso 2: paralela por A' con la cota */}
      <Seg a={PAR0} b={PAR1} p={par} color={AZO} w={4} dash="14 10" />
      <polyline points={`${qA(q4)} ${qA(q5)} ${qA(q6)}`} fill="none" stroke={AZO} strokeWidth={4} opacity={crece(t, 15.0, 15.4)} />
      {cotaV > 0 && <Seg a={[AV[0], 0]} b={AV} p={cotaV} color={V3.naranja} w={14} o={1 - 0.6 * crece(t, 17.2, 17.8)} />}
      <Nombre p={[AV[0], -75]} s="cota" color={V3.naranja} dx={-70} dy={14} k={cotaV * (1 - crece(t, 18.6, 19.0))} tam={36} />
      <Seg a={AH} b={C} p={cotaH} color={V3.naranja} w={14} />
      <Pto p={C} k={c} color={V3.naranja} />
      <Nombre p={lerp(AH, C, 0.5)} s="cota" color={V3.naranja} dx={10} dy={-22} k={c} tam={36} />
      <Seg a={M} b={C} p={hip} color={AZ} w={7} />
      <Nombre p={lerp(M, C, 0.55)} s="radio" color={AZ} dx={0} dy={56} k={crece(t, 18.2, 18.6)} tam={38} />
      {/* paso 3: giro con centro M */}
      <Arco c={M} r={R} a0={angC} a1={angA} p={giro} color={AZ} w={6} />
      <Compas c={M} q={tip} o={compas} />
      <Anillo p={AB} k={ab * (1 - crece(t, 24.0, 24.4))} color={V3.verde} />
      <Pto p={AB} k={ab} color={V3.verde} r={13} />
      <Nombre p={AB} s="(A)" color={V3.verde} dx={66} dy={-6} k={ab} tam={50} />
      {fin > 0 && <Seg a={M} b={AB} color={V3.verde} w={22} o={0.25 * fin} />}
    </g>
  );
};

/** Tablero de dibujo grande sobre pie, con paralex y lámina sujeta con cinta. Centro (cx, cy), lámina w x h. */
const Tablero: React.FC<{ cx: number; cy: number; w: number; h: number; children?: React.ReactNode }> = ({ cx, cy, w, h, children }) => (
  <g>
    {/* pie en A */}
    <path d={`M${cx - 120},${cy + h / 2} L${cx - 360},${G} M${cx + 120},${cy + h / 2} L${cx + 360},${G}`} stroke="#b9c7d8" strokeWidth={30} strokeLinecap="round" />
    <path d={`M${cx - 270},${G - 240} H${cx + 270}`} stroke="#c9d5e3" strokeWidth={20} strokeLinecap="round" />
    <rect x={cx - w / 2 - 60} y={cy - h / 2 - 90 + 14} width={w + 120} height={h + 150} rx={22} fill="rgba(20,33,61,0.10)" />
    <rect x={cx - w / 2 - 60} y={cy - h / 2 - 90} width={w + 120} height={h + 150} rx={22} fill="#eef3f9" stroke="#cfdbe8" strokeWidth={6} />
    {/* paralex arriba */}
    <line x1={cx - w / 2 - 50} y1={cy - h / 2 - 50} x2={cx + w / 2 + 50} y2={cy - h / 2 - 50} stroke="#b9c7d8" strokeWidth={3} />
    <rect x={cx - w / 2 - 30} y={cy - h / 2 - 70} width={w + 60} height={38} rx={8} fill={AZ} />
    <rect x={cx - w / 2 - 30} y={cy - h / 2 - 44} width={w + 60} height={10} rx={4} fill={AZO} />
    {/* lámina */}
    <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={6} fill="white" stroke={V3.linea} strokeWidth={3} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
      <rect key={i} x={cx + sx * (w / 2) - 34} y={cy + sy * (h / 2) - 14} width={68} height={28} rx={4} fill={V3.azulMedio} opacity={0.75} transform={`rotate(${sx * sy * 45} ${cx + sx * (w / 2)} ${cy + sy * (h / 2)})`} />
    ))}
    {/* cajetín */}
    <rect x={cx - w / 2 + 20} y={cy + h / 2 - 90} width={280} height={70} rx={4} fill="none" stroke={V3.linea} strokeWidth={3} />
    <text x={cx - w / 2 + 160} y={cy + h / 2 - 44} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={26} fill={V3.gris}>Lucía · 2.º Bach.</text>
    {children}
  </g>
);

/** Corcho del truco con una hoja: (A) siempre más lejos de la charnela que A'. */
const Corcho: React.FC = () => {
  const t = useT();
  const cy = 700;
  const hoja = crece(t, 25.6, 26.0);
  const tri = crece(t, 26.0, 26.8);
  const arco = crece(t, 27.0, 28.0);
  const cmp = crece(t, 28.2, 28.8);
  const ox = TX - 60, oy = cy + 170; // M en la hoja
  const d = 150, cota = 270, r = Math.hypot(d, cota);
  const a0 = Math.atan2(-d, cota), a1 = -Math.PI / 2;
  const pts = Array.from({ length: 31 }, (_, i) => {
    const a = a0 + (a1 - a0) * arco * (i / 30);
    return `${(ox + r * Math.cos(a)).toFixed(1)},${(oy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <g>
      <rect x={TX - 520} y={cy - 420 + 14} width={1040} height={860} rx={26} fill="rgba(20,33,61,0.10)" />
      <rect x={TX - 520} y={cy - 420} width={1040} height={860} rx={26} fill="#dcebfb" stroke="white" strokeWidth={18} />
      {/* notas de fondo */}
      {[[-380, -300, -6], [360, -320, 5], [380, 260, -4]].map(([dx, dy, r0], i) => (
        <g key={i} transform={`rotate(${r0} ${TX + dx} ${cy + dy})`}>
          <rect x={TX + dx - 80} y={cy + dy - 60} width={160} height={120} rx={8} fill={["white", "#cfe6fd", "white"][i]} />
          <circle cx={TX + dx} cy={cy + dy - 46} r={10} fill={AZ} />
          <path d={`M${TX + dx - 50},${cy + dy - 10} h100 M${TX + dx - 50},${cy + dy + 16} h70`} stroke="#c3ccd9" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      {hoja > 0 && (
        <g opacity={hoja}>
          <rect x={TX - 330} y={cy - 330 + 10} width={660} height={660} rx={10} fill="rgba(20,33,61,0.10)" />
          <rect x={TX - 330} y={cy - 330} width={660} height={660} rx={10} fill="white" />
          <circle cx={TX} cy={cy - 312} r={13} fill={V3.rojo} />
          {/* charnela */}
          <line x1={TX - 290} y1={oy} x2={TX + 290} y2={oy} stroke={GRIS} strokeWidth={6} />
          <text x={TX + 280} y={oy + 46} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={32} fill={V3.gris}>charnela α'</text>
          {/* triángulo: cateto d (A'M), cateto cota, hipotenusa = radio */}
          <g opacity={tri}>
            <line x1={ox} y1={oy} x2={ox} y2={oy - d} stroke={AZO} strokeWidth={6} />
            <line x1={ox} y1={oy - d} x2={ox + cota} y2={oy - d} stroke={V3.naranja} strokeWidth={8} />
            <line x1={ox} y1={oy} x2={ox + cota} y2={oy - d} stroke={AZ} strokeWidth={6} />
            <circle cx={ox} cy={oy} r={10} fill={AZO} />
            <circle cx={ox} cy={oy - d} r={11} fill={T} />
            <text x={ox - 22} y={oy - d + 12} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={38} fill={T}>A'</text>
            <text x={ox - 22} y={oy + 46} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={34} fill={AZO}>M</text>
            <text x={ox + 20} y={oy - d / 2 + 12} fontFamily={FUENTE_V3} fontWeight={800} fontSize={36} fill={AZO}>d</text>
            <text x={ox + cota / 2} y={oy - d - 18} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.naranja}>cota</text>
          </g>
          {arco > 0 && <polyline points={pts} fill="none" stroke={AZ} strokeWidth={6} strokeDasharray="12 10" />}
          {cmp > 0 && (
            <g opacity={cmp}>
              <line x1={ox} y1={oy} x2={ox} y2={oy - r} stroke={V3.verde} strokeWidth={14} opacity={0.35} />
              <circle cx={ox} cy={oy - r} r={13} fill={V3.verde} />
              <text x={ox - 22} y={oy - r + 12} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={800} fontSize={40} fill={V3.verde}>(A)</text>
              <text x={ox + 30} y={oy - r + 70} fontFamily={FUENTE_V3} fontWeight={800} fontSize={36} fill={V3.verde}>radio &gt; d</text>
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Pantalla del portátil: LT (la pone la pieza) y las trazas de α, que aparecen solas. */
const EnPortatil: React.FC = () => {
  const t = useT();
  const b = crece(t, 30.8, 31.6);
  const nom = crece(t, 31.8, 32.2);
  const pt = crece(t, 32.4, 32.8);
  const s = (p: P2): P2 => [p[0] * 0.42 + 10, p[1] * 0.42];
  const L = (a: P2, c: P2, color: string, w = 5) => <line x1={s(a)[0]} y1={s(a)[1]} x2={s(lerp(a, c, b))[0]} y2={s(lerp(a, c, b))[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  const rot = (p: P2, txt: string, color: string, dx: number, dy: number) => (
    <g opacity={nom}>
      <rect x={s(p)[0] + dx - 30} y={s(p)[1] + dy - 28} width={60} height={38} rx={10} fill={V3.azulClaro} />
      <text x={s(p)[0] + dx} y={s(p)[1] + dy} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={color}>{txt}</text>
    </g>
  );
  return (
    <g>
      {L(NA, A1F, AZ)}{L(NA, A2F, AZ)}
      {rot(A1F, "α'", AZ, -34, 0)}{rot(A2F, "α''", AZ, -38, 14)}
      <g opacity={pt}>
        <line x1={s(AV)[0]} y1={s(AV)[1]} x2={s(AH)[0]} y2={s(AH)[1]} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="5 6" />
        <circle cx={s(AV)[0]} cy={s(AV)[1]} r={8} fill={T} />
        <circle cx={s(AH)[0]} cy={s(AH)[1]} r={8} fill={T} />
      </g>
    </g>
  );
};

/** Ventanal alto con persiana a medio bajar. */
const Ventanal: React.FC<{ x: number }> = ({ x }) => {
  const t = useT();
  return (
    <g>
      <rect x={x - 230} y={-160} width={460} height={820} rx={18} fill="white" />
      <clipPath id={`vv${x}`}><rect x={x - 208} y={-138} width={416} height={776} rx={10} /></clipPath>
      <g clipPath={`url(#vv${x})`}>
        <rect x={x - 208} y={-138} width={416} height={776} fill="#d4ebfd" />
        {[0, 1].map((i) => {
          const cx = x - 260 + ((t * 14 + i * 280 + x) % 560);
          return <g key={i} fill="white"><ellipse cx={cx} cy={220 + i * 180} rx={80} ry={30} /><ellipse cx={cx + 44} cy={202 + i * 180} rx={52} ry={34} /></g>;
        })}
        <path d={`M${x - 208},580 q100,-70 210,-14 q110,-60 206,6 v70 h-416 Z`} fill="#a9d3f7" />
        {/* persiana */}
        <rect x={x - 208} y={-138} width={416} height={250} fill="#f1f6fc" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={x - 208} y1={-128 + i * 28} x2={x + 208} y2={-128 + i * 28} stroke="#dbe6f2" strokeWidth={4} />)}
        <rect x={x - 208} y={104} width={416} height={14} fill="#c9d5e3" />
      </g>
      <rect x={x - 6} y={118} width={12} height={520} fill="white" />
      <rect x={x - 250} y={660} width={500} height={26} rx={8} fill="white" />
    </g>
  );
};

/** Mesa de dibujo inclinada pequeña (al fondo). */
const MesaFondo: React.FC<{ x: number }> = ({ x }) => (
  <g opacity={0.9}>
    <path d={`M${x - 150},${G - 340} L${x + 150},${G - 400} L${x + 150},${G - 380} L${x - 150},${G - 320} Z`} fill="white" stroke="#d6e2ef" strokeWidth={4} />
    <rect x={x - 100} y={G - 360} width={140} height={6} fill={AZ} transform={`rotate(-11 ${x} ${G - 360})`} />
    {[-120, 120].map((dx) => <rect key={dx} x={x + dx - 8} y={G - 340} width={16} height={180} fill="#c9d5e3" />)}
    <rect x={x - 70} y={G - 220} width={140} height={14} rx={7} fill="#c9d5e3" />
  </g>
);

/** Escenario: aula de dibujo luminosa en blanco y azul. */
const Aula: React.FC = () => (
  <g>
    <rect x={-1300} y={-1600} width={9200} height={G + 1600} fill="#edf5fe" />
    <rect x={-1300} y={G - 420} width={9200} height={360} fill="#dcebfa" />
    <rect x={-1300} y={G - 430} width={9200} height={14} fill="white" />
    <Ventanal x={-80} />
    <Ventanal x={2250} />
    <Ventanal x={3850} />
    <Ventanal x={5350} />
    {/* rótulo del aula */}
    <g transform={`translate(${TX + 700},-60)`}>
      <rect x={-170} y={-50} width={340} height={100} rx={20} fill={AZ} />
      <text y={18} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={46} fill="white">AULA DT</text>
    </g>
    {/* reloj */}
    <g transform={`translate(${DX + 640},120)`}><circle r={70} fill="white" stroke={AZ} strokeWidth={10} /><path d="M0,0 V-44 M0,0 L-28,18" stroke={T} strokeWidth={7} strokeLinecap="round" /></g>
    <MesaFondo x={2700} />
    <MesaFondo x={3480} />
    <MesaFondo x={5850} />
    {/* perchero con mochila */}
    <g transform={`translate(${DX - 900},0)`}>
      <rect x={-10} y={G - 900} width={20} height={840} rx={8} fill="#c9d5e3" />
      <path d={`M-60,${G - 880} h120`} stroke="#c9d5e3" strokeWidth={16} strokeLinecap="round" />
      <rect x={-70} y={G - 860} width={110} height={160} rx={30} fill={AZ} />
      <rect x={-50} y={G - 780} width={70} height={50} rx={12} fill={AZO} />
    </g>
    {/* suelo de baldosas */}
    <rect x={-1300} y={G - 60} width={9200} height={1600} fill="#dce8f5" />
    {Array.from({ length: 48 }, (_, i) => Array.from({ length: 6 }, (_, j) => (i + j) % 2 === 0 ? <rect key={`${i}-${j}`} x={-1300 + i * 200} y={G - 60 + j * 200} width={200} height={200} fill="#d2e1f1" /> : null))}
    <rect x={-1300} y={G - 60} width={9200} height={10} fill="#c3d6ea" />
  </g>
);

/** Mesa de la profe con el portátil. */
const MesaProfe: React.FC = () => (
  <g>
    <rect x={DX - 640} y={G - 330} width={1280} height={40} rx={14} fill="white" />
    <rect x={DX - 600} y={G - 292} width={1200} height={230} rx={10} fill="#e4eef9" stroke="#d2dfee" strokeWidth={4} />
    <rect x={DX + 180} y={G - 260} width={380} height={70} rx={10} fill="white" />
    <circle cx={DX + 370} cy={G - 225} r={10} fill={AZ} />
    {/* bote de lápices y escuadra */}
    <g transform={`translate(${DX + 480},${G - 330})`}>
      <rect x={-40} y={-100} width={80} height={100} rx={14} fill={AZ} />
      {[-22, 0, 22].map((dx, i) => <rect key={i} x={dx - 6} y={-170 + i * 12} width={12} height={80} rx={4} fill={["#ffd43b", "white", V3.azulMedio][i]} />)}
    </g>
    <path d={`M${DX - 560},${G - 334} L${DX - 330},${G - 334} L${DX - 560},${G - 480} Z`} fill="none" stroke={V3.azulMedio} strokeWidth={12} strokeLinejoin="round" />
  </g>
);

/** Título del segundo 0: tarjeta blanca con franja azul a la izquierda (sobre el tablero). */
const Titulo: React.FC = () => {
  const t = useT();
  const sal = interpolate(t, [3.6, 4.0], [1, 0], clamp);
  const p = usePop(0, 14);
  if (sal <= 0) return null;
  return (
    <g opacity={sal} transform={`translate(${BX},430) scale(${0.8 + 0.08 * p})`}>
      <rect x={-690} y={-300} width={1380} height={580} rx={40} fill="rgba(20,33,61,0.14)" transform="translate(0,16)" />
      <rect x={-690} y={-300} width={1380} height={580} rx={40} fill="white" stroke={V3.linea} strokeWidth={4} />
      <rect x={-690} y={-300} width={70} height={580} rx={35} fill={AZ} />
      <rect x={-655} y={-300} width={35} height={580} fill={AZ} />
      <text x={-620} y={-170} fontFamily={FUENTE_V3} fontWeight={800} fontSize={44} letterSpacing={6} fill={AZ}>DIÉDRICO</text>
      <text x={-628} y={-10} fontFamily={FUENTE_V3} fontWeight={800} fontSize={128} letterSpacing={-3} fill={T}>Abatir un punto</text>
      <text x={-622} y={110} fontFamily={FUENTE_V3} fontWeight={500} fontSize={62} fill={V3.gris}>sobre el plano horizontal</text>
      <rect x={-624} y={160} width={430} height={76} rx={38} fill={V3.azulClaro} />
      <text x={-409} y={212} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={46} fill={AZ}>en 3 pasos</text>
      {/* mini dibujo: arco de abatimiento */}
      <g transform="translate(500,60) scale(0.8)">
        <line x1={-160} y1={120} x2={170} y2={120} stroke={GRIS} strokeWidth={8} strokeLinecap="round" />
        <path d="M-40,120 A170,170 0 0 1 130,-50" fill="none" stroke={AZ} strokeWidth={8} strokeDasharray="16 12" />
        <circle cx={-40} cy={120} r={14} fill={AZO} />
        <circle cx={130} cy={-50} r={18} fill={V3.verde} />
      </g>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario, con las dos personajes debajo. */
const Final: React.FC = () => {
  const t = useT();
  const d = 35.8;
  return (
    <g>
      <TarjetaV3 x={FIN} y={330} w={860} h={190} desde={d} radio={95} fondo={AZ} borde={AZ}>
        <path d="M-320,-48 h54 v96 l-27,-23 l-27,23 Z" fill="white" />
        <text x={40} y={34} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={96} fill="white">Guárdalo</text>
      </TarjetaV3>
      <TarjetaV3 x={FIN} y={680} w={940} h={440} desde={d + 1.0}>
        <circle cx={-370} cy={-140} r={44} fill={V3.azulClaro} />
        <text x={-370} y={-124} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={44} fill={AZ}>?</text>
        <text x={-300} y={-152} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>Comenta</text>
        <text x={-300} y={-102} fontFamily={FUENTE_V3} fontWeight={800} fontSize={52} fill={T}>¿Qué paso te cuesta más?</text>
        {[1, 2, 3].map((n, i) => {
          const k = t < d + 1.8 + i * 0.25 ? 0 : Math.min(1, interpolate(t, [d + 1.8 + i * 0.25, d + 2.05 + i * 0.25], [0, 1.08], clamp));
          return (
            <g key={n} transform={`translate(${-220 + i * 220},60) scale(${k})`}>
              <circle r={74} fill={i === 2 ? AZ : V3.azulClaro} />
              <text y={30} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={86} fill={i === 2 ? "white" : AZ}>{n}</text>
            </g>
          );
        })}
        <text x={0} y={190} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={500} fontSize={38} fill={V3.gris}>…y qué tema quieres para el próximo vídeo</text>
      </TarjetaV3>
    </g>
  );
};

const camara = (t: number) => {
  const x = tramos(t, [[0, BX], [3.8, BX], [4.6, BX + 80], [13.4, BX + 80], [14.0, BX + 110], [24.4, BX + 110], [25.4, TX], [29.4, TX], [30.4, DX], [34.8, DX], [35.8, FIN]]);
  const y = tramos(t, [[0, 760], [3.8, 760], [4.6, 800], [24.4, 800], [25.4, 820], [29.4, 820], [30.4, 880], [34.8, 880], [35.8, 820]]);
  const s = tramos(t, [[0, 0.74], [3.8, 0.76], [4.6, 0.88], [13.4, 0.89], [14.0, 0.91], [24.4, 0.92], [25.4, 0.86], [29.4, 0.88], [30.4, 0.84], [34.8, 0.86], [35.8, 0.84], [39.6, 0.86]]);
  return { x, y, s };
};

const Mundo: React.FC = () => {
  const t = useT();
  const xL = tramos(t, [[0, BX - 420], [24.6, BX - 420], [25.4, TX - 560], [29.6, TX - 560], [30.4, DX - 260], [34.8, DX - 260], [35.8, FIN - 280]]);
  const xP = tramos(t, [[0, BX + 560], [24.6, BX + 560], [25.4, TX + 560], [29.6, TX + 560], [30.4, DX + 300], [34.8, DX + 300], [35.8, FIN + 280]]);
  const anda = entre(t, [[24.6, 25.4], [29.6, 30.4], [34.8, 35.8]]);
  const habL = entre(t, [[0.4, 2.2], [7.5, 8.3], [12.0, 13.2], [17.8, 19.0], [20.0, 21.6], [28.0, 29.4], [30.6, 32.6], [37.2, 39.2]]);
  const habP = entre(t, [[2.4, 4.0], [5.4, 7.4], [9.6, 11.6], [15.0, 17.2], [23.0, 24.4], [25.8, 27.8], [32.8, 34.6]]);
  const dibuja = entre(t, [[9.6, 11.0], [14.0, 17.2], [19.6, 22.0]]);
  const brazoL = t > 35.8 ? "saludar" : dibuja ? "señalar" : entre(t, [[30.6, 34.6]]) ? "señalar" : entre(t, [[0.4, 2.2]]) ? "pensar" : t > 7.5 && t < 8.3 ? "arriba" : t > 12.0 && t < 13.0 ? "arriba" : "abajo";
  const brazoP = t > 35.8 ? "saludar" : entre(t, [[2.4, 4.0], [5.4, 7.4], [9.0, 11.6], [15.0, 16.8], [22.8, 24.2], [25.8, 28.8]]) ? "señalar" : "abajo";
  const cejasL = entre(t, [[0.4, 2.2]]) ? "duda" : t > 6.6 && t < 7.5 ? "pena" : t > 21.8 && t < 23.0 ? "sorpresa" : "normal";
  return (
    <g>
      <Aula />
      <Tablero cx={BX} cy={LY + 60} w={1020} h={960}><Construccion /></Tablero>
      <Corcho />
      <MesaProfe />
      <PortatilV3 x={DX} y={G - 330} escala={0.92} desde={30.2} foco="trazas"><EnPortatil /></PortatilV3>
      <PersonajeV3 x={xP} y={G + 40} tipo="profe" mira={-1} andando={anda} brazo={brazoP} boca={habP ? "hablando" : "sonrisa"} escala={0.98} lleva={t < 8.4 ? "carpeta" : "nada"} />
      <PersonajeV3 x={xL} y={G + 40} tipo="lucia" mira={1} andando={anda} brazo={brazoL} cejas={cejasL}
        boca={cejasL === "sorpresa" ? "o" : habL ? "hablando" : "sonrisa"} escala={0.92} lleva={dibuja ? "lapiz" : t > 30.4 && t < 35 ? "movil" : "nada"} />
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = G + 190;
  const yE = G + 330;
  const cabL = (x: number): [number, number] => [x + 40, G - 440];
  const cabP = (x: number): [number, number] => [x - 40, G - 470];
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={BX - 330} y={G - 740} texto={"¿Abatir un punto?\nNunca me sale"} desde={0.4} hasta={2.3} cola={cabL(BX - 420)} tam={44} />
      <BocadilloV3 x={BX + 320} y={G - 760} texto={"Tres pasos.\nTe lo enseño"} desde={2.4} hasta={4.0} cola={cabP(BX + 560)} tam={44} tono="azul" />
      <PildoraV3 x={BX} y={G + 290} texto="danidemiguel.com" desde={0.8} hasta={4.0} tam={58} />
      {/* error */}
      <BocadilloV3 x={BX + 300} y={G - 760} texto={"Has girado con la cota:\nse queda corto"} desde={5.4} hasta={7.4} cola={cabP(BX + 560)} tam={38} tono="rojo" />
      <BocadilloV3 x={BX - 340} y={G - 720} texto="Vale, borro" desde={7.5} hasta={8.3} cola={cabL(BX - 420)} tam={42} />
      <EtiquetaV3 x={BX} y={yE} texto="Error típico" sub="usar la cota como radio del giro" desde={4.8} hasta={8.4} tono="rojo" tam={50} />
      {/* paso 1 */}
      <PasoV3 n={1} x={BX - 470} y={yP} desde={8.6} hasta={13.2} texto="Perpendicular a α' por A'" />
      <BocadilloV3 x={BX + 330} y={G - 760} texto={"La charnela es α',\nla traza horizontal"} desde={9.2} hasta={11.4} cola={cabP(BX + 560)} tam={38} />
      <EtiquetaV3 x={BX} y={yE} texto="Corta a la charnela en M" sub="A' gira por esta recta" desde={11.0} hasta={13.2} tam={46} hacia={[BX + M[0] * K, LY + M[1] * K]} />
      <BocadilloV3 x={BX - 320} y={G - 720} texto="¡M, listo!" desde={12.0} hasta={13.2} cola={cabL(BX - 420)} tam={42} tono="azul" />
      {/* paso 2 */}
      <PasoV3 n={2} x={BX - 470} y={yP} desde={13.6} hasta={19.0} texto="Paralela con la cota" />
      <BocadilloV3 x={BX + 330} y={G - 780} texto={"La cota, la sacas\ndel alzado"} desde={15.0} hasta={17.2} cola={cabP(BX + 560)} tam={38} />
      <EtiquetaV3 x={BX + 90} y={yE} texto="Cota de A sobre la paralela" sub="de la LT a A'', llevada desde A'" desde={15.4} hasta={17.4} tono="naranja" tam={44} />
      <EtiquetaV3 x={BX + 90} y={yE} texto="M hasta esa marca = radio" sub="la hipotenusa, no la cota" desde={17.6} hasta={19.0} tam={44} />
      <BocadilloV3 x={BX - 300} y={G - 720} texto="¡Ese es el radio!" desde={17.8} hasta={19.0} cola={cabL(BX - 420)} tam={40} tono="azul" />
      {/* paso 3 */}
      <PasoV3 n={3} x={BX - 470} y={yP} desde={19.4} hasta={24.4} texto="Gira con centro en M" />
      <BocadilloV3 x={BX - 300} y={G - 720} texto={"Compás en M\ny giro..."} desde={20.0} hasta={21.6} cola={cabL(BX - 420)} tam={40} />
      <EtiquetaV3 x={BX + 90} y={yE} texto="(A) = A abatido" sub="corta a la perpendicular por A'" desde={21.9} hasta={24.4} tono="verde" tam={48} />
      <BocadilloV3 x={BX + 430} y={G - 1000} texto="¡Ahora sí!" desde={23.0} hasta={24.4} cola={cabP(BX + 560)} tam={44} tono="azul" />
      {/* truco */}
      <PildoraV3 x={TX} y={262} texto="Truco" desde={25.2} hasta={29.4} tam={48} />
      <BocadilloV3 x={TX + 360} y={G - 760} texto={"Hipotenusa\n> cateto"} desde={25.8} hasta={27.8} cola={cabP(TX + 560)} tam={42} />
      <BocadilloV3 x={TX - 340} y={G - 720} texto={"Siempre más\nlejos. ¡Anotado!"} desde={28.0} hasta={29.4} cola={cabL(TX - 560)} tam={40} tono="azul" />
      <EtiquetaV3 x={TX} y={yE} texto="(A) más lejos de la charnela" sub="que A'. Si sale más cerca, revisa la cota" desde={26.4} hasta={29.4} tono="naranja" tam={46} />
      {/* web */}
      <PildoraV3 x={DX} y={300} texto="danidemiguel.com" desde={30.2} hasta={34.8} tam={64} />
      <BocadilloV3 x={DX - 420} y={G - 860} texto={"¿Y para practicar\nen casa?"} desde={30.6} hasta={32.6} cola={cabL(DX - 260)} tam={40} />
      <BocadilloV3 x={DX + 420} y={G - 860} texto={"Modo diédrico:\ntrazas solas. Gratis"} desde={32.8} hasta={34.8} cola={cabP(DX + 300)} tam={40} tono="azul" />
      <EtiquetaV3 x={DX} y={yE} texto="Trazas automáticas" sub="y línea de tierra, para practicar" desde={31.6} hasta={34.8} tam={52} />
    </g>
  );
};

export const abatir_punto_diedrico: DefVideo = {
  id: "abatir_punto_diedrico",
  estilo: "v3",
  D: [0, 4.2, 8.4, 13.4, 19.2, 24.6, 29.6, 35.0, 39.6],
  destacar: ["abatimientos", "diédrico", "Error", "cota", "uno", "perpendicular", "charnela", "dos", "paralela", "tres", "abatido", "Truco", "danidemiguel", "Guárdalo"],
  fondo: () => "#edf5fe",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.4, "pop", 0.5], [0.8, "pop", 0.4], [2.4, "pop", 0.5],
    [3.8, "tic", 0.4], [4.8, "pop", 0.4], [5.4, "pop", 0.5], [5.6, "tic", 0.5], [7.5, "pop", 0.4], [7.8, "whoosh", 0.4],
    [8.6, "pop", 0.6], [9.2, "pop", 0.4], [9.8, "tic", 0.5], [11.0, "ding", 0.5], [12.0, "pop", 0.4],
    [13.6, "pop", 0.6], [14.0, "tic", 0.5], [15.0, "pop", 0.4], [15.2, "tic", 0.5], [16.0, "tic", 0.5], [17.6, "ding", 0.5], [17.8, "pop", 0.4],
    [19.4, "pop", 0.6], [19.8, "tic", 0.5], [20.0, "pop", 0.4], [21.8, "ding", 0.6], [23.0, "pop", 0.4],
    [24.6, "whoosh", 0.5], [25.2, "pop", 0.5], [25.8, "pop", 0.4], [26.0, "tic", 0.5], [27.0, "tic", 0.5], [28.2, "ding", 0.5],
    [29.6, "whoosh", 0.5], [30.2, "pop", 0.5], [30.6, "pop", 0.4], [31.8, "ding", 0.5], [32.8, "pop", 0.4],
    [34.8, "whoosh", 0.5], [35.8, "pop", 0.6], [36.8, "pop", 0.5], [37.6, "pop", 0.4], [37.85, "pop", 0.4], [38.1, "pop", 0.4],
  ],
  pasos: [[24.6, 25.4], [29.6, 30.4], [34.8, 35.8]],
};
