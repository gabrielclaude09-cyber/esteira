import { Composition, registerRoot } from "remotion";
import { Angulos, CENARIOS, Props } from "./Angulos";

const Raiz = () => (
  <Composition id="Angulos" component={Angulos} fps={24} width={1080} height={1920} durationInFrames={1} defaultProps={{ cenario: "floresta" } as Props}
    calculateMetadata={({ props }) => ({ durationInFrames: CENARIOS[props.cenario].angulos.length, props: { ...props, nomes: CENARIOS[props.cenario].angulos.map((a) => a.arquivo) } })} />
);
registerRoot(Raiz);
