// Peças comuns da base fixa de cenários: tipos das camadas, material toon, câmera, luz do sol/lua com sombra,
// céu de cada hora, névoa, névoa rasteira, chuva, vaga-lumes e etiquetas dos pontos de encaixe.
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { GRAD, rnd, useCanvas } from "./pecas";

export type V3 = [number, number, number];
export type Hora = "dia" | "entardecer" | "noite" | "madrugada";
export type Clima = "limpo" | "chuva" | "neblina" | "vento";
export type Encaixe = { p: V3; ry: number; nota: string };

/** Material toon da casa. `liso` fica para planos com textura (chão, placa); o facetado vem da geometria (icosaedro de detalhe 0 e 1). */
export const M = ({ cor, map, lado, brilho }: { cor: string; map?: THREE.Texture; lado?: THREE.Side; brilho?: number; liso?: boolean }) =>
  <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : cor} map={map} side={lado} emissive={cor} emissiveIntensity={brilho ?? 0} />;

export const Cam = ({ pos, alvo }: { pos: V3; alvo: V3 }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(...pos); cam.lookAt(...alvo); cam.updateMatrixWorld();
  return null;
};

/** Sol ou lua: luz direcional com sombra cobrindo um quadrado de `raio` metros em volta de `foco`. */
export const Astro = ({ dir, cor, intensidade, foco, raio = 26 }: { dir: V3; cor: string; intensidade: number; foco: V3; raio?: number }) => {
  const alvo = useMemo(() => new THREE.Object3D(), []);
  alvo.position.set(...foco); alvo.updateMatrixWorld();
  const d = new THREE.Vector3(...dir).normalize().multiplyScalar(60);
  return <>
    <primitive object={alvo} />
    <directionalLight position={[foco[0] + d.x, foco[1] + d.y, foco[2] + d.z]} target={alvo} color={cor} intensity={intensidade} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0005} shadow-normalBias={0.04}
      shadow-camera-left={-raio} shadow-camera-right={raio} shadow-camera-top={raio} shadow-camera-bottom={-raio} shadow-camera-near={1} shadow-camera-far={140} />
  </>;
};

/** Céu de cada hora (esfera desenhada em canvas). Nunca liso: nuvens com borda iluminada, sol ou lua, estrelas à noite. */
const CORES_CEU: Record<Hora, { topo: string; meio: string; horiz: string; nuvem: string; borda: string; astro: string; estrelas: number }> = {
  dia: { topo: "#4D8FD6", meio: "#8CC2EE", horiz: "#DDEFF5", nuvem: "245,248,252", borda: "255,255,255", astro: "#FFF8DA", estrelas: 0 },
  entardecer: { topo: "#2E3A6B", meio: "#C9637A", horiz: "#FFB25C", nuvem: "120,70,95", borda: "255,190,120", astro: "#FFD9A0", estrelas: 40 },
  noite: { topo: "#060A18", meio: "#121C36", horiz: "#2C3A56", nuvem: "30,40,64", borda: "150,175,215", astro: "#E8EEF5", estrelas: 300 },
  madrugada: { topo: "#1A2030", meio: "#3A4456", horiz: "#6C7686", nuvem: "70,80,96", borda: "150,160,178", astro: "#C8D0DA", estrelas: 30 },
};
/** `u` = direção do astro em volta (0…1, 0,25 = −z), `v` = altura no céu (0 = topo, 0,5 = horizonte). */
export const Ceu = ({ hora, u = 0.3, v = 0.25, y = 0 }: { hora: Hora; u?: number; v?: number; y?: number }) => {
  const k = CORES_CEU[hora];
  const tx = useCanvas(1024, 512, (c) => {
    const W = 1024, H = 512, AX = u * W, AY = v * H;
    const g = c.createLinearGradient(0, 0, 0, H * 0.5);
    g.addColorStop(0, k.topo); g.addColorStop(0.6, k.meio); g.addColorStop(1, k.horiz);
    c.fillStyle = g; c.fillRect(0, 0, W, H * 0.5);
    c.fillStyle = k.horiz; c.fillRect(0, H * 0.5, W, H * 0.5);
    for (let i = 0; i < k.estrelas; i++) { c.fillStyle = `rgba(220,230,255,${0.3 + rnd(i + 900) * 0.6})`; const t = rnd(i + 77) > 0.93 ? 2.5 : 1.3; c.fillRect(rnd(i) * W, rnd(i + 500) * H * 0.4, t, t); }
    const halo = (x: number, y: number, r: number, cor: string) => { const h = c.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, cor); h.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = h; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    halo(AX, AY, hora === "dia" ? 160 : 200, hora === "noite" ? "rgba(170,195,230,0.35)" : "rgba(255,230,180,0.45)");
    c.fillStyle = k.astro; c.beginPath(); c.arc(AX, AY, hora === "dia" ? 18 : 13, 0, Math.PI * 2); c.fill();
    for (let n = 0; n < 70; n++) {
      const cx = rnd(n + 30) * W, cy = H * (0.1 + rnd(n + 31) * 0.32), tam = 18 + rnd(n + 32) * 40;
      const perto = Math.max(0, 1 - Math.hypot(cx - AX, cy - AY) / 320);
      for (let j = 0; j < 5; j++) {
        const ex = cx + (rnd(n * 7 + j) - 0.5) * tam * 3, ey = cy + (rnd(n * 7 + j + 3) - 0.5) * tam * 0.4, r = tam * (0.6 + rnd(n * 7 + j + 5) * 0.6);
        for (const dx of [-W, 0, W]) {
          const h1 = c.createRadialGradient(ex + dx, ey - r * 0.2, 0, ex + dx, ey - r * 0.2, r); h1.addColorStop(0, `rgba(${k.borda},${0.25 + 0.5 * perto})`); h1.addColorStop(1, `rgba(${k.borda},0)`);
          c.fillStyle = h1; c.beginPath(); c.ellipse(ex + dx, ey - r * 0.2, r, r * 0.5, 0, 0, Math.PI * 2); c.fill();
          const h2 = c.createRadialGradient(ex + dx, ey, 0, ex + dx, ey, r * 0.9); h2.addColorStop(0, `rgba(${k.nuvem},0.85)`); h2.addColorStop(1, `rgba(${k.nuvem},0)`);
          c.fillStyle = h2; c.beginPath(); c.ellipse(ex + dx, ey, r * 0.9, r * 0.45, 0, 0, Math.PI * 2); c.fill();
        }
      }
    }
  }, `ceu-${hora}-${u}-${v}`);
  return <mesh position={[0, y, 0]} userData={{ sem: true }}><sphereGeometry args={[180, 48, 24]} /><meshBasicMaterial map={tx} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} /></mesh>;
};

/** Lençol de névoa rasteira (plano claro e transparente perto do chão). */
export const Rasteira = ({ p, w, cor = "#A9B8C4", opac = 0.22 }: { p: V3; w: number; cor?: string; opac?: number }) => {
  const tx = useCanvas(128, 128, (c) => { const h = c.createRadialGradient(64, 64, 0, 64, 64, 64); h.addColorStop(0, "rgba(255,255,255,1)"); h.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = h; c.fillRect(0, 0, 128, 128); }, "nevoa-rasteira");
  return <mesh position={p} rotation={[-Math.PI / 2, 0, rnd(p[0] + p[2]) * 3]} userData={{ sem: true, semSombra: true }}><planeGeometry args={[w, w * 0.6]} /><meshBasicMaterial map={tx} color={cor} transparent opacity={opac} depthWrite={false} /></mesh>;
};

/** Chuva: riscos finos caindo dentro de uma caixa em volta de `centro`. `t` em segundos. */
export const Chuva = ({ centro, t = 0, n = 2200, caixa = [24, 14, 24] as V3, cor = "#B8C6D6" }: { centro: V3; t?: number; n?: number; caixa?: V3; cor?: string }) => {
  const geo = useMemo(() => {
    const pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const x = (rnd(i * 3) - 0.5) * caixa[0], z = (rnd(i * 3 + 1) - 0.5) * caixa[2];
      const y = ((rnd(i * 3 + 2) * caixa[1] - t * 9) % caixa[1] + caixa[1]) % caixa[1];
      pos.set([x, y, z, x + 0.03, y + 0.45, z], i * 6);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); return g;
  }, [n, t, caixa.join()]);
  return <lineSegments geometry={geo} position={centro} userData={{ sem: true, semSombra: true }}><lineBasicMaterial color={cor} transparent opacity={0.45} /></lineSegments>;
};

/** Vaga-lumes: pontinhos amarelos com halo, piscando devagar. */
export const VagaLumes = ({ area, n = 40, t = 0 }: { area: [V3, V3]; n?: number; t?: number }) => {
  const halo = useCanvas(64, 64, (c) => { const h = c.createRadialGradient(32, 32, 0, 32, 32, 32); h.addColorStop(0, "rgba(255,240,150,1)"); h.addColorStop(0.3, "rgba(255,220,90,0.5)"); h.addColorStop(1, "rgba(255,200,60,0)"); c.fillStyle = h; c.fillRect(0, 0, 64, 64); }, "vaga-lume");
  const [a, b] = area;
  return <>{[...Array(n)].map((_, i) => {
    const liga = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2 + i * 1.7));
    const p: V3 = [a[0] + rnd(i + 11) * (b[0] - a[0]), a[1] + rnd(i + 12) * (b[1] - a[1]) + Math.sin(t + i) * 0.1, a[2] + rnd(i + 13) * (b[2] - a[2])];
    return <sprite key={i} position={p} scale={[0.22, 0.22, 1]} userData={{ semSombra: true }}><spriteMaterial map={halo} transparent opacity={liga} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>;
  })}</>;
};

/** Etiquetas dos pontos de encaixe (só no plano aberto de aprovação). */
export const Etiquetas = ({ encaixes, escala = 1 }: { encaixes: Record<string, Encaixe>; escala?: number }) => <>{Object.entries(encaixes).map(([nome, e], i) => <Etiqueta key={nome} nome={nome} p={[e.p[0], e.p[1] + (i % 3) * 1.4 * escala, e.p[2]]} escala={escala} />)}</>;
const Etiqueta = ({ nome, p, escala }: { nome: string; p: V3; escala: number }) => {
  const tx = useCanvas(512, 128, (c) => {
    c.font = "bold 50px sans-serif"; const w = Math.min(500, c.measureText(nome).width + 40);
    c.fillStyle = "rgba(255,206,64,0.95)"; c.beginPath(); c.roundRect((512 - w) / 2, 14, w, 76, 18); c.fill();
    c.fillStyle = "#1A1A1A"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(nome, 256, 54);
    c.fillStyle = "rgba(255,206,64,0.95)"; c.beginPath(); c.moveTo(240, 88); c.lineTo(272, 88); c.lineTo(256, 122); c.fill();
  }, `etq-${nome}`);
  return <sprite position={[p[0], p[1] + 1.6 * escala, p[2]]} scale={[4 * escala, 1 * escala, 1]} renderOrder={10} userData={{ semSombra: true }}>
    <spriteMaterial map={tx} transparent depthTest={false} fog={false} />
  </sprite>;
};

/** Dentro do canvas: tudo projeta e recebe sombra, menos o que tem userData.semSombra (névoa, chuva, céu). */
export const SombrasBase = () => {
  const cena = useThree((s) => s.scene);
  React.useLayoutEffect(() => {
    cena.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.feito) return;
      o.userData.feito = true;
      o.castShadow = o.receiveShadow = !o.userData.semSombra && !o.userData.sem;
    });
  });
  return null;
};
