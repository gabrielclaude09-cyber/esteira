// Ep04 "A carta da Nina" completo: lê tudo do src/tempos.json (do ep04). Animação em src/cenas/ep04.tsx; aqui o acabamento do editor
// (lente, pulso, glitch, olhos fechados e fresta, legendas, selo PARTE 4 e o cartão de escolha). O Ep03 tem o seu em src/Episodio3.tsx.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras, MAXIMA } from "./mundo/acabamento";
import { MaosPOV, Mundo, camera } from "./cenas/ep04";
import { FPS, T, entre, plano } from "./tempo";

const Camera = ({ t }: { t: number }) => {
  const cam = useThree((s) => s.camera), c = camera(t);
  cam.position.set(...c.pos);
  cam.rotation.set(c.pitch, c.yaw, c.roll, "YXZ");
  cam.updateMatrixWorld();
  return (
    <group position={c.pos} rotation={[c.pitch, c.yaw, c.roll, "YXZ"]}>
      <MaosPOV t={t} c={c} />
    </group>
  );
};

const FONTE = "Nunito"; // carregada pelo Fichas.tsx (o Root importa os dois)
const CARTAO = plano(31).ini;
const NOMES: Record<string, [string, string]> = {
  leo: ["LÉO", "#FFFFFF"], nina: ["NINA", "#FF9CC8"], vo: ["VÓ CIDA", "#FFD866"], noel: ["PAPAI NOEL", "#CFE9FF"],
  mae: ["MÃE", "#8FE0A8"], pai: ["PAI", "#FFB347"], tio: ["TIO BETO", "#A9B8D9"],
};
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px #10161A`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

/** Legenda: etiqueta com o nome na cor do personagem e a fala logo abaixo, na mesma cor (Léo: branco itálico, bíblia). Entra e sai seca. */
const Legenda = ({ t }: { t: number }) => {
  const l = t < CARTAO ? T.legendas.find((x) => x.ini <= t && t < x.fim) : undefined;
  if (!l) return null;
  const [nome, cor] = NOMES[l.personagem];
  const texto = l.texto.charAt(0).toUpperCase() + l.texto.slice(1); // caixa padronizada: todo bloco começa com maiúscula
  const tam = Math.min(46, 918 / (texto.length * 0.6));
  // fora da faixa da ação: com a carta aberta na frente (insertos) a legenda desce para baixo da carta
  const top = (t > 47.4 && t < 48.9) || (t > 52.3 && t < 54.3) || (t > 67.5 && t < 70.6) ? "84%" : "66%";
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: FONTE }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
        <div style={{ background: cor, color: "#1E2A30", fontWeight: 900, fontSize: 26, letterSpacing: 3, padding: "4px 16px", borderRadius: 10 }}>{nome}</div>
        <div style={{ color: cor, fontWeight: 900, fontSize: tam, fontStyle: l.personagem === "leo" ? "italic" : "normal", textShadow: "0 3px 10px rgba(0,0,0,0.7)", ...contorno(6) }}>{texto}</div>
      </div>
    </div>
  );
};

/** Olhos fechados (26): tela preta em 80,6; a fresta entre os cílios abre em 85,0 e fica até o cartão. */
const fechado = (t: number) => entre(t, 80.6, 80.8) * (1 - 0.32 * entre(t, 85.0, 85.25));
const Palpebras = ({ t }: { t: number }) => {
  const f = fechado(t);
  if (f < 0.01) return null;
  const h = 50 * f + (f < 0.99 ? 0.6 * Math.sin(t * 37) : 0), borda = "0 0 60px 40px #000";
  return <>
    <div style={{ position: "absolute", left: -100, right: -100, top: 0, height: `${h}%`, background: "#000", boxShadow: borda }} />
    <div style={{ position: "absolute", left: -100, right: -100, bottom: 0, height: `${h}%`, background: "#000", boxShadow: borda }} />
  </>;
};

/** Glitch (decupagem: 76,2–76,8 o CEM e 80,6–81,0 os olhos fechando): quadros soltos com a imagem deslocada e faixas coloridas. shortcut: sem pixelização de verdade (o backdrop-filter sai preto no render); dá para fazer com um passe de pós no ThreeCanvas se o Gabriel pedir */
const glitchEm = (t: number, f: number) => {
  const dentro = (t >= 76.2 && t < 76.8) || (t >= 80.6 && t < 81.0);
  return dentro && Math.abs((Math.sin(f * 12.9898) * 43758.5453) % 1) > 0.55;
};
const Glitch = ({ frame }: { frame: number }) => {
  const r = (k: number) => Math.abs((Math.sin(frame * 78.233 + k * 12.9898) * 43758.5453) % 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: "absolute", left: 0, right: 0, top: `${r(k) * 95}%`, height: 6 + r(k + 9) * 40, background: k % 2 ? "rgba(207,233,255,0.25)" : "rgba(184,50,43,0.3)", transform: `translateX(${(r(k + 4) - 0.5) * 120}px)`, mixBlendMode: "screen" }} />
      ))}
    </AbsoluteFill>
  );
};

/** Pulso visual (~0,4 s) nos trechos de tensão (0–2, 29–32, 70–90): a borda escurece no ritmo de um coração. */
const pulso = (t: number) => {
  const tr = [[0, 2], [29, 32], [70, 90]].some(([a, b]) => t >= a && t < b);
  if (!tr) return 0;
  const fase = (t % 0.8) / 0.4;
  return fase < 1 ? Math.sin(Math.PI * fase) : 0;
};

const Selo = () => (
  <div style={{ position: "absolute", top: "14.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#D21F26", color: "#fff", fontFamily: FONTE, fontWeight: 900, fontSize: 52, letterSpacing: 2, padding: "6px 30px", borderRadius: 12, transform: "scaleX(0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>PARTE 4</div>
  </div>
);

/** Ícone: chama de vela. */
const Chama = () => (
  <svg width="80" height="90" viewBox="0 0 80 90"><path d="M40 4 C54 26 66 38 66 56 C66 74 54 86 40 86 C26 86 14 74 14 56 C14 40 28 30 40 4 Z" fill="#FFD23F" />
    <path d="M40 34 C48 48 54 54 54 64 C54 74 48 80 40 80 C32 80 26 74 26 64 C26 54 34 48 40 34 Z" fill="#fff" /></svg>
);
/** Ícone: escada de mão. */
const Escada = () => (
  <svg width="70" height="92" viewBox="0 0 70 92"><line x1="16" y1="4" x2="10" y2="88" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><line x1="54" y1="4" x2="60" y2="88" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    {[18, 36, 54, 72].map((y) => <line key={y} x1={14 - y * 0.06} y1={y} x2={56 + y * 0.06} y2={y} stroke="#fff" strokeWidth="7" strokeLinecap="round" />)}</svg>
);
const Botao = ({ cor, icone, linhas, s }: { cor: string; icone: React.ReactNode; linhas: [string, string]; s: number }) => (
  <div style={{ opacity: s, transform: `scale(${0.85 + 0.15 * s})`, background: cor, borderRadius: 36, padding: "24px 30px", width: 900, display: "flex", alignItems: "center", gap: 26, boxShadow: "0 8px 28px rgba(0,0,0,0.55)", border: "5px solid rgba(255,255,255,0.9)" }}>
    <div style={{ width: 50, height: 50, borderRadius: 25, background: "#fff", flexShrink: 0, boxShadow: `inset 0 0 0 12px ${cor}` }} />
    {icone}
    <div style={{ color: "#fff", fontWeight: 900, fontSize: 50, lineHeight: 1.08, ...contorno(4) }}>{linhas[0]}<br />{linhas[1]}</div>
  </div>
);
/** Cartão de escolha (texto do roteiro): entra em sequência, ~0,3 s um depois do outro. */
const Cartao = ({ t }: { t: number }) => {
  const d = t - CARTAO, s = (k: number) => entre(d, 0.15 + 0.3 * k, 0.35 + 0.3 * k);
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, alignItems: "center", justifyContent: "center", gap: 44 }}>
      <div style={{ opacity: s(0), color: "#fff", fontWeight: 900, fontSize: 110, lineHeight: 1.02, textAlign: "center", ...contorno(8), whiteSpace: "normal" }}>O QUE VOCÊ<br />FARIA?</div>
      <Botao s={s(1)} cor="#2F6FD6" icone={<Chama />} linhas={["QUEIMAR A CARTA", "NA VELA DO PRESÉPIO"]} />
      <Botao s={s(2)} cor="#D21F26" icone={<Escada />} linhas={["SUBIR A ESCADA", "COM A CARTA"]} />
      <div style={{ opacity: s(3), color: "#FFD23F", fontWeight: 900, fontSize: 54, ...contorno(6) }}>29 minutos. E o “não” já foi.</div>
      <div style={{ opacity: s(4), color: "#FFB020", fontWeight: 900, fontSize: 64, ...contorno(6) }}>Comenta aqui 👇</div>
    </AbsoluteFill>
  );
};

/** limpo: sem selo, legenda nem cartão (quadro para a thumbnail). */
export const Episodio4 = ({ limpo = false }: { limpo?: boolean }) => {
  const frame = useCurrentFrame(), real = frame / FPS, noCartao = real >= CARTAO;
  // no cartão o último quadro fica congelado (só o 3D; o som segue)
  const t = noCartao ? CARTAO - 1 / FPS : real, c = camera(t), c0 = camera(t - 1 / FPS);
  const gl = !noCartao && glitchEm(real, frame);
  // desfoque de movimento nas viradas, proporcional à velocidade da cabeça
  let giro = Math.abs(c.yaw - c0.yaw);
  giro = Math.min(giro, 2 * Math.PI - giro) + Math.abs(c.pitch - c0.pitch) + Math.abs(c.roll - c0.roll) + 0.5 * Math.hypot(c.pos[0] - c0.pos[0], c.pos[1] - c0.pos[1], c.pos[2] - c0.pos[2]);
  const borrao = noCartao ? 14 * entre(real, CARTAO, CARTAO + 0.3) : Math.min(5, giro * 60);
  const p = pulso(real);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("sons/ep04/mix.wav")} />
      <AbsoluteFill style={{ filter: [borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : "", `brightness(${(1.0 * (noCartao ? 1 - 0.6 * entre(real, CARTAO, CARTAO + 0.3) : 1)).toFixed(3)})`, gl ? "saturate(1.3) contrast(1.25)" : ""].join(" ").trim() || undefined, transform: gl ? `translateX(${((frame * 37) % 7) * 6 - 18}px) scale(1.04)` : noCartao ? "scale(1.04)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} dpr={MAXIMA ? 2 : 1} gl={{ antialias: true }} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
          <Camera t={t} />
          <Sombras />
          <Mundo t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* lente: vinheta azul-noite nas bordas (cantos frios; o quente fica só na ação), mais fechada no pulso do coração */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(10,18,40,0) ${56 - 14 * p}%, rgba(10,18,40,${0.6 + 0.3 * p}) 100%)` }} />
      <Palpebras t={t} />
      {gl && <Glitch frame={frame} />}
      {!noCartao && !limpo && <Selo />}
      {!limpo && <Legenda t={real} />}
      {noCartao && !limpo && <Cartao t={real} />}
    </AbsoluteFill>
  );
};
