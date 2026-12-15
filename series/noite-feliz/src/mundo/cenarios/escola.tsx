// ESCOLA (base fixa). Metros. Chão em y = 0, pé-direito 3. Câmera: yaw 0 = olhando para −z.
// Sala de aula: x −4…4 · z 1…−6. Lousa na parede da frente (z = −6), 16 carteiras em 4 filas, mesa do professor na frente.
// Janelas basculantes na parede x = −4, dando para o pátio. Porta da sala na parede x = 4 (z −5), para o corredor.
// Corredor: x 4…7 · z 3…−16. Armários de aço na parede x = 7, banheiro (z −13,5), sala 6 (porta em x = 4, z −12), diretoria no fundo (z = −16).
// Pátio: entre a sala e a quadra (x −4…−10): mastro, árvore, bancos, cantina (z 6…10). Quadra poliesportiva x −24…−10 · z −20…4 com alambrado,
// traves, tabelas e arquibancada (x −27). Muro em volta. Camadas: hora, clima, luzes (sala, corredor, refletor), estado.
import React from "react";
import * as THREE from "three";
import { rnd, useCanvas, usePlaca } from "./pecas";
import { Bx, Cl, Parede, Plano, T, VentiladorTeto } from "./casa-pecas";
import { TF, noiteDe } from "./fora-pecas";
import { tex, pontilhado } from "./acabamento";
import { Clima, Encaixe, Hora, M, V3 } from "./pecas-base";

export const OLHOS: Record<string, V3> = {
  carteira: [-0.9, 1.15, 0.3], porta_sala: [3.6, 1.6, -5], mesa_professor: [0, 1.6, -5.2], corredor: [5.5, 1.6, 2.5], fim_corredor: [5.5, 1.6, -14.5],
  quadra: [-17, 1.6, 2], arquibancada: [-26.2, 2.3, -8], patio: [-6, 1.6, 4],
};
export const ALVOS: Record<string, V3> = { lousa: [0, 1.5, -6], fundo_sala: [0, 1.3, 1], fim_corredor: [5.5, 1.3, -16], quadra: [-17, 0.5, -8], janela: [-4, 1.6, -2.3] };
export const ENCAIXES: Record<string, Encaixe> = {
  lousa: { p: [0, 1.0, -5.9], ry: 0, nota: "lousa: recado escrito a giz, desenho, nome riscado" },
  carteira_vazia: { p: [0.9, 0, -2.3], ry: Math.PI, nota: "carteira vazia: quem falta, caderno aberto, mochila esquecida" },
  mesa_professor: { p: [0, 0, -4.6], ry: 0, nota: "mesa do professor: professor(a) de costas, livro de chamada" },
  porta_sala: { p: [4, 0, -5], ry: -Math.PI / 2, nota: "porta da sala: alguém no vidrinho, batida, fresta" },
  janela_patio: { p: [-3.9, 1.0, -2.3], ry: Math.PI / 2, nota: "janela para o pátio: figura parada na quadra" },
  fundo_sala: { p: [0, 0, 0.6], ry: Math.PI, nota: "fundo da sala: armário de aço, mural, quem senta lá atrás" },
  armario_corredor: { p: [6.7, 0, -6], ry: -Math.PI / 2, nota: "armário do corredor: porta aberta, bilhete, barulho dentro" },
  fim_corredor: { p: [5.5, 0, -15.4], ry: 0, nota: "fim do corredor, porta da diretoria: figura, luz piscando" },
  banheiro: { p: [7, 0, -13.5], ry: -Math.PI / 2, nota: "porta do banheiro: água escorrendo, espelho" },
  quadra_centro: { p: [-17, 0, -8], ry: 0, nota: "meio da quadra: bola parada, alguém no círculo" },
  trave: { p: [-17, 0, 3.5], ry: Math.PI, nota: "trave: goleiro, rede rasgada" },
  arquibancada: { p: [-26, 1.2, -8], ry: Math.PI / 2, nota: "arquibancada: torcida, alguém sentado sozinho" },
  cantina: { p: [-9, 0, 5.5], ry: Math.PI, nota: "cantina: balcão, tia da cantina, fila" },
  mastro: { p: [-6, 0, 3.2], ry: Math.PI / 2, nota: "mastro e bancos do pátio: recreio, conversa" },
};
export const SOM: Record<Hora, string> = {
  dia: "recreio ao longe, bola na quadra, giz na lousa, ventilador de teto",
  entardecer: "sinal da saída, cadeiras arrastando, vassoura do zelador",
  noite: "zumbido das lâmpadas do corredor, bebedouro pingando, portão batendo",
  madrugada: "silêncio: ventilador parado, um armário rangendo, cachorro latindo na rua",
};

const H = 3;
const SALA = { x0: -4, x1: 4, z0: 1, z1: -6 };
const PINTURA = "#E8DDBE", BARRA = "#5E7FA8";
const TE = {
  granilite: () => tex("granilite", (c, w) => { c.fillStyle = "#B8B2A6"; c.fillRect(0, 0, w, w); for (let i = 0; i < 2200; i++) { c.fillStyle = ["#7A746A", "#E8E2D6", "#9A8A70", "#5A564E"][i % 4]; c.fillRect(rnd(i) * w, rnd(i + 3) * w, 2 + rnd(i + 5) * 3, 2 + rnd(i + 6) * 3); } c.strokeStyle = "rgba(60,50,40,0.5)"; c.lineWidth = 2; c.strokeRect(0, 0, w, w); }, [3, 12]),
  quadra: () => tex("quadra", (c, w) => {
    const h = w * 2; c.canvas.height = h; c.fillStyle = "#3E7A6A"; c.fillRect(0, 0, w, h); c.fillStyle = "#B8563E"; c.fillRect(14, 14, w - 28, h - 28);
    pontilhado(c, w, 1600, "rgba(0,0,0,0.12)", 3);
    c.strokeStyle = "#F4F1EA"; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, h - 28); c.beginPath(); c.moveTo(14, h / 2); c.lineTo(w - 14, h / 2); c.stroke();
    c.beginPath(); c.arc(w / 2, h / 2, 46, 0, 6.3); c.stroke();
    for (const y of [14, h - 14]) { c.beginPath(); c.arc(w / 2, y, 90, y < h / 2 ? 0 : Math.PI, y < h / 2 ? Math.PI : 2 * Math.PI); c.stroke(); }
    c.strokeStyle = "#F2C230"; c.lineWidth = 4; for (const y of [14, h - 14]) { c.beginPath(); c.arc(w / 2, y, 130, y < h / 2 ? 0.25 : Math.PI + 0.25, y < h / 2 ? Math.PI - 0.25 : 2 * Math.PI - 0.25); c.stroke(); }
  }, [1, 1], 512),
  alambrado: () => tex("alambrado", (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = "rgba(150,155,160,0.9)"; c.lineWidth = 2; for (let i = -w; i < w * 2; i += 24) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + w, w); c.stroke(); c.beginPath(); c.moveTo(i, w); c.lineTo(i + w, 0); c.stroke(); } }, [8, 2]),
  cortica: () => tex("cortica", (c, w) => { c.fillStyle = "#B88A55"; c.fillRect(0, 0, w, w); pontilhado(c, w, 2500, "rgba(80,50,20,0.35)", 2); }),
  pichado: () => tex("pichacao", (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = "rgba(30,30,34,0.85)"; c.lineWidth = 6; c.font = "bold 60px sans-serif"; c.fillStyle = "rgba(30,30,34,0.8)"; c.fillText("3ºB", 30, 90); c.lineWidth = 4; c.beginPath(); c.moveTo(20, 170); c.bezierCurveTo(80, 120, 150, 220, 230, 150); c.stroke(); }),
};

// ---------- lousa e paredes da sala ----------
const Lousa = ({ estado }: { estado: string }) => {
  const tx = useCanvas(1024, 320, (c) => {
    c.fillStyle = "#2E4A3A"; c.fillRect(0, 0, 1024, 320);
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(240,240,230,0.05)"; c.fillRect(rnd(i) * 1024, rnd(i + 2) * 320, 80 + rnd(i + 4) * 160, 20); } // marcas de apagador
    c.fillStyle = "rgba(244,241,230,0.92)"; c.font = "italic 34px serif";
    if (estado === "abandonada") { c.font = "bold 70px sans-serif"; c.fillText("NÃO OLHE PARA TRÁS", 150, 190); return; }
    c.fillText("10 de dezembro", 40, 50); c.fillText("Bom dia, turma!", 40, 95);
    c.font = "30px sans-serif"; c.fillText("Exercícios pág. 42", 380, 60); c.fillText("1) x² − 5x + 6 = 0", 380, 120); c.fillText("2) Resumo do capítulo 3", 380, 170);
    c.fillText("PROVA: sexta-feira", 760, 60); c.strokeStyle = "rgba(244,241,230,0.9)"; c.lineWidth = 3; c.strokeRect(750, 25, 250, 50);
    c.beginPath(); c.arc(860, 220, 60, 0, 6.3); c.moveTo(800, 220); c.lineTo(920, 220); c.stroke(); // desenho de geometria
  }, "lousa-" + estado);
  return <group position={[0, 1.6, SALA.z1 + 0.04]}>
    <Bx p={[0, 0, -0.02]} s={[4.3, 1.4, 0.05]} cor="#6A4A2E" map={T.madeira("#6A4A2E")} />
    <mesh position={[0, 0, 0.01]}><planeGeometry args={[4.1, 1.25]} /><M cor="#fff" map={tx} /></mesh>
    <Bx p={[0, -0.7, 0.06]} s={[4.1, 0.03, 0.1]} cor="#5A3E26" />{/* calha do giz */}
    {[-1.2, -1.0, 0.6].map((x, i) => <Bx key={x} p={[x, -0.67, 0.07]} r={[0, i * 0.6, 0]} s={[0.07, 0.015, 0.015]} cor={["#F4F1EA", "#F2C230", "#F4F1EA"][i]} />)}
    <Bx p={[1.4, -0.66, 0.07]} s={[0.14, 0.04, 0.05]} cor="#2A2A2E" />{/* apagador */}
  </group>;
};
const Relogio = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cl p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} r1={0.17} h={0.04} cor="#2A2A2E" seg={24} />
    <Cl p={[0, 0, 0.022]} r={[Math.PI / 2, 0, 0]} r1={0.15} h={0.005} cor="#F4F1EA" seg={24} />
    <Bx p={[0, 0.05, 0.03]} s={[0.012, 0.1, 0.005]} cor="#1A1A1E" /><Bx p={[0.04, -0.02, 0.03]} r={[0, 0, -2.2]} s={[0.01, 0.11, 0.005]} cor="#1A1A1E" />
  </group>
);
const Mapa = ({ p, ry }: { p: V3; ry: number }) => {
  const tx = useCanvas(512, 320, (c) => {
    c.fillStyle = "#9FD0E8"; c.fillRect(0, 0, 512, 320);
    for (let i = 0; i < 9; i++) { c.fillStyle = ["#E8C46A", "#8AC46A", "#E8956A", "#C4A0D8"][i % 4]; c.beginPath(); c.ellipse(40 + rnd(i) * 430, 40 + rnd(i + 5) * 240, 30 + rnd(i + 1) * 50, 20 + rnd(i + 2) * 40, rnd(i + 3) * 3, 0, 6.3); c.fill(); }
    c.fillStyle = "#1A1A1E"; c.font = "bold 26px sans-serif"; c.fillText("MAPA-MÚNDI", 180, 305);
  }, "mapa-mundi");
  return <group position={p} rotation={[0, ry, 0]}><Bx p={[0, 0, -0.01]} s={[1.3, 0.85, 0.02]} cor="#E8E2D0" /><mesh position={[0, 0, 0.002]}><planeGeometry args={[1.24, 0.8]} /><M cor="#fff" map={tx} /></mesh></group>;
};
const Mural = () => (
  <group position={[-1.8, 1.65, SALA.z0 - 0.03]} rotation={[0, Math.PI, 0]}>
    <Bx p={[0, 0, -0.01]} s={[2.2, 1.1, 0.03]} cor="#7A4C2A" />
    <mesh position={[0, 0, 0.007]}><planeGeometry args={[2.1, 1.0]} /><M cor="#fff" map={TE.cortica()} /></mesh>
    {[...Array(9)].map((_, i) => <Bx key={i} p={[-0.85 + (i % 5) * 0.42, 0.25 - Math.floor(i / 5) * 0.45, 0.012]} r={[0, 0, (rnd(i) - 0.5) * 0.25]} s={[0.26 + rnd(i + 3) * 0.1, 0.32, 0.004]} cor={["#F4F1EA", "#F2E08A", "#F4C8D0", "#C8E0F4"][i % 4]} />)}
  </group>
);
/** Janela basculante de escola: 3 vidros inclinados, caixilho de ferro e grade. */
const Basculante = ({ u }: { u: number }) => (
  <group position={[SALA.x0, 1.75, SALA.z0 - u]} rotation={[0, Math.PI / 2, 0]}>
    {[-0.8, 0.8].map((x) => <Bx key={x} p={[x, 0, 0]} s={[0.05, 1.5, 0.1]} cor="#3A4A5A" />)}
    {[-0.75, 0.75].map((y) => <Bx key={y} p={[0, y, 0]} s={[1.65, 0.05, 0.1]} cor="#3A4A5A" />)}
    {[-0.5, 0, 0.5].map((y) => <mesh key={"v" + y} position={[0, y, 0]} rotation={[-0.5, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[1.55, 0.46]} /><meshToonMaterial color="#BFD8E8" transparent opacity={0.25} side={THREE.DoubleSide} /></mesh>)}
    {[-0.6, -0.3, 0, 0.3, 0.6].map((x) => <Cl key={"g" + x} p={[x, 0, 0.12]} r1={0.01} h={1.5} cor="#2A2A2E" seg={6} />)}
    <Bx p={[0, -0.8, 0.1]} s={[1.7, 0.04, 0.22]} cor="#D8CFB8" />
  </group>
);

// ---------- móveis ----------
const Carteira = ({ p, caida, mochila, caderno }: { p: V3; caida?: boolean; mochila?: string; caderno?: boolean }) => (
  <group position={p} rotation={caida ? [0, 0.6, Math.PI / 2.2] : [0, 0, 0]}>
    <Bx p={[0, 0.72, 0]} s={[0.62, 0.03, 0.46]} cor="#D8B888" map={T.madeira("#D8B888")} />
    <Bx p={[0, 0.6, -0.05]} s={[0.56, 0.02, 0.36]} cor="#5A6A7A" />{/* gradinha de baixo */}
    {[[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.36, z]} r1={0.014} h={0.72} cor="#4A5A6A" seg={6} />)}
    {caderno && <Bx p={[0.05, 0.745, 0.04]} r={[0, 0.25, 0]} s={[0.2, 0.012, 0.28]} cor={["#C24A3A", "#3A6FB0", "#F2C230"][Math.abs(Math.round(p[0] * 3 + p[2])) % 3]} />}
    {/* cadeira */}
    <group position={[0, 0, 0.45]}>
      <Bx p={[0, 0.44, 0]} s={[0.42, 0.03, 0.4]} cor="#D8B888" map={T.madeira("#D8B888")} />
      <Bx p={[0, 0.72, 0.2]} r={[-0.08, 0, 0]} s={[0.42, 0.26, 0.025]} cor="#D8B888" map={T.madeira("#D8B888")} />
      {[[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.22, z]} r1={0.012} h={0.44} cor="#4A5A6A" seg={6} />)}
      {[-0.18, 0.18].map((x) => <Cl key={"e" + x} p={[x, 0.6, 0.19]} r1={0.012} h={0.36} cor="#4A5A6A" seg={6} />)}
      {mochila && <group position={[0, 0.66, 0.29]}>
        <Bx p={[0, 0, 0]} s={[0.32, 0.4, 0.15]} cor={mochila} /><Bx p={[0, -0.08, 0.08]} s={[0.24, 0.18, 0.04]} cor={mochila} /><Bx p={[0, 0.14, 0.08]} s={[0.26, 0.02, 0.01]} cor="#1A1A1E" />
      </group>}
    </group>
  </group>
);
const MesaProfessor = ({ abandonada }: { abandonada: boolean }) => (
  <group position={[0.6, 0, -4.7]}>
    <Bx p={[0, 0.76, 0]} s={[1.4, 0.04, 0.7]} cor="#7A5A3A" map={T.madeira("#7A5A3A")} />
    <Bx p={[0.5, 0.38, 0]} s={[0.4, 0.74, 0.66]} cor="#6A4A2E" />{/* gaveteiro */}
    {[0.2, 0.45, 0.65].map((y) => <Bx key={y} p={[0.5, y, 0.335]} s={[0.12, 0.02, 0.01]} cor="#C9A14A" />)}
    <Bx p={[-0.66, 0.38, 0]} s={[0.04, 0.74, 0.66]} cor="#6A4A2E" />
    <Bx p={[0, 0.5, -0.33]} s={[1.3, 0.5, 0.02]} cor="#6A4A2E" />
    {!abandonada && <>
      {[0, 1, 2, 3].map((i) => <Bx key={i} p={[-0.35, 0.79 + i * 0.02, 0.05]} r={[0, rnd(i) * 0.3, 0]} s={[0.22, 0.018, 0.3]} cor={["#3A6FB0", "#C24A3A", "#2E7A4A", "#F2C230"][i]} />)}{/* pilha de cadernos */}
      <Bx p={[0.15, 0.79, 0.0]} s={[0.24, 0.03, 0.32]} cor="#1E2A44" />{/* livro de chamada */}
      <group position={[0.5, 0.78, -0.12]}>{/* globo */}
        <Cl p={[0, 0.02, 0]} r1={0.08} h={0.03} cor="#2A2A2E" /><Cl p={[0, 0.12, 0]} r1={0.008} h={0.2} cor="#C9A14A" />
        <mesh position={[0, 0.24, 0]}><sphereGeometry args={[0.12, 16, 12]} /><M cor="#4A8AC4" /></mesh>
        <mesh position={[0.05, 0.27, 0.07]}><sphereGeometry args={[0.06, 8, 6]} /><M cor="#8AC46A" /></mesh>
      </group>
      <Cl p={[-0.6, 0.83, -0.15]} r1={0.04} h={0.1} cor="#E8E2D0" />{/* caneca de canetas */}
    </>}
    <group position={[-0.1, 0, 0.6]} rotation={[0, Math.PI, 0]}>{/* cadeira do professor */}
      <Bx p={[0, 0.46, 0]} s={[0.46, 0.05, 0.44]} cor="#2A2A30" /><Bx p={[0, 0.8, -0.2]} s={[0.44, 0.5, 0.05]} cor="#2A2A30" />
      <Cl p={[0, 0.23, 0]} r1={0.025} h={0.46} cor="#55585E" /><Cl p={[0, 0.03, 0]} r1={0.25} h={0.03} cor="#3A3A40" />
    </group>
  </group>
);
const ArmarioAco = ({ p, ry, w = 0.9, h = 1.9, cor = "#8A96A6" }: { p: V3; ry: number; w?: number; h?: number; cor?: string }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, h / 2, 0]} s={[w, h, 0.45]} cor={cor} />
    <Bx p={[0, h / 2, 0.226]} s={[0.01, h - 0.08, 0.004]} cor="#3A4048" />
    {[-0.06, 0.06].map((x) => <Bx key={x} p={[x, h * 0.55, 0.235]} s={[0.02, 0.12, 0.02]} cor="#D8D8DC" />)}
    {[0.75, 0.82, 0.89].map((y) => [-w / 4, w / 4].map((x) => <Bx key={y + "" + x} p={[x, h * y, 0.228]} s={[0.22, 0.012, 0.004]} cor="#4A525C" />))}
  </group>
);
const Fluor = ({ p, acesa, luz, comp = 1.25 }: { p: V3; acesa: boolean; luz?: boolean; comp?: number }) => (
  <group position={p}>
    <Bx p={[0, 0.02, 0]} s={[comp, 0.05, 0.25]} cor="#E8E8E4" />
    {[-0.06, 0.06].map((z) => <mesh key={z} position={[0, -0.02, z]} rotation={[0, 0, Math.PI / 2]} userData={{ semSombra: true }}><cylinderGeometry args={[0.018, 0.018, comp - 0.05, 8]} /><meshToonMaterial color="#F4F8FF" emissive="#EEF4FF" emissiveIntensity={acesa ? 0.9 : 0} /></mesh>)}
    {acesa && luz && <pointLight position={[0, -0.5, 0]} color="#EAF0FF" intensity={1.8} distance={10} decay={1.3} castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-bias={-0.003} />}{/* com sombra: a luz não atravessa a parede */}
  </group>
);

// ---------- corredor ----------
const Armarios = ({ abertos }: { abertos: boolean }) => (
  <group>
    {[...Array(22)].map((_, i) => {
      const z = -0.6 - i * 0.48, cor = ["#3A6FB0", "#5E7FA8", "#3A6FB0", "#C24A3A"][i % 4 === 3 && i % 7 === 3 ? 3 : i % 3 === 1 ? 1 : 0], aberto = abertos ? i % 5 === 2 : i === 11;
      return <group key={i} position={[6.78, 0, z]}>
        <Bx p={[0, 0.95, 0]} s={[0.44, 1.8, 0.46]} cor="#2A2E34" />
        <group position={[-0.225, 0.95, -0.23]} rotation={[0, aberto ? -1.3 : 0, 0]}>
          <Bx p={[0, 0, 0.23]} s={[0.012, 1.74, 0.45]} cor={cor} />
          {[0.6, 0.65, 0.7].map((y) => <Bx key={y} p={[-0.008, y, 0.23]} s={[0.004, 0.012, 0.3]} cor="#22262C" />)}{/* respiro */}
          <Bx p={[-0.012, 0.0, 0.4]} s={[0.012, 0.1, 0.03]} cor="#C9C9CE" />{/* trinco */}
          <Bx p={[-0.008, 0.45, 0.23]} s={[0.004, 0.08, 0.12]} cor="#F4F1EA" />{/* plaquinha */}
        </group>
      </group>;
    })}
    <Bx p={[6.78, 1.9, -5.65]} s={[0.46, 0.04, 10.6]} cor="#22262C" />
  </group>
);
const PortaEscola = ({ p, ry, aberta = 0, cor = "#5E7FA8", placa }: { p: V3; ry: number; aberta?: number; cor?: string; placa?: string }) => {
  const tx = usePlaca(placa ?? "", "#F4F1EA", "#1E2A44", 512, 128, "bold 64px sans-serif", "#1E2A44");
  return <group position={p} rotation={[0, ry, 0]}>
    {[-0.5, 0.5].map((x) => <Bx key={x} p={[x, 1.07, 0.02]} s={[0.06, 2.14, 0.12]} cor="#3A4A5A" />)}
    <Bx p={[0, 2.16, 0.02]} s={[1.06, 0.06, 0.12]} cor="#3A4A5A" />
    <group position={[-0.46, 0, 0]} rotation={[0, -aberta, 0]}>
      <Bx p={[0.46, 1.06, 0]} s={[0.92, 2.1, 0.04]} cor={cor} />
      <mesh position={[0.46, 1.6, 0.022]} userData={{ semSombra: true }}><planeGeometry args={[0.3, 0.4]} /><meshToonMaterial color="#BFD8E8" transparent opacity={0.45} /></mesh>{/* vidrinho */}
      <Bx p={[0.82, 1.0, 0.04]} s={[0.12, 0.03, 0.03]} cor="#C9C9CE" />
    </group>
    {placa && <mesh position={[0, 2.42, 0.03]}><planeGeometry args={[0.7, 0.18]} /><M cor="#fff" map={tx} /></mesh>}
  </group>;
};
const Bebedouro = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.5, 0]} s={[0.4, 1.0, 0.36]} cor="#C8CCD2" />
    <Bx p={[0, 1.02, 0.02]} s={[0.44, 0.06, 0.42]} cor="#A8ACB4" />
    {[-0.1, 0.1].map((x) => <Cl key={x} p={[x, 1.08, 0.1]} r1={0.015} h={0.06} cor="#E8E8EC" />)}
    <Bx p={[0, 0.85, 0.185]} s={[0.25, 0.12, 0.01]} cor="#3A6FB0" />
  </group>
);
const Extintor = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Bx p={[0, 1.5, 0]} s={[0.01, 0.5, 0.5]} cor="#C8302C" />
    <Cl p={[0.1, 1.05, 0]} r1={0.08} h={0.5} cor="#C8302C" /><Cl p={[0.1, 1.34, 0]} r1={0.03} h={0.08} cor="#2A2A2E" />
    <Cl p={[0.16, 1.2, 0.03]} r={[0, 0, 0.4]} r1={0.012} h={0.3} cor="#1A1A1E" />
  </group>
);
const Avisos = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0, -0.01]} s={[1.6, 1.0, 0.03]} cor="#3A4A5A" />
    <mesh position={[0, 0, 0.007]}><planeGeometry args={[1.5, 0.9]} /><M cor="#fff" map={TE.cortica()} /></mesh>
    {[...Array(7)].map((_, i) => <Bx key={i} p={[-0.55 + (i % 4) * 0.36, 0.18 - Math.floor(i / 4) * 0.42, 0.012]} r={[0, 0, (rnd(i + 20) - 0.5) * 0.3]} s={[0.24, 0.3, 0.004]} cor={["#F4F1EA", "#F2E08A", "#F4C8D0"][i % 3]} />)}
  </group>
);

// ---------- pátio e quadra ----------
const Arvore = ({ p, r, h, cor, mapa }: { p: V3; r: number; h: number; cor: string; mapa?: boolean }) => (
  <group position={p}>
    <Cl p={[0, h / 2, 0]} r1={r * 0.12} r2={r * 0.2} h={h} cor="#5A3E2A" seg={9} />
    {!mapa && [[0, h + r * 0.3, 0, r], [r * 0.6, h, r * 0.3, r * 0.7], [-r * 0.6, h + r * 0.1, -r * 0.2, r * 0.75], [r * 0.1, h - r * 0.1, -r * 0.6, r * 0.7]].map(([x, y, z, rr], i) =>
      <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[rr, 1]} /><M cor={cor} /></mesh>)}
    <Cl p={[0, 0.15, 0]} r1={r * 0.45} h={0.3} cor="#B8B0A0" seg={12} />
  </group>
);
const Banco = ({ p, ry }: { p: V3; ry: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.45, 0]} s={[1.8, 0.08, 0.4]} cor="#B8B0A0" map={TF.reboco("#B8B0A0")} />
    {[-0.7, 0.7].map((x) => <Bx key={x} p={[x, 0.22, 0]} s={[0.12, 0.44, 0.35]} cor="#9A968C" />)}
  </group>
);
const Trave = ({ z, ry }: { z: number; ry: number }) => (
  <group position={[-17, 0, z]} rotation={[0, ry, 0]}>
    {[-1.5, 1.5].map((x) => <Cl key={x} p={[x, 1, 0]} r1={0.05} h={2} cor="#F4F1EA" seg={8} />)}
    <Cl p={[0, 2, 0]} r={[0, 0, Math.PI / 2]} r1={0.05} h={3.1} cor="#F4F1EA" seg={8} />
    <mesh position={[0, 1, -0.5]} rotation={[0.46, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[3, 2.2]} /><meshToonMaterial map={TE.alambrado()} transparent side={THREE.DoubleSide} color="#ffffff" /></mesh>
    {/* tabela de basquete atrás da trave */}
    <Cl p={[0, 1.7, -1.3]} r1={0.08} h={3.4} cor="#3A4A5A" seg={8} />
    <Bx p={[0, 3.4, -1.0]} s={[1.6, 1.0, 0.05]} cor="#F4F1EA" />
    <Bx p={[0, 3.3, -0.97]} s={[0.55, 0.42, 0.01]} cor="#C8302C" />
    <mesh position={[0, 3.05, -0.75]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.015, 6, 18]} /><M cor="#E8752A" /></mesh>
  </group>
);
const Alambrado = ({ mapa }: { mapa?: boolean }) => {
  const lados: [number, number, number, number][] = [[-24.5, 5, -9.5, 5], [-24.5, -21, -9.5, -21], [-24.5, 5, -24.5, -21], [-9.5, 5, -9.5, -21]];
  return <group>{lados.map(([x0, z0, x1, z1], i) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0), n = Math.round(L / 3);
    return <group key={i} position={[x0, 0, z0]} rotation={[0, ang, 0]}>
      {[...Array(n + 1)].map((_, j) => <Cl key={j} p={[(j * L) / n, 2, 0]} r1={0.04} h={4} cor="#6A7078" seg={6} />)}
      {!mapa && <mesh position={[L / 2, 2, 0]} userData={{ semSombra: true }}><planeGeometry args={[L, 4]} /><meshToonMaterial map={TE.alambrado()} transparent side={THREE.DoubleSide} color="#ffffff" depthWrite={false} /></mesh>}
      <Cl p={[L / 2, 4, 0]} r={[0, 0, Math.PI / 2]} r1={0.03} h={L} cor="#6A7078" seg={6} />
    </group>;
  })}</group>;
};
const Arquibancada = () => (
  <group position={[-27, 0, -8]}>
    {[0, 1, 2, 3].map((i) => <Bx key={i} p={[-i * 0.7, 0.2 + i * 0.4, 0]} s={[0.7, 0.4 + i * 0.8, 16]} cor={i % 2 ? "#B8B0A0" : "#C8C0B0"} map={TF.reboco(i % 2 ? "#B8B0A0" : "#C8C0B0")} />)}
    {[-7.5, 7.5].map((z) => <Bx key={z} p={[-1.05, 0.9, z]} s={[2.8, 1.8, 0.15]} cor="#9A968C" />)}
  </group>
);
const Cantina = ({ noite }: { noite: boolean }) => {
  const placa = usePlaca("CANTINA", "#F2C230", "#7A2A1E", 512, 128, "bold 80px sans-serif");
  return <group position={[-9, 0, 8]}>
    <Bx p={[0, 1.4, 1.2]} s={[5, 2.8, 2.4]} cor="#E8C890" map={TF.reboco("#E8C890")} />
    <Bx p={[0, 0.5, -0.02]} s={[3.2, 1.0, 0.1]} cor="#5E7FA8" />{/* balcão */}
    <Bx p={[0, 1.03, -0.12]} s={[3.4, 0.06, 0.4]} cor="#9A968C" />
    <mesh position={[0, 1.65, 0.0]}><planeGeometry args={[3.2, 1.1]} /><M cor={noite ? "#141418" : "#3A2E24"} /></mesh>{/* janela de atendimento */}
    {[...Array(6)].map((_, i) => <Bx key={i} p={[-1.2 + i * 0.48, 1.85 - (i % 2) * 0.3, 0.3]} s={[0.3, 0.2, 0.25]} cor={["#C8302C", "#F2C230", "#3A6FB0"][i % 3]} />)}{/* salgadinhos na prateleira */}
    <Bx p={[0, 2.3, -0.06]} s={[5.4, 0.15, 0.8]} cor="#A8553A" />{/* toldo */}
    <mesh position={[0, 2.6, -0.02]}><planeGeometry args={[1.8, 0.45]} /><M cor="#fff" map={placa} /></mesh>
    {[-1, 0, 1].map((x) => <Cl key={x} p={[x, 0.35, -0.7]} r1={0.18} h={0.7} cor="#C8302C" />)}{/* banquinhos */}
  </group>;
};
const Mastro = () => (
  <group position={[-6, 0, 3]}>
    <Bx p={[0, 0.1, 0]} s={[1, 0.2, 1]} cor="#B8B0A0" />
    <Cl p={[0, 3.5, 0]} r1={0.04} r2={0.06} h={7} cor="#C8CCD2" seg={8} />
    <group position={[0.02, 6.4, 0]}>
      <mesh position={[0.55, 0, 0]}><planeGeometry args={[1.1, 0.75]} /><M cor="#2E8A4A" lado={THREE.DoubleSide} /></mesh>
      <mesh position={[0.55, 0, 0.002]} rotation={[0, 0, Math.PI / 4]}><planeGeometry args={[0.5, 0.5]} /><M cor="#F2C230" lado={THREE.DoubleSide} /></mesh>
      <mesh position={[0.55, 0, 0.004]}><circleGeometry args={[0.15, 16]} /><M cor="#2A4A9A" lado={THREE.DoubleSide} /></mesh>
    </group>
  </group>
);
const Bandeirinhas = ({ a, b }: { a: V3; b: V3 }) => {
  const n = 22;
  return <group>{[...Array(n)].map((_, i) => {
    const t = i / (n - 1), p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.5, a[2] + (b[2] - a[2]) * t];
    return <mesh key={i} position={[p[0], p[1] - 0.12, p[2]]} rotation={[0, Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2, Math.PI]}><coneGeometry args={[0.14, 0.26, 3]} /><M cor={["#E8556B", "#F2C230", "#3A6FB0", "#2E8A4A", "#F4F1EA"][i % 5]} /></mesh>;
  })}</group>;
};

export type EstadoEscola = "normal" | "abandonada" | "festa_junina";
export const Escola = ({ hora, clima = "limpo", estado = "normal", luzSala, luzCorredor, refletor, mapa }: {
  hora: Hora; clima?: Clima; estado?: EstadoEscola; luzSala?: boolean; luzCorredor?: boolean; refletor?: boolean; mapa?: boolean;
}) => {
  const noite = noiteDe(hora), largada = estado === "abandonada";
  const sala = luzSala ?? hora === "entardecer";
  const corr = luzCorredor ?? (hora !== "dia" && !largada);
  const ref = refletor ?? (noite && !largada);
  const pint = largada ? "#B8B09A" : PINTURA;
  const placaEsc = usePlaca("E. E. PROF.ª MARIA DAS DORES", "#F4F1EA", "#1E2A44", 1024, 128, "bold 64px serif", "#1E2A44");
  const mochilas: Record<number, string> = { 1: "#C24A3A", 4: "#2A2A30", 6: "#3A6FB0", 10: "#8A4AA8", 13: "#2E7A4A", 14: "#E8752A" };
  return <group>
    {/* chão: pátio de cimento, sala de taco vinílico, corredor de granilite */}
    <Plano p={[-12, -0.002, -6]} r={[-Math.PI / 2, 0, 0]} w={40} h={44} cor="#fff" map={TF.cimento()} />
    <Plano p={[0, 0.003, -2.5]} r={[-Math.PI / 2, 0, 0]} w={8} h={7} cor="#fff" map={T.taco()} />
    <Plano p={[5.5, 0.003, -6.5]} r={[-Math.PI / 2, 0, 0]} w={3} h={19} cor="#fff" map={TE.granilite()} />
    <Plano p={[-17, 0.004, -8]} r={[-Math.PI / 2, 0, 0]} w={15} h={26} cor="#fff" map={TE.quadra()} />
    {/* sala: paredes com barra azul (a barra é uma faixa de tinta por dentro) */}
    <Parede de={[SALA.x0, SALA.z1]} ate={[SALA.x1, SALA.z1]} H={H} cor={pint} />
    {!mapa && <Parede de={[SALA.x1, SALA.z0]} ate={[SALA.x0, SALA.z0]} H={H} cor={pint} />}
    <Parede de={[SALA.x0, SALA.z0]} ate={[SALA.x0, SALA.z1]} H={H} cor={pint} vaos={[1.2, 3.5, 5.8].map((u) => ({ u, w: 1.6, y0: 1.0, h: 1.5 }))} />
    <Parede de={[SALA.x1, SALA.z1]} ate={[SALA.x1, SALA.z0]} H={H} cor={pint} vaos={[{ u: 1, w: 1.0, y0: 0, h: 2.14 }, { u: 4.3, w: 4.4, y0: 2.3, h: 0.5 }]} />
    {[[0, SALA.z1 + 0.01, 0, 8], [0, SALA.z0 - 0.01, Math.PI, 8]].map(([x, z, r, w], i) => (!mapa || i === 0) && <Plano key={i} p={[x, 0.55, z]} r={[0, r, 0]} w={w} h={1.0} cor={BARRA} />)}
    <Plano p={[SALA.x0 + 0.01, 0.55, -2.5]} r={[0, Math.PI / 2, 0]} w={7} h={1.0} cor={BARRA} />
    {[[-1.75, 5.5], [-5.75, 0.5]].map(([z, w]) => <Plano key={z} p={[SALA.x1 - 0.01, 0.55, z]} r={[0, -Math.PI / 2, 0]} w={w} h={1.0} cor={BARRA} />)}
    {!mapa && <Plano p={[0, H, -2.5]} r={[Math.PI / 2, 0, 0]} w={8} h={7} cor="#F2EEE4" map={T.forro()} />}
    {[1.2, 3.5, 5.8].map((u) => <Basculante key={u} u={u} />)}
    {/* vitrô fosco entre a sala e o corredor (segura a luz do corredor) */}
    <group position={[SALA.x1, 2.55, -2.3]}>
      <mesh rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[4.4, 0.5]} /><meshToonMaterial color="#C8D4DC" transparent opacity={0.55} side={THREE.DoubleSide} /></mesh>
      {[-1.1, 0, 1.1].map((z) => <Bx key={z} p={[0, 0, z]} s={[0.06, 0.5, 0.04]} cor="#3A4A5A" />)}
    </group>
    <Lousa estado={estado} />
    <Relogio p={[0, 2.62, SALA.z1 + 0.03]} />
    <Mapa p={[3.0, 1.7, SALA.z1 + 0.02]} ry={0} />
    <Mural />
    <ArmarioAco p={[2.4, 0, SALA.z0 - 0.26]} ry={Math.PI} />
    <ArmarioAco p={[3.35, 0, SALA.z0 - 0.26]} ry={Math.PI} cor="#7A8696" />
    <Cl p={[-3.6, 0.25, 0.6]} r1={0.18} r2={0.15} h={0.5} cor="#3A6FB0" />{/* lixeira */}
    <group position={[-3.3, 0, 0.75]} rotation={[0.15, 0, 0.12]}><Cl p={[0, 0.7, 0]} r1={0.015} h={1.4} cor="#C8A060" /><Bx p={[0, 0.06, 0]} s={[0.3, 0.1, 0.06]} cor="#2A2A2E" /></group>{/* vassoura */}
    <MesaProfessor abandonada={largada} />
    {[-2.7, -0.9, 0.9, 2.7].map((x, c) => [-3.6, -2.3, -1.0, 0.3].map((z, r) => {
      const i = r * 4 + c;
      return <Carteira key={i} p={[x, 0, z - 0.45]} caida={largada && (i === 2 || i === 7 || i === 13)} mochila={!largada ? mochilas[i] : undefined} caderno={!largada && i % 3 !== 2} />;
    }))}
    <VentiladorTeto p={[-1.5, H, -2.3]} giro={0.4} />
    <VentiladorTeto p={[1.8, H, -2.3]} giro={1.1} />
    {[[-2, -1], [2, -1], [-2, -4], [2, -4]].map(([x, z], i) => <Fluor key={i} p={[x, H - 0.03, z]} acesa={sala} luz={i % 3 === 0} />)}
    {/* corredor */}
    <Parede de={[7, 3]} ate={[7, -16]} H={H} cor={pint} vaos={[{ u: 16.5, w: 1.0, y0: 0, h: 2.14 }]} />
    <Parede de={[4, -6]} ate={[4, -16]} H={H} cor={pint} vaos={[{ u: 6, w: 1.0, y0: 0, h: 2.14 }]} />
    <Parede de={[4, 3]} ate={[4, 1]} H={H} cor={pint} />
    <Parede de={[4, -16]} ate={[7, -16]} H={H} cor={pint} vaos={[{ u: 1.5, w: 1.0, y0: 0, h: 2.14 }]} />
    {!mapa && <Plano p={[5.5, H, -6.5]} r={[Math.PI / 2, 0, 0]} w={3} h={19} cor="#F2EEE4" map={T.forro()} />}
    <Plano p={[6.99, 0.55, -6.5]} r={[0, -Math.PI / 2, 0]} w={19} h={1.0} cor={BARRA} />
    <PortaEscola p={[4, 0, -5]} ry={Math.PI / 2} aberta={0.5} placa="SALA 5" />
    <PortaEscola p={[4, 0, -12]} ry={Math.PI / 2} placa="SALA 6" />
    <PortaEscola p={[7, 0, -13.5]} ry={-Math.PI / 2} cor="#C8CCD2" placa="BANHEIRO" />
    <PortaEscola p={[5.5, 0, -16]} ry={0} cor="#7A4C2A" placa="DIRETORIA" aberta={largada ? 0.7 : 0} />
    <Armarios abertos={largada} />
    <Bebedouro p={[6.75, 0, 1.6]} ry={-Math.PI / 2} />
    <Extintor p={[4.01, 0, -8.5]} />
    <Avisos p={[4.02, 1.6, -9.8]} ry={Math.PI / 2} />
    {largada && <mesh position={[4.03, 1.4, -14.3]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.6, 1.6]} /><meshToonMaterial map={TE.pichado()} transparent /></mesh>}
    {[0.5, -3.5, -7.5, -11.5, -15].map((z, i) => <Fluor key={"c" + z} p={[5.5, H - 0.03, z]} acesa={corr && !(largada && i === 2)} luz={i % 2 === 0} comp={1.0} />)}
    {/* telhado da escola (some no mapa) */}
    {!mapa && <mesh position={[1.5, H + 0.6, -6.5]}><boxGeometry args={[11.6, 1.2, 20]} /><M cor="#8A867C" /></mesh>}
    {!mapa && <mesh position={[-4.32, H + 0.6, -2.5]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[6, 0.75]} /><M cor="#fff" map={placaEsc} /></mesh>}
    {/* pátio */}
    <Mastro />
    <Arvore p={[-7, 0, -3]} r={2.6} h={3.6} cor={largada ? "#5A6A40" : "#3A6A40"} mapa={mapa} />
    <Arvore p={[-28, 0, 10]} r={3} h={4} cor="#2F5E34" mapa={mapa} />
    <Banco p={[-5.2, 0, -6.5]} ry={Math.PI / 2} />
    <Banco p={[-5.2, 0, -10]} ry={Math.PI / 2} />
    <Banco p={[-7.5, 0, 1.5]} ry={0} />
    <Bebedouro p={[-4.25, 0, -8.5]} ry={-Math.PI / 2} />
    <Cantina noite={noite} />
    <Alambrado mapa={mapa} />
    <Trave z={4} ry={Math.PI} />
    <Trave z={-20} ry={0} />
    <Arquibancada />
    {!largada && <mesh position={[-15.5, 0.11, -6]}><icosahedronGeometry args={[0.11, 1]} /><M cor="#F4F1EA" /></mesh>}{/* bola */}
    {/* muro e o bairro atrás */}
    {[[-31, 14, -31, -26], [-31, -26, 8, -26], [8, -26, 8, 14], [-31, 14, -10, 14]].map(([x0, z0, x1, z1], i) => {
      const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0);
      return <group key={i} position={[x0, 0, z0]} rotation={[0, ang, 0]}><Bx p={[L / 2, 1.3, 0]} s={[L, 2.6, 0.2]} cor="#C8C0B0" map={TF.reboco("#C8C0B0")} /><Bx p={[L / 2, 0.4, 0.11]} s={[L, 0.8, 0.02]} cor={BARRA} /></group>;
    })}
    {[[-36, 0, -10], [-36, 0, 4], [-20, 0, -32], [-4, 0, -32]].map((p, i) => <group key={"cv" + i} position={p as V3}>
      <Bx p={[0, 2.2, 0]} s={[7, 4.4, 6]} cor={["#D8B890", "#B8C8D8", "#E0C0A0", "#C8D0B0"][i]} map={TF.reboco(["#D8B890", "#B8C8D8", "#E0C0A0", "#C8D0B0"][i])} />
      {!mapa && <mesh position={[0, 4.9, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[5.2, 1.4, 4]} /><M cor="#A8553A" /></mesh>}
      <mesh position={[i < 2 ? 3.51 : 0, 2.6, i < 2 ? 0 : 3.01]} rotation={[0, i < 2 ? Math.PI / 2 : 0, 0]}><planeGeometry args={[1, 0.9]} /><M cor={noite ? "#FFC870" : "#5A7A9A"} brilho={noite && i % 2 === 0 ? 1.1 : 0} /></mesh>
    </group>)}
    {/* refletor da quadra */}
    <group position={[-9.3, 0, -8]} rotation={[0, Math.PI, 0]}>
      <Cl p={[0, 4.5, 0]} r1={0.09} r2={0.13} h={9} cor="#8A8E96" seg={8} />
      <Bx p={[0, 8.9, 0.2]} r={[0.6, 0, 0]} s={[0.8, 0.45, 0.2]} cor="#2A2A30" />
      <mesh position={[0, 8.85, 0.31]} rotation={[0.6, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[0.7, 0.36]} /><meshToonMaterial color="#FFF0D0" emissive="#FFF0D0" emissiveIntensity={ref ? 1.6 : 0} /></mesh>
      {ref && <pointLight position={[0, 8.4, 1.2]} color="#FFE8C0" intensity={30} distance={26} decay={1.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
    </group>
    {estado === "festa_junina" && <>
      {[-3, -9, -15].map((z) => <Bandeirinhas key={z} a={[-4, 3, z]} b={[-24, 4, z - 2]} />)}
      <group position={[-17, 0, -8]}>{[...Array(6)].map((_, i) => <Cl key={i} p={[Math.sin(i) * 0.2, 0.45, Math.cos(i) * 0.2]} r={[Math.cos(i) * 0.4, 0, Math.sin(i) * 0.4]} r1={0.06} h={1.0} cor="#7A4C2A" />)}
        <mesh position={[0, 0.5, 0]} userData={{ semSombra: true }}><coneGeometry args={[0.35, 0.9, 8]} /><meshToonMaterial color="#FF9A3A" emissive="#FF7A1A" emissiveIntensity={1.2} transparent opacity={0.85} /></mesh>
        <pointLight position={[0, 1.2, 0]} color="#FF9A4A" intensity={8} distance={12} decay={1.5} /></group>
    </>}
    {largada && [...Array(14)].map((_, i) => <Bx key={"pp" + i} p={[-3.5 + rnd(i) * 7, 0.01, -5.5 + rnd(i + 9) * 6]} r={[0, rnd(i + 3) * 3, 0]} s={[0.21, 0.003, 0.29]} cor="#E8E2D0" />)}{/* papéis no chão */}
    {clima === "chuva" && <mesh position={[-17, 0.008, -8]} rotation={[-Math.PI / 2, 0, 0]} userData={{ semSombra: true }}><planeGeometry args={[14, 24]} /><meshToonMaterial color="#3A4A5A" transparent opacity={0.35} /></mesh>}{/* quadra molhada */}
    {!noite && <pointLight position={[-3, 2, -2.3]} color={hora === "dia" ? "#FFF4E0" : "#FFB878"} intensity={2.2} distance={9} decay={1.2} />}{/* luz das janelas */}
    {noite && <pointLight position={[-3.2, 2, -2.3]} color="#8FA8E0" intensity={0.9} distance={8} decay={1.2} />}{/* luar pelas janelas */}
  </group>;
};
