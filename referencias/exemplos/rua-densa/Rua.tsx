// Quadros de teste da biblioteca modelos/bairro.tsx (09/12/2026). Para rodar: copie bairro.tsx para src/mundo/ de uma série
// que tenha Personagem e BracoPOV, ponha este arquivo em src/ e registre a composição (ver index.ts).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Sombras } from "./mundo/acabamento";
import { BracoPOV, Personagem } from "./mundo/Personagem";
import { Bairro, Cl, RUA } from "./mundo/bairro";

type V3 = [number, number, number];

// ---------- quadros de teste ----------
const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};
/** Grupo preso à câmera: mão do POV com a lanterna acesa. */
const NaCamera = ({ pos, alvo, children }: { pos: V3; alvo: V3; children: React.ReactNode }) => {
  const q = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...pos); const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...alvo), new THREE.Vector3(0, 1, 0)); o.quaternion.setFromRotationMatrix(m); return o.quaternion.clone(); }, [pos.join(), alvo.join()]);
  return <group position={pos} quaternion={q}>{children}</group>;
};
const Lanterna = () => {
  const alvo = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, -0.35, -3); return o; }, []);
  return <>
    <primitive object={alvo} />
    <spotLight position={[0.2, -0.2, -0.45]} target={alvo} intensity={22} distance={6} decay={1.5} angle={0.32} penumbra={0.5} color="#FFF6DC" />
    <BracoPOV lado={-1} mao={[0.2, -0.24, -0.42]} dedos={[0, 0.2, -1]} fecha={0.8}
      objeto={<group position={[0, 0.06, -0.02]} rotation={[-Math.PI / 2, 0, 0]}><Cl p={[0, 0, 0]} r1={0.022} h={0.2} cor="#1E1E22" /><Cl p={[0, 0.11, 0]} r1={0.03} r2={0.024} h={0.04} cor="#FFF6DC" em="#FFF6DC" emI={1.5} /></group>} />
  </>;
};

type Cena = { nome: string; pos: V3; alvo: V3; mao?: boolean; elenco?: React.ReactNode };
const VO = <Personagem tipo="vo" p={[-1.35, 0, -5.2]} ry={0.45} olhos="arregalado" bracoD={[0.5, 0.3]} />;
const ESPIAO = <Personagem tipo="pai" p={[-RUA - 1.6, 0.15, -27]} ry={1.2} cabeca={[0, -0.4, 0]} />;
export const CENAS: Cena[] = [
  { nome: "rua do bairro, de pé no asfalto", pos: [-0.2, 1.65, -0.6], alvo: [-2.2, 1.5, -30], elenco: <>{VO}{ESPIAO}</> },
  { nome: "debruçado na janela do carro, de cima", pos: [-1.05, 1.72, -6.8], alvo: [-2.95, 0.9, -6.85], mao: true },
  { nome: "olhando para cima: fachadas, fios e céu", pos: [2.2, 1.6, -10], alvo: [6.5, 8.5, -19] },
];
export const N_CENAS = CENAS.length;

export const Rua = () => {
  const f = useCurrentFrame(), c = CENAS[f % CENAS.length];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.03, far: 600 }}>
        <Cam pos={c.pos} alvo={c.alvo} />
        <Sombras />
        <Bairro />
        {c.elenco}
        {c.mao && <NaCamera pos={c.pos} alvo={c.alvo}><Lanterna /></NaCamera>}
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 40, textShadow: "0 2px 8px #000" }}>{c.nome}</div>
    </AbsoluteFill>
  );
};
