// Quadros de conferência dos cenários:
//   node scripts/cenarios.mjs                -> Parte 2: qa/cenarios/c<N>.jpg (escala 0,5)
//   node scripts/cenarios.mjs ep03 [3 4 ...] -> Parte 3: qa/cenarios/ep03-<nome>.jpg (1080×1920); números = só esses quadros (1 = o primeiro)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { existsSync } from "node:fs";
// Na nuvem: Chromium da máquina e WebGL por software. No PC: o Remotion baixa o navegador dele e usa a placa de vídeo.
const NUVEM = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const BROWSER = existsSync(NUVEM) ? NUVEM : null;
const [ep, ...so] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/cenarios-entry.tsx") });
const opts = { serveUrl, id: ep === "ep03" ? "CenariosEp03" : ep === "ep04" ? "CenariosEp04" : "Cenarios", browserExecutable: BROWSER, chromiumOptions: { gl: BROWSER ? "swangle" : "angle" } };
const composition = await selectComposition(opts);
const nomes = composition.props.nomes;
fs.mkdirSync("qa/cenarios", { recursive: true });
for (let frame = 0; frame < composition.durationInFrames; frame++) {
  if (so.length && !so.includes(String(frame + 1))) continue;
  const output = nomes ? `qa/cenarios/${ep}-${nomes[frame]}.jpg` : `qa/cenarios/c${frame}.jpg`;
  await renderStill({ ...opts, composition, frame, output, imageFormat: "jpeg", jpegQuality: nomes ? 90 : 82, scale: nomes ? 1 : 0.5 });
  console.log("ok", output);
}
