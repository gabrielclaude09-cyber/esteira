// Ep03 "O farol" (FINAL) completo: lê tudo do src/tempos.json. Mesmo acabamento do ep02 (src/Episodio.tsx), com a luneta e o amanhecer.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras, MAXIMA } from "./mundo/acabamento";
import { Cam, MaosPOV, Mundo, PULSO, camera, escuro } from "./cenas/ep03";
import { FPS, T, entre, mapear, plano } from "./tempo";

const Camera = ({ t }: { t: number }) => {
  const cam = useThree((s) => s.camera), c: Cam = camera(t);
  cam.position.set(...c.pos);
  cam.rotation.set(c.pitch, c.yaw, c.roll, "YXZ");
  cam.updateMatrixWorld();
  return (
    <group position={c.pos} rotation={[c.pitch, c.yaw, c.roll, "YXZ"]} userData={{ semSombra: true }}>
      <MaosPOV t={t} c={c} />
    </group>
  );
};

const FONTE = "Nunito"; // carregada pelo Fichas.tsx (o Root importa os dois)
const CARTAO = plano(29).ini;
const NOMES: Record<string, [string, string]> = {
  davi: ["DAVI", "#FFFFFF"], mae: ["MÃE", "#FFC857"], bento: ["BENTO", "#9BE38A"], prefeito: ["PREFEITO OTÁVIO", "#D7A6FF"], molhados: ["MOLHADOS", "#8FE3C8"],
};
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px #10161A`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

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

/** Glitch (decupagem: 59,7–60,6 e 88–90,5 do roteiro). */
const glitchEm = (t: number, f: number) => {
  const dentro = (t >= mapear(59.7) && t < mapear(60.6)) || (t >= mapear(88.0) && t < mapear(90.5));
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
const pulso = (t: number) => {
  if (!PULSO.some(([a, b]) => t >= mapear(a) && t < mapear(b))) return 0;
  const fase = (t % 0.8) / 0.4;
  return fase < 1 ? Math.sin(Math.PI * fase) : 0;
};

const Selo = () => (
  <div style={{ position: "absolute", top: "14.5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#D21F26", color: "#fff", fontFamily: FONTE, fontWeight: 900, fontSize: 52, letterSpacing: 2, padding: "6px 30px", borderRadius: 12, transform: "scaleX(0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>PARTE 3</div>
  </div>
);

/** Luneta: só o círculo da lente aparece, com a borda escura e um brilho de vidro. */
const Luneta = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle 440px at 50% 44%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 90%, rgba(0,0,0,0.92) 96%, #000 100%)" }}>
    <div style={{ position: "absolute", left: 540 - 440, top: 0.44 * 1920 - 440, width: 880, height: 880, borderRadius: 440, boxShadow: "inset 0 0 0 10px #2A2016, inset 0 0 60px 20px rgba(0,0,0,0.8)" }} />
  </AbsoluteFill>
);

/** Mãe abraçando (azul) e mão de Molhado pingando (vermelho). */
const Casa = () => (
  <svg width="90" height="80" viewBox="0 0 90 80"><path d="M45 8 L84 40 L74 40 L74 74 L16 74 L16 40 L6 40 Z" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
    <path d="M45 66 C30 54 28 44 36 40 C41 38 44 41 45 44 C46 41 49 38 54 40 C62 44 60 54 45 66 Z" fill="#fff" /></svg>
);
const MaoPingando = () => (
  <svg width="90" height="80" viewBox="0 0 90 80"><rect x="24" y="30" width="38" height="30" rx="12" fill="#fff" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={26 + i * 9} y={6 + (i % 3) * 3} width={7} height={30} rx={3.5} fill="#fff" />)}
    <rect x="58" y="36" width="20" height="8" rx="4" fill="#fff" transform="rotate(-30 58 36)" />
    {[30, 44, 56].map((x, i) => <path key={i} d={`M${x} ${66 + i * 2} q4 7 0 10 q-4 -3 0 -10 Z`} fill="#BFE8DA" />)}</svg>
);
const Botao = ({ cor, icone, linhas, s }: { cor: string; icone: React.ReactNode; linhas: [string, string]; s: number }) => (
  <div style={{ opacity: s, transform: `scale(${0.85 + 0.15 * s})`, background: cor, borderRadius: 36, padding: "26px 34px", width: 860, display: "flex", alignItems: "center", gap: 34, boxShadow: "0 8px 28px rgba(0,0,0,0.55)", border: "5px solid rgba(255,255,255,0.9)" }}>
    <div style={{ width: 54, height: 54, borderRadius: 27, background: "#fff", flexShrink: 0, boxShadow: `inset 0 0 0 12px ${cor}` }} />
    {icone}
    <div style={{ color: "#fff", fontWeight: 900, fontSize: 54, lineHeight: 1.08, ...contorno(4) }}>{linhas[0]}<br />{linhas[1]}</div>
  </div>
);
/** Cartão final da série: entra em sequência, ~0,3 s um depois do outro. */
const Cartao = ({ t }: { t: number }) => {
  const d = t - CARTAO, s = (k: number) => entre(d, 0.15 + 0.3 * k, 0.35 + 0.3 * k);
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, alignItems: "center", justifyContent: "center", gap: 40 }}>
      <div style={{ opacity: s(0), background: "#D21F26", color: "#fff", fontWeight: 900, fontSize: 46, letterSpacing: 3, padding: "6px 26px", borderRadius: 12 }}>FIM DA SÉRIE</div>
      <div style={{ opacity: s(0), color: "#fff", fontWeight: 900, fontSize: 100, lineHeight: 1.02, textAlign: "center", ...contorno(8), whiteSpace: "normal" }}>A MÃE<br />VOLTOU MESMO?</div>
      <Botao s={s(1)} cor="#2F6FD6" icone={<Casa />} linhas={["É A MÃE", "DE VERDADE"]} />
      <Botao s={s(2)} cor="#D21F26" icone={<MaoPingando />} linhas={["É UM MOLHADO", "NO LUGAR DELA"]} />
      <div style={{ opacity: s(3), color: "#FFD23F", fontWeight: 900, fontSize: 58, ...contorno(6) }}>A mão dela não secou.</div>
      <div style={{ opacity: s(4), color: "#FFB020", fontWeight: 900, fontSize: 64, ...contorno(6) }}>Comenta aqui 👇</div>
    </AbsoluteFill>
  );
};

/** limpo: sem selo nem legenda (quadro para a thumbnail). semSom: para os quadros de conferência antes da mixagem. */
export const Episodio3 = ({ limpo = false, semSom = false }: { limpo?: boolean; semSom?: boolean }) => {
  const frame = useCurrentFrame(), real = frame / FPS, noCartao = real >= CARTAO;
  const t = noCartao ? CARTAO - 1 / FPS : real, c = camera(t), c0 = camera(t - 1 / FPS);
  const gl = !noCartao && glitchEm(real, frame);
  let giro = Math.abs(c.yaw - c0.yaw);
  giro = Math.min(giro, 2 * Math.PI - giro) + Math.abs(c.pitch - c0.pitch);
  const borrao = noCartao ? 14 * entre(real, CARTAO, CARTAO + 0.3) : c.luneta !== c0.luneta ? 0 : Math.min(5, giro * 60);
  const pu = pulso(real), esc = escuro(real);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {!semSom && <Audio src={staticFile("sons/ep03/mix.wav")} />}
      <AbsoluteFill style={{ filter: [borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : "", noCartao ? `brightness(${1 - 0.6 * entre(real, CARTAO, CARTAO + 0.3)})` : "", gl ? "saturate(1.3) contrast(1.25)" : ""].join(" ").trim() || undefined, transform: gl ? `translateX(${((frame * 37) % 7) * 6 - 18}px) scale(1.04)` : noCartao ? "scale(1.04)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} dpr={MAXIMA ? 2 : 1} gl={{ antialias: true }} shadows flat camera={{ fov: 72, near: 0.02, far: 260 }}>
          <Camera t={t} />
          <Sombras />
          <Mundo t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${55 - 12 * pu}%, rgba(0,0,0,${0.6 + 0.25 * pu}) 100%)` }} />
      {!noCartao && c.luneta && <Luneta />}
      {gl && <Glitch frame={frame} />}
      {!noCartao && esc > 0 && <AbsoluteFill style={{ background: "#000", opacity: esc }} />}
      {!noCartao && !limpo && <Selo />}
      {!limpo && <Legenda t={real} />}
      {noCartao && <Cartao t={real} />}
    </AbsoluteFill>
  );
};
