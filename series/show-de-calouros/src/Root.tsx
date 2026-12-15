import { Composition } from "remotion";
import { ELENCO, Fichas } from "./Fichas";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
  </>
);
