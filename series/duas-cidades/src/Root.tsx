import { Composition } from "remotion";
import { Cenarios, N_CENAS } from "./Cenarios";
import { CenariosEp03, N_CENAS_EP03 } from "./CenariosEp03";
import { Episodio } from "./Episodio";
import { ELENCO, Fichas } from "./Fichas";
import tempos from "./tempos.json";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="CenariosEp03" component={CenariosEp03} durationInFrames={N_CENAS_EP03} fps={24} width={1080} height={1920} />
    <Composition id="Ep02" component={Episodio} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep02Limpo" component={Episodio} defaultProps={{ limpo: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
  </>
);
