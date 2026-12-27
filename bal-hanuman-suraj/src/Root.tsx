import React from "react";
import {Composition} from "remotion";
import {Film} from "./Film";
import cuts from "./cuts.json";
export const Root: React.FC = () => (
  <Composition id="film" component={Film} durationInFrames={(cuts as unknown as {total: number}).total} fps={24} width={1080} height={1920} />
);
