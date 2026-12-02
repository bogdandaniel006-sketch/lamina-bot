import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho esfera · 3.4 Adriano, casi 1.900 años · 8 cúpula 43 m = altura 43 m
// 13.2 la esfera encaja · 18 hormigón más ligero arriba (piedra pómez) · 23.2 casetones · 28 óculo y lluvia
// 33 mayor cúpula de hormigón sin armar · 36.8 cierre
const G = 1400;
const PX = 1300; // centro de la rotonda
const R = 380; // radio interior (43 m)
const CY = G - R; // centro de la esfera / arranque de la cúpula
const W = 70; // grosor del muro
const OC = 80; // medio óculo
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const corte = (t: number) => interpolate(t, [8.4, 9.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const lluvia = (t: number) => interpolate(t, [30.3, 30.8, 33.6, 34.2], [0, 1, 1, 0], clamp);
const PHI_OC = (Math.acos(OC / R) * 180) / Math.PI; // ángulo (desde la horizontal) donde se abre el óculo
const grosor = (phi: number) => W - ((W - 26) * phi) / 90;

const camara = (t: number) => {
  const x = tramos(t, [[0, 1250], [3.2, 1250], [4.2, 760], [7.8, 760], [8.6, 1300], [13.0, 1300], [17.8, 1300], [18.6, 1660], [22.8, 1660], [23.6, 1300], [27.8, 1300], [33.0, 1300], [33.8, 1250]]);
  const s = tramos(t, [[0, 0.6], [3.2, 0.64], [4.2, 0.9], [7.8, 0.92], [8.6, 0.66], [13.0, 0.68], [13.6, 0.74], [17.8, 0.76], [18.6, 0.9], [22.8, 0.92], [23.6, 0.84], [27.8, 0.86], [28.6, 0.92], [32.8, 0.92], [33.8, 0.6], [36.8, 0.63]]);
  // en el óculo la cámara sube un poco para ver la nube
  const sube = interpolate(t, [28.0, 28.8, 32.6, 33.4], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { x, s, y: G - (1390 - 960) / s - sube * 150 };
};

/** Punto de la cúpula (lado = 1 derecha, -1 izquierda) a un ángulo phi (grados desde la horizontal) y radio r. */
const pt = (lado: number, phi: number, r: number) => {
  const a = (phi * Math.PI) / 180;
  return [PX + lado * r * Math.cos(a), CY - r * Math.sin(a)] as [number, number];
};

/** Tira de la cúpula seccionada entre dos ángulos (hormigón cortado). */
const tira = (lado: number, p0: number, p1: number) => {
  const pasos = 10;
  const a: string[] = [];
  for (let i = 0; i <= pasos; i++) { const p = p0 + ((p1 - p0) * i) / pasos; const [x, y] = pt(lado, p, R); a.push(`${x},${y}`); }
  for (let i = pasos; i >= 0; i--) { const p = p0 + ((p1 - p0) * i) / pasos; const [x, y] = pt(lado, p, R + grosor(p)); a.push(`${x},${y}`); }
  return `M${a.join(" L")} Z`;
};

const BANDAS = [
  [0, 22, "#6f6a72"], [22, 44, "#948a84"], [44, 64, "#b9ab95"], [64, PHI_OC, "#efe1bf"],
] as const;

/** Interior (fondo de la rotonda): pared con hornacinas, cúpula con casetones, suelo. */
const Interior: React.FC = () => {
  const t = useT();
  const c = corte(t);
  if (c <= 0) return null;
  const anillos = [12, 26, 40, 54, 66];
  return (
    <g opacity={c}>
      {/* fondo del interior */}
      <path d={`M${PX - R},${G} L${PX - R},${CY} A${R},${R} 0 0 1 ${PX + R},${CY} L${PX + R},${G} Z`} fill="#ead9b8" />
      <path d={`M${PX - R},${CY} A${R},${R} 0 0 1 ${PX + R},${CY} Z`} fill="#e2cfaa" />
      {/* casetones: aparecen anillo a anillo */}
      {anillos.map((phi, k) => {
        const p = interpolate(t, [23.6 + k * 0.4, 24.0 + k * 0.4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
        if (p <= 0) return null;
        const y = CY - R * Math.sin((phi * Math.PI) / 180) - 6;
        const hw = R * Math.cos((phi * Math.PI) / 180) - 26;
        const n = Math.max(3, Math.round(hw / 34));
        const lado = Math.min(44, ((hw * 2) / n) * 0.62) * (1 - phi / 140);
        return Array.from({ length: n }, (_, i) => {
          const x = PX - hw + ((i + 0.5) * hw * 2) / n;
          const esc = Math.cos(((x - PX) / (hw + 30)) * (Math.PI / 2)) * 0.6 + 0.4;
          return (
            <g key={`${k}-${i}`} transform={`translate(${x},${y}) scale(${p * esc},${p})`}>
              <rect x={-lado / 2} y={-lado / 2} width={lado} height={lado} fill="#b9a17a" stroke={TINTA} strokeWidth={2.5} />
              <rect x={-lado / 3.4} y={-lado / 3.4} width={lado / 1.7} height={lado / 1.7} fill="#a08661" />
            </g>
          );
        });
      })}
      {/* cornisa y hornacinas */}
      <rect x={PX - R} y={CY - 6} width={R * 2} height={16} fill="#c9b08a" stroke={TINTA} strokeWidth={3} />
      <rect x={PX - R} y={CY + 150} width={R * 2} height={12} fill="#c9b08a" stroke={TINTA} strokeWidth={3} />
      {[-260, -130, 130, 260].map((dx) => (
        <g key={dx}>
          <rect x={PX + dx - 46} y={G - 210} width={92} height={210} fill="#cdb58c" stroke={TINTA} strokeWidth={3} />
          <rect x={PX + dx - 40} y={G - 200} width={10} height={200} fill="#9c7b8a" />
          <rect x={PX + dx + 30} y={G - 200} width={10} height={200} fill="#9c7b8a" />
        </g>
      ))}
      <path d={`M${PX - 70},${G} L${PX - 70},${G - 220} A70,70 0 0 1 ${PX + 70},${G - 220} L${PX + 70},${G} Z`} fill="#bfa47c" stroke={TINTA} strokeWidth={3} />
      {/* suelo de mármol en damero */}
      <rect x={PX - R} y={G - 14} width={R * 2} height={14} fill="#d6c3a2" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={PX - R + i * (R / 6)} y={G - 14} width={R / 12} height={14} fill={i % 2 ? "#9c7b8a" : "#e9dfcc"} />)}
    </g>
  );
};

/** Rayo de sol que entra por el óculo. */
const Rayo: React.FC = () => {
  const t = useT();
  const a = corte(t) * (1 - lluvia(t)) * (0.32 + 0.08 * Math.sin(t * 2));
  if (a <= 0.01) return null;
  const xs = PX - 170;
  return (
    <g opacity={a}>
      <path d={`M${PX - OC},${G - 2 * R} L${PX + OC},${G - 2 * R} L${xs + 95},${G - 6} L${xs - 95},${G - 6} Z`} fill="#fff3bf" />
      <ellipse cx={xs} cy={G - 6} rx={100} ry={14} fill="#fff3bf" />
    </g>
  );
};

/** Muros y cúpula cortados (sección). */
const Seccion: React.FC = () => {
  const t = useT();
  const c = corte(t);
  const bandas = interpolate(t, [18.6, 19.4], [0, 1], clamp);
  if (c <= 0) return null;
  return (
    <g opacity={c}>
      {[-1, 1].map((lado) => (
        <g key={lado}>
          <rect x={lado > 0 ? PX + R : PX - R - W} y={CY} width={W} height={R} fill="#cbbb9f" stroke={TINTA} strokeWidth={5} />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={lado > 0 ? PX + R : PX - R - W} y1={CY + 30 + i * 40} x2={lado > 0 ? PX + R + W : PX - R} y2={CY + 10 + i * 40} stroke="#a8977a" strokeWidth={3} />
          ))}
          <path d={tira(lado, 0, PHI_OC)} fill="#cbbb9f" stroke={TINTA} strokeWidth={5} />
          {bandas > 0 && BANDAS.map(([a, b, col], i) => (
            <path key={i} d={tira(lado, a, b)} fill={col} opacity={bandas} stroke={TINTA} strokeWidth={3} />
          ))}
          {/* anillos escalonados exteriores */}
          <path d={`M${PX + lado * (R + W)},${CY} L${PX + lado * (R + W + 26)},${CY} L${PX + lado * (R + W + 26)},${CY - 40} L${pt(lado, 12, R + grosor(12))[0]},${CY - 40}`} fill="#bfae90" stroke={TINTA} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Piel exterior del edificio (alzado): se desvanece al cortar. */
const Exterior: React.FC = () => {
  const t = useT();
  const o = 1 - corte(t) * 0.92;
  const top = G - 2 * R - 30;
  return (
    <g opacity={o}>
      <rect x={PX - R - W} y={CY - 40} width={(R + W) * 2} height={R + 40} fill="#d9c7a3" stroke={TINTA} strokeWidth={6} />
      {[CY + 60, CY + 190].map((y) => <rect key={y} x={PX - R - W - 8} y={y} width={(R + W) * 2 + 16} height={16} fill="#c8b28a" stroke={TINTA} strokeWidth={3} />)}
      {[-300, -150, 0, 150, 300].map((dx) => (
        <path key={dx} d={`M${PX + dx - 44},${CY + 60} A44,44 0 0 1 ${PX + dx + 44},${CY + 60}`} fill="none" stroke="#b39d77" strokeWidth={6} />
      ))}
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={PX - R - W + 10 + i * 45} y={CY + 230 + (i % 2) * 40} width={36} height={16} fill="#c9b591" />)}
      {/* cúpula exterior escalonada */}
      <path d={`M${PX - R - 40},${CY - 40} Q${PX - R + 20},${top + 30} ${PX},${top} Q${PX + R - 20},${top + 30} ${PX + R + 40},${CY - 40} Z`} fill="#aab1ba" stroke={TINTA} strokeWidth={6} />
      <path d={`M${PX - R - 40},${CY - 40} L${PX - R - 40},${CY - 70} L${PX - R + 30},${CY - 70} M${PX + R + 40},${CY - 40} L${PX + R + 40},${CY - 70} L${PX + R - 30},${CY - 70}`} fill="none" stroke={TINTA} strokeWidth={5} />
      <path d={`M${PX - 300},${CY - 150} Q${PX},${CY - 260} ${PX + 300},${CY - 150}`} fill="none" stroke="#8f98a3" strokeWidth={5} />
      <rect x={PX - OC} y={top - 12} width={OC * 2} height={14} rx={6} fill="#8f98a3" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

/** Pórtico con columnas (siempre visible, a la izquierda). */
const Portico: React.FC = () => {
  const x0 = PX - R - W - 360;
  const x1 = PX - R - W + 30;
  return (
    <g>
      <rect x={x1 - 40} y={G - 470} width={80} height={470} fill="#d4c19c" stroke={TINTA} strokeWidth={5} />
      <path d={`M${x0 - 20},${G - 380} L${(x0 + x1) / 2},${G - 520} L${x1 + 20},${G - 380} Z`} fill="#e3d3b2" stroke={TINTA} strokeWidth={6} />
      <path d={`M${x0 + 30},${G - 392} L${(x0 + x1) / 2},${G - 492} L${x1 - 30},${G - 392} Z`} fill="#d4c19c" stroke={TINTA} strokeWidth={3} />
      <rect x={x0 - 20} y={G - 380} width={x1 - x0 + 40} height={52} fill="#e3d3b2" stroke={TINTA} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => {
        const cx = x0 + 20 + i * ((x1 - x0 - 40) / 3);
        return (
          <g key={i}>
            <rect x={cx - 22} y={G - 328} width={44} height={300} fill="#efe6d2" stroke={TINTA} strokeWidth={5} />
            <rect x={cx - 32} y={G - 340} width={64} height={18} fill="#e3d3b2" stroke={TINTA} strokeWidth={4} />
            <rect x={cx - 32} y={G - 30} width={64} height={30} fill="#e3d3b2" stroke={TINTA} strokeWidth={4} />
            <line x1={cx - 8} y1={G - 320} x2={cx - 8} y2={G - 36} stroke="#d6cbb2" strokeWidth={4} />
            <line x1={cx + 8} y1={G - 320} x2={cx + 8} y2={G - 36} stroke="#d6cbb2" strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** Esfera inscrita que gira. */
const Esfera: React.FC = () => {
  const t = useT();
  const p = usePop(13.6, 9);
  if (t < 13.6) return null;
  const giro = Math.cos(t * 1.4);
  const toque = interpolate(t, [14.8, 15.1, 16.4], [0, 1, 0.5], clamp);
  const vis = interpolate(t, [17.6, 18.4, 33.4, 34.0], [1, 0.12, 0.12, 0.7], clamp);
  return (
    <g opacity={vis}>
      <g transform={`translate(${PX},${CY}) scale(${p})`}>
        <circle r={R} fill="url(#esfera)" stroke="#1c7ed6" strokeWidth={7} />
        <ellipse rx={R} ry={R * 0.22} fill="none" stroke="#1c7ed6" strokeWidth={4} strokeDasharray="14 10" opacity={0.8} />
        <ellipse rx={Math.abs(R * giro)} ry={R} fill="none" stroke="#1c7ed6" strokeWidth={4} opacity={0.7} />
        <ellipse cx={-R * 0.35} cy={-R * 0.42} rx={R * 0.2} ry={R * 0.12} fill="white" opacity={0.55} transform={`rotate(-35 ${-R * 0.35} ${-R * 0.42})`} />
        <circle r={10} fill="#1c7ed6" />
      </g>
      {toque > 0 && [CY - R, CY + R].map((y) => (
        <g key={y}>
          <circle cx={PX} cy={y} r={18 + toque * 26} fill="none" stroke="#ffd43b" strokeWidth={8} opacity={toque} />
          <circle cx={PX} cy={y} r={13} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Cotas de dibujo técnico: diámetro y altura. */
const Cotas: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [9.6, 10.0, 17.6, 18.0], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const h = interpolate(t, [9.6, 10.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = interpolate(t, [11.0, 12.0], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const xv = PX + R + W + 130;
  const flecha = (x: number, y: number, ang: number) => (
    <path d="M0,0 L-26,-11 L-26,11 Z" transform={`translate(${x},${y}) rotate(${ang})`} fill="white" stroke={TINTA} strokeWidth={3} />
  );
  return (
    <g opacity={a}>
      {h > 0 && (
        <g>
          <line x1={PX - R * h} y1={CY + 60} x2={PX + R * h} y2={CY + 60} stroke="white" strokeWidth={6} />
          {flecha(PX - R * h, CY + 60, 180)}{flecha(PX + R * h, CY + 60, 0)}
          <line x1={PX - R} y1={CY + 20} x2={PX - R} y2={CY + 90} stroke="white" strokeWidth={4} strokeDasharray="8 6" />
          <line x1={PX + R} y1={CY + 20} x2={PX + R} y2={CY + 90} stroke="white" strokeWidth={4} strokeDasharray="8 6" />
        </g>
      )}
      {v > 0 && (
        <g>
          <line x1={PX} y1={G - 2 * R} x2={xv + 20} y2={G - 2 * R} stroke="white" strokeWidth={4} strokeDasharray="8 6" />
          <line x1={PX + R + W} y1={G} x2={xv + 20} y2={G} stroke="white" strokeWidth={4} strokeDasharray="8 6" />
          <line x1={xv} y1={G - R - R * v} x2={xv} y2={G - R + R * v} stroke="white" strokeWidth={6} />
          {flecha(xv, G - R - R * v, -90)}{flecha(xv, G - R + R * v, 90)}
        </g>
      )}
    </g>
  );
};

/** Lluvia: entra por el óculo hasta el suelo; el resto choca con la cúpula. */
const Lluvia: React.FC = () => {
  const t = useT();
  const a = lluvia(t);
  const nube = interpolate(t, [29.6, 30.6], [-700, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(t, [33.4, 34.4], [0, 900], clamp);
  if (t < 29.4 || t > 34.6) return null;
  const nx = PX + nube + sale;
  const charco = interpolate(t, [31.0, 33.0], [0, 1], clamp);
  return (
    <g>
      <g transform={`translate(${nx},${G - 1020})`}>
        <ellipse cx={0} cy={0} rx={240} ry={70} fill="#868e96" stroke={TINTA} strokeWidth={5} />
        <ellipse cx={-110} cy={-40} rx={110} ry={80} fill="#868e96" stroke={TINTA} strokeWidth={5} />
        <ellipse cx={70} cy={-70} rx={130} ry={95} fill="#868e96" stroke={TINTA} strokeWidth={5} />
        <ellipse cx={0} cy={10} rx={230} ry={58} fill="#868e96" />
      </g>
      <g opacity={a}>
        {Array.from({ length: 46 }, (_, i) => {
          const dx = ((i * 53) % 560) - 280;
          const x = nx + dx;
          const y0 = G - 980;
          const rel = x - PX;
          const yFin = Math.abs(rel) < OC - 8 ? G - 10 : Math.abs(rel) < R + W ? CY - Math.sqrt(Math.max(0, (R + 40) ** 2 - rel * rel)) : G;
          const largo = yFin - y0;
          const y = y0 + ((t * 900 + i * 97) % largo);
          return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 34} stroke="#4dabf7" strokeWidth={6} strokeLinecap="round" />;
        })}
      </g>
      {charco > 0 && corte(t) > 0.5 && <ellipse cx={PX} cy={G - 8} rx={130 * charco} ry={12 * charco} fill="#74c0fc" opacity={0.85} />}
    </g>
  );
};

/** Piedra pómez que sostiene el obrero. */
const Pomez: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const t = useT();
  const p = usePop(20.4);
  if (t < 20.4) return null;
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 3) * 6}) scale(${p})`}>
      <path d="M-56,10 Q-60,-30 -20,-40 Q20,-56 50,-30 Q70,0 44,26 Q0,44 -40,32 Z" fill="#e9e3d3" stroke={TINTA} strokeWidth={5} />
      {[[-30, -10], [0, -24], [24, 2], [-6, 14], [36, -18], [-38, 16]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={6} fill="#bfb6a0" />)}
    </g>
  );
};

/** Tarjeta de peso que baja con los casetones. */
const Peso: React.FC = () => {
  const t = useT();
  const p = usePop(25.6);
  if (t < 25.6 || t > 28.1) return null;
  const k = interpolate(t, [25.9, 27.4], [1, 0.72], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <g transform={`translate(${PX},${G + 250}) scale(${p})`}>
      <rect x={-300} y={-80} width={600} height={160} rx={28} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={-270} y={-24} fontFamily="Rotulo" fontSize={44} fill={TINTA}>peso del techo</text>
      <rect x={-270} y={6} width={460} height={46} rx={12} fill="#e9ecef" stroke={TINTA} strokeWidth={4} />
      <rect x={-270} y={6} width={460 * k} height={46} rx={12} fill="#ff8787" stroke={TINTA} strokeWidth={4} />
      <path d="M240,-30 L240,40 M218,18 L240,44 L262,18" stroke="#2f9e44" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Cipres: React.FC<{ x: number; e?: number }> = ({ x, e = 1 }) => (
  <g transform={`translate(${x},${G}) scale(${e})`}>
    <rect x={-8} y={-40} width={16} height={40} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <path d="M0,-330 Q46,-200 40,-60 Q0,-30 -40,-60 Q-46,-200 0,-330 Z" fill="#2f7a4a" stroke={TINTA} strokeWidth={4} />
    <path d="M-10,-260 Q10,-200 4,-120" fill="none" stroke="#3f9a5c" strokeWidth={6} />
  </g>
);

const Casa: React.FC<{ x: number; w: number; h: number; c: string }> = ({ x, w, h, c }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={0} y={-h} width={w} height={h} fill={c} stroke={TINTA} strokeWidth={4} />
    <path d={`M-14,${-h} L${w / 2},${-h - 50} L${w + 14},${-h} Z`} fill="#c8553d" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: Math.floor((h - 50) / 80) }, (_, f) =>
      Array.from({ length: Math.floor(w / 60) }, (_, i) => (
        <g key={`${f}-${i}`}>
          <rect x={18 + i * 60} y={-h + 30 + f * 80} width={28} height={44} fill="#5c4b3b" stroke={TINTA} strokeWidth={2.5} />
          <rect x={12 + i * 60} y={-h + 30 + f * 80} width={8} height={44} fill="#4f8a5b" />
          <rect x={44 + i * 60} y={-h + 30 + f * 80} width={8} height={44} fill="#4f8a5b" />
        </g>
      )),
    )}
  </g>
);

const Contador: React.FC<{ x: number; y: number; hasta: number; texto: string; desde: number; fin: number; color: string }> = ({ x, y, hasta, texto, desde, fin, color }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > fin) return null;
  const n = Math.round(interpolate(t, [desde + 0.2, desde + 1.6], [0, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const txt = `${n.toLocaleString("es-ES").replace(/,/g, ".")} ${texto}`;
  const w = txt.length * 34 + 60;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2 + 8} y={-46} width={w} height={96} rx={24} fill={TINTA} opacity={0.35} />
      <rect x={-w / 2} y={-54} width={w} height={96} rx={24} fill={color} stroke={TINTA} strokeWidth={5} />
      <text x={0} y={10} textAnchor="middle" fontFamily="Rotulo" fontSize={60} fill={TINTA}>{txt}</text>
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

/** Esfera fantasma con interrogación del gancho. */
const Fantasma: React.FC = () => {
  const t = useT();
  const p = usePop(1.4);
  const a = interpolate(t, [1.4, 1.6, 3.0, 3.4], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${PX},${CY}) scale(${p})`}>
      <circle r={R} fill="rgba(77,171,247,0.18)" stroke="white" strokeWidth={8} strokeDasharray="26 18" transform={`rotate(${t * 30})`} />
      <text x={0} y={70} textAnchor="middle" fontFamily="Rotulo" fontSize={240} fill="white" stroke={TINTA} strokeWidth={8} paintOrder="stroke">?</text>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xAdr = tramos(t, [[3.6, 120], [5.0, 360]]);
  const xNina = tramos(t, [[13.4, PX + 520], [14.6, PX + 170]]);
  const xObr = tramos(t, [[18.4, 2380], [19.6, 1960]]);
  return (
    <g>
      {/* sol */}
      <g transform={`translate(2150,${G - 1150})`} opacity={1 - lluvia(t) * 0.7}>
        {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30 + t * 12})`} x1={0} y1={-90} x2={0} y2={-125} stroke="#ffd43b" strokeWidth={11} strokeLinecap="round" />)}
        <circle r={74} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      </g>
      {/* colinas y ciudad al fondo */}
      <path d={`M-500,${G - 260} Q0,${G - 480} 500,${G - 300} Q1000,${G - 420} 1500,${G - 280} Q2100,${G - 470} 3300,${G - 300} L3300,${G} L-500,${G} Z`} fill="#b7c98f" />
      {[[-420, 230, 330, "#efc994"], [-160, 200, 260, "#e8b07f"], [80, 210, 380, "#f2d3a2"], [1900, 230, 300, "#e8b07f"], [2160, 210, 380, "#efc994"], [2420, 240, 280, "#f2d3a2"], [2700, 220, 340, "#e8b07f"]].map(([x, w, h, c], i) => (
        <Casa key={i} x={x as number} w={w as number} h={h as number} c={c as string} />
      ))}
      {[-220, 40, 1840, 2380, 2900].map((x, i) => <Cipres key={i} x={x} e={i % 2 ? 0.85 : 1} />)}
      {/* plaza */}
      <rect x={-500} y={G} width={3800} height={1300} fill="#d9c3a0" />
      {Array.from({ length: 96 }, (_, i) => (
        <rect key={i} x={-500 + (i % 32) * 120 + (Math.floor(i / 32) % 2) * 60} y={G + 30 + Math.floor(i / 32) * 70} width={104} height={50} rx={12} fill="#c8ae87" />
      ))}
      <Exterior />
      <Interior />
      <Rayo />
      <Seccion />
      <Portico />
      <Cotas />
      {/* personajes */}
      <Personaje x={xAdr} y={G + 40} tipo="romano" mira={1} andando={t > 3.6 && t < 5.0}
        brazo={(t > 5.2 && t < 7.8) || t > 33.6 ? "señalar" : "abajo"} boca={t > 5.2 && t < 7.6 ? "hablando" : "sonrisa"} escala={1.15} />
      {t > 13.4 && (
        <Personaje x={xNina} y={G + 10} tipo="nina" mira={-1} andando={t < 14.6}
          brazo={t > 14.8 && t < 17.6 ? "arriba" : t > 31.0 && t < 33.0 ? "arriba" : "abajo"}
          boca={(t > 14.8 && t < 17.6) || (t > 31.0 && t < 33.0) ? "o" : "sonrisa"} escala={0.9} />
      )}
      {t > 18.4 && (
        <Personaje x={xObr} y={G + 60} tipo="obrero" mira={-1} andando={t < 19.6} brazo={t > 20.2 ? "arriba" : "abajo"}
          boca={t > 21.0 && t < 23.0 ? "hablando" : "sonrisa"} escala={1.1} />
      )}
      {t > 18.4 && <Pomez x={xObr + 30} y={G - 330} />}
      <Esfera />
      <Fantasma />
      <Lluvia />
      {/* primer plano: murete, macetas y flores */}
      <rect x={-500} y={G + 300} width={3800} height={900} fill="#b9a07a" />
      <rect x={-500} y={G + 280} width={3800} height={36} fill="#e3d3b2" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 13 }, (_, i) => {
        const x = -400 + i * 290;
        return (
          <g key={i} transform={`translate(${x},${G + 290})`}>
            <path d="M-50,0 L-38,90 L38,90 L50,0 Z" fill="#c8553d" stroke={TINTA} strokeWidth={4} />
            <circle cx={-24} cy={-26} r={30} fill="#3f8a47" stroke={TINTA} strokeWidth={3} />
            <circle cx={20} cy={-34} r={34} fill="#4c9a52" stroke={TINTA} strokeWidth={3} />
            {[-30, 0, 26].map((fx, j) => <circle key={j} cx={fx} cy={-46 + (j % 2) * 16} r={9} fill={["#ff6b6b", "#ffd43b", "#f783ac"][(i + j) % 3]} stroke={TINTA} strokeWidth={2} />)}
          </g>
        );
      })}
      <Peso />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={PX - 330} y={G - 960} texto="PANTEÓN" sub="Roma" desde={0.5} hasta={3.3} hacia={[PX - 120, G - 760]} tam={60} />
    <Etiqueta x={PX + 360} y={G - 940} texto="¿una esfera dentro?" desde={2.0} hasta={3.3} color="#ff8fab" tam={50} />
    <Etiqueta x={560} y={G - 700} texto="emperador ADRIANO" sub="siglo II" desde={4.4} hasta={7.9} hacia={[360, G - 270]} tam={48} />
    <Contador x={760} y={G + 190} hasta={1900} texto="años" desde={5.8} fin={7.9} color="#ffd43b" />
    <Etiqueta x={440} y={G + 190} texto="casi" desde={5.8} hasta={7.9} color="#ffe8cc" tam={40} />
    <Etiqueta x={PX} y={CY + 60} texto="43 m" desde={10.4} hasta={17.7} color="#ffd43b" tam={54} />
    <Etiqueta x={PX + R + W + 130} y={CY} texto="43 m" desde={11.8} hasta={17.7} color="#ffd43b" tam={54} />
    <Etiqueta x={PX} y={G + 190} texto="ANCHO = ALTO" desde={12.3} hasta={13.4} color="#8ce99a" tam={58} />
    <Etiqueta x={PX} y={G + 190} texto="ESFERA PERFECTA" sub="toca suelo y techo" desde={15.0} hasta={17.8} color="#a5d8ff" tam={58} />
    <Etiqueta x={PX + 560} y={CY - 40} texto="pesado" desde={19.4} hasta={22.9} hacia={pt(1, 10, R + 40)} color="#ced4da" tam={44} />
    <Etiqueta x={PX + 520} y={G - 900} texto="ligero" desde={19.9} hasta={22.9} hacia={pt(1, 70, R + 20)} color="#fff3bf" tam={44} />
    <Etiqueta x={1960} y={G + 190} texto="PIEDRA PÓMEZ" sub="hormigón más ligero" desde={20.6} hasta={22.9} tam={52} />
    <Bocadillo x={1900} y={G - 520} texto="¡Qué ligera!" desde={21.2} hasta={22.9} cola={1} />
    <Etiqueta x={PX - 420} y={G - 900} texto="CASETONES" sub="techo hueco" desde={24.4} hasta={27.9} hacia={[PX - 210, G - 640]} color="#ffd43b" tam={52} />
    <Etiqueta x={PX + 420} y={G - 1000} texto="ÓCULO · 9 m" desde={28.6} hasta={33.0} hacia={[PX + OC, G - 2 * R - 20]} color="#ffd43b" tam={54} />
    <Bocadillo x={PX + 300} y={G - 470} texto="¡Llueve dentro!" desde={31.2} hasta={33.0} cola={-1} />
    <Etiqueta x={PX - 330} y={G + 170} texto="desagües" sub="en el suelo" desde={31.8} hasta={33.0} hacia={[PX - 30, G - 8]} color="#a5d8ff" tam={44} />
    <Etiqueta x={PX} y={G + 200} texto="LA MAYOR CÚPULA" sub="de hormigón sin armar" desde={33.6} hasta={36.8} color="#ffd43b" tam={68} />
    <Etiqueta x={PX} y={G - 1060} texto="≈ 1.900 años en pie" desde={34.6} hasta={36.8} color="#8ce99a" tam={52} />
  </g>
);

export const panteon_roma: DefVideo = {
  id: "panteon_roma",
  D: [0, 3.4, 8.0, 13.2, 18.0, 23.2, 28.0, 33.0, 36.8],
  destacar: ["Panteón", "esfera", "1.900", "Adriano", "43", "altura", "pómez", "ligero", "casetones", "óculo", "llueve", "hormigón"],
  fondo: (t) => {
    const l = lluvia(t);
    const r = Math.round(120 - 30 * l), g = Math.round(190 - 40 * l), b = Math.round(240 - 50 * l);
    return `linear-gradient(rgb(${r},${g},${b}), ${l > 0.5 ? "#cfd8dc" : "#fde2b8"} 72%)`;
  },
  camara,
  Mundo,
  defs: (
    <radialGradient id="esfera" cx="0.38" cy="0.35" r="0.75">
      <stop offset="0" stopColor="#d0ebff" stopOpacity={0.75} />
      <stop offset="0.7" stopColor="#4dabf7" stopOpacity={0.45} />
      <stop offset="1" stopColor="#1c7ed6" stopOpacity={0.6} />
    </radialGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.5, "pop"], [1.4, "pop"], [2.0, "pop"],
    [3.4, "whoosh"], [4.4, "pop"], [5.8, "pop"], [7.4, "ding", 0.6],
    [8.0, "whoosh"], [8.6, "whoosh", 0.6], [9.6, "tic"], [10.4, "pop"], [11.0, "tic"], [11.8, "pop"], [12.3, "ding"],
    [13.2, "whoosh"], [13.6, "pop"], [14.8, "tic"], [15.0, "ding"],
    [18.0, "whoosh"], [18.6, "pop", 0.6], [19.4, "pop"], [19.9, "pop"], [20.4, "pop"], [20.6, "ding", 0.6], [21.2, "pop"],
    [23.2, "whoosh"], [23.6, "pop", 0.5], [24.0, "pop", 0.5], [24.4, "pop", 0.6], [24.8, "pop", 0.5], [25.2, "pop", 0.5], [25.6, "pop"], [27.4, "ding", 0.6],
    [28.0, "whoosh"], [28.6, "ding"], [29.6, "whoosh"], [30.6, "tic", 0.5], [31.2, "pop"], [31.8, "pop"],
    [33.0, "whoosh"], [33.6, "ding"], [34.6, "pop"],
  ],
  pasos: [[3.6, 5.0], [13.4, 14.6], [18.4, 19.6]],
};
