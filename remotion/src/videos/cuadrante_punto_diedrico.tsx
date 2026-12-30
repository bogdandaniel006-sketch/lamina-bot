import React from "react";
import { interpolate } from "remotion";
import { BocadilloV3, CursorV3, EtiquetaV3, FUENTE_V3, MovilV3, PasoV3, PersonajeV3, PildoraV3, TarjetaV3, V3, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// GUÍA v3 (30-dic-2026): leer un punto en diédrico (cota, alejamiento y cuadrante) en 3 pasos.
// Escenario: COCINA de casa luminosa (nevera blanca con una hoja sujeta con imanes, encimera con azulejos azul claro,
// pizarrita magnética de la lista de la compra, mesa redonda con lámpara). Personajes NUEVOS: Hugo (sudadera marino)
// le enseña a su abuela (rebeca azul, moño blanco), que pregunta y se equivoca. La web sale en un MÓVIL grande.
// Frases (diseño): 0 gancho · 4.2 error (abuela: «debajo… ¿negativo?»; en planta, debajo es delante) · 10.6 PASO 1 cota
// · 15.8 PASO 2 alejamiento · 20.6 PASO 3 cuadrantes por signos (hoja de los azulejos: perfil PH/PV + tabla) · 27.2
// truco (pizarrita: proyecciones que coinciden → segundo bisector) · 31.8 web (móvil con el modo diédrico, LT) · 37.2
// guárdalo + comenta · 41.8 cierre.
// Contenido (correcto): cota = distancia de P'' a la LT (arriba +, abajo −); alejamiento = distancia de P' a la LT
// (abajo + = delante del PV, arriba −). Cuadrantes: (+,+) I · (+,−) II · (−,−) III · (−,+) IV. Si P' y P'' coinciden,
// |cota| = |alejamiento| con signos opuestos → el punto está en el segundo bisector (cuadrantes II y IV).
const G = 1400; // suelo (pies)
const FX = 1400; // nevera (hoja de la construcción)
const SY = 690; // línea de tierra de la hoja de la nevera
const BX = 2950; // hoja pegada en los azulejos (cuadrantes)
const TX = 4400; // pizarrita de la lista de la compra (truco)
const DX = 5850; // mesa con el móvil
const FIN = 7250;
const T = V3.tinta;
const AZ = V3.azul;
const AZO = V3.azulOscuro;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const crece = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const entre = (t: number, tr: [number, number][]) => tr.some(([a, b]) => t > a && t < b);

// P en la hoja de la nevera (coordenadas locales: LT en y = 0, arriba = y negativa)
const PX = -90;
const P2Y = -210; // P''
const P1Y = 180; // P'
const MX = 40; // donde se miden cota y alejamiento

const camara = (t: number) => {
  const x = tramos(t, [[0, FX], [20.2, FX], [21.0, BX], [26.9, BX], [27.8, TX], [31.6, TX], [32.4, DX], [37.0, DX], [37.8, FIN]]);
  const y = tramos(t, [[0, 760], [3.9, 760], [4.6, 780], [10.2, 780], [10.9, 790], [20.2, 790], [21.0, 800], [26.9, 800], [27.8, 790], [31.6, 790], [32.4, 760], [37.0, 760], [37.8, 820]]);
  const s = tramos(t, [[0, 0.7], [3.9, 0.71], [4.6, 0.8], [10.2, 0.81], [10.9, 0.87], [20.2, 0.88], [21.0, 0.84], [26.9, 0.85], [27.8, 0.88], [31.6, 0.89], [32.4, 0.8], [37.0, 0.82], [37.8, 0.84], [41.8, 0.86]]);
  return { x, y, s };
};

const Txt: React.FC<{ x: number; y: number; s: string; tam?: number; color?: string; peso?: number; anchor?: "start" | "middle" | "end"; o?: number }> = ({ x, y, s, tam = 44, color = T, peso = 700, anchor = "middle", o = 1 }) =>
  o <= 0 ? null : <text x={x} y={y} textAnchor={anchor} fontFamily={FUENTE_V3} fontWeight={peso} fontSize={tam} fill={color} stroke="white" strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, o)}>{s}</text>;

const Pto: React.FC<{ x: number; y: number; k: number; color?: string }> = ({ x, y, k, color = T }) =>
  k <= 0 ? null : <circle cx={x} cy={y} r={13 * Math.min(1.15, k)} fill={color} stroke="white" strokeWidth={4} />;

const Anillo: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k <= 0 ? null : <circle cx={x} cy={y} r={30 + 10 * Math.min(1, k)} fill={V3.azulClaro} opacity={0.85} stroke={AZ} strokeWidth={4} />;

/** Flecha de medida vertical (de la LT a y1) con su texto. */
const Medida: React.FC<{ y1: number; p: number; color: string }> = ({ y1, p, color }) => {
  if (p <= 0) return null;
  const ye = y1 * p;
  const dir = Math.sign(y1);
  return (
    <g>
      <line x1={PX + 20} y1={y1} x2={MX + 20} y2={y1} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="6 8" opacity={p} />
      <line x1={MX} y1={0} x2={MX} y2={ye} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${MX - 16},${ye - dir * 22} L${MX},${ye} L${MX + 16},${ye - dir * 22}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${MX - 18},0 h36`} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** La construcción en la hoja de la nevera, en el orden de la voz. */
const HojaNevera: React.FC = () => {
  const t = useT();
  const lt = crece(t, 4.4, 5.0);
  const pt = crece(t, 5.0, 5.4);
  const menos = crece(t, 5.8, 6.2);
  const tacha = crece(t, 8.6, 9.0);
  const mas = crece(t, 9.2, 9.6);
  const a1 = crece(t, 12.0, 12.4) * (1 - crece(t, 15.4, 15.8));
  const c = crece(t, 12.4, 13.4);
  const ct = crece(t, 13.8, 14.2);
  const a2 = crece(t, 17.0, 17.4) * (1 - crece(t, 20.2, 20.6));
  const al = crece(t, 17.4, 18.4);
  const alt = crece(t, 18.8, 19.2);
  return (
    <g transform={`translate(${FX},${SY})`}>
      {/* LT */}
      <line x1={-380} y1={0} x2={-380 + 760 * lt} y2={0} stroke={T} strokeWidth={6} />
      {lt > 0.9 && <path d="M-380,14 h40 M340,14 h40" stroke={T} strokeWidth={5} />}
      <Txt x={-370} y={-26} s="alzado (PV)" tam={30} color={V3.gris} peso={600} anchor="start" o={lt} />
      <Txt x={-370} y={52} s="planta (PH)" tam={30} color={V3.gris} peso={600} anchor="start" o={lt} />
      {/* P'' y P' con su línea de referencia */}
      {pt > 0 && <line x1={PX} y1={P2Y} x2={PX} y2={P2Y + (P1Y - P2Y) * pt} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="6 9" />}
      <Anillo x={PX} y={P2Y} k={a1} />
      <Anillo x={PX} y={P1Y} k={a2} />
      <Pto x={PX} y={P2Y} k={pt} color={AZO} />
      <Pto x={PX} y={P1Y} k={pt} color={AZ} />
      <Txt x={PX - 56} y={P2Y + 14} s="P''" color={AZO} o={pt} />
      <Txt x={PX - 50} y={P1Y + 14} s="P'" color={AZ} o={pt} />
      {/* error: «−» en rojo junto a P', tachado; luego «+ delante» en verde */}
      {menos > 0 && (
        <g transform={`translate(${PX - 200},${P1Y}) scale(${menos})`} opacity={1 - mas * 0.85}>
          <circle r={40} fill="white" stroke={V3.rojo} strokeWidth={6} />
          <text y={18} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={60} fill={V3.rojo}>−</text>
          {tacha > 0 && <line x1={-46} y1={46} x2={-46 + 92 * tacha} y2={46 - 92 * tacha} stroke={V3.rojo} strokeWidth={8} strokeLinecap="round" />}
        </g>
      )}
      {mas > 0 && (
        <g transform={`translate(${PX - 200},${P1Y + 110}) scale(${mas})`}>
          <circle r={40} fill={V3.verde} />
          <text y={20} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={60} fill="white">+</text>
          <text x={0} y={92} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={34} fill={V3.verde}>delante</text>
        </g>
      )}
      {/* paso 1: cota */}
      <Medida y1={P2Y} p={c} color={AZO} />
      <Txt x={MX + 40} y={P2Y / 2 + 4} s="cota" tam={46} color={AZO} peso={800} anchor="start" o={ct} />
      <Txt x={MX + 40} y={P2Y / 2 + 56} s="arriba: +" tam={36} color={V3.gris} peso={600} anchor="start" o={ct} />
      {/* paso 2: alejamiento */}
      <Medida y1={P1Y} p={al} color={AZ} />
      <Txt x={MX + 40} y={P1Y / 2 + 4} s="alejamiento" tam={46} color={AZ} peso={800} anchor="start" o={alt} />
      <Txt x={MX + 40} y={P1Y / 2 + 56} s="abajo: +" tam={36} color={V3.gris} peso={600} anchor="start" o={alt} />
    </g>
  );
};

/** Nevera blanca de dos puertas con la hoja sujeta con imanes. */
const Nevera: React.FC = () => (
  <g>
    <rect x={FX - 520} y={-10 + 16} width={1040} height={G - 50} rx={46} fill="rgba(20,33,61,0.10)" />
    <rect x={FX - 520} y={-10} width={1040} height={G - 50} rx={46} fill="white" stroke={V3.linea} strokeWidth={5} />
    <line x1={FX - 520} y1={330} x2={FX + 520} y2={330} stroke={V3.linea} strokeWidth={6} />
    <rect x={FX - 490} y={90} width={22} height={170} rx={11} fill={V3.azulMedio} />
    <rect x={FX - 490} y={400} width={22} height={300} rx={11} fill={V3.azulMedio} />
    <rect x={FX - 480} y={G - 70} width={960} height={26} rx={10} fill="#dbe6f2" />
    {/* hoja */}
    <rect x={FX - 430} y={SY - 320 + 10} width={860} height={660} rx={8} fill="rgba(20,33,61,0.08)" />
    <rect x={FX - 430} y={SY - 320} width={860} height={660} rx={8} fill="white" stroke="#e4ebf3" strokeWidth={3} />
    {Array.from({ length: 10 }, (_, i) => <line key={i} x1={FX - 430} y1={SY - 300 + i * 66} x2={FX + 430} y2={SY - 300 + i * 66} stroke="#eef3f9" strokeWidth={3} />)}
    {[[-400, -296], [400, -296], [-400, 316], [400, 316]].map(([dx, dy], i) => (
      <g key={i}><circle cx={FX + dx} cy={SY + dy + 5} r={24} fill="rgba(20,33,61,0.12)" /><circle cx={FX + dx} cy={SY + dy} r={24} fill={i % 2 ? AZ : AZO} /><circle cx={FX + dx - 7} cy={SY + dy - 7} r={7} fill="white" opacity={0.5} /></g>
    ))}
    {/* imanes decorativos en el congelador */}
    <g transform={`translate(${FX + 300},170)`}><rect x={-70} y={-50} width={140} height={100} rx={16} fill={V3.azulClaro} /><path d="M-40,20 L0,-28 L40,20 Z" fill={AZ} /></g>
    <circle cx={FX - 200} cy={140} r={30} fill={V3.azulMedio} />
  </g>
);

/** Hoja de los azulejos: perfil con PH y PV y los cuatro cuadrantes + tabla de signos. */
const HojaCuadrantes: React.FC = () => {
  const t = useT();
  const cx = BX - 230, cy = 650, L = 250;
  const cruz = crece(t, 20.8, 21.4);
  const pP = crece(t, 22.4, 22.8);
  const cuad: [string, number, number, number][] = [["I", 1, -1, 21.6], ["III", -1, 1, 23.2], ["II", -1, -1, 24.8], ["IV", 1, 1, 26.0]];
  const filas: [string, string, string, number][] = [["+", "+", "I", 21.6], ["−", "−", "III", 23.2], ["+", "−", "II", 24.8], ["−", "+", "IV", 26.0]];
  return (
    <g>
      <rect x={BX - 520} y={290 + 10} width={1040} height={720} rx={8} fill="rgba(20,33,61,0.08)" />
      <rect x={BX - 520} y={290} width={1040} height={720} rx={8} fill="white" stroke="#e4ebf3" strokeWidth={3} />
      {[[-480, 300], [480, 300]].map(([dx, y], i) => <rect key={i} x={BX + dx - 60} y={y - 26} width={120} height={44} rx={6} fill="#cfe5fb" opacity={0.9} transform={`rotate(${i ? 8 : -8} ${BX + dx} ${y})`} />)}
      <Txt x={BX - 490} y={345} s="de perfil" tam={32} color={V3.gris} peso={600} anchor="start" o={cruz} />
      {cruz > 0 && (
        <g>
          <line x1={cx} y1={cy - L * cruz} x2={cx} y2={cy + L * cruz} stroke={T} strokeWidth={6} strokeLinecap="round" />
          <line x1={cx - L * cruz} y1={cy} x2={cx + L * cruz} y2={cy} stroke={T} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      <Txt x={cx + 34} y={cy - L + 30} s="PV" tam={34} color={V3.gris} anchor="start" o={cruz} />
      <Txt x={cx - L + 10} y={cy - 18} s="PH" tam={34} color={V3.gris} anchor="start" o={cruz} />
      <Txt x={cx} y={cy - L - 18} s="arriba" tam={30} color={V3.gris} peso={600} o={cruz} />
      <Txt x={cx} y={cy + L + 46} s="abajo" tam={30} color={V3.gris} peso={600} o={cruz} />
      <Txt x={cx + L + 12} y={cy + 58} s="delante" tam={30} color={V3.gris} peso={600} anchor="end" o={cruz} />
      <Txt x={cx - L - 12} y={cy + 58} s="detrás" tam={30} color={V3.gris} peso={600} anchor="start" o={cruz} />
      {cuad.map(([n, sx, sy, d]) => {
        const k = crece(t, d, d + 0.3);
        if (k <= 0) return null;
        const on = t > d && t < d + 1.4;
        return (
          <g key={n} transform={`translate(${cx + sx * 125},${cy + sy * 125}) scale(${(on ? 1.12 : 1) * k})`}>
            <circle r={54} fill={on ? AZ : V3.azulClaro} />
            <text y={18} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={50} fill={on ? "white" : AZ}>{n}</text>
          </g>
        );
      })}
      <Pto x={cx + 190} y={cy - 70} k={pP} color={AZO} />
      <Txt x={cx + 190} y={cy - 96} s="P" tam={38} color={AZO} o={pP} />
      {/* tabla de signos */}
      <Txt x={BX + 150} y={420} s="cota" tam={34} color={AZO} peso={800} o={cruz} />
      <Txt x={BX + 280} y={420} s="alej." tam={34} color={AZ} peso={800} o={cruz} />
      {cruz > 0 && <line x1={BX + 90} y1={440} x2={BX + 470} y2={440} stroke={V3.linea} strokeWidth={4} />}
      {filas.map(([c, a, q, d], i) => {
        const k = crece(t, d, d + 0.35);
        if (k <= 0) return null;
        const y = 520 + i * 110;
        const on = t > d && t < d + 1.4;
        return (
          <g key={q} opacity={k} transform={`translate(0,${(1 - k) * 20})`}>
            {on && <rect x={BX + 90} y={y - 60} width={390} height={84} rx={20} fill={V3.azulClaro} />}
            <text x={BX + 150} y={y} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={58} fill={c === "+" ? V3.verde : V3.rojo}>{c}</text>
            <text x={BX + 280} y={y} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={58} fill={a === "+" ? V3.verde : V3.rojo}>{a}</text>
            <text x={BX + 350} y={y - 4} fontFamily={FUENTE_V3} fontWeight={700} fontSize={44} fill={V3.gris}>→</text>
            <text x={BX + 470} y={y} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={800} fontSize={58} fill={AZ}>{q}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Pizarrita magnética de la lista de la compra: dos puntos con las proyecciones juntas (segundo bisector). */
const Pizarrita: React.FC = () => {
  const t = useT();
  const cy = 640, ly = 680;
  const lt = crece(t, 27.8, 28.3);
  const q = crece(t, 28.4, 28.8);
  const r = crece(t, 29.4, 29.8);
  const chips = crece(t, 30.4, 30.8);
  return (
    <g>
      <rect x={TX - 440} y={cy - 320 + 14} width={880} height={620} rx={28} fill="rgba(20,33,61,0.10)" />
      <rect x={TX - 440} y={cy - 320} width={880} height={620} rx={28} fill={AZO} />
      <rect x={TX - 418} y={cy - 298} width={836} height={576} rx={14} fill="white" />
      <rect x={TX - 120} y={cy + 300} width={240} height={20} rx={10} fill={V3.azulMedio} />
      {/* lista de la compra, apartada */}
      <text x={TX - 390} y={cy - 240} fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={V3.gris}>Lista: leche · pan · fruta</text>
      <line x1={TX - 395} y1={cy - 250} x2={TX + 0} y2={cy - 250} stroke={V3.gris} strokeWidth={3} opacity={0.6} />
      <circle cx={TX + 360} cy={cy - 260} r={22} fill={AZ} />
      {/* LT */}
      <line x1={TX - 360} y1={ly} x2={TX - 360 + 720 * lt} y2={ly} stroke={T} strokeWidth={6} />
      {/* Q: Q'' y Q' en el mismo sitio, encima de la LT */}
      {q > 0 && (
        <g>
          <line x1={TX - 160} y1={ly - 130} x2={TX - 160} y2={ly} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="6 9" opacity={q} />
          <circle cx={TX - 160} cy={ly - 130} r={34 * q} fill="none" stroke={AZ} strokeWidth={4} />
          <circle cx={TX - 160} cy={ly - 130} r={13 * q} fill={AZO} stroke="white" strokeWidth={4} />
        </g>
      )}
      <Txt x={TX - 160} y={ly - 190} s="Q'' = Q'" color={AZO} o={q} />
      {/* R: R'' y R' juntas, debajo de la LT */}
      {r > 0 && (
        <g>
          <line x1={TX + 170} y1={ly} x2={TX + 170} y2={ly + 120} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="6 9" opacity={r} />
          <circle cx={TX + 170} cy={ly + 120} r={34 * r} fill="none" stroke={AZ} strokeWidth={4} />
          <circle cx={TX + 170} cy={ly + 120} r={13 * r} fill={AZO} stroke="white" strokeWidth={4} />
        </g>
      )}
      <Txt x={TX + 170} y={ly + 200} s="R'' = R'" color={AZO} o={r} />
      {chips > 0 && (
        <g opacity={chips}>
          <rect x={TX - 250} y={ly - 110} width={64} height={44} rx={22} fill={V3.naranja} transform={`translate(-30,0)`} />
          <text x={TX - 248} y={ly - 77} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={28} fill="white">II</text>
          <rect x={TX + 230} y={ly + 98} width={64} height={44} rx={22} fill={V3.naranja} />
          <text x={TX + 262} y={ly + 131} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={28} fill="white">IV</text>
        </g>
      )}
    </g>
  );
};

/** Pantalla del móvil con el modo diédrico (esquema): la línea de tierra sale sola. Coordenadas 600 x 1200. */
const PantallaMovil: React.FC = () => {
  const t = useT();
  const lt = crece(t, 33.2, 34.0);
  const nom = crece(t, 34.0, 34.4);
  const pts = crece(t, 34.8, 35.3);
  const clic = interpolate(t, [32.8, 33.3], [0, 1], clamp);
  return (
    <g>
      <rect x={40} y={60} width={520} height={60} rx={30} fill={V3.azulClaro} />
      <text x={300} y={101} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={AZ}>danidemiguel.com</text>
      <line x1={0} y1={150} x2={600} y2={150} stroke={V3.linea} strokeWidth={3} />
      <text x={40} y={210} fontFamily={FUENTE_V3} fontWeight={800} fontSize={38} fill={T}>Lámina</text>
      <rect x={270} y={176} width={290} height={50} rx={14} fill={V3.azulClaro} />
      <text x={415} y={211} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={28} fill={AZ}>Modo diédrico</text>
      <rect x={30} y={260} width={540} height={700} rx={16} fill="#f8fbff" stroke={V3.linea} strokeWidth={3} />
      <line x1={60} y1={600} x2={60 + 480 * lt} y2={600} stroke={T} strokeWidth={6} />
      {nom > 0 && (
        <g opacity={nom}>
          <rect x={470} y={548} width={70} height={40} rx={10} fill={V3.azulClaro} />
          <text x={505} y={577} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={26} fill={AZ}>LT</text>
        </g>
      )}
      {pts > 0 && (
        <g opacity={pts}>
          <line x1={240} y1={480} x2={240} y2={700} stroke="#c3ccd9" strokeWidth={3} strokeDasharray="5 7" />
          <circle cx={240} cy={480} r={11} fill={AZO} />
          <circle cx={240} cy={700} r={11} fill={AZ} />
          <text x={210} y={470} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={AZO}>P''</text>
          <text x={210} y={720} textAnchor="end" fontFamily={FUENTE_V3} fontWeight={700} fontSize={30} fill={AZ}>P'</text>
        </g>
      )}
      {([["LT", 110], ["Nombres", 270], ["Trazas", 450]] as [string, number][]).map(([s, x], i) => {
        const on = i === 0;
        const w = s.length * 16 + 44;
        return (
          <g key={s} transform={`translate(${x},1040) scale(${on ? 1.1 + 0.05 * Math.sin(t * 6) : 1})`}>
            <rect x={-w / 2} y={-26} width={w} height={52} rx={26} fill={on ? AZ : V3.azulClaro} />
            <text y={10} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={700} fontSize={26} fill={on ? "white" : AZ}>{s}</text>
          </g>
        );
      })}
      {t > 32.4 && t < 34.0 && <CursorV3 x={120} y={1050} clic={clic} escala={1.2} />}
    </g>
  );
};

/** Ventana de la cocina con cortina corta y cielo claro. */
const Ventana: React.FC<{ x: number; w?: number }> = ({ x, w = 520 }) => {
  const t = useT();
  return (
    <g>
      <rect x={x - w / 2} y={-80} width={w} height={620} rx={22} fill="white" />
      <clipPath id={`vc${x}`}><rect x={x - w / 2 + 22} y={-58} width={w - 44} height={576} rx={12} /></clipPath>
      <g clipPath={`url(#vc${x})`}>
        <rect x={x - w / 2} y={-58} width={w} height={576} fill="#cfe8fd" />
        {[0, 1].map((i) => {
          const cx = x - w / 2 - 80 + ((t * 16 + i * 300 + x) % (w + 160));
          return <g key={i} fill="white"><ellipse cx={cx} cy={60 + i * 200} rx={80} ry={30} /><ellipse cx={cx + 44} cy={42 + i * 200} rx={52} ry={34} /></g>;
        })}
        <path d={`M${x - w / 2},460 q${w * 0.25},-80 ${w * 0.5},-14 q${w * 0.25},-60 ${w * 0.5},12 v120 h${-w} Z`} fill="#a9d3f7" />
      </g>
      <rect x={x - 8} y={-58} width={16} height={576} fill="white" />
      <path d={`M${x - w / 2 + 10},-70 h${w - 20} v70 q${-(w - 20) / 4},30 ${-(w - 20) / 2},0 q${-(w - 20) / 4},30 ${-(w - 20) / 2},0 Z`} fill={V3.azulClaro} stroke="#cfe0f3" strokeWidth={3} />
      <rect x={x - w / 2 - 30} y={540} width={w + 60} height={28} rx={10} fill="white" />
    </g>
  );
};

/** Planta en maceta azul. */
const Planta: React.FC<{ x: number; y?: number; e?: number }> = ({ x, y = G, e = 1 }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y}) scale(${e})`}>
      <g transform={`rotate(${Math.sin(t * 1.2 + x) * 2})`}>
        {[-40, -15, 10, 35].map((a, i) => <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 110} cy={-240 - Math.cos((a * Math.PI) / 180) * 50} rx={34} ry={100} fill={i % 2 ? "#5fb8a5" : "#7cc9b4"} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 110} ${-240})`} />)}
      </g>
      <path d="M-80,-170 L80,-170 L64,0 L-64,0 Z" fill={AZ} />
      <rect x={-90} y={-188} width={180} height={30} rx={12} fill={AZO} />
    </g>
  );
};

/** Escenario: cocina luminosa en blanco y azul. */
const Cocina: React.FC = () => (
  <g>
    <rect x={-1400} y={-1700} width={10400} height={G + 1700} fill="#eef6fe" />
    {/* azulejos de la encimera */}
    <rect x={2050} y={260} width={3050} height={G - 330 - 260} fill="#e2f0fd" />
    {Array.from({ length: 30 }, (_, i) => <line key={`v${i}`} x1={2050 + i * 105} y1={260} x2={2050 + i * 105} y2={G - 330} stroke="#d3e6f9" strokeWidth={4} />)}
    {Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1={2050} y1={260 + i * 105} x2={5100} y2={260 + i * 105} stroke="#d3e6f9" strokeWidth={4} />)}
    {/* armarios altos */}
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i}>
        <rect x={2070 + i * 505} y={-420} width={490} height={640} rx={16} fill="white" stroke={V3.linea} strokeWidth={4} />
        <rect x={2070 + i * 505 + (i % 2 ? 40 : 430)} y={120} width={20} height={80} rx={10} fill={V3.azulMedio} />
      </g>
    ))}
    {/* encimera y muebles bajos */}
    <rect x={2030} y={G - 330} width={3090} height={40} rx={10} fill="white" stroke={V3.linea} strokeWidth={4} />
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i}>
        <rect x={2060 + i * 505} y={G - 285} width={490} height={225} rx={12} fill="white" stroke={V3.linea} strokeWidth={4} />
        <rect x={2060 + i * 505 + 175} y={G - 260} width={140} height={16} rx={8} fill={V3.azulMedio} />
      </g>
    ))}
    {/* cosas en la encimera */}
    <g transform={`translate(${BX + 700},${G - 330})`}><rect x={-50} y={-110} width={100} height={110} rx={18} fill={AZ} /><path d="M50,-86 q40,0 40,30 q0,30 -40,30" fill="none" stroke={AZ} strokeWidth={12} /></g>
    <g transform={`translate(${TX - 620},${G - 330})`}><rect x={-34} y={-200} width={68} height={200} rx={14} fill="white" stroke={V3.linea} strokeWidth={4} /><rect x={-34} y={-140} width={68} height={50} fill={V3.azulClaro} /></g>
    <Planta x={TX + 640} y={G - 330} e={0.7} />
    <Ventana x={300} />
    <Ventana x={DX} w={760} />
    <Ventana x={FIN} w={640} />
    {/* reloj */}
    <g transform={`translate(${DX + 640},120)`}><circle r={70} fill="white" stroke={AZ} strokeWidth={10} /><path d="M0,0 V-44 M0,0 L30,16" stroke={T} strokeWidth={7} strokeLinecap="round" /></g>
    {/* suelo */}
    <rect x={-1400} y={G - 60} width={10400} height={1700} fill="#dbe8f5" />
    {Array.from({ length: 52 }, (_, i) => <line key={i} x1={-1400 + i * 200} y1={G - 60} x2={-1400 + i * 200 - 300} y2={G + 1600} stroke="#cfdfef" strokeWidth={4} />)}
    <rect x={-1400} y={G - 60} width={10400} height={10} fill="#c3d6ea" />
    <Planta x={FX - 900} />
    <Planta x={FIN + 760} />
  </g>
);

/** Mesa redonda de la cocina con lámpara colgante y frutero. */
const Mesa: React.FC = () => (
  <g>
    <line x1={DX} y1={-800} x2={DX} y2={-40} stroke="#b9c7d8" strokeWidth={6} />
    <path d={`M${DX - 130},40 Q${DX},-90 ${DX + 130},40 Z`} fill={AZ} />
    <rect x={DX - 520} y={G - 330} width={1040} height={34} rx={17} fill="white" stroke={V3.linea} strokeWidth={4} />
    <rect x={DX - 26} y={G - 300} width={52} height={230} fill="#b9c7d8" />
    <rect x={DX - 160} y={G - 80} width={320} height={22} rx={11} fill="#b9c7d8" />
    <g transform={`translate(${DX + 330},${G - 330})`}>
      <path d="M-90,-10 Q0,40 90,-10 Z" fill="white" stroke={V3.linea} strokeWidth={4} />
      <circle cx={-30} cy={-40} r={34} fill="#ff9f43" /><circle cx={28} cy={-44} r={32} fill="#7cc9b4" /><circle cx={0} cy={-80} r={30} fill="#ffd43b" />
    </g>
  </g>
);

/** Título del segundo 0: tarjeta tipo nota sujeta a la nevera con un imán grande. */
const Titulo: React.FC = () => {
  const t = useT();
  const sal = interpolate(t, [3.7, 4.2], [1, 0], clamp);
  const p = usePop(0, 13);
  if (sal <= 0) return null;
  return (
    <g opacity={sal} transform={`translate(${FX},560) rotate(${-2 * p}) scale(${0.85 + 0.15 * p})`}>
      <rect x={-680} y={-300} width={1360} height={600} rx={40} fill="rgba(20,33,61,0.14)" transform="translate(0,18)" />
      <rect x={-680} y={-300} width={1360} height={600} rx={40} fill="white" stroke={V3.linea} strokeWidth={4} />
      <rect x={-680} y={-300} width={1360} height={30} rx={15} fill={AZ} />
      <circle cx={0} cy={-300} r={46} fill={AZO} /><circle cx={-12} cy={-312} r={12} fill="white" opacity={0.5} />
      <rect x={-140} y={-220} width={280} height={66} rx={33} fill={V3.azulClaro} />
      <text x={0} y={-174} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={42} fill={AZ}>DIÉDRICO</text>
      <text x={0} y={-10} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={160} letterSpacing={-4} fill={T}>Lee un punto</text>
      <text x={0} y={100} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={600} fontSize={58} fill={V3.gris}>cota · alejamiento · cuadrante</text>
      <rect x={-170} y={150} width={340} height={84} rx={42} fill={AZ} />
      <text x={0} y={207} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={50} fill="white">en 3 pasos</text>
    </g>
  );
};

/** Final: «Guárdalo» + tarjeta de comentario. */
const Final: React.FC = () => {
  const t = useT();
  const d = 37.8;
  return (
    <g>
      <TarjetaV3 x={FIN} y={300} w={860} h={190} desde={d} radio={95} fondo={AZ} borde={AZ}>
        <path d="M-320,-48 h54 v96 l-27,-23 l-27,23 Z" fill="white" />
        <text x={40} y={34} textAnchor="middle" fontFamily={FUENTE_V3} fontWeight={800} fontSize={96} fill="white">Guárdalo</text>
      </TarjetaV3>
      <TarjetaV3 x={FIN} y={650} w={940} h={440} desde={d + 1.0}>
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

const Mundo: React.FC = () => {
  const t = useT();
  const xH = tramos(t, [[0, FX - 560], [20.2, FX - 560], [21.0, BX - 640], [26.9, BX - 640], [27.8, TX - 600], [31.6, TX - 600], [32.4, DX - 640], [37.0, DX - 640], [37.8, FIN - 300]]);
  const xA = tramos(t, [[0, FX + 560], [20.2, FX + 560], [21.0, BX + 640], [26.9, BX + 640], [27.8, TX + 600], [31.6, TX + 600], [32.4, DX + 640], [37.0, DX + 640], [37.8, FIN + 300]]);
  const anda = entre(t, [[20.2, 21.0], [26.9, 27.8], [31.6, 32.4], [37.0, 37.8]]);
  const habH = entre(t, [[2.4, 4.0], [8.6, 10.4], [12.2, 15.2], [17.2, 20.0], [22.2, 24.4], [29.8, 31.4], [32.6, 35.2], [36.2, 37.0], [38.6, 41.0]]);
  const habA = entre(t, [[0.4, 2.2], [5.6, 8.4], [15.0, 15.7], [20.0, 20.4], [25.6, 26.9], [28.2, 29.6], [35.4, 36.2]]);
  const brazoH = t > 37.8 ? "saludar" : entre(t, [[2.4, 4.0], [8.6, 10.4], [12.0, 15.2], [17.0, 20.0], [21.4, 27.0], [28.2, 31.4]]) ? "señalar" : "abajo";
  const brazoA = t > 37.8 ? "saludar" : entre(t, [[0.4, 2.2], [28.2, 29.6]]) ? "señalar" : entre(t, [[5.6, 8.4], [35.4, 36.2]]) ? "pensar" : entre(t, [[20.0, 20.4], [25.6, 26.9]]) ? "arriba" : "abajo";
  const cejasA = entre(t, [[5.6, 8.4], [35.4, 36.2]]) ? "duda" : entre(t, [[8.6, 9.6], [28.2, 29.6]]) ? "sorpresa" : "normal";
  return (
    <g>
      <Cocina />
      <Nevera />
      <HojaNevera />
      <HojaCuadrantes />
      <Pizarrita />
      <Mesa />
      <PersonajeV3 x={xA} y={G + 40} tipo="abuela" mira={-1} andando={anda} brazo={brazoA} cejas={cejasA}
        boca={cejasA === "sorpresa" ? "o" : habA ? "hablando" : "sonrisa"} escala={0.92} />
      <PersonajeV3 x={xH} y={G + 40} tipo="hugo" mira={1} andando={anda} brazo={brazoH} boca={habH ? "hablando" : "sonrisa"} escala={0.95}
        lleva={t > 31.6 && t < 37.0 ? "movil" : t > 10.6 && t < 27.0 ? "lapiz" : "nada"} />
      {t > 32.0 && (
        <g opacity={crece(t, 32.0, 32.5) * (1 - crece(t, 37.0, 37.4))} transform={`translate(0,${(1 - crece(t, 32.0, 32.5)) * 60})`}>
          <MovilV3 x={DX} y={640} escala={0.7}><PantallaMovil /></MovilV3>
        </g>
      )}
      <Titulo />
      <Rotulos />
      <Final />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const yP = G + 160;
  const yE = G + 320;
  const cabH = (x: number): [number, number] => [x + 40, G - 460];
  const cabA = (x: number): [number, number] => [x - 40, G - 450];
  return (
    <g>
      {/* gancho */}
      <BocadilloV3 x={FX + 260} y={1010} texto={"Hugo, ¿cómo se lee\neste punto?"} desde={0.4} hasta={2.3} cola={cabA(FX + 560)} tam={42} />
      <BocadilloV3 x={FX - 300} y={1040} texto={"Tres pasos, abuela"} desde={2.4} hasta={4.0} cola={cabH(FX - 560)} tam={42} tono="azul" />
      <PildoraV3 x={FX} y={G + 300} texto="danidemiguel.com" desde={0.8} hasta={4.0} tam={58} />
      {/* error */}
      <BocadilloV3 x={FX + 290} y={230} texto={"P' está debajo...\n¿negativo?"} desde={5.6} hasta={8.5} cola={cabA(FX + 560)} tam={40} tono="rojo" />
      <BocadilloV3 x={FX - 290} y={230} texto={"En planta, debajo\nes DELANTE: +"} desde={8.6} hasta={10.4} cola={cabH(FX - 560)} tam={40} tono="azul" />
      <EtiquetaV3 x={FX} y={yE} texto="Error típico" sub="debajo de la LT no siempre es negativo" desde={4.8} hasta={10.4} tono="rojo" tam={50} />
      {/* paso 1 */}
      <PasoV3 n={1} x={FX - 530} y={yP} desde={10.8} hasta={15.6} texto="Cota: de P'' a la LT" />
      <BocadilloV3 x={FX - 290} y={240} texto="Mide de P'' a la LT" desde={12.2} hasta={15.2} cola={cabH(FX - 560)} tam={40} />
      <EtiquetaV3 x={FX} y={yE} texto="Arriba de la LT: cota +" sub="abajo: cota −" desde={13.8} hasta={15.6} tono="verde" tam={46} />
      <BocadilloV3 x={FX + 300} y={240} texto="Fácil" desde={15.0} hasta={15.8} cola={cabA(FX + 560)} tam={40} />
      {/* paso 2 */}
      <PasoV3 n={2} x={FX - 530} y={yP} desde={16.0} hasta={20.4} texto="Alejamiento: de P' a la LT" />
      <BocadilloV3 x={FX - 290} y={240} texto="Ahora de P' a la LT" desde={17.2} hasta={20.0} cola={cabH(FX - 560)} tam={40} />
      <EtiquetaV3 x={FX} y={yE} texto="Abajo de la LT: alejamiento +" sub="delante del plano vertical; arriba: −" desde={18.8} hasta={20.4} tono="verde" tam={44} />
      <BocadilloV3 x={FX + 300} y={240} texto="¡Positivo!" desde={20.0} hasta={20.5} cola={cabA(FX + 560)} tam={40} tono="azul" />
      {/* paso 3 */}
      <PasoV3 n={3} x={BX - 620} y={yP} desde={20.9} hasta={26.9} texto="Los signos: el cuadrante" />
      <BocadilloV3 x={BX - 390} y={265} texto={"Tu P: + y +\n→ primer cuadrante"} desde={22.2} hasta={24.4} cola={cabH(BX - 640)} tam={38} />
      <EtiquetaV3 x={BX} y={yE} texto="Mezclados: manda la cota" sub="cota + → II · cota − → IV" desde={24.6} hasta={26.9} tono="azul" tam={46} />
      <BocadilloV3 x={BX + 390} y={265} texto="¡Como un mapa!" desde={25.6} hasta={26.9} cola={cabA(BX + 640)} tam={40} tono="azul" />
      {/* truco */}
      <PildoraV3 x={TX} y={G + 170} texto="Truco" desde={27.6} hasta={31.6} tam={48} />
      <BocadilloV3 x={TX + 400} y={260} texto={"¡Aquí están\njuntas!"} desde={28.2} hasta={29.6} cola={cabA(TX + 600)} tam={40} />
      <BocadilloV3 x={TX - 400} y={260} texto={"Segundo\nbisector"} desde={29.8} hasta={31.5} cola={cabH(TX - 600)} tam={42} tono="azul" />
      <EtiquetaV3 x={TX} y={yE} texto="Proyecciones que coinciden" sub="punto del segundo bisector (II o IV)" desde={28.8} hasta={31.6} tono="naranja" tam={46} />
      {/* web */}
      <PildoraV3 x={DX} y={G + 140} texto="danidemiguel.com" desde={32.2} hasta={37.0} tam={64} />
      <BocadilloV3 x={DX - 460} y={260} texto={"Lo practico\naquí, mira"} desde={32.6} hasta={35.2} cola={cabH(DX - 640)} tam={40} tono="azul" />
      <BocadilloV3 x={DX + 470} y={260} texto="¿Y es gratis?" desde={35.4} hasta={36.2} cola={cabA(DX + 640)} tam={40} />
      <BocadilloV3 x={DX - 460} y={260} texto="Sí, gratis" desde={36.2} hasta={37.0} cola={cabH(DX - 640)} tam={40} tono="azul" />
      <EtiquetaV3 x={DX} y={yE} texto="Modo diédrico: LT automática" sub="para practicar a mano lo de hoy" desde={33.0} hasta={37.0} tam={48} />
    </g>
  );
};

export const cuadrante_punto_diedrico: DefVideo = {
  id: "cuadrante_punto_diedrico",
  estilo: "v3",
  D: [0, 4.2, 10.6, 15.8, 20.6, 27.2, 31.8, 37.2, 41.8],
  destacar: ["diédrico", "Error", "negativo", "delante", "uno", "cota", "dos", "alejamiento", "tres", "cuadrante", "Truco", "bisector", "danidemiguel", "Guárdalo"],
  fondo: () => "#eef6fe",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh", 0.5], [0.4, "pop", 0.5], [0.8, "pop", 0.4], [2.4, "pop", 0.5],
    [4.4, "tic", 0.5], [5.0, "pop", 0.4], [5.6, "pop", 0.5], [5.8, "tic", 0.5], [8.6, "pop", 0.5], [9.2, "ding", 0.5],
    [10.8, "pop", 0.6], [12.0, "pop", 0.4], [12.4, "tic", 0.5], [13.8, "ding", 0.5], [15.0, "pop", 0.4],
    [16.0, "pop", 0.6], [17.0, "pop", 0.4], [17.4, "tic", 0.5], [18.8, "ding", 0.5], [20.0, "pop", 0.4],
    [20.2, "whoosh", 0.5], [20.9, "pop", 0.6], [21.6, "ding", 0.5], [22.2, "pop", 0.4], [23.2, "ding", 0.5], [24.8, "ding", 0.5], [25.6, "pop", 0.4], [26.0, "ding", 0.5],
    [26.9, "whoosh", 0.5], [27.6, "pop", 0.5], [28.2, "pop", 0.5], [28.4, "tic", 0.5], [29.4, "tic", 0.5], [29.8, "pop", 0.5], [30.4, "ding", 0.5],
    [31.6, "whoosh", 0.5], [32.2, "pop", 0.5], [32.6, "pop", 0.4], [33.0, "tic", 0.5], [34.0, "ding", 0.5], [35.4, "pop", 0.4], [36.2, "pop", 0.4],
    [37.0, "whoosh", 0.5], [37.8, "pop", 0.6], [38.8, "pop", 0.5], [39.6, "pop", 0.4], [39.85, "pop", 0.4], [40.1, "pop", 0.4],
  ],
  pasos: [[20.2, 21.0], [26.9, 27.8], [31.6, 32.4], [37.0, 37.8]],
};
