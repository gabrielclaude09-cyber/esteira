// Ep01 "O mesmo domingo" completo: lê tudo do src/tempos.json. A animação está em src/cenas/ep01.tsx; aqui o acabamento do editor
// (canvases por hora com mistura, pálpebras das mortes, pulso, glitch, legendas, selo PARTE 1 e o cartão de escolha).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { MAXIMA } from "./mundo/base/acabamento";
import { SombrasBase } from "./mundo/cenarios/pecas-base";
import { Cam, MaosPOV, Mundo, P, camadas, camera } from "./cenas/ep01";
import { FPS, T, entre } from "./tempo";

const FONTE = "Nunito";
const espera = delayRender("fonte Nunito");
Promise.all(["latin", "latin-ext"].map((s) => new FontFace(FONTE, `url(${staticFile(`fontes/nunito-${s}.woff2`)})`, { weight: "200 1000" }).load().then((f) => document.fonts.add(f))))
  .then(() => continueRender(espera), () => continueRender(espera));

const Camera = ({ c, t }: { c: Cam; t: number }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...c.pos);
  cam.rotation.set(c.pitch, c.yaw, c.roll, "YXZ");
  cam.updateMatrixWorld();
  return <group position={c.pos} rotation={[c.pitch, c.yaw, c.roll, "YXZ"]}><MaosPOV t={t} c={c} /></group>;
};

const CARTAO = P(42).ini;
const NOMES: Record<string, [string, string]> = {
  moises: ["MOYSES", "#FFFFFF"], tchelo: ["TCHELO", "#FFB347"], lara: ["LARA", "#7FE3D2"], pipoca: ["PIPOCA", "#FFD866"],
  socorro: ["DONA SOCORRO", "#FF9CC8"], narrador: ["NARRADOR NA TV", "#CFE9FF"], todos: ["GALERA", "#FF7B7B"],
};
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px #10161A`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

/** Mortes: [começa a fechar, fechado, abre] (a tela fica preta entre "fechado" e "abre"). */
const MORTES = [[P(21).fim - 1.3, P(21).fim - 1.0, P(22).ini], [P(37).fim - 1.3, P(37).fim - 1.0, P(38).ini]];
/** Pálpebras: 0 aberto, 1 fechado. Abrem de novo no quarto em 0,5 s com uma piscada. */
const palpebra = (t: number) => {
  if (t < 0.35) return 1 - entre(t, 0, 0.35);
  for (const [a, b, c] of MORTES) {
    if (t >= a && t < c) return entre(t, a, b);
    if (t >= c && t < c + 1.2) { const d = t - c; return d < 0.5 ? 1 - entre(d, 0, 0.5) : d < 0.75 ? entre(d, 0.5, 0.62) : 1 - entre(d, 0.62, 0.8); }
  }
  return 0;
};

const Legenda = ({ t }: { t: number }) => {
  const l = t < CARTAO ? T.legendas.find((x) => x.ini <= t && t < x.fim) : undefined;
  if (!l || palpebra(t) > 0.8) return null;
  const [nome, cor] = NOMES[l.personagem];
  const texto = l.texto.charAt(0).toUpperCase() + l.texto.slice(1);
  const tam = Math.min(48, 918 / (texto.length * 0.6));
  const pensa = l.fala === "moises-01" || l.fala === "moises-02";
  return (
    <div style={{ position: "absolute", top: "67%", left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: FONTE }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
        <div style={{ background: cor, color: "#1E2A30", fontWeight: 900, fontSize: 26, letterSpacing: 3, padding: "4px 16px", borderRadius: 10 }}>{pensa ? "MOYSES (PENSANDO)" : nome}</div>
        <div style={{ color: cor, fontWeight: 900, fontSize: tam, fontStyle: l.personagem === "moises" ? "italic" : "normal", textShadow: "0 3px 10px rgba(0,0,0,0.7)", ...contorno(6) }}>{texto}</div>
      </div>
    </div>
  );
};

/** Pulso do coração (~0,4 s) nos trechos de tensão da decupagem (13, 14, 31, 33, 36, 41). */
const pulso = (t: number) => {
  if (![13, 14, 31, 33, 36, 41].some((n) => t >= P(n).ini && t < P(n).fim)) return 0;
  const fase = (t % 0.8) / 0.4;
  return fase < 1 ? Math.sin(Math.PI * fase) : 0;
};
/** Glitch só nos protocolos da morte (quadros soltos). */
const glitchEm = (t: number, f: number) => MORTES.some(([a]) => t >= a - 1.6 && t < a + 0.3) && Math.abs((Math.sin(f * 12.9898) * 43758.5453) % 1) > 0.6;
const Glitch = ({ frame }: { frame: number }) => {
  const r = (k: number) => Math.abs((Math.sin(frame * 78.233 + k * 12.9898) * 43758.5453) % 1);
  return <AbsoluteFill>{[0, 1, 2, 3].map((k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: `${r(k) * 95}%`, height: 6 + r(k + 9) * 40, background: k % 2 ? "rgba(255,255,255,0.22)" : "rgba(200,16,46,0.3)", transform: `translateX(${(r(k + 4) - 0.5) * 120}px)`, mixBlendMode: "screen" }} />)}</AbsoluteFill>;
};

const Selo = () => (
  <div style={{ position: "absolute", top: "14.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#C8102E", color: "#fff", fontFamily: FONTE, fontWeight: 900, fontSize: 52, letterSpacing: 2, padding: "6px 30px", borderRadius: 12, transform: "scaleX(0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>PARTE 1</div>
  </div>
);
const Vigiar = () => (
  <svg width="96" height="70" viewBox="0 0 96 70"><path d="M6 35 Q48 -4 90 35 Q48 74 6 35 Z" fill="#fff" /><circle cx="48" cy="35" r="15" fill="#2F6FD6" /><circle cx="48" cy="35" r="6" fill="#10161A" /></svg>
);
const Descer = () => (
  <svg width="96" height="80" viewBox="0 0 96 80"><path d="M10 10 H34 V30 H58 V50 H82" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M70 62 L84 50 L70 38" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Botao = ({ cor, icone, linhas, s }: { cor: string; icone: React.ReactNode; linhas: [string, string]; s: number }) => (
  <div style={{ opacity: s, transform: `scale(${0.85 + 0.15 * s})`, background: cor, borderRadius: 36, padding: "24px 30px", width: 920, display: "flex", alignItems: "center", gap: 24, boxShadow: "0 8px 28px rgba(0,0,0,0.55)", border: "5px solid rgba(255,255,255,0.9)" }}>
    <div style={{ width: 50, height: 50, borderRadius: 25, background: "#fff", flexShrink: 0, boxShadow: `inset 0 0 0 12px ${cor}` }} />
    {icone}
    <div style={{ color: "#fff", fontWeight: 900, fontSize: 44, lineHeight: 1.1, ...contorno(4), whiteSpace: "normal" }}>{linhas[0]}<br /><span style={{ fontSize: 36 }}>{linhas[1]}</span></div>
  </div>
);
const Cartao = ({ t }: { t: number }) => {
  const d = t - CARTAO, s = (k: number) => entre(d, 0.15 + 0.3 * k, 0.35 + 0.3 * k);
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, alignItems: "center", justifyContent: "center", gap: 44 }}>
      <div style={{ opacity: s(0), color: "#fff", fontWeight: 900, fontSize: 110, lineHeight: 1.02, textAlign: "center", ...contorno(8), whiteSpace: "normal" }}>O QUE VOCÊ<br />FARIA?</div>
      <Botao s={s(1)} cor="#2F6FD6" icone={<Vigiar />} linhas={["FICAR NA LAJE", "E VIGIAR QUEM SOME ANTES DO GOL"]} />
      <Botao s={s(2)} cor="#C8102E" icone={<Descer />} linhas={["DESCER PRA VIA ÁPIA", "E SE MISTURAR NA TORCIDA"]} />
      <div style={{ opacity: s(3), color: "#FFD23F", fontWeight: 900, fontSize: 58, ...contorno(6) }}>A terceira morte.</div>
      <div style={{ opacity: s(4), color: "#FFB020", fontWeight: 900, fontSize: 64, ...contorno(6) }}>Comenta aqui 👇</div>
    </AbsoluteFill>
  );
};

const temSom = getStaticFiles().some((f) => f.name === "sons/ep01/mix.wav");

/** limpo: sem selo, legenda nem cartão (quadro para a thumbnail). */
export const Episodio = ({ limpo = false }: { limpo?: boolean }) => {
  const frame = useCurrentFrame(), real = frame / FPS, noCartao = real >= CARTAO;
  const t = noCartao ? CARTAO - 1 / FPS : real, c = camera(t), c0 = camera(t - 1 / FPS);
  let giro = Math.abs(c.yaw - c0.yaw);
  giro = Math.min(giro, 2 * Math.PI - giro) + Math.abs(c.pitch - c0.pitch) + Math.abs(c.roll - c0.roll) + 1.2 * Math.hypot(c.pos[0] - c0.pos[0], c.pos[1] - c0.pos[1], c.pos[2] - c0.pos[2]);
  const acelera = [16, 30].some((n) => real >= P(n).ini && real < P(n).fim);
  const borrao = noCartao ? 14 * entre(real, CARTAO, CARTAO + 0.3) : Math.min(5, giro * 55) + (acelera ? 2.5 : 0);
  const gl = !noCartao && glitchEm(real, frame), p = pulso(real), pal = noCartao ? 0 : palpebra(real);
  const flash = Math.max(0, 1 - Math.abs(real - (P(37).ini + 0.12)) / 0.12);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {temSom && <Audio src={staticFile("sons/ep01/mix.wav")} />}
      <AbsoluteFill style={{ filter: [borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : "", noCartao ? `brightness(${(1 - 0.6 * entre(real, CARTAO, CARTAO + 0.3)).toFixed(3)})` : "", gl ? "saturate(1.3) contrast(1.25)" : ""].join(" ").trim() || undefined,
        transform: gl ? `translateX(${((frame * 37) % 7) * 6 - 18}px) scale(1.04)` : noCartao ? "scale(1.04)" : undefined }}>
        {camadas(t).map(({ hora, op }, i) => (
          <AbsoluteFill key={hora} style={{ opacity: i === 0 ? 1 : op }}>
            <ThreeCanvas width={1080} height={1920} dpr={MAXIMA ? 2 : 1} gl={{ antialias: true }} shadows flat camera={{ fov: 72, near: 0.02, far: 700 }}>
              <Camera c={c} t={t} />
              <SombrasBase />
              <Mundo t={t} c={c} hora={hora} />
            </ThreeCanvas>
          </AbsoluteFill>
        ))}
      </AbsoluteFill>
      {/* lente: vinheta nas bordas, mais fechada no pulso do coração; na aceleração, um véu claro que passa */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(12,8,24,0) ${56 - 14 * p}%, rgba(12,8,24,${0.55 + 0.3 * p}) 100%)` }} />
      {acelera && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,210,160,0.10), rgba(120,140,255,0.12))", mixBlendMode: "screen" }} />}
      {gl && <Glitch frame={frame} />}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash.toFixed(3)})` }} />}
      {pal > 0 && <>
        <div style={{ position: "absolute", left: -40, right: -40, top: 0, height: `${51 * pal}%`, background: "#000", borderBottomLeftRadius: "50% 30%", borderBottomRightRadius: "50% 30%" }} />
        <div style={{ position: "absolute", left: -40, right: -40, bottom: 0, height: `${51 * pal}%`, background: "#000", borderTopLeftRadius: "50% 30%", borderTopRightRadius: "50% 30%" }} />
      </>}
      {!noCartao && !limpo && <Selo />}
      {!limpo && <Legenda t={real} />}
      {noCartao && !limpo && <Cartao t={real} />}
    </AbsoluteFill>
  );
};
