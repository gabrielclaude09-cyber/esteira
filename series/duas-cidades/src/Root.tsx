import { Composition } from "remotion";
import { Cenarios, N_CENAS } from "./Cenarios";
import { CenariosEp03, N_CENAS_EP03 } from "./CenariosEp03";
import { Episodio3 } from "./Episodio3";
import { ELENCO, Fichas } from "./Fichas";
import tempos from "./tempos.json";

// O ep02 (composição Ep02, src/Episodio.tsx) saiu do Root quando o tempos.json passou a ser o do ep03: volta pelo git (commit b4e39d6).
export const Root = () => (
  <>
    <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="CenariosEp03" component={CenariosEp03} durationInFrames={N_CENAS_EP03} fps={24} width={1080} height={1920} />
    <Composition id="Ep03" component={Episodio3} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep03Limpo" component={Episodio3} defaultProps={{ limpo: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep03Quadros" component={Episodio3} defaultProps={{ semSom: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
  </>
);
