// Ep02 completo: lê tudo do src/tempos.json. A prévia (A8) são os quadros 0–719.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras, MAXIMA } from "./mundo/acabamento";
import { MaosPOV, Mundo, camera } from "./cenas/ep02";
import { FPS, T, entre, mapear, plano } from "./tempo";

const Camera = ({ t }: { t: number }) => {
  const cam = useThree((s) => s.camera), c = camera(t);
  cam.position.set(...c.pos);
  cam.rotation.set(c.pitch, c.yaw, c.roll, "YXZ");
  cam.updateMatrixWorld();
  return (
    <group position={c.pos} rotation={[c.pitch, c.yaw, c.roll, "YXZ"]}>
      <MaosPOV t={t} />
    </group>
  );
};

const FONTE = "Nunito"; // carregada pelo Fichas.tsx (o Root importa os dois)
const CARTAO = plano(29).ini;
const NOMES: Record<string, [string, string]> = {
  leo: ["LÉO", "#FFFFFF"], nina: ["NINA", "#FF9CC8"], vo: ["VÓ CIDA", "#FFD866"], noel: ["PAPAI NOEL", "#CFE9FF"],
  mae: ["MÃE", "#8FE0A8"], pai: ["PAI", "#FFB347"], tio: ["TIO BETO", "#A9B8D9"],
};
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px #10161A`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

/** Legenda: etiqueta com o nome na cor do personagem e a fala logo abaixo, na mesma cor. Entra e sai seca. */
const Legenda = ({ t }: { t: number }) => {
  const l = t < CARTAO ? T.legendas.find((x) => x.ini <= t && t < x.fim) : undefined;
  if (!l) return null;
  const [nome, cor] = NOMES[l.personagem];
  const tam = Math.min(44, 918 / (l.texto.length * 0.6));
  return (
    <div style={{ position: "absolute", top: "65.5%", left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: FONTE }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
        <div style={{ background: cor, color: "#1E2A30", fontWeight: 900, fontSize: 26, letterSpacing: 3, padding: "4px 16px", borderRadius: 10 }}>{nome}</div>
        <div style={{ color: cor, fontWeight: 900, fontSize: tam, textShadow: "0 3px 10px rgba(0,0,0,0.7)", ...contorno(6) }}>{l.texto}</div>
      </div>
    </div>
  );
};

/** Olhos fechados (decupagem): 1 = tela preta, 0,86 = espiando por uma fresta, a borda escura tremendo. */
const fechado = (t: number) => {
  const fecha = entre(t, mapear(38.2), mapear(38.2) + 0.2), fresta = entre(t, mapear(43.9), mapear(43.9) + 0.25), abre = entre(t, mapear(46.1), mapear(46.1) + 0.3);
  return fecha * (1 - 0.2 * fresta) * (1 - abre);
};
const Palpebras = ({ t }: { t: number }) => {
  const f = fechado(t);
  if (f < 0.01) return null;
  const h = 50 * f + (f < 0.99 ? 0.6 * Math.sin(t * 37) : 0);
  const borda = "0 0 60px 40px #000";
  return (
    <>
      <div style={{ position: "absolute", left: -100, right: -100, top: 0, height: `${h}%`, background: "#000", boxShadow: borda }} />
      <div style={{ position: "absolute", left: -100, right: -100, bottom: 0, height: `${h}%`, background: "#000", boxShadow: borda }} />
    </>
  );
};

/** Glitch (decupagem: 84–86 s e 96–100 s do roteiro): quadros soltos com a imagem deslocada e faixas coloridas. shortcut: sem pixelização de verdade; dá para fazer com um passe de pós no ThreeCanvas se o Gabriel pedir */
const glitchEm = (t: number, f: number) => {
  const dentro = (t >= mapear(84) && t < mapear(86)) || (t >= mapear(96) && t < CARTAO);
  return dentro && (Math.sin(f * 12.9898) * 43758.5453) % 1 > 0.55;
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

/** Pulso visual (~0,4 s) nos trechos de tensão: a borda escurece no ritmo de um coração. */
const pulso = (t: number) => {
  const tr = [[0, 9], [34, 38], [75, 100]].some(([a, b]) => t >= mapear(a) && t < mapear(b));
  if (!tr) return 0;
  const fase = (t % 0.8) / 0.4;
  return fase < 1 ? Math.sin(Math.PI * fase) : 0;
};

const Selo = () => (
  <div style={{ position: "absolute", top: "14.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#D21F26", color: "#fff", fontFamily: FONTE, fontWeight: 900, fontSize: 52, letterSpacing: 2, padding: "6px 30px", borderRadius: 12, transform: "scaleX(0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>PARTE 2</div>
  </div>
);

const Cama = () => (
  <svg width="96" height="70" viewBox="0 0 96 70"><rect x="4" y="8" width="8" height="58" rx="3" fill="#fff" /><rect x="84" y="30" width="8" height="36" rx="3" fill="#fff" /><rect x="12" y="36" width="72" height="16" rx="4" fill="#fff" /><rect x="16" y="22" width="22" height="13" rx="6" fill="#fff" /></svg>
);
const Janela = () => (
  <svg width="80" height="80" viewBox="0 0 80 80"><rect x="6" y="6" width="68" height="68" rx="5" fill="none" stroke="#fff" strokeWidth="7" /><line x1="40" y1="6" x2="40" y2="74" stroke="#fff" strokeWidth="6" /><line x1="6" y1="40" x2="74" y2="40" stroke="#fff" strokeWidth="6" /></svg>
);
const Botao = ({ cor, icone, linhas, s }: { cor: string; icone: React.ReactNode; linhas: [string, string]; s: number }) => (
  <div style={{ opacity: s, transform: `scale(${0.85 + 0.15 * s})`, background: cor, borderRadius: 36, padding: "26px 34px", width: 860, display: "flex", alignItems: "center", gap: 34, boxShadow: "0 8px 28px rgba(0,0,0,0.55)", border: "5px solid rgba(255,255,255,0.9)" }}>
    <div style={{ width: 54, height: 54, borderRadius: 27, background: "#fff", flexShrink: 0, boxShadow: `inset 0 0 0 12px ${cor}` }} />
    {icone}
    <div style={{ color: "#fff", fontWeight: 900, fontSize: 54, lineHeight: 1.08, ...contorno(4) }}>{linhas[0]}<br />{linhas[1]}</div>
  </div>
);
/** Cartão de escolha: entra em sequência, ~0,3 s um depois do outro. */
const Cartao = ({ t }: { t: number }) => {
  const d = t - CARTAO, s = (k: number) => entre(d, 0.15 + 0.3 * k, 0.35 + 0.3 * k);
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, alignItems: "center", justifyContent: "center", gap: 46 }}>
      <div style={{ opacity: s(0), color: "#fff", fontWeight: 900, fontSize: 110, lineHeight: 1.02, textAlign: "center", ...contorno(8), whiteSpace: "normal" }}>O QUE VOCÊ<br />FARIA?</div>
      <Botao s={s(1)} cor="#2F6FD6" icone={<Cama />} linhas={["ESCONDER DEBAIXO", "DA CAMA DA VÓ"]} />
      <Botao s={s(2)} cor="#D21F26" icone={<Janela />} linhas={["PULAR A JANELA", "PRO QUINTAL"]} />
      <div style={{ opacity: s(3), color: "#FFD23F", fontWeight: 900, fontSize: 58, ...contorno(6) }}>45 minutos pra meia-noite.</div>
      <div style={{ opacity: s(4), color: "#FFB020", fontWeight: 900, fontSize: 64, ...contorno(6) }}>Comenta aqui 👇</div>
    </AbsoluteFill>
  );
};

/** limpo: sem selo nem legenda (quadro para a thumbnail). */
export const Episodio = ({ limpo = false }: { limpo?: boolean }) => {
  const frame = useCurrentFrame(), real = frame / FPS, noCartao = real >= CARTAO;
  // no cartão o último quadro fica congelado (só o 3D; o som segue)
  const t = noCartao ? CARTAO - 1 / FPS : real, c = camera(t), c0 = camera(t - 1 / FPS);
  const gl = !noCartao && glitchEm(real, frame);
  // desfoque de movimento nas viradas, proporcional à velocidade da cabeça
  let giro = Math.abs(c.yaw - c0.yaw);
  giro = Math.min(giro, 2 * Math.PI - giro) + Math.abs(c.pitch - c0.pitch);
  const borrao = noCartao ? 14 * entre(real, CARTAO, CARTAO + 0.3) : Math.min(5, giro * 60);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("sons/ep02/mix.wav")} />
      <AbsoluteFill style={{ filter: [borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : "", noCartao ? `brightness(${1 - 0.6 * entre(real, CARTAO, CARTAO + 0.3)})` : "", gl ? "saturate(1.3) contrast(1.25)" : ""].join(" ").trim() || undefined, transform: gl ? `translateX(${((frame * 37) % 7) * 6 - 18}px) scale(1.04)` : noCartao ? "scale(1.04)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} dpr={MAXIMA ? 2 : 1} gl={{ antialias: true }} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
          <Camera t={t} />
          <Sombras />
          <Mundo t={t} onde={c.onde} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* lente: vinheta escura nas bordas. shortcut: sem olho-de-peixe nem aberração cromática; entram no acabamento do editor se o Gabriel pedir */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${55 - 12 * pulso(real)}%, rgba(0,0,0,${0.6 + 0.25 * pulso(real)}) 100%)` }} />
      {gl && <Glitch frame={frame} />}
      <Palpebras t={real} />
      {!noCartao && !limpo && <Selo />}
      {!limpo && <Legenda t={real} />}
      {noCartao && <Cartao t={real} />}
    </AbsoluteFill>
  );
};
