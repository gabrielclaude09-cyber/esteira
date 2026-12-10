// Peças da casa brasileira de família (sala, quarto, corredor, cozinha usam as mesmas): texturas, parede com vãos,
// porta, janela com a rua lá fora, quadros, abajur, lustre, ventilador de teto e tomada. Tudo fixo (sem sorteio fora do rnd).
import React from "react";
import * as THREE from "three";
import { rnd, useCanvas } from "./pecas";
import { TECIDO, tex, pontilhado } from "./acabamento";
import { Hora, M, V3 } from "./pecas-base";

export const T = {
  taco: () => tex("casa-taco", (c, w) => {
    for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 128) {
      const o = (y / 32) % 2 ? 64 : 0, n = rnd(x + y * 7);
      c.fillStyle = `rgb(${120 + n * 30},${78 + n * 18},${42 + n * 10})`; c.fillRect(x + o, y, 128, 32); c.fillRect(x + o - w, y, 128, 32);
      c.strokeStyle = "rgba(30,15,5,0.55)"; c.lineWidth = 2; c.strokeRect(x + o, y, 128, 32);
    }
    pontilhado(c, w, 500, "rgba(0,0,0,0.12)", 2);
  }, [3, 3]),
  papel: (cor = "#E6D3A8", risca = "#D2BC8A") => tex("casa-papel" + cor, (c, w) => {
    c.fillStyle = cor; c.fillRect(0, 0, w, w);
    for (let x = 0; x < w; x += 32) { c.fillStyle = risca; c.fillRect(x, 0, 10, w); }
    for (let y = 16; y < w; y += 64) for (let x = 21; x < w; x += 32) { c.fillStyle = "#B8935A"; c.beginPath(); c.arc(x, y + ((x / 32) % 2) * 32, 4, 0, 6.3); c.fill(); }
    pontilhado(c, w, 700, "rgba(60,40,10,0.1)", 2);
  }, [4, 2]),
  madeira: (cor = "#5A3A24") => tex("casa-madeira" + cor, (c, w) => {
    c.fillStyle = cor; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 46; i++) { const y = rnd(i + 9) * w; c.strokeStyle = `rgba(20,10,4,${0.08 + rnd(i) * 0.14})`; c.lineWidth = 1 + rnd(i + 3) * 2; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w / 3, y + (rnd(i + 1) - 0.5) * 12, (2 * w) / 3, y + (rnd(i + 2) - 0.5) * 12, w, y); c.stroke(); } // veio da madeira, quase reto
  }),
  renda: () => tex("casa-renda", (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = "rgba(245,240,228,0.92)"; c.lineWidth = 2; for (let y = 0; y < w; y += 24) for (let x = 0; x < w; x += 24) { c.beginPath(); c.arc(x + 12, y + 12, 8, 0, Math.PI * 2); c.stroke(); } }, [3, 4]),
  croche: () => tex("casa-croche", (c, w) => {
    c.fillStyle = "#EFE6D2"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) { c.strokeStyle = "#C8B48C"; c.lineWidth = 3; c.beginPath(); c.arc(x + 16, y + 16, 10, 0, Math.PI * 2); c.stroke(); c.fillStyle = "#B9A27A"; c.fillRect(x + 14, y + 14, 4, 4); }
  }, [3, 3]),
  barbante: () => tex("casa-barbante", (c, w) => {
    c.fillStyle = "#D9C9A3"; c.fillRect(0, 0, w, w);
    for (let r = 8; r < w; r += 10) { c.strokeStyle = r % 20 ? "rgba(140,110,70,0.45)" : "rgba(255,255,255,0.4)"; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, w / 2, r, 0, Math.PI * 2); c.stroke(); }
  }),
  xadrez: (a = "#C24A3A", b = "#F2ECE0") => tex("casa-xadrez" + a, (c, w) => {
    c.fillStyle = b; c.fillRect(0, 0, w, w);
    for (let i = 0; i < w; i += 32) { c.fillStyle = a + "99"; c.fillRect(i, 0, 16, w); c.fillRect(0, i, w, 16); }
  }, [3, 3]),
  sofa: () => TECIDO.veludo([88, 50, 30]),
  forro: () => tex("casa-forro", (c, w) => { c.fillStyle = "#EDE4D0"; c.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 24) { c.fillStyle = "rgba(120,100,70,0.25)"; c.fillRect(x, 0, 2, w); } }, [4, 4]),
};

/** Azulejo de 15 cm com rejunte; repetição pelo tamanho do plano (não estica). */
export const azulejo = (w: number, h: number, cor = "#EEF1EE", rej = "#B9C0BC", lado = 15) => {
  const t = tex(`azulejo-${cor}-${lado}`, (c, s) => {
    c.fillStyle = rej; c.fillRect(0, 0, s, s);
    const n = 4, q = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = rnd(i * 7 + j * 13) * 10; c.fillStyle = cor; c.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); c.fillStyle = `rgba(255,255,255,${0.12 + k * 0.01})`; c.fillRect(i * q + 4, j * q + 4, q * 0.35, 3); }
  }).clone();
  t.repeat.set(w / ((4 * lado) / 100), h / ((4 * lado) / 100)); t.needsUpdate = true;
  return t;
};

/** Plano texturizado (parede, chão, teto). */
export const Plano = ({ p, r, w, h, cor, map, lado }: { p: V3; r?: V3; w: number; h: number; cor: string; map?: THREE.Texture; lado?: THREE.Side }) => (
  <mesh position={p} rotation={r}><planeGeometry args={[w, h]} /><M cor={cor} map={map} lado={lado} /></mesh>
);
export const Bx = ({ p, s, cor, r, map }: { p: V3; s: V3; cor: string; r?: V3; map?: THREE.Texture }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><M cor={cor} map={map} /></mesh>
);
export const Cl = ({ p, r1, r2, h, cor, r, seg = 14 }: { p: V3; r1: number; r2?: number; h: number; cor: string; r?: V3; seg?: number }) => (
  <mesh position={p} rotation={r}><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} /><M cor={cor} /></mesh>
);

/** Parede reta de `de` até `ate` (no chão, [x, z]), altura H, com vãos (portas e janelas) medidos ao longo dela.
 *  A face pintada olha para o lado esquerdo de quem anda de `de` para `ate`. Rodapé incluso. */
export type Vao = { u: number; w: number; y0: number; h: number };
export const Parede = ({ de, ate, H = 2.7, vaos = [], map, cor = "#E6D3A8" }: { de: [number, number]; ate: [number, number]; H?: number; vaos?: Vao[]; map?: THREE.Texture; cor?: string }) => {
  const L = Math.hypot(ate[0] - de[0], ate[1] - de[1]), ang = Math.atan2(-(ate[1] - de[1]), ate[0] - de[0]);
  const pecas: [number, number, number, number][] = []; // u0, u1, y0, y1
  let u = 0;
  [...vaos].sort((a, b) => a.u - b.u).forEach((v) => {
    if (v.u - v.w / 2 > u) pecas.push([u, v.u - v.w / 2, 0, H]);
    if (v.y0 > 0) pecas.push([v.u - v.w / 2, v.u + v.w / 2, 0, v.y0]);
    if (v.y0 + v.h < H) pecas.push([v.u - v.w / 2, v.u + v.w / 2, v.y0 + v.h, H]);
    u = v.u + v.w / 2;
  });
  if (u < L) pecas.push([u, L, 0, H]);
  return <group position={[de[0], 0, de[1]]} rotation={[0, ang, 0]}>
    {pecas.map(([a, b, y0, y1], i) => <mesh key={i} position={[(a + b) / 2, (y0 + y1) / 2, 0]}>
      <planeGeometry args={[b - a, y1 - y0]} /><M cor={cor} map={map} lado={THREE.DoubleSide} /></mesh>)}
    {pecas.filter(([, , y0]) => y0 === 0).map(([a, b], i) => <Bx key={"r" + i} p={[(a + b) / 2, 0.05, 0.012]} s={[b - a, 0.1, 0.02]} cor="#4A2E1C" />)}
  </group>;
};

/** Porta almofadada com batente. `aberta` em rad. Olho mágico opcional. */
export const Porta = ({ p, ry, aberta = 0, cor = "#7A4C2A", olho }: { p: V3; ry: number; aberta?: number; cor?: string; olho?: boolean }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.48, 0.48].map((x) => <Bx key={x} p={[x, 1.07, 0.02]} s={[0.07, 2.14, 0.08]} cor="#4A2E1C" />)}
    <Bx p={[0, 2.16, 0.02]} s={[1.03, 0.07, 0.08]} cor="#4A2E1C" />
    <group position={[-0.44, 0, 0]} rotation={[0, -aberta, 0]}>
      <Bx p={[0.44, 1.05, 0]} s={[0.88, 2.1, 0.04]} cor={cor} map={T.madeira(cor)} />
      {[0.55, 1.45].map((y) => <Bx key={y} p={[0.44, y, 0.025]} s={[0.62, 0.7, 0.012]} cor="#6A3E22" />)}
      <mesh position={[0.8, 1.02, 0.05]}><sphereGeometry args={[0.03, 10, 8]} /><M cor="#C9A14A" /></mesh>
      <Bx p={[0.8, 0.92, 0.03]} s={[0.04, 0.1, 0.01]} cor="#B08A3A" />
      {olho && <Cl p={[0.44, 1.55, 0.03]} r={[Math.PI / 2, 0, 0]} r1={0.018} h={0.02} cor="#C9A14A" />}
    </group>
  </group>
);

/** Lá fora pela janela: céu da hora, casa do vizinho com janela, poste com fio. Um quadro pintado a 2 m da janela. */
export const LaFora = ({ p, ry, hora, w = 3.2, h = 2.6 }: { p: V3; ry: number; hora: Hora; w?: number; h?: number }) => {
  const noite = hora === "noite" || hora === "madrugada";
  const tx = useCanvas(512, 416, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 260);
    const ceu = { dia: ["#6FA8E0", "#CFE6F5"], entardecer: ["#3A3E70", "#F2A060"], noite: ["#070B18", "#1E2A44"], madrugada: ["#1E2432", "#4A5466"] }[hora];
    g.addColorStop(0, ceu[0]); g.addColorStop(1, ceu[1]); c.fillStyle = g; c.fillRect(0, 0, 512, 416);
    if (noite) for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(220,230,255,0.7)"; c.fillRect(rnd(i) * 512, rnd(i + 9) * 160, 1.5, 1.5); }
    c.fillStyle = noite ? "#2A2630" : "#D8B890"; c.fillRect(40, 150, 300, 266); // casa do vizinho
    c.fillStyle = noite ? "#1A1418" : "#A8553A"; c.beginPath(); c.moveTo(20, 160); c.lineTo(190, 80); c.lineTo(360, 160); c.fill();
    c.fillStyle = noite ? "#FFC870" : "#5A7A9A"; c.fillRect(90, 210, 70, 60); c.fillStyle = noite ? "#3A3036" : "#EDE6D6"; c.fillRect(220, 210, 70, 60);
    c.fillStyle = "#3A3A3E"; c.fillRect(220, 300, 70, 116); // portão
    c.fillStyle = noite ? "#16141A" : "#8A8A84"; c.fillRect(0, 380, 512, 36); // muro
    c.fillStyle = "#3A3A3E"; c.fillRect(420, 60, 10, 356); c.fillRect(380, 66, 90, 8); // poste
    if (noite) { const hl = c.createRadialGradient(380, 80, 0, 380, 80, 80); hl.addColorStop(0, "rgba(255,210,140,0.8)"); hl.addColorStop(1, "rgba(255,210,140,0)"); c.fillStyle = hl; c.fillRect(300, 0, 160, 160); }
    c.strokeStyle = "#1A1A1E"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(220, 130, 430, 70); c.stroke();
  }, "lafora-" + hora);
  return <mesh position={p} rotation={[0, ry, 0]} userData={{ semSombra: true }}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tx} toneMapped={false} /></mesh>;
};

/** Janela com batente, vidro escuro, folhas abertas para fora e cortina de renda. Fica no vão de uma Parede. */
export const Janela = ({ p, ry, w = 1.4, h = 1.2 }: { p: V3; ry: number; w?: number; h?: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-w / 2, w / 2].map((x) => <Bx key={x} p={[x, 0, 0.03]} s={[0.07, h + 0.07, 0.1]} cor="#EFE6D2" />)}
    {[-h / 2, h / 2].map((y) => <Bx key={y} p={[0, y, 0.03]} s={[w + 0.07, 0.07, 0.1]} cor="#EFE6D2" />)}
    <Bx p={[0, -h / 2 - 0.05, 0.08]} s={[w + 0.2, 0.05, 0.16]} cor="#D8CFB8" />{/* peitoril */}
    {[-0.3, 0.3].map((x) => <Bx key={"g" + x} p={[x * w, 0, -0.02]} s={[0.025, h, 0.02]} cor="#2A2A2E" />)}{/* grade */}
    <mesh position={[-w / 4 - 0.02, 0, 0.1]}><planeGeometry args={[w / 2 - 0.05, h + 0.25]} /><meshToonMaterial map={T.renda()} transparent side={THREE.DoubleSide} /></mesh>
    <mesh position={[w / 4 + 0.15, 0, 0.11]}><planeGeometry args={[w / 2 - 0.25, h + 0.25]} /><meshToonMaterial map={T.renda()} transparent side={THREE.DoubleSide} /></mesh>
    <Cl p={[0, h / 2 + 0.18, 0.13]} r={[0, 0, Math.PI / 2]} r1={0.012} h={w + 0.3} cor="#B08A4A" />
  </group>
);

/** Quadro com desenho em canvas (foto, santo, paisagem). `oval` = moldura oval. */
export const Quadrinho = ({ p, r, w, h, chave, desenho, oval, moldura = "#C9A14A" }: { p: V3; r?: V3; w: number; h: number; chave: string; desenho: (c: CanvasRenderingContext2D) => void; oval?: boolean; moldura?: string }) => {
  const tx = useCanvas(256, Math.round((256 * h) / w), desenho, chave);
  return <group position={p} rotation={r}>
    {oval ? <mesh scale={[w / 2 + 0.03, h / 2 + 0.03, 1]}><circleGeometry args={[1, 28]} /><M cor={moldura} /></mesh> : <Bx p={[0, 0, -0.01]} s={[w + 0.06, h + 0.06, 0.03]} cor={moldura} />}
    <mesh position={[0, 0, 0.008]} scale={oval ? [w / 2, h / 2, 1] : [1, 1, 1]}>{oval ? <circleGeometry args={[1, 28]} /> : <planeGeometry args={[w, h]} />}<M cor="#fff" map={tx} /></mesh>
  </group>;
};
export const desenhoSanto = (c: CanvasRenderingContext2D) => {
  const W = c.canvas.width, H = c.canvas.height;
  c.fillStyle = "#2A3A6A"; c.fillRect(0, 0, W, H); c.fillStyle = "#F2D27A"; c.beginPath(); c.arc(W / 2, H * 0.28, W * 0.22, 0, 6.3); c.fill();
  c.fillStyle = "#E3B98E"; c.beginPath(); c.arc(W / 2, H * 0.31, W * 0.13, 0, 6.3); c.fill(); c.fillStyle = "#7A2A2A"; c.fillRect(W * 0.3, H * 0.44, W * 0.4, H * 0.56);
};
export const desenhoFoto = (fundo: string, pessoas: string[]) => (c: CanvasRenderingContext2D) => {
  const W = c.canvas.width, H = c.canvas.height;
  c.fillStyle = fundo; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(0, H * 0.65, W, H * 0.35);
  pessoas.forEach((cor, i) => { const x = ((i + 0.5) / pessoas.length) * W; c.fillStyle = "#D9A47A"; c.beginPath(); c.arc(x, H * 0.38, W * 0.07, 0, 6.3); c.fill(); c.fillStyle = cor; c.fillRect(x - W * 0.08, H * 0.47, W * 0.16, H * 0.45); });
  c.fillStyle = "rgba(140,100,50,0.25)"; c.fillRect(0, 0, W, H);
};
export const desenhoPaisagem = (c: CanvasRenderingContext2D) => {
  const W = c.canvas.width, H = c.canvas.height;
  c.fillStyle = "#8EC0E0"; c.fillRect(0, 0, W, H); c.fillStyle = "#4E8A4A"; c.beginPath(); c.moveTo(0, H * 0.6); c.quadraticCurveTo(W * 0.4, H * 0.35, W, H * 0.6); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = "#3A6A3A"; c.fillRect(0, H * 0.75, W, H * 0.25); c.fillStyle = "#F2F0E0"; c.fillRect(W * 0.6, H * 0.5, W * 0.15, H * 0.12); c.fillStyle = "#A8553A"; c.beginPath(); c.moveTo(W * 0.58, H * 0.5); c.lineTo(W * 0.675, H * 0.42); c.lineTo(W * 0.77, H * 0.5); c.fill();
};

/** Abajur de cúpula franjada. `aceso` dá brilho na cúpula e uma luz âmbar com sombra. */
export const Abajur = ({ p, aceso }: { p: V3; aceso?: boolean }) => (
  <group position={p}>
    <Cl p={[0, 0.02, 0]} r1={0.1} h={0.04} cor="#4A2E1C" />
    <Cl p={[0, 0.25, 0]} r1={0.015} h={0.46} cor="#B08A4A" />
    <mesh position={[0, 0.52, 0]} userData={{ semSombra: true }}><cylinderGeometry args={[0.11, 0.2, 0.2, 18, 1, true]} /><meshToonMaterial color="#E8B86A" emissive="#FFB866" emissiveIntensity={aceso ? 0.9 : 0} side={THREE.DoubleSide} /></mesh>
    {[...Array(18)].map((_, i) => { const a = (i / 18) * Math.PI * 2; return <Cl key={i} p={[Math.cos(a) * 0.195, 0.39, Math.sin(a) * 0.195]} r1={0.005} h={0.07} cor="#C9873A" seg={4} />; })}
    {aceso && <pointLight position={[0, 0.5, 0]} color="#FFB866" intensity={2.2} distance={6} decay={1.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
  </group>
);
/** Lustre de 3 braços com cúpulas de vidro. */
export const Lustre = ({ p, aceso }: { p: V3; aceso?: boolean }) => (
  <group position={p}>
    <Cl p={[0, -0.15, 0]} r1={0.012} h={0.3} cor="#8A6A3A" />
    {[0, 1, 2].map((i) => { const a = (i / 3) * 6.28; return <group key={i}>
      <Cl p={[Math.cos(a) * 0.15, -0.3, Math.sin(a) * 0.15]} r={[0, -a, Math.PI / 2]} r1={0.01} h={0.3} cor="#8A6A3A" />
      <mesh position={[Math.cos(a) * 0.3, -0.36, Math.sin(a) * 0.3]} userData={{ semSombra: true }}><sphereGeometry args={[0.07, 12, 8, 0, 6.3, 0, 1.9]} /><meshToonMaterial color="#F4ECD8" emissive="#FFE2A8" emissiveIntensity={aceso ? 1 : 0} side={THREE.DoubleSide} /></mesh></group>; })}
    {aceso && <pointLight position={[0, -0.45, 0]} color="#FFE6B8" intensity={3} distance={9} decay={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
  </group>
);
/** Ventilador de teto (4 pás). */
export const VentiladorTeto = ({ p, giro = 0 }: { p: V3; giro?: number }) => (
  <group position={p}>
    <Cl p={[0, -0.12, 0]} r1={0.015} h={0.24} cor="#D8D0C0" />
    <Cl p={[0, -0.28, 0]} r1={0.09} r2={0.07} h={0.1} cor="#D8D0C0" />
    {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, giro + (i * Math.PI) / 2, 0]}><Bx p={[0.38, -0.3, 0]} r={[0.12, 0, 0]} s={[0.6, 0.012, 0.13]} cor="#7A5A3A" /></group>)}
  </group>
);
/** Tomada na parede com um fio caindo até o chão. */
export const Tomada = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0, 0]} s={[0.08, 0.12, 0.015]} cor="#F2EEE4" />
    <mesh position={[0.05, -0.15, 0.04]} rotation={[0.25, 0, 0.3]}><cylinderGeometry args={[0.005, 0.005, 0.35, 4]} /><M cor="#1E1E22" /></mesh>
  </group>
);

/** Luz da casa (sala, quarto, cozinha...). Dia/entardecer: sol entrando pela janela e porta. Noite: abajur e lustre. Madrugada: só a lua. */
export const LuzCasa = ({ hora, alvo: foco = [1.5, 0, 0] }: { hora: Hora; alvo?: V3 }) => {
  const sol = { dia: { cor: "#FFF0CC", i: 2.4 }, entardecer: { cor: "#FF9E58", i: 2.0 }, noite: { cor: "#8FA8E0", i: 0.5 }, madrugada: { cor: "#8FA8E0", i: 0.45 } }[hora];
  const claro = hora === "dia" || hora === "entardecer";
  const alvo = React.useMemo(() => { const o = new THREE.Object3D(); o.position.set(...foco); return o; }, [foco.join()]);
  return <>
    <primitive object={alvo} />
    <directionalLight position={[foco[0] + 6, hora === "entardecer" ? 3.5 : 8, foco[2] - 12]} target={alvo} color={sol.cor} intensity={sol.i} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-near={1} shadow-camera-far={40} />
    <hemisphereLight args={[claro ? "#FFF4E0" : "#3A4A70", claro ? "#6A4A30" : "#120E0C", claro ? 1.0 : 0.35]} />
    <ambientLight intensity={claro ? 0.18 : 0.12} />
  </>;
};

