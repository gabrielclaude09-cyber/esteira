// QUARTO (base fixa). Móveis fixos; a "camada do dono" troca só enfeites e a colcha (vó, adolescente, criança).
// Metros. Chão em y = 0, pé-direito 2,7. Quarto: x −2…2 · z −2…2. Câmera: yaw 0 = olhando para −z (a janela).
// Cama alta de casal com a cabeceira na parede x = −2 (colchão de 0,44 a 0,68; barra da colcha até 35 cm do chão = o vão).
// Janela de veneziana na parede do fundo (z = −2, x 0,8). Parede da frente (z = 2): porta (x 1,2) e o armário de veneziana (x −1).
// Guarda-roupa de 3 portas na parede x = 2.
import React from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { Abajur, Bx, Cl, LaFora, Parede, Plano, Porta, Quadrinho, T, Tomada, desenhoFoto, desenhoPaisagem, desenhoSanto } from "./casa-pecas";
import { tex } from "./acabamento";
import { Encaixe, Hora, M, V3 } from "./pecas-base";

export type Dono = "vo" | "adolescente" | "crianca";

export const OLHOS: Record<string, V3> = {
  porta: [1.2, 1.6, 1.6], cama: [-1.5, 0.95, -0.4], debaixo_da_cama: [-1.6, 0.15, -0.4], armario: [-1.0, 1.55, 2.3],
};
export const ALVOS: Record<string, V3> = { cama: [-1, 0.6, -0.4], janela: [0.8, 1.5, -2], porta: [1.2, 1.1, 2], guarda_roupa: [2, 1.1, -0.6] };
export const ENCAIXES: Record<string, Encaixe> = {
  debaixo_da_cama: { p: [-1.0, 0, -0.4], ry: 0, nota: "debaixo da cama (vão de 35 cm): esconderijo, algo escondido" },
  cama: { p: [-1.0, 0.68, -0.4], ry: Math.PI / 2, nota: "em cima da cama: alguém deitado, objeto" },
  dentro_do_armario: { p: [-1.0, 0, 2.3], ry: Math.PI, nota: "dentro do armário de veneziana: esconderijo (frestas)" },
  espelho: { p: [-0.9, 1.45, -1.75], ry: 0, nota: "espelho da cômoda: reflexo errado" },
  janela: { p: [0.8, 1.5, -2.6], ry: 0, nota: "do lado de fora da janela: rosto, vulto" },
  fresta_porta: { p: [1.2, 0, 2.3], ry: Math.PI, nota: "do outro lado da porta: luz por baixo, sombra dos pés" },
  criado_mudo: { p: [-1.75, 0.6, 0.65], ry: 0, nota: "criado-mudo: celular, bilhete" },
  canto_escuro: { p: [1.65, 0, 1.6], ry: -2.4, nota: "canto escuro atrás da porta: figura parada" },
};
export const SOM: Record<Hora, string> = {
  dia: "rua ao longe, passarinho na janela, ventilador",
  entardecer: "cigarras, panela na cozinha ao longe",
  noite: "ventilador de pé, relógio, grilos lá fora, a casa estalando",
  madrugada: "silêncio: respiração, o relógio, um cachorro latindo longe",
};

const H = 2.7;
const COLCHA: Record<Dono, [string, string]> = { vo: ["#EFE6D2", "#C8B48C"], adolescente: ["#2F4A7A", "#4A6AA8"], crianca: ["#F2C94C", "#F4A6C0"] };
const colcha = (d: Dono) => tex("colcha-" + d, (c, w) => {
  const [a, b] = COLCHA[d]; c.fillStyle = a; c.fillRect(0, 0, w, w);
  for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) { c.strokeStyle = b; c.lineWidth = 3; c.beginPath(); c.arc(x + 16, y + 16, 9, 0, 6.3); c.stroke(); }
}, [3, 3]);

// ---------- móveis ----------
const Cama = ({ dono }: { dono: Dono }) => (
  <group position={[-1.0, 0, -0.4]}>
    {/* pés torneados e estrado */}
    {[[-0.95, -0.72], [0.95, -0.72], [-0.95, 0.72], [0.95, 0.72]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.22, z]} r1={0.04} r2={0.05} h={0.44} cor="#5A3A24" />)}
    {[-0.72, 0.72].map((z) => <Bx key={z} p={[0, 0.4, z]} s={[1.95, 0.1, 0.05]} cor="#5A3A24" />)}
    <Bx p={[0, 0.56, 0]} s={[1.9, 0.24, 1.4]} cor="#E8E2D0" />{/* colchão */}
    <mesh position={[0.05, 0.69, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.95, 1.55]} /><M cor="#fff" map={colcha(dono)} /></mesh>
    {[-0.78, 0.78].map((z) => <mesh key={z} position={[0.05, 0.52, z]}><planeGeometry args={[1.95, 0.34]} /><M cor="#fff" map={colcha(dono)} lado={THREE.DoubleSide} /></mesh>)}{/* barra até 35 cm */}
    <mesh position={[1.03, 0.52, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.56, 0.34]} /><M cor="#fff" map={colcha(dono)} lado={THREE.DoubleSide} /></mesh>
    {[-0.35, 0.35].map((z) => <mesh key={"t" + z} position={[-0.75, 0.76, z]} scale={[0.35, 0.12, 0.6]}><sphereGeometry args={[0.5, 12, 8]} /><M cor="#F4F1EA" /></mesh>)}{/* travesseiros */}
    <Bx p={[-0.99, 0.75, 0]} s={[0.06, 1.5, 1.5]} cor="#4A2E1C" map={T.madeira("#4A2E1C")} />{/* cabeceira */}
    {[-0.72, 0.72].map((z) => <Cl key={"c" + z} p={[-0.99, 1.55, z]} r1={0.05} h={0.12} cor="#4A2E1C" />)}
    <Bx p={[0.99, 0.55, 0]} s={[0.05, 0.6, 1.5]} cor="#4A2E1C" />{/* peseira */}
    {/* debaixo da cama: mala, caixas, chinelo, meia */}
    <Bx p={[-0.4, 0.12, -0.35]} r={[0, 0.2, 0]} s={[0.7, 0.22, 0.45]} cor="#6A4428" />
    {[0.1, 0.45].map((x, i) => <Bx key={x} p={[x, 0.07, 0.55]} r={[0, i * 0.4, 0]} s={[0.32, 0.13, 0.2]} cor={i ? "#C8B48C" : "#A8452F"} />)}
    <Bx p={[0.55, 0.12, -0.55]} s={[0.25, 0.22, 0.25]} cor="#8A6A3A" />
    {[...Array(9)].map((_, i) => <Bx key={"e" + i} p={[-0.85 + i * 0.21, 0.42, 0]} s={[0.08, 0.025, 1.4]} cor="#8A6A44" />)}{/* ripas do estrado */}
    <Bx p={[0, 0.435, 0]} s={[1.9, 0.01, 1.4]} cor="#B8AE98" />{/* fundo do colchão */}
    <mesh position={[0.35, 0.03, -0.15]} rotation={[0, 0.5, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.3, 5]} /><M cor="#2A2A2E" /></mesh>
    <mesh position={[0.25, 0.012, 0.15]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[0.1, 0.25]} /><M cor="#C24A3A" /></mesh>{/* meia */}
    {[0, 1, 2].map((i) => <mesh key={"p" + i} position={[-0.2 + i * 0.35, 0.03, -0.1 + i * 0.12]}><sphereGeometry args={[0.04, 6, 5]} /><meshToonMaterial color="#9A9488" transparent opacity={0.8} /></mesh>)}{/* bolas de poeira */}
  </group>
);
const CriadoMudo = ({ p, aceso }: { p: V3; aceso: boolean }) => (
  <group position={p}>
    <Bx p={[0, 0.3, 0]} s={[0.42, 0.6, 0.4]} cor="#5A3A24" map={T.madeira()} />
    <Bx p={[0, 0.45, 0.205]} s={[0.36, 0.14, 0.01]} cor="#4A2E1C" />
    <Abajur p={[0.08, 0.6, -0.08]} aceso={aceso} />
    <Cl p={[-0.12, 0.66, 0.08]} r1={0.03} h={0.12} cor="#C8E0E8" />{/* copo */}
    <group position={[-0.1, 0.65, -0.1]}><Cl p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} r1={0.05} h={0.04} cor="#C24A3A" /><Cl p={[0, 0, 0.021]} r={[Math.PI / 2, 0, 0]} r1={0.04} h={0.005} cor="#F4F1EA" /></group>{/* despertador */}
  </group>
);
const Comoda = () => (
  <group position={[-0.9, 0, -1.75]}>
    <Bx p={[0, 0.42, 0]} s={[1.0, 0.84, 0.45]} cor="#6A4428" map={T.madeira("#6A4428")} />
    {[0.2, 0.45, 0.7].map((y) => <group key={y}><Bx p={[0, y, 0.23]} s={[0.92, 0.2, 0.01]} cor="#5A3A24" />{[-0.25, 0.25].map((x) => <mesh key={x} position={[x, y, 0.25]}><sphereGeometry args={[0.02, 8, 6]} /><M cor="#C9A14A" /></mesh>)}</group>)}
    <mesh position={[0, 1.4, -0.18]} scale={[0.36, 0.48, 1]}><circleGeometry args={[1, 28]} /><M cor="#4A2E1C" /></mesh>
    <mesh position={[0, 1.4, -0.17]} scale={[0.32, 0.44, 1]}><circleGeometry args={[1, 28]} /><meshToonMaterial color="#B8CCD8" emissive="#405060" emissiveIntensity={0.25} /></mesh>{/* espelho */}
    <Cl p={[-0.35, 0.92, 0]} r1={0.05} r2={0.035} h={0.16} cor="#E8556B" />{/* perfume */}
    <Bx p={[0.3, 0.88, 0.05]} s={[0.22, 0.08, 0.15]} cor="#C9A14A" />{/* porta-joias */}
    <Bx p={[0.05, 0.85, 0.08]} s={[0.12, 0.02, 0.18]} cor="#2A2A2E" />{/* pente */}
  </group>
);
const GuardaRoupa = () => (
  <group position={[1.72, 0, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
    <Bx p={[0, 1.05, 0]} s={[1.65, 2.1, 0.55]} cor="#7A5232" map={T.madeira("#7A5232")} />
    {[-0.55, 0, 0.55].map((x) => <group key={x}><Bx p={[x, 1.05, 0.28]} s={[0.52, 2.0, 0.01]} cor="#6A4428" /><Bx p={[x + (x > 0 ? -0.2 : 0.2), 1.05, 0.3]} s={[0.02, 0.18, 0.02]} cor="#C9A14A" /></group>)}
    <Bx p={[0.2, 2.3, 0]} r={[0, 0.1, 0]} s={[0.7, 0.3, 0.45]} cor="#4A3020" />{/* mala em cima */}
    <Bx p={[-0.45, 2.22, 0]} s={[0.4, 0.15, 0.35]} cor="#C8B48C" />{/* caixa */}
  </group>
);
/** Armário de portas de veneziana (embutido na parede da frente): as frestas deixam ver o quarto de dentro. */
const ArmarioVeneziana = () => (
  <group position={[-1.0, 0, 2.23]}>
    <Bx p={[0, 1.02, 0.25]} s={[1.05, 2.04, 0.04]} cor="#2A1E14" />{/* fundo */}
    {[-0.52, 0.52].map((x) => <Bx key={x} p={[x, 1.02, 0]} s={[0.04, 2.04, 0.5]} cor="#E3D9C2" />)}
    <Bx p={[0, 2.03, 0]} s={[1.08, 0.04, 0.5]} cor="#E3D9C2" />
    {[-0.25, 0.25].map((x) => <group key={x} position={[x, 0, -0.23]}>
      {[0, 1].map((k) => <Bx key={k} p={[k ? 0.23 : -0.23, 1.0, 0]} s={[0.04, 1.96, 0.035]} cor="#E3D9C2" />)}
      {[...Array(26)].map((_, i) => <Bx key={i} p={[0, 0.1 + i * 0.073, 0]} r={[0.95, 0, 0]} s={[0.44, 0.06, 0.008]} cor="#E3D9C2" />)}
      <mesh position={[x > 0 ? -0.17 : 0.17, 1.0, -0.03]}><sphereGeometry args={[0.02, 8, 6]} /><M cor="#C9A14A" /></mesh>
    </group>)}
    {[...Array(4)].map((_, i) => <Bx key={"r" + i} p={[-0.35 + i * 0.22, 1.5, 0.1]} s={[0.05, 0.8, 0.32]} cor={["#A8452F", "#2F6A4A", "#3A6FA8", "#C8A24A"][i]} />)}{/* roupas penduradas */}
    <Cl p={[0, 1.95, 0.1]} r={[0, 0, Math.PI / 2]} r1={0.012} h={1.0} cor="#9A9AA0" />
  </group>
);
const VentiladorPe = ({ p }: { p: V3 }) => (
  <group position={p} rotation={[0, 0.6, 0]}>
    <Cl p={[0, 0.03, 0]} r1={0.18} h={0.05} cor="#E8E4DC" />
    <Cl p={[0, 0.6, 0]} r1={0.02} h={1.15} cor="#D8D4CC" />
    <group position={[0, 1.22, 0]}>
      <Cl p={[0, 0, -0.08]} r={[Math.PI / 2, 0, 0]} r1={0.07} h={0.14} cor="#E8E4DC" />
      <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.22, 0.008, 4, 24]} /><M cor="#C8C4BC" /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * 2 * Math.PI) / 3]}><boxGeometry args={[0.07, 0.36, 0.01]} /><M cor="#5AA0C8" /></mesh>)}
    </group>
  </group>
);
const Cadeira = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} cor="#8A6A3A" />
    {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z]) => <Bx key={`${x}${z}`} p={[x, 0.22, z]} s={[0.035, 0.45, 0.035]} cor="#6A4428" />)}
    <Bx p={[0, 0.8, -0.19]} s={[0.42, 0.5, 0.035]} cor="#8A6A3A" />
    <mesh position={[0, 0.72, -0.12]} rotation={[0.3, 0, 0.1]}><boxGeometry args={[0.46, 0.5, 0.06]} /><M cor="#3A6FA8" /></mesh>{/* roupa jogada */}
    <Bx p={[0.05, 0.5, 0.05]} r={[0, 0.3, 0]} s={[0.3, 0.06, 0.25]} cor="#2A3550" />
  </group>
);
const Cabideiro = ({ p }: { p: V3 }) => (
  <group position={p}>
    {[0, 1, 2].map((i) => <Cl key={i} p={[Math.cos(i * 2.1) * 0.15, 0.08, Math.sin(i * 2.1) * 0.15]} r={[Math.sin(i * 2.1) * 0.9, 0, -Math.cos(i * 2.1) * 0.9]} r1={0.015} h={0.35} cor="#4A2E1C" />)}
    <Cl p={[0, 0.9, 0]} r1={0.022} h={1.7} cor="#4A2E1C" />
    <mesh position={[0.08, 1.35, 0.02]} rotation={[0, 0, 0.08]}><cylinderGeometry args={[0.14, 0.22, 0.75, 8]} /><M cor="#5A3A2A" /></mesh>{/* casaco */}
    <mesh position={[-0.09, 1.55, -0.03]}><sphereGeometry args={[0.1, 10, 8]} /><M cor="#A8452F" /></mesh>{/* chapéu/bolsa */}
  </group>
);
/** Veneziana da janela (folhas abertas para dentro) + vidro e cortina de florzinha. */
const JanelaVeneziana = () => (
  <group position={[0.8, 1.5, -2]}>
    {[-0.62, 0.62].map((x) => <Bx key={x} p={[x, 0, 0.04]} s={[0.07, 1.27, 0.1]} cor="#E3D9C2" />)}
    {[-0.62, 0.62].map((y) => <Bx key={"h" + y} p={[0, y, 0.04]} s={[1.3, 0.07, 0.1]} cor="#E3D9C2" />)}
    <Bx p={[0, -0.67, 0.1]} s={[1.45, 0.05, 0.18]} cor="#D8CFB8" />
    {[-1, 1].map((l) => <group key={l} position={[l * 0.6, 0, 0.05]} rotation={[0, l * 1.1, 0]}><group position={[-l * 0.3, 0, 0]}>
      <Bx p={[0, 0, 0]} s={[0.6, 1.2, 0.03]} cor="#7A9AB0" />
      {[...Array(14)].map((_, i) => <Bx key={i} p={[0, -0.54 + i * 0.083, 0.02]} r={[0.6, 0, 0]} s={[0.52, 0.06, 0.006]} cor="#8AAAC0" />)}</group></group>)}
    {[-0.85, 0.85].map((x) => <mesh key={"c" + x} position={[x, 0.05, 0.15]}><planeGeometry args={[0.45, 1.45]} /><M cor="#fff" map={tex("cortina-flor", (c, w) => { c.fillStyle = "#F2E8D8"; c.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? "#E8908A" : "#8AB878"; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 5) * w, 5, 0, 6.3); c.fill(); } }, [1, 2])} lado={THREE.DoubleSide} /></mesh>)}
    <Cl p={[0, 0.82, 0.16]} r={[0, 0, Math.PI / 2]} r1={0.012} h={2.0} cor="#B08A4A" />
  </group>
);

// ---------- camada do dono ----------
const Enfeites = ({ dono }: { dono: Dono }) => dono === "vo" ? <>
  <group position={[-1.98, 1.95, -0.4]} rotation={[0, Math.PI / 2, 0]}><Bx p={[0, 0, 0]} s={[0.04, 0.32, 0.02]} cor="#4A2E1C" /><Bx p={[0, 0.06, 0]} s={[0.2, 0.04, 0.02]} cor="#4A2E1C" /></group>{/* crucifixo */}
  <Quadrinho p={[1.97, 1.95, 1.1]} r={[0, -Math.PI / 2, 0]} w={0.3} h={0.4} chave="q-santo" desenho={desenhoSanto} />
  <Quadrinho p={[0.3, 1.9, 1.97]} r={[0, Math.PI, 0]} w={0.36} h={0.46} oval chave="q-pais" desenho={desenhoFoto("#C8BEA8", ["#3A2A20", "#5A4A3A"])} />
  <Bx p={[-1.8, 0.62, 0.55]} s={[0.12, 0.03, 0.08]} cor="#E8E2D0" />{/* caixa de remédio */}
  <Cl p={[1.4, 0.2, 1.5]} r1={0.12} r2={0.1} h={0.25} cor="#C8A06A" />{/* cesto de novelos */}
  {[0, 1, 2].map((i) => <mesh key={i} position={[1.36 + i * 0.05, 0.36, 1.5 + (i % 2) * 0.05]}><sphereGeometry args={[0.05, 8, 6]} /><M cor={["#E8556B", "#5AA0C8", "#F2C230"][i]} /></mesh>)}
</> : dono === "adolescente" ? <>
  <Quadrinho p={[1.97, 1.7, 1.1]} r={[0, -Math.PI / 2, 0]} w={0.45} h={0.62} chave="q-poster" moldura="#1E1E22" desenho={(c) => { c.fillStyle = "#1A1A2E"; c.fillRect(0, 0, 256, 352); c.fillStyle = "#E8556B"; c.font = "bold 46px sans-serif"; c.textAlign = "center"; c.fillText("RAIO", 128, 90); c.fillStyle = "#F2C230"; c.beginPath(); c.moveTo(140, 120); c.lineTo(90, 230); c.lineTo(135, 220); c.lineTo(110, 320); c.lineTo(175, 190); c.lineTo(130, 200); c.fill(); }} />
  <Bx p={[1.5, 0.22, 1.5]} r={[0, 0.5, 0.15]} s={[0.35, 0.44, 0.2]} cor="#2A4A6A" />{/* mochila */}
  <Bx p={[-1.8, 0.62, 0.55]} s={[0.15, 0.03, 0.1]} cor="#1E1E22" />{/* controle de videogame */}
  <Cl p={[0.25, 0.02, 0.9]} r={[0, 0, Math.PI / 2]} r1={0.11} h={0.2} cor="#F4F1EA" />{/* bola */}
</> : <>
  {[[-0.6, -0.4, "#C8A06A"], [-0.3, -0.75, "#F4A6C0"], [-1.2, 0.05, "#8AB8E0"]].map(([x, z, c], i) => <group key={i} position={[(x as number), 0.82, (z as number) - 0.0]}><mesh><sphereGeometry args={[0.11, 10, 8]} /><M cor={c as string} /></mesh><mesh position={[0, 0.14, 0]}><sphereGeometry args={[0.08, 10, 8]} /><M cor={c as string} /></mesh></group>)}{/* bichos de pelúcia */}
  <Quadrinho p={[1.97, 1.7, 1.1]} r={[0, -Math.PI / 2, 0]} w={0.5} h={0.4} chave="q-desenho" moldura="#F2C230" desenho={(c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 256, 205); c.fillStyle = "#F2C230"; c.beginPath(); c.arc(200, 45, 30, 0, 6.3); c.fill(); c.fillStyle = "#E8556B"; c.fillRect(50, 100, 90, 70); c.beginPath(); c.moveTo(40, 100); c.lineTo(95, 55); c.lineTo(150, 100); c.fill(); }} />
  <Bx p={[1.45, 0.15, 1.45]} s={[0.4, 0.3, 0.3]} cor="#E8556B" />{/* baú de brinquedos */}
</>;

/** O quarto inteiro. `mapa` tira o teto e a parede da frente. */
export const Quarto = ({ hora, dono = "vo", luzes, mapa }: { hora: Hora; dono?: Dono; luzes?: boolean; mapa?: boolean }) => {
  const acesas = luzes ?? hora === "noite";
  const papel = dono === "adolescente" ? T.papel("#C8D4D8", "#B4C2C8") : dono === "crianca" ? T.papel("#F2E2C8", "#F4C8C8") : T.papel("#E6D3B8", "#E0C4B0");
  return <group>
    {!mapa && <LaFora p={[0.8, 1.6, -4]} ry={0} hora={hora} w={4} h={3} />}
    <Plano p={[0, 0, 0]} r={[-Math.PI / 2, 0, 0]} w={4} h={4} cor="#6E4A2C" map={T.taco()} />
    {!mapa && <Plano p={[0, H, 0]} r={[Math.PI / 2, 0, 0]} w={4} h={4} cor="#EDE4D0" map={T.forro()} />}
    <Parede de={[-2, -2]} ate={[2, -2]} map={papel} vaos={[{ u: 2.8, w: 1.2, y0: 0.9, h: 1.2 }]} />
    <Parede de={[-2, 2]} ate={[-2, -2]} map={papel} />
    {!mapa && <Parede de={[2, -2]} ate={[2, 2]} map={papel} />}
    {!mapa && <Parede de={[2, 2]} ate={[-2, 2]} map={papel} vaos={[{ u: 0.8, w: 1.0, y0: 0, h: 2.12 }, { u: 3.0, w: 1.0, y0: 0, h: 2.04 }]} />}
    {!mapa && <Porta p={[1.2, 0, 2]} ry={Math.PI} />}
    {!mapa && <mesh position={[1.2, 0.008, 2.05]} rotation={[-Math.PI / 2, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[0.85, 0.12]} /><meshBasicMaterial color={acesas ? "#FFD9A0" : "#20242E"} transparent opacity={0.8} /></mesh>}{/* luz da fresta */}
    <JanelaVeneziana />
    <Cama dono={dono} />
    <CriadoMudo p={[-1.75, 0, 0.65]} aceso={acesas} />
    <Comoda />
    <GuardaRoupa />
    {!mapa && <ArmarioVeneziana />}
    <VentiladorPe p={[0.0, 0, -1.6]} />
    <Cadeira p={[1.55, 0, -1.55]} ry={-0.6} />
    <Cabideiro p={[0.15, 0, 1.65]} />
    <mesh position={[-0.6, 0.006, 0.75]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]}><circleGeometry args={[0.7, 30]} /><M cor="#fff" map={T.barbante()} /></mesh>
    {[-0.3, -0.12].map((x) => <Bx key={x} p={[x, 0.02, 0.6]} r={[0, x, 0]} s={[0.1, 0.03, 0.26]} cor={dono === "vo" ? "#7A4E2D" : "#3A6FA8"} />)}{/* chinelos */}
    <Quadrinho p={[0.8, 2.35, -1.97]} w={0.5} h={0.22} chave="q-paisagem" moldura="#6A4428" desenho={desenhoPaisagem} />
    <group position={[1.9, 1.75, 1.0]}><Bx p={[0, 0, 0]} s={[0.2, 0.03, 0.7]} cor="#5A3A24" />{[0, 1, 2, 3].map((i) => <Bx key={i} p={[0, 0.12, -0.25 + i * 0.12]} s={[0.15, 0.22, 0.06]} cor={["#7A2A2A", "#2A4A6A", "#C8A24A", "#2F6A4A"][i]} />)}</group>{/* prateleira */}
    <Tomada p={[-1.98, 0.32, 0.9]} ry={Math.PI / 2} />
    <group position={[0, H, 0]}><Cl p={[0, -0.03, 0]} r1={0.2} r2={0.16} h={0.06} cor="#F4ECD8" /></group>{/* plafon */}
    <Enfeites dono={dono} />
  </group>;
};
