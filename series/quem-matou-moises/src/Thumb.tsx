// Quadro da thumbnail (bíblia, seção 9): POV na laje no pôr do sol roxo, pipas e fogos no céu; em primeiro plano o Sorridente
// com o rosto do Moisés, a cabeça inclinada e os olhos pretos. Mesmo mundo e mesmo elenco do episódio (base-favela, base-personagens).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill } from "remotion";
import * as FV from "./mundo/cenarios/favela";
import { SombrasBase } from "./mundo/cenarios/pecas-base";
import { Personagem } from "./mundo/base/Personagem";
import { QUEM_MATOU_MOISES as EL } from "./mundo/base/elenco";

type V3 = [number, number, number];
const OLHO: V3 = [0.9, 4.35, -0.9], ALVO: V3 = [-0.1, 4.45, -3.6], SORR: V3 = [-0.05, 2.8, -2.75];
const Cam = () => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...OLHO); cam.lookAt(...ALVO); cam.updateMatrixWorld();
  return null;
};
export const Thumb = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 700 }}>
      <Cam />
      <SombrasBase />
      <FV.LuzFavela hora="entardecer" foco={OLHO} raio={10} onde="laje" />
      <FV.Favela hora="entardecer" onde="laje" t={30} jogo={{ placar: "0 × 0", tempo: "38' 2ºT" }} fogos={1.3} pipas />
      <Personagem c={EL[7]} p={SORR} ry={Math.atan2(OLHO[0] - SORR[0], OLHO[2] - SORR[2])} cabeca={[0.05, 0, 0.42]} />
    </ThreeCanvas>
  </AbsoluteFill>
);
