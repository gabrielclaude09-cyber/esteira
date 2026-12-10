// Ângulos de aprovação de um cenário-base: node scripts/angulos.mjs floresta [1-dia 2 ...]
// Gera qa/<cenario>-<arquivo>.jpg (1080×1920). Se houver "1-dia" e "1-noite", junta os dois lado a lado em qa/<cenario>-1.jpg.
// Depois, as versões leves para o celular: python3 scripts/celular.py <cenario>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const NUVEM = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const BROWSER = fs.existsSync(NUVEM) ? NUVEM : null;
const [cenario = "floresta", ...so] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const opts = { serveUrl, id: "Angulos", inputProps: { cenario }, browserExecutable: BROWSER, chromiumOptions: { gl: BROWSER ? "swangle" : "angle" }, timeoutInMilliseconds: 600000 };
const composition = await selectComposition(opts);
fs.mkdirSync("qa", { recursive: true });
for (const [frame, nome] of composition.props.nomes.entries()) {
  if (so.length && !so.includes(nome)) continue;
  const output = `qa/${cenario}-${nome}.jpg`, t0 = Date.now();
  await renderStill({ ...opts, composition, frame, output, imageFormat: "jpeg", jpegQuality: 92 });
  console.log("ok", output, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
