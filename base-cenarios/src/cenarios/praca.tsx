// PRAÇA DE CIDADE PEQUENA (base fixa): praça central com coreto, chafariz, igreja matriz e prefeitura. Metros. Câmera: yaw 0 = olhando para −z (a igreja).
// Praça: x −15…15 · z 0…−30, calçada de pedra portuguesa em ondas. Ruas de 8 m em volta; casario colonial de dois andares nos lados.
// Coreto no centro (0; −15). Chafariz em (0; −25). Igreja matriz no lado norte (fachada em z −40, torre central, escadaria de z −36 a −40),
// cruzeiro em (0; −34). Prefeitura com relógio no lado leste (fachada em x 22). Figueira grande (−9; −22), ipê amarelo (9; −8).
// Camadas: hora, clima, estado (normal, festa com bandeirinhas e barracas, natal com luzes, abandonada com lodo e água).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, usePlaca } from "./pecas";
import { tex } from "./acabamento";
import { Chuva, Clima, Encaixe, Hora, M, V3 } from "./pecas-base";
import { CasaVizinha, Fio, Telhado, TF, noiteDe } from "./fora-pecas";
import { Bx, Cl, Orelhao } from "./bairro";

export const OLHOS: Record<string, V3> = { meio: [-5.5, 1.6, 2], banco: [6.2, 1.15, -12], escadaria: [3.6, 3.1, -37], coreto: [0, 2.6, -15] };
export const ALVOS: Record<string, V3> = { igreja: [0, 7, -42], coreto: [0, 2.5, -15], prefeitura: [22, 5, -15], chafariz: [0, 1, -25] };
export const ENCAIXES: Record<string, Encaixe> = {
  coreto: { p: [0, 1.1, -15], ry: 0, nota: "coreto: banda, figura sozinha no meio" },
  porta_igreja: { p: [0, 2.4, -39.6], ry: 0, nota: "porta da igreja: entreaberta, alguém no escuro" },
  sino: { p: [0, 15.2, -40], ry: 0, nota: "sino da torre: toca sozinho, figura lá em cima" },
  relogio: { p: [21.9, 8.2, -15], ry: -Math.PI / 2, nota: "relógio da prefeitura: hora parada" },
  banco: { p: [6.2, 0, -12], ry: -Math.PI / 2, nota: "banco da praça: alguém sentado" },
  chafariz: { p: [0, 0.6, -25], ry: 0, nota: "chafariz: água de outra cor, algo no fundo" },
  cruzeiro: { p: [0, 0, -33.5], ry: 0, nota: "cruzeiro: velas, oferendas" },
  janela_casario: { p: [-21.9, 4.2, -10], ry: Math.PI / 2, nota: "janela do sobrado: rosto, cortina mexendo" },
  banca: { p: [-11, 0, -3.5], ry: 0, nota: "banca de jornal: manchete trocável" },
};
export const SOM: Record<Hora, string> = {
  dia: "sino, crianças, pombos, carrinho de pipoca, rádio da banca",
  entardecer: "sino das seis, andorinhas, chafariz",
  noite: "chafariz, vento nas árvores, um cachorro, a lâmpada do coreto",
  madrugada: "só o chafariz e o relógio da prefeitura batendo",
};

const pedra = () => tex("pedra-portuguesa", (c, w) => {
  c.fillStyle = "#EDE8DC"; c.fillRect(0, 0, w, w);
  c.strokeStyle = "#2A2A2E"; c.lineWidth = 14;
  for (let k = -1; k < 5; k++) { c.beginPath(); for (let x = 0; x <= w; x += 4) { const y = k * 64 + 32 + Math.sin((x / w) * Math.PI * 2) * 22; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  for (let i = 0; i < 900; i++) { c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(rnd(i) * w, rnd(i + 1) * w, 3, 3); }
}, [10, 10]);
const paralelepipedo = () => tex("paralelepipedo", (c, w) => { c.fillStyle = "#5A564E"; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 24) { const o = (y / 16) % 2 ? 12 : 0; c.fillStyle = `rgb(${110 + rnd(x + y) * 30},${104 + rnd(x + y) * 28},${94 + rnd(x + y) * 24})`; c.fillRect(x + o + 1, y + 1, 22, 14); } }, [40, 40]);

// ---------- peças ----------
const Coreto = ({ luz }: { luz: boolean }) => (
  <group position={[0, 0, -15]}>
    <Cl p={[0, 0.5, 0]} r1={4.2} h={1.0} cor="#E8E2D2" seg={8} />
    {[...Array(4)].map((_, i) => <Bx key={i} p={[0, 0.15 + i * 0.25, 4.5 - i * 0.12]} s={[2, 0.25, 0.5]} cor="#D8D0BC" />)}{/* degraus */}
    {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return <Cl key={i} p={[Math.sin(a) * 3.8, 2.6, Math.cos(a) * 3.8]} r1={0.12} h={3.2} cor="#F4F1EA" />; })}
    {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return i !== 0 && <Bx key={"g" + i} p={[Math.sin(a) * 3.9, 1.45, Math.cos(a) * 3.9]} r={[0, a, 0]} s={[2.9, 0.9, 0.06]} cor="#2A5A3A" />; })}{/* guarda-corpo */}
    <mesh position={[0, 4.9, 0]}><coneGeometry args={[4.9, 2.2, 8]} /><M cor="#8A3A2A" /></mesh>
    <Cl p={[0, 6.2, 0]} r1={0.06} h={0.8} cor="#C9A14A" /><mesh position={[0, 6.7, 0]}><sphereGeometry args={[0.18, 10, 8]} /><M cor="#C9A14A" /></mesh>
    <mesh position={[0, 3.9, 0]} userData={{ semSombra: true }}><sphereGeometry args={[0.2, 12, 10]} /><meshToonMaterial color="#FFF2D0" emissive="#FFD890" emissiveIntensity={luz ? 1.5 : 0} /></mesh>
    {luz && <pointLight position={[0, 3.6, 0]} color="#FFD08A" intensity={8} distance={14} decay={1.4} />}
  </group>
);
const Chafariz = ({ abandonada }: { abandonada: boolean }) => (
  <group position={[0, 0, -25]}>
    <Cl p={[0, 0.3, 0]} r1={3} h={0.6} cor="#D8D0BC" seg={24} />
    <mesh position={[0, 0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.8, 28]} /><meshToonMaterial color={abandonada ? "#3B4638" : "#5A8AA8"} transparent opacity={0.85} /></mesh>
    <Cl p={[0, 1.2, 0]} r1={0.25} r2={0.4} h={1.4} cor="#D8D0BC" /><Cl p={[0, 1.9, 0]} r1={1.0} r2={0.6} h={0.3} cor="#D8D0BC" seg={18} />
    <Cl p={[0, 2.4, 0]} r1={0.12} r2={0.2} h={0.8} cor="#D8D0BC" />
    {!abandonada && [...Array(6)].map((_, i) => { const a = (i / 6) * 6.28; return <mesh key={i} position={[Math.cos(a) * 0.7, 1.3, Math.sin(a) * 0.7]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]} userData={{ semSombra: true }}><cylinderGeometry args={[0.02, 0.05, 1.0, 6]} /><meshBasicMaterial color="#CFE4F0" transparent opacity={0.6} /></mesh>; })}{/* bicas */}
  </group>
);
const Banco = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.7, 0.7].map((x) => <group key={x}><Bx p={[x, 0.22, 0]} s={[0.08, 0.44, 0.5]} cor="#2A2A2E" /><Bx p={[x, 0.65, -0.22]} s={[0.08, 0.5, 0.06]} cor="#2A2A2E" /></group>)}
    {[-0.15, 0, 0.15].map((z) => <Bx key={z} p={[0, 0.46, z]} s={[1.7, 0.04, 0.1]} cor="#7A5A3A" />)}
    {[0.55, 0.75].map((y) => <Bx key={y} p={[0, y, -0.24]} r={[-0.15, 0, 0]} s={[1.7, 0.1, 0.03]} cor="#7A5A3A" />)}
  </group>
);
const Lampiao = ({ p, aceso }: { p: V3; aceso: boolean }) => (
  <group position={p}>
    <Cl p={[0, 1.8, 0]} r1={0.06} r2={0.1} h={3.6} cor="#1E2A22" seg={8} />
    <mesh position={[0, 3.85, 0]} userData={{ semSombra: true }}><cylinderGeometry args={[0.15, 0.1, 0.4, 6]} /><meshToonMaterial color="#F4E8C0" emissive="#FFD890" emissiveIntensity={aceso ? 1.3 : 0} transparent opacity={0.9} /></mesh>
    <mesh position={[0, 4.1, 0]}><coneGeometry args={[0.22, 0.2, 6]} /><M cor="#1E2A22" /></mesh>
    {aceso && <pointLight position={[0, 3.7, 0]} color="#FFC979" intensity={5} distance={11} decay={1.5} />}
  </group>
);
const Arvore = ({ p, r, h, cor, tronco = "#5A3E2A", mapa }: { p: V3; r: number; h: number; cor: string; tronco?: string; mapa?: boolean }) => (
  <group position={p}>
    <Cl p={[0, h / 2, 0]} r1={r * 0.12} r2={r * 0.2} h={h} cor={tronco} seg={9} />
    {!mapa && [[0, h + r * 0.3, 0, r], [r * 0.6, h, r * 0.3, r * 0.7], [-r * 0.6, h + r * 0.1, -r * 0.2, r * 0.75], [r * 0.1, h - r * 0.1, -r * 0.6, r * 0.7], [-r * 0.2, h + r * 0.1, r * 0.6, r * 0.65]].map(([x, y, z, rr], i) =>
      <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[rr, 1]} /><M cor={cor} /></mesh>)}
    <Cl p={[0, 0.2, 0]} r1={r * 0.45} h={0.4} cor="#B8B0A0" seg={12} />{/* canteiro */}
  </group>
);
const Canteiro = ({ p, w, d }: { p: V3; w: number; d: number }) => (
  <group position={p}>
    <Bx p={[0, 0.15, 0]} s={[w, 0.3, d]} cor="#D8D0BC" />
    <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w - 0.2, d - 0.2]} /><M cor="#fff" map={TF.grama()} /></mesh>
    {[...Array(Math.round(w * d * 1.2))].map((_, i) => <mesh key={i} position={[(rnd(i + p[0]) - 0.5) * (w - 0.4), 0.4, (rnd(i + 3 + p[2]) - 0.5) * (d - 0.4)]}><sphereGeometry args={[0.1, 6, 5]} /><M cor={["#E8556B", "#F2C230", "#F4F1EA", "#B060C0"][i % 4]} /></mesh>)}
  </group>
);
const Igreja = ({ luz }: { luz: boolean }) => (
  <group position={[0, 0, -40]}>
    {[...Array(6)].map((_, i) => <Bx key={i} p={[0, 0.1 + i * 0.2, 4 - i * 0.7]} s={[12 - i * 0.4, 0.2, 0.7]} cor="#D8D0BC" />)}{/* escadaria */}
    <Bx p={[0, 1.1, -2]} s={[14, 0.2, 4]} cor="#D8D0BC" />
    <mesh position={[0, 6.2, -12]}><boxGeometry args={[12, 10, 24]} /><M cor="#fff" map={TF.reboco("#F2ECDA")} /></mesh>{/* nave */}
    <Telhado x0={-6} x1={6} z0={-24} z1={0} y0={11.2} alto={3} cor="#9A4A32" beiral={0.4} />
    <Bx p={[0, 7.2, 0.15]} s={[12.4, 12, 0.4]} cor="#F4F1EA" />{/* fachada */}
    {[-5.4, -2, 2, 5.4].map((x) => <Bx key={x} p={[x, 7.2, 0.4]} s={[0.6, 12, 0.3]} cor="#E3D9C2" />)}{/* pilastras */}
    <mesh position={[0, 2.4, 0.38]}><planeGeometry args={[2.2, 3.4]} /><meshToonMaterial color={luz ? "#3A2A20" : "#2A1A12"} /></mesh>
    <mesh position={[0, 4.1, 0.38]}><circleGeometry args={[1.1, 20, 0, Math.PI]} /><meshToonMaterial color="#2A1A12" /></mesh>{/* porta em arco */}
    <mesh position={[0, 8.6, 0.37]}><circleGeometry args={[1.0, 24]} /><meshToonMaterial color="#5A6AA8" emissive="#E8A040" emissiveIntensity={luz ? 0.8 : 0} /></mesh>{/* rosácea */}
    {[-3.7, 3.7].map((x) => <mesh key={x} position={[x, 6.5, 0.37]}><planeGeometry args={[0.8, 1.6]} /><meshToonMaterial color="#5A6AA8" emissive="#E8A040" emissiveIntensity={luz ? 0.6 : 0} /></mesh>)}
    <mesh position={[0, 13.2, 0.2]}><coneGeometry args={[6.5, 2.2, 3]} /><M cor="#F4F1EA" /></mesh>{/* frontão */}
    {/* torre */}
    <Bx p={[0, 14.5, -1.4]} s={[3.6, 7, 3.6]} cor="#F4F1EA" />
    {[[0, 1.81, 0], [1.81, 0, Math.PI / 2], [-1.81, 0, Math.PI / 2]].map(([x, z, r], i) => <mesh key={i} position={[x, 15.4, -1.4 + z]} rotation={[0, r, 0]}><planeGeometry args={[1.4, 2.2]} /><meshBasicMaterial color="#14100E" side={THREE.DoubleSide} /></mesh>)}
    <mesh position={[0, 15.0, -1.3]}><cylinderGeometry args={[0.25, 0.55, 0.9, 14, 1, true]} /><meshToonMaterial color="#B07A2E" side={THREE.DoubleSide} /></mesh>{/* sino */}
    <mesh position={[0, 19.2, -1.4]}><coneGeometry args={[2.6, 2.4, 4]} /><M cor="#5A7A9A" /></mesh>
    <Bx p={[0, 21.0, -1.4]} s={[0.12, 1.4, 0.12]} cor="#2A2A2E" /><Bx p={[0, 21.3, -1.4]} s={[0.7, 0.12, 0.12]} cor="#2A2A2E" />
    {luz && <pointLight position={[0, 3, 4]} color="#FFC070" intensity={6} distance={12} decay={1.5} />}
  </group>
);
const Cruzeiro = () => (
  <group position={[0, 0, -33.5]}>
    <Bx p={[0, 0.4, 0]} s={[2, 0.8, 2]} cor="#C8C0B0" /><Bx p={[0, 0.9, 0]} s={[1.3, 0.2, 1.3]} cor="#C8C0B0" />
    <Bx p={[0, 3.4, 0]} s={[0.3, 5, 0.3]} cor="#5A3E2A" /><Bx p={[0, 4.6, 0]} s={[2.2, 0.3, 0.3]} cor="#5A3E2A" />
    {[...Array(6)].map((_, i) => <Cl key={i} p={[-0.6 + i * 0.24, 1.1, 0.7]} r1={0.03} h={0.2} cor="#F4F1EA" />)}{/* velas */}
  </group>
);
const Prefeitura = () => {
  const placa = usePlaca("PREFEITURA MUNICIPAL", "#F4F1EA", "#2A3A6A", 512, 64, "bold 38px serif");
  return <group position={[27, 0, -15]}>
    <mesh position={[0, 5, 0]}><boxGeometry args={[10, 10, 18]} /><M cor="#fff" map={TF.reboco("#E8D8A8")} /></mesh>
    {[...Array(6)].map((_, i) => <Cl key={i} p={[-5.4, 3.2, -5 + i * 2]} r1={0.3} h={6.4} cor="#F4F1EA" />)}
    <Bx p={[-5.4, 6.6, 0]} s={[1.2, 0.5, 12]} cor="#F4F1EA" />
    {[...Array(3)].map((_, i) => <Bx key={"d" + i} p={[-5.6 - i * 0.35, 0.12 + i * 0.24, 0]} s={[0.4, 0.24, 6]} cor="#D8D0BC" />)}
    <mesh position={[-5.02, 7.6, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[6, 0.75]} /><meshToonMaterial map={placa} /></mesh>
    <group position={[-5.1, 8.8, 0]} rotation={[0, -Math.PI / 2, 0]}>{/* relógio */}
      <Cl p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} r1={0.9} h={0.2} cor="#2A2A2E" /><Cl p={[0, 0, 0.11]} r={[Math.PI / 2, 0, 0]} r1={0.8} h={0.02} cor="#F4F1EA" />
      <Bx p={[0, 0.25, 0.13]} s={[0.07, 0.5, 0.02]} cor="#1E1E22" /><Bx p={[0.2, -0.1, 0.13]} r={[0, 0, 1.2]} s={[0.06, 0.4, 0.02]} cor="#1E1E22" />
    </group>
    {[-4, -1.5, 1.5, 4].map((z) => <Bx key={"j" + z} p={[-5.01, 3.3, z]} s={[0.02, 2, 1.1]} cor="#3A4A6A" />)}
    <Cl p={[-8, 4, 7]} r1={0.06} h={8} cor="#C8CCD0" /><mesh position={[-8, 7.4, 7.6]}><planeGeometry args={[1.2, 0.8]} /><M cor="#2F8A4A" lado={THREE.DoubleSide} /></mesh>{/* mastro */}
  </group>;
};
const Banca = () => (
  <group position={[-11, 0, -3.5]}>
    <Bx p={[0, 1.2, 0]} s={[2.4, 2.4, 1.6]} cor="#2F6A4A" /><Bx p={[0, 2.5, 0.2]} s={[2.8, 0.15, 2.2]} cor="#2A5A3A" />
    <Bx p={[0, 1.2, 0.81]} s={[2.0, 1.6, 0.02]} cor="#F2E8C8" />
    {[...Array(10)].map((_, i) => <Bx key={i} p={[-0.8 + (i % 5) * 0.4, 0.8 + Math.floor(i / 5) * 0.7, 0.83]} s={[0.3, 0.42, 0.01]} cor={["#C8302C", "#2E6BC8", "#F2C230", "#1E1E22", "#E8556B"][i % 5]} />)}{/* revistas */}
  </group>
);
const Pipoca = () => (
  <group position={[6.5, 0, -3.5]} rotation={[0, -0.4, 0]}>
    <Bx p={[0, 0.7, 0]} s={[1.0, 0.6, 0.6]} cor="#C8302C" /><Bx p={[0, 1.3, 0]} s={[0.8, 0.6, 0.5]} cor="#E8E8E4" />
    {[...Array(12)].map((_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 0.6, 1.1 + rnd(i + 2) * 0.3, (rnd(i + 4) - 0.5) * 0.3]}><sphereGeometry args={[0.04, 6, 5]} /><M cor="#F8F0D0" /></mesh>)}
    <Bx p={[0, 1.75, 0]} s={[1.1, 0.06, 0.8]} cor="#F2C230" />{[-0.5, 0.5].map((x) => <Cl key={x} p={[x, 0.25, 0.35]} r={[0, 0, Math.PI / 2]} r1={0.2} h={0.06} cor="#2A2A2E" />)}
  </group>
);

/** A praça inteira com o entorno. Ponha junto com <LuzFora />. */
export const Praca = ({ hora, clima = "limpo", estado = "normal", t = 0, mapa }: { hora: Hora; clima?: Clima; estado?: "normal" | "festa" | "natal" | "abandonada"; t?: number; mapa?: boolean }) => {
  const noite = noiteDe(hora) || hora === "entardecer", abandonada = estado === "abandonada", luz = noite && !abandonada;
  const pombos = useMemo(() => [...Array(16)].map((_, i) => [(rnd(i) - 0.5) * 8 + 3, -3 - rnd(i + 5) * 6, rnd(i + 9) * 6] as V3), []);
  return <group>
    <mesh position={[0, -0.01, -15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><M cor="#fff" map={paralelepipedo()} /></mesh>
    <mesh position={[0, 0.15, -15]}><boxGeometry args={[30, 0.3, 30]} /><M cor="#fff" map={pedra()} /></mesh>{/* a praça, um degrau acima da rua */}
    <Coreto luz={luz} />
    <Chafariz abandonada={abandonada} />
    {[[-6, -12, Math.PI / 2], [6.2, -12, -Math.PI / 2], [-6, -18, Math.PI / 2], [6.2, -18, -Math.PI / 2], [-4, -5, 0], [4, -5, 0], [-10, -27, Math.PI / 2], [10, -27, -Math.PI / 2]].map(([x, z, r], i) => <Banco key={i} p={[x, 0.3, z]} ry={r} />)}
    {[[-10, -10], [10, -10], [-10, -20], [10, -20], [-13, -1], [13, -1], [-13, -29], [13, -29]].map(([x, z]) => <Lampiao key={`${x}${z}`} p={[x, 0.3, z]} aceso={luz} />)}
    {[[-10, -15, 4, 1.6], [10, -15, 4, 1.6], [-5, -2, 3, 1.4], [5, -28, 3, 1.4]].map(([x, z, w, d], i) => <Canteiro key={i} p={[x, 0.3, z]} w={w} d={d} />)}
    <Arvore p={[-9, 0.3, -23]} r={3.4} h={4.5} cor="#2F5E34" tronco="#6A5A4A" mapa={mapa} />{/* figueira */}
    <Arvore p={[9, 0.3, -7.5]} r={2.4} h={4.2} cor={abandonada ? "#5A6A40" : "#F2C230"} mapa={mapa} />{/* ipê amarelo */}
    <Arvore p={[-11, 0.3, -9]} r={2.2} h={4} cor="#3A6A40" mapa={mapa} /><Arvore p={[11.5, 0.3, -24]} r={2.4} h={4.2} cor={abandonada ? "#4A5A40" : "#B060C0"} mapa={mapa} />{/* ipê roxo */}
    <Banca /><Pipoca />
    <group position={[12, 0.3, -2]}>{[...Array(5)].map((_, i) => <mesh key={i} position={[i * 0.35, 0.4, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.35, 0.025, 6, 16, Math.PI]} /><M cor="#9A9AA0" /></mesh>)}</group>{/* bicicletário */}
    <Orelhao p={[-14, 0.3, -14]} ry={Math.PI / 2} />
    {!abandonada && pombos.map((q, i) => <mesh key={i} position={[q[0], 0.36, q[1]]} rotation={[0, q[2], 0]} scale={[0.6, 0.6, 1]}><sphereGeometry args={[0.12, 8, 6]} /><M cor={i % 3 ? "#8A8A94" : "#5A5A64"} /></mesh>)}{/* pombos */}
    <Igreja luz={luz} />
    <Cruzeiro />
    <Prefeitura />
    {/* casario colonial */}
    {[-9, -1, 7].map((z, i) => <CasaVizinha key={"o" + z} p={[-27, 0, z - 6]} w={7.6} d={8} h={6} cor={["#E8C860", "#7AA8C8", "#E89A8A"][i]} telha="#9A4A32" ry={Math.PI / 2} acesa={luz && i === 1} />)}
    {[-28, -36].map((z, i) => <CasaVizinha key={"e" + z} p={[27, 0, z]} w={7.6} d={8} h={6} cor={["#A8C8A0", "#F2E0B0"][i]} telha="#9A4A32" ry={-Math.PI / 2} acesa={luz && i === 0} />)}
    {[-14, -6, 2, 10].map((x, i) => <CasaVizinha key={"s" + x} p={[x - 4, 0, 13]} w={7.6} d={8} h={i % 2 ? 6 : 3.2} cor={["#F2E0B0", "#C8A0C8", "#E8C860", "#9AC0D8"][i]} telha="#9A4A32" ry={Math.PI} acesa={luz && i === 2} />)}
    {[-20, 20].map((x) => <CasaVizinha key={"n" + x} p={[x, 0, -45]} w={10} d={8} h={6} cor={x < 0 ? "#E8D0A0" : "#D8B8A8"} telha="#9A4A32" />)}
    {[...Array(6)].map((_, i) => <mesh key={"m" + i} position={[-80 + i * 32, -2, -140 - rnd(i) * 30]}><coneGeometry args={[30 + rnd(i + 2) * 14, 28 + rnd(i + 3) * 18, 7]} /><M cor={i % 2 ? "#4A7A50" : "#3E6E48"} /></mesh>)}{/* morros */}
    <group position={[38, 0, -70]}><Cl p={[0, 7, 0]} r1={0.5} h={14} cor="#C8C4BA" /><Cl p={[0, 15.5, 0]} r1={3} r2={2} h={4} cor="#C8C4BA" /></group>{/* caixa d'água da cidade */}
    {estado === "festa" && <>
      {[-8, -15, -22].map((z) => <Fio key={z} a={[-15, 5, z]} b={[15, 5, z]} cai={1.2} />)}
      {[-8, -15, -22].flatMap((z) => [...Array(24)].map((_, i) => { const tt = (i + 0.5) / 24, x = -15 + tt * 30, y = 5 - 1.2 * 4 * tt * (1 - tt) - 0.2; return <mesh key={z + "-" + i} position={[x, y, z]} rotation={[0, 0, Math.PI]}><circleGeometry args={[0.22, 3]} /><meshToonMaterial color={["#E8556B", "#F2C230", "#3A8AC8", "#2F8A4A"][i % 4]} side={THREE.DoubleSide} /></mesh>; }))}
      {[[-8, -6], [8, -22], [-8, -27]].map(([x, z], i) => <group key={"b" + i} position={[x, 0.3, z]}><Bx p={[0, 1.2, 0]} s={[2.4, 0.06, 1.8]} cor={["#C8302C", "#2E6BC8", "#F2C230"][i]} />{[[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]].map(([a, b]) => <Cl key={`${a}${b}`} p={[a, 0.6, b]} r1={0.04} h={1.2} cor="#7A5A3A" />)}<Bx p={[0, 0.5, 0.8]} s={[2.2, 0.9, 0.1]} cor="#E8E0C8" /></group>)}{/* barracas */}
      <group position={[0, 0.3, -9]}>{[...Array(6)].map((_, i) => <Cl key={i} p={[Math.cos(i) * 0.3, 0.3, Math.sin(i) * 0.3]} r={[Math.cos(i) * 0.8, 0, Math.sin(i) * 0.8]} r1={0.06} h={0.9} cor="#6A4A2A" />)}{noite && <pointLight position={[0, 0.8, 0]} color="#FF9040" intensity={6} distance={10} decay={1.5} />}<mesh position={[0, 0.6, 0]}><coneGeometry args={[0.35, 0.9, 8]} /><meshBasicMaterial color="#FF8A30" transparent opacity={0.85} /></mesh></group>{/* fogueira */}
    </>}
    {estado === "natal" && [...Array(60)].map((_, i) => { const a = (i / 60) * Math.PI * 2; return <mesh key={"n" + i} position={[Math.sin(a) * 4.9 * (1 - (i % 2) * 0.1), 3.8 + (i % 2) * 0.9, -15 + Math.cos(a) * 4.9 * (1 - (i % 2) * 0.1)]}><sphereGeometry args={[0.07, 6, 5]} /><meshToonMaterial color={["#E8556B", "#F2C230", "#3A8AC8"][i % 3]} emissive={["#E8556B", "#F2C230", "#3A8AC8"][i % 3]} emissiveIntensity={1} /></mesh>; })}{/* luzes no coreto */}
    {abandonada && <>
      <mesh position={[0, 0.32, -15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshToonMaterial color="#2A3A30" transparent opacity={0.5} /></mesh>{/* lodo */}
      {[...Array(14)].map((_, i) => <mesh key={"a" + i} position={[(rnd(i) - 0.5) * 26, 0.34, -15 + (rnd(i + 4) - 0.5) * 26]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1, 1]}><circleGeometry args={[0.6 + rnd(i + 6), 14]} /><meshToonMaterial color="#1B2A22" transparent opacity={0.7} /></mesh>)}{/* água parada e algas */}
    </>}
    {clima === "chuva" && <Chuva centro={[0, 7, -14]} t={t} caixa={[30, 14, 30]} n={3500} />}
  </group>;
};
