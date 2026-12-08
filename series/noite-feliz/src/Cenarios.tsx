// Quadros de conferência dos cenários (um quadro por situação, com o elenco no lugar). Só para QA: node scripts/cenarios.mjs
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALVOS, Corredor, Hospedes, LuzCorredor, LuzHospedes, LuzVo, OLHO_ARMARIO, OLHO_VO, QuartoVo, EstadoVo } from "./mundo/Casa";
import { Sombras } from "./mundo/acabamento";
import { Personagem } from "./mundo/Personagem";

type V3 = [number, number, number];
const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};

type Cena = { nome: string; onde: "vo" | "corredor" | "hospedes"; pos: V3; alvo: V3; armario?: number; vo?: EstadoVo; elenco?: React.ReactNode };
const NOEL = <Personagem tipo="noel" p={[0.9, 0, -10]} ry={Math.PI / 2} curva={0.22} cabeca={[0.15, 0, 0]} bracoD={[0.5, 0.15]} />;
const VO_PORTA = <Personagem tipo="vo" p={[-0.72, 0, -1.45]} ry={0.25} olhos="normal" />;
const NINA_CAMA = <Personagem tipo="nina" p={[1.25, 0, 0.15]} ry={Math.PI + 0.65} pose="sentado" assento={0.6} olhos="arregalado" bracoE={[0.9, 0.2]} bracoD={[0.9, 0.2]} />;
const CENAS: Cena[] = [
  { nome: "armário: frestas da veneziana", onde: "hospedes", pos: OLHO_ARMARIO, alvo: ALVOS.fresta, armario: 0, elenco: NOEL },
  { nome: "armário aberto: o Noel", onde: "hospedes", pos: [2.55, 1.62, -10], alvo: ALVOS.noel, armario: 1, elenco: NOEL },
  { nome: "quarto de hóspedes, visão geral", onde: "hospedes", pos: [2.3, 2.2, -8.85], alvo: [0.2, 0.9, -10.6], armario: 1, elenco: NOEL },
  { nome: "corredor: a porta da vó no fim", onde: "corredor", pos: [0, 1.62, -7.9], alvo: ALVOS.corredor_fim,
    elenco: <Personagem tipo="ajudante" p={[0.42, 0, -5.7]} ry={-Math.PI / 2 - 0.4} cabeca={[0, 0, 0.35]} /> },
  { nome: "corredor: a boca da sala", onde: "corredor", pos: [0, 1.62, -5.8], alvo: ALVOS.ajudante_sala,
    elenco: <Personagem tipo="ajudante" p={[-0.85, 0, -6.6]} ry={Math.PI / 2 + 0.3} cabeca={[0, 0, -0.3]} /> },
  { nome: "quarto da vó: a porta", onde: "vo", pos: OLHO_VO, alvo: ALVOS.porta, vo: { vao: 1, botas: true }, elenco: VO_PORTA },
  { nome: "quarto da vó: a cama", onde: "vo", pos: OLHO_VO, alvo: ALVOS.cama, elenco: NINA_CAMA },
  { nome: "quarto da vó: a cômoda", onde: "vo", pos: OLHO_VO, alvo: ALVOS.comoda, vo: { gaveta: 0.7 } },
  { nome: "quarto da vó: a janela", onde: "vo", pos: OLHO_VO, alvo: ALVOS.janela, vo: { janela: 0.85 } },
  { nome: "quarto da vó: o forro", onde: "vo", pos: OLHO_VO, alvo: ALVOS.forro, vo: { poeira: 1.5 } },
  { nome: "quarto da vó, visão geral", onde: "vo", pos: [-1.5, 2.45, 2.0], alvo: [0.6, 0.5, -0.7], vo: { cadeira: 1, vao: 1 }, elenco: <>{VO_PORTA}{NINA_CAMA}</> },
];

export const Cenarios = () => {
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length], t = 3 + f * 0.37;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
        <Cam pos={c.pos} alvo={c.alvo} />
        <Sombras />
        {c.onde === "vo" && <><LuzVo t={t} /><QuartoVo t={t} {...c.vo} /><Corredor t={t} /></>}
        {c.onde === "corredor" && <><LuzCorredor t={t} /><Corredor t={t} /><QuartoVo t={t} /></>}
        {c.onde === "hospedes" && <><LuzHospedes armario={c.armario} /><Hospedes t={t} armario={c.armario} /></>}
        {c.elenco}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};
export const N_CENAS = CENAS.length;
