// Fichas de aprovação dos personagens: um quadro por personagem (frente, lado, costas, rosto) e um quadro de escala.
// Copie para src/Fichas.tsx. Precisa que src/mundo/Personagem.tsx exporte Personagem, Tipo, VISUAL (altura, rc) e alturaDe(tipo).
// Registre no Root: <Composition id="Fichas" component={Fichas} durationInFrames={ELENCO.length + 1} fps={24} width={1920} height={1080} />
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Personagem, Tipo, VISUAL, alturaDe } from "./mundo/Personagem";
import { GRAD } from "./mundo/pecas";

const fontFamily = "Nunito";
const espera = delayRender("fonte Nunito");
Promise.all(["latin", "latin-ext"].map((s) => new FontFace(fontFamily, `url(${staticFile(`fontes/nunito-${s}.woff2`)})`, { weight: "200 1000" }).load().then((f) => document.fonts.add(f))))
  .then(() => continueRender(espera), () => continueRender(espera));

/** O que passa da cabeça (gorro, chifres): a altura da ficha não conta isso, mas o quadro precisa de folga. */
const TOPO: Partial<Record<Tipo, number>> = { noel: 0.3, ajudante: 0.24, pai: 0.18, nina: 0.14 };

export const ELENCO: { tipo: Tipo; nome: string; legenda: string; quem: string; cores: [string, string][] }[] = [
  { tipo: "leo", nome: "LÉO (POV)", legenda: "#FFFFFF", quem: "16 anos, medroso e piadista de nervoso. Só braços e mãos aparecem no POV.", cores: [["moletom de rena", "#B8322B"], ["rena", "#F1E3C6"], ["punho", "#8E2520"], ["bermuda", "#3E5A86"], ["chinelo", "#1F1F24"], ["tira", "#E8E2D6"], ["pele", "#C99272"]] },
  { tipo: "nina", nome: "NINA", legenda: "#FF9CC8", quem: "7 anos, irmã do Léo; escreveu a carta.", cores: [["vestido", "#F4F1EA"], ["laço", "#C8302C"], ["chifres", "#8A5A35"], ["sapatilha", "#C8302C"]] },
  { tipo: "vo", nome: "VÓ CIDA", legenda: "#FFD866", quem: "A dona da casa. Sabe de alguma coisa e não conta.", cores: [["xale", "#D9A441"], ["vestido", "#5E4B6B"], ["óculos", "#8A6A3A"], ["cabelo", "#EDEAE3"]] },
  { tipo: "noel", nome: "PAPAI NOEL", legenda: "#CFE9FF", quem: "Mais alto que a porta. Barba que não mexe, olhos que brilham.", cores: [["veludo", "#7E1620"], ["pelo", "#F4F1EA"], ["olhos", "#CFE9FF"], ["sino", "#B07A2E"], ["luva", "#F7F5EF"]] },
  { tipo: "ajudante", nome: "AJUDANTE", legenda: "#9BD6A3", quem: "Boneco de pano com olhos de botão. Não enxerga: escuta.", cores: [["feltro", "#2F7A3A"], ["gola", "#C8302C"], ["guizo", "#D8A531"], ["botão", "#141012"]] },
  { tipo: "mae", nome: "MÃE · SANDRA", legenda: "#8FE0A8", quem: "Prática, ri de tudo. Na Parte 2 só é ouvida no telhado.", cores: [["blusa", "#2F6B4F"], ["calça", "#2E3440"], ["brinco", "#C8302C"]] },
  { tipo: "pai", nome: "PAI · MARCOS", legenda: "#FFB347", quem: "O palhaço da família. Na Parte 2 só pelo telefone e no telhado.", cores: [["camisa de rena", "#3A6FB0"], ["gorro", "#C8302C"], ["bermuda", "#C9B28A"]] },
];

/** Estúdio neutro: chão que recebe sombra, luz principal, preenchimento e contorno (as mesmas regras da cena). */
const Estudio = ({ alvo, dist, alturaCam }: { alvo: number; dist: number; alturaCam: number }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(0, alturaCam, dist);
  cam.lookAt(0, alvo, 0);
  cam.updateMatrixWorld();
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[3, 48]} /><meshToonMaterial color="#5B5048" gradientMap={GRAD} /></mesh>
      <directionalLight position={[-2.2, 4, 3]} intensity={2.3} color="#FFE6CC" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={3} shadow-camera-bottom={-1} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <directionalLight position={[3, 2, 2]} intensity={0.45} color="#B8CCFF" />
      <directionalLight position={[0.5, 3, -4]} intensity={1.0} color="#FFFFFF" />
      <hemisphereLight args={["#FFE6C8", "#3A2A20", 0.35]} />
    </>
  );
};

const Vista = ({ tipo, ry, rosto, w, h }: { tipo: Tipo; ry: number; rosto?: boolean; w: number; h: number }) => {
  const A = alturaDe(tipo) + (TOPO[tipo] ?? 0.04);
  const v = VISUAL[tipo];
  const cabeca = v.altura - v.rc;
  const fov = 30;
  const alvo = rosto ? cabeca + v.rc * 0.15 + (TOPO[tipo] ?? 0) * 0.35 : A / 2;
  const meia = rosto ? v.rc * 2.1 + (TOPO[tipo] ?? 0) * 0.45 : A * 0.56;
  const dist = meia / Math.tan(((fov / 2) * Math.PI) / 180);
  return (
    <ThreeCanvas width={w} height={h} shadows flat style={{ background: "linear-gradient(#3B3F52,#1E2130)" }} camera={{ fov, near: 0.05, far: 50 }}>
      <Estudio alvo={alvo} dist={dist} alturaCam={alvo + (rosto ? 0.02 : 0.15)} />
      <Personagem tipo={tipo} p={[0, 0, 0]} ry={ry} olhos="normal" bracoE={[0, 0.12]} bracoD={[0, 0.12]} />
    </ThreeCanvas>
  );
};

const rotulo: React.CSSProperties = { fontFamily, fontWeight: 900, fontSize: 26, color: "#fff", letterSpacing: 3, textAlign: "center", marginTop: 8 };

const Ficha = ({ i }: { i: number }) => {
  const e = ELENCO[i];
  const v = VISUAL[e.tipo];
  return (
    <AbsoluteFill style={{ background: "#12141C", padding: 34, fontFamily }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ background: e.legenda, color: "#1E2A30", fontWeight: 900, fontSize: 40, padding: "8px 26px", borderRadius: 999, letterSpacing: 3 }}>{e.nome}</div>
        <div style={{ color: "#fff", fontSize: 30, fontWeight: 800 }}>{v.altura.toFixed(2).replace(".", ",")} m{TOPO[e.tipo] ? ` (+${Math.round(TOPO[e.tipo]! * 100 - 4)} cm de ${e.tipo === "nina" ? "chifres" : "gorro"})` : ""} · {(v.altura / (2 * v.rc)).toFixed(1).replace(".", ",")} cabeças</div>
        <div style={{ color: "#B9BCCB", fontSize: 26, fontWeight: 700, flex: 1 }}>{e.quem}</div>
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 26 }}>
        {[["FRENTE", 0], ["LADO", Math.PI / 2], ["COSTAS", Math.PI]].map(([n, ry]) => (
          <div key={n as string}><Vista tipo={e.tipo} ry={ry as number} w={430} h={800} /><div style={rotulo}>{n}</div></div>
        ))}
        <div>
          <Vista tipo={e.tipo} ry={0} rosto w={500} h={385} />
          <div style={{ height: 30 }} />
          <Vista tipo={e.tipo} ry={0.7} rosto w={500} h={385} />
          <div style={rotulo}>ROSTO · FRENTE E 3/4</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 34, bottom: 22, display: "flex", gap: 22 }}>
        {e.cores.map(([n, c]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, color: "#D9DBE6", fontSize: 22, fontWeight: 800 }}>
            <span style={{ width: 30, height: 30, borderRadius: 8, background: c, border: "2px solid #fff" }} />{n} {c}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Escala: todo o elenco lado a lado, com régua e a porta de 2,10 m. */
const Escala = () => {
  const ordem = ELENCO.map((e) => e.tipo);
  const x = (i: number) => (i - (ordem.length - 1) / 2) * 1.05 + 0.5;
  const Cam = () => {
    const cam = useThree((s) => s.camera);
    cam.position.set(0.3, 1.35, 8.2);
    cam.lookAt(0.3, 1.3, 0);
    cam.updateMatrixWorld();
    return null;
  };
  const px = (m: number) => 1080 * 0.5 - ((m - 1.3) / (2 * 8.2 * Math.tan((15 * Math.PI) / 180))) * 1080; // altura → pixel na tela
  return (
    <AbsoluteFill style={{ background: "#12141C" }}>
      <ThreeCanvas width={1920} height={1080} shadows flat style={{ background: "linear-gradient(#3B3F52,#1E2130)" }} camera={{ fov: 30, near: 0.1, far: 60 }}>
        <Cam />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 6]} /><meshToonMaterial color="#5B5048" gradientMap={GRAD} /></mesh>
        <directionalLight position={[-3, 5, 4]} intensity={2.3} color="#FFE6CC" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
          shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={4} shadow-camera-bottom={-2} shadow-bias={-0.0004} shadow-normalBias={0.02} />
        <directionalLight position={[0.5, 3, -4]} intensity={1.0} />
        <hemisphereLight args={["#FFE6C8", "#3A2A20", 0.4]} />
        {/* porta de referência: 0,90 × 2,10 m */}
        <group position={[-3.0, 0, -0.3]}>
          <mesh position={[0, 1.05, 0]}><boxGeometry args={[0.9, 2.1, 0.05]} /><meshToonMaterial color="#7A4E2D" gradientMap={GRAD} /></mesh>
          <mesh position={[0.32, 1.0, 0.04]}><sphereGeometry args={[0.035, 10, 8]} /><meshToonMaterial color="#D8A531" gradientMap={GRAD} /></mesh>
        </group>
        {ordem.map((t, i) => <Personagem key={t} tipo={t} p={[x(i), 0, 0]} ry={-0.15} olhos="normal" />)}
      </ThreeCanvas>
      {[0, 0.5, 1, 1.5, 2, 2.5].map((m) => (
        <div key={m} style={{ position: "absolute", left: 0, right: 0, top: px(m), borderTop: "2px dashed rgba(255,255,255,0.25)", fontFamily, fontWeight: 800, fontSize: 24, color: "#B9BCCB", paddingLeft: 16 }}>{m ? m.toFixed(1).replace(".", ",") + " m" : "0 · pés"}</div>
      ))}
      <div style={{ position: "absolute", top: 26, width: "100%", textAlign: "center", fontFamily, fontWeight: 900, fontSize: 44, color: "#fff", letterSpacing: 4 }}>ESCALA DO ELENCO · PORTA 2,10 m · ALTURAS SEM GORRO</div>
      <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center", gap: 40, fontFamily, fontWeight: 900, fontSize: 26 }}>
        {ELENCO.map((e) => <span key={e.tipo} style={{ color: e.legenda }}>{e.nome} {VISUAL[e.tipo].altura.toFixed(2).replace(".", ",")} m</span>)}
      </div>
    </AbsoluteFill>
  );
};

export const Fichas = () => {
  const f = useCurrentFrame();
  return f < ELENCO.length ? <Ficha i={f} /> : <Escala />;
};

