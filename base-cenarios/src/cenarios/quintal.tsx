// QUINTAL + TELHADO (base fixa): os fundos da casa. Metros. Chão em y = 0. Câmera: yaw 0 = olhando para −z (o fundo do quintal).
// Casa: x −6…6 · z 0,5…8, paredes de 2,8, telhado colonial de duas águas (cumeeira em z 4,25, y 4,4). Porta da cozinha em x 0, janela em x −3.
// Quintal: x −6…6 · z 0,5…−14, muro de 2,2 com cacos de vidro; portão de ferro no muro da direita (z −3).
// Edícula no fundo à esquerda (x −6…−2,4 · z −14…−10,5). Pé de manga em (−3,2; −6). Varal em z −5 (x 1…5). Horta, churrasqueira, casinha do cachorro.
// Escada de pedreiro encostada na casa (x 3,2) até o beiral: o telhado também é cenário. Vizinhos dos três lados e rua com postes atrás do muro.
import React from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { Bx, Cl, Parede, Plano, Porta } from "./casa-pecas";
import { tex, pontilhado } from "./acabamento";
import { Chuva, Clima, Encaixe, Hora, M, V3 } from "./pecas-base";
import { CasaVizinha, Fio, PosteSimples, TF, Telhado, noiteDe } from "./fora-pecas";

export const OLHOS: Record<string, V3> = {
  porta_cozinha: [0, 1.6, 0.1], meio: [0.5, 1.6, -6], escada: [3.2, 2.3, -0.8], telhado: [1.5, 5.0, 2.0],
};
export const ALVOS: Record<string, V3> = { fundo: [-0.5, 1.9, -12], edicula: [-4.2, 1.2, -10.5], varal: [3, 1.5, -5], muro_fundo: [0, 2.2, -14], manga: [-3.2, 3, -6] };
export const ENCAIXES: Record<string, Encaixe> = {
  telhado: { p: [1, 3.6, 2.4], ry: 0, nota: "em cima do telhado: quem foi levado, algo andando nas telhas" },
  topo_do_muro: { p: [-1, 2.25, -14], ry: 0, nota: "em cima do muro do fundo: algo espiando" },
  lencol: { p: [2.5, 0, -5.5], ry: 0, nota: "atrás do lençol do varal: silhueta" },
  porta_edicula: { p: [-4.2, 0, -10.2], ry: 0, nota: "porta da edícula: entreaberta, luz, batida" },
  portao: { p: [6.4, 0, -3], ry: -Math.PI / 2, nota: "portão de ferro: alguém do lado de fora" },
  pe_de_manga: { p: [-3.2, 3.8, -6], ry: 0, nota: "nos galhos do pé de manga: algo agachado" },
  casinha: { p: [-4.6, 0, -7.8], ry: Math.PI / 2, nota: "casinha do cachorro: vazia, corrente arrebentada" },
  escada: { p: [3.2, 0, -1.4], ry: 0, nota: "pé da escada de pedreiro" },
  porta_cozinha: { p: [0, 0, 0.3], ry: Math.PI, nota: "porta da cozinha: quem chama de dentro, luz" },
  horta: { p: [2.5, 0, -11.9], ry: 0, nota: "horta: terra mexida, objeto enterrado" },
};
export const SOM: Record<Hora, string> = {
  dia: "cachorro, vizinhos ao longe, rádio, passarinho no pé de manga",
  entardecer: "cigarras, criança brincando na rua, panela",
  noite: "grilos, cachorro latindo longe, o varal rangendo, a lâmpada zumbindo",
  madrugada: "silêncio, a caixa d'água, um gato no telhado",
};

const H = 2.8, MURO = 2.2;
const tijolo = () => tex("tijolo", (c, w) => { c.fillStyle = "#8A4A30"; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 32) { const o = (y / 16) % 2 ? 16 : 0; c.fillStyle = `rgb(${150 + rnd(x + y) * 40},${70 + rnd(x + y + 1) * 20},${45})`; c.fillRect(x + o + 1, y + 1, 30, 14); c.fillRect(x + o - w + 1, y + 1, 30, 14); } pontilhado(c, w, 400, "rgba(0,0,0,0.15)", 2); }, [2, 2]);

// ---------- muro ----------
const Muro = ({ de, ate, gap }: { de: [number, number]; ate: [number, number]; gap?: [number, number] }) => {
  const L = Math.hypot(ate[0] - de[0], ate[1] - de[1]), ang = Math.atan2(-(ate[1] - de[1]), ate[0] - de[0]);
  const trechos: [number, number][] = gap ? [[0, gap[0]], [gap[1], L]] : [[0, L]];
  return <group position={[de[0], 0, de[1]]} rotation={[0, ang, 0]}>
    {trechos.map(([a, b]) => <group key={a}>
      <mesh position={[(a + b) / 2, MURO / 2, 0]}><boxGeometry args={[b - a, MURO, 0.16]} /><M cor="#fff" map={TF.reboco("#B4AC9C")} /></mesh>
      {[...Array(Math.floor((b - a) / 0.22))].map((_, i) => <mesh key={i} position={[a + 0.1 + i * 0.22, MURO + 0.06, (rnd(i + a) - 0.5) * 0.08]} rotation={[rnd(i) * 0.8, rnd(i + 2) * 3, rnd(i + 4) * 0.6]} userData={{ semSombra: true }}><tetrahedronGeometry args={[0.07 + rnd(i + 9) * 0.05]} /><meshToonMaterial color={["#2E6A3A", "#6A4A20", "#BFD8D0"][i % 3]} transparent opacity={0.85} /></mesh>)}{/* cacos de vidro */}
    </group>)}
  </group>;
};

// ---------- coisas do quintal ----------
const PeDeManga = ({ mapa }: { mapa?: boolean }) => (
  <group position={[-3.2, 0, -6]}>
    <Cl p={[0, 1.3, 0]} r1={0.22} r2={0.34} h={2.6} cor="#5A3E2A" seg={10} />
    {[[0.9, 0.5, 0.6], [-0.8, 0.4, -0.7], [0.2, -0.9, 0.5], [-0.3, 0.8, -0.4]].map(([x, z, a], i) => <mesh key={i} position={[x * 0.6, 2.9, z * 0.6]} rotation={[z * a, 0, -x * a]}><cylinderGeometry args={[0.09, 0.15, 1.6, 8]} /><M cor="#5A3E2A" /></mesh>)}
    {!mapa && [[0, 4.4, 0, 1.9], [1.5, 3.9, 0.6, 1.4], [-1.5, 4.0, -0.4, 1.5], [0.4, 3.8, -1.5, 1.3], [-0.5, 3.7, 1.5, 1.3], [0.8, 5.2, -0.3, 1.2], [-0.9, 5.0, 0.4, 1.1]].map(([x, y, z, r], i) =>
      <mesh key={"c" + i} position={[x, y, z]}><icosahedronGeometry args={[r, 1]} /><M cor={["#2A5A32", "#2F6638", "#24502C", "#33703C"][i % 4]} /></mesh>)}
    {!mapa && [...Array(14)].map((_, i) => { const a = rnd(i) * 6.28, r = 1.3 + rnd(i + 3) * 0.9; return <mesh key={"m" + i} position={[Math.cos(a) * r, 3.0 + rnd(i + 5) * 0.8, Math.sin(a) * r]} scale={[0.8, 1, 0.8]}><sphereGeometry args={[0.07, 8, 6]} /><M cor={rnd(i + 7) > 0.5 ? "#E8A030" : "#8AB040"} /></mesh>; })}{/* mangas */}
    <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.8, 24]} /><M cor="#fff" map={TF.terra()} /></mesh>
    {[...Array(5)].map((_, i) => <mesh key={"f" + i} position={[Math.cos(i * 1.7) * 1.1, 0.03, Math.sin(i * 1.7) * 1.1]} scale={[0.8, 0.6, 1]}><sphereGeometry args={[0.06, 8, 6]} /><M cor="#C87A28" /></mesh>)}{/* mangas caídas */}
  </group>
);
const Varal = ({ vento = 0 }: { vento?: number }) => {
  const roupas: [number, number, number, number, string][] = [[1.6, -4.7, 0.5, 0.6, "#3A6FA8"], [2.2, -4.7, 0.35, 0.5, "#F4F1EA"], [3.8, -4.7, 0.45, 0.7, "#C24A3A"], [4.4, -4.7, 0.3, 0.35, "#F2C230"], [1.8, -5.3, 0.4, 0.75, "#2A3550"], [3.4, -5.3, 0.5, 0.55, "#E8A0B0"], [4.3, -5.3, 0.35, 0.4, "#8AB858"]];
  return <group>
    {[1, 5].map((x) => <group key={x}><Cl p={[x, 1.05, -5]} r1={0.04} h={2.1} cor="#7A6A5A" /><Bx p={[x, 2.05, -5]} s={[0.06, 0.06, 0.9]} cor="#7A6A5A" /></group>)}
    {[-4.7, -5.0, -5.3].map((z) => <Fio key={z} a={[1, 2.0, z]} b={[5, 2.0, z]} cai={0.08} cor="#D8D4CC" r={0.006} />)}
    {roupas.map(([x, z, w, h, cor], i) => <mesh key={i} position={[x, 1.95 - h / 2, z]} rotation={[vento * (0.3 + rnd(i) * 0.3), 0, 0]}><planeGeometry args={[w, h]} /><M cor={cor} lado={THREE.DoubleSide} /></mesh>)}
    <group position={[2.6, 1.97, -5.0]} rotation={[vento * 0.35, 0, 0]}><mesh position={[0, -0.7, 0]}><planeGeometry args={[1.5, 1.4, 6, 1]} /><M cor="#F4F2EA" lado={THREE.DoubleSide} /></mesh></group>{/* lençol */}
    {[...Array(10)].map((_, i) => <Bx key={"p" + i} p={[1.4 + i * 0.36, 1.98, [-4.7, -5.3, -5.0][i % 3]]} s={[0.015, 0.06, 0.02]} cor={["#E8556B", "#5AA0C8", "#F2C230"][i % 3]} />)}{/* prendedores */}
  </group>;
};
const Tanque = () => (
  <group position={[4.6, 0, 0.15]}>
    <Bx p={[0, 0.4, 0]} s={[0.12, 0.8, 0.12]} cor="#B8B4AA" />
    <Bx p={[0, 0.86, 0]} s={[0.7, 0.2, 0.55]} cor="#C8C4BA" /><Bx p={[0, 0.88, -0.03]} s={[0.6, 0.17, 0.42]} cor="#8A8A84" />
    <Cl p={[0.2, 1.2, 0.27]} r={[Math.PI / 2, 0, 0]} r1={0.015} h={0.12} cor="#C8CCD0" />
    <mesh position={[-0.6, 1.0, 0.3]} rotation={[0, 0, 0]}><torusGeometry args={[0.22, 0.025, 6, 20]} /><M cor="#2F8A4A" /></mesh>{/* mangueira enrolada */}
    <mesh position={[-0.9, 0.03, -0.6]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.025, 6, 22]} /><M cor="#2F8A4A" /></mesh>
    <Cl p={[0.65, 0.15, -0.5]} r1={0.16} r2={0.13} h={0.3} cor="#C24A3A" />{/* balde */}
    <group position={[-0.35, 0, 0.0]} rotation={[0.2, 0, 0.1]}><Cl p={[0, 0.7, 0]} r1={0.015} h={1.3} cor="#C8A06A" /><Bx p={[0, 0.06, 0]} s={[0.3, 0.1, 0.08]} cor="#2A6AA8" /></group>{/* vassoura */}
  </group>
);
const CadeiraPlastico = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.42, 0]} s={[0.44, 0.04, 0.42]} cor="#F2F0EA" />
    {[[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.2, z]} r1={0.025} r2={0.035} h={0.42} cor="#ECEAE2" />)}
    <Bx p={[0, 0.72, -0.2]} r={[-0.15, 0, 0]} s={[0.44, 0.5, 0.04]} cor="#F2F0EA" />
    {[-1, 1].map((l) => <Bx key={l} p={[l * 0.22, 0.6, 0]} s={[0.04, 0.04, 0.4]} cor="#F2F0EA" />)}
  </group>
);
const Churrasqueira = () => (
  <group position={[4.9, 0, -13.3]}>
    <Bx p={[0, 0.5, 0]} s={[1.4, 1.0, 0.8]} cor="#fff" map={tijolo()} />
    <Bx p={[0, 1.2, -0.1]} s={[1.0, 0.4, 0.55]} cor="#2A2420" /><Bx p={[0, 1.0, 0.05]} s={[1.4, 0.05, 0.85]} cor="#8A8680" />
    <Bx p={[0, 1.6, -0.15]} s={[1.3, 0.4, 0.55]} cor="#fff" map={tijolo()} /><Bx p={[0, 2.4, -0.2]} s={[0.4, 1.4, 0.4]} cor="#fff" map={tijolo()} />{/* chaminé */}
    {[-0.3, 0, 0.3].map((x) => <Cl key={x} p={[x, 1.08, 0.1]} r={[Math.PI / 2, 0, 0]} r1={0.008} h={0.7} cor="#9A9AA0" seg={5} />)}{/* espetos */}
  </group>
);
const Casinha = () => (
  <group position={[-5.3, 0, -7.8]} rotation={[0, Math.PI / 2, 0]}>
    <Bx p={[0, 0.35, 0]} s={[0.8, 0.7, 0.9]} cor="#A86A3A" map={tex("casinha-tabua", (c, w) => { c.fillStyle = "#A86A3A"; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 28) { c.fillStyle = "rgba(40,20,10,0.4)"; c.fillRect(0, y, w, 3); } })} />
    <mesh position={[0, 0.3, 0.452]}><circleGeometry args={[0.22, 20, 0, Math.PI]} /><meshBasicMaterial color="#0E0A08" /></mesh>
    <mesh position={[0, 0.3, 0.452]} rotation={[0, 0, Math.PI]}><planeGeometry args={[0.44, 0.3]} /><meshBasicMaterial color="#0E0A08" /></mesh>{/* porta */}
    {[-1, 1].map((l) => <mesh key={l} position={[l * 0.24, 0.88, 0]} rotation={[0, 0, -l * 0.7]}><boxGeometry args={[0.62, 0.04, 1.05]} /><M cor="#5A3A24" /></mesh>)}
    {[...Array(8)].map((_, i) => <mesh key={"e" + i} position={[0.1 + i * 0.13, 0.03, 0.55 + Math.sin(i) * 0.06]} rotation={[Math.PI / 2, 0, i % 2 ? 0 : Math.PI / 2]}><torusGeometry args={[0.03, 0.008, 4, 8]} /><M cor="#8A8A90" /></mesh>)}{/* corrente */}
    <Cl p={[-0.3, 0.03, 0.75]} r1={0.1} r2={0.08} h={0.06} cor="#C24A3A" />{/* tigela */}
  </group>
);
const Horta = () => (
  <group position={[2.5, 0, -11.9]}>
    <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3, 1.6]} /><M cor="#fff" map={TF.terra()} /></mesh>
    {[...Array(26)].map((_, i) => { const x = -1.45 + (i % 13) * 0.24, z = i < 13 ? -0.8 : 0.8; return <Cl key={i} p={[x, 0.11, z]} r1={0.045} h={0.22} cor="#9AD0B0" />; })}{/* garrafas pet */}
    {[...Array(12)].map((_, i) => <mesh key={"v" + i} position={[-1.2 + (i % 6) * 0.48, 0.2, -0.35 + Math.floor(i / 6) * 0.7]} scale={[1, 0.7, 1]}><icosahedronGeometry args={[0.17, 0]} /><M cor={i % 3 ? "#4E8A3A" : "#6AA848"} /></mesh>)}
    <Cl p={[1.2, 0.5, 0.3]} r1={0.012} h={1.0} cor="#C8A06A" /><mesh position={[1.2, 0.9, 0.31]}><planeGeometry args={[0.3, 0.2]} /><M cor="#C24A3A" lado={THREE.DoubleSide} /></mesh>{/* espantalho de pano */}
  </group>
);
const Carrinho = () => (
  <group position={[4.2, 0, -9.3]} rotation={[0, 0.6, 0]}>
    <mesh position={[0, 0.5, 0]} rotation={[0.1, 0, 0]}><cylinderGeometry args={[0.38, 0.25, 0.3, 4, 1, true]} /><M cor="#6A7A70" lado={THREE.DoubleSide} /></mesh>
    <Cl p={[0, 0.2, 0.55]} r={[0, 0, Math.PI / 2]} r1={0.18} h={0.08} cor="#1A1A1E" />
    {[-0.18, 0.18].map((x) => <Cl key={x} p={[x, 0.45, -0.35]} r={[1.3, 0, 0]} r1={0.015} h={1.0} cor="#C24A3A" />)}
    {/* entulho ao lado */}
    {[...Array(10)].map((_, i) => <Bx key={i} p={[0.9 + rnd(i) * 0.6, 0.06 + (i % 3) * 0.08, -0.3 + rnd(i + 2) * 0.6]} r={[rnd(i + 4), rnd(i + 5) * 3, 0]} s={[0.2, 0.08, 0.1]} cor={i % 2 ? "#8A4A30" : "#A8A49A"} />)}
  </group>
);
const Escada = () => (
  <group position={[3.2, 0, -1.3]} rotation={[0.5, 0, 0]}>
    {[-0.22, 0.22].map((x) => <Bx key={x} p={[x, 1.68, 0]} s={[0.06, 3.36, 0.06]} cor="#B08A5A" />)}
    {[...Array(11)].map((_, i) => <Bx key={i} p={[0, 0.25 + i * 0.3, 0]} s={[0.44, 0.04, 0.05]} cor="#9A7A4A" />)}
  </group>
);

/** O quintal com a casa, o telhado e os vizinhos. `lampada` = a lâmpada do fio (padrão: noite). `mapa` tira a copa e o telhado da casa. */
export const Quintal = ({ hora, clima = "limpo", lampada, t = 0, mapa }: { hora: Hora; clima?: Clima; lampada?: boolean; t?: number; mapa?: boolean }) => {
  const noite = noiteDe(hora), acesa = lampada ?? (hora === "noite" || hora === "entardecer");
  const vento = clima === "vento" ? 1 + Math.sin(t * 3) * 0.4 : 0;
  return <group>
    {/* chão */}
    <mesh position={[0, -0.01, -6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><M cor="#fff" map={TF.grama()} /></mesh>
    <Plano p={[0, 0.002, -6.75]} r={[-Math.PI / 2, 0, 0]} w={12} h={14.5} cor="#fff" map={TF.cimento()} />
    <mesh position={[0, 0.003, -16.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 3.6]} /><M cor="#4A4A50" /></mesh>{/* rua de trás */}
    {/* casa */}
    <Parede de={[6, 0.5]} ate={[-6, 0.5]} H={H} cor="#E8D8B0" vaos={[{ u: 6, w: 1.0, y0: 0, h: 2.12 }, { u: 9, w: 1.2, y0: 1.0, h: 1.1 }]} />
    {[-6, 6].map((x) => <Parede key={x} de={[x, x < 0 ? 0.5 : 8]} ate={[x, x < 0 ? 8 : 0.5]} H={H} cor="#E8D8B0" />)}
    <Porta p={[0, 0, 0.5]} ry={Math.PI} aberta={-0.5} cor="#5A7A9A" />
    <mesh position={[0, 1.2, 1.4]} rotation={[0, Math.PI, 0]} userData={{ semSombra: true }}><planeGeometry args={[2, 2.6]} /><meshBasicMaterial color={noite ? "#FFD9A0" : "#8A7A60"} /></mesh>{/* a cozinha lá dentro */}
    <mesh position={[-3, 1.55, 1.2]} rotation={[0, Math.PI, 0]} userData={{ semSombra: true }}><planeGeometry args={[1.4, 1.2]} /><meshBasicMaterial color={noite ? "#3A3020" : "#5A5040"} /></mesh>
    <group position={[-3, 1.55, 0.45]}>{[-0.35, 0, 0.35].map((x) => <Cl key={x} p={[x, 0, 0]} r1={0.012} h={1.1} cor="#2A2A2E" seg={6} />)}{[-0.62, 0.62].map((x) => <Bx key={"b" + x} p={[x, 0, 0]} s={[0.06, 1.16, 0.1]} cor="#E8E2D0" />)}</group>{/* grade da janela */}
    {!mapa && <Telhado x0={-6} x1={6} z0={0.5} z1={8} y0={H} alto={1.6} />}
    {!mapa && <group>
      <Bx p={[0, H - 0.05, 0.12]} s={[12.7, 0.1, 0.12]} cor="#9A9AA0" />{/* calha */}
      <group position={[-2, 4.4, 4.25]}><Cl p={[0, 0.8, 0]} r1={0.02} h={1.6} cor="#9A9AA0" />{[0, 1, 2, 3].map((i) => <Bx key={i} p={[0, 1.2 + i * 0.12, 0]} s={[0.03, 0.03, 1.0 - i * 0.18]} cor="#9A9AA0" />)}</group>{/* antena */}
      <group position={[3.5, 4.1, 5.5]}><Cl p={[0, 0.5, 0]} r1={0.7} r2={0.62} h={1.0} cor="#2E6BC8" /><Cl p={[0, 1.08, 0]} r1={0.72} r2={0.25} h={0.2} cor="#2558A8" /></group>{/* caixa d'água */}
      <Fio a={[-2, 5.8, 4.25]} b={[-8, 6.4, -16.5]} cai={0.8} />
    </group>}
    <Escada />
    {/* muros e portão */}
    <Muro de={[-6, 0.5]} ate={[-6, -14]} />
    <Muro de={[6, -14]} ate={[6, 0.5]} gap={[10.4, 11.6]} />
    <Muro de={[-6, -14]} ate={[6, -14]} />
    <group position={[6, 0, -3]}>{[...Array(11)].map((_, i) => <Cl key={i} p={[0, 1.0, -0.55 + i * 0.11]} r1={0.012} h={2.0} cor="#2A2A2E" seg={6} />)}{[0.1, 1.0, 1.95].map((y) => <Bx key={y} p={[0, y, 0]} s={[0.04, 0.05, 1.2]} cor="#2A2A2E" />)}<Bx p={[0.05, 1.0, 0.5]} s={[0.06, 0.12, 0.04]} cor="#5A5A60" /></group>
    {/* edícula */}
    <group>
      <mesh position={[-4.2, 1.25, -12.25]}><boxGeometry args={[3.6, 2.5, 3.5]} /><M cor="#fff" map={TF.reboco("#D8D0BC")} /></mesh>
      <Porta p={[-4.2, 0, -10.5]} ry={0} cor="#6A4A2A" />
      <Bx p={[-2.95, 1.55, -10.48]} s={[0.8, 0.7, 0.04]} cor="#2A2E3A" />
      <Telhado x0={-6} x1={-2.4} z0={-14} z1={-10.5} y0={2.5} alto={0.8} beiral={0.3} />
    </group>
    <PeDeManga mapa={mapa} />
    <Varal vento={vento} />
    <Tanque />
    <CadeiraPlastico p={[0.55, 0, -2.6]} ry={0.5} />
    <CadeiraPlastico p={[-0.45, 0, -3.1]} ry={-0.3} />
    <Churrasqueira />
    <Casinha />
    <Horta />
    <Carrinho />
    {/* lâmpada pendurada no fio, da casa até o pé de manga */}
    <Fio a={[0.8, 2.6, 0.5]} b={[-2.4, 3.3, -5.4]} cai={0.5} />
    <group position={[-0.8, 2.48, -2.45]}>
      <Cl p={[0, 0.12, 0]} r1={0.012} h={0.25} cor="#141418" />
      <mesh userData={{ semSombra: true }}><sphereGeometry args={[0.06, 12, 10]} /><meshToonMaterial color="#FFF2D0" emissive="#FFD890" emissiveIntensity={acesa ? 1.6 : 0} /></mesh>
      {acesa && <pointLight color="#FFD08A" intensity={7} distance={14} decay={1.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
    </group>
    {noite && <pointLight position={[0, 1.6, 0]} color="#FFD9A0" intensity={1.4} distance={5} decay={1.6} />}{/* luz da porta da cozinha */}
    {/* vizinhos e rua de trás */}
    <CasaVizinha p={[-11, 0, -3]} w={8} d={6} cor="#C8B89A" ry={Math.PI / 2} acesa={noite} />
    <CasaVizinha p={[-11, 0, -12]} w={7} d={6} cor="#A8B8C0" telha="#8A4A34" ry={Math.PI / 2} />
    <CasaVizinha p={[11, 0, -1]} w={8} d={6} cor="#D8C0A8" ry={-Math.PI / 2} />
    <CasaVizinha p={[11, 0, -11]} w={8} d={6} h={5.4} cor="#B8A890" telha="#7A3A2A" ry={-Math.PI / 2} acesa={noite} />
    <CasaVizinha p={[-4, 0, -22]} w={8} d={7} cor="#C0A890" acesa={noite} />
    <CasaVizinha p={[5, 0, -22]} w={8} d={7} h={5.4} cor="#9AA890" telha="#8A4A34" />
    <CasaVizinha p={[14, 0, -21]} w={7} d={6} cor="#D0B8A0" />
    {[-12, -2, 8, 18].map((x) => <PosteSimples key={x} p={[x, 0, -15.2]} aceso={noite} />)}
    {[-12, -2, 8].map((x) => <Fio key={"f" + x} a={[x, 7.1, -15.2]} b={[x + 10, 7.1, -15.2]} cai={0.5} />)}
    {clima === "chuva" && <Chuva centro={[0, 6, -6]} t={t} caixa={[16, 12, 18]} />}
  </group>;
};
