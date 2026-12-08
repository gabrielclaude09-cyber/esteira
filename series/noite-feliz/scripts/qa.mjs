// Quadros de conferência (COMP=<id> para outra composição): node scripts/qa.mjs 4.5 40 132 ...  (tempos em segundos) -> qa/t<seg>.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id: process.env.COMP ?? "Ep02", browserExecutable: BROWSER, chromiumOptions: { gl: "swangle" } };
const composition = await selectComposition(opts);
for (const s of process.argv.slice(2)) {
  const frame = Math.round(Number(s) * 24);
  await renderStill({ ...opts, composition, frame, output: `qa/t${s}.jpg`, imageFormat: "jpeg", jpegQuality: 80, scale: 0.5 });
  console.log("ok", s);
}
