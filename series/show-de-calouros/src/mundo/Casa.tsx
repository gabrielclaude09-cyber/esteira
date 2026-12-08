// A casa da Vó Lurdes: sala e cozinha num só sistema de coordenadas. Medidas em metros.
// Convenção da câmera: yaw positivo = esquerda; yaw 0 = olhando para −z. Chão em y = 0.
//
// SALA (origem): x −2,5…2,5 · z −2,2…2,6 · pé-direito 2,6 m.
//   POV sentado no sofá: olho em (0; 1,1; 1,75), olhando para −z.
//   TV (centro da tela) em (0; 0,78; −1,05) → ~2,8 m à frente. Tapete (palco) centro (0; 0; 0,2).
//   Esquerda (−x): cadeira de balanço do Vô (−1,55; 0; 0,85) e janela na parede x = −2,5 (z 0,1).
//   Direita (+x): cuco na parede x = 2,5 (z 0,9; y 1,75) e porta do corredor (x = 2,5; z 1,95).
// COZINHA (origem deslocada em x = 10): x 8,6…11,6 · z −0,9…2,2.
//   POV em pé: olho em (10; 1,58; 1,4). Geladeira em (10; 0; −0,6) com a TV de 14" em cima (tela ~1,95 m).
//   Esquerda: porta PORÃO na parede x = 8,6 (z 0,6). Direita: balcão (x 11,2) e a porta do corredor (x = 11,6; z 1,6).
import React from "react";
import * as THREE from "three";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas, usePlaca } from "./pecas";
import { TECIDO, tex, pontilhado } from "./acabamento";

type V3 = [number, number, number];
export const COZ_X = 10;

/** Pontos com nome para a câmera (os alvos da decupagem). */
export const ALVOS: Record<string, V3> = {
  tv: [0, 0.78, -1.05], tapete: [0, 0.1, 0.2], bia: [0.25, 0.55, 0.3], vo: [-1.55, 1.0, 0.85], janela: [-2.5, 1.4, 0.1],
  cuco: [2.5, 1.75, 0.9], mae: [0.95, 1.4, 0.55], porta_corredor: [2.5, 1.1, 1.95], colo: [0, 0.55, 1.45],
  tv_cozinha: [COZ_X, 1.95, -0.55], geladeira: [COZ_X, 1.35, -0.45], mae_bia: [COZ_X + 0.95, 0.6, 0.35],
  porao: [COZ_X - 1.4, 1.25, 0.6], corredor: [COZ_X + 1.6, 1.1, 1.6], celular: [COZ_X, 1.1, 1.05],
};
export const OLHO_SALA: V3 = [0, 1.1, 1.75];
export const OLHO_COZINHA: V3 = [COZ_X, 1.58, 1.4];

const M = ({ cor, map, lado }: { cor: string; map?: THREE.Texture; lado?: THREE.Side }) => <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : cor} map={map} side={lado} />;
const Plano = ({ p, r, w, h, cor, map }: { p: V3; r?: V3; w: number; h: number; cor: string; map?: THREE.Texture }) => (
  <mesh position={p} rotation={r} receiveShadow><planeGeometry args={[w, h]} /><M cor={cor} map={map} /></mesh>
);

// ---------- texturas ----------
const T = {
  papel: () => tex("papel-mostarda", (c, w) => {
    c.fillStyle = "#C9A23A"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) {
      c.fillStyle = "#A9812A"; for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; c.beginPath(); c.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 4, a, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#E7C76A"; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    }
    pontilhado(c, w, 900, "rgba(60,40,10,0.12)", 2);
  }, [6, 2]),
  taco: () => tex("taco", (c, w) => {
    for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 128) {
      const o = (y / 32) % 2 ? 64 : 0, n = rnd(x + y * 7);
      c.fillStyle = `rgb(${110 + n * 30},${70 + n * 18},${38 + n * 10})`; c.fillRect(x + o, y, 128, 32); c.fillRect(x + o - w, y, 128, 32);
      c.strokeStyle = "rgba(30,15,5,0.6)"; c.lineWidth = 2; c.strokeRect(x + o, y, 128, 32);
    }
  }, [5, 5]),
  barbante: () => tex("barbante", (c, w) => {
    c.fillStyle = "#D9C9A3"; c.fillRect(0, 0, w, w);
    for (let r = 8; r < w; r += 10) { c.strokeStyle = r % 20 ? "rgba(140,110,70,0.45)" : "rgba(255,255,255,0.4)"; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, w / 2, r, 0, Math.PI * 2); c.stroke(); }
  }),
  croche: () => tex("croche", (c, w) => {
    c.fillStyle = "#EFE6D2"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) { c.strokeStyle = "#C8B48C"; c.lineWidth = 3; c.beginPath(); c.arc(x + 16, y + 16, 10, 0, Math.PI * 2); c.stroke(); c.fillStyle = "#B9A27A"; c.fillRect(x + 14, y + 14, 4, 4); }
  }, [3, 3]),
  sofa: () => TECIDO.veludo([92, 52, 30]),
  madeira: () => tex("madeira", (c, w) => { c.fillStyle = "#4A2E1C"; c.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(20,10,4,${0.2 + rnd(i) * 0.3})`; c.lineWidth = 1 + rnd(i + 3) * 2; c.beginPath(); c.moveTo(0, rnd(i + 9) * w); c.bezierCurveTo(w / 3, rnd(i + 1) * w, (2 * w) / 3, rnd(i + 2) * w, w, rnd(i + 9) * w); c.stroke(); } }, [1, 1]),
  azulejo: () => tex("azulejo", (c, w) => { c.fillStyle = "#DCE6DF"; c.fillRect(0, 0, w, w); c.strokeStyle = "#9FB2A8"; c.lineWidth = 3; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } pontilhado(c, w, 200, "rgba(80,70,40,0.15)", 3); }, [5, 3]),
  ladrilho: () => tex("ladrilho", (c, w) => { for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = (x + y) / 32 % 2 ? "#B8452F" : "#8E3322"; c.fillRect(x, y, 32, 32); } pontilhado(c, w, 400, "rgba(0,0,0,0.15)", 2); }, [6, 6]),
  renda: () => tex("renda", (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = "rgba(245,240,228,0.9)"; c.lineWidth = 2; for (let y = 0; y < w; y += 24) for (let x = 0; x < w; x += 24) { c.beginPath(); c.arc(x + 12, y + 12, 8, 0, Math.PI * 2); c.stroke(); } }, [3, 4]),
};

// ---------- objetos ----------
/** TV de tubo. A tela é um slot no centro da abertura (larg·0,76 × larg·0,67), à frente: passe o VidroTV e o
 *  <Programa> recuado (z negativo, até −larg·0,7). `telaTV(larg)` dá as medidas da abertura. */
export const telaTV = (larg = 0.62) => ({ w: larg * 0.76, h: larg * 0.78 * 0.86, fundo: larg * 0.72 });
export const TVTubo = ({ p, ry = 0, larg = 0.62, tela, antena = true }: { p: V3; ry?: number; larg?: number; tela?: React.ReactNode; antena?: boolean }) => {
  const a = larg * 0.78, f = larg * 0.75;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* gabinete oco: o programa é um palco em miniatura lá dentro (ver Programa.tsx) */}
      <Caixa p={[0, a / 2, -f + 0.01]} s={[larg, a, 0.02]} cor="#120C0A" />
      {[-1, 1].map((l) => <Caixa key={"l" + l} p={[l * (larg / 2 - 0.01), a / 2, -f / 2]} s={[0.02, a, f]} cor="#5A3A24" />)}
      {[0, 1].map((i) => <Caixa key={"h" + i} p={[0, i * (a - 0.01) + 0.005, -f / 2]} s={[larg, 0.02, f]} cor="#5A3A24" />)}
      <Caixa p={[0, a / 2, -f - 0.08]} s={[larg * 0.7, a * 0.7, 0.2]} cor="#3E2818" />
      {/* moldura da tela (o vidro e o programa entram pelo slot `tela`) */}
      {[-1, 1].map((l) => <Caixa key={"mv" + l} p={[l * larg * 0.48, a / 2, 0.004]} s={[larg * 0.04, a, 0.012]} cor="#1B1410" />)}
      <Caixa p={[0, a * 0.965, 0.004]} s={[larg, a * 0.07, 0.012]} cor="#1B1410" />
      <Caixa p={[0, a * 0.035, 0.004]} s={[larg, a * 0.07, 0.012]} cor="#1B1410" />
      <Caixa p={[larg * 0.38, a / 2, 0.006]} s={[larg * 0.16, a * 0.92, 0.014]} cor="#5A3A24" />
      <Caixa p={[larg * 0.38, a * 0.25, 0.012]} s={[larg * 0.12, a * 0.3, 0.01]} cor="#2A1E16" />
      {[0, 1].map((i) => <Cil key={i} p={[larg * 0.38, a * (0.32 - i * 0.14), 0.02]} r={[Math.PI / 2, 0, 0]} r1={0.018} h={0.02} cor="#C9B48A" />)}
      <group position={[-larg * 0.08, a / 2, 0.012]}>{tela}</group>
      {antena && <group position={[0, a, -f / 2]}>
        <Bola p={[0, 0.02, 0]} r={0.05} cor="#2A2A2A" s={[1, 0.5, 1]} />
        {[1, -1].map((l) => <group key={l} rotation={[0, 0, l * 0.5]}><Cil p={[0, 0.25, 0]} r1={0.005} h={0.5} cor="#B0B4B8" /><Bola p={[0, 0.52, 0]} r={0.035} cor="#9A9A92" /></group>)}
      </group>}
    </group>
  );
};

/** Chuvisco de TV velha: ruído, linhas de varredura, vinheta e a imagem rolando. `ruido` 0..1 (0 = programa limpo). */
export const VidroTV = ({ w, h, t, ruido = 1, cor = [0.85, 0.9, 1] }: { w: number; h: number; t: number; ruido?: number; cor?: [number, number, number] }) => {
  const mat = React.useMemo(() => new THREE.ShaderMaterial({
    transparent: true, toneMapped: false,
    uniforms: { t: { value: 0 }, ruido: { value: 1 }, cor: { value: new THREE.Vector3(...cor) } },
    vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec2 v; uniform float t; uniform float ruido; uniform vec3 cor;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 q = v; float n = h(floor(q * vec2(220., 160.)) + floor(t * 24.) * 7.31);
        float scan = 0.82 + 0.18 * sin(q.y * 480.);
        float vin = smoothstep(0.85, 0.35, length(q - 0.5));
        float a = mix(0.06, 0.96, ruido);
        vec3 c = mix(vec3(0.), vec3(n) * cor, ruido) * scan;
        gl_FragColor = vec4(c * (0.6 + 0.4 * vin), max(a, 1. - vin) * (0.85 + 0.15 * scan));
      }`,
  }), []);
  mat.uniforms.t.value = t;
  mat.uniforms.ruido.value = ruido;
  return <mesh material={mat}><planeGeometry args={[w, h]} /></mesh>;
};

const Placa = ({ p, r, texto, w = 0.6, h = 0.18, fundo = "#7A4E2D", cor = "#F5E6C8" }: { p: V3; r?: V3; texto: string; w?: number; h?: number; fundo?: string; cor?: string }) => {
  const tx = usePlaca(texto, fundo, cor, 512, Math.round((512 * h) / w), "bold 92px sans-serif", "#3A2418");
  return <Quadro p={p} r={r} w={w} h={h} tx={tx} />;
};

const Porta = ({ p, ry, aberta = 0, placa, cor = "#8A5A34" }: { p: V3; ry: number; aberta?: number; placa?: string; cor?: string }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.48, 0.48].map((x) => <Caixa key={x} p={[x, 1.07, 0.02]} s={[0.07, 2.14, 0.06]} cor="#5A3A24" />)}
    <Caixa p={[0, 2.16, 0.02]} s={[1.03, 0.07, 0.06]} cor="#5A3A24" />
    <group position={[-0.44, 0, 0]} rotation={[0, -aberta, 0]}>
      <Caixa p={[0.44, 1.05, 0]} s={[0.88, 2.1, 0.04]} cor={cor} />
      {[0.55, 1.45].map((y) => <Caixa key={y} p={[0.44, y, 0.025]} s={[0.66, 0.7, 0.012]} cor="#7A4C2A" />)}
      <Bola p={[0.8, 1.02, 0.05]} r={0.03} cor="#C9A14A" />
      {placa && <Placa p={[0.44, 1.82, 0.03]} texto={placa} w={0.5} h={0.17} />}
    </group>
  </group>
);

/** Relógio cuco: `hora` vira o ponteiro (23:59 para). */
const Cuco = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Caixa p={[0, 0, 0]} s={[0.32, 0.38, 0.14]} cor="#5A3A24" />
    <mesh position={[0, 0.27, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.28, 0.28, 0.16]} /><meshToonMaterial gradientMap={GRAD} color="#4A2E1C" /></mesh>
    <Cil p={[0, -0.02, 0.075]} r={[Math.PI / 2, 0, 0]} r1={0.1} h={0.01} cor="#EFE3C4" />
    <Caixa p={[0, 0.02, 0.082]} r={[0, 0, -0.06]} s={[0.008, 0.08, 0.004]} cor="#1B1214" />
    <Caixa p={[0, 0.04, 0.084]} r={[0, 0, 0]} s={[0.006, 0.11, 0.004]} cor="#1B1214" />
    <Caixa p={[0, 0.2, 0.072]} s={[0.07, 0.07, 0.01]} cor="#2A1A10" />
    {[-0.06, 0.06].map((x) => <group key={x}><Cil p={[x, -0.45, 0.02]} r1={0.003} h={0.5} cor="#8A7A5A" /><Cil p={[x, -0.75, 0.02]} r1={0.025} h={0.1} cor="#3A2A1A" /></group>)}
  </group>
);

const Abajur = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cil p={[0, 0.02, 0]} r1={0.12} h={0.04} cor="#4A2E1C" />
    <Cil p={[0, 0.3, 0]} r1={0.015} h={0.56} cor="#B08A4A" />
    <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.12, 0.22, 0.22, 20, 1, true]} /><meshToonMaterial gradientMap={GRAD} color="#E8B86A" emissive="#FFB866" emissiveIntensity={0.55} side={THREE.DoubleSide} /></mesh>
    {[...Array(22)].map((_, i) => { const a = (i / 22) * Math.PI * 2; return <Cil key={i} p={[Math.cos(a) * 0.215, 0.47, Math.sin(a) * 0.215]} r1={0.006} h={0.08} cor="#C9873A" />; })}
  </group>
);

// ---------- SALA ----------
export const Sala = ({ t = 0, telaTV, mostrarSofa = true, porta = 1.2 }: { t?: number; telaTV?: React.ReactNode; mostrarSofa?: boolean; porta?: number }) => {
  const papel = T.papel(), taco = T.taco(), madeira = T.madeira();
  const santo = useCanvas(256, 320, (c) => {
    c.fillStyle = "#2A3A6A"; c.fillRect(0, 0, 256, 320); c.fillStyle = "#F2D27A"; c.beginPath(); c.arc(128, 90, 55, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#E3B98E"; c.beginPath(); c.arc(128, 100, 34, 0, Math.PI * 2); c.fill(); c.fillStyle = "#7A2A2A"; c.fillRect(78, 140, 100, 170);
    c.strokeStyle = "#C9A14A"; c.lineWidth = 14; c.strokeRect(7, 7, 242, 306);
  }, "santo");
  const casamento = useCanvas(256, 320, (c) => {
    c.fillStyle = "#D8CFB8"; c.fillRect(0, 0, 256, 320); c.fillStyle = "#8A7A62"; c.fillRect(0, 200, 256, 120);
    c.fillStyle = "#3A2A20"; c.beginPath(); c.arc(90, 120, 30, 0, Math.PI * 2); c.fill(); c.fillRect(62, 150, 56, 120);
    c.fillStyle = "#F4F0E6"; c.beginPath(); c.arc(166, 124, 28, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(136, 150); c.lineTo(196, 150); c.lineTo(214, 300); c.lineTo(118, 300); c.fill();
    c.fillStyle = "rgba(120,90,50,0.35)"; c.fillRect(0, 0, 256, 320);
  }, "casamento");
  const calendario = useCanvas(256, 360, (c) => {
    c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#2F8A4A"; c.fillRect(0, 0, 256, 80);
    c.fillStyle = "#fff"; c.font = "bold 34px sans-serif"; c.textAlign = "center"; c.fillText("FARMÁCIA", 128, 36); c.font = "bold 24px sans-serif"; c.fillText("SÃO JUDAS", 128, 66);
    c.fillStyle = "#C24A3A"; c.font = "bold 40px sans-serif"; c.fillText("MARÇO 2024", 128, 124);
    c.fillStyle = "#333"; c.font = "20px sans-serif"; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 170 + Math.floor(i / 7) * 36);
  }, "calendario");
  return (
    <group>
      {/* chão, rodapé, paredes e teto */}
      <Plano p={[0, 0, 0.2]} r={[-Math.PI / 2, 0, 0]} w={5} h={4.8} cor="#6E4A2C" map={taco} />
      <Plano p={[0, 1.3, -2.2]} w={5} h={2.6} cor="#C9A23A" map={papel} />
      <Plano p={[-2.5, 1.3, 0.2]} r={[0, Math.PI / 2, 0]} w={4.8} h={2.6} cor="#C9A23A" map={papel} />
      <Plano p={[2.5, 1.3, 0.2]} r={[0, -Math.PI / 2, 0]} w={4.8} h={2.6} cor="#C9A23A" map={papel} />
      <Plano p={[0, 1.3, 2.6]} r={[0, Math.PI, 0]} w={5} h={2.6} cor="#C9A23A" map={papel} />
      <Plano p={[0, 2.6, 0.2]} r={[Math.PI / 2, 0, 0]} w={5} h={4.8} cor="#E8DCC0" />
      <Caixa p={[0, 0.05, -2.19]} s={[5, 0.1, 0.02]} cor="#4A2E1C" />
      <Caixa p={[-2.49, 0.05, 0.2]} s={[0.02, 0.1, 4.8]} cor="#4A2E1C" />
      <Caixa p={[2.49, 0.05, 0.2]} s={[0.02, 0.1, 4.8]} cor="#4A2E1C" />
      {/* papel descolando no canto (frente, direita) */}
      <mesh position={[2.3, 2.25, -2.12]} rotation={[0.5, -0.4, 0.3]}><planeGeometry args={[0.35, 0.5]} /><meshToonMaterial gradientMap={GRAD} map={papel} side={THREE.DoubleSide} /></mesh>
      <Caixa p={[2.3, 2.3, -2.195]} s={[0.36, 0.5, 0.005]} cor="#B8A88A" />
      {/* rack + TV + paninho + cachorrinho de porcelana */}
      <Caixa p={[0, 0.25, -1.3]} s={[1.4, 0.5, 0.5]} cor="#3A2418" />
      <Quadro p={[0, 0.25, -1.049]} w={1.38} h={0.48} tx={madeira} />
      {[-0.35, 0.35].map((x) => <Caixa key={x} p={[x, 0.25, -1.04]} s={[0.6, 0.38, 0.01]} cor="#2A1A10" />)}
      <TVTubo p={[0, 0.5, -1.03]} tela={telaTV} />
      <Cil p={[0, 0.985, -1.35]} r1={0.2} h={0.006} cor="#EFE6D2" />
      <group position={[0.16, 0.99, -1.32]}>
        <Bola p={[0, 0.06, 0]} r={0.05} cor="#F4F1EA" s={[1, 0.8, 1.3]} />
        <Bola p={[0, 0.12, 0.06]} r={0.035} cor="#F4F1EA" />
        <Bola p={[0.02, 0.12, 0.09]} r={0.008} cor="#1B1214" />
        <Bola p={[-0.02, 0.15, 0.05]} r={0.018} cor="#8A5A34" s={[0.6, 1.2, 0.6]} />
      </group>
      {/* palha de aço na ponta da antena */}
      <Bola p={[-0.26, 1.42, -1.37]} r={0.045} cor="#B9BCC0" s={[1, 0.8, 1]} />
      {/* tapete redondo de barbante (o palco) */}
      <mesh position={[0, 0.006, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.85, 48]} /><M cor="#D9C9A3" map={T.barbante()} /></mesh>
      {/* sofá com capa de crochê (atrás da câmera) */}
      {mostrarSofa && <group position={[0, 0, 2.1]}>
        <Caixa p={[0, 0.22, 0]} s={[2.0, 0.44, 0.85]} cor="#5C341E" />
        <Caixa p={[0, 0.5, 0.05]} s={[1.8, 0.14, 0.75]} cor="#6E4026" />
        <Caixa p={[0, 0.85, 0.36]} s={[2.0, 0.7, 0.2]} cor="#5C341E" />
        {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.95, 0.62, 0]} s={[0.18, 0.3, 0.85]} cor="#5C341E" />)}
        <Quadro p={[0, 0.58, -0.32]} r={[-Math.PI / 2, 0, 0]} w={1.6} h={0.3} tx={T.croche()} />
      </group>}
      {/* esquerda: cadeira de balanço do Vô e janela com cortina de renda */}
      <group position={[-1.55, 0, 0.85]} rotation={[0, 1.0, 0]}>
        {[-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.5, 0.025, 6, 24, 1.2]} /><meshToonMaterial gradientMap={GRAD} color="#4A2E1C" /></mesh>)}
        <Caixa p={[0, 0.45, 0]} s={[0.55, 0.05, 0.5]} cor="#6A4428" />
        <Caixa p={[0, 0.5, 0]} s={[0.5, 0.06, 0.46]} cor="#9A6A3A" />
        <Caixa p={[0, 0.85, -0.25]} r={[-0.15, 0, 0]} s={[0.55, 0.7, 0.05]} cor="#6A4428" />
        {[-0.26, 0.26].map((x) => <Caixa key={"b" + x} p={[x, 0.65, 0]} s={[0.05, 0.05, 0.5]} cor="#4A2E1C" />)}
      </group>
      <group position={[-2.48, 1.4, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <Caixa p={[0, 0, -0.01]} s={[1.1, 1.2, 0.02]} cor="#1B2433" />
        {[...Array(14)].map((_, i) => <Cil key={i} p={[-0.5 + rnd(i) * 1.0, 0.2 - ((t * 1.6 + rnd(i + 5)) % 1) * 1.1 + 0.35, 0.005]} r1={0.003} h={0.06} cor="#9CB4D0" />)}
        {[-0.56, 0.56].map((x) => <Caixa key={x} p={[x, 0, 0.02]} s={[0.06, 1.26, 0.06]} cor="#EFE6D2" />)}
        {[-0.62, 0.62].map((y) => <Caixa key={y} p={[0, y, 0.02]} s={[1.18, 0.06, 0.06]} cor="#EFE6D2" />)}
        <Caixa p={[0, 0, 0.02]} s={[0.04, 1.2, 0.04]} cor="#EFE6D2" />
        <Quadro p={[-0.35, -0.05, 0.08]} w={0.5} h={1.35} tx={T.renda()} />
        <Quadro p={[0.35, -0.05, 0.08]} w={0.5} h={1.35} tx={T.renda()} />
      </group>
      <Abajur p={[-1.9, 0, -0.4]} />
      {/* frente: quadro de santo, foto de casamento oval, calendário de farmácia */}
      <Quadro p={[-0.95, 1.75, -2.19]} w={0.32} h={0.4} tx={santo} />
      <group position={[0.95, 1.7, -2.18]}>
        <mesh scale={[0.22, 0.28, 1]}><circleGeometry args={[1, 32]} /><meshToonMaterial gradientMap={GRAD} color="#C9A14A" /></mesh>
        <mesh position={[0, 0, 0.005]} scale={[0.19, 0.25, 1]}><circleGeometry args={[1, 32]} /><meshToonMaterial gradientMap={GRAD} map={casamento} /></mesh>
      </group>
      <Quadro p={[-2.48, 1.5, -1.3]} r={[0, Math.PI / 2, 0]} w={0.3} h={0.42} tx={calendario} />
      {/* direita: cuco e porta do corredor */}
      <Cuco p={[2.47, 1.75, 0.9]} ry={-Math.PI / 2} />
      <Porta p={[2.48, 0, 1.95]} ry={-Math.PI / 2} aberta={porta} />
    </group>
  );
};

// ---------- COZINHA ----------
export const Cozinha = ({ telaTV }: { telaTV?: React.ReactNode }) => {
  const az = T.azulejo();
  const bilhete = useCanvas(256, 256, (c) => {
    c.fillStyle = "#FFF6B8"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#2F3A8A"; c.font = "italic 40px serif"; c.textAlign = "center";
    c.fillText("Tonho,", 128, 100); c.fillText("remédio às 8", 128, 160); c.fillStyle = "#C24A3A"; c.beginPath(); c.arc(128, 18, 14, 0, Math.PI * 2); c.fill();
  }, "bilhete");
  return (
    <group position={[COZ_X, 0, 0]}>
      <Plano p={[0, 0, 0.65]} r={[-Math.PI / 2, 0, 0]} w={3} h={3.1} cor="#B8452F" map={T.ladrilho()} />
      <Plano p={[0, 1.3, -0.9]} w={3} h={2.6} cor="#DCE6DF" map={az} />
      <Plano p={[-1.5, 1.3, 0.65]} r={[0, Math.PI / 2, 0]} w={3.1} h={2.6} cor="#DCE6DF" map={az} />
      <Plano p={[1.5, 1.3, 0.65]} r={[0, -Math.PI / 2, 0]} w={3.1} h={2.6} cor="#DCE6DF" map={az} />
      <Plano p={[0, 1.3, 2.2]} r={[0, Math.PI, 0]} w={3} h={2.6} cor="#DCE6DF" map={az} />
      <Plano p={[0, 2.6, 0.65]} r={[Math.PI / 2, 0, 0]} w={3} h={3.1} cor="#E8E2D2" />
      {/* lâmpada pendurada */}
      <Cil p={[0, 2.35, 0.6]} r1={0.004} h={0.5} cor="#222" />
      <Bola p={[0, 2.08, 0.6]} r={0.06} cor="#FFE9B0" emissivo={0.8} />
      {/* geladeira velha com a TV de 14" em cima e o bilhete */}
      <group position={[0, 0, -0.6]}>
        <Caixa p={[0, 0.85, 0]} s={[0.72, 1.7, 0.62]} cor="#E9E4D6" />
        <Caixa p={[0, 1.28, 0.315]} s={[0.7, 0.02, 0.01]} cor="#B8B2A2" />
        <Caixa p={[0.3, 1.0, 0.33]} s={[0.03, 0.4, 0.03]} cor="#9A9488" />
        <Quadro p={[-0.12, 1.42, 0.315]} r={[0, 0, 0.06]} w={0.2} h={0.2} tx={bilhete} />
        {[0, 1, 2].map((i) => <Bola key={i} p={[0.1 - i * 0.12, 0.7 + rnd(i) * 0.3, 0.32]} r={0.025} cor={["#FF5A5F", "#4FC3F7", "#F5D76E"][i]} s={[1, 1, 0.4]} />)}
        <TVTubo p={[0, 1.7, 0.05]} larg={0.44} antena tela={telaTV} />
      </group>
      {/* direita: balcão com pia e armários */}
      <group position={[1.15, 0, 0.3]}>
        <Caixa p={[0, 0.43, 0]} s={[0.6, 0.86, 1.6]} cor="#8A5A34" />
        <Caixa p={[0, 0.89, 0]} s={[0.64, 0.06, 1.64]} cor="#D8D0BE" />
        {[-0.4, 0.4].map((z) => <Caixa key={z} p={[-0.305, 0.45, z]} s={[0.01, 0.7, 0.7]} cor="#7A4C2A" />)}
        <Caixa p={[0, 0.9, -0.35]} s={[0.45, 0.04, 0.5]} cor="#A8AEB4" />
        <Cil p={[0.15, 1.05, -0.35]} r1={0.015} h={0.28} cor="#B8BCC0" />
        <Caixa p={[0.15, 1.8, 0]} s={[0.35, 0.6, 1.5]} cor="#8A5A34" />
      </group>
      {/* esquerda: porta do PORÃO com placa pintada à mão */}
      <Porta p={[-1.48, 0, 0.6]} ry={Math.PI / 2} placa="PORÃO" cor="#6E4A2C" />
      <Placa p={[-1.46, 2.0, 0.6]} r={[0, Math.PI / 2, 0]} texto="PORÃO" w={0.7} h={0.22} fundo="#E8DCC0" cor="#7A2A1A" />
      {/* direita, perto da câmera: porta para o corredor (aberta) */}
      <Porta p={[1.48, 0, 1.6]} ry={-Math.PI / 2} aberta={1.3} />
      {/* bagunça com sentido: cadeira afastada, pano no chão, pote de pipoca derrubado */}
      <group position={[-0.7, 0, 0.2]} rotation={[0, 0.6, 0]}>
        <Caixa p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} cor="#7A4C2A" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cil key={i} p={[a * 0.18, 0.22, b * 0.18]} r1={0.02} h={0.44} cor="#5A3A24" />)}
        <Caixa p={[0, 0.75, -0.19]} s={[0.42, 0.55, 0.04]} cor="#7A4C2A" />
      </group>
    </group>
  );
};
