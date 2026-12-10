// BASE-FAVELA (série Quem Matou Moisés?, 10/12/2026): quatro ambientes CONECTADOS num mundo só, para o plano-sequência sem cortes.
// Metros. Câmera: yaw 0 = olhando para −z (morro abaixo, o mar). Geometria travada: só rnd() com semente fixa.
// QUARTO (x −3…0,2 · z −1…2, chão y 0) → porta na parede sul (x −0,4) → passagem (z 2…3,6) → ESCADA DE FERRO (x 0,9, sobe de z 3,4 a 2,05)
// → LAJE (casa x −3…4 · z −6…2, piso y 2,8) → ESCADA DE CIMENTO (lado leste, x 4,5, desce de z −0,6 a −4,8 até y 0)
// → BECO (x 4…6, plano até z −14) → ESCADARIA (z −14 → −30,5, desce até y −6) → VIA ÁPIA (rua ao longo de x, z −37…−32, y −6).
// Do outro lado do beco estreito do oeste (x −5…−3), a "laje em frente" (casa x −10…−5): onde o mascarado aparece, vista do quarto e da laje.
// Laje vizinha ao norte, mais baixa (x −3…4 · z −11…−6, piso y 2,2): a do Pipoca. Longe: o morro descendo, São Conrado, o mar e o Dois Irmãos.
// Camadas: hora (dia = 16h, entardecer, noite), xis (X do calendário), vidro (texto no vidro da janela), caixaFurada, jogo (placar e relógio da TV),
// porta (0 = encostada, 1 = aberta para a parede, para a câmera passar), fogos (tempo em s, 0 = sem fogos), pipas (padrão: só de dia e no entardecer), onde (liga as luzes pontuais só no ambiente filmado).
import React, { useMemo } from "react";
import * as THREE from "three";
import { GRAD, rnd, useCanvas } from "./pecas";
import { tex, pontilhado } from "./acabamento";
import { Astro, Encaixe, Hora, M, V3 } from "./pecas-base";
import { Fio, TF } from "./fora-pecas";
import { Bx, Cl, Parede, Plano } from "./casa-pecas";
import { Moto, Orelhao, Semaforo } from "./bairro";

export type Onde = "quarto" | "laje" | "beco" | "via" | "mapa";
export const OLHOS: Record<string, V3> = {
  cama: [-2.0, 1.05, -0.5], porta_quarto: [-0.35, 1.6, 1.55], janela: [-2.55, 1.55, 0.7], passagem: [-0.4, 1.6, 2.8],
  topo_escada_ferro: [0.9, 4.05, 2.35], laje: [0.6, 4.4, -0.6], cadeira: [0.4, 3.9, -3.0], atras_caixa: [-2.2, 3.5, -3.9],
  topo_escada_cimento: [4.5, 4.4, -0.4], pe_escada_cimento: [4.5, 1.6, -5.4], cadeira_nonato: [4.7, 1.6, -8.0],
  escadaria: [5.0, -1.4, -21], via_apia: [5.0, -4.4, -31.0],
};
export const ALVOS: Record<string, V3> = {
  calendario: [0.18, 1.5, -0.45], janela: [-3, 1.45, 0.7], porta_quarto: [-0.4, 1.1, 2], tv: [0.4, 3.5, -5.5], churrasqueira: [2.6, 3.7, -4.6],
  mar: [0, -20, -260], laje_em_frente: [-7.5, 3.6, -1], laje_pipoca: [1, 3.0, -8.6], beco_fundo: [5, -1, -26], telao: [0, -3.4, -38.3],
};
export const ENCAIXES: Record<string, Encaixe> = {
  cama: { p: [-2.0, 0.45, -0.5], ry: 0, nota: "onde o Moisés acorda (sentado)" },
  calendario: { p: [0.18, 1.5, -0.45], ry: -Math.PI / 2, nota: "calendário: os X vermelhos (camada xis)" },
  vidro_janela: { p: [-3, 1.45, 0.7], ry: Math.PI / 2, nota: "vidro: mensagens escritas com o dedo (camada vidro)" },
  cozinha: { p: [1.4, 0, 0.4], ry: 0, nota: "de onde a mãe grita (atrás da parede do quarto)" },
  escada_ferro: { p: [0.9, 0, 3.4], ry: Math.PI, nota: "pé da escada de ferro" },
  churrasqueira: { p: [2.6, 2.8, -4.0], ry: Math.PI, nota: "Tchelo na churrasqueira" },
  chegada_lara: { p: [-1.2, 2.8, 0.9], ry: Math.PI * 0.85, nota: "por onde a Lara chega (topo da escada)" },
  cadeira_moises: { p: [0.4, 2.8, -3.0], ry: Math.PI, nota: "cadeira de frente para a TV" },
  tv: { p: [0.4, 2.8, -5.5], ry: 0, nota: "TV no caixote (camada jogo)" },
  caixa_dagua: { p: [-2.2, 2.8, -4.9], ry: 0, nota: "caixa d'água: esconderijo; furada (camada caixaFurada)" },
  laje_pipoca: { p: [1.4, 2.2, -8.8], ry: 0, nota: "laje vizinha do Pipoca (carretel)" },
  laje_em_frente: { p: [-7.5, 3.0, -1.0], ry: Math.PI / 2, nota: "laje do outro lado: o mascarado" },
  topo_escada_cimento: { p: [4.5, 2.8, -0.4], ry: Math.PI, nota: "começo da escada de cimento" },
  cadeira_nonato: { p: [4.35, 0, -8.6], ry: -Math.PI / 2, nota: "cadeira de praia do Seu Nonato com o radinho" },
  beco_escuro: { p: [5.0, -2.2, -24], ry: 0, nota: "meio da escadaria: o PÁ… PÁ…" },
  moto_27: { p: [12, -6, -31.4], ry: Math.PI / 2, nota: "Dudu e a moto 27 (fila de mototáxi)" },
  telao: { p: [0, -6, -38.6], ry: 0, nota: "bar do telão: a torcida" },
};
export const SOM: Record<Hora, string> = {
  dia: "ventilador barulhento, pagode baixinho, moto 125 subindo, vizinho gritando, linha de pipa",
  entardecer: "pagode, linguiça chiando, narração do jogo na TV, resenha nas lajes, latido, pipa zunindo",
  noite: "torcida ao longe, radinho narrando, fogos ecoando no morro, moto, cachorro, eco nos becos",
  madrugada: "silêncio do morro, cachorro longe, moto, caixa d'água pingando",
};

// ---------- terreno: plano até z −14, desce até a Via Ápia (y −6) e segue descendo até o mar (y −62) ----------
export const chao = (z: number) => z >= -14 ? 0 : z >= -30.5 ? -6 * (-14 - z) / 16.5 : z >= -38.5 ? -6
  : z >= -140 ? -6 - (-38.5 - z) * 0.4 : z >= -200 ? -46.6 - (-140 - z) * 0.26 : -62;
const VIA = { y: -6, sul: -30.5, calcS: -32, norte: -37, calcN: -38.5 };
const SEED = 4271;

// ---------- texturas ----------
const tijolo = (reboco: number, chave: string, mancha = false) => tex("fav-tijolo-" + chave, (c, w) => {
  c.fillStyle = "#7E3A24"; c.fillRect(0, 0, w, w);
  for (let y = 0; y < w; y += 12) for (let x = 0; x < w; x += 26) { const o = (y / 12) % 2 ? 13 : 0, k = rnd(x * 3 + y + SEED); c.fillStyle = `rgb(${150 + k * 45},${62 + k * 22},${40 + k * 10})`; c.fillRect(x + o + 1, y + 1, 24, 10); c.fillRect(x + o - w + 1, y + 1, 24, 10); }
  // reboco meio feito: manchas grandes de massa cinza-clara por cima
  for (let i = 0; i < 26 * reboco; i++) { const x = rnd(i + 3 + SEED) * w, y = rnd(i + 9 + SEED) * w * 0.8, r = 22 + rnd(i + 5) * 40; c.fillStyle = "#BDB3A2"; c.beginPath(); c.ellipse(x, y, r * 1.4, r, rnd(i) * 3, 0, Math.PI * 2); c.fill(); }
  pontilhado(c, w, 1400, "rgba(0,0,0,0.13)", 2);
  if (mancha) { const g = c.createRadialGradient(w * 0.7, 0, 0, w * 0.7, 0, w * 0.45); g.addColorStop(0, "rgba(60,50,30,0.45)"); g.addColorStop(1, "rgba(60,50,30,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); } // infiltração
}, [2, 2]);
const pintada = (cor: string) => tex("fav-pint-" + cor, (c, w) => {
  c.fillStyle = cor; c.fillRect(0, 0, w, w); pontilhado(c, w, 1600, "rgba(0,0,0,0.1)", 2); pontilhado(c, w, 500, "rgba(255,255,255,0.08)", 2);
  for (let i = 0; i < 8; i++) { const x = rnd(i + 31) * w, g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, "rgba(30,25,20,0.25)"); g.addColorStop(1, "rgba(30,25,20,0)"); c.fillStyle = g; c.fillRect(x, 0, 4 + rnd(i) * 6, w * (0.3 + rnd(i + 2) * 0.5)); } // escorrido
  c.fillStyle = "rgba(40,30,20,0.25)"; c.fillRect(0, w * 0.9, w, w * 0.1); // sujeira de baixo
}, [1, 1]);
const vermelhao = () => tex("fav-vermelhao", (c, w) => { c.fillStyle = "#9A3A2C"; c.fillRect(0, 0, w, w); pontilhado(c, w, 2000, "rgba(0,0,0,0.12)", 2); for (let i = 0; i < 6; i++) { c.strokeStyle = "rgba(255,230,210,0.12)"; c.lineWidth = 2; c.beginPath(); c.moveTo(rnd(i) * w, 0); c.lineTo(rnd(i + 4) * w, w); c.stroke(); } }, [3, 3]);
const lajeTx = () => tex("fav-laje", (c, w) => { c.fillStyle = "#8C877C"; c.fillRect(0, 0, w, w); pontilhado(c, w, 3500, "rgba(0,0,0,0.12)", 2); for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(40,40,30,${0.04 + rnd(i) * 0.06})`; c.beginPath(); c.ellipse(rnd(i + 2) * w, rnd(i + 6) * w, 8 + rnd(i) * 18, 5 + rnd(i + 1) * 9, rnd(i + 3) * 3, 0, 7); c.fill(); } for (let i = 0; i < 5; i++) { c.strokeStyle = "rgba(30,30,25,0.3)"; c.beginPath(); c.moveTo(rnd(i + 40) * w, rnd(i + 41) * w); c.lineTo(rnd(i + 42) * w, rnd(i + 43) * w); c.stroke(); } }, [3, 3]);
const listrasFla = (horiz = true) => tex("fav-fla-" + horiz, (c, w) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#111111" : "#C8102E"; if (horiz) c.fillRect(0, (i * w) / 8, w, w / 8); else c.fillRect((i * w) / 8, 0, w / 8, w); } }, [1, 1]);
// fachada: 4 andares × 4 janelas por ladrilho (8 m × 11,2 m); `acesa` = só as janelas com luz (emissiveMap da noite)
const JAN = (i: number, j: number) => rnd(i * 17 + j * 5 + SEED);
const fachada = (cor: string, acesa = false) => tex("fav-fach-" + cor + acesa, (c, w) => {
  if (acesa) { c.fillStyle = "#000"; c.fillRect(0, 0, w, w); } else { c.fillStyle = cor; c.fillRect(0, 0, w, w); pontilhado(c, w, 1400, "rgba(0,0,0,0.12)", 2); }
  const q = w / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const r = JAN(i, j); if (r < 0.25) continue;
    const x = i * q + q * 0.22, y = j * q + q * 0.25, ww = q * 0.5, hh = q * 0.42;
    if (acesa) { if (r > 0.55) { c.fillStyle = r > 0.8 ? "#FFE3A0" : "#FFC870"; c.fillRect(x, y, ww, hh); } continue; }
    c.fillStyle = r > 0.55 ? "#3A2E26" : "#22262E"; c.fillRect(x, y, ww, hh);
    c.strokeStyle = "rgba(20,20,20,0.8)"; c.lineWidth = 1.5; for (let g = 1; g < 4; g++) { c.beginPath(); c.moveTo(x + (g * ww) / 4, y); c.lineTo(x + (g * ww) / 4, y + hh); c.stroke(); } // grade
    c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(x - 2, y + hh, ww + 4, 3);
  }
}, [1, 1]);

/** Caixa com UV em metros (a textura não estica): faces de lado repetem a cada `rep` metros. */
const geoCache = new Map<string, THREE.BoxGeometry>();
const caixaGeo = (w: number, h: number, d: number, ru = 8, rv = 11.2) => {
  const k = `${w.toFixed(2)}|${h.toFixed(2)}|${d.toFixed(2)}|${ru}|${rv}`;
  let g = geoCache.get(k);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / ru, uv.getY(i) * dims[f][1] / rv); }
    geoCache.set(k, g);
  }
  return g;
};
const CORES = ["#B5452C", "#B5452C", "#2E7D5B", "#C2185B", "#F2C230", "#D9CBB0", "#6FA3C8", "#E8833A", "#B5452C", "#9A8F80", "#E9E2D0", "#8E5BA8"];
/** Casa da favela: bloco com fachada de janelas, laje em cima (cinza), caixa d'água azul, às vezes vergalhão e antena. */
const Casa = ({ p, w, h, d, cor, noite, i, detalhe = true }: { p: V3; w: number; h: number; d: number; cor: string; noite: boolean; i: number; detalhe?: boolean }) => {
  const mats = useMemo(() => {
    const f = new THREE.MeshToonMaterial({ gradientMap: GRAD, map: fachada(cor), emissiveMap: noite ? fachada(cor, true) : null, emissive: new THREE.Color(noite ? "#FFB050" : "#000"), emissiveIntensity: noite ? 0.85 : 0 });
    const topo = new THREE.MeshToonMaterial({ gradientMap: GRAD, map: lajeTx() });
    return [f, f, topo, topo, f, f];
  }, [cor, noite]);
  return <group position={p}>
    <mesh position={[0, h / 2 - 1.5, 0]} geometry={caixaGeo(w, h + 3, d)} material={mats} />
    {detalhe && rnd(i + 1) > 0.45 && <group position={[(rnd(i + 2) - 0.5) * (w - 1.4), h - 1.5, (rnd(i + 3) - 0.5) * (d - 1.4)]}>
      <Cl p={[0, 0.5, 0]} r1={0.55} r2={0.5} h={1.0} cor="#2F6FB5" seg={12} /><Cl p={[0, 1.04, 0]} r1={0.58} h={0.08} cor="#2A62A0" seg={12} />
    </group>}
    {detalhe && rnd(i + 4) > 0.65 && [0, 1, 2].map((v) => <Cl key={v} p={[w / 2 - 0.15 - v * 0.25, h - 1.5 + 0.5, d / 2 - 0.15]} r1={0.012} h={1} cor="#5A3A2A" seg={4} />)}
    {detalhe && rnd(i + 5) > 0.8 && <Cl p={[-w / 2 + 0.3, h - 1.5 + 1.2, 0]} r1={0.02} h={2.4} cor="#8A8A90" seg={4} />}
  </group>;
};

/** Figurante simples (de longe): pernas, tronco listrado ou liso, braços, cabeça e cabelo. Sem contorno (é cenário). */
export const Figurante = ({ p, ry = 0, cor, pele, sentado, escala = 1, braco = 0, cabelo = "#1B1B1B" }: { p: V3; ry?: number; cor?: string; pele: string; sentado?: boolean; escala?: number; braco?: number; cabelo?: string }) => {
  const fla = !cor; const yq = sentado ? 0.45 : 0.82;
  return <group position={p} rotation={[0, ry, 0]} scale={escala}>
    {[-0.09, 0.09].map((x) => sentado
      ? <group key={x}><Cl p={[x, yq, 0.2]} r={[Math.PI / 2, 0, 0]} r1={0.065} h={0.42} cor="#1A1A1A" /><Cl p={[x, yq / 2, 0.4]} r1={0.055} h={yq} cor={pele} /></group>
      : <Cl key={x} p={[x, yq / 2, 0]} r1={0.065} r2={0.055} h={yq} cor={x < 0 ? "#1A1A1A" : "#22252C"} />)}
    <mesh position={[0, yq + 0.3, 0]}><cylinderGeometry args={[0.17, 0.15, 0.6, 12]} /><meshToonMaterial gradientMap={GRAD} color={fla ? "#fff" : cor} map={fla ? listrasFla() : undefined} /></mesh>
    {[-1, 1].map((l) => <group key={l} position={[l * 0.21, yq + 0.55, 0]} rotation={[l === 1 ? braco * 0.15 : 0, 0, l * 0.12 + (l === 1 && braco ? 2.7 : 0)]}>
      <Cl p={[0, -0.25, 0]} r1={0.05} h={0.5} cor={pele} /><mesh position={[0, -0.52, 0]}><sphereGeometry args={[0.055, 8, 6]} /><M cor={pele} /></mesh>
    </group>)}
    <mesh position={[0, yq + 0.82, 0]}><sphereGeometry args={[0.15, 14, 10]} /><M cor={pele} /></mesh>
    <mesh position={[0, yq + 0.86, -0.01]} scale={[1.04, 0.9, 1.04]}><sphereGeometry args={[0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45]} /><M cor={cabelo} /></mesh>
  </group>;
};
const PELES = ["#8D5524", "#5C3A21", "#A0663D", "#C68642", "#6B4423", "#7B4B2A", "#D9A47E", "#3E2615"];
const CAMISAS = [undefined, undefined, undefined, "#111111", undefined, "#C8102E", undefined, "#F2EDE2"];

// ---------- céu da série (paleta da bíblia) ----------
const CEU: Record<Hora, [string, string, string, string]> = {
  dia: ["#3F7FC8", "#8CC0EA", "#F3E3B0", "#FFF6D8"],
  entardecer: ["#2B1B5A", "#8E3B8F", "#F28C38", "#FFD9A0"],
  noite: ["#070A1C", "#121A3A", "#2A2E5A", "#E8EEF5"],
  madrugada: ["#141A2C", "#2A3248", "#4A5266", "#C8D0DA"],
};
const CeuFavela = ({ hora }: { hora: Hora }) => {
  const [a, b, c2, astro] = CEU[hora];
  const tx = useCanvas(1024, 512, (c) => {
    const W = 1024, H = 512, g = c.createLinearGradient(0, 0, 0, H * 0.5);
    g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.5); c.fillStyle = c2; c.fillRect(0, H * 0.5, W, H * 0.5);
    if (hora === "noite" || hora === "madrugada") for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(220,230,255,${0.3 + rnd(i + 900) * 0.6})`; c.fillRect(rnd(i) * W, rnd(i + 500) * H * 0.38, 1.4, 1.4); }
    const AX = hora === "noite" ? 0.4 * W : 0.27 * W, AY = hora === "entardecer" ? H * 0.47 : hora === "dia" ? H * 0.22 : H * 0.18;
    const halo = c.createRadialGradient(AX, AY, 0, AX, AY, hora === "entardecer" ? 260 : 150); halo.addColorStop(0, hora === "noite" ? "rgba(190,205,240,0.35)" : "rgba(255,220,150,0.6)"); halo.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = halo; c.fillRect(0, 0, W, H);
    c.fillStyle = astro; c.beginPath(); c.arc(AX, AY, hora === "entardecer" ? 22 : 13, 0, Math.PI * 2); c.fill();
    for (let n = 0; n < 60; n++) { // nuvens com borda iluminada
      const cx = rnd(n + 30) * W, cy = H * (0.12 + rnd(n + 31) * 0.3), r = 20 + rnd(n + 32) * 46;
      const perto = Math.max(0, 1 - Math.hypot(cx - AX, cy - AY) / 360);
      const h1 = c.createRadialGradient(cx, cy - r * 0.25, 0, cx, cy - r * 0.25, r * 1.3); h1.addColorStop(0, hora === "noite" ? `rgba(150,170,220,${0.18 + 0.4 * perto})` : `rgba(255,200,140,${0.25 + 0.5 * perto})`); h1.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = h1; c.beginPath(); c.ellipse(cx, cy - r * 0.25, r * 2.6, r * 0.6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = hora === "entardecer" ? "rgba(90,40,100,0.55)" : hora === "noite" ? "rgba(20,26,56,0.7)" : "rgba(250,250,255,0.6)"; c.beginPath(); c.ellipse(cx, cy, r * 2.2, r * 0.42, 0, 0, Math.PI * 2); c.fill();
    }
  }, "ceu-favela-" + hora);
  // o sol fica para −z (u ≈ 0,25 da esfera): gira a esfera para isso
  return <mesh rotation={[0, Math.PI * 0.03, 0]} userData={{ sem: true }}><sphereGeometry args={[340, 48, 24]} /><meshBasicMaterial map={tx} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} /></mesh>;
};

const LUZ: Record<Hora, { dir: V3; cor: string; i: number; ceu: string; chao: string; hemi: number; amb: number; nevoa: string; dens: number }> = {
  dia: { dir: [-0.9, 0.75, -0.25], cor: "#FFE6B8", i: 2.3, ceu: "#CFE6FF", chao: "#6A5A40", hemi: 0.95, amb: 0.16, nevoa: "#E8D8C0", dens: 0.0028 },
  entardecer: { dir: [-0.35, 0.28, -1], cor: "#FF9A50", i: 2.1, ceu: "#C88AC8", chao: "#3A2030", hemi: 0.7, amb: 0.15, nevoa: "#B06A80", dens: 0.0034 },
  noite: { dir: [0.35, 1, -0.6], cor: "#9FB4F0", i: 0.6, ceu: "#3A4A86", chao: "#0B0D14", hemi: 0.42, amb: 0.12, nevoa: "#141C3C", dens: 0.0042 },
  madrugada: { dir: [0.3, 1, -0.4], cor: "#B8C4D8", i: 0.6, ceu: "#4A5568", chao: "#14161C", hemi: 0.5, amb: 0.14, nevoa: "#4E5868", dens: 0.006 },
};
/** Luz da favela: sol/lua com sombra em volta de `foco`, céu, névoa. Dentro do quarto, o sol entra pela janela (oeste). */
export const LuzFavela = ({ hora, foco = [0, 2.8, -2], raio = 16, onde = "laje" }: { hora: Hora; foco?: V3; raio?: number; onde?: Onde }) => {
  const l = LUZ[hora], dentro = onde === "quarto";
  const dir: V3 = dentro && hora === "dia" ? [-1, 0.42, 0.18] : l.dir;
  return <>
    <Astro dir={dir} cor={l.cor} intensidade={l.i * (dentro ? 1.25 : 1)} foco={foco} raio={raio} />
    <hemisphereLight args={[l.ceu, l.chao, l.hemi * (dentro ? 0.75 : 1)]} />
    <ambientLight intensity={l.amb} />
    <directionalLight position={[-dir[0] * 40, 18, -dir[2] * 40]} intensity={l.i * 0.22} color={hora === "noite" ? "#6A7AC0" : "#FFD8B0"} />
    <CeuFavela hora={hora} />
    <fogExp2 attach="fog" args={[l.nevoa, onde === "mapa" ? l.dens * 0.25 : l.dens]} />
  </>;
};

// ---------- peças pequenas ----------
const Cadeira = ({ p, ry = 0, cor = "#F2F0EA" }: { p: V3; ry?: number; cor?: string }) => <group position={p} rotation={[0, ry, 0]}>
  <Bx p={[0, 0.42, 0]} s={[0.44, 0.04, 0.42]} cor={cor} /><Bx p={[0, 0.72, -0.2]} r={[-0.12, 0, 0]} s={[0.44, 0.5, 0.03]} cor={cor} />
  {[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].map(([x, z], i) => <Cl key={i} p={[x, 0.21, z]} r1={0.02} h={0.42} cor={cor} seg={6} />)}
  {[-1, 1].map((l) => <Bx key={l} p={[l * 0.22, 0.58, 0]} s={[0.03, 0.03, 0.38]} cor={cor} />)}
</group>;
const Lata = ({ p, cor = "#C9C4B8", planta = "espada" }: { p: V3; cor?: string; planta?: "espada" | "comigo" }) => <group position={p}>
  <Cl p={[0, 0.17, 0]} r1={0.15} h={0.34} cor={cor} />
  {planta === "espada" ? [...Array(7)].map((_, i) => <Bx key={i} p={[(rnd(i + 40) - 0.5) * 0.14, 0.34 + 0.3, (rnd(i + 41) - 0.5) * 0.14]} r={[(rnd(i) - 0.5) * 0.3, rnd(i + 2) * 3, (rnd(i + 1) - 0.5) * 0.3]} s={[0.05, 0.62 + rnd(i + 3) * 0.25, 0.012]} cor={i % 2 ? "#3E6B2E" : "#6F8F3A"} />)
    : [...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.12, 0.5, Math.sin(a) * 0.12]} rotation={[Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7]} scale={[0.09, 0.2, 0.02]}><sphereGeometry args={[1, 10, 8]} /><M cor={i % 2 ? "#4E7A34" : "#8AAE4A"} /></mesh>; })}
</group>;
const Luminaria = ({ p, ry, acesa }: { p: V3; ry: number; acesa: boolean }) => <group position={p} rotation={[0, ry, 0]}>
  <Bx p={[0, 0, 0.08]} s={[0.12, 0.08, 0.16]} cor="#3A3A3A" />
  <mesh position={[0, -0.07, 0.14]} userData={{ semSombra: true }}><sphereGeometry args={[0.07, 10, 8]} /><meshToonMaterial color="#FFE6A0" emissive="#FFC94A" emissiveIntensity={acesa ? 2 : 0} /></mesh>
  {acesa && <Halo p={[0, -0.07, 0.16]} s={1.1} cor="rgba(255,201,74,0.55)" />}
</group>;
const Halo = ({ p, s, cor }: { p: V3; s: number; cor: string }) => {
  const tx = useCanvas(64, 64, (c) => { const h = c.createRadialGradient(32, 32, 0, 32, 32, 32); h.addColorStop(0, "rgba(255,255,255,1)"); h.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = h; c.fillRect(0, 0, 64, 64); }, "fav-halo");
  return <sprite position={p} scale={[s, s, 1]} userData={{ semSombra: true }}><spriteMaterial map={tx} color={cor.startsWith("rgba") ? new THREE.Color(cor.replace(/rgba\((\d+),(\d+),(\d+),[\d.]+\)/, "rgb($1,$2,$3)")) : cor} transparent opacity={Number(cor.match(/,([\d.]+)\)$/)?.[1] ?? 0.6)} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
};
/** Placa ou letreiro com texto (neon = brilha à noite). */
const Placa = ({ p, ry = 0, w, h, texto, fundo, cor, neon, fonte = 64 }: { p: V3; ry?: number; w: number; h: number; texto: string; fundo: string; cor: string; neon?: boolean; fonte?: number }) => {
  const tx = useCanvas(512, Math.round((512 * h) / w), (c) => {
    const H = Math.round((512 * h) / w); c.fillStyle = fundo; c.fillRect(0, 0, 512, H);
    if (neon) { c.shadowColor = cor; c.shadowBlur = 18; }
    c.fillStyle = cor; c.font = `bold ${fonte}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    const linhas = texto.split("\n"); linhas.forEach((t, i) => c.fillText(t, 256, H / 2 + (i - (linhas.length - 1) / 2) * fonte * 1.05));
  }, `fav-placa-${texto}-${fundo}-${cor}-${w}-${h}-${neon}-${fonte}`);
  return <mesh position={p} rotation={[0, ry, 0]} userData={{ semSombra: !!neon }}><planeGeometry args={[w, h]} />
    {neon ? <meshBasicMaterial map={tx} toneMapped={false} /> : <meshToonMaterial gradientMap={GRAD} map={tx} />}</mesh>;
};
/** Desenho na parede (pichação, grafite, mensagens): plano transparente rente à parede. */
const Desenho = ({ p, ry, w, h, chave, desenhar }: { p: V3; ry: number; w: number; h: number; chave: string; desenhar: (c: CanvasRenderingContext2D, W: number, H: number) => void }) => {
  const tx = useCanvas(512, Math.round((512 * h) / w), (c) => { c.clearRect(0, 0, 512, 512); desenhar(c, 512, Math.round((512 * h) / w)); }, "fav-des-" + chave);
  return <mesh position={p} rotation={[0, ry, 0]} userData={{ semSombra: true }}><planeGeometry args={[w, h]} /><meshToonMaterial gradientMap={GRAD} map={tx} transparent depthWrite={false} /></mesh>;
};
const PortaAco = ({ p, ry, w = 2.2, h = 2.4, cor = "#8A8E94", aberta = 0 }: { p: V3; ry: number; w?: number; h?: number; cor?: string; aberta?: number }) => {
  const tx = tex("fav-aco-" + cor, (c, s) => { c.fillStyle = cor; c.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 8) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y, s, 2); c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, y + 3, s, 1); } pontilhado(c, s, 600, "rgba(90,50,30,0.25)", 3); }, [1, 3]);
  const hh = h * (1 - aberta);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, h - hh / 2, 0.02]}><planeGeometry args={[w, hh]} /><M cor="#fff" map={tx} /></mesh>
    <Bx p={[0, h + 0.12, 0.08]} s={[w + 0.1, 0.26, 0.18]} cor="#6A6E74" />
  </group>;
};
const Grade = ({ p, ry, w, h }: { p: V3; ry: number; w: number; h: number }) => <group position={p} rotation={[0, ry, 0]}>
  <mesh position={[0, 0, -0.02]}><planeGeometry args={[w, h]} /><M cor="#20242C" /></mesh>
  {[...Array(Math.round(w / 0.12))].map((_, i) => <Bx key={i} p={[-w / 2 + 0.06 + i * 0.12, 0, 0.02]} s={[0.018, h, 0.018]} cor="#2A2A2A" />)}
  <Bx p={[0, 0, 0.02]} s={[w, 0.02, 0.02]} cor="#2A2A2A" />
</group>;
/** Varal: fio com roupas (planos coloridos) e, se quiser, a bandeira rubro-negra. */
const Varal = ({ a, b, roupas, bandeira }: { a: V3; b: V3; roupas: string[]; bandeira?: number }) => <>
  <Fio a={a} b={b} cai={0.12} cor="#D8D8D8" r={0.006} />
  {roupas.map((cor, i) => { const t = (i + 0.5) / roupas.length, y = a[1] + (b[1] - a[1]) * t - 0.12 * 4 * t * (1 - t);
    const isB = bandeira === i, w = isB ? 1.1 : 0.42 + rnd(i + 70) * 0.2, h = isB ? 0.75 : 0.45 + rnd(i + 71) * 0.3;
    return <mesh key={i} position={[a[0] + (b[0] - a[0]) * t, y - h / 2, a[2] + (b[2] - a[2]) * t]} rotation={[0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), (rnd(i + 72) - 0.5) * 0.05]}>
      <planeGeometry args={[w, h]} /><meshToonMaterial gradientMap={GRAD} color={isB ? "#fff" : cor} map={isB ? listrasFla() : undefined} side={THREE.DoubleSide} /></mesh>; })}
</>;
const Bandeirinhas = ({ a, b, n = 14 }: { a: V3; b: V3; n?: number }) => <>
  <Fio a={a} b={b} cai={0.25} cor="#2A2A2A" r={0.005} />
  {[...Array(n)].map((_, i) => { const t = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * t - 0.25 * 4 * t * (1 - t);
    return <mesh key={i} position={[a[0] + (b[0] - a[0]) * t, y - 0.12, a[2] + (b[2] - a[2]) * t]} rotation={[0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0]} userData={{ semSombra: true }}>
      <coneGeometry args={[0.1, 0.24, 3]} /><meshToonMaterial gradientMap={GRAD} color={i % 2 ? "#111111" : "#C8102E"} side={THREE.DoubleSide} /></mesh>; })}
</>;
/** Fogos: estouros de partículas no céu (t em s; cada estouro abre e apaga em ~1,6 s, recomeçando). */
const Fogos = ({ t }: { t: number }) => {
  const tx = useCanvas(64, 64, (c) => { const h = c.createRadialGradient(32, 32, 0, 32, 32, 32); h.addColorStop(0, "rgba(255,255,255,1)"); h.addColorStop(0.3, "rgba(255,255,255,0.6)"); h.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = h; c.fillRect(0, 0, 64, 64); }, "fav-faisca");
  const cores = ["#FF4040", "#FFD24A", "#FFFFFF", "#FF7A2A", "#FF5AA0"];
  return <>{[...Array(24)].map((_, k) => {
    const fase = ((t + rnd(k + 300) * 1.6) % 1.6) / 1.6, raio = 2 + 7 * Math.sqrt(fase), op = Math.max(0, 1 - fase) ** 1.3;
    const c: V3 = [(rnd(k + 301) - 0.5) * 120, 18 + rnd(k + 302) * 30 + chao(-20 - rnd(k + 303) * 70), -20 - rnd(k + 303) * 70];
    return <group key={k}>{[...Array(18)].map((_, j) => { const a = (j / 18) * Math.PI * 2, b = (rnd(j + k * 7) - 0.5) * 1.4;
      return <sprite key={j} position={[c[0] + Math.cos(a) * Math.cos(b) * raio, c[1] + Math.sin(b) * raio - fase * fase * 3, c[2] + Math.sin(a) * Math.cos(b) * raio]} scale={[1.5, 1.5, 1]} userData={{ semSombra: true }}>
        <spriteMaterial map={tx} color={cores[k % cores.length]} transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>; })}</group>;
  })}</>;
};
/** Pipas cruzando o céu (losango, rabiola e linha descendo para o morro). */
const Pipas = ({ t }: { t: number }) => <>{[...Array(26)].map((_, i) => {
  const x = (rnd(i + 500) - 0.5) * 90 + Math.sin(t * 0.6 + i) * 0.8, z = -12 - rnd(i + 501) * 60, y = 14 + rnd(i + 502) * 22 + Math.cos(t * 0.8 + i) * 0.5;
  const cor = ["#C8102E", "#F2C230", "#2E7D5B", "#1E5AA8", "#E8833A", "#C2185B", "#111111"][i % 7], s = 0.7 + rnd(i + 503) * 0.5;
  return <group key={i}>
    <mesh position={[x, y, z]} rotation={[0.2, rnd(i) * 0.6 - 0.3, Math.PI / 4 + Math.sin(t + i) * 0.15]} scale={s} userData={{ semSombra: true }}><planeGeometry args={[0.75, 0.75]} />
      <meshToonMaterial gradientMap={GRAD} color={i % 5 === 0 ? "#fff" : cor} map={i % 5 === 0 ? listrasFla(false) : undefined} side={THREE.DoubleSide} /></mesh>
    <Fio a={[x, y - 0.5 * s, z]} b={[x + 0.3, y - 2.2 * s, z + 0.2]} cai={-0.2} cor={cor} r={0.012} />
    <Fio a={[x, y, z]} b={[x * 0.4, chao(z * 0.5) + 3, z * 0.5]} cai={2} cor="#E8E8E8" r={0.004} />
  </group>;
})}</>;
/** Tela da TV: campo, placar e relógio (camada jogo). */
const TelaJogo = ({ p, ry = 0, w, h, placar, tempo, brilho = true }: { p: V3; ry?: number; w: number; h: number; placar: string; tempo: string; brilho?: boolean }) => {
  const tx = useCanvas(512, 320, (c) => {
    c.fillStyle = "#2E7A3A"; c.fillRect(0, 0, 512, 320);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#2A7034" : "#348540"; c.fillRect(i * 64, 60, 64, 260); }
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 3; c.strokeRect(20, 80, 472, 220); c.beginPath(); c.moveTo(256, 80); c.lineTo(256, 300); c.stroke(); c.beginPath(); c.arc(256, 190, 40, 0, 7); c.stroke();
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#C8102E" : "#F2F2F2"; c.beginPath(); c.arc(60 + rnd(i + 600) * 392, 110 + rnd(i + 601) * 170, 6, 0, 7); c.fill(); }
    c.fillStyle = "#0E1420"; c.fillRect(0, 0, 512, 56); c.fillStyle = "#C8102E"; c.fillRect(14, 10, 80, 36);
    c.fillStyle = "#fff"; c.font = "bold 28px sans-serif"; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText("FLA", 54, 29);
    c.fillText(placar, 180, 29); c.fillStyle = "#E8E2D0"; c.fillRect(236, 10, 80, 36); c.fillStyle = "#1A1A1A"; c.fillText("VIS", 276, 29);
    c.fillStyle = "#FFD24A"; c.fillText(tempo, 420, 29);
  }, `fav-tv-${placar}-${tempo}`);
  return <mesh position={p} rotation={[0, ry, 0]} userData={{ semSombra: true }}><planeGeometry args={[w, h]} />{brilho ? <meshBasicMaterial map={tx} toneMapped={false} /> : <meshToonMaterial map={tx} />}</mesh>;
};

// ---------- QUARTO ----------
const Quarto = ({ xis, vidro, hora, porta = 0 }: { xis: number; vidro?: string; hora: Hora; porta?: number }) => {
  const parede = tijolo(1, "quarto", true);
  const cal = useCanvas(256, 360, (c) => {
    c.fillStyle = "#F7F1E2"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#C8102E"; c.fillRect(0, 0, 256, 120);
    c.fillStyle = "#fff"; c.font = "bold 26px sans-serif"; c.textAlign = "center"; c.fillText("PADARIA", 128, 40); c.fillText("ESTRELA DO MORRO", 128, 74); c.font = "16px sans-serif"; c.fillText("pão quentinho toda hora", 128, 104);
    c.fillStyle = "#222"; c.font = "bold 22px sans-serif"; c.fillText("DEZEMBRO", 128, 150);
    c.font = "15px sans-serif"; ["D", "S", "T", "Q", "Q", "S", "S"].forEach((d, i) => { c.fillStyle = i === 0 ? "#C8102E" : "#333"; c.fillText(d, 26 + i * 34, 178); });
    for (let d = 1; d <= 31; d++) { const k = d + 1, col = k % 7, lin = Math.floor(k / 7); c.fillStyle = col === 0 ? "#C8102E" : "#333"; c.fillText(String(d), 26 + col * 34, 205 + lin * 30); }
    // o domingo do loop é o dia 13 (coluna 0, linha 2): os X vermelhos vão em cima dele, um por morte, lado a lado para os dois lerem no celular
    for (let n = 0; n < xis; n++) { c.strokeStyle = "#D0141E"; c.lineWidth = 5; const cx = 20 + n * 13, cy = 199 + 2 * 30 - n * 3, r = 9; c.beginPath(); c.moveTo(cx - r, cy - r); c.lineTo(cx + r, cy + r); c.moveTo(cx + r, cy - r); c.lineTo(cx - r, cy + r); c.stroke(); }
  }, `fav-cal-${xis}`);
  const poster = useCanvas(256, 360, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, "#C8102E"); g.addColorStop(1, "#5A0A14"); c.fillStyle = g; c.fillRect(0, 0, 256, 360);
    for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, 60 * i + 30, 256, 22); }
    c.fillStyle = "#111"; c.beginPath(); c.ellipse(128, 190, 46, 64, 0, 0, 7); c.fill(); // urubu
    c.beginPath(); c.moveTo(82, 170); c.lineTo(8, 120); c.lineTo(40, 200); c.fill(); c.beginPath(); c.moveTo(174, 170); c.lineTo(248, 120); c.lineTo(216, 200); c.fill();
    c.fillStyle = "#5A4A4A"; c.beginPath(); c.arc(128, 118, 22, 0, 7); c.fill(); c.fillStyle = "#F2C230"; c.beginPath(); c.moveTo(128, 120); c.lineTo(146, 132); c.lineTo(128, 138); c.fill();
    c.fillStyle = "#fff"; c.font = "bold 34px sans-serif"; c.textAlign = "center"; c.fillText("RAÇA, AMOR", 128, 300); c.fillText("E PAIXÃO", 128, 336);
  }, "fav-poster");
  const vidroTx = useCanvas(256, 256, (c) => {
    c.fillStyle = "rgba(220,228,232,0.16)"; c.fillRect(0, 0, 256, 256); pontilhado(c, 256, 500, "rgba(255,255,255,0.14)", 3);
    if (vidro) { c.globalCompositeOperation = "destination-out"; c.font = "bold 44px sans-serif"; c.textAlign = "center"; c.lineWidth = 10; c.strokeStyle = "rgba(0,0,0,1)";
      vidro.split("\n").forEach((t, i) => c.strokeText(t, 128, 144 + i * 62)); c.globalCompositeOperation = "source-over";
      c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 3; vidro.split("\n").forEach((t, i) => c.strokeText(t, 128, 144 + i * 62));
      for (let i = 0; i < 8; i++) { c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(60 + rnd(i) * 140, 150 + rnd(i + 3) * 6, 3, 8 + rnd(i + 5) * 10); } } // escorrido (dentro da faixa do meio: o texto todo cabe na folha do meio)
  }, `fav-vidro-${vidro ?? ""}`);
  // cada folha do basculante mostra a sua terça parte do vidro (o texto fica inteiro na janela, não repetido)
  const vidroFaixas = useMemo(() => [0, 1, 2].map((i) => { const x = vidroTx.clone(); x.repeat.set(1, 1 / 3); x.offset.set(0, i / 3); x.needsUpdate = true; return x; }), [vidroTx]);
  return <group>
    <Plano p={[-1.4, 0.001, 0.5]} r={[-Math.PI / 2, 0, 0]} w={3.2} h={3} cor="#fff" map={vermelhao()} />
    <Parede de={[-3, -1]} ate={[-3, 2]} H={2.6} map={parede} cor="#fff" vaos={[{ u: 1.7, w: 1.0, y0: 0.95, h: 1.0 }]} />{/* oeste, janela */}
    <Parede de={[-3, -1]} ate={[0.2, -1]} H={2.6} map={parede} cor="#fff" />{/* norte */}
    <Parede de={[0.2, -1]} ate={[0.2, 2]} H={2.6} map={parede} cor="#fff" />{/* leste: a cozinha do outro lado */}
    <Parede de={[-3, 2]} ate={[0.2, 2]} H={2.6} map={parede} cor="#fff" vaos={[{ u: 2.6, w: 0.82, y0: 0, h: 2.1 }]} />{/* sul, porta */}
    <Plano p={[-1.4, 2.599, 0.5]} r={[Math.PI / 2, 0, 0]} w={3.2} h={3} cor="#A8A296" map={lajeTx()} />{/* teto = laje crua */}
    {/* 1 cama de solteiro com lençol rubro-negro */}
    <group position={[-2.0, 0, -0.52]}>
      <Bx p={[0, 0.2, 0]} s={[1.92, 0.12, 0.92]} cor="#6A4A2E" />{[[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]].map(([x, z], i) => <Cl key={i} p={[x, 0.1, z]} r1={0.03} h={0.2} cor="#4A3420" />)}
      <mesh position={[0, 0.33, 0]}><boxGeometry args={[1.9, 0.16, 0.9]} /><meshToonMaterial gradientMap={GRAD} map={listrasFla(false)} /></mesh>
      <Bx p={[-0.78, 0.45, 0]} s={[0.36, 0.1, 0.62]} cor="#F2EDE2" />
      <mesh position={[0.35, 0.42, 0.05]} rotation={[0, 0.2, 0.05]}><boxGeometry args={[0.9, 0.05, 0.85]} /><meshToonMaterial gradientMap={GRAD} map={listrasFla(true)} /></mesh>{/* lençol amarrotado */}
    </group>
    {/* 2 ventilador de coluna */}
    <group position={[-0.55, 0, -0.55]} rotation={[0, -2.3, 0]}>
      <Cl p={[0, 0.02, 0]} r1={0.2} h={0.04} cor="#E8E8E8" /><Cl p={[0, 0.65, 0]} r1={0.022} h={1.25} cor="#D8D8D8" seg={8} />
      <group position={[0, 1.32, 0.05]}><Cl p={[0, 0, -0.06]} r={[Math.PI / 2, 0, 0]} r1={0.08} h={0.14} cor="#E8E8E8" />
        <mesh position={[0, 0, 0.06]} rotation={[0, 0, 0]}><torusGeometry args={[0.22, 0.008, 6, 28]} /><M cor="#C8C8C8" /></mesh>
        {/* 3 pás saindo do eixo (cruzadas pelo centro viravam uma estrela de ambulância) */}
        {[0, 1, 2].map((k) => <group key={k} position={[0, 0, 0.05]} rotation={[0, 0, (k * Math.PI * 2) / 3 + 0.3]}><mesh position={[0, 0.11, 0]} rotation={[0.35, 0, 0]}><boxGeometry args={[0.1, 0.18, 0.008]} /><M cor="#C9D3DA" /></mesh></group>)}</group>
    </group>
    {/* 3 janela basculante com grade · 4 cortina de chita · 23 vidro com mensagem */}
    <group position={[-3, 1.45, 0.7]} rotation={[0, Math.PI / 2, 0]}>
      {[-0.52, 0.52].map((x) => <Bx key={x} p={[x, 0, 0]} s={[0.05, 1.05, 0.08]} cor="#3A3A3A" />)}{[-0.52, 0.52].map((y) => <Bx key={"h" + y} p={[0, y, 0]} s={[1.05, 0.05, 0.08]} cor="#3A3A3A" />)}
      {[-0.25, 0.08, 0.41].map((y, i) => <mesh key={i} position={[0, y - 0.08, 0.02]} rotation={[i === 1 ? -0.5 : -0.15, 0, 0]}><planeGeometry args={[0.98, 0.3]} /><meshBasicMaterial map={vidroFaixas[i]} transparent side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
      {[...Array(7)].map((_, i) => <Cl key={i} p={[-0.45 + i * 0.15, 0, -0.06]} r1={0.008} h={1.0} cor="#1E1E1E" seg={5} />)}
      <Cl p={[0, 0.66, 0.16]} r={[0, 0, Math.PI / 2]} r1={0.012} h={1.5} cor="#8A6A3A" />
      {[-1, 1].map((l) => <mesh key={l} position={[l * 0.62, -0.05, 0.16]}><planeGeometry args={[0.36, 1.4]} /><meshToonMaterial gradientMap={GRAD} map={tex("fav-chita", (c, w) => { c.fillStyle = "#E8833A"; c.fillRect(0, 0, w, w); for (let i = 0; i < 14; i++) { const x = rnd(i + 80) * w, y = rnd(i + 81) * w; c.fillStyle = "#2E7D32"; c.beginPath(); c.ellipse(x + 10, y + 8, 10, 4, 0.6, 0, 7); c.fill(); c.fillStyle = "#C2185B"; for (let p = 0; p < 6; p++) { const a = (p / 6) * 6.28; c.beginPath(); c.arc(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 0, 7); c.fill(); } c.fillStyle = "#F2C230"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } }, [1, 3])} side={THREE.DoubleSide} /></mesh>)}
    </group>
    {/* 5 pôster rubro-negro com urubu */}
    <mesh position={[-1.7, 1.62, -0.985]}><planeGeometry args={[0.52, 0.73]} /><meshToonMaterial gradientMap={GRAD} map={poster} /></mesh>
    {/* 6 calendário de padaria com os X */}
    <mesh position={[0.185, 1.45, -0.45]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.7]} /><meshToonMaterial gradientMap={GRAD} map={cal} /></mesh>
    <Cl p={[0.18, 1.78, -0.45]} r={[0, 0, Math.PI / 2]} r1={0.006} h={0.03} cor="#666" />
    {/* 8 guarda-roupa de compensado com a porta torta · 9 espelho com adesivos */}
    <group position={[-2.25, 0, 1.7]}>
      <Bx p={[0, 0.95, 0]} s={[1.3, 1.9, 0.55]} cor="#B89A72" map={tex("fav-compensado", (c, w) => { c.fillStyle = "#B89A72"; c.fillRect(0, 0, w, w); for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(90,60,30,${0.1 + rnd(i) * 0.15})`; c.beginPath(); c.moveTo(0, rnd(i + 7) * w); c.bezierCurveTo(w / 3, rnd(i + 8) * w, w * 0.6, rnd(i + 9) * w, w, rnd(i + 7) * w); c.stroke(); } })} />
      <group position={[0.62, 0, -0.29]} rotation={[0, -0.32, 0]}><Bx p={[-0.31, 0.95, 0]} s={[0.62, 1.82, 0.02]} cor="#A88A62" /><Bx p={[-0.08, 1.0, -0.02]} s={[0.03, 0.12, 0.02]} cor="#5A4A3A" /></group>
      <Bx p={[-0.32, 0.95, -0.285]} s={[0.6, 1.82, 0.02]} cor="#A88A62" />
      <mesh position={[-0.32, 1.15, -0.3]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.42, 0.95]} /><meshToonMaterial color="#9FB0BC" emissive="#3A4650" emissiveIntensity={0.3} /></mesh>
      {[...Array(7)].map((_, i) => <mesh key={i} position={[-0.5 + rnd(i + 90) * 0.36, 0.75 + rnd(i + 91) * 0.8, -0.305]} rotation={[0, Math.PI, rnd(i) * 1]}><circleGeometry args={[0.035 + rnd(i + 2) * 0.02, i % 2 ? 4 : 12]} /><M cor={["#F2C230", "#C8102E", "#2E7D5B", "#1E5AA8", "#FFFFFF", "#111111", "#E8833A"][i]} /></mesh>)}
    </group>
    {/* 10 chuteira pendurada pelo cadarço */}
    <group position={[0.12, 1.7, 0.4]}><Cl p={[0.05, 0, 0]} r={[0, 0, Math.PI / 2]} r1={0.008} h={0.06} cor="#777" /><Fio a={[0, 0, 0]} b={[-0.02, -0.28, 0.05]} cai={-0.02} cor="#F2F2F2" r={0.004} />
      <group position={[-0.04, -0.38, 0.06]} rotation={[0.3, 0.4, 1.2]}><Bx p={[0, 0, 0]} s={[0.1, 0.09, 0.26]} cor="#1A1A1A" /><Bx p={[0, -0.05, 0]} s={[0.1, 0.02, 0.27]} cor="#F2C230" /></group></group>
    {/* 11 bola murcha no canto */}
    <mesh position={[-2.75, 0.09, 1.25]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.13, 14, 10]} /><M cor="#F2F2F2" /></mesh>
    <mesh position={[-2.75, 0.1, 1.25]} scale={[1.01, 0.62, 1.01]}><sphereGeometry args={[0.13, 6, 4]} /><meshToonMaterial color="#111" wireframe /></mesh>
    {/* 15 cadeira de plástico branca · 14 bermuda na cadeira · 12 caixinha de som · 13 tênis no chão */}
    <Cadeira p={[-0.65, 0, 0.85]} ry={-2.4} />
    <mesh position={[-0.62, 0.47, 0.82]} rotation={[-Math.PI / 2, 0, 0.7]}><planeGeometry args={[0.36, 0.42]} /><meshToonMaterial gradientMap={GRAD} color="#2A3550" side={THREE.DoubleSide} /></mesh>
    <group position={[-0.72, 0.52, 0.95]}><Bx p={[0, 0, 0]} s={[0.18, 0.1, 0.08]} cor="#1A1A1A" /><Cl p={[0.04, 0, 0.042]} r={[Math.PI / 2, 0, 0]} r1={0.03} h={0.01} cor="#555" /></group>
    {[[-1.2, 1.1, 0.4], [-1.45, 1.25, -0.9]].map(([x, z, r], i) => <group key={i} position={[x, 0.05, z]} rotation={[0, r, i * 0.3]}><Bx p={[0, 0, 0]} s={[0.11, 0.08, 0.28]} cor="#F2F2F2" /><Bx p={[0, -0.035, 0]} s={[0.115, 0.02, 0.29]} cor="#C8102E" /></group>)}
    {/* 16 tomada com benjamim · 17 fiação aparente · 7 celular rachado carregando no fio emendado */}
    <group position={[0.185, 0.35, -0.85]} rotation={[0, -Math.PI / 2, 0]}><Bx p={[0, 0, 0]} s={[0.08, 0.12, 0.02]} cor="#EDE6D6" /><Bx p={[0, -0.02, 0.04]} s={[0.07, 0.07, 0.06]} cor="#F2F2F2" /><Bx p={[0.04, -0.02, 0.07]} s={[0.05, 0.05, 0.05]} cor="#E8E4D6" /></group>
    <Fio a={[0.15, 0.33, -0.82]} b={[-1.0, 0.03, -0.1]} cai={0.02} cor="#1A1A1A" r={0.005} />
    <Fio a={[0.17, 2.55, -0.9]} b={[0.17, 0.42, -0.86]} cai={0} cor="#2A2A2A" r={0.006} />
    <Fio a={[-2.95, 2.5, -0.95]} b={[0.15, 2.5, -0.95]} cai={0.05} cor="#2A2A2A" r={0.006} />
    <group position={[-1.0, 0.02, -0.08]} rotation={[0, 0.5, 0]}><Bx p={[0, 0, 0]} s={[0.075, 0.01, 0.15]} cor="#111" /><mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.065, 0.14]} /><meshBasicMaterial map={tex("fav-cel-rachado", (c, w) => { c.fillStyle = "#1A2230"; c.fillRect(0, 0, w, w); c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(w * 0.7, w * 0.3); c.lineTo(rnd(i + 3) * w, rnd(i + 4) * w); c.stroke(); } })} /></mesh></group>
    {/* 18 pote de pomada · 19 copo americano com água · num caixote de feira (criado-mudo) */}
    <group position={[-2.75, 0, 0.25]}><Bx p={[0, 0.2, 0]} s={[0.38, 0.4, 0.3]} cor="#B08A5A" map={tex("fav-caixote", (c, w) => { c.fillStyle = "#B08A5A"; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 48) { c.fillStyle = "#5A3A20"; c.fillRect(0, y + 38, w, 10); } })} />
      <Cl p={[-0.08, 0.44, 0.02]} r1={0.04} h={0.05} cor="#2A2A6A" /><Cl p={[0.08, 0.45, -0.02]} r1={0.035} r2={0.03} h={0.1} cor="#C8E0E8" /></group>
    {/* 20 boné na maçaneta · 24 porta de madeira (aberta para a passagem) */}
    <group position={[-0.81, 0, 2]} rotation={[0, 0.25 + porta * 1.3, 0]}>
      <Bx p={[0.4, 1.05, 0.02]} s={[0.8, 2.08, 0.04]} cor="#7A4C2A" map={tex("fav-porta", (c, w) => { c.fillStyle = "#7A4C2A"; c.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(30,15,5,${0.08 + rnd(i) * 0.15})`; c.beginPath(); c.moveTo(rnd(i + 3) * w, 0); c.lineTo(rnd(i + 4) * w, w); c.stroke(); } c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, w * 0.4, w, 3); })} />
      <mesh position={[0.72, 1.0, -0.03]}><sphereGeometry args={[0.03, 10, 8]} /><M cor="#C9A14A" /></mesh>
      <group position={[0.72, 0.9, -0.08]} rotation={[0.2, 0, 0.3]}><mesh scale={[1, 0.6, 1]}><sphereGeometry args={[0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><M cor="#C8102E" /></mesh><Bx p={[0, 0, 0.1]} s={[0.16, 0.012, 0.1]} cor="#111" /></group>
    </group>
    {/* 22 pela janela: laje vizinha com caixa d'água e varal (é o mundo de verdade lá fora, casa do outro lado do beco) */}
    {hora !== "noite" && <pointLight position={[-1.6, 2.2, 0.6]} intensity={2.2} distance={5} color="#FFE2B0" decay={1.5} />}
  </group>;
};

// ---------- CASA DO MOISÉS (paredes de fora, laje, escadas) ----------
const CasaMoises = ({ mapa }: { mapa?: boolean }) => {
  const parede = tijolo(0.8, "fora");
  return <group>
    {/* paredes de fora (a do quarto já existe: oeste z −1…2 e sul x −3…0,2) */}
    <Parede de={[-3, -6]} ate={[-3, -1]} H={2.6} map={parede} cor="#fff" vaos={[{ u: 2.2, w: 0.9, y0: 1.0, h: 0.9 }]} />
    <Parede de={[4, -6]} ate={[-3, -6]} H={2.6} map={parede} cor="#fff" />
    <Parede de={[4, 2]} ate={[4, -6]} H={2.6} map={parede} cor="#fff" vaos={[{ u: 4.5, w: 1.0, y0: 1.1, h: 0.8 }]} />
    <Parede de={[0.2, 2]} ate={[4, 2]} H={2.6} map={parede} cor="#fff" vaos={[{ u: 2.6, w: 0.85, y0: 0, h: 2.1 }, { u: 1.0, w: 0.9, y0: 1.1, h: 0.8 }]} />
    <Grade p={[-3.01, 1.45, -3.8]} ry={-Math.PI / 2} w={0.9} h={0.9} />
    <Grade p={[2.8, 1.5, 2.01]} ry={0} w={0.9} h={0.8} />
    <Bx p={[1.2, 1.05, 2.0]} s={[0.85, 2.1, 0.04]} cor="#2F6FB5" />{/* porta da cozinha, fechada */}
    <Placa p={[1.2, 2.3, 2.03]} w={0.4} h={0.14} texto="Nº 27-B" fundo="#EDE6D6" cor="#2A2A2A" fonte={56} />
    {/* laje (teto) */}
    {!mapa && <mesh position={[0.5, 2.7, -2]} geometry={caixaGeo(7.0, 0.2, 8.0, 4, 4)}><meshToonMaterial gradientMap={GRAD} map={lajeTx()} /></mesh>}
    {/* parapeito de tijolo (0,9 m) com a abertura da escada de ferro (sul, x 0,5…1,3) e da escada de cimento (leste, z −1,6…−0,4) */}
    {[[[-3, 2], [0.5, 2]], [[1.3, 2], [4, 2]], [[4, 2], [4, -0.4]], [[4, -1.6], [4, -6]], [[4, -6], [-3, -6]], [[-3, -6], [-3, 2]]].map(([a, b], i) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      return <mesh key={i} position={[(a[0] + b[0]) / 2, 2.8 + 0.45, (a[1] + b[1]) / 2]} rotation={[0, ang, 0]} geometry={caixaGeo(L, 0.9, 0.16, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={tijolo(0.25, "parapeito")} /></mesh>;
    })}
    {/* vergalhões nos cantos (obra inacabada) */}
    {[[-2.9, -5.9], [3.9, -5.9], [3.9, 1.9], [-2.9, 1.9], [0.5, -5.9]].map(([x, z], i) => [0, 1, 2, 3].map((v) => <Cl key={i + "-" + v} p={[x + (v % 2) * 0.1, 3.7 + 0.4, z + Math.floor(v / 2) * 0.1]} r={[0.05 * (v - 1.5), 0, 0.06 * (v - 1.5)]} r1={0.008} h={0.8 + rnd(i * 4 + v) * 0.5} cor="#6A3A26" seg={4} />))}
    {/* passagem na frente do quarto: chão de cimento e mureta */}
    <Plano p={[0.4, 0.002, 2.8]} r={[-Math.PI / 2, 0, 0]} w={7} h={1.6} cor="#fff" map={TF.cimento()} />
    <mesh position={[0.5, 0.5, 3.62]} geometry={caixaGeo(7, 1.0, 0.15, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={tijolo(0.4, "mureta")} /></mesh>
    {/* ESCADA DE FERRO: corrimãos e degraus, do chão (z 3,4) até a laje (z 2,05), passando 0,9 m acima da borda */}
    <group>
      {[0.55, 1.25].map((x) => <Fio key={x} a={[x, 0, 3.45]} b={[x, 3.75, 1.9]} cai={0} cor="#3A3E44" r={0.025} />)}
      {[...Array(14)].map((_, i) => { const t = (i + 0.6) / 14.5, y = 2.8 * t + 0.0, z = 3.45 - 1.32 * t; return y < 2.85 ? <Bx key={i} p={[0.9, y, z]} s={[0.7, 0.03, 0.12]} cor="#4A4E54" /> : null; })}
      {[0.55, 1.25].map((x) => <Cl key={"p" + x} p={[x, 3.3, 2.05]} r1={0.022} h={1.0} cor="#3A3E44" seg={6} />)}
    </group>
    {/* ESCADA DE CIMENTO: 15 degraus pelo beco do leste, de z −0,6 (y 2,8) a z −4,8 (y 0) */}
    <group>
      {[...Array(15)].map((_, i) => { const y = 2.8 - (i + 1) * (2.8 / 15), z = -0.6 - i * 0.28 - 0.14; return <mesh key={i} position={[4.5, y / 2 + 0.0, z]} geometry={caixaGeo(0.9, y + 0.187, 0.28, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={TF.cimento()} /></mesh>; })}
      <mesh position={[4.5, 2.7, -0.95]} geometry={caixaGeo(0.9, 0.2, 1.4, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={TF.cimento()} /></mesh>{/* patamar */}
      <Fio a={[4.97, 3.7, -0.4]} b={[4.97, 0.9, -4.9]} cai={0} cor="#5A5E64" r={0.02} />{/* corrimão de cano */}
    </group>
  </group>;
};

// ---------- LAJE: tudo o que fica em cima (piso y 2,8) ----------
const Laje = ({ hora, t, caixaFurada, jogo }: { hora: Hora; t: number; caixaFurada?: boolean; jogo: { placar: string; tempo: string } }) => {
  const Y = 2.8, noite = hora === "noite";
  const fumaca = useCanvas(64, 64, (c) => { const h = c.createRadialGradient(32, 32, 0, 32, 32, 32); h.addColorStop(0, "rgba(220,220,225,0.8)"); h.addColorStop(1, "rgba(220,220,225,0)"); c.fillStyle = h; c.fillRect(0, 0, 64, 64); }, "fav-fumaca");
  return <group>
    {/* 1 caixa d'água azul (esconderijo) */}
    <group position={[-2.2, Y, -4.9]}>
      <Cl p={[0, 0.55, 0]} r1={0.72} r2={0.62} h={1.1} cor="#2F6FB5" seg={20} /><Cl p={[0, 1.14, 0]} r1={0.76} h={0.08} cor="#2A62A0" seg={20} />
      <Bx p={[0, 0.03, 0]} s={[1.5, 0.06, 1.5]} cor="#6E6A60" />
      {/* jato d'água: gotas bem juntas (lê como um jorro contínuo) e a poça embaixo */}
      {caixaFurada && [...Array(40)].map((_, i) => { const s = i / 39; return <mesh key={i} position={[0.7 + s * 0.9, 0.6 - s * s * 0.55, 0.15 + s * 0.15]} scale={[1.6, 0.7, 0.7]} rotation={[0, 0, -s * 1.1]} userData={{ semSombra: true }}><sphereGeometry args={[0.03 + s * 0.025, 8, 6]} /><meshToonMaterial color="#DDF2FF" emissive="#6FA8C8" emissiveIntensity={0.4} transparent opacity={0.85} /></mesh>; })}
      {caixaFurada && <mesh position={[1.6, 0.02, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 20]} /><meshToonMaterial color="#8FC4DE" transparent opacity={0.6} /></mesh>}
    </group>
    {/* 2 churrasqueira de tambor cortado · 3 espetos */}
    <group position={[2.6, Y, -4.6]}>
      {[[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]].map(([x, z], i) => <Cl key={i} p={[x, 0.35, z]} r1={0.025} h={0.7} cor="#2A2A2A" seg={6} />)}
      <mesh position={[0, 0.82, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 1.0, 18, 1, true, Math.PI, Math.PI]} /><M cor="#3A3A3A" lado={THREE.DoubleSide} /></mesh>
      <Bx p={[0, 0.86, 0]} s={[0.98, 0.03, 0.56]} cor="#E85A20" />{/* brasa */}
      {[...Array(5)].map((_, i) => <group key={i} position={[0, 0.92, -0.22 + i * 0.11]} rotation={[0, 0, Math.PI / 2]}>
        <Cl p={[0, 0, 0]} r1={0.006} h={1.2} cor="#B8B8B8" seg={4} />
        {[...Array(4)].map((_, j) => <Cl key={j} p={[0, -0.3 + j * 0.2, 0]} r1={i === 2 ? 0.045 : 0.035} h={0.16} cor={i === 2 ? "#E8C878" : i % 2 ? "#8A3A22" : "#B05A30"} seg={8} />)}</group>)}
      {[...Array(6)].map((_, i) => <sprite key={i} position={[(rnd(i + 120) - 0.5) * 0.5, 1.2 + i * 0.35 + (t * 0.3) % 0.35, (rnd(i + 121) - 0.5) * 0.3 - i * 0.05]} scale={[0.5 + i * 0.25, 0.5 + i * 0.25, 1]} userData={{ semSombra: true }}><spriteMaterial map={fumaca} transparent opacity={0.4 - i * 0.05} depthWrite={false} /></sprite>)}
    </group>
    {/* 4 isopor de latão com gelo · 25 balde de gelo com latões */}
    <group position={[3.2, Y, -2.1]}><Bx p={[0, 0.22, 0]} s={[0.6, 0.44, 0.4]} cor="#F4F4F0" /><Bx p={[0, 0.46, 0.05]} r={[-0.4, 0, 0]} s={[0.62, 0.05, 0.42]} cor="#E8E8E2" />
      {[...Array(5)].map((_, i) => <Cl key={i} p={[-0.2 + i * 0.1, 0.45, -0.05]} r1={0.033} h={0.12} cor={i % 2 ? "#C8102E" : "#D8D8D8"} seg={10} />)}</group>
    <group position={[-0.9, Y, -4.7]}><Cl p={[0, 0.17, 0]} r1={0.2} r2={0.16} h={0.34} cor="#9AA0A8" seg={14} />{[...Array(4)].map((_, i) => <Cl key={i} p={[Math.cos(i * 1.6) * 0.09, 0.36, Math.sin(i * 1.6) * 0.09]} r={[0.2, 0, 0.2 * i]} r1={0.033} h={0.12} cor="#C8102E" seg={10} />)}</group>
    {/* 5 cadeiras de plástico brancas e vermelhas (de frente para a TV) */}
    <Cadeira p={[0.4, Y, -3.0]} ry={Math.PI} cor="#C8102E" />
    <Cadeira p={[-0.6, Y, -3.4]} ry={Math.PI + 0.3} />
    <Cadeira p={[1.4, Y, -3.4]} ry={Math.PI - 0.3} />
    <Cadeira p={[-1.6, Y, -2.2]} ry={Math.PI + 0.7} cor="#C8102E" />
    <Cadeira p={[2.3, Y, -1.2]} ry={2.2} />
    {/* 6 TV pequena num caixote, ligada por extensão */}
    <group position={[0.4, Y, -5.5]}>
      <Bx p={[0, 0.25, 0]} s={[0.55, 0.5, 0.42]} cor="#B08A5A" map={tex("fav-caixote", () => {})} />
      <Bx p={[0, 0.73, 0]} s={[0.72, 0.46, 0.08]} cor="#1A1A1A" /><Bx p={[0, 0.52, 0]} s={[0.2, 0.04, 0.16]} cor="#1A1A1A" />
      <TelaJogo p={[0, 0.74, 0.045]} w={0.64} h={0.38} placar={jogo.placar} tempo={jogo.tempo} />
      <Fio a={[0.2, 0.55, -0.05]} b={[3.4, 0.02, -0.2]} cai={0.02} cor="#F2F2F2" r={0.008} />
    </group>
    {/* 7 bandeira do Flamengo no varal · 8 varal com roupas */}
    <Cl p={[-2.7, Y + 1.0, 1.7]} r1={0.025} h={2.0} cor="#7A7A7A" seg={6} /><Cl p={[-2.7, Y + 1.0, -3.6]} r1={0.025} h={2.0} cor="#7A7A7A" seg={6} />
    <Varal a={[-2.7, Y + 1.95, 1.7]} b={[-2.7, Y + 1.95, -3.6]} roupas={["#F2EDE2", "#2F6FB5", "#C8102E", "#F2C230", "#FFFFFF", "#3FBFAA", "#E8833A"]} bandeira={3} />
    {/* 9 plantas em lata de tinta */}
    <Lata p={[3.7, Y, 1.6]} /><Lata p={[-2.6, Y, 1.55]} planta="comigo" cor="#E2DCCC" /><Lata p={[3.7, Y, -5.6]} planta="comigo" /><Lata p={[-2.6, Y, -2.9]} cor="#B8B0A0" />
    {/* 10 caixa de som tocando pagode · 11 mesa de plástico com farofa e vinagrete */}
    <group position={[2.6, Y, -1.4]}><Bx p={[0, 0.25, 0]} s={[0.32, 0.5, 0.28]} cor="#1A1A1A" /><Cl p={[0, 0.32, 0.145]} r={[Math.PI / 2, 0, 0]} r1={0.1} h={0.01} cor="#3A3A3A" /><Cl p={[0, 0.12, 0.145]} r={[Math.PI / 2, 0, 0]} r1={0.05} h={0.01} cor="#3A3A3A" /></group>
    <group position={[1.9, Y, -2.5]}><Bx p={[0, 0.7, 0]} s={[0.8, 0.04, 0.8]} cor="#F2F0EA" />{[[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].map(([x, z], i) => <Cl key={i} p={[x, 0.35, z]} r1={0.025} h={0.7} cor="#F2F0EA" seg={6} />)}
      <Cl p={[-0.15, 0.76, 0.1]} r1={0.12} r2={0.09} h={0.08} cor="#E8C878" /><Cl p={[0.18, 0.76, -0.05]} r1={0.1} r2={0.08} h={0.08} cor="#C8102E" /><Cl p={[0.18, 0.79, -0.05]} r1={0.085} h={0.02} cor="#5A8A3A" />
      <Cl p={[0, 0.78, -0.25]} r1={0.03} h={0.12} cor="#C8102E" seg={10} /><Bx p={[-0.2, 0.74, -0.2]} s={[0.25, 0.02, 0.15]} cor="#F2F2F2" /></group>
    {/* 12 vira-lata caramelo dormindo */}
    <group position={[-1.1, Y, 0.95]} rotation={[0, 0.6, 0]}>
      <mesh position={[0, 0.16, 0]} scale={[0.42, 0.18, 0.22]}><sphereGeometry args={[1, 14, 10]} /><M cor="#C88A4A" /></mesh>
      <mesh position={[0.36, 0.14, 0.08]} scale={[0.13, 0.11, 0.12]}><sphereGeometry args={[1, 12, 8]} /><M cor="#C88A4A" /></mesh>
      <mesh position={[0.45, 0.12, 0.1]} scale={[0.07, 0.05, 0.06]}><sphereGeometry args={[1, 10, 8]} /><M cor="#E8C08A" /></mesh>
      {[-1, 1].map((l) => <mesh key={l} position={[0.33, 0.24, 0.08 + l * 0.06]} rotation={[l * 0.4, 0, -0.5]} scale={[0.05, 0.08, 0.02]}><sphereGeometry args={[1, 8, 6]} /><M cor="#8A5A2A" /></mesh>)}
      <Cl p={[-0.45, 0.08, -0.12]} r={[Math.PI / 2, 0.6, 0]} r1={0.03} r2={0.015} h={0.35} cor="#C88A4A" />
    </group>
    {/* 17 antena de TV torta */}
    <group position={[3.75, Y + 0.9, -5.75]} rotation={[0.15, 0, -0.2]}><Cl p={[0, 0.9, 0]} r1={0.02} h={1.8} cor="#8A8A90" seg={6} />{[0, 1, 2, 3].map((k) => <Cl key={k} p={[0, 1.2 + k * 0.18, 0]} r={[0, 0, Math.PI / 2 + (k === 2 ? 0.35 : 0)]} r1={0.01} h={0.9 - k * 0.15} cor="#8A8A90" seg={4} />)}</group>
    {/* extensão: tomada da laje */}
    <Bx p={[3.92, Y + 0.5, -5.7]} s={[0.04, 0.1, 0.08]} cor="#EDE6D6" />
    {noite && <pointLight position={[0.4, Y + 2.5, -2.5]} intensity={3} distance={9} color="#FFD49A" decay={1.4} />}
    {noite && <><Cl p={[0.4, Y + 2.2, -1.2]} r1={0.01} h={0.4} cor="#222" seg={4} /><mesh position={[0.4, Y + 1.95, -1.2]} userData={{ semSombra: true }}><sphereGeometry args={[0.06, 10, 8]} /><meshToonMaterial color="#FFE6A0" emissive="#FFC94A" emissiveIntensity={2} /></mesh>
      <Fio a={[-2.9, Y + 2.3, -1.2]} b={[3.9, Y + 2.3, -1.2]} cai={0.1} cor="#222" r={0.005} /></>}
  </group>;
};

// ---------- BECO + ESCADARIA (x 4…6) ----------
const LOTES_O: [number, number, number, string][] = [[-6, -11, 2.2, "#F2C230"], [-11, -15, 2.4, "#2E7D5B"], [-15, -19, 2.8, "#C2185B"], [-19, -23, 2.8, "#B5452C"], [-23, -27, 3.0, "#E9E2D0"], [-27, -30.5, 2.8, "#2E7D5B"]];
const LOTES_L: [number, number, number, string][] = [[3, -2, 5.6, "#2E7D5B"], [-2, -6.5, 2.8, "#C2185B"], [-6.5, -11, 5.6, "#B5452C"], [-11, -15, 3.0, "#F2C230"], [-15, -19.5, 5.8, "#2E7D5B"], [-19.5, -24, 3.0, "#C2185B"], [-24, -27.5, 5.6, "#F2C230"], [-27.5, -30.5, 3.0, "#B5452C"]];
const Beco = ({ hora, onde, t }: { hora: Hora; onde: Onde; t: number }) => {
  const noite = hora === "noite" || hora === "madrugada";
  // degraus da escadaria (largura do beco), 33 degraus de 0,18 m
  const degraus = useMemo(() => [...Array(33)].map((_, i) => { const z0 = -14 - i * 0.5, y = chao(z0 - 0.25); return { z: z0 - 0.25, y }; }), []);
  return <group>
    {/* chão do beco plano (z 2…−14) */}
    <Plano p={[5, 0.003, -6]} r={[-Math.PI / 2, 0, 0]} w={2} h={16} cor="#fff" map={TF.cimento()} />
    {/* ESCADARIA: degraus largos de cimento */}
    {degraus.map((d, i) => <mesh key={i} position={[5, d.y - 1, d.z]} geometry={caixaGeo(2, 2, 0.5, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={TF.cimento()} /></mesh>)}
    {/* corrimão de cano no meio da escadaria */}
    <Fio a={[5.0, 0.9, -14]} b={[5.0, -5.1, -30.5]} cai={0} cor="#6A6E74" r={0.025} />
    {[...Array(8)].map((_, i) => { const z = -14.5 - i * 2.2; return <Cl key={i} p={[5.0, chao(z) + 0.45, z]} r1={0.02} h={0.9} cor="#6A6E74" seg={6} />; })}
    {/* casas dos dois lados (fachadas pintadas: verde, rosa, amarelo, tijolo) */}
    {LOTES_O.map(([z0, z1, h, cor], i) => { const y = chao((z0 + z1) / 2); return <group key={"o" + i}>
      <Casa p={[4 - 2.5, y, (z0 + z1) / 2]} w={5} h={h + (i === 0 ? 0 : 0.4)} d={z0 - z1} cor={cor} noite={noite} i={i + 40} detalhe={i > 0} /></group>; })}
    {LOTES_L.map(([z0, z1, h, cor], i) => { const y = chao((z0 + z1) / 2); return <Casa key={"l" + i} p={[6 + 2.5, y, (z0 + z1) / 2]} w={5} h={h} d={z0 - z1} cor={cor} noite={noite} i={i + 60} />; })}
    {/* 4 portas de aço de comércio · 5 janelas com grade · 21 barbearia */}
    <PortaAco p={[3.99, 0, -8.4]} ry={Math.PI / 2} w={2.0} h={2.3} cor="#7A8088" />
    <PortaAco p={[6.01, chao(-17), -17]} ry={-Math.PI / 2} w={2.4} h={2.4} cor="#8A6A5A" />
    <PortaAco p={[3.99, chao(-25), -25]} ry={Math.PI / 2} w={2.2} h={2.4} aberta={0.75} />
    {[[3.99, 1.5, -12.6, 1], [6.01, 1.6, -4.2, -1], [6.01, 4.2, -9, -1], [3.99, chao(-21) + 1.6, -21, 1], [6.01, chao(-22) + 1.6, -22, -1], [6.01, chao(-28) + 1.6, -28.5, -1], [3.99, chao(-29) + 1.6, -29, 1]].map(([x, y, z, l], i) =>
      <Grade key={i} p={[x, y, z]} ry={(l as number) * Math.PI / 2} w={0.9} h={0.8} />)}
    <group position={[6.0, 0, -13]}>{/* barbearia: vão aberto com cadeira e espelho */}
      <mesh position={[0.02, 1.15, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.2, 2.3]} /><meshToonMaterial color="#2A2420" /></mesh>
      <group position={[0.9, 0, 0.3]} rotation={[0, -Math.PI / 2, 0]}><Cl p={[0, 0.3, 0]} r1={0.18} h={0.6} cor="#8A8A90" /><Bx p={[0, 0.65, 0]} s={[0.6, 0.15, 0.55]} cor="#8A1A1A" /><Bx p={[0, 1.05, -0.25]} s={[0.6, 0.75, 0.1]} cor="#8A1A1A" /></group>
      <mesh position={[1.5, 1.4, 0.3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.2, 0.8]} /><meshToonMaterial color="#AFC0CC" emissive="#3A4A5A" emissiveIntensity={0.4} /></mesh>
      <Placa p={[0.03, 2.55, 0]} ry={-Math.PI / 2} w={1.8} h={0.4} texto="BARBEARIA DO GORDO" fundo="#1A1A1A" cor="#F2C230" fonte={48} neon={noite} />
      <group position={[0.06, 1.9, -1.2]}><Cl p={[0, 0, 0]} r1={0.06} h={0.6} cor="#F2F2F2" /><mesh rotation={[0, 0, 0]}><cylinderGeometry args={[0.062, 0.062, 0.56, 12]} /><meshToonMaterial map={tex("fav-barber", (c, w) => { c.fillStyle = "#F2F2F2"; c.fillRect(0, 0, w, w); c.save(); c.translate(w / 2, w / 2); c.rotate(-0.6); for (let i = -8; i < 8; i++) { c.fillStyle = i % 2 ? "#C8102E" : "#1E5AA8"; c.fillRect(-w, i * 24, 2 * w, 10); } c.restore(); })} /></mesh></group>
    </group>
    {/* 8 mesas de bar com banquinhos coloridos · 9 cadeiras de plástico amarelas */}
    <group position={[5.4, 0, -11.3]}>
      <Cl p={[0, 0.36, 0]} r1={0.35} h={0.03} cor="#F2C230" /><Cl p={[0, 0.18, 0]} r1={0.03} h={0.36} cor="#F2C230" />
      {[0, 1, 2].map((k) => <Cl key={k} p={[Math.cos(k * 2.1) * 0.5, 0.22, Math.sin(k * 2.1) * 0.5]} r1={0.15} h={0.44} cor={["#C8102E", "#2E7D5B", "#1E5AA8"][k]} seg={10} />)}
      <Cl p={[0.05, 0.47, 0.05]} r1={0.04} h={0.2} cor="#C8DCA0" /><Cl p={[-0.1, 0.43, -0.05]} r1={0.035} h={0.12} cor="#F2F2F2" />
    </group>
    <Cadeira p={[4.4, 0, -10.2]} ry={Math.PI / 2} cor="#F2C230" /><Cadeira p={[5.7, chao(-15.5), -15.5]} ry={-Math.PI / 2 - 0.3} cor="#F2C230" />
    {/* 10 plantas em latas · 15 lixeira transbordando · 16 moto estacionada */}
    <Lata p={[4.25, 0, -6.4]} planta="comigo" /><Lata p={[5.75, 0, -2.6]} /><Lata p={[4.25, chao(-19), -19]} cor="#E2DCCC" />
    <group position={[5.7, 0, -9.6]}><Cl p={[0, 0.38, 0]} r1={0.28} r2={0.24} h={0.76} cor="#2A5A3A" /><mesh position={[0, 0.82, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.32, 10, 8]} /><M cor="#2A2A2A" /></mesh>
      {[0, 1, 2].map((k) => <mesh key={k} position={[0.35 * Math.cos(k * 2), 0.1, 0.35 * Math.sin(k * 2) + 0.2]} scale={[0.2, 0.15, 0.18]}><sphereGeometry args={[1, 8, 6]} /><M cor={k % 2 ? "#1A1A1A" : "#E8E2D6"} /></mesh>)}</group>
    <group position={[4.5, 0, -3.0]} rotation={[0, Math.PI / 2, 0]} scale={0.9}><Moto p={[0, 0, 0]} /></group>
    {/* 13 cadeira de praia do Seu Nonato (o radinho é da série) */}
    <group position={[4.35, 0, -8.6]} rotation={[0, -Math.PI / 2 + 0.2, 0]}>
      {[-0.25, 0.25].map((x) => <group key={x}><Cl p={[x, 0.2, 0.15]} r={[0.5, 0, 0]} r1={0.015} h={0.5} cor="#C9C9C9" seg={5} /><Cl p={[x, 0.45, -0.15]} r={[-0.35, 0, 0]} r1={0.015} h={0.95} cor="#C9C9C9" seg={5} /></group>)}
      <mesh position={[0, 0.32, 0.12]} rotation={[-1.2, 0, 0]}><planeGeometry args={[0.5, 0.42]} /><meshToonMaterial gradientMap={GRAD} map={tex("fav-praia", (c, w) => { for (let i = 0; i < 8; i++) { c.fillStyle = ["#1E5AA8", "#F2F2F2", "#F2C230", "#F2F2F2"][i % 4]; c.fillRect((i * w) / 8, 0, w / 8, w); } })} side={THREE.DoubleSide} /></mesh>
      <group position={[0.12, 0.42, 0.12]} rotation={[0, 0.4, 0]}><Bx p={[0, 0.06, 0]} s={[0.2, 0.12, 0.06]} cor="#3A2A20" /><Cl p={[0.06, 0.2, 0]} r1={0.004} h={0.2} cor="#C0C0C0" seg={4} /><Cl p={[-0.04, 0.06, 0.031]} r={[Math.PI / 2, 0, 0]} r1={0.035} h={0.005} cor="#B8A880" /></group>
      <mesh position={[0, 0.65, -0.2]} rotation={[-0.35, 0, 0]}><planeGeometry args={[0.5, 0.65]} /><meshToonMaterial gradientMap={GRAD} map={tex("fav-praia", () => {})} side={THREE.DoubleSide} /></mesh>
    </group>
    {/* 2 gatos de fiação embolados · 19 varal sobre o beco · 11 bandeirinhas rubro-negras */}
    {[...Array(7)].map((_, i) => <Fio key={i} a={[4.05, 4.2 + rnd(i) * 1.2, -2 - i * 1.7]} b={[5.95, 3.9 + rnd(i + 1) * 1.5, -3.5 - i * 1.6]} cai={0.3 + rnd(i + 2) * 0.4} cor="#121216" r={0.012} />)}
    {[...Array(5)].map((_, i) => <Fio key={"g" + i} a={[5.95, 4.6, -6 - i * 0.12]} b={[4.05, 4.5 - i * 0.1, -7.5 + i * 0.25]} cai={0.5 + i * 0.12} cor="#121216" r={0.01} />)}
    <Varal a={[4.05, 3.6, -9.5]} b={[5.95, 3.7, -10.3]} roupas={["#F2EDE2", "#C2185B", "#2F6FB5", "#F2C230"]} />
    <Bandeirinhas a={[4.05, 3.1, -4.2]} b={[5.95, 3.1, -4.2]} n={8} />
    <Bandeirinhas a={[4.05, 3.2, -11.8]} b={[5.95, 3.0, -12.6]} n={8} />
    <Bandeirinhas a={[4.05, chao(-20) + 3.0, -20]} b={[5.95, chao(-20.6) + 3.0, -20.6]} n={8} />
    {/* 12 placa VENDE-SE SACOLÉ · 17 relógio de luz · 20 hidrômetros · 18 pichação ROCINHA · 22 grafite */}
    <Placa p={[3.985, 1.5, -6.9]} ry={Math.PI / 2} w={0.7} h={0.35} texto={"VENDE-SE\nSACOLÉ"} fundo="#F2EDE2" cor="#1E5AA8" fonte={60} />
    <group position={[6.0, 1.6, -2.6]} rotation={[0, -Math.PI / 2, 0]}><Bx p={[0, 0, 0.06]} s={[0.35, 0.45, 0.12]} cor="#B8B8B0" /><Cl p={[0, 0.05, 0.125]} r={[Math.PI / 2, 0, 0]} r1={0.08} h={0.01} cor="#F2F2F2" /></group>
    {[0, 1, 2].map((k) => <group key={k} position={[3.98, 0.55, -1.0 - k * 0.32]} rotation={[0, Math.PI / 2, 0]}><Cl p={[0, 0, 0.07]} r={[Math.PI / 2, 0, 0]} r1={0.08} h={0.12} cor="#2F5FA0" /><Cl p={[0, 0, 0.135]} r={[Math.PI / 2, 0, 0]} r1={0.06} h={0.01} cor="#E8E8E8" /></group>)}
    <Desenho p={[6.012, 1.1, -7.6]} ry={-Math.PI / 2} w={2.0} h={0.7} chave="rocinha" desenhar={(c, W, H) => { c.fillStyle = "#151515"; c.font = "bold 110px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.save(); c.translate(W / 2, H / 2); c.rotate(-0.05); c.fillText("ROCINHA", 0, 0); c.restore(); for (let i = 0; i < 9; i++) c.fillRect(70 + i * 44, H / 2 + 50, 4, 20 + rnd(i) * 40); }} />
    <Desenho p={[3.988, chao(-23) + 1.4, -23]} ry={Math.PI / 2} w={3.2} h={2.2} chave="grafite" desenhar={(c, W, H) => {
      const cs = ["#F2C230", "#C2185B", "#1E5AA8", "#E8833A", "#3FBFAA"]; for (let i = 0; i < 6; i++) { c.fillStyle = cs[i % 5]; c.beginPath(); c.ellipse(80 + i * 75, H / 2 + Math.sin(i) * 60, 70, 110, i * 0.4, 0, 7); c.fill(); }
      c.fillStyle = "#111"; c.font = "bold 100px sans-serif"; c.textAlign = "center"; c.fillText("PAZ", W / 2, H / 2 + 30); c.strokeStyle = "#fff"; c.lineWidth = 6; c.strokeText("PAZ", W / 2, H / 2 + 30); }} />
    {/* 14 gato no muro */}
    <group position={[4.05, 2.0, -13.5]}>
      <mesh position={[0, 0.1, 0]} scale={[0.1, 0.11, 0.2]}><sphereGeometry args={[1, 10, 8]} /><M cor="#2A2A2A" /></mesh><mesh position={[0, 0.25, 0.15]} scale={0.08}><sphereGeometry args={[1, 10, 8]} /><M cor="#2A2A2A" /></mesh>
      {[-1, 1].map((l) => <mesh key={l} position={[l * 0.04, 0.33, 0.15]}><coneGeometry args={[0.025, 0.06, 4]} /><M cor="#2A2A2A" /></mesh>)}
      <Cl p={[0, 0.05, -0.28]} r={[0.6, 0, 0]} r1={0.015} h={0.3} cor="#2A2A2A" seg={5} />
    </group>
    <mesh position={[4.0, 1.97, -13.5]} geometry={caixaGeo(0.25, 0.1, 3, 2, 2)}><M cor="#9A9488" /></mesh>
    {/* 3 luminárias de parede amarelas */}
    {[[3.99, 2.4, -2.2, 1], [6.01, 2.4, -7.0, -1], [3.99, 2.4, -11.2, 1], [6.01, chao(-17.5) + 2.4, -17.5, -1], [3.99, chao(-22) + 2.4, -22, 1], [6.01, chao(-26.5) + 2.4, -26.5, -1], [3.99, chao(-30) + 2.4, -30, 1]].map(([x, y, z, l], i) =>
      <Luminaria key={i} p={[x, y, z]} ry={(l as number) * Math.PI / 2} acesa={noite} />)}
    {noite && onde === "beco" && <>
      <pointLight position={[4.6, 2.2, -7.0]} intensity={6} distance={7} color="#FFC94A" decay={1.4} />
      <pointLight position={[5.3, 2.2, -11.2]} intensity={6} distance={7} color="#FFC94A" decay={1.4} />
      <pointLight position={[5.3, chao(-17.5) + 2.2, -17.5]} intensity={6} distance={8} color="#FFC94A" decay={1.4} />
      <pointLight position={[4.6, 2.2, -2.2]} intensity={5} distance={7} color="#FFC94A" decay={1.4} />
    </>}
    {noite && onde === "beco" && t > 0 && <pointLight position={[5, 9, -12]} intensity={4 + 6 * Math.max(0, Math.sin(t * 7))} distance={20} color={Math.sin(t * 3) > 0 ? "#FF6A5A" : "#FFD24A"} />}{/* 23 luz dos fogos piscando nas paredes */}
  </group>;
};

// ---------- VIA ÁPIA (rua ao longo de x, y −6) ----------
const LOJAS_N: { x0: number; x1: number; h: number; cor: string; nome: string; fundo: string; letra: string }[] = [
  { x0: -26, x1: -19, h: 6, cor: "#E9E2D0", nome: "PADARIA PÃO DO MORRO", fundo: "#7A3A1A", letra: "#F2E2B0" },
  { x0: -19, x1: -13, h: 9, cor: "#2E7D5B", nome: "FARMÁCIA POPULAR DA VIA", fundo: "#F2F2F2", letra: "#C8102E" },
  { x0: -13, x1: -6, h: 6, cor: "#8E5BA8", nome: "AÇAÍ DA LAJE", fundo: "#4A1A6A", letra: "#F2C230" },
  { x0: -6, x1: 6, h: 7, cor: "#B5452C", nome: "BAR DO CAMISA 10", fundo: "#111111", letra: "#FF3A3A" },
  { x0: 6, x1: 13, h: 9, cor: "#F2C230", nome: "CELULAR & CIA", fundo: "#1E5AA8", letra: "#FFFFFF" },
  { x0: 13, x1: 20, h: 6, cor: "#C2185B", nome: "MODA RUBRO-NEGRA", fundo: "#111111", letra: "#C8102E" },
  { x0: 20, x1: 28, h: 8, cor: "#6FA3C8", nome: "MERCADINHO DO ZÉ", fundo: "#F2C230", letra: "#1A1A1A" },
];
const LOJAS_S: { x0: number; x1: number; h: number; cor: string; nome?: string }[] = [
  { x0: -24, x1: -16, h: 7, cor: "#F2C230", nome: "SALÃO DA LEIDE" }, { x0: -16, x1: -8, h: 9, cor: "#B5452C" }, { x0: -8, x1: -1, h: 6, cor: "#2E7D5B", nome: "ESPETINHO DO BIGODE" },
  { x0: -1, x1: 4, h: 8, cor: "#C2185B" }, { x0: 6, x1: 11, h: 7, cor: "#E9E2D0", nome: "CHAVEIRO" }, { x0: 11, x1: 19, h: 9, cor: "#B5452C", nome: "MOTOTÁXI 24H" }, { x0: 19, x1: 27, h: 6, cor: "#6FA3C8" },
];
const ViaApia = ({ hora, onde, t, jogo }: { hora: Hora; onde: Onde; t: number; jogo: { placar: string; tempo: string } }) => {
  const Y = VIA.y, noite = hora === "noite" || hora === "madrugada";
  const asfalto = tex("fav-asfalto", (c, w) => { c.fillStyle = "#3A3A3E"; c.fillRect(0, 0, w, w); pontilhado(c, w, 3000, "rgba(255,255,255,0.06)", 2); pontilhado(c, w, 2000, "rgba(0,0,0,0.2)", 2); }, [10, 2]);
  const multidao = useMemo(() => [...Array(46)].map((_, i) => ({ x: -18 + rnd(i + 700) * 34, z: VIA.norte + 0.3 + rnd(i + 701) * 4.2, ry: rnd(i + 702) * 1.2 - 0.6 + (rnd(i + 703) > 0.7 ? Math.PI : 0), pele: PELES[i % PELES.length], cor: CAMISAS[i % CAMISAS.length], braco: rnd(i + 704) > 0.75 ? -2.6 : 0 })), []);
  return <group>
    <Plano p={[0, Y + 0.002, (VIA.calcS + VIA.norte) / 2]} r={[-Math.PI / 2, 0, 0]} w={140} h={VIA.calcS - VIA.norte} cor="#fff" map={asfalto} />
    {[[VIA.sul, VIA.calcS], [VIA.norte, VIA.calcN]].map(([a, b], i) => <mesh key={i} position={[0, Y + 0.09, (a + b) / 2]} geometry={caixaGeo(140, 0.18, Math.abs(a - b), 4, 4)}><meshToonMaterial gradientMap={GRAD} map={TF.cimento()} /></mesh>)}
    {[...Array(14)].map((_, i) => <Bx key={i} p={[-60 + i * 9, Y + 0.01, (VIA.calcS + VIA.norte) / 2]} s={[3, 0.01, 0.12]} cor="#E8D890" />)}
    {/* lojas do lado norte (de frente para a rua) com letreiros de neon */}
    {LOJAS_N.map((l, i) => { const w = l.x1 - l.x0, cx = (l.x0 + l.x1) / 2; return <group key={i}>
      <Casa p={[cx, Y, VIA.calcN - 3]} w={w} h={l.h} d={6} cor={l.cor} noite={noite} i={i + 200} />
      <mesh position={[cx, Y + 1.3, VIA.calcN + 0.01]}><planeGeometry args={[w - 1, 2.6]} /><meshToonMaterial color={noite ? "#FFE2A8" : "#5A4A3A"} emissive={noite ? "#FFB860" : "#000"} emissiveIntensity={noite ? 0.6 : 0} /></mesh>
      <Placa p={[cx, Y + 3.1, VIA.calcN + 0.05]} w={w - 0.6} h={0.8} texto={l.nome} fundo={l.fundo} cor={l.letra} neon={noite} fonte={52} />
      <Bx p={[cx, Y + 2.75, VIA.calcN + 0.6]} r={[0.25, 0, 0]} s={[w - 0.4, 0.05, 1.3]} cor={["#C8102E", "#1E5AA8", "#F2C230", "#2E7D5B"][i % 4]} />{/* toldo */}
    </group>; })}
    {/* 1 bar com telão passando o jogo */}
    <group position={[0, Y, VIA.calcN + 0.4]}>
      <Bx p={[0, 3.6, 0]} s={[3.4, 2.1, 0.15]} cor="#111" /><TelaJogo p={[0, 3.6, 0.09]} w={3.2} h={1.9} placar={jogo.placar} tempo={jogo.tempo} />
      {[[-2, 1.2], [2.2, 1.6], [-4.2, 2.2]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cl p={[0, 0.74, 0]} r1={0.4} h={0.03} cor="#F2C230" /><Cl p={[0, 0.37, 0]} r1={0.03} h={0.74} cor="#F2C230" /><Bx p={[0.3, 0.2, 0.3]} s={[0.4, 0.4, 0.3]} cor="#C8102E" /></group>)}
    </group>
    {/* lojas do lado sul (o beco sai entre x 4 e 6) */}
    {LOJAS_S.map((l, i) => { const w = l.x1 - l.x0, cx = (l.x0 + l.x1) / 2; return <group key={i}>
      <Casa p={[cx, Y, VIA.sul + 3]} w={w} h={l.h} d={6} cor={l.cor} noite={noite} i={i + 220} />
      {l.nome && <Placa p={[cx, Y + 2.9, VIA.sul - 0.02]} ry={Math.PI} w={Math.min(w - 0.6, 4)} h={0.6} texto={l.nome} fundo="#F2EDE2" cor="#1A1A1A" fonte={48} neon={noite && i % 2 === 0} />}
      <PortaAco p={[cx - w / 4, Y + 0.18, VIA.sul - 0.01]} ry={Math.PI} w={w / 2 - 0.4} h={2.4} aberta={i % 2 ? 0.8 : 0} />
    </group>; })}
    {/* 13 bandeirões rubro-negros · 12 fiação densa */}
    {[-14, -2, 9, 18].map((x, i) => <mesh key={i} position={[x, Y + 5.2, (VIA.calcS + VIA.norte) / 2]} rotation={[0, 0, 0.02 * (i - 1.5)]} userData={{ semSombra: false }}><planeGeometry args={[3.2, 2.0]} /><meshToonMaterial gradientMap={GRAD} map={listrasFla(true)} side={THREE.DoubleSide} /></mesh>)}
    {[...Array(16)].map((_, i) => <Fio key={i} a={[-24 + i * 3.2, Y + 6.5 + rnd(i) * 1.5, VIA.calcN]} b={[-22 + i * 3.1 + rnd(i + 1) * 4, Y + 6 + rnd(i + 2) * 2, VIA.sul]} cai={0.6 + rnd(i + 3) * 0.6} cor="#121216" r={0.014} />)}
    {[-20, -6, 8, 22].map((x, i) => <group key={"p" + i}><Cl p={[x, Y + 4, VIA.calcN + 0.3]} r1={0.1} r2={0.14} h={8} cor="#9A968C" /><Luminaria p={[x, Y + 7.2, VIA.calcN + 0.4]} ry={0} acesa={noite} /></group>)}
    {/* 3 fila de mototáxis (colete laranja) · 22 Dudu e a moto 27 (encaixe) · 4 kombi e van */}
    {[8, 9.4, 10.8, 14, 15.4].map((x, i) => <group key={i} position={[x, Y + 0.18, VIA.calcS - 0.5]} rotation={[0, Math.PI / 2, 0]} scale={0.95}><Moto p={[0, 0, 0]} /></group>)}
    {[8.6, 10.2, 15].map((x, i) => <Figurante key={i} p={[x, Y + 0.18, VIA.calcS + 0.9]} ry={Math.PI} pele={PELES[i + 2]} cor="#FF7A00" />)}
    {[[-14, -8.2], [-8, -9.2]].map(([x], i) => <group key={i} position={[x, Y, VIA.calcS - 1.4]}>
      <mesh position={[0, 1.15, 0]} geometry={caixaGeo(4.4, 1.9, 1.8, 2, 2)}><meshToonMaterial gradientMap={GRAD} color={i ? "#F2F2EE" : "#E8E2C8"} /></mesh>
      <Bx p={[0, 1.55, 0.91]} s={[3.6, 0.6, 0.02]} cor="#2A3440" /><Bx p={[0, 0.5, 0]} s={[4.5, 0.25, 1.85]} cor={i ? "#3A6FB0" : "#C8102E"} />
      {[-1.5, 1.5].map((dx) => [-0.9, 0.9].map((dz) => <Cl key={dx + "" + dz} p={[dx, 0.33, dz]} r={[Math.PI / 2, 0, 0]} r1={0.33} h={0.2} cor="#1A1A1A" />))}
    </group>)}
    {/* 6 barraca de espetinho · 15 ambulante com isopor de sacolé · 7 camelô de camisas · 14 roda de pagode */}
    <group position={[-4.5, Y + 0.18, VIA.calcS + 0.8]}><Bx p={[0, 0.5, 0]} s={[1.2, 1.0, 0.6]} cor="#8A8E94" /><Bx p={[0, 1.02, 0]} s={[1.1, 0.04, 0.5]} cor="#E85A20" />
      {[...Array(6)].map((_, i) => <Cl key={i} p={[-0.4 + i * 0.16, 1.08, 0]} r={[Math.PI / 2, 0, 0]} r1={0.03} h={0.4} cor="#8A3A22" seg={6} />)}<Placa p={[0, 2.0, 0.32]} w={1.2} h={0.3} texto="ESPETINHO R$ 8" fundo="#F2C230" cor="#1A1A1A" fonte={56} /><Cl p={[0, 1.5, 0]} r1={0.02} h={1.2} cor="#8A8A90" /></group>
    <group position={[2.0, Y + 0.18, VIA.calcS + 0.9]}><Figurante p={[0, 0, 0]} ry={Math.PI} pele="#6B4423" cor="#F2F2F2" /><Bx p={[0.4, 0.35, -0.3]} s={[0.5, 0.4, 0.35]} cor="#F4F4F0" /></group>
    <group position={[-22, Y + 0.18, VIA.calcN + 0.6]}><Cl p={[-1, 1.0, 0]} r1={0.02} h={2} cor="#8A8A90" /><Cl p={[1, 1.0, 0]} r1={0.02} h={2} cor="#8A8A90" /><Cl p={[0, 1.95, 0]} r={[0, 0, Math.PI / 2]} r1={0.02} h={2} cor="#8A8A90" />
      {[...Array(6)].map((_, i) => <mesh key={i} position={[-0.8 + i * 0.32, 1.55, 0]}><planeGeometry args={[0.3, 0.75]} /><meshToonMaterial gradientMap={GRAD} color={i % 3 === 2 ? "#111" : "#fff"} map={i % 3 === 2 ? undefined : listrasFla()} side={THREE.DoubleSide} /></mesh>)}</group>
    <group position={[22, Y + 0.18, VIA.calcN + 1.2]}><Cl p={[0, 0.72, 0]} r1={0.5} h={0.03} cor="#F2F2F2" /><Cl p={[0, 0.36, 0]} r1={0.03} h={0.72} cor="#F2F2F2" />
      {[0, 1, 2, 3].map((k) => <Figurante key={k} p={[Math.cos(k * 1.57) * 0.85, 0, Math.sin(k * 1.57) * 0.85]} ry={-k * 1.57 - Math.PI / 2} pele={PELES[k + 3]} cor={CAMISAS[k]} sentado braco={k === 1 ? -1.2 : 0} />)}
      <Cl p={[0.1, 0.78, 0]} r1={0.12} h={0.05} cor="#C9A14A" /></group>
    {/* 2 multidão de camisas rubro-negras · 18 crianças correndo · 17 cachorros */}
    {multidao.map((m, i) => <Figurante key={i} p={[m.x, Y, m.z]} ry={m.ry} pele={m.pele} cor={m.cor} braco={m.braco} />)}
    {[[-6, VIA.norte + 2.6], [3.5, VIA.calcS - 0.6], [-11, VIA.norte + 3.8]].map(([x, z], i) => <Figurante key={"c" + i} p={[x, Y, z]} ry={i * 2} pele={PELES[i + 4]} escala={0.62} braco={-0.8} />)}
    {[[-9.5, VIA.calcS - 0.4], [16.5, VIA.norte + 0.8]].map(([x, z], i) => <group key={"d" + i} position={[x, Y + (i ? 0 : 0.18), z]} rotation={[0, i * 2.4 + 0.5, 0]}>
      <mesh position={[0, 0.35, 0]} scale={[0.4, 0.17, 0.16]}><sphereGeometry args={[1, 12, 8]} /><M cor={i ? "#2A2A2A" : "#C88A4A"} /></mesh><mesh position={[0.4, 0.5, 0]} scale={0.12}><sphereGeometry args={[1, 10, 8]} /><M cor={i ? "#2A2A2A" : "#C88A4A"} /></mesh>
      {[[-0.25, -0.08], [-0.25, 0.08], [0.25, -0.08], [0.25, 0.08]].map(([x2, z2], k) => <Cl key={k} p={[x2, 0.15, z2]} r1={0.03} h={0.3} cor={i ? "#2A2A2A" : "#C88A4A"} seg={5} />)}</group>)}
    {/* 19 orelhão antigo · 20 caixa eletrônico · 21 semáforo piscando · 16 passarela ao fundo */}
    <Orelhao p={[-17, Y + 0.18, VIA.calcS - 0.7]} ry={Math.PI} />
    <group position={[24.5, Y + 0.18, VIA.calcN + 0.5]}><Bx p={[0, 0.8, 0]} s={[0.7, 1.6, 0.6]} cor="#3A5A8A" /><Bx p={[0, 1.15, 0.31]} s={[0.4, 0.3, 0.02]} cor="#9FD0F0" /><Placa p={[0, 1.75, 0.31]} w={0.6} h={0.18} texto="24 HORAS" fundo="#F2C230" cor="#1A1A1A" fonte={60} /></group>
    <group position={[26, Y + 0.18, VIA.calcS - 0.6]}><Semaforo p={[0, 0, 0]} /></group>
    <group position={[52, Y, (VIA.calcS + VIA.norte) / 2]}>
      {[-1, 1].map((l) => <Bx key={l} p={[l * 0.2, 3.5, l * 11]} s={[1.2, 7, 1.2]} cor="#EDEDE8" />)}
      <mesh position={[0, 5.0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[11, 0.35, 8, 40, Math.PI]} /><M cor="#F4F4F0" /></mesh>
      <Bx p={[0, 6.4, 0]} s={[2.4, 0.3, 24]} cor="#E8E8E2" />
    </group>
    {noite && onde === "via" && <>
      <pointLight position={[0, Y + 3.2, VIA.calcN + 2.5]} intensity={8} distance={14} color="#FFD08A" decay={1.3} />
      <pointLight position={[-12, Y + 3, VIA.calcN + 2]} intensity={5} distance={12} color="#FF7AD0" decay={1.3} />
      <pointLight position={[12, Y + 3, VIA.calcS - 2]} intensity={5} distance={12} color="#FFC870" decay={1.3} />
      <pointLight position={[5, Y + 3, VIA.sul - 0.5]} intensity={4} distance={9} color="#FFC94A" decay={1.3} />
    </>}
  </group>;
};

// ---------- o morro (casas em volta), São Conrado, o mar e o Dois Irmãos ----------
const livre = (x: number, z: number, w: number, d: number) => {
  const sai = (a0: number, a1: number, b0: number, b1: number) => x + w / 2 > a0 && x - w / 2 < a1 && z + d / 2 > b0 && z - d / 2 < b1;
  return !(sai(-5.2, 4.2, -11.2, 3.8) || sai(-10.3, -4.9, -6.3, 2.3) || sai(-0.5, 12, -31, 4) || sai(-80, 80, -45, -29) || sai(3.8, 6.2, -32, 4));
};
export const MORRO = (() => {
  const casas: { p: V3; w: number; h: number; d: number; cor: string; i: number }[] = [];
  let i = 0;
  for (let z = 12; z > -128; z -= 5.4) for (let x = -58; x < 58; x += 5.2) {
    i++; const jx = (rnd(i + SEED) - 0.5) * 1.4, jz = (rnd(i + 1 + SEED) - 0.5) * 1.2, w = 3.6 + rnd(i + 2) * 1.8, d = 3.6 + rnd(i + 3) * 1.6;
    const cx = x + jx, cz = z + jz; if (!livre(cx, cz, w, d)) continue;
    const vista = Math.abs(cx) < 22 && cz < -5 && cz > -34;
    const andares = vista ? 1 : 1 + Math.floor(rnd(i + 4) * (z < -60 ? 2.2 : 3.2));
    casas.push({ p: [cx, chao(cz), cz], w, d, h: andares * 2.8, cor: CORES[Math.floor(rnd(i + 5) * CORES.length)], i });
  }
  return casas;
})();
const Longe = ({ noite, hora }: { noite: boolean; hora: Hora }) => {
  const silhueta = { dia: "#5E7A66", entardecer: "#3E2550", noite: "#0C1024", madrugada: "#2A3040" }[hora];
  const predio = (acesa: boolean) => tex("fav-predio-" + acesa, (c, w) => { c.fillStyle = acesa ? "#000" : "#D8D4CA"; c.fillRect(0, 0, w, w); for (let y = 4; y < w; y += 12) for (let x = 4; x < w; x += 10) { const r = rnd(x * 3 + y * 7); if (acesa) { if (r > 0.45) { c.fillStyle = r > 0.8 ? "#FFF0C0" : "#FFC870"; c.fillRect(x, y, 6, 7); } } else { c.fillStyle = r > 0.5 ? "#4A5868" : "#7A8898"; c.fillRect(x, y, 6, 7); } } }, [1, 1]);
  const mar = tex("fav-mar", (c, w) => { c.fillStyle = "#1E4A6E"; c.fillRect(0, 0, w, w); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${0.05 + rnd(i) * 0.12})`; c.fillRect(rnd(i + 1) * w, rnd(i + 2) * w, 6 + rnd(i + 3) * 14, 1.5); } }, [30, 30]);
  const verde = tex("fav-mata", (c, w) => { c.fillStyle = "#2E5A32"; c.fillRect(0, 0, w, w); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "70,110,60" : "20,40,25"},0.6)`; c.beginPath(); c.arc(rnd(i + 1) * w, rnd(i + 2) * w, 3 + rnd(i + 3) * 8, 0, 7); c.fill(); } }, [8, 8]);
  const predios = useMemo(() => [...Array(28)].map((_, i) => ({ x: -110 + i * 8.5 + rnd(i + 800) * 4, z: -215 - rnd(i + 801) * 40, h: 30 + rnd(i + 802) * 45, w: 10 + rnd(i + 803) * 6 })), []);
  const pedra = (sx: number, sy: number) => useMemo(() => new THREE.LatheGeometry([...Array(14)].map((_, k) => { const t = k / 13; return new THREE.Vector2(Math.max(0.01, Math.cos(t * Math.PI / 2) ** 0.55 * sx * (1 - 0.25 * t)), t * sy); }), 24), []);
  const g1 = pedra(55, 150), g2 = pedra(45, 125);
  return <group>
    {/* chão do morro (encosta) e mata abaixo das casas */}
    <mesh geometry={useMemo(() => { const g = new THREE.PlaneGeometry(320, 230, 1, 80); g.rotateX(-Math.PI / 2); const pos = g.attributes.position as THREE.BufferAttribute; for (let k = 0; k < pos.count; k++) { const z = pos.getZ(k) - 95; pos.setZ(k, z); pos.setY(k, chao(z) - 0.05); } g.computeVertexNormals(); return g; }, [])}>
      <meshToonMaterial gradientMap={GRAD} map={verde} /></mesh>
    {predios.map((p, i) => <mesh key={i} position={[p.x, -62 + p.h / 2, p.z]} geometry={caixaGeo(p.w, p.h, p.w, 10, 10)}>
      <meshToonMaterial gradientMap={GRAD} map={predio(false)} emissiveMap={noite ? predio(true) : null} emissive={noite ? "#FFC060" : "#000"} emissiveIntensity={noite ? 1.1 : 0} /></mesh>)}
    <Plano p={[0, -62.3, -420]} r={[-Math.PI / 2, 0, 0]} w={1400} h={500} cor="#fff" map={mar} />
    <Plano p={[0, -62.1, -262]} r={[-Math.PI / 2, 0, 0]} w={500} h={16} cor="#E8D8B0" />{/* praia */}
    {/* Morro Dois Irmãos: silhueta na cor da hora (sem névoa, para recortar no céu) */}
    <mesh position={[-135, -62, -310]} geometry={g1}><meshBasicMaterial color={silhueta} fog={false} /></mesh>
    <mesh position={[-60, -62, -320]} geometry={g2}><meshBasicMaterial color={silhueta} fog={false} /></mesh>
  </group>;
};

const Morro = ({ noite, onde }: { noite: boolean; onde: Onde }) => <>
  {MORRO.map((c) => <Casa key={c.i} p={c.p} w={c.w} h={c.h} d={c.d} cor={c.cor} noite={noite} i={c.i} detalhe={onde === "mapa" || c.p[2] > -70} />)}
  {/* casas fixas perto: a da laje em frente (oeste) e a do Pipoca (norte, mais baixa) */}
  <Casa p={[-7.6, 0.2, -2]} w={5.2} h={2.8} d={8.4} cor="#D9CBB0" noite={noite} i={901} detalhe={false} />
  <Casa p={[0.5, 0, -8.6]} w={7.4} h={2.2} d={5} cor="#2E7D5B" noite={noite} i={902} detalhe={false} />
</>;

/** Lajes vizinhas com gente vendo o jogo (figurantes) + parapeitos das casas fixas. */
const Vizinhos = ({ noite }: { noite: boolean }) => <group>
  {/* parapeito da laje em frente (y 3,0) e da laje do Pipoca (y 2,2) */}
  {[[-10.2, -6.2, 5.2, 0.16], [-5.0, -2, 0.16, 8.4], [-10.2, 2.2, 5.2, 0.16]].map(([x, z, w, d], i) => <mesh key={i} position={[x + (w > 1 ? w / 2 : 0), 3.0 + 0.4, z]} geometry={caixaGeo(w, 0.8, d, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={tijolo(0.3, "viz")} /></mesh>)}
  {[[-3.2, -11.1, 7.4, 0.16], [4.2, -8.6, 0.16, 5]].map(([x, z, w, d], i) => <mesh key={"p" + i} position={[x + (w > 1 ? w / 2 : 0), 2.2 + 0.4, z]} geometry={caixaGeo(w, 0.8, d, 2, 2)}><meshToonMaterial gradientMap={GRAD} map={tijolo(0.3, "viz2")} /></mesh>)}
  <group position={[-8.6, 3.0, -4.6]}><Cl p={[0, 0.5, 0]} r1={0.6} r2={0.52} h={1.0} cor="#2F6FB5" seg={14} /><Cl p={[0, 1.04, 0]} r1={0.63} h={0.08} cor="#2A62A0" seg={14} /></group>
  <Varal a={[-9.8, 4.6, 1.5]} b={[-9.8, 4.6, -3.0]} roupas={["#C2185B", "#F2F2F2", "#F2C230", "#2F6FB5", "#F2EDE2"]} />
  {/* gente nas lajes do leste (do outro lado do beco), de frente para o jogo */}
  {[[8.2, 5.6, 0.6], [9.0, 5.6, -0.4], [10.0, 5.6, 0.2], [8.5, 2.8, -4.5], [9.6, 2.8, -4.0], [8.4, 5.6, -8.5], [9.5, 5.6, -9.2]].map(([x, y, z], i) => <group key={i}>
    <Cadeira p={[x, y, z]} ry={-Math.PI / 2 + (rnd(i) - 0.5)} cor={i % 2 ? "#F2F2EA" : "#C8102E"} />
    <Figurante p={[x, y, z]} ry={-Math.PI / 2 + (rnd(i) - 0.5)} pele={PELES[i % PELES.length]} cor={CAMISAS[i % CAMISAS.length]} sentado braco={i === 2 ? -2.4 : 0} /></group>)}
  {[[-7, 3.0, -4.2], [-8.4, 3.0, 0.8]].map(([x, y, z], i) => <Figurante key={"o" + i} p={[x, y, z]} ry={Math.PI / 2} pele={PELES[i + 5]} cor={CAMISAS[i + 2]} />)}
  {noite && <pointLight position={[9, 7.5, -3]} intensity={3} distance={9} color="#FFD49A" decay={1.4} />}
</group>;

/** Caminho do plano-sequência, desenhado por cima de tudo (só para o mapa de aprovação). */
export const ROTA_PONTOS: V3[] = [[-1.6, 0.4, 0.4], [-0.4, 0.4, 2.5], [0.9, 0.4, 3.3], [0.9, 3.2, 2.0], [0.6, 3.2, -1.2], [2.6, 3.2, -0.6], [4.5, 3.2, -0.7], [4.5, 0.4, -4.9], [5, 0.4, -10], [5, 0.4, -14], [5, -5.6, -30.5], [0, -5.6, -34.5], [-8, -5.6, -34.5]];
const Rota = () => {
  const curva = useMemo(() => new THREE.CatmullRomCurve3(ROTA_PONTOS.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.05), []);
  return <group renderOrder={20}>
    <mesh renderOrder={20} userData={{ sem: true }}><tubeGeometry args={[curva, 220, 0.28, 8]} /><meshBasicMaterial color="#FFD400" depthTest={false} transparent opacity={0.95} fog={false} /></mesh>
    {[0.08, 0.2, 0.33, 0.45, 0.58, 0.72, 0.86, 0.97].map((u) => { const p = curva.getPointAt(u), d = curva.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      return <mesh key={u} position={p} quaternion={q} renderOrder={21} userData={{ sem: true }}><coneGeometry args={[0.75, 1.3, 10]} /><meshBasicMaterial color="#FF3A1A" depthTest={false} transparent fog={false} /></mesh>; })}
  </group>;
};
export type FavelaProps = { hora: Hora; onde?: Onde; t?: number; xis?: number; vidro?: string; caixaFurada?: boolean; jogo?: { placar: string; tempo: string }; fogos?: number; pipas?: boolean; mapa?: boolean; rota?: boolean; porta?: number };
/** A favela inteira, num mundo só. Para animar, passe `t` (segundos) e mude só as camadas. */
export const Favela = ({ hora, onde = "laje", t = 0, xis = 0, vidro, caixaFurada, jogo = { placar: "0 × 0", tempo: "0'" }, fogos = 0, pipas, mapa, rota, porta }: FavelaProps) => {
  const noite = hora === "noite" || hora === "madrugada";
  return <group>
    <Quarto xis={xis} vidro={vidro} hora={hora} porta={porta} />
    <CasaMoises mapa={mapa} />
    <Laje hora={hora} t={t} caixaFurada={caixaFurada} jogo={jogo} />
    <Vizinhos noite={noite} />
    <Beco hora={hora} onde={onde} t={fogos} />
    <ViaApia hora={hora} onde={onde} t={t} jogo={jogo} />
    <Morro noite={noite} onde={mapa ? "mapa" : onde} />
    <Longe noite={noite} hora={hora} />
    {(pipas ?? !noite) && <Pipas t={t} />}
    {fogos > 0 && <Fogos t={fogos} />}
    {rota && <Rota />}
  </group>;
};
