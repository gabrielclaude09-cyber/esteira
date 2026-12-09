import { Composition } from "remotion";
import { ELENCO, Fichas } from "./Fichas";
import { Cenarios, N_CENAS } from "./Cenarios";
import { Episodio } from "./Episodio";
import tempos from "./tempos.json";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="Ep01" component={Episodio} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
  </>
);
