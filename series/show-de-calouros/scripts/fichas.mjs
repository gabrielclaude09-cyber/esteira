// Fichas de personagem para aprovação: node scripts/fichas.mjs -> qa/fichas/<n>.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id: "Fichas", browserExecutable: BROWSER, chromiumOptions: { gl: "swangle" } };
const composition = await selectComposition(opts);
for (let f = 0; f < composition.durationInFrames; f++) {
  await renderStill({ ...opts, composition, frame: f, output: `qa/fichas/${f === composition.durationInFrames - 1 ? "escala" : `personagem-${f + 1}`}.jpg`, imageFormat: "jpeg", jpegQuality: 90 });
  console.log("ok", f);
}
