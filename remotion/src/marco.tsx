import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, Easing, useCurrentFrame } from "remotion";
import { FPS, Reloj, Subtitulos, SubtitulosV2, SubtitulosV3, FraseVoz, fuentes, mapa, s2f, useT, V2, V3 } from "./lib";

/**
 * Definición de un vídeo. Todo se anima en "tiempo de diseño": D[i] es el segundo (de diseño) en que empieza la
 * frase i del guion de voz, y D[n] el final de la última. El marco estira/encoge cada tramo para que coincida con
 * la voz real de ElevenLabs. El cierre (danidemiguel.com) empieza en D[n] y dura 3,5 s.
 */
export type DefVideo = {
  id: string; // = nombre del guion en voz/guiones (sin .json)
  D: number[];
  destacar: string[]; // palabras que salen en amarillo en los subtítulos
  fondo: (t: number) => string; // fondo CSS (cielo) según el tiempo
  camara: (t: number) => { x: number; y: number; s: number }; // punto del mundo en el centro de la pantalla y zoom
  Mundo: React.FC; // contenido SVG en coordenadas del mundo (usa useT() para el tiempo de diseño)
  defs?: React.ReactNode; // <defs> SVG (degradados…)
  sonidos: [number, string, number?][]; // [segundo de diseño, efecto (pop, whoosh, ding, golpe, tic, paso), volumen]
  pasos?: [number, number][]; // tramos de diseño con pasos
  estilo?: "v2" | "v3"; // v2 (14-dic-2026): neón y cómic · v3 (24-dic-2026): blanco y azul de la web. Sin él, todo como antes.
};

export type Voz = { duracion: number; frases: FraseVoz[] };

export const tiemposVideo = (def: DefVideo, voz: Voz) => {
  const n = voz.frases.length;
  if (def.D.length !== n + 1) throw new Error(`${def.id}: D tiene ${def.D.length} valores y la voz ${n} frases (deben ser ${n + 1})`);
  const R = [0, ...voz.frases.slice(1).map((f) => f.desde - 0.15), voz.frases[n - 1].hasta + 0.5];
  const m = mapa(def.D, R);
  return { ...m, duracion: m.aReal(def.D[n] + 3.5) };
};

const Cierre: React.FC<{ d: number }> = ({ d }) => {
  const t = useT();
  if (t < d) return null;
  const e = t - d;
  const p = interpolate(e, [0, 0.45], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p2 = interpolate(e, [0.4, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const latido = 1 + 0.04 * Math.sin(e * 6);
  const brillo = ((e * 0.8) % 1.4) - 0.2; // barrido de brillo sobre la URL
  const ICONOS = [
    <path d="M10,90 L10,10 L90,90 Z M28,72 L28,52 L48,72 Z" fill="white" fillRule="evenodd" />,
    <g><rect x={40} y={5} width={20} height={70} fill="white" /><path d="M40,75 L50,95 L60,75 Z" fill="white" /></g>,
    <g><rect x={5} y={35} width={90} height={30} fill="white" />{[15, 30, 45, 60, 75].map((x) => <rect key={x} x={x} y={35} width={4} height={12} fill="#5b3cc4" />)}</g>,
    <g fill="none" stroke="white" strokeWidth={8}><path d="M50,10 L20,90 M50,10 L80,90" /><circle cx={50} cy={12} r={8} fill="white" /></g>,
  ];
  return (
    <AbsoluteFill style={{ background: "#5b3cc4", transform: `translateY(${(1 - p) * 1920}px)`, justifyContent: "center", alignItems: "center", flexDirection: "column", overflow: "hidden" }}>
      {Array.from({ length: 8 }, (_, i) => (
        <svg key={i} width={110} height={110} viewBox="0 0 100 100" style={{ position: "absolute", left: 80 + (i % 4) * 250, top: (((i * 410 + e * 160) % 2200) - 200), opacity: 0.22, transform: `rotate(${Math.sin(e * 2 + i) * 20}deg)` }}>{ICONOS[i % 4]}</svg>
      ))}
      <div style={{ fontFamily: "Rotulo", fontSize: 76, color: "white", textAlign: "center", padding: "0 80px", lineHeight: 1.15, transform: `translateY(${Math.sin(e * 3) * 6}px)` }}>¿Practicas Dibujo Técnico para la PAU?</div>
      <div style={{ position: "relative", overflow: "hidden", marginTop: 60, transform: `scale(${p2 * latido})`, background: "#ffd43b", border: "8px solid #2b2233", borderRadius: 36, padding: "26px 54px", fontFamily: "Rotulo", fontSize: 96, color: "#2b2233", boxShadow: "14px 14px 0 #2b2233" }}>
        danidemiguel.com
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${brillo * 100}%`, width: 90, background: "rgba(255,255,255,0.55)", transform: "skewX(-20deg)" }} />
      </div>
      <svg width={90} height={110} viewBox="0 0 90 110" style={{ marginTop: 30, transform: `translateY(${Math.abs(Math.sin(e * 5)) * -24}px)` }}>
        <path d="M45,5 L85,55 L60,55 L60,105 L30,105 L30,55 L5,55 Z" fill="#ffd43b" stroke="#2b2233" strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{ marginTop: 10, fontFamily: "Sans800", fontSize: 46, color: "#e5dbff" }}>Mesa de dibujo técnico gratis</div>
    </AbsoluteFill>
  );
};

/** Cierre del estilo v2: pizarra oscura con cuadrícula lima, letras de cómic y la URL en una pegatina rosa. */
const CierreV2: React.FC<{ d: number }> = ({ d }) => {
  const t = useT();
  if (t < d) return null;
  const e = t - d;
  const p = interpolate(e, [0, 0.4], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p2 = interpolate(e, [0.35, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) });
  const tiembla = Math.sin(e * 22) * 2;
  return (
    <AbsoluteFill style={{ background: V2.noche, clipPath: `circle(${p * 160}% at 50% 50%)`, justifyContent: "center", alignItems: "center", flexDirection: "column", overflow: "hidden",
      backgroundImage: `linear-gradient(${V2.lineaPizarra} 3px, transparent 3px), linear-gradient(90deg, ${V2.lineaPizarra} 3px, transparent 3px)`, backgroundSize: "90px 90px", backgroundPosition: `${e * 40}px ${e * 40}px` }}>
      <div style={{ fontFamily: "Comic", fontSize: 104, letterSpacing: 3, color: "white", textAlign: "center", padding: "0 70px", lineHeight: 1.0,
        WebkitTextStroke: "14px #121018", paintOrder: "stroke fill", textShadow: "8px 9px 0 #121018", transform: `rotate(-3deg) translateY(${Math.sin(e * 3) * 6}px)` }}>
        ¿PRACTICAS DIBUJO TÉCNICO <span style={{ color: V2.lima }}>PARA LA PAU?</span>
      </div>
      <div style={{ marginTop: 70, transform: `scale(${p2}) rotate(${2 + tiembla * 0.3}deg)`, background: V2.rosa, border: "9px solid #121018", padding: "22px 50px",
        fontFamily: "Bloque", fontSize: 88, color: "#121018", boxShadow: "18px 18px 0 #121018" }}>
        danidemiguel.com
      </div>
      <div style={{ marginTop: 50, fontFamily: "Texto", fontSize: 48, color: V2.cian, opacity: p2 }}>mesa de dibujo técnico gratis</div>
    </AbsoluteFill>
  );
};

/** Cierre del estilo v3 (24-dic-2026): fondo blanco, la web en grande con su píldora azul y una maqueta de la mesa. */
const CierreV3: React.FC<{ d: number }> = ({ d }) => {
  const t = useT();
  if (t < d) return null;
  const e = t - d;
  const p = interpolate(e, [0, 0.4], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p2 = interpolate(e, [0.3, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const p3 = interpolate(e, [0.6, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const f = "Inter, 'DejaVu Sans', sans-serif";
  return (
    <AbsoluteFill style={{ background: V3.blanco, opacity: p, justifyContent: "center", alignItems: "center", flexDirection: "column", overflow: "hidden",
      backgroundImage: `radial-gradient(${V3.linea} 3px, transparent 3px)`, backgroundSize: "44px 44px" }}>
      <div style={{ fontFamily: f, fontWeight: 800, fontSize: 70, color: V3.tinta, textAlign: "center", padding: "0 90px", lineHeight: 1.15, transform: `translateY(${(1 - p) * 30}px)` }}>
        Practica Dibujo Técnico <span style={{ color: V3.azul }}>gratis</span>
      </div>
      <div style={{ marginTop: 50, transform: `scale(${p2})`, background: V3.azul, borderRadius: 999, padding: "26px 64px", fontFamily: f, fontWeight: 800, fontSize: 84,
        color: "white", boxShadow: "0 18px 40px rgba(31,150,243,0.35)" }}>danidemiguel.com</div>
      <div style={{ marginTop: 60, opacity: p3, transform: `translateY(${(1 - p3) * 30}px)`, width: 760, background: "white", borderRadius: 28, border: `3px solid ${V3.linea}`,
        boxShadow: "0 14px 40px rgba(20,33,61,0.14)", overflow: "hidden" }}>
        <div style={{ height: 70, borderBottom: `3px solid ${V3.linea}`, display: "flex", alignItems: "center", padding: "0 28px", fontFamily: f, fontWeight: 800, fontSize: 32, color: V3.tinta }}>
          Lámina <span style={{ marginLeft: 20, background: V3.azulClaro, color: V3.azul, borderRadius: 12, padding: "4px 16px", fontSize: 26 }}>Modo diédrico</span>
        </div>
        <svg width={760} height={250} viewBox="0 0 760 250">
          <line x1={60} y1={125} x2={700} y2={125} stroke={V3.tinta} strokeWidth={5} />
          <line x1={200} y1={125} x2={200 + 260 * p3} y2={125 - 100 * p3} stroke={V3.azul} strokeWidth={6} strokeLinecap="round" />
          <line x1={200} y1={125} x2={200 + 260 * p3} y2={125 + 90 * p3} stroke={V3.azulMedio} strokeWidth={6} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ marginTop: 40, fontFamily: f, fontWeight: 500, fontSize: 40, color: V3.gris, opacity: p3 }}>Mesa de dibujo técnico online y gratis</div>
    </AbsoluteFill>
  );
};

export const MarcoVideo: React.FC<{ def: DefVideo; voz: Voz }> = ({ def, voz }) => {
  const frame = useCurrentFrame();
  const { aDiseno, aReal } = tiemposVideo(def, voz);
  const t = aDiseno(frame / FPS);
  const c = def.camara(t);
  const fin = def.D[def.D.length - 1];
  const tr = `translate(540px,960px) scale(${c.s}) translate(${-c.x}px,${-c.y}px)`;
  const pasos: number[] = [];
  (def.pasos || []).forEach(([a, b]) => { for (let s = a; s < b; s += 0.35) pasos.push(s); });
  const Mundo = def.Mundo;
  return (
    <Reloj.Provider value={aDiseno}>
      <AbsoluteFill style={{ background: def.fondo(t) }}>
        <style>{fuentes}</style>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>{def.defs}</defs>
          <g style={{ transform: tr }}><Mundo /></g>
        </svg>
        {def.estilo === "v3" ? (
          <>
            <SubtitulosV3 frases={voz.frases} destacar={def.destacar} />
            <CierreV3 d={fin} />
          </>
        ) : def.estilo === "v2" ? (
          <>
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(8,6,20,0.55) 100%)" }} />
            <SubtitulosV2 frases={voz.frases} destacar={def.destacar} />
            <CierreV2 d={fin} />
          </>
        ) : (
          <>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 700, background: "linear-gradient(rgba(20,10,30,0.35), rgba(20,10,30,0))" }} />
            <Subtitulos frases={voz.frases} destacar={def.destacar} />
            <Cierre d={fin} />
          </>
        )}
        <Audio src={staticFile("sfx/musica.wav")} volume={0.16} />
        <Audio src={staticFile(`voz/${def.id}.mp3`)} volume={1} />
        {[...def.sonidos, [fin, "whoosh"] as [number, string], [fin + 0.5, "pop"] as [number, string]].map(([s, n, v], i) => (
          <Sequence key={i} from={Math.max(0, s2f(aReal(s)))} durationInFrames={s2f(1.5)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={(v ?? 0.9) * 0.6} /></Sequence>
        ))}
        {pasos.map((s, i) => (
          <Sequence key={`p${i}`} from={s2f(aReal(s))} durationInFrames={s2f(0.2)}><Audio src={staticFile("sfx/paso.wav")} volume={0.4} /></Sequence>
        ))}
      </AbsoluteFill>
    </Reloj.Provider>
  );
};
