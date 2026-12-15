import { Config } from "@remotion/cli/config";

// Chromium da máquina (sem baixar outro) e WebGL por software, para o 3D renderizar sem GPU
Config.setBrowserExecutable("/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell");
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(4);
