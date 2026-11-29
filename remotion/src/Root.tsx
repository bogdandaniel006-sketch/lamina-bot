import React from "react";
import { Composition } from "remotion";
import { TalesPiramide, DURACION } from "./Tales";
export const Root: React.FC = () => (
  <Composition id="TalesPiramide" component={TalesPiramide} durationInFrames={Math.round(DURACION * 30)} fps={30} width={1080} height={1920} />
);
