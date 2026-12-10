// Fichas dos personagens-base: node scripts/fichas.mjs [arquetipos noite-feliz duas-cidades]
// Gera qa/<grupo>-corpo.jpg e qa/<grupo>-rostos.jpg (1080×1920) e as versões de celular em qa/celular/ (ou na pasta do 2º argumento --para=...).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const NUVEM = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const BROWSER = fs.existsSync(NUVEM) ? NUVEM : null;
const args = process.argv.slice(2);
const para = (args.find((a) => a.startsWith("--para=")) ?? "--para=qa/celular").slice(7);
const grupos = args.filter((a) => !a.startsWith("--"));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
fs.mkdirSync("qa", { recursive: true });
fs.mkdirSync(para, { recursive: true });
for (const grupo of grupos.length ? grupos : ["arquetipos", "noite-feliz", "duas-cidades"]) {
  const opts = { serveUrl, id: "Fichas", inputProps: { grupo }, browserExecutable: BROWSER, chromiumOptions: { gl: BROWSER ? "swangle" : "angle" }, timeoutInMilliseconds: 600000 };
  const composition = await selectComposition(opts);
  for (const [frame, nome] of ["corpo", "rostos"].entries()) {
    const output = `qa/${grupo}-${nome}.jpg`, t0 = Date.now();
    await renderStill({ ...opts, composition, frame, output, imageFormat: "jpeg", jpegQuality: 92 });
    execFileSync(process.platform === "win32" ? "python" : "python3", ["-c", `from PIL import Image; Image.open("${output}").convert("RGB").resize((720,1280), Image.LANCZOS).save("${para}/personagens-${grupo}-${nome}.jpg", quality=82, optimize=True)`]);
    console.log("ok", output, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}
