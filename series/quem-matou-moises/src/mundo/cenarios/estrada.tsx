// ESTRADA DE SERRA + CARRO DA FAMÍLIA (base fixa). Metros. Câmera: yaw 0 = olhando para −z (para onde o carro vai).
// Estrada reta de mão dupla (x −3,5…3,5, faixa amarela dupla no meio) com acostamento de 1,5 m dos dois lados.
// Esquerda (x < −5): barranco de terra vermelha com mata em cima; o posto abandonado num recuo (z −55…−70).
// Direita (x > 5): guard-rail e o vale com a cidade lá embaixo. O túnel fura a serra em z −150.
// O carro da família fica parado na faixa da direita (x 1,75, z 0), virado para −z: motorista em x 1,37, carona em x 2,13.
// Camadas: hora, clima (chuva, neblina), faróis (padrão: noite), túnel (luz laranja quando o carro está dentro, pela série).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { tex, pontilhado, Luz } from "./acabamento";
import { Chuva, Clima, Encaixe, Hora, M, V3 } from "./pecas-base";
import { Fio, TF, noiteDe } from "./fora-pecas";
import { Bx, Cl, canvasTex } from "./bairro";

const CX = 1.75; // x do carro
export const OLHOS: Record<string, V3> = {
  carona: [CX + 0.38, 1.26, 0.3], motorista: [CX - 0.38, 1.22, 0.12], banco_de_tras: [CX, 1.2, 1.05], acostamento: [4.3, 1.6, -22],
};
export const ALVOS: Record<string, V3> = { frente: [0.2, 0.9, -40], retrovisor: [CX, 1.33, -0.62], tunel: [0, 3, -150], posto: [-9, 2, -62] };
export const ENCAIXES: Record<string, Encaixe> = {
  retrovisor: { p: [CX, 1.0, 0.95], ry: Math.PI, nota: "banco de trás (visto no retrovisor): alguém sentado" },
  radio: { p: [CX, 0.98, -0.66], ry: 0, nota: "rádio do carro: voz, contagem, chiado" },
  farois: { p: [CX, 0, -18], ry: Math.PI, nota: "na estrada, no facho dos faróis: figura parada" },
  acostamento: { p: [4.3, 0, -34], ry: -Math.PI / 2, nota: "acostamento: carro quebrado, alguém pedindo carona" },
  tunel: { p: [0, 0, -146], ry: 0, nota: "boca do túnel: algo saindo do escuro" },
  vidro_lateral: { p: [CX + 0.9, 1.1, 0.1], ry: -Math.PI / 2, nota: "vidro do carona: mão batendo, rosto" },
  posto: { p: [-9, 0, -62], ry: Math.PI / 2, nota: "posto abandonado: luz piscando, figura na loja" },
  cruz: { p: [5.2, 0, -20], ry: -Math.PI / 2, nota: "cruz de beira de estrada: flores novas" },
  ponto_de_onibus: { p: [5.6, 0, -40], ry: -Math.PI / 2, nota: "ponto de ônibus de concreto: alguém esperando" },
};
export const SOM: Record<Hora, string> = {
  dia: "motor, pneus no asfalto, rádio baixo, caminhão passando",
  entardecer: "motor, vento na janela, cigarras na mata",
  noite: "motor, pneus, rádio chiando, grilos quando o carro para",
  madrugada: "motor, o pisca-alerta, um caminhão muito longe",
};

const asfalto = () => tex("asfalto-serra", (c, w) => { c.fillStyle = "#3C3C42"; c.fillRect(0, 0, w, w); pontilhado(c, w, 3000, "rgba(0,0,0,0.25)", 2); pontilhado(c, w, 1500, "rgba(255,255,255,0.06)", 2); for (let i = 0; i < 4; i++) { c.fillStyle = "rgba(20,20,25,0.3)"; c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 4) * w, 30, 14, 0, 0, 7); c.fill(); } }, [2, 60]);
const barro = () => tex("barro-vermelho", (c, w) => { c.fillStyle = "#9A4A2A"; c.fillRect(0, 0, w, w); pontilhado(c, w, 2500, "rgba(60,20,10,0.3)", 3); for (let y = 0; y < w; y += 22) { c.fillStyle = "rgba(180,100,60,0.25)"; c.fillRect(0, y + rnd(y) * 8, w, 4); } for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(60,100,40,0.55)"; c.beginPath(); c.arc(rnd(i + 7) * w, rnd(i + 9) * w * 0.4, 6 + rnd(i) * 10, 0, 6.3); c.fill(); } }, [20, 2]);

// ---------- estrada ----------
const Pista = ({ noite }: { noite: boolean }) => (
  <group>
    <mesh position={[0, 0.002, -90]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[10, 230]} /><M cor="#fff" map={asfalto()} /></mesh>
    {[-0.1, 0.1].map((x) => <Bx key={x} p={[x, 0.006, -90]} s={[0.1, 0.01, 230]} cor="#E9B83A" />)}{/* faixa dupla amarela */}
    {[-3.5, 3.5].map((x) => <Bx key={x} p={[x, 0.006, -90]} s={[0.12, 0.01, 230]} cor="#ECE8DC" />)}
    {[...Array(36)].map((_, i) => <Bx key={i} p={[0, 0.03, 20 - i * 6]} s={[0.12, 0.04, 0.08]} cor="#F2E8C0" em="#FFE8A0" emI={noite ? 0.5 : 0} />)}{/* olhos-de-gato */}
    <mesh position={[-5.2, -0.01, -90]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 230]} /><M cor="#fff" map={TF.terra()} /></mesh>
  </group>
);
const GuardRail = () => (
  <group>
    {[...Array(56)].map((_, i) => <Bx key={i} p={[5.1, 0.35, 20 - i * 4]} s={[0.12, 0.7, 0.12]} cor="#8A8A90" />)}
    <Bx p={[5.0, 0.6, -92]} s={[0.04, 0.32, 224]} cor="#B8BCC0" />
    {[...Array(28)].map((_, i) => <Bx key={"o" + i} p={[4.97, 0.6, 18 - i * 8]} s={[0.02, 0.08, 0.12]} cor="#E8A030" em="#E8A030" emI={0.3} />)}
  </group>
);
const Barranco = () => (
  <group>
    {/* paredão de barro (com o recuo do posto) e a mata em cima */}
    {[[20, -50], [-75, -150]].map(([z0, z1]) => <mesh key={z0} position={[-5.8 - 2.5, 4, (z0 + z1) / 2]} rotation={[0, 0, -1.15]}><boxGeometry args={[11, 0.5, z0 - z1]} /><M cor="#fff" map={barro()} /></mesh>)}
    <mesh position={[-21, 0.0, -62.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 25]} /><M cor="#8A8478" /></mesh>{/* pátio do posto */}
    <mesh position={[-24, 4, -62.5]} rotation={[0, 0, -1.2]}><boxGeometry args={[11, 0.5, 26]} /><M cor="#fff" map={barro()} /></mesh>
    {[[20, -50, -10.5], [-75, -210, -10.5], [-50, -75, -26.3]].map(([z0, z1, x1]) => <mesh key={z0} position={[(-70 + x1) / 2, 8.8, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[x1 + 70, z0 - z1]} /><M cor="#fff" map={TF.grama()} /></mesh>)}{/* topo do barranco */}
    {[-50, -75].map((z) => <mesh key={"r" + z} position={[-18.4, 4.4, z]}><boxGeometry args={[15.8, 8.8, 0.5]} /><M cor="#fff" map={barro()} /></mesh>)}{/* laterais do recuo */}
  </group>
);
/** Árvores da mata (fixas, semente 11): em cima do barranco e descendo para o vale. */
const Mata = ({ mapa }: { mapa?: boolean }) => {
  const arv = useMemo(() => [...Array(150)].map((_, i) => {
    const esq = i % 3 !== 0, z = 18 - rnd(i * 3 + 11) * 170;
    const x = esq ? -12 - rnd(i * 5 + 11) * 30 : 8 + rnd(i * 7 + 11) * 20;
    const y = esq ? 8 : -(x - 6) * 1.1;
    return { x, y, z, h: 5 + rnd(i + 31) * 6, r: 1.6 + rnd(i + 41) * 1.4, c: ["#2A5A32", "#24502C", "#33703C", "#3A6A30"][i % 4] };
  }).filter((a) => !(a.x < -12 && a.x > -38 && a.z < -48 && a.z > -77)), []);
  return <group>{arv.map((a, i) => <group key={i} position={[a.x, a.y, a.z]}>
    <mesh position={[0, a.h / 2, 0]}><cylinderGeometry args={[0.18, 0.3, a.h, 6]} /><M cor="#4A3626" /></mesh>
    {!mapa && <mesh position={[0, a.h + a.r * 0.3, 0]}><icosahedronGeometry args={[a.r, 0]} /><M cor={a.c} /></mesh>}
  </group>)}</group>;
};
const Vale = ({ noite }: { noite: boolean }) => {
  const luzes = useMemo(() => new Float32Array([...Array(500)].flatMap((_, i) => [40 + rnd(i) * 200, -38, 20 - rnd(i + 5) * 260])), []);
  return <group>
    <mesh position={[16, -14, -90]} rotation={[0, 0, 0.83]}><boxGeometry args={[40, 0.5, 240]} /><M cor="#fff" map={TF.grama()} /></mesh>{/* encosta */}
    <mesh position={[150, -40, -90]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[260, 300]} /><M cor="#3A5A34" /></mesh>
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[luzes, 3]} /></bufferGeometry><pointsMaterial size={noite ? 3 : 1.5} sizeAttenuation={false} color={noite ? "#FFD08A" : "#C8C0B0"} /></points>{/* a cidade lá embaixo */}
    {[...Array(9)].map((_, i) => <mesh key={i} position={[90 + i * 25, -40, -300 + rnd(i) * 40]}><coneGeometry args={[40 + rnd(i + 2) * 20, 50 + rnd(i + 3) * 40, 7]} /><M cor={i % 2 ? "#4A6A5A" : "#3E5E50"} /></mesh>)}{/* serra do outro lado */}
  </group>;
};
const Tunel = ({ noite }: { noite: boolean }) => (
  <group position={[0, 0, -150]}>
    <mesh position={[0, 20, -25]}><boxGeometry args={[120, 40, 50]} /><M cor="#fff" map={barro()} /></mesh>{/* a serra */}
    <mesh position={[0, 45, -30]}><coneGeometry args={[60, 30, 8]} /><M cor="#2F5A34" /></mesh>
    <Bx p={[0, 3.5, 0.3]} s={[13, 7, 0.6]} cor="#8A8680" />{/* emboque de concreto */}
    <mesh position={[0, 0, 0.62]}><circleGeometry args={[5, 32, 0, Math.PI]} /><meshBasicMaterial color="#0A0A0C" /></mesh>
    <mesh position={[0, 0, 0.61]}><planeGeometry args={[10, 0.01]} /><meshBasicMaterial color="#0A0A0C" /></mesh>
    {[...Array(6)].map((_, i) => <mesh key={i} position={[(i % 2 ? 1 : -1) * 3.4, 4.0, 0.5 - i * 4]} userData={{ semSombra: true }}><boxGeometry args={[0.5, 0.15, 0.3]} /><meshBasicMaterial color={noite ? "#FFA040" : "#C89060"} /></mesh>)}{/* lâmpadas laranja de dentro */}
    <mesh position={[0, 7.3, 0.62]}><planeGeometry args={[4, 0.6]} /><meshToonMaterial map={canvasTex("tunel-nome", 256, 40, (c) => { c.fillStyle = "#1E4FA0"; c.fillRect(0, 0, 256, 40); c.fillStyle = "#fff"; c.font = "bold 24px sans-serif"; c.textAlign = "center"; c.fillText("TÚNEL DA SERRA", 128, 29); })} /></mesh>
  </group>
);
const Placa = ({ p, ry = 0, tipo }: { p: V3; ry?: number; tipo: "curva" | "km" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cl p={[0, 1.1, 0]} r1={0.04} h={2.2} cor="#8A8A90" />
    {tipo === "curva" ? <group position={[0, 2.2, 0.03]} rotation={[0, 0, Math.PI / 4]}><Bx p={[0, 0, 0]} s={[0.6, 0.6, 0.03]} cor="#F2C230" /><Bx p={[0, 0, 0.02]} s={[0.5, 0.06, 0.01]} r={[0, 0, -0.5]} cor="#1E1E22" /></group>
      : <mesh position={[0, 2.2, 0.03]}><planeGeometry args={[0.5, 0.7]} /><meshToonMaterial map={canvasTex("km47", 100, 140, (c) => { c.fillStyle = "#2F7A3A"; c.fillRect(0, 0, 100, 140); c.strokeStyle = "#fff"; c.lineWidth = 4; c.strokeRect(4, 4, 92, 132); c.fillStyle = "#fff"; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.fillText("KM", 50, 55); c.fillText("47", 50, 105); })} /></mesh>}
  </group>
);
const Cruz = () => (
  <group position={[5.6, 0, -20]}>
    <Bx p={[0, 0.55, 0]} s={[0.06, 1.1, 0.06]} cor="#F4F1EA" /><Bx p={[0, 0.85, 0]} s={[0.06, 0.06, 0.45]} cor="#F4F1EA" />
    {[...Array(7)].map((_, i) => <mesh key={i} position={[-0.15 + rnd(i) * 0.3, 0.08, -0.2 + rnd(i + 3) * 0.4]}><sphereGeometry args={[0.05, 8, 6]} /><M cor={["#E8556B", "#F2C230", "#F4F1EA"][i % 3]} /></mesh>)}
    <Cl p={[0.15, 0.06, 0.15]} r1={0.03} h={0.12} cor="#C8E0E8" />{/* vela */}
  </group>
);
const PontoConcreto = () => (
  <group position={[6.0, 0, -40]}>
    <Bx p={[0.5, 1.2, 0]} s={[0.15, 2.4, 2.4]} cor="#A8A49A" /><Bx p={[0, 2.45, 0]} s={[1.3, 0.15, 2.6]} cor="#A8A49A" />
    <Bx p={[0.25, 0.45, 0]} s={[0.4, 0.08, 2.0]} cor="#8A8680" />
    {[...Array(3)].map((_, i) => <Bx key={i} p={[0.42, 1.3 + i * 0.2, -0.5 + i * 0.4]} s={[0.02, 0.15, 0.5]} cor={["#2E6BC8", "#B03A8A", "#1E1E24"][i]} />)}{/* pichação */}
  </group>
);
const Posto = ({ noite }: { noite: boolean }) => (
  <group position={[-17, 0, -62.5]}>
    {[[-4, -5], [4, -5], [-4, 5], [4, 5]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 2.5, z]} s={[0.4, 5, 0.4]} cor="#C8C4BA" />)}
    <Bx p={[0, 5.2, 0]} s={[10, 0.5, 12]} cor="#E8E4D8" /><Bx p={[0, 5.2, 6.02]} s={[10, 0.5, 0.05]} cor="#C8302C" />{/* cobertura */}
    {[-3, 3].map((z) => <group key={z} position={[0, 0, z]}><Bx p={[0, 0.15, 0]} s={[1.2, 0.3, 2]} cor="#9A968C" /><Bx p={[0, 1.0, 0]} s={[0.5, 1.4, 0.8]} cor="#D8D4CC" /><Bx p={[0.26, 1.2, 0]} s={[0.02, 0.3, 0.5]} cor="#2A2A2E" /></group>)}{/* bombas */}
    <Bx p={[-9, 1.6, 0]} s={[5, 3.2, 8]} cor="#D8CFB8" />{/* lojinha */}
    {[-2, 1.5].map((z) => <Bx key={z} p={[-6.48, 1.5, z]} s={[0.04, 1.4, 2.2]} cor="#141418" />)}{/* vidros quebrados */}
    <Bx p={[-6.48, 1.1, 3.4]} s={[0.04, 2.1, 1.0]} cor="#3A3028" />
    <group position={[6, 0, 7]}><Cl p={[0, 4, 0]} r1={0.15} h={8} cor="#8A8A90" /><Bx p={[0, 8.6, 0]} s={[0.3, 2.4, 2.4]} cor="#F4F1EA" /><Bx p={[0, 8.6, 0]} s={[0.32, 1.6, 1.6]} cor="#C8302C" /></group>{/* totem sem nome */}
    <mesh position={[0, 4.9, 0]} userData={{ semSombra: true }}><boxGeometry args={[1.2, 0.08, 0.2]} /><meshToonMaterial color="#F4F8FF" emissive="#E8F0FF" emissiveIntensity={noite ? 1 : 0} /></mesh>
    {noite && <pointLight position={[0, 4.5, 0]} color="#E8F0FF" intensity={6} distance={14} decay={1.5} />}{/* a única lâmpada que ainda acende */}
    {[...Array(8)].map((_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 9, 0.02, (rnd(i + 3) - 0.5) * 11]} rotation={[-Math.PI / 2, 0, rnd(i) * 3]}><circleGeometry args={[0.4 + rnd(i + 5) * 0.6, 7]} /><M cor="#5A7A3A" /></mesh>)}{/* mato no chão */}
    <Bx p={[2, 0.3, -6]} s={[1.2, 0.6, 0.8]} r={[0, 0.5, 0.2]} cor="#3A5A8A" />{/* tambor caído */}
  </group>
);

// ---------- o carro da família (por dentro) ----------
const bancoTex = () => tex("banco-carro", (c, w) => { c.fillStyle = "#4A4A52"; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 20) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y, w, 3); } pontilhado(c, w, 800, "rgba(255,255,255,0.06)", 2); });
const Carro = ({ cor = "#6A7A8A", farois, noite, mapa }: { cor?: string; farois: boolean; noite: boolean; mapa?: boolean }) => (
  <group position={[CX, 0, 0]}>
    {/* carroceria: lataria até a janela, capô, porta-malas */}
    <Bx p={[0, 0.5, 0.1]} s={[1.7, 0.6, 3.2]} cor={cor} />
    <Bx p={[0, 0.78, -1.6]} s={[1.68, 0.16, 1.2]} cor={cor} r={[0.06, 0, 0]} />{/* capô */}
    <Bx p={[0, 0.84, 1.85]} s={[1.66, 0.12, 0.6]} cor={cor} />
    {[-0.84, 0.84].map((x) => <Bx key={x} p={[x, 0.86, 0.15]} s={[0.04, 0.22, 2.4]} cor={cor} />)}{/* portas até a janela */}
    {!mapa && <Bx p={[0, 1.47, 0.35]} s={[1.5, 0.05, 1.9]} cor="#B8B4AA" />}{/* teto (forro) */}
    {[[-0.74, -0.62, -0.5], [0.74, -0.62, -0.5], [-0.74, 1.3, 0.35], [0.74, 1.3, 0.35]].map(([x, z, r], i) => <Bx key={i} p={[x, 1.17, z]} s={[0.07, 0.62, 0.08]} r={[r, 0, 0]} cor={cor} />)}{/* colunas */}
    <mesh position={[0, 1.17, -0.66]} rotation={[-0.5, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[1.42, 0.7]} /><meshToonMaterial color="#A8C0D0" transparent opacity={0.12} side={THREE.DoubleSide} /></mesh>{/* para-brisa */}
    {[-0.3, 0.35].map((x) => <Bx key={x} p={[x, 0.9, -0.95]} r={[0, 0, x > 0 ? 0.35 : 0.25]} s={[0.55, 0.02, 0.02]} cor="#1E1E22" />)}{/* limpadores */}
    {/* painel */}
    <Bx p={[0, 0.88, -0.75]} s={[1.6, 0.18, 0.35]} cor="#4A4A52" />
    <Bx p={[0, 0.78, -0.62]} s={[1.6, 0.22, 0.12]} cor="#5A5A62" />
    <mesh position={[-0.38, 0.93, -0.6]} rotation={[-0.4, 0, 0]}><planeGeometry args={[0.32, 0.12]} /><meshToonMaterial color="#1A1A1E" emissive="#FFB060" emissiveIntensity={noite ? 0.6 : 0.05} /></mesh>{/* relógios */}
    <group position={[0, 0.83, -0.555]}><Bx p={[0, 0, 0]} s={[0.24, 0.07, 0.02]} cor="#16161A" /><mesh position={[0, 0, 0.012]}><planeGeometry args={[0.12, 0.03]} /><meshBasicMaterial color={noite ? "#FFB060" : "#5A4A30"} /></mesh></group>{/* rádio com relógio */}
    <Bx p={[0.42, 0.75, -0.555]} s={[0.4, 0.13, 0.02]} cor="#26262C" /><Bx p={[0.52, 0.75, -0.545]} s={[0.06, 0.02, 0.01]} cor="#5A5A60" />{/* porta-luvas */}
    <mesh position={[-0.38, 1.0, -0.46]} rotation={[-1.1, 0, 0]}><torusGeometry args={[0.18, 0.022, 8, 28]} /><M cor="#1A1A1E" /></mesh>{/* volante */}
    <Cl p={[-0.38, 0.95, -0.55]} r={[0.5, 0, 0]} r1={0.03} h={0.2} cor="#1A1A1E" />
    <group position={[0.05, 0.98, -0.58]} rotation={[-0.2, 0, 0]}><Bx p={[0, 0, 0]} s={[0.08, 0.14, 0.015]} cor="#16181D" /><mesh position={[0, 0, 0.009]}><planeGeometry args={[0.068, 0.12]} /><meshBasicMaterial color={noite ? "#7AA0D8" : "#3A4A60"} /></mesh></group>{/* celular no suporte */}
    {/* retrovisor com terço */}
    <Bx p={[0, 1.36, -0.55]} s={[0.24, 0.07, 0.03]} cor="#1E1E22" />
    <mesh position={[0, 1.36, -0.534]}><planeGeometry args={[0.22, 0.055]} /><meshToonMaterial color="#5A6A7A" emissive="#2A3440" emissiveIntensity={0.5} /></mesh>
    {[...Array(9)].map((_, i) => <mesh key={i} position={[Math.sin(i * 0.5) * 0.03, 1.3 - i * 0.025, -0.55]}><sphereGeometry args={[0.009, 6, 4]} /><M cor="#8A5A35" /></mesh>)}
    <Bx p={[0.0, 1.07, -0.55]} s={[0.025, 0.035, 0.008]} cor="#C9A14A" />
    {/* bancos */}
    {[-0.38, 0.38].map((x) => <group key={x}>
      <Bx p={[x, 0.68, 0.15]} s={[0.52, 0.14, 0.52]} cor="#fff" map={bancoTex()} />
      <Bx p={[x, 1.0, 0.45]} r={[-0.15, 0, 0]} s={[0.52, 0.62, 0.12]} cor="#fff" map={bancoTex()} />
      <Bx p={[x, 1.42, 0.5]} s={[0.26, 0.16, 0.1]} cor="#3A3A42" />
      <Bx p={[x + (x > 0 ? 0.2 : -0.2), 1.0, 0.32]} r={[0, 0, x > 0 ? -0.6 : 0.6]} s={[0.05, 0.7, 0.01]} cor="#1E1E22" />{/* cinto */}
    </group>)}
    <Bx p={[0, 0.66, 1.15]} s={[1.45, 0.14, 0.5]} cor="#fff" map={bancoTex()} />
    <Bx p={[0, 1.0, 1.42]} r={[-0.12, 0, 0]} s={[1.45, 0.6, 0.12]} cor="#fff" map={bancoTex()} />
    <Bx p={[-0.4, 0.88, 1.1]} r={[0, 0.3, 0.1]} s={[0.34, 0.36, 0.2]} cor="#C24A3A" />{/* mochila */}
    <Cl p={[0.3, 0.8, 1.05]} r={[0, 0, 1.4]} r1={0.035} h={0.22} cor="#7AC8E8" />{/* garrafinha */}
    {/* rodas e faróis */}
    {[[-0.86, -1.2], [0.86, -1.2], [-0.86, 1.3], [0.86, 1.3]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.32, z]} r={[0, 0, Math.PI / 2]} r1={0.32} h={0.22} cor="#141416" seg={18} />)}
    {[-0.6, 0.6].map((x) => <Bx key={x} p={[x, 0.62, -2.21]} s={[0.35, 0.14, 0.03]} cor="#FFF4D0" em="#FFF4D0" emI={farois ? 1.2 : 0} />)}
    {[-0.6, 0.6].map((x) => <Bx key={"t" + x} p={[x, 0.7, 2.16]} s={[0.3, 0.12, 0.03]} cor="#C03030" em="#E03030" emI={farois ? 0.9 : 0} />)}
    {farois && [-0.6, 0.6].map((x) => <Luz key={"l" + x} pos={[x, 0.65, -2.3]} alvo={[x * 0.6 - 0.3, 0, -24]} intensidade={5} cor="#FFF2D0" angulo={0.42} />)}
  </group>
);

/** A estrada com o carro. `farois` (padrão: noite e madrugada). `mapa` tira o teto do carro e as copas. */
export const Estrada = ({ hora, clima = "limpo", farois, t = 0, mapa }: { hora: Hora; clima?: Clima; farois?: boolean; t?: number; mapa?: boolean }) => {
  const noite = noiteDe(hora), fa = farois ?? noite;
  return <group>
    <Pista noite={noite} />
    <GuardRail />
    <Barranco />
    <Mata mapa={mapa} />
    <Vale noite={noite} />
    <Tunel noite={noite} />
    <Placa p={[5.6, 0, -48]} ry={-Math.PI / 2 + 0.3} tipo="curva" />
    <Placa p={[-5.4, 0, -12]} ry={Math.PI / 2 - 0.3} tipo="km" />
    <Cruz />
    <PontoConcreto />
    <Posto noite={noite} />
    {[-30, -75, -120].map((z) => <group key={z}><Cl p={[-6.3, 4, z]} r1={0.1} r2={0.16} h={8} cor="#7A6A5A" seg={6} /><Bx p={[-6.3, 7.7, z]} s={[0.1, 0.1, 1.2]} cor="#7A6A5A" /></group>)}{/* postes de madeira */}
    {[-30, -75].map((z, i) => <Fio key={z} a={[-6.3, 7.7, z]} b={[-6.3, 7.7, [-75, -120][i]]} cai={1.2} />)}
    <Carro farois={fa} noite={noite} mapa={mapa} />
    {clima === "chuva" && <Chuva centro={[CX, 5, -10]} t={t} caixa={[14, 10, 26]} />}
  </group>;
};
