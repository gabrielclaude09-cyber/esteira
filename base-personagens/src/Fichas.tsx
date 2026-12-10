// Fichas dos personagens-base: quadro 0 = corpo inteiro (3/4 de frente), quadro 1 = rostos de perto.
// Grupos: arquetipos (camada neutra), noite-feliz, duas-cidades.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Personagem, Camada } from "./Personagem";
import { ARQ_CRUS, DUAS_CIDADES, NOITE_FELIZ, QUEM_MATOU_MOISES } from "./elenco";
import { ARQUETIPOS, V3 } from "./corpo";
import { Sombras } from "./acabamento";

export const GRUPOS: Record<string, { titulo: string; elenco: Camada[]; cols: number }> = {
  arquetipos: { titulo: "Arquétipos (corpo travado)", elenco: ARQ_CRUS, cols: 3 },
  "noite-feliz": { titulo: "Noite Feliz · elenco na base", elenco: NOITE_FELIZ, cols: 2 },
  "duas-cidades": { titulo: "As Duas Cidades · elenco na base", elenco: DUAS_CIDADES, cols: 2 },
  "quem-matou-moises": { titulo: "Quem Matou Moisés? · elenco", elenco: QUEM_MATOU_MOISES, cols: 2 },
};
export type Props = { grupo: string };

const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};

const Ladrilho = ({ c, w, h, H, rosto }: { c: Camada; w: number; h: number; H: number; rosto: boolean }) => {
  const A = ARQUETIPOS[c.arq];
  // rosto: câmera na altura da cabeça, de frente; corpo: 3/4, enquadrando a altura H (a mesma para o grupo todo, para comparar)
  const yCab = (A.altura - A.rc * 1.05 + (A.pescoco ?? 0) * (A.altura - 2 * A.rc) / 1.48) * (c.esticar ?? 1);
  const alvo: V3 = rosto ? [0, yCab, 0] : [0, H * 0.46, 0];
  const d = rosto ? A.rc * 9 : (H / 2) / Math.tan((15 * Math.PI) / 180) * 1.0;
  const giro = rosto ? 0.2 : 0.45;
  return (
    <div style={{ width: w, height: h, position: "relative" }}>
      <ThreeCanvas width={w} height={h} shadows flat camera={{ fov: 30, near: 0.05, far: 50 }}>
        <Cam pos={[Math.sin(giro) * d, alvo[1] + (rosto ? 0.02 : 0.1), Math.cos(giro) * d]} alvo={alvo} />
        <hemisphereLight args={["#E8E4F0", "#4A4038", 1.2]} />
        <directionalLight position={[2.5, 4, 3]} intensity={2.2} color="#FFF4E4" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={3} shadow-camera-bottom={-1} />
        <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#9FB4FF" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.9, 40]} /><meshToonMaterial color="#3A3F4C" /></mesh>
        <Personagem c={c} bracoE={[0.12, 0.12]} bracoD={[0.12, 0.12]} />
        <Sombras />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", color: "#F3EFE6", fontFamily: "sans-serif", fontWeight: 700, fontSize: w > 400 ? 34 : 28, textShadow: "0 2px 6px #000" }}>{c.nome}</div>
    </div>
  );
};

export const Fichas = ({ grupo }: Props) => {
  const rosto = useCurrentFrame() === 1;
  const G = GRUPOS[grupo];
  const linhas = Math.ceil(G.elenco.length / G.cols);
  const w = Math.floor(1080 / G.cols), h = Math.floor((1920 - 110) / linhas);
  const H = Math.max(...G.elenco.map((c) => { const A = ARQUETIPOS[c.arq]; return (A.altura + (A.pescoco ?? 0) * (A.altura - 2 * A.rc) / 1.48) * (c.esticar ?? 1); })) + 0.25;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#1E2230, #2A2F3D)" }}>
      <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "center", color: "#F3EFE6", fontFamily: "sans-serif", fontWeight: 800, fontSize: 44 }}>
        {G.titulo}{rosto ? " · rostos" : ""}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap" }}>
        {G.elenco.map((c) => <Ladrilho key={c.nome} c={c} w={w} h={h} H={H} rosto={rosto} />)}
      </div>
    </AbsoluteFill>
  );
};
