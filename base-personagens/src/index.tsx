import { Composition, registerRoot } from "remotion";
import { Fichas, Props } from "./Fichas";

const Raiz = () => (
  <Composition id="Fichas" component={Fichas} fps={24} width={1080} height={1920} durationInFrames={2} defaultProps={{ grupo: "arquetipos" } as Props} />
);
registerRoot(Raiz);
