// Entrada só das folhas de cenário (scripts/cenarios.mjs): não depende dos tempos do episódio em src/tempos.json.
import { Composition, registerRoot } from "remotion";
import { Cenarios, N_CENAS, NOMES_EP03 } from "./Cenarios";

const Folhas = () => (
  <>
    <Composition id="Cenarios" component={Cenarios} durationInFrames={N_CENAS} fps={24} width={1080} height={1920} />
    <Composition id="CenariosEp03" component={Cenarios} defaultProps={{ lista: "ep03" as const, nomes: NOMES_EP03 }} durationInFrames={NOMES_EP03.length} fps={24} width={1080} height={1920} />
  </>
);
registerRoot(Folhas);
