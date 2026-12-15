// Quadros de conferência dos cenários (um quadro por situação). Só para QA: node scripts/cenarios.mjs
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ALVOS, COZ_X, Cozinha, OLHO_COZINHA, OLHO_SALA, Sala, VidroTV, telaTV } from "./mundo/Casa";
import { Luz, Sombras } from "./mundo/acabamento";
import { Programa, Sobreposicao, Vista } from "./mundo/Programa";
import { Personagem } from "./mundo/Personagem";

type V3 = [number, number, number];
const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};

/** O que passa numa TV de largura `larg`: programa em miniatura + vidro + rodapé. */
const Transmissao = ({ larg, t, vista = "palco", silencio = false, restantes, ruido = 0.05 }: { larg: number; t: number; vista?: Vista; silencio?: boolean; restantes?: number; ruido?: number }) => {
  const m = telaTV(larg), k = m.fundo / 5.6;
  return (
    <>
      <group position={[0, -m.h / 2, -0.02 - 1.0 * k]}>
        <Programa t={t} k={k} vista={vista} silencio={silencio} recentes={vista === "plateia" ? ["vo"] : []}>
          {vista === "palco" && <Personagem tipo="tio" p={[0, 0, -0.8]} bracoD={[1.0, 0.3]} bracoE={[0.3, 0.6]} />}
        </Programa>
      </group>
      <VidroTV w={m.w} h={m.h} t={t} ruido={ruido} />
      <Sobreposicao w={m.w} h={m.h} restantes={restantes} />
    </>
  );
};

const LuzSala = () => (<>
  <Luz pos={[-1.9, 1.6, -0.2]} alvo={[0.3, 0, 0.6]} intensidade={2.2} cor="#FFB866" angulo={1.2} />
  <hemisphereLight args={["#FFD9A8", "#2A1A10", 0.35]} />
  <directionalLight position={[1.5, 2.2, 3]} intensity={0.35} color="#9FB4FF" />
  <ambientLight intensity={0.12} />
  <pointLight position={[0, 0.8, -0.7]} intensity={1.2} color="#FF3FA4" decay={0} distance={2.4} />
</>);
const LuzCozinha = () => (<>
  <Luz pos={[COZ_X, 2.05, 0.6]} alvo={[COZ_X, 0, 0.6]} intensidade={2.0} cor="#FFE2A8" angulo={1.3} />
  <hemisphereLight args={["#FFE6C8", "#2A1A10", 0.3]} />
  <ambientLight intensity={0.12} />
</>);

const CENAS: { nome: string; onde: "sala" | "cozinha"; pos: V3; alvo: V3; vista?: Vista; silencio?: boolean; restantes?: number }[] = [
  { nome: "sala POV, TV no palco", onde: "sala", pos: OLHO_SALA, alvo: ALVOS.tv },
  { nome: "sala inclinado, SILÊNCIO", onde: "sala", pos: [0, 0.85, -0.2], alvo: ALVOS.tv, silencio: true, restantes: 4 },
  { nome: "sala inclinado, plateia", onde: "sala", pos: [0, 0.85, -0.2], alvo: ALVOS.tv, vista: "plateia", restantes: 3 },
  { nome: "cozinha, TV 14", onde: "cozinha", pos: OLHO_COZINHA, alvo: ALVOS.tv_cozinha },
];

export const Cenarios = () => {
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length], t = 3 + f * 0.37;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
        <Cam pos={c.pos} alvo={c.alvo} />
        <Sombras />
        {c.onde === "sala" ? <><LuzSala /><Sala t={t} telaTV={<Transmissao larg={0.62} t={t} vista={c.vista} silencio={c.silencio} restantes={c.restantes} />} /></>
          : <><LuzCozinha /><Cozinha telaTV={<Transmissao larg={0.44} t={t} />} /></>}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
export const N_CENAS = CENAS.length;
