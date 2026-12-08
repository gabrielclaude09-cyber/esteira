import { Composition } from "remotion";
import { Cenarios, N_CENAS } from "./Cenarios";
import { ELENCO, Fichas } from "./Fichas";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
  </>
);
