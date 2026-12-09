// Quadros de conferência dos cenários: node scripts/cenarios.mjs -> qa/cenarios/c<N>.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { existsSync } from "node:fs";
// Na nuvem: Chromium da máquina e WebGL por software. No PC: o Remotion baixa o navegador dele e usa a placa de vídeo.
const NUVEM = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const BROWSER = existsSync(NUVEM) ? NUVEM : null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id: "Cenarios", browserExecutable: BROWSER, chromiumOptions: { gl: BROWSER ? "swangle" : "angle" } };
const composition = await selectComposition(opts);
fs.mkdirSync("qa/cenarios", { recursive: true });
for (let frame = 0; frame < composition.durationInFrames; frame++) {
  await renderStill({ ...opts, composition, frame, output: `qa/cenarios/c${frame}.jpg`, imageFormat: "jpeg", jpegQuality: 82, scale: 0.5 });
  console.log("ok", frame);
}
