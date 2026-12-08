// Ep01 completo: lê tudo do src/tempos.json. A prévia (A8) são os quadros 0–719.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import "@fontsource/nunito/900.css";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Sombras } from "./mundo/acabamento";
import { MaosPOV, Mundo, camera } from "./cenas/ep01";
import { FPS, plano } from "./tempo";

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
  const giro = Math.abs(c.yaw - c0.yaw) + Math.abs(c.pitch - c0.pitch);
  const borrao = c.onde === c0.onde ? Math.min(5, giro * 60) : 0;
  const rosa = t < plano(1).fim; // 01: tudo rosa
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("sons/ep01/mix.wav")} />
      {c.onde !== "preto" && (
        <AbsoluteFill style={{ filter: borrao > 0.3 ? `blur(${borrao.toFixed(1)}px)` : undefined }}>
          <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 72, near: 0.02, far: 60 }}>
            <Camera t={t} />
            <Sombras />
            <Mundo t={t} frame={frame} onde={c.onde} />
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      {rosa && <AbsoluteFill style={{ background: "#FF3FA4", mixBlendMode: "soft-light", opacity: 0.55 }} />}
      {/* lente: vinheta escura nas bordas. shortcut: sem olho-de-peixe nem aberração cromática; entram no acabamento do editor se o Gabriel pedir */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {c.onde === "preto" && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 110, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>15 MINUTOS<br />ANTES</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
