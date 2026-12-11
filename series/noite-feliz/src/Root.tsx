import { Composition } from "remotion";
import { Cenarios, N_CENAS, NOMES_EP03 } from "./Cenarios";
import { Episodio4 } from "./Episodio4";
import { ELENCO, Fichas } from "./Fichas";
import tempos from "./tempos.json";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="CenariosEp03" component={Cenarios} defaultProps={{ lista: "ep03" as const, nomes: NOMES_EP03 }} durationInFrames={NOMES_EP03.length} fps={24} width={1080} height={1920} />
    {/* Ep02 e Ep03 (aprovados) saíram daqui: o src/tempos.json agora é do ep04. Para renderizar um deles de novo, volte o tempos.json e este Root do commit dele (git). */}
    <Composition id="Ep04" component={Episodio4} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep04Limpo" component={Episodio4} defaultProps={{ limpo: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
  </>
);
