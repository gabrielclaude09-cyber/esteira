import { Composition } from "remotion";
import { Cenarios, N_CENAS, NOMES_EP03 } from "./Cenarios";
import { Episodio3 } from "./Episodio3";
import { ELENCO, Fichas } from "./Fichas";
import tempos from "./tempos.json";

export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="CenariosEp03" component={Cenarios} defaultProps={{ lista: "ep03" as const, nomes: NOMES_EP03 }} durationInFrames={NOMES_EP03.length} fps={24} width={1080} height={1920} />
    {/* Ep02 (aprovado em 08/12) saiu daqui: o src/tempos.json agora é do ep03. Para renderizar o Ep02 de novo, volte o tempos.json e este Root do commit dele (git). */}
    <Composition id="Ep03" component={Episodio3} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep03Limpo" component={Episodio3} defaultProps={{ limpo: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
  </>
);
