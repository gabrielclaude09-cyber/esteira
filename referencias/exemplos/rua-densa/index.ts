import { registerRoot, Composition } from "remotion";
import React from "react";
import { Rua, N_CENAS } from "./Rua";
const Root = () => React.createElement(Composition, { id: "Rua", component: Rua, durationInFrames: N_CENAS, fps: 24, width: 1080, height: 1920 });
registerRoot(Root);
