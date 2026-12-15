// Ep03 "Debaixo da cama" completo: lê tudo do src/tempos.json (do ep03). Animação em src/cenas/ep03.tsx; aqui o acabamento do editor
// (lente, pulso, glitch, legendas, selo PARTE 3 e o cartão de escolha). O Ep02 (aprovado) tinha o seu em src/Episodio.tsx.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras, MAXIMA } from "./mundo/acabamento";
import { MaosPOV, Mundo, camera } from "./cenas/ep03";
import { FPS, T, entre, mapear, plano } from "./tempo";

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
const CARTAO = plano(23).ini;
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
  // fora da faixa da ação: nos planos de estrado/vão sobe para as ripas; nos insertos e no rosto da vó desce para o chão
  const pl = T.planos.find((x) => x.ini <= t && t < x.fim)?.plano ?? "";
  const top = ["04", "08", "11", "20", "21"].includes(pl) ? "27%" : ["09", "13", "14", "15"].includes(pl) ? "83%" : "66%";
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: FONTE }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
        <div style={{ background: cor, color: "#1E2A30", fontWeight: 900, fontSize: 26, letterSpacing: 3, padding: "4px 16px", borderRadius: 10 }}>{nome}</div>
        <div style={{ color: cor, fontWeight: 900, fontSize: tam, fontStyle: l.personagem === "leo" ? "italic" : "normal", textShadow: "0 3px 10px rgba(0,0,0,0.7)", ...contorno(6) }}>{texto}</div>
      </div>
    </div>
  );
};

/** Glitch (decupagem: 84–86 s e 94–97 s do roteiro): quadros soltos com a imagem deslocada e faixas coloridas. shortcut: sem pixelização de verdade (o backdrop-filter sai preto no render); dá para fazer com um passe de pós no ThreeCanvas se o Gabriel pedir */
const glitchEm = (t: number, f: number) => {
  const dentro = (t >= mapear(84) && t < mapear(86)) || (t >= mapear(94) && t < CARTAO);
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

/** Pulso visual (~0,4 s) nos trechos de tensão (0–4, 22–28, 80–97 do roteiro): a borda escurece no ritmo de um coração. */
const pulso = (t: number) => {
  const tr = [[0, 4], [22, 28], [80, 97]].some(([a, b]) => t >= mapear(a) && t < mapear(b));
  if (!tr) return 0;
  const fase = (t % 0.8) / 0.4;
  return fase < 1 ? Math.sin(Math.PI * fase) : 0;
};

const Selo = () => (
  <div style={{ position: "absolute", top: "14.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#D21F26", color: "#fff", fontFamily: FONTE, fontWeight: 900, fontSize: 52, letterSpacing: 2, padding: "6px 30px", borderRadius: 12, transform: "scaleX(0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>PARTE 3</div>
  </div>
);

/** Ícone: olho fechado (cílios para baixo). */
const OlhoFechado = () => (
  <svg width="96" height="70" viewBox="0 0 96 70"><path d="M8 26 Q48 62 88 26" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    {[[20, 40, 12, 56], [36, 47, 32, 64], [60, 47, 64, 64], [76, 40, 84, 56]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#fff" strokeWidth="6" strokeLinecap="round" />)}</svg>
);
/** Ícone: balão de fala com "NÃO". */
const BalaoNao = () => (
  <svg width="96" height="80" viewBox="0 0 96 80"><path d="M10 8 H86 Q92 8 92 14 V50 Q92 56 86 56 H40 L22 74 L26 56 H10 Q4 56 4 50 V14 Q4 8 10 8 Z" fill="#fff" />
    <text x="48" y="42" textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize="28" fill="#D21F26">NÃO</text></svg>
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
      <Botao s={s(1)} cor="#2F6FD6" icone={<OlhoFechado />} linhas={["FECHAR OS OLHOS", "E FINGIR QUE DORME"]} />
      <Botao s={s(2)} cor="#D21F26" icone={<BalaoNao />} linhas={["OLHAR PRA ELE", "E DIZER “NÃO”"]} />
      <div style={{ opacity: s(3), color: "#FFD23F", fontWeight: 900, fontSize: 54, ...contorno(6) }}>36 minutos. E a Nina com soluço.</div>
      <div style={{ opacity: s(4), color: "#FFB020", fontWeight: 900, fontSize: 64, ...contorno(6) }}>Comenta aqui 👇</div>
    </AbsoluteFill>
  );
};

/** limpo: sem selo, legenda nem cartão (quadro para a thumbnail). */
export const Episodio3 = ({ limpo = false }: { limpo?: boolean }) => {
  const frame = useCurrentFrame(), real = frame / FPS, noCartao = real >= CARTAO;
  // no cartão o último quadro fica congelado (só o 3D; o som segue)
  const t = noCartao ? CARTAO - 1 / FPS : real, c = camera(t), c0 = camera(t - 1 / FPS);
  const gl = !noCartao && glitchEm(real, frame);
  // desfoque de movimento nas viradas, proporcional à velocidade da cabeça
  let giro = Math.abs(c.yaw - c0.yaw);
  giro = Math.min(giro, 2 * Math.PI - giro) + Math.abs(c.pitch - c0.pitch) + Math.abs(c.roll - c0.roll) + 2 * Math.hypot(c.pos[0] - c0.pos[0], c.pos[1] - c0.pos[1], c.pos[2] - c0.pos[2]);
  const borrao = noCartao ? 14 * entre(real, CARTAO, CARTAO + 0.3) : Math.min(5, giro * 60);
  const p = pulso(real);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("sons/ep03/mix.wav")} />
      <AbsoluteFill style={{ filter: [borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : "", `brightness(${(1.0 * (noCartao ? 1 - 0.6 * entre(real, CARTAO, CARTAO + 0.3) : 1)).toFixed(3)})`, gl ? "saturate(1.3) contrast(1.25)" : ""].join(" ").trim() || undefined, transform: gl ? `translateX(${((frame * 37) % 7) * 6 - 18}px) scale(1.04)` : noCartao ? "scale(1.04)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} dpr={MAXIMA ? 2 : 1} gl={{ antialias: true }} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
          <Camera t={t} />
          <Sombras />
          <Mundo t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* lente: vinheta azul-noite nas bordas (cantos frios; o quente fica só na ação), mais fechada no pulso do coração */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(10,18,40,0) ${56 - 14 * p}%, rgba(10,18,40,${0.6 + 0.3 * p}) 100%)` }} />
      {gl && <Glitch frame={frame} />}
      {!noCartao && !limpo && <Selo />}
      {!limpo && <Legenda t={real} />}
      {noCartao && !limpo && <Cartao t={real} />}
    </AbsoluteFill>
  );
};
