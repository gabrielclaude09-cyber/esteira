import { Composition } from "remotion";
import { Cenarios, N_CENAS, NOMES_EP03 } from "./Cenarios";
import { Episodio } from "./Episodio";
import { ELENCO, Fichas } from "./Fichas";
import tempos from "./tempos.json";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="CenariosEp03" component={Cenarios} defaultProps={{ lista: "ep03" as const, nomes: NOMES_EP03 }} durationInFrames={NOMES_EP03.length} fps={24} width={1080} height={1920} />
    <Composition id="Ep02" component={Episodio} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep02Limpo" component={Episodio} defaultProps={{ limpo: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
  </>
);
