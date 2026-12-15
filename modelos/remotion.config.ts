import { Config } from "@remotion/cli/config";
import { existsSync } from "node:fs";

// Na nuvem: Chromium da máquina (sem baixar outro) e WebGL por software, porque lá não há placa de vídeo.
// No PC do Gabriel: o Remotion baixa o navegador dele e usa a placa de vídeo (angle), bem mais rápido.
const CHROME_NUVEM = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const nuvem = existsSync(CHROME_NUVEM);
if (nuvem) {
  Config.setBrowserExecutable(CHROME_NUVEM);
  Config.setConcurrency(4);
}
Config.setChromiumOpenGlRenderer(nuvem ? "swangle" : "angle");
Config.setVideoImageFormat("jpeg");
