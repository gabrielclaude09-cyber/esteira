// A casa da vó (Noite Feliz): quarto de hóspedes, corredor e quarto da vó num só sistema de coordenadas. Medidas em metros.
// Convenção da câmera: yaw positivo = esquerda; yaw 0 = olhando para −z. Chão em y = 0.
//
// QUARTO DA VÓ: x −2,1…2,3 · z −1,75…2,3 · forro de madeira a 2,7 m.
//   Léo em pé no meio, de frente para a porta: olho em OLHO_VO (0; 1,62; 0), olhando para −z.
//   Porta na parede z = −1,75 (x = 0), fita vermelha na maçaneta de alavanca (x ≈ +0,33). Vó à esquerda da porta.
//   Direita (+x): cama de casal (cabeceira na parede x = 2,3) e o criado-mudo com vela. Esquerda (−x): cômoda com a gaveta da carta.
//   Atrás (+z): janela de veneziana na parede z = 2,3 (x = 0,3); lá fora o quintal, o pé de manga e a escada no telhado da edícula.
// CORREDOR: x −0,6…0,6 · z −8,6…−1,75. Banheiro à direita de quem vem do armário (+x, z −5,5); boca da sala à esquerda (−x, z −7,8…−6,6).
// QUARTO DE HÓSPEDES: x −0,6…2,6 · z −11,2…−8,6. Armário embutido de veneziana na parede x = 2,6 (fundo em x 3,2; z −10); olho do Léo lá dentro em OLHO_ARMARIO.
import React from "react";
import * as THREE from "three";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas } from "./pecas";
import { Luz, tex, pontilhado } from "./acabamento";

type V3 = [number, number, number];

export const OLHO_VO: V3 = [0, 1.62, 0];
export const OLHO_ARMARIO: V3 = [2.9, 1.62, -10];

/** Pontos com nome para a câmera (os alvos da decupagem). */
export const ALVOS: Record<string, V3> = {
  // quarto da vó
  porta: [0, 1.25, -1.75], vao_porta: [0.05, 0.02, -1.6], macaneta: [0.33, 1.0, -1.72], chao_porta: [0.3, 0, -1.4],
  vo: [-0.72, 1.38, -1.42], cama: [1.3, 0.8, 0], criado_mudo: [2.0, 0.72, -1.1], comoda: [-1.85, 0.95, -0.25],
  janela: [0.3, 1.5, 2.3], escada: [0.35, 1.6, 6.2], forro: [0, 2.6, -1.4],
  // armário, quarto de hóspedes e corredor
  fresta: [2.58, 1.62, -10], noel: [0.9, 2.1, -10], porta_hospedes: [0, 1.3, -8.6],
  corredor_fim: [0, 1.3, -1.75], porta_vo: [0, 1.15, -1.75], ajudante_sala: [-0.8, 0.9, -7.2], banheiro: [0.6, 1.0, -5.5],
};

export const M = ({ cor, map, lado, brilho }: { cor: string; map?: THREE.Texture; lado?: THREE.Side; brilho?: number }) =>
  <meshToonMaterial gradientMap={GRAD} color={map ? "#ffffff" : cor} map={map} side={lado} emissive={cor} emissiveIntensity={brilho ?? 0} />;
const Plano = ({ p, r, w, h, cor, map }: { p: V3; r?: V3; w: number; h: number; cor: string; map?: THREE.Texture }) => (
  <mesh position={p} rotation={r} receiveShadow><planeGeometry args={[w, h]} /><M cor={cor} map={map} /></mesh>
);
export const Brilho = ({ p, r, s, cor, opac = 1 }: { p: V3; r?: V3; s: V3; cor: string; opac?: number }) => (
  <mesh position={p} rotation={r} scale={s} userData={{ sem: true, sombra: true }}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={cor} transparent opacity={opac} toneMapped={false} /></mesh>
);

// ---------- texturas ----------
export const T = {
  papelVo: () => tex("papel-rosinhas", (c, w) => {
    c.fillStyle = "#D8C7A6"; c.fillRect(0, 0, w, w);
    for (let x = 0; x < w; x += 32) { c.fillStyle = "rgba(150,110,80,0.12)"; c.fillRect(x, 0, 10, w); }
    for (let y = 16; y < w; y += 48) for (let x = (y / 48) % 2 ? 0 : 16; x < w; x += 32) {
      c.fillStyle = "#B0645E"; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#C98A72"; c.beginPath(); c.arc(x - 1, y - 1, 2.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#7E7A55"; c.beginPath(); c.ellipse(x + 6, y + 4, 4, 2, 0.6, 0, Math.PI * 2); c.fill();
    }
    pontilhado(c, w, 900, "rgba(60,40,20,0.12)", 2);
  }, [5, 2]),
  papelCorredor: () => tex("papel-corredor", (c, w) => {
    c.fillStyle = "#B9AE96"; c.fillRect(0, 0, w, w);
    for (let x = 0; x < w; x += 64) { c.fillStyle = "rgba(90,70,50,0.18)"; c.fillRect(x, 0, 4, w); c.fillRect(x + 20, 0, 2, w); }
    pontilhado(c, w, 700, "rgba(40,30,20,0.12)", 2);
  }, [6, 2]),
  papelHospedes: () => tex("papel-hospedes", (c, w) => {
    c.fillStyle = "#9FA8B4"; c.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 32) for (let x = (y / 32) % 2 ? 0 : 16; x < w; x += 32) { c.fillStyle = "rgba(240,236,226,0.35)"; c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
    pontilhado(c, w, 600, "rgba(30,30,40,0.12)", 2);
  }, [5, 2]),
  taco: () => tex("taco-vo", (c, w) => {
    for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 128) {
      const o = (y / 32) % 2 ? 64 : 0, n = rnd(x + y * 7);
      c.fillStyle = `rgb(${104 + n * 30},${66 + n * 18},${36 + n * 10})`; c.fillRect(x + o, y, 128, 32); c.fillRect(x + o - w, y, 128, 32);
      c.strokeStyle = "rgba(30,15,5,0.6)"; c.lineWidth = 2; c.strokeRect(x + o, y, 128, 32);
    }
  }, [5, 5]),
  forro: () => tex("forro-madeira", (c, w) => {
    for (let x = 0; x < w; x += 32) { const n = rnd(x); c.fillStyle = `rgb(${120 + n * 25},${78 + n * 14},${44 + n * 8})`; c.fillRect(x, 0, 32, w); c.fillStyle = "rgba(25,12,4,0.7)"; c.fillRect(x, 0, 3, w); }
    for (let i = 0; i < 30; i++) { c.strokeStyle = "rgba(40,20,8,0.25)"; c.beginPath(); const x = rnd(i) * w; c.moveTo(x, 0); c.bezierCurveTo(x + 6, w / 3, x - 6, (2 * w) / 3, x + 3, w); c.stroke(); }
  }, [4, 2]),
  madeira: () => tex("madeira-escura", (c, w) => { c.fillStyle = "#4A2E1C"; c.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(20,10,4,${0.2 + rnd(i) * 0.3})`; c.lineWidth = 1 + rnd(i + 3) * 2; c.beginPath(); c.moveTo(0, rnd(i + 9) * w); c.bezierCurveTo(w / 3, rnd(i + 1) * w, (2 * w) / 3, rnd(i + 2) * w, w, rnd(i + 9) * w); c.stroke(); } }),
  colcha: () => tex("colcha-croche", (c, w) => { // quadradinhos de crochê (cru, vinho e mostarda)
    const cores = ["#EFE6D2", "#8E2A33", "#D9A441", "#EFE6D2"];
    for (let y = 0; y < w; y += 64) for (let x = 0; x < w; x += 64) {
      const n = Math.floor(rnd(x * 3 + y) * 3);
      c.fillStyle = "#EFE6D2"; c.fillRect(x, y, 64, 64);
      c.fillStyle = cores[n + 1] ?? cores[0]; c.fillRect(x + 10, y + 10, 44, 44);
      c.fillStyle = "#EFE6D2"; c.fillRect(x + 22, y + 22, 20, 20);
      c.strokeStyle = "rgba(90,60,40,0.45)"; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, 60, 60);
      for (let i = 0; i < 8; i++) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x + 6 + i * 7, y + 5, 3, 3); }
    }
  }, [3, 3]),
  barbante: () => tex("tapete-oval", (c, w) => {
    c.fillStyle = "#6E2A2E"; c.fillRect(0, 0, w, w);
    for (let r = 8; r < w; r += 12) { c.strokeStyle = (r / 12) % 3 < 1 ? "#C99A44" : (r / 12) % 3 < 2 ? "#8E3A3A" : "#D9C9A3"; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, w / 2, r, 0, Math.PI * 2); c.stroke(); }
  }),
  passadeira: () => tex("passadeira", (c, w) => {
    c.fillStyle = "#6E2226"; c.fillRect(0, 0, w, w); c.fillStyle = "#C99A44"; c.fillRect(0, 0, 14, w); c.fillRect(w - 14, 0, 14, w);
    for (let y = 0; y < w; y += 48) { c.fillStyle = "#D9C9A3"; c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w / 2 + 30, y + 24); c.lineTo(w / 2, y + 48); c.lineTo(w / 2 - 30, y + 24); c.fill(); }
  }, [1, 6]),
  ceu: () => tex("ceu-noite", (c, w) => {
    const g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, "#050914"); g.addColorStop(1, "#1C2A48"); c.fillStyle = g; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(230,240,255,${0.3 + rnd(i) * 0.7})`; c.fillRect(rnd(i + 1) * w, rnd(i + 2) * w * 0.7, 1.5, 1.5); }
  }, [1, 1], 512),
  telha: () => tex("telha", (c, w) => {
    for (let y = 0; y < w; y += 24) for (let x = 0; x < w; x += 32) { c.fillStyle = (x + y) % 3 ? "#5A2A20" : "#4A221A"; c.fillRect(x + ((y / 24) % 2 ? 16 : 0), y, 32, 24); c.fillStyle = "rgba(0,0,0,0.4)"; c.fillRect(x, y + 20, w, 4); }
  }, [4, 2]),
};

// ---------- objetos ----------
/** Vela acesa num pires de louça: a chama treme com `t`. */
export const Vela = ({ p, t = 0, alt = 0.14, semente = 0 }: { p: V3; t?: number; alt?: number; semente?: number }) => {
  const f = 1 + 0.12 * Math.sin(t * 17 + semente) + 0.08 * Math.sin(t * 29 + semente * 3);
  return (
    <group position={p}>
      <Cil p={[0, 0.008, 0]} r1={0.075} r2={0.06} h={0.016} cor="#EFE6D2" />
      <Cil p={[0, 0.016 + alt / 2, 0]} r1={0.022} h={alt} cor="#F2E8CF" />
      <Bola p={[0.018, 0.016 + alt * 0.8, 0.008]} r={0.008} cor="#F2E8CF" s={[1, 2.2, 1]} />
      <Cil p={[0, 0.018 + alt, 0]} r1={0.002} h={0.012} cor="#1B1214" />
      <group position={[Math.sin(t * 7 + semente) * 0.002, 0.04 + alt, 0]} scale={[1, f, 1]}>
        <Brilho p={[0, 0, 0]} s={[0.011, 0.026, 0.011]} cor="#FFC45A" />
        <Brilho p={[0, -0.006, 0]} s={[0.006, 0.013, 0.006]} cor="#FFF4C8" />
        <Brilho p={[0, 0.002, 0]} s={[0.04, 0.05, 0.04]} cor="#FFB040" opac={0.12} />
      </group>
    </group>
  );
};

/** Fita vermelha amarrada na alavanca. `cai` 0 = amarrada · 0..1 = caindo · 1 = no chão. `treme` balança as pontas. */
const Fita = ({ cai = 0, treme = 0, t = 0 }: { cai?: number; treme?: number; t?: number }) => {
  const b = Math.sin(t * 9) * 0.25 * treme + Math.sin(t * 2.1) * 0.05;
  if (cai >= 1) return (
    <group position={[0.02, -0.995, 0.22]} rotation={[-Math.PI / 2, 0, 0.6]}>
      <Caixa p={[0, 0, 0]} s={[0.05, 0.03, 0.006]} cor="#B8202A" />
      <Caixa p={[0.08, 0.03, 0]} r={[0, 0, 0.5]} s={[0.15, 0.022, 0.004]} cor="#B8202A" />
      <Caixa p={[-0.07, -0.04, 0]} r={[0, 0, -0.3]} s={[0.13, 0.022, 0.004]} cor="#B8202A" />
    </group>
  );
  const q = cai * cai; // cai acelerando
  return (
    <group position={[0, -q * 0.99, q * 0.22]} rotation={[cai * 2.2, cai * 0.8, cai * 1.4]}>
      <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.018, 0.006, 6, 14]} /><M cor="#B8202A" /></mesh>
      {[1, -1].map((l) => <mesh key={l} position={[l * 0.03, 0.012, 0.01]} rotation={[0, 0, l * 0.4]} scale={[1.4, 0.8, 0.4]}><torusGeometry args={[0.02, 0.006, 6, 14]} /><M cor="#C8302C" /></mesh>)}
      {[1, -1].map((l) => <group key={"p" + l} position={[l * 0.012, -0.01, 0.012]} rotation={[0.1, 0, l * 0.15 + b * l]}>
        <Caixa p={[0, -0.07, 0]} s={[0.022, 0.14, 0.004]} cor="#B8202A" />
      </group>)}
    </group>
  );
};

/** Porta almofadada com alavanca. `aberta` em rad. `giro` gira a alavanca (maçaneta forçada de fora). */
const Porta = ({ p, ry, aberta = 0, giro = 0, fita, cor = "#7A4C2A", treme = 0, t = 0 }: { p: V3; ry: number; aberta?: number; giro?: number; fita?: { cai?: number; treme?: number }; cor?: string; treme?: number; t?: number }) => {
  const tr = treme * 0.006 * Math.sin(t * 41);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {[-0.48, 0.48].map((x) => <Caixa key={x} p={[x, 1.07, 0]} s={[0.08, 2.14, 0.16]} cor="#4A2E1C" />)}
      <Caixa p={[0, 2.17, 0]} s={[1.04, 0.08, 0.16]} cor="#4A2E1C" />
      <group position={[-0.44, 0, tr]} rotation={[0, -aberta, 0]}>
        <Caixa p={[0.44, 1.06, 0]} s={[0.88, 2.1, 0.045]} cor={cor} />
        {[0.5, 1.45].map((y) => [1, -1].map((l) => <Caixa key={y + "" + l} p={[0.44, y, l * 0.026]} s={[0.62, 0.72, 0.01]} cor="#6A3E22" />))}
        {[1, -1].map((l) => <group key={"m" + l} position={[0.77, 1.0, l * 0.035]} scale={[1, 1, l]}>
          <Caixa p={[0, 0, 0]} s={[0.05, 0.16, 0.012]} cor="#B08A4A" />
          <Cil p={[0, 0, 0.02]} r={[Math.PI / 2, 0, 0]} r1={0.012} h={0.04} cor="#C9A14A" />
          <group position={[0, 0, 0.04]} rotation={[0, 0, giro]}>
            <Caixa p={[-0.05, 0, 0]} s={[0.11, 0.02, 0.02]} cor="#C9A14A" />
            {fita && <group position={[-0.07, 0, 0]}><Fita cai={fita.cai} treme={fita.treme} t={t} /></group>}
          </group>
          <Cil p={[0, -0.06, 0.006]} r={[Math.PI / 2, 0, 0]} r1={0.008} h={0.006} cor="#2A1A10" />
        </group>)}
      </group>
    </group>
  );
};

/** Parede com um vão retangular (porta ou janela). Plano vertical voltado para +z antes de girar. */
const ParedeVao = ({ p, ry = 0, w, h, vao, cor, map }: { p: V3; ry?: number; w: number; h: number; vao: [number, number, number, number]; cor: string; map?: THREE.Texture }) => {
  const [x0, x1, y0, y1] = vao; // vão em coordenadas locais (x a partir do centro, y a partir do chão)
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Plano p={[(-w / 2 + x0) / 2, h / 2, 0]} w={x0 + w / 2} h={h} cor={cor} map={map} />
      <Plano p={[(w / 2 + x1) / 2, h / 2, 0]} w={w / 2 - x1} h={h} cor={cor} map={map} />
      {y0 > 0 && <Plano p={[(x0 + x1) / 2, y0 / 2, 0]} w={x1 - x0} h={y0} cor={cor} map={map} />}
      <Plano p={[(x0 + x1) / 2, (y1 + h) / 2, 0]} w={x1 - x0} h={h - y1} cor={cor} map={map} />
    </group>
  );
};

/** Folha de veneziana: moldura + palhetas inclinadas (deixam passar riscos de luz). */
/** `ang`: inclinação das palhetas (0 = fechada, ~0,7 = só riscos finos, ~1 = dá para ver lá fora pelas frestas). */
const FolhaVeneziana = ({ w, h, cor = "#E3D9C2", n, ang = 0.95 }: { w: number; h: number; cor?: string; n?: number; ang?: number }) => {
  const k = n ?? Math.round(h / 0.055);
  return (
    <group>
      {[-1, 1].map((l) => <Caixa key={l} p={[l * (w / 2 - 0.025), h / 2, 0]} s={[0.05, h, 0.04]} cor={cor} />)}
      {[0.025, h - 0.025].map((y) => <Caixa key={y} p={[0, y, 0]} s={[w, 0.05, 0.04]} cor={cor} />)}
      {[...Array(k)].map((_, i) => <Caixa key={i} p={[0, 0.06 + (i * (h - 0.12)) / (k - 1), 0]} r={[ang, 0, 0]} s={[w - 0.08, 0.08, 0.008]} cor={cor} />)}
    </group>
  );
};

export const Quadrinho = ({ p, r, w, h, desenho, chave, oval }: { p: V3; r?: V3; w: number; h: number; desenho: (c: CanvasRenderingContext2D) => void; chave: string; oval?: boolean }) => {
  const tx = useCanvas(256, Math.round((256 * h) / w), desenho, chave);
  return (
    <group position={p} rotation={r}>
      {oval ? <>
        <mesh scale={[w / 2 + 0.03, h / 2 + 0.03, 1]}><circleGeometry args={[1, 32]} /><M cor="#B08A4A" /></mesh>
        <mesh position={[0, 0, 0.004]} scale={[w / 2, h / 2, 1]}><circleGeometry args={[1, 32]} /><meshToonMaterial gradientMap={GRAD} map={tx} /></mesh>
      </> : <>
        <Caixa p={[0, 0, -0.01]} s={[w + 0.05, h + 0.05, 0.02]} cor="#3A2418" />
        <Quadro p={[0, 0, 0.002]} w={w} h={h} tx={tx} />
      </>}
    </group>
  );
};
export const foto = (fundo: string, pessoas: string[]) => (c: CanvasRenderingContext2D) => {
  const W = c.canvas.width, H = c.canvas.height;
  c.fillStyle = fundo; c.fillRect(0, 0, W, H);
  pessoas.forEach((cor, i) => { const x = ((i + 1) * W) / (pessoas.length + 1); c.fillStyle = "#E3B98E"; c.beginPath(); c.arc(x, H * 0.42, W * 0.08, 0, Math.PI * 2); c.fill(); c.fillStyle = cor; c.fillRect(x - W * 0.1, H * 0.52, W * 0.2, H * 0.48); });
  c.fillStyle = "rgba(120,90,50,0.35)"; c.fillRect(0, 0, W, H);
};

// ---------- QUARTO DA VÓ ----------
export type EstadoVo = {
  t?: number;
  /** porta: aberta (rad, abre para dentro do quarto), alavanca girando (rad), tremendo 0..1 */ aberta?: number; giro?: number; treme?: number;
  /** fita: 0 amarrada · 0..1 caindo · 1 no chão; `fitaTreme` balança as pontas */ fita?: number; fitaTreme?: number;
  /** luz gelada por baixo da porta 0..1 e as botas na soleira 0..1 */ vao?: number; botas?: number;
  /** cadeira: 0 no canto · 1 escorando a porta */ cadeira?: number;
  /** gaveta de cima da cômoda 0..1 (a carta lá dentro some quando o Léo pega) */ gaveta?: number; carta?: boolean;
  /** veneziana da janela 0..1 */ janela?: number;
  /** poeira caindo do forro (segundos desde os passos; undefined = sem poeira) */ poeira?: number;
  /** o que fica sobre o criado-mudo (o celular do plano 20) */ criado?: React.ReactNode;
  /** Parte 3: some a cama baixa da Parte 2; entra a CamaAlta de QuartoVo3.tsx (com o vão embaixo). A Parte 2 não muda. */ parte3?: boolean;
};

export const QuartoVo = (e: EstadoVo) => {
  const { t = 0, aberta = 0, giro = 0, treme = 0, fita = 0, fitaTreme = 0, vao = 0, botas = 0, cadeira = 0, gaveta = 0, carta = true, janela = 0, poeira, parte3 } = e;
  const papel = T.papelVo(), taco = T.taco(), madeira = T.madeira();
  const luzVao = useCanvas(256, 128, (c) => { // a luz gelada que entra por baixo da porta, sumindo para dentro
    const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgba(207,233,255,0.95)"); g.addColorStop(1, "rgba(207,233,255,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(20, 0); c.lineTo(236, 0); c.lineTo(256, 128); c.lineTo(0, 128); c.fill();
  }, "luz-vao");
  const sombraBotas = useCanvas(256, 128, (c) => {
    c.fillStyle = "rgba(0,0,0,0)"; c.fillRect(0, 0, 256, 128); c.fillStyle = "rgba(6,8,14,0.95)";
    for (const x of [52, 104]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 30, 0); c.lineTo(x + 46, 128); c.lineTo(x - 14, 128); c.fill(); }
  }, "sombra-botas-2");
  const cad: V3 = [-1.25 + cadeira * 1.63, 0, -1.25 - cadeira * 0.12];
  return (
    <group>
      {/* chão de taco, rodapé, paredes de papel de rosinhas, forro de madeira com vigas */}
      <Plano p={[0.1, 0, 0.275]} r={[-Math.PI / 2, 0, 0]} w={4.4} h={4.05} cor="#6E4A2C" map={taco} />
      <ParedeVao p={[0.1, 0, -1.75]} w={4.4} h={2.7} vao={[-0.55, 0.35, 0, 2.2]} cor="#D8C7A6" map={papel} />
      <Plano p={[-2.1, 1.35, 0.275]} r={[0, Math.PI / 2, 0]} w={4.05} h={2.7} cor="#D8C7A6" map={papel} />
      <Plano p={[2.3, 1.35, 0.275]} r={[0, -Math.PI / 2, 0]} w={4.05} h={2.7} cor="#D8C7A6" map={papel} />
      <ParedeVao p={[0.1, 0, 2.3]} ry={Math.PI} w={4.4} h={2.7} vao={[-0.7, 0.3, 0.95, 2.1]} cor="#D8C7A6" map={papel} />
      <Plano p={[0.1, 2.7, 0.275]} r={[Math.PI / 2, 0, 0]} w={4.4} h={4.05} cor="#8A5A34" map={T.forro()} />
      {[-0.9, 0.3, 1.5].map((z) => <Caixa key={z} p={[0.1, 2.64, z]} s={[4.4, 0.12, 0.1]} cor="#4A2E1C" />)}
      {[[0.1, -1.74, 4.4, 0], [0.1, 2.29, 4.4, 0], [-2.09, 0.275, 4.05, 1], [2.29, 0.275, 4.05, 1]].map(([x, z, w, rot], i) => <Caixa key={i} p={[x, 0.06, z]} s={rot ? [0.02, 0.12, w] : [w, 0.12, 0.02]} cor="#4A2E1C" />)}

      {/* porta (fita vermelha na alavanca) + a luz gelada por baixo + a soleira */}
      <Porta p={[0, 0, -1.75]} ry={0} aberta={aberta} giro={giro} treme={treme} t={t} fita={{ cai: fita, treme: fitaTreme }} />
      <Caixa p={[0, 0.006, -1.75]} s={[0.9, 0.012, 0.16]} cor="#3A2418" />
      {vao > 0 && <>
        <Caixa p={[0, 0.012, -1.73]} s={[0.86, 0.008, 0.01]} cor="#CFE9FF" emissivo={2 * vao} />
        <mesh position={[0, 0.004, -1.5]} rotation={[-Math.PI / 2, 0, 0]} userData={{ sem: true, sombra: true }}><planeGeometry args={[1.0, 0.45]} /><meshBasicMaterial map={luzVao} transparent opacity={0.75 * vao} depthWrite={false} toneMapped={false} /></mesh>
        {botas > 0 && <mesh position={[0, 0.005, -1.5]} rotation={[-Math.PI / 2, 0, 0]} userData={{ sem: true, sombra: true }}><planeGeometry args={[1.0, 0.45]} /><meshBasicMaterial map={sombraBotas} transparent opacity={vao * botas} depthWrite={false} /></mesh>}
      </>}

      {/* tapete oval de retalho no meio */}
      <mesh position={[0, 0.006, 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.85, 1]} receiveShadow><circleGeometry args={[0.8, 48]} /><M cor="#6E2A2E" map={T.barbante()} /></mesh>

      {/* cadeira de palha (no canto; a vó escora a porta com ela) */}
      <group position={cad} rotation={[0, 0.3 - cadeira * 0.3, 0]}>
        <Caixa p={[0, 0.45, 0]} s={[0.44, 0.05, 0.42]} cor="#C9A46A" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cil key={i} p={[a * 0.19, 0.22, b * 0.18]} r1={0.02} h={0.45} cor="#5A3A24" />)}
        {[-1, 1].map((a) => <Cil key={"e" + a} p={[a * 0.19, 0.72, 0.19]} r1={0.02} h={0.55} cor="#5A3A24" />)}
        {[0.62, 0.82, 0.97].map((y) => <Caixa key={y} p={[0, y, 0.19]} s={[0.4, 0.05, 0.025]} cor="#5A3A24" />)}
      </group>

      {/* DIREITA: cama de casal com colcha de crochê até quase o chão (escuro embaixo) */}
      {!parte3 && <group>
        <Caixa p={[2.26, 0.65, 0]} s={[0.06, 1.3, 1.5]} cor="#4A2E1C" />
        <mesh position={[2.26, 1.3, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.75, 32, 0, Math.PI]} /><M cor="#4A2E1C" map={madeira} lado={THREE.DoubleSide} /></mesh>
        <Quadro p={[2.225, 0.95, 0]} r={[0, -Math.PI / 2, 0]} w={1.3} h={0.6} tx={madeira} />
        {[-0.72, 0.72].map((z) => <group key={z}><Cil p={[0.46, 0.33, z]} r1={0.04} h={0.66} cor="#3A2418" /><Bola p={[0.46, 0.7, z]} r={0.055} cor="#3A2418" /></group>)}
        <Caixa p={[1.36, 0.08, 0]} s={[1.8, 0.16, 1.36]} cor="#06060A" />
        <Caixa p={[1.36, 0.42, 0]} s={[1.8, 0.24, 1.36]} cor="#EFE6D2" />
        <Caixa p={[1.36, 0.555, 0]} s={[1.82, 0.03, 1.42]} cor="#EFE6D2" />
        <Quadro p={[1.32, 0.571, 0]} r={[-Math.PI / 2, 0, 0]} w={1.66} h={1.42} tx={T.colcha()} />
        {[-1, 1].map((l) => <Quadro key={l} p={[1.32, 0.31, l * 0.711]} r={[0, l > 0 ? 0 : Math.PI, 0]} w={1.66} h={0.5} tx={T.colcha()} />)}
        <Quadro p={[0.45, 0.31, 0]} r={[0, -Math.PI / 2, 0]} w={1.42} h={0.5} tx={T.colcha()} />
        {[-0.34, 0.34].map((z) => <Bola key={z} p={[2.0, 0.66, z]} r={0.3} cor="#F4F1EA" s={[0.5, 0.3, 0.95]} />)}
        <Caixa p={[1.95, 0.6, 0]} s={[0.12, 0.06, 1.4]} cor="#C9B48A" />
        {/* crucifixo e terço na cabeceira */}
        <group position={[2.28, 1.95, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <Caixa p={[0, 0, 0]} s={[0.05, 0.32, 0.02]} cor="#3A2418" /><Caixa p={[0, 0.06, 0]} s={[0.2, 0.05, 0.02]} cor="#3A2418" />
        </group>
        {[...Array(14)].map((_, i) => { const a = (i / 13) * Math.PI; return <Bola key={i} p={[2.2, 1.25 - Math.sin(a) * 0.18, -0.45 + (i / 13) * 0.22]} r={0.012} cor="#8E2A33" />; })}
      </group>}

      {/* DIREITA, junto da cabeceira: criado-mudo com paninho e vela */}
      <group position={[2.0, 0, -1.12]}>
        <Caixa p={[0, 0.32, 0]} s={[0.46, 0.62, 0.46]} cor="#5A3A24" />
        <Caixa p={[-0.235, 0.42, 0]} s={[0.01, 0.16, 0.4]} cor="#4A2E1C" />
        <Bola p={[-0.25, 0.42, 0]} r={0.015} cor="#C9A14A" />
        <Cil p={[0, 0.635, 0]} r1={0.18} h={0.006} cor="#EFE6D2" />
        <Vela p={[0.05, 0.64, 0.07]} t={t} semente={1} />
        <Bola p={[0.08, 0.67, -0.12]} r={0.035} cor="#6A8AA8" s={[1, 1.1, 1]} />
        <group position={[-0.08, 0.64, -0.06]}>{e.criado}</group>
      </group>

      {/* ESQUERDA: cômoda de três gavetas, espelho oval, porta-retratos, oratório e vela */}
      <group position={[-1.85, 0, -0.25]} rotation={[0, Math.PI / 2, 0]}>
        <Caixa p={[0, 0.06, 0]} s={[1.1, 0.12, 0.46]} cor="#3A2418" />
        {[0.28, 0.52].map((y) => <Caixa key={y} p={[0, y, 0]} s={[1.1, 0.24, 0.5]} cor="#5A3A24" />)}
        <Caixa p={[0, 0.66, -0.02]} s={[1.1, 0.04, 0.46]} cor="#5A3A24" />
        <Caixa p={[0, 0.9, 0]} s={[1.14, 0.03, 0.52]} cor="#4A2E1C" />
        {[0.28, 0.52].map((y) => [-0.3, 0.3].map((x) => <Bola key={y + "" + x} p={[x, y, 0.255]} r={0.018} cor="#C9A14A" />))}
        {/* gaveta de cima: desliza para fora; a carta de 1979 lá dentro */}
        <group position={[0, 0.78, gaveta * 0.32]}>
          <Caixa p={[0, 0, 0.24]} s={[1.08, 0.2, 0.025]} cor="#5A3A24" />
          <Caixa p={[0, -0.09, 0.02]} s={[1.0, 0.02, 0.44]} cor="#3A2418" />
          {[-0.5, 0.5].map((x) => <Caixa key={x} p={[x, -0.02, 0.02]} s={[0.02, 0.14, 0.44]} cor="#3A2418" />)}
          {[-0.3, 0.3].map((x) => <Bola key={x} p={[x, 0, 0.26]} r={0.018} cor="#C9A14A" />)}
          <Caixa p={[-0.2, -0.07, 0.05]} r={[0, 0.3, 0]} s={[0.28, 0.02, 0.22]} cor="#EFE6D2" />
          {carta && <Caixa p={[0.12, -0.065, 0.1]} r={[0, -0.15, 0]} s={[0.22, 0.008, 0.15]} cor="#E3CC8E" />}
        </group>
        <Cil p={[0, 0.917, 0]} r1={0.3} h={0.004} cor="#EFE6D2" />
        <Vela p={[0.38, 0.92, 0.08]} t={t} alt={0.18} semente={2} />
        <Quadrinho p={[-0.25, 1.06, -0.05]} r={[-0.12, 0, 0]} w={0.16} h={0.2} chave="foto-beto" desenho={foto("#C8B896", ["#3A6FB0"])} />
        <Quadrinho p={[0.05, 1.03, -0.12]} r={[-0.12, 0, 0]} w={0.2} h={0.15} chave="foto-familia" desenho={foto("#B9A888", ["#5E4B6B", "#3A2A20", "#B8322B"])} />
        <group position={[-0.43, 0.92, -0.08]}>
          <Caixa p={[0, 0.13, 0]} s={[0.16, 0.26, 0.1]} cor="#E8DCC0" />
          <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.12, 0.12, 0.1]} /><M cor="#E8DCC0" /></mesh>
          <Caixa p={[0, 0.13, 0.052]} s={[0.1, 0.18, 0.005]} cor="#2A3A6A" />
          <Bola p={[0, 0.17, 0.06]} r={0.02} cor="#F2D27A" />
        </group>
        <group position={[0, 1.55, -0.24]}>
          <mesh scale={[0.32, 0.42, 1]}><circleGeometry args={[1, 40]} /><M cor="#7A5A2A" /></mesh>
          <mesh position={[0, 0, 0.006]} scale={[0.28, 0.38, 1]}><circleGeometry args={[1, 40]} /><M cor="#2A3240" /></mesh>
          <mesh position={[-0.08, 0.1, 0.01]} rotation={[0, 0, 0.6]} scale={[0.04, 0.16, 1]}><circleGeometry args={[1, 16]} /><meshBasicMaterial color="#8A96A8" transparent opacity={0.35} /></mesh>
        </group>
      </group>

      {/* ESQUERDA, atrás: guarda-roupa de duas portas */}
      <group position={[-1.8, 0, 1.45]} rotation={[0, Math.PI / 2, 0]}>
        <Caixa p={[0, 1.0, 0]} s={[1.2, 2.0, 0.58]} cor="#4A2E1C" />
        <Quadro p={[0, 1.0, 0.292]} w={1.16} h={1.9} tx={madeira} />
        <Caixa p={[0, 1.0, 0.296]} s={[0.012, 1.86, 0.008]} cor="#1B1214" />
        {[-0.05, 0.05].map((x) => <Caixa key={x} p={[x, 1.05, 0.31]} s={[0.02, 0.12, 0.02]} cor="#C9A14A" />)}
        <Caixa p={[0, 2.03, 0]} s={[1.26, 0.06, 0.62]} cor="#3A2418" />
        <Caixa p={[0.2, 2.15, 0]} r={[0, 0.2, 0]} s={[0.45, 0.18, 0.4]} cor="#8A6A44" />
      </group>

      {/* paredes: quadro da vó jovem, foto de casamento oval, folhinha */}
      <Quadrinho p={[-2.09, 1.7, 0.75]} r={[0, Math.PI / 2, 0]} w={0.3} h={0.38} chave="vo-jovem" desenho={foto("#BFAE8A", ["#5E4B6B"])} oval />
      <Quadrinho p={[-0.95, 1.75, -1.74]} w={0.26} h={0.34} chave="casamento-vo" desenho={foto("#D8CFB8", ["#2A2A2A", "#F4F0E6"])} oval />
      <Quadrinho p={[1.0, 1.55, -1.74]} w={0.24} h={0.34} chave="folhinha" desenho={(c) => {
        c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, 256, 362); c.fillStyle = "#8E2A33"; c.fillRect(0, 0, 256, 90);
        c.fillStyle = "#fff"; c.font = "bold 40px sans-serif"; c.textAlign = "center"; c.fillText("DEZEMBRO", 128, 60);
        c.fillStyle = "#333"; c.font = "22px sans-serif"; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 140 + Math.floor(i / 7) * 40);
        c.strokeStyle = "#C8302C"; c.lineWidth = 4; c.beginPath(); c.arc(30 + 2 * 33, 140 + 3 * 40 - 8, 18, 0, Math.PI * 2); c.stroke();
      }} />

      {/* ATRÁS: janela de veneziana (abre para fora); peitoril e batentes */}
      <group position={[0.3, 0, 2.3]}>
        <Caixa p={[0, 0.93, -0.06]} s={[1.14, 0.05, 0.2]} cor="#E3D9C2" />
        {[-0.53, 0.53].map((x) => <Caixa key={x} p={[x, 1.52, 0]} s={[0.06, 1.2, 0.14]} cor="#E3D9C2" />)}
        <Caixa p={[0, 2.12, 0]} s={[1.12, 0.06, 0.14]} cor="#E3D9C2" />
        {[-1, 1].map((l) => <group key={l} position={[l * 0.5, 0.96, 0.08]} rotation={[0, l * janela * 1.9, 0]}>
          <group position={[-l * 0.25, 0, 0]}><FolhaVeneziana w={0.5} h={1.14} /></group>
          <Bola p={[-l * 0.44, 0.58, -0.03]} r={0.015} cor="#B08A4A" />
        </group>)}
      </group>
      <Quintal />

      {/* poeira caindo do forro (luz da vela) */}
      {poeira !== undefined && [...Array(36)].map((_, i) => {
        const y = 2.62 - ((poeira * (0.18 + rnd(i) * 0.12) + rnd(i + 3) * 0.3) % 2.4);
        return <Brilho key={i} p={[-0.6 + rnd(i + 7) * 1.4 + Math.sin(poeira * 0.8 + i) * 0.04, y, -0.9 + rnd(i + 11) * 1.2]} s={[0.003, 0.003, 0.003]} cor="#E8D9B8" opac={Math.min(1, poeira * 2) * 0.5} />;
      })}
    </group>
  );
};

/** Lá fora pela janela: céu, lua, quintal de terra, pé de manga e a edícula com a escada de pedreiro encostada no telhado. */
const Quintal = () => (
  <group>
    <mesh position={[0, 4, 16]} rotation={[0, Math.PI, 0]}><planeGeometry args={[40, 16]} /><meshBasicMaterial map={T.ceu()} toneMapped={false} /></mesh>
    <Brilho p={[-1.4, 4.3, 15]} s={[0.45, 0.45, 0.05]} cor="#E8F3FF" />
    <Brilho p={[-1.4, 4.3, 15.1]} s={[1.1, 1.1, 0.05]} cor="#CFE9FF" opac={0.15} />
    <Plano p={[0, -0.3, 9]} r={[-Math.PI / 2, 0, 0]} w={30} h={13} cor="#2A2E38" />
    {/* muro do fundo */}
    <Caixa p={[0, 0.6, 11]} s={[24, 1.8, 0.2]} cor="#4A4E5A" />
    {/* pé de manga */}
    <group position={[-3.2, -0.3, 8.5]}>
      <Cil p={[0, 1.4, 0]} r1={0.22} r2={0.32} h={2.8} cor="#2A1E18" />
      {[[0, 3.6, 0, 1.8], [-1.2, 3.0, 0.3, 1.3], [1.2, 3.2, -0.2, 1.4], [0.3, 4.6, 0.2, 1.2]].map(([x, y, z, r], i) => <Bola key={i} p={[x, y, z]} r={r} cor="#1A2620" />)}
    </group>
    {/* edícula: parede, beiral de telha e a escada encostada no telhado */}
    <group position={[2.1, -0.3, 6.6]}>
      <Caixa p={[0, 1.1, 0.6]} s={[4.0, 2.2, 1.2]} cor="#6A6E7A" />
      <Caixa p={[-1.2, 0.9, -0.005]} s={[0.7, 1.8, 0.02]} cor="#3A3E48" />
      <mesh position={[0, 2.42, 0.45]} rotation={[-0.35, 0, 0]}><boxGeometry args={[4.4, 0.08, 1.8]} /><M cor="#5A2A20" map={T.telha()} /></mesh>
      <group position={[-1.75, 0, -0.5]} rotation={[0.2, 0.1, 0]}>
        {[-0.22, 0.22].map((x) => <Caixa key={x} p={[x, 1.4, 0]} s={[0.07, 2.9, 0.07]} cor="#C9AA78" />)}
        {[...Array(9)].map((_, i) => <Caixa key={i} p={[0, 0.25 + i * 0.31, 0]} s={[0.44, 0.04, 0.05]} cor="#C9AA78" />)}
      </group>
    </group>
  </group>
);

export const LuzVo = ({ t = 0, lua = 1, velas = 1 }: { t?: number; lua?: number; velas?: number }) => {
  const f = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 31);
  return (<>
    {/* vela do criado-mudo: luz principal com sombra; a da cômoda preenche */}
    <Luz pos={[1.85, 0.97, -1.0]} alvo={[0, 0.6, 0.2]} intensidade={1.5 * f * velas} cor="#FFB060" angulo={1.4} />
    <pointLight position={[-1.55, 1.25, -0.2]} intensity={0.8 * f * velas} color="#FFB060" decay={2} distance={4} />
    {/* luar pela veneziana */}
    <Luz pos={[-0.5, 3.1, 5.6]} alvo={[0.3, 0, 0.6]} intensidade={2.0 * lua} cor="#CFE9FF" angulo={0.42} />
    <hemisphereLight args={["#3A4A6A", "#1A1008", 0.3]} />
    <ambientLight intensity={0.08} />
  </>);
};

// ---------- CORREDOR ----------
/** `boca`: a sala falsa na boca da sala (parede escura e árvore). A Parte 4 encaixa a sala de verdade ali e passa `boca={false}`. */
export const Corredor = ({ t = 0, pisca = 1, boca = true }: { t?: number; pisca?: number; boca?: boolean }) => {
  const papel = T.papelCorredor();
  const cores = ["#FF4A3A", "#FFC83A", "#3A8AFF", "#FF7AD0"];
  return (
    <group>
      <Plano p={[0, 0, -5.175]} r={[-Math.PI / 2, 0, 0]} w={1.2} h={6.85} cor="#6E4A2C" map={T.taco()} />
      <Plano p={[0, 0.005, -5.175]} r={[-Math.PI / 2, 0, 0]} w={0.62} h={6.3} cor="#6E2226" map={T.passadeira()} />
      <ParedeVao p={[0.6, 0, -5.175]} ry={-Math.PI / 2} w={6.85} h={2.6} vao={[-0.775, 0.125, 0, 2.1]} cor="#B9AE96" map={papel} />
      <ParedeVao p={[-0.6, 0, -5.175]} ry={Math.PI / 2} w={6.85} h={2.6} vao={[1.025, 2.725, 0, 2.2]} cor="#B9AE96" map={papel} />
      <Plano p={[0, 2.6, -5.175]} r={[Math.PI / 2, 0, 0]} w={1.2} h={6.85} cor="#D8CFB8" />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.59, 0.05, -5.175]} s={[0.02, 0.1, 6.85]} cor="#4A2E1C" />)}
      {/* lustre apagado e fotos da família */}
      <Cil p={[0, 2.5, -4.5]} r1={0.12} r2={0.18} h={0.12} cor="#EFE6D2" />
      {[-3.4, -4.2, -6.4].map((z, i) => <Quadrinho key={z} p={[0.59, 1.55 + (i % 2) * 0.12, z]} r={[0, -Math.PI / 2, 0]} w={0.22} h={0.28} chave={"corr" + i} desenho={foto(["#C8B896", "#B9A888", "#D0C3A6"][i], [["#3A6FB0", "#B8322B"], ["#5E4B6B"], ["#2F6B4F", "#3A6FB0", "#F4F1EA"]][i])} />)}
      {/* aparador com o telefone fixo */}
      <group position={[-0.42, 0, -3.6]}>
        <Caixa p={[0, 0.75, 0]} s={[0.3, 0.04, 0.7]} cor="#5A3A24" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cil key={i} p={[a * 0.12, 0.37, b * 0.3]} r1={0.015} h={0.74} cor="#4A2E1C" />)}
        <Caixa p={[0, 0.8, 0.1]} s={[0.16, 0.07, 0.2]} cor="#7E1620" />
        <Caixa p={[0, 0.85, 0.1]} r={[0, 0, 0]} s={[0.05, 0.04, 0.22]} cor="#7E1620" />
      </group>
      {/* banheiro (à direita de quem vem do armário): porta aberta, azulejo no escuro */}
      <Porta p={[0.6, 0, -5.5]} ry={-Math.PI / 2} aberta={-1.3} cor="#E3D9C2" t={t} />
      <Plano p={[1.6, 1.3, -5.5]} r={[0, -Math.PI / 2, 0]} w={1.6} h={2.6} cor="#8A9AA0" />
      <Plano p={[1.1, 0.001, -5.5]} r={[-Math.PI / 2, 0, 0]} w={1.0} h={1.6} cor="#3A4048" />
      {/* boca da sala (à esquerda): árvore de Natal com pisca-pisca no escuro */}
      {boca && <>
      <Plano p={[-3.2, 1.3, -7.2]} r={[0, Math.PI / 2, 0]} w={4} h={2.6} cor="#2A2430" />
      <Plano p={[-1.9, 0, -7.2]} r={[-Math.PI / 2, 0, 0]} w={2.6} h={3} cor="#3A2A20" />
      <group position={[-1.7, 0, -7.35]}>
        <Cil p={[0, 0.15, 0]} r1={0.16} h={0.3} cor="#7A2A1E" />
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.65 + i * 0.45, 0]}><coneGeometry args={[0.62 - i * 0.17, 0.7, 10]} /><M cor="#1E3A2A" /></mesh>)}
        {[...Array(26)].map((_, i) => {
          const h = rnd(i) * 1.5, a = i * 2.4, r = (0.6 - h * 0.33) * 0.95, on = Math.sin(t * 5 + i * 1.7) > -0.2 ? 1 : 0.15;
          return <Brilho key={i} p={[Math.cos(a) * r, 0.45 + h, Math.sin(a) * r]} s={[0.025, 0.025, 0.025]} cor={cores[i % 4]} opac={on * pisca} />;
        })}
        <Brilho p={[0, 2.05, 0]} s={[0.06, 0.06, 0.06]} cor="#FFD866" opac={pisca} />
      </group>
      </>}
    </group>
  );
};
export const LuzCorredor = ({ t = 0, pisca = 1 }: { t?: number; pisca?: number }) => (<>
  <pointLight position={[-1.6, 1.2, -7.2]} intensity={1.3 * pisca * (0.75 + 0.25 * Math.sin(t * 5))} color={Math.sin(t * 2.5) > 0 ? "#FF7A5A" : "#7AA8FF"} decay={1.4} distance={6} />
  <Luz pos={[-1.5, 1.9, -7.6]} alvo={[0.4, 0.4, -4.6]} intensidade={0.7 * pisca} cor="#FFB890" angulo={0.8} />
  <hemisphereLight args={["#24304F", "#0C0A08", 0.32]} />
  <ambientLight intensity={0.06} />
</>);

// ---------- QUARTO DE HÓSPEDES (com o armário de veneziana) ----------
export const Hospedes = ({ t = 0, armario = 0 }: { t?: number; armario?: number }) => {
  const papel = T.papelHospedes(), madeira = T.madeira();
  return (
    <group>
      <Plano p={[1.0, 0, -9.9]} r={[-Math.PI / 2, 0, 0]} w={3.2} h={2.6} cor="#6E4A2C" map={T.taco()} />
      <ParedeVao p={[1.0, 0, -8.6]} ry={Math.PI} w={3.2} h={2.5} vao={[0.55, 1.45, 0, 2.2]} cor="#9FA8B4" map={papel} />
      <ParedeVao p={[1.0, 0, -11.2]} w={3.2} h={2.5} vao={[0.0, 0.9, 0.9, 2.0]} cor="#9FA8B4" map={papel} />
      <Plano p={[-0.6, 1.25, -9.9]} r={[0, Math.PI / 2, 0]} w={2.6} h={2.5} cor="#9FA8B4" map={papel} />
      <ParedeVao p={[2.6, 0, -9.9]} ry={-Math.PI / 2} w={2.6} h={2.5} vao={[-0.72, 0.52, 0, 2.12]} cor="#9FA8B4" map={papel} />
      <Plano p={[1.0, 2.5, -9.9]} r={[Math.PI / 2, 0, 0]} w={3.2} h={2.6} cor="#D8CFB8" />
      <Porta p={[0, 0, -8.6]} ry={0} aberta={-1.5} t={t} />
      {/* armário embutido de veneziana: as duas portas abrem para fora (−x) */}
      <group position={[2.6, 0, -10]}>
        <Caixa p={[0.3, 1.05, -0.62]} s={[0.6, 2.1, 0.04]} cor="#3A2418" />
        <Caixa p={[0.3, 1.05, 0.62]} s={[0.6, 2.1, 0.04]} cor="#3A2418" />
        <Caixa p={[0.62, 1.05, 0]} s={[0.04, 2.1, 1.24]} cor="#2A1A10" />
        <Caixa p={[0.3, 2.12, 0]} s={[0.64, 0.04, 1.28]} cor="#3A2418" />
        <Cil p={[0.45, 1.85, 0]} r={[Math.PI / 2, 0, 0]} r1={0.012} h={1.2} cor="#8A8A8A" />
        {[-0.3, 0.2, 0.42].map((z, i) => <group key={z} position={[0.52, 1.25, z]}><Caixa p={[0, 0.25, 0]} s={[0.06, 0.6, 0.36]} cor={["#3E5A86", "#8E2A33", "#5E4B6B"][i]} /></group>)}
        {[-1, 1].map((l) => <group key={l} position={[-0.02, 0.0, l * 0.6]} rotation={[0, l * armario * 1.75, 0]}>
          <group position={[0, 0, -l * 0.3]} rotation={[0, Math.PI / 2, 0]}><FolhaVeneziana w={0.58} h={2.06} cor="#E3D9C2" n={30} ang={0.7} /></group>
          <Bola p={[-0.04, 1.05, -l * 0.54]} r={0.018} cor="#B08A4A" />
        </group>)}
        <Caixa p={[-0.01, 2.12, 0]} s={[0.06, 0.06, 1.28]} cor="#E3D9C2" />
      </group>
      {/* cama de solteiro desfeita, malas e a janela com luar */}
      <group position={[-0.15, 0, -10.15]}>
        <Caixa p={[0, 0.2, 0]} s={[0.92, 0.4, 1.95]} cor="#4A2E1C" />
        <Caixa p={[0, 0.46, 0]} s={[0.9, 0.12, 1.9]} cor="#E8E2D6" />
        <Caixa p={[0.02, 0.53, 0.2]} r={[0, 0.08, 0.05]} s={[0.94, 0.05, 1.3]} cor="#3A6FB0" />
        <Bola p={[0, 0.58, -0.75]} r={0.25} cor="#F4F1EA" s={[1.4, 0.45, 0.8]} />
        <Caixa p={[0, 0.5, -0.98]} s={[0.92, 1.0, 0.05]} cor="#4A2E1C" />
      </group>
      <Caixa p={[1.0, 0.25, -8.95]} r={[0, 0.3, 0]} s={[0.6, 0.4, 0.25]} cor="#5A2A20" />
      <Caixa p={[1.55, 0.18, -8.9]} r={[0, -0.2, 0]} s={[0.45, 0.32, 0.22]} cor="#2A3A5A" />
      <group position={[1.45, 0, -11.2]}>
        <Caixa p={[0, 0.88, 0.05]} s={[1.0, 0.05, 0.16]} cor="#E3D9C2" />
        {[-0.46, 0.46].map((x) => <Caixa key={x} p={[x, 1.45, 0]} s={[0.06, 1.1, 0.12]} cor="#E3D9C2" />)}
        <Caixa p={[0, 2.02, 0]} s={[0.98, 0.05, 0.12]} cor="#E3D9C2" />
        <Caixa p={[0, 1.45, 0.02]} s={[0.03, 1.1, 0.03]} cor="#E3D9C2" />
        <mesh position={[0, 1.45, -0.3]}><planeGeometry args={[1.2, 1.4]} /><meshBasicMaterial map={T.ceu()} toneMapped={false} /></mesh>
        <Brilho p={[0.25, 1.75, -0.32]} s={[0.07, 0.07, 0.01]} cor="#E8F3FF" />
        {[-1, 1].map((l) => <Quadro key={l} p={[l * 0.42, 1.4, 0.1]} w={0.32} h={1.3} tx={tex("cortina", (c, w) => { c.fillStyle = "#C9B79A"; c.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 18) { c.fillStyle = "rgba(60,40,20,0.25)"; c.fillRect(x, 0, 6, w); } })} />)}
      </group>
      <Quadrinho p={[-0.59, 1.6, -9.4]} r={[0, Math.PI / 2, 0]} w={0.35} h={0.25} chave="paisagem" desenho={(c) => { c.fillStyle = "#8AA8C8"; c.fillRect(0, 0, 256, 183); c.fillStyle = "#6A8A5A"; c.fillRect(0, 110, 256, 73); c.fillStyle = "#F2D27A"; c.beginPath(); c.arc(190, 50, 22, 0, Math.PI * 2); c.fill(); }} />
      <Quadro p={[2.585, 1.05, -10]} r={[0, -Math.PI / 2, 0]} w={1.2} h={2.08} tx={madeira} />
    </group>
  );
};
export const LuzHospedes = ({ armario = 1 }: { armario?: number }) => (<>
  {/* luar pela janela do fundo, frio, desenhando o Noel de lado */}
  <Luz pos={[1.6, 2.2, -12.6]} alvo={[1.2, 0.6, -9.6]} intensidade={2.0} cor="#CFE9FF" angulo={0.75} />
  <pointLight position={[0.2, 1.2, -8.9]} intensity={0.5} color="#7A88B8" decay={1.5} distance={4} />
  <hemisphereLight args={["#3A4A70", "#0C0A08", 0.35 + 0.3 * armario]} />
  <pointLight position={[2.4, 1.9, -9.3]} intensity={0.9 * armario} color="#AFC4E8" decay={1.5} distance={4} />
  <ambientLight intensity={0.05} />
</>);
