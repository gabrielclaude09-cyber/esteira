// Quadros de conferência dos cenários: node scripts/cenarios.mjs -> qa/cenarios/c<N>.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id: "Cenarios", browserExecutable: BROWSER, chromiumOptions: { gl: "swangle" } };
const composition = await selectComposition(opts);
fs.mkdirSync("qa/cenarios", { recursive: true });
for (let frame = 0; frame < composition.durationInFrames; frame++) {
  await renderStill({ ...opts, composition, frame, output: `qa/cenarios/c${frame}.jpg`, imageFormat: "jpeg", jpegQuality: 82, scale: 0.5 });
  console.log("ok", frame);
}
