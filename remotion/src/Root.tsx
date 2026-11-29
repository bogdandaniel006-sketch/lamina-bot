import React from "react";
import { Composition, staticFile } from "remotion";
import { MarcoVideo, tiemposVideo, Voz } from "./marco";
import { VIDEOS } from "./videos";

// Las props solo llevan datos (id y voz); la definición del vídeo (con funciones) se busca por id.
const Video: React.FC<{ id: string; voz: Voz }> = ({ id, voz }) => <MarcoVideo def={VIDEOS.find((v) => v.id === id)!} voz={voz} />;

export const Root: React.FC = () => (
  <>
    {VIDEOS.map((def) => (
      <Composition
        key={def.id}
        id={def.id.replace(/_/g, "-")}
        component={Video}
        fps={30}
        width={1080}
        height={1920}
        durationInFrames={30}
        defaultProps={{ id: def.id, voz: { duracion: 0, frases: [] } as Voz }}
        calculateMetadata={async ({ props }) => {
          const voz: Voz = await (await fetch(staticFile(`voz/${def.id}.tiempos.json`))).json();
          return { durationInFrames: Math.ceil(tiemposVideo(def, voz).duracion * 30), props: { ...props, voz } };
        }}
      />
    ))}
  </>
);
