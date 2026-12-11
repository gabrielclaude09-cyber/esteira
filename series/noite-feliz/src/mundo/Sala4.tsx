// PARTE 4: a sala da base fixa (src/mundo/cenarios/sala.tsx, estado "natal", luz cortada) + a camada da série:
// a carta da Nina num galho alto, o presépio com a vela acesa na estante, os ajudantes de mãos dadas em roda
// em volta da árvore e, ao fundo da sala de jantar, a porta dos fundos aberta com a escada no quintal ao luar.
// A geometria da base não muda (regra do cenógrafo): tudo aqui só ACRESCENTA objetos nos ENCAIXES.
import React from "react";
import * as THREE from "three";
import { Sala, ENCAIXES as ENC } from "./cenarios/sala";
import { Caixa, Cil, Bola, useCanvas } from "./pecas";
import { Personagem } from "./Personagem";

type V3 = [number, number, number];
const ARV = ENC.canto_livre.p; // centro da árvore (−2,45; 0; 0,5)
/** Onde a carta pendura (galho alto, do lado da sala). */
export const CARTA_GALHO: V3 = [ARV[0] + 0.3, 1.45, ARV[2] - 0.22];
export const VELA_PRESEPIO: V3 = [-2.62, 1.31, -1.05];
export const PORTA_FUNDOS: V3 = [5.8, 1.05, -3.12];
export const OLHOS4: Record<string, V3> = { entrada: [0.9, 1.6, 2.5], atras_sofa: [0.35, 0.82, 2.85], arvore: [-1.6, 1.6, 0.9] };

function desenhaCartaFrente(c: CanvasRenderingContext2D) {
  c.fillStyle = "#F4F1EA"; c.fillRect(0, 0, 256, 340);
  c.strokeStyle = "#BFD3E6"; c.lineWidth = 2; for (let y = 60; y < 340; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
  c.fillStyle = "#C8302C"; c.font = "bold 34px 'Comic Sans MS', sans-serif"; c.textAlign = "center";
  c.fillText("PAPAI", 128, 110); c.fillText("NOEL", 128, 150);
  c.fillStyle = "#3A6FB0"; c.font = "26px 'Comic Sans MS', sans-serif"; c.fillText("da Nina", 128, 205);
  c.fillStyle = "#FF9CC8"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(80 + i * 48, 260, 12, 0, 7); c.fill(); }
}
/** A família de mãos dadas no telhado, ao lado do trenó (desenho de criança). */
function desenhaCartaGrande(c: CanvasRenderingContext2D) {
  const W = 768, H = 1024; c.fillStyle = "#F4F1EA"; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#BFD3E6"; c.lineWidth = 3; for (let y = 120; y < H; y += 56) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = "#2A2A3A"; c.font = "bold 50px 'Comic Sans MS', sans-serif"; c.textAlign = "left";
  ["Querido Papai Noel,", "quero minha família", "junta pra sempre."].forEach((l, i) => c.fillText(l, 50, 100 + i * 66));
  // telhado
  c.fillStyle = "#C8302C"; c.beginPath(); c.moveTo(90, 760); c.lineTo(384, 560); c.lineTo(680, 760); c.closePath(); c.fill();
  c.fillStyle = "#F1E3C6"; c.fillRect(150, 760, 470, 180); c.fillStyle = "#7A4E2D"; c.fillRect(350, 840, 70, 100);
  // família de palitinho em cima do telhado, de mãos dadas
  const cores = ["#3A6FB0", "#2F6B4F", "#D9A441", "#B8322B", "#FF9CC8"];
  const xs = [200, 280, 360, 440, 520], ys = [690, 636, 582, 636, 690];
  xs.forEach((x, i) => { const y = ys[i] - 60; c.fillStyle = "#C99272"; c.beginPath(); c.arc(x, y - 40, 20, 0, 7); c.fill();
    c.strokeStyle = cores[i]; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y + 30); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.moveTo(x, y + 30); c.lineTo(x - 16, y + 62); c.moveTo(x, y + 30); c.lineTo(x + 16, y + 62); c.stroke();
    c.fillStyle = "#2A2A3A"; c.beginPath(); c.arc(x - 7, y - 44, 3, 0, 7); c.arc(x + 7, y - 44, 3, 0, 7); c.fill(); });
  // trenó e o Noel ao lado
  c.strokeStyle = "#7E1620"; c.lineWidth = 12; c.beginPath(); c.moveTo(560, 600); c.lineTo(740, 600); c.quadraticCurveTo(760, 580, 748, 548); c.stroke();
  c.fillStyle = "#7E1620"; c.fillRect(570, 470, 150, 110);
  c.fillStyle = "#7E1620"; c.fillRect(615, 400, 70, 80);{/* corpo do Noel */}
  c.fillStyle = "#E8C8A8"; c.beginPath(); c.arc(650, 360, 34, 0, 7); c.fill();
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(616, 368); c.quadraticCurveTo(650, 450, 684, 368); c.fill();{/* barba */}
  c.fillStyle = "#C8302C"; c.beginPath(); c.moveTo(614, 345); c.lineTo(650, 290); c.lineTo(688, 345); c.fill(); c.fillStyle = "#FFFFFF"; c.fillRect(612, 338, 78, 12);
  c.fillStyle = "#3A6FB0"; c.beginPath(); c.arc(638, 356, 7, 0, 7); c.arc(662, 356, 7, 0, 7); c.fill();
  c.fillStyle = "#CFE9FF"; c.beginPath(); c.arc(638, 356, 4, 0, 7); c.arc(662, 356, 4, 0, 7); c.fill();
  // estrelas, lua e a assinatura
  c.fillStyle = "#F2B84B"; [[110, 300], [620, 300], [700, 380], [170, 420]].forEach(([x, y]) => { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 20, a = (k * Math.PI) / 5; c.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r); } c.fill(); });
  c.fillStyle = "#FF9CC8"; c.font = "bold 58px 'Comic Sans MS', sans-serif"; c.fillText("Nina ♥", 470, 1000);
  // a lanterna do celular: centro claro, bordas escurecendo, e a dobra do meio
  const v = c.createRadialGradient(384, 520, 200, 384, 520, 640); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(20,14,10,0.55)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(0,0,0,0.08)"; c.fillRect(0, 505, W, 6); c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(0, 511, W, 4);
}

const Carta = ({ w, h, tx }: { w: number; h: number; tx: THREE.Texture }) => (
  <mesh userData={{ semSombra: true }}><planeGeometry args={[w, h]} /><meshToonMaterial map={tx} side={THREE.DoubleSide} /></mesh>
);
/** A carta pendurada no galho por um barbante (some quando `pegou`). */
export const CartaNoGalho = ({ balanca = 0 }: { balanca?: number }) => {
  const tx = useCanvas(256, 340, desenhaCartaFrente, "carta-nina-frente");
  return <group position={CARTA_GALHO} rotation={[0, 2.37, balanca * 0.15]}>
    <Cil p={[0, 0.03, 0]} r1={0.003} h={0.06} cor="#C8302C" />
    <group position={[0, -0.1, 0]}><Carta w={0.2} h={0.26} tx={tx} /></group>
  </group>;
};
/** A carta dobrada na mão (Parte 4, plano 16 em diante): o mesmo papel do galho, em coordenadas da mão. */
export const CartaPequena = ({ p = [0, 0, 0], r, w = 0.12 }: { p?: V3; r?: V3; w?: number }) => {
  const tx = useCanvas(256, 340, desenhaCartaFrente, "carta-nina-frente");
  return <group position={p} rotation={r}><mesh><planeGeometry args={[w, (w * 340) / 256]} /><meshToonMaterial map={tx} side={THREE.DoubleSide} /></mesh></group>;
};
/** Inserto: a carta aberta nas mãos (letra grande, lida em 1 s). */
export const CartaGrande = ({ p, r, w = 0.19 }: { p: V3; r?: V3; w?: number }) => {
  const tx = useCanvas(768, 1024, desenhaCartaGrande, "carta-nina-grande");
  return <mesh position={p} rotation={r}><planeGeometry args={[w, (w * 1024) / 768]} /><meshBasicMaterial map={tx} color="#E8E2D6" toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};

/** Presépio na prateleira do meio da estante (de frente para +x), com a vela acesa. */
export const Presepio = ({ t = 0 }: { t?: number }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.7);
  return <group position={[-2.7, 1.12, -1.2]} rotation={[0, Math.PI / 2, 0]}>
    <Caixa p={[0, 0.005, 0]} s={[0.5, 0.01, 0.2]} cor="#C8B07A" />{/* palha */}
    <Caixa p={[0, 0.13, -0.08]} s={[0.36, 0.24, 0.02]} cor="#6A4428" />
    <Caixa p={[0, 0.27, -0.02]} r={[0.35, 0, 0]} s={[0.42, 0.02, 0.17]} cor="#5A3A24" />{/* telhadinho */}
    <Caixa p={[0, 0.04, 0.02]} s={[0.08, 0.04, 0.05]} cor="#8A6A3A" />{/* manjedoura */}
    <Bola p={[0, 0.07, 0.02]} r={1} s={[0.02, 0.015, 0.015]} cor="#F0D8B8" />
    {[[-0.1, "#3A6FB0"], [0.1, "#7A4E2D"], [-0.18, "#C8302C"], [0.18, "#2F6B4F"]].map(([x, cor]) => (
      <group key={String(x)} position={[x as number, 0, 0.03]}><Cil p={[0, 0.05, 0]} r1={0.012} r2={0.025} h={0.1} cor={cor as string} /><Bola p={[0, 0.11, 0]} r={1} s={[0.014, 0.014, 0.014]} cor="#E8C8A0" /></group>))}
    <Bola p={[0.14, 0.03, 0.06]} r={1} s={[0.035, 0.022, 0.02]} cor="#EDE6D6" />{/* carneirinho */}
    <mesh position={[0, 0.33, -0.06]}><octahedronGeometry args={[0.025, 0]} /><meshBasicMaterial color="#F2B84B" /></mesh>
    {/* a vela (na frente, à direita de quem olha) */}
    <group position={[0.2, 0, 0.07]}>
      <Cil p={[0, 0.005, 0]} r1={0.03} h={0.01} cor="#B8A27A" />
      <Cil p={[0, 0.05, 0]} r1={0.012} h={0.09} cor="#F4EEDC" />
      <mesh position={[0, 0.11, 0]} scale={[0.008, 0.02 * fl, 0.008]} userData={{ sem: true }}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#FFD27A" toneMapped={false} /></mesh>
      <pointLight position={[0, 0.14, 0.05]} intensity={0.9 * fl} color="#FFB860" decay={2} distance={2.6} />
    </group>
  </group>;
};

/** Os ajudantes de mãos dadas em roda (arco aberto para a parede) em volta da árvore, rostos para dentro. */
export const RodaAjudantes = ({ vira = -1, cabeca = 0 }: { vira?: number; cabeca?: number }) => <>{
  [-1.35, -0.7, 0, 0.7, 1.35].map((a, i) => {
    const x = ARV[0] + 0.8 * Math.cos(a), z = ARV[2] + 0.8 * Math.sin(a), ry = Math.atan2(ARV[0] - x, ARV[2] - z);
    return <Personagem key={i} tipo="ajudante" p={[x, 0, z]} ry={ry} bracoE={[0.25, 1.05]} bracoD={[0.25, 1.05]} cabeca={i === vira ? [0.05, cabeca, 0] : [0, 0, 0]} />;
  })}</>;

/** A porta dos fundos aberta, vista de longe pelo vão escuro da cozinha: o quintal ao luar e a escada encostada no telhado da edícula. */
export const PortaFundos = () => {
  const tx = useCanvas(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1A2A4A"); g.addColorStop(0.6, "#3A5070"); g.addColorStop(1, "#22303A"); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
    c.fillStyle = "#CFE9FF"; c.beginPath(); c.arc(190, 70, 22, 0, 7); c.fill();
    c.fillStyle = "#EAF4FF"; for (let i = 0; i < 14; i++) c.fillRect((i * 97) % 256, (i * 53) % 200, 2, 2);
    c.fillStyle = "#0E1622"; c.beginPath(); c.arc(50, 240, 70, 0, 7); c.arc(100, 200, 60, 0, 7); c.fill(); c.fillRect(70, 260, 14, 160);{/* pé de manga */}
    c.fillStyle = "#2A2A30"; c.fillRect(120, 250, 136, 70); c.fillStyle = "#5A2A20"; c.fillRect(110, 236, 146, 18);{/* edícula e telha */}
    c.strokeStyle = "#B8C8D8"; c.lineWidth = 7; c.beginPath(); c.moveTo(150, 470); c.lineTo(190, 226); c.moveTo(190, 470); c.lineTo(228, 226); c.stroke();
    c.lineWidth = 5; for (let k = 0; k < 8; k++) { const y = 450 - k * 30, d = (470 - y) * 0.16; c.beginPath(); c.moveTo(150 + d, y); c.lineTo(190 + d, y); c.stroke(); }
    c.strokeStyle = "#8A9AAA"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 300); c.lineTo(120, 290); c.stroke();{/* varal */}
    c.fillStyle = "#3A3A3A"; c.fillRect(0, 440, 256, 72);
  }, "porta-fundos-luar");
  return <group position={PORTA_FUNDOS}>
    <Caixa p={[0, 0, -0.01]} s={[0.74, 1.62, 0.02]} cor="#2A2018" />
    <mesh position={[0, 0, 0.005]} userData={{ semSombra: true }}><planeGeometry args={[0.62, 1.5]} /><meshBasicMaterial map={tx} toneMapped={false} /></mesh>
    <pointLight position={[0, 0.3, 0.6]} intensity={0.8} color="#CFE9FF" decay={2} distance={3.5} />
  </group>;
};

/** Luz da Parte 4 na sala: luz cortada, só o pisca-pisca, a vela do presépio e o luar pela janela. */
export const LuzSala4 = ({ t = 0, pisca = 1 }: { t?: number; /** o pisca-pisca (0 = apagado: o tranco do CEM) */ pisca?: number }) => <>
  <pointLight position={[ARV[0] + 0.5, 1.2, ARV[2] + 0.4]} intensity={1.4 * pisca * (0.75 + 0.25 * Math.sin(t * 5))} color={Math.sin(t * 2.5) > 0 ? "#FF7A5A" : "#7AA8FF"} decay={1.4} distance={6} />
  <spotLight position={[2.1, 2.0, -3.4]} target-position={[1.2, 0, 0.6]} angle={0.7} penumbra={0.6} intensity={6} color="#9FC4FF" castShadow decay={1.5} distance={9} />
  <hemisphereLight args={["#24304F", "#0C0A08", 0.35]} />
  <ambientLight intensity={0.08} />
</>;

export const Sala4 = ({ t = 0, carta = true, vira = -1, cabeca = 0, arcoAberto = false }: { t?: number; carta?: boolean; vira?: number; cabeca?: number; /** episódio: o corredor de verdade encaixado no arco */ arcoAberto?: boolean }) => <>
  <Sala hora="noite" estado="natal" luzes={false} t={t} portaCozinha={-1.45} arcoAberto={arcoAberto} />
  {carta && <CartaNoGalho balanca={Math.sin(t * 2)} />}
  <Presepio t={t} />
  <RodaAjudantes vira={vira} cabeca={cabeca} />
  <PortaFundos />
</>;
