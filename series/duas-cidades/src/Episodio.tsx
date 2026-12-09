// Ep02 completo: lê tudo do src/tempos.json. A prévia (A8) são os quadros 0–719.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras, MAXIMA } from "./mundo/acabamento";
import { MaosPOV, Mundo, PULSO, camera, escurecimentos } from "./cenas/ep02";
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
const CARTAO = plano(30).ini;
const NOMES: Record<string, [string, string]> = {
  davi: ["DAVI", "#FFFFFF"], mae: ["MÃE", "#FFC857"], bento: ["BENTO", "#9BE38A"], prefeito: ["PREFEITO OTÁVIO", "#D7A6FF"], molhados: ["MOLHADOS", "#8FE3C8"],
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
        <div style={{ color: cor, fontWeight: 900, fontSize: tam, textShadow: "0 3px 10px rgba(0,0,0,0.7)", background: "rgba(10,16,20,0.45)", padding: "2px 14px", borderRadius: 12, ...contorno(6) }}>{l.texto}</div>
      </div>
    </div>
  );
};

/** Glitch (decupagem: 38,3–39,0 e 90,8–93,6 do roteiro): quadros soltos com a imagem deslocada e faixas coloridas. */
const glitchEm = (t: number, f: number) => {
  const dentro = (t >= mapear(38.3) && t < mapear(39.0)) || (t >= mapear(90.8) && t < CARTAO);
  return dentro && Math.abs((Math.sin(f * 12.9898) * 43758.5453) % 1) > 0.72;
};
const Glitch = ({ frame }: { frame: number }) => {
  const r = (k: number) => Math.abs((Math.sin(frame * 78.233 + k * 12.9898) * 43758.5453) % 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: "absolute", left: 0, right: 0, top: `${r(k) * 95}%`, height: 6 + r(k + 9) * 40, background: k % 2 ? "rgba(143,227,200,0.22)" : "rgba(242,212,107,0.25)", transform: `translateX(${(r(k + 4) - 0.5) * 120}px)`, mixBlendMode: "screen" }} />
      ))}
    </AbsoluteFill>
  );
};

/** Pulso visual (~0,4 s) nos trechos de tensão: a borda escurece no ritmo de um coração. */
const pulso = (t: number) => {
  if (!PULSO.some(([a, b]) => t >= mapear(a) && t < mapear(b))) return 0;
  const fase = (t % 0.8) / 0.4;
  return fase < 1 ? Math.sin(Math.PI * fase) : 0;
};
/** Escurecimentos de 0,3 s nos saltos da subida. */
const escuro = (t: number) => Math.max(0, ...escurecimentos.map((e) => 1 - Math.min(1, Math.abs(t - e) / 0.15)));

const Selo = () => (
  <div style={{ position: "absolute", top: "14.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#D21F26", color: "#fff", fontFamily: FONTE, fontWeight: 900, fontSize: 52, letterSpacing: 2, padding: "6px 30px", borderRadius: 12, transform: "scaleX(0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>PARTE 2</div>
  </div>
);

/** Portão aberto (azul) e mão segurando a capa amarela (vermelho). */
const PortaoAberto = () => (
  <svg width="90" height="80" viewBox="0 0 90 80"><rect x="4" y="8" width="8" height="70" rx="2" fill="#fff" /><rect x="78" y="8" width="8" height="70" rx="2" fill="#fff" />
    <path d="M12 14 L32 22 L32 74 L12 70 Z" fill="none" stroke="#fff" strokeWidth="5" /><line x1="22" y1="18" x2="22" y2="72" stroke="#fff" strokeWidth="4" />
    <path d="M78 14 L58 22 L58 74 L78 70 Z" fill="none" stroke="#fff" strokeWidth="5" /><line x1="68" y1="18" x2="68" y2="72" stroke="#fff" strokeWidth="4" /></svg>
);
const MaoCapa = () => (
  <svg width="90" height="80" viewBox="0 0 90 80"><path d="M40 6 L70 6 L84 76 L26 76 Z" fill="#F2C230" stroke="#fff" strokeWidth="4" />
    <rect x="6" y="30" width="34" height="22" rx="10" fill="#fff" />{[0, 1, 2, 3].map((i) => <rect key={i} x={30} y={24 + i * 8} width={20} height={7} rx={3.5} fill="#fff" />)}</svg>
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
      <div style={{ opacity: s(0), color: "#fff", fontWeight: 900, fontSize: 110, lineHeight: 1.02, textAlign: "center", ...contorno(8), whiteSpace: "normal" }}>O QUE O DAVI<br />FAZ?</div>
      <Botao s={s(1)} cor="#2F6FD6" icone={<PortaoAberto />} linhas={["ENTRAR", "E BUSCAR AJUDA"]} />
      <Botao s={s(2)} cor="#D21F26" icone={<MaoCapa />} linhas={["PULAR O PORTÃO", "COM O BENTO"]} />
      <div style={{ opacity: s(3), color: "#FFD23F", fontWeight: 900, fontSize: 58, ...contorno(6) }}>O mar já chegou.</div>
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
  const pu = pulso(real);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("sons/ep02/mix.wav")} />
      <AbsoluteFill style={{ filter: [borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : "", noCartao ? `brightness(${1 - 0.6 * entre(real, CARTAO, CARTAO + 0.3)})` : "", gl ? "saturate(1.3) contrast(1.25)" : ""].join(" ").trim() || undefined, transform: gl ? `translateX(${((frame * 37) % 7) * 6 - 18}px) scale(1.04)` : noCartao ? "scale(1.04)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} dpr={MAXIMA ? 2 : 1} gl={{ antialias: true }} shadows flat camera={{ fov: 72, near: 0.02, far: 200 }}>
          <Camera t={t} />
          <Sombras />
          <Mundo t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* lente: vinheta escura nas bordas, que pulsa nos trechos de tensão */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${55 - 12 * pu}%, rgba(0,0,0,${0.6 + 0.25 * pu}) 100%)` }} />
      {gl && <Glitch frame={frame} />}
      {!noCartao && escuro(real) > 0 && <AbsoluteFill style={{ background: "#000", opacity: escuro(real) }} />}
      {!noCartao && !limpo && <Selo />}
      {!limpo && <Legenda t={real} />}
      {noCartao && <Cartao t={real} />}
    </AbsoluteFill>
  );
};
