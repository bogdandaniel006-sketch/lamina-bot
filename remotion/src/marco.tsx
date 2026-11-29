import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, Easing, useCurrentFrame } from "remotion";
import { FPS, Reloj, Subtitulos, FraseVoz, fuentes, mapa, s2f, useT } from "./lib";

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
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 700, background: "linear-gradient(rgba(20,10,30,0.35), rgba(20,10,30,0))" }} />
        <Subtitulos frases={voz.frases} destacar={def.destacar} />
        <Cierre d={fin} />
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
