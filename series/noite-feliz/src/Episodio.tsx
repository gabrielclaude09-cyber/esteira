// Ep02 completo: lê tudo do src/tempos.json. A prévia (A8) são os quadros 0–719.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras } from "./mundo/acabamento";
import { MaosPOV, Mundo, camera } from "./cenas/ep02";
import { FPS } from "./tempo";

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

export const Episodio = () => {
  const frame = useCurrentFrame(), t = frame / FPS, c = camera(t), c0 = camera(t - 1 / FPS);
  // desfoque de movimento nas viradas, proporcional à velocidade da cabeça
  let giro = Math.abs(c.yaw - c0.yaw);
  giro = Math.min(giro, 2 * Math.PI - giro) + Math.abs(c.pitch - c0.pitch);
  const borrao = Math.min(5, giro * 60);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("sons/ep02/mix.wav")} />
      <AbsoluteFill style={{ filter: borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
          <Camera t={t} />
          <Sombras />
          <Mundo t={t} onde={c.onde} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* lente: vinheta escura nas bordas. shortcut: sem olho-de-peixe nem aberração cromática; entram no acabamento do editor se o Gabriel pedir */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};
