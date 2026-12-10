import { Composition } from "remotion";
import { Episodio } from "./Episodio";
import { Thumb } from "./Thumb";
import tempos from "./tempos.json";

export const Root = () => (
  <>
    <Composition id="Ep01" component={Episodio} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Ep01Limpo" component={Episodio} defaultProps={{ limpo: true }} durationInFrames={tempos.total_frames} fps={tempos.fps} width={1080} height={1920} />
    <Composition id="Thumb01" component={Thumb} durationInFrames={1} fps={24} width={1080} height={1920} />
  </>
);
