// "Calouros do Tio Pipoca": o palco e a plateia que passam DENTRO da TV.
// Montado em metros de verdade e encolhido por `k` dentro do gabinete (0,1 na TV da sala, ~0,07 na de 14").
// Origem: boca do palco, chão em y = 0. Quem assiste (a câmera do programa) fica em +z, olhando para −z.
//   Palco: x −4…4 · z −4…1. Cortina no fundo (z −4), letreiro em cima, escadaria de lâmpadas no centro,
//   púlpito da BUZINA à direita (x 2,1), placas APLAUSOS (esq.) e SILÊNCIO (dir.) penduradas no alto.
//   O Tio fica em (0; 0; −0,8) e é posto pelo animador.
// Plateia (vista="plateia"): três fileiras de arquibancada viradas para +z, em preto e branco, batendo palmas
//   no mesmo ritmo; quem foi levado há pouco senta na primeira fileira (`recentes`).
// Luzes: só spot sem queda e com `distance` multiplicada por k, apontando para −z (para dentro da TV).
// Nunca ambientLight aqui: ele acenderia a casa inteira.
import React, { useRef } from "react";
import * as THREE from "three";
import { useContorno, TECIDO, tex, pontilhado } from "./acabamento";
import { Bola, Caixa, Cil, GRAD, Quadro, rnd, useCanvas } from "./pecas";
import { Personagem, Tipo } from "./Personagem";

type V3 = [number, number, number];
const ROSA = "#FF3FA4", CIANO = "#3FE0FF";

const xadrez = () => tex("xadrez-rosa", (c, w) => {
  const n = 8, q = w / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = (x + y) % 2 ? "#141016" : "#E0559B"; c.fillRect(x * q, y * q, q, q); }
  pontilhado(c, w, 500, "rgba(255,255,255,0.08)", 2);
  for (let i = 0; i < 30; i++) { c.strokeStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.moveTo(rnd(i) * w, rnd(i + 1) * w); c.lineTo(rnd(i + 2) * w, rnd(i + 3) * w); c.stroke(); }
}, [4, 2.5]);

/** Letreiro de lâmpadas: o texto vira pontos de luz; `apagadas` sorteia lâmpadas queimadas; `pisca` apaga a letra de índice `letra`. */
function useLetreiro(texto: string, pisca: boolean, letra: number) {
  return useCanvas(1024, 160, (c) => {
    const off = document.createElement("canvas"); off.width = 1024; off.height = 160;
    const o = off.getContext("2d")!;
    let px0 = 118; o.font = `900 ${px0}px sans-serif`;
    while (o.measureText(texto).width > 960) { px0 -= 4; o.font = `900 ${px0}px sans-serif`; }
    o.textAlign = "left"; o.textBaseline = "middle";
    const larg = o.measureText(texto).width, x0 = (1024 - larg) / 2;
    let x = x0; const inicioLetra: number[] = [];
    for (const ch of texto) { inicioLetra.push(x); x += o.measureText(ch).width; }
    o.fillText(texto, x0, 84);
    const px = o.getImageData(0, 0, 1024, 160).data;
    c.fillStyle = "#2A0E1E"; c.fillRect(0, 0, 1024, 160);
    c.strokeStyle = "#D4A93A"; c.lineWidth = 8; c.strokeRect(4, 4, 1016, 152);
    const fimLetra = inicioLetra[letra + 1] ?? 1024;
    for (let y = 6; y < 160; y += 6) for (let xx = 4; xx < 1024; xx += 6) {
      if (px[(y * 1024 + xx) * 4 + 3] < 128) continue;
      const queimada = rnd(xx * 3.1 + y) < 0.04 || (pisca && xx >= inicioLetra[letra] && xx < fimLetra);
      c.fillStyle = queimada ? "#5A4A3A" : "#FFE9A8";
      c.beginPath(); c.arc(xx, y, 2.6, 0, Math.PI * 2); c.fill();
      if (!queimada) { c.fillStyle = "rgba(255,200,90,0.35)"; c.beginPath(); c.arc(xx, y, 4.2, 0, Math.PI * 2); c.fill(); }
    }
  }, `letreiro|${texto}|${pisca}|${letra}`);
}

/** Placa luminosa (APLAUSOS verde, SILÊNCIO vermelha): apagada fica escura e legível. */
const PlacaLuz = ({ p, texto, cor, acesa }: { p: V3; texto: string; cor: string; acesa: boolean }) => {
  const tx = useCanvas(512, 160, (c) => {
    c.fillStyle = acesa ? cor : "#1E1A1C"; c.fillRect(0, 0, 512, 160);
    c.strokeStyle = acesa ? "#FFFFFF" : "#4A4246"; c.lineWidth = 10; c.strokeRect(8, 8, 496, 144);
    c.fillStyle = acesa ? "#FFFFFF" : cor; c.globalAlpha = acesa ? 1 : 0.55;
    c.font = "900 92px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, 256, 86);
  }, `placa-luz|${texto}|${acesa}`);
  return (
    <group position={p}>
      <Caixa p={[0, 0, -0.06]} s={[1.6, 0.56, 0.1]} cor="#2A2226" />
      <Quadro p={[0, 0, 0]} w={1.5} h={0.47} tx={tx} brilho={acesa} />
      {[-0.6, 0.6].map((x) => <Cil key={x} p={[x, 0.9, -0.06]} r1={0.012} h={1.4} cor="#6A6266" />)}
    </group>
  );
};

/** Cortina de veludo vinho puída: gomos de meio-cilindro lado a lado. */
const Cortina = ({ z, larg = 8.4, alt = 5.2 }: { z: number; larg?: number; alt?: number }) => {
  const n = 28, g = larg / n, vel = TECIDO.veludo([92, 12, 22]);
  return (
    <group position={[0, 0, z]}>
      {[...Array(n)].map((_, i) => (
        <mesh key={i} position={[-larg / 2 + g * (i + 0.5), alt / 2 - rnd(i) * 0.05, 0]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[g * 0.62, g * 0.7, alt, 10, 1, true, -Math.PI / 2, Math.PI]} />
          <meshToonMaterial gradientMap={GRAD} map={vel} color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* bandô de cima com franja dourada e um rasgo puído */}
      <Caixa p={[0, alt - 0.2, 0.3]} s={[larg, 0.5, 0.2]} cor="#5C0C16" />
      {[...Array(40)].map((_, i) => <Cil key={i} p={[-larg / 2 + (i + 0.5) * (larg / 40), alt - 0.5, 0.41]} r1={0.03} h={0.16} cor="#C9A14A" />)}
      <Caixa p={[-2.6, 1.1, 0.36]} r={[0, 0, 0.3]} s={[0.25, 0.5, 0.02]} cor="#2A0A10" />
    </group>
  );
};

/** Escadaria com lâmpadas na quina dos degraus (algumas queimadas). */
const Escada = ({ z, t }: { z: number; t: number }) => (
  <group position={[0, 0, z]}>
    {[0, 1, 2].map((i) => {
      const larg = 2.8 - i * 0.5;
      return (
        <group key={i}>
          <Caixa p={[0, 0.14 + i * 0.28, -i * 0.42]} s={[larg, 0.28, 0.42]} cor={i % 2 ? "#E0559B" : "#3A1A3A"} />
          {[...Array(9 - i)].map((_, j) => {
            const x = -larg / 2 + 0.14 + j * ((larg - 0.28) / (8 - i));
            const viva = rnd(i * 17 + j) > 0.18 && !(j === 3 && i === 0 && Math.floor(t * 3) % 2 === 0);
            return <Bola key={j} p={[x, 0.29 + i * 0.28, 0.21 - i * 0.42]} r={0.05} cor={viva ? "#FFE9A8" : "#4A4036"} emissivo={viva ? 1 : 0} />;
          })}
        </group>
      );
    })}
  </group>
);

/** Púlpito do jurado com a BUZINA: corneta de metal enorme e pera de borracha vermelha. `aperto` 0..1 amassa a pera. */
const Buzina = ({ p, aperto = 0 }: { p: V3; aperto?: number }) => {
  const tx = useCanvas(256, 96, (c) => { c.fillStyle = "#E0559B"; c.fillRect(0, 0, 256, 96); c.fillStyle = "#fff"; c.font = "900 54px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("JURADO", 128, 52); }, "jurado");
  return (
    <group position={p} rotation={[0, -0.35, 0]}>
      <Caixa p={[0, 0.55, 0]} s={[0.9, 1.1, 0.6]} cor="#3A1A3A" />
      <Caixa p={[0, 1.12, 0]} s={[1.0, 0.06, 0.7]} cor="#D4A93A" />
      <Quadro p={[0, 0.75, 0.305]} w={0.7} h={0.26} tx={tx} />
      <group position={[0, 1.3, 0]} rotation={[0, 0, Math.PI / 2 - 0.25]}>
        <Cil p={[0, 0.35, 0]} r1={0.04} r2={0.36} h={0.7} cor="#D4A93A" seg={24} />
        <Cil p={[0, -0.08, 0]} r1={0.05} h={0.18} cor="#B8912E" />
        <Bola p={[0, -0.28, 0]} r={0.16} s={[1 + aperto * 0.25, 1 - aperto * 0.45, 1 + aperto * 0.25]} cor="#C8102E" />
      </group>
    </group>
  );
};

/** Gente da plateia (preto e branco): penteado de várias décadas, sorriso largo, palmas no mesmo ritmo. */
const ESTILOS = ["topete60", "permanente80", "bone2000", "uniforme", "coque", "careca"] as const;
const Torcedor = ({ p, estilo, palma, tom }: { p: V3; estilo: (typeof ESTILOS)[number]; palma: number; tom: number }) => {
  const ref = useRef<THREE.Group>(null);
  useContorno(ref, 1.06);
  const pele = new THREE.Color(tom, tom, tom).getStyle(), roupa = new THREE.Color(tom * 0.45, tom * 0.45, tom * 0.45).getStyle(), cabelo = "#2A2A2A";
  const abre = 0.06 + palma * 0.14;
  return (
    <group ref={ref} position={p}>
      <Cil p={[0, 0.42, 0]} r1={0.17} r2={0.24} h={0.6} cor={roupa} />
      {estilo === "uniforme" && <Caixa p={[0, 0.66, 0.15]} s={[0.22, 0.12, 0.05]} cor="#E8E8E8" />}
      <Bola p={[0, 0.94, 0]} r={0.2} cor={pele} />
      {/* sorriso largo e igual em todos */}
      <mesh position={[0, 0.88, 0.17]} rotation={[0, 0, Math.PI]} userData={{ sem: true }}><torusGeometry args={[0.09, 0.022, 6, 16, Math.PI]} /><meshBasicMaterial color="#111111" /></mesh>
      {[-1, 1].map((l) => <Bola key={l} p={[l * 0.07, 0.98, 0.17]} r={0.028} cor="#101010" />)}
      {estilo === "topete60" && <Bola p={[0, 1.13, 0.02]} r={0.2} s={[1, 0.8, 1.1]} cor={cabelo} />}
      {estilo === "permanente80" && [...Array(7)].map((_, i) => <Bola key={i} p={[Math.cos(i) * 0.17, 1.05 + Math.sin(i * 2) * 0.06, -0.04 + Math.sin(i) * 0.1]} r={0.11} cor="#4A4A4A" />)}
      {estilo === "bone2000" && <group><Bola p={[0, 1.04, 0]} r={0.2} s={[1.05, 0.6, 1.05]} cor="#3A3A3A" /><Caixa p={[0, 1.02, 0.2]} s={[0.26, 0.03, 0.16]} cor="#3A3A3A" /></group>}
      {estilo === "uniforme" && <group><Bola p={[0, 1.06, 0]} r={0.2} s={[1.04, 0.55, 1.04]} cor="#5A5A5A" /><Caixa p={[0, 1.0, 0.19]} s={[0.24, 0.03, 0.1]} cor="#5A5A5A" /></group>}
      {estilo === "coque" && <group><Bola p={[0, 1.04, -0.02]} r={0.2} s={[1.04, 0.6, 1.04]} cor={cabelo} /><Bola p={[0, 1.2, -0.12]} r={0.09} cor={cabelo} /></group>}
      {/* braços e mãos batendo palma na frente do peito */}
      {[-1, 1].map((l) => (
        <group key={l}>
          <Cil p={[l * 0.17, 0.55, 0.12]} r={[-1.1, 0, l * 0.5]} r1={0.05} h={0.34} cor={roupa} />
          <Bola p={[l * abre, 0.66, 0.3]} r={0.055} s={[0.6, 1, 1]} cor={pele} />
        </group>
      ))}
    </group>
  );
};

/** Rodapé e logo por cima da imagem (ficam colados atrás do vidro). Use dentro do slot `tela` da TVTubo. */
export const Sobreposicao = ({ w, h, restantes, logo = true }: { w: number; h: number; restantes?: number; logo?: boolean }) => {
  const rod = useCanvas(1024, 160, (c) => {
    c.fillStyle = "rgba(20,8,24,0.85)"; c.fillRect(0, 0, 1024, 160);
    c.fillStyle = "#FFE14D"; c.font = "900 76px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(`CALOUROS RESTANTES: ${restantes}`, 512, 84);
  }, `rodape|${restantes}`);
  const lg = useCanvas(320, 96, (c) => {
    c.fillStyle = "rgba(0,0,0,0)"; c.clearRect(0, 0, 320, 96);
    c.fillStyle = "#FFFFFF"; c.globalAlpha = 0.85; c.font = "900 40px sans-serif"; c.fillText("TV PIPOCA", 8, 40);
    c.font = "800 30px sans-serif"; c.fillStyle = ROSA; c.fillText("canal 13", 8, 80);
  }, "logo-tv-pipoca");
  return (
    <group position={[0, 0, 0.002]}>
      {restantes !== undefined && <Quadro p={[0, -h * 0.36, 0]} w={w * 0.98} h={w * 0.98 * 0.156} tx={rod} brilho />}
      {logo && <Quadro p={[w * 0.33, h * 0.38, 0]} w={w * 0.28} h={w * 0.28 * 0.3} tx={lg} brilho opac={0.9} />}
    </group>
  );
};

/** Spot de dentro da TV: o alvo mora no mesmo grupo (encolhe junto) e o alcance já vem multiplicado por k. */
const Spot = ({ pos, alvo, intensidade, cor, angulo, alcance }: { pos: V3; alvo: V3; intensidade: number; cor: string; angulo: number; alcance: number }) => {
  const [alvoObj] = React.useState(() => new THREE.Object3D());
  alvoObj.position.set(...alvo);
  return (<><primitive object={alvoObj} /><spotLight position={pos} target={alvoObj} intensity={intensidade} color={cor} angle={angulo} penumbra={0.7} decay={0} distance={alcance} /></>);
};

export type Vista = "palco" | "plateia";
export const Programa = ({ t, k = 0.1, vista = "palco", aplausos = false, silencio = false, buzina = 0, recentes = [], palmasRecentes = true, children }: {
  t: number; k?: number; vista?: Vista; aplausos?: boolean; silencio?: boolean; buzina?: number;
  recentes?: Tipo[]; palmasRecentes?: boolean; children?: React.ReactNode;
}) => {
  const piscaP = Math.floor(t * 2.5) % 3 === 0;
  const letreiro = useLetreiro("CALOUROS DO TIO PIPOCA", piscaP, 16);
  const palma = Math.abs(Math.sin(t * Math.PI * 2.2)); // ~2,2 palmas por segundo, todos juntos
  return (
    <group scale={k}>
      {/* luzes de dentro: spot sem queda, alcance em escala, sempre para −z */}
      <Spot pos={[0, 6, 6]} alvo={[0, 0, -2]} intensidade={2.6} cor="#FFF0F6" angulo={0.7} alcance={14 * k} />
      {/* a plateia é preto e branco: lá só luz branca */}
      <Spot pos={[-5, 3, 3]} alvo={[0, 1, -2]} intensidade={vista === "palco" ? 1.2 : 0.8} cor={vista === "palco" ? ROSA : "#FFFFFF"} angulo={0.6} alcance={12 * k} />
      <Spot pos={[5, 3, 3]} alvo={[0, 1, -2]} intensidade={vista === "palco" ? 1.0 : 0.6} cor={vista === "palco" ? CIANO : "#FFFFFF"} angulo={0.6} alcance={12 * k} />
      {vista === "palco" ? (
        <group>
          <mesh position={[0, 0, -1.7]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8.4, 5.2]} /><meshToonMaterial gradientMap={GRAD} map={xadrez()} color="#ffffff" /></mesh>
          <Caixa p={[0, -0.15, 0.85]} s={[8.4, 0.3, 0.12]} cor="#D4A93A" />
          <Cortina z={-4} />
          <group position={[0, 3.55, -3.55]}>
            <Caixa p={[0, 0, -0.08]} s={[4.5, 0.8, 0.12]} cor="#1A0A14" />
            <Quadro p={[0, 0, 0]} w={4.35} h={0.68} tx={letreiro} brilho />
          </group>
          <Escada z={-2.6} t={t} />
          <Buzina p={[2.1, 0, -0.9]} aperto={buzina} />
          <PlacaLuz p={[-1.75, 2.75, -1.6]} texto="APLAUSOS" cor="#1FBF5A" acesa={aplausos} />
          <PlacaLuz p={[1.75, 2.75, -1.6]} texto="SILÊNCIO" cor="#D81E2E" acesa={silencio} />
          {children}
        </group>
      ) : (
        <group>
          <mesh position={[0, 0, -1.7]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9, 5.2]} /><meshToonMaterial gradientMap={GRAD} color="#2A2A2A" /></mesh>
          <Caixa p={[0, 2.6, -3.6]} s={[9, 5.2, 0.1]} cor="#1A1A1A" />
          {/* arquibancada: três degraus, gente de várias décadas, tudo cinza */}
          {[0, 1, 2].map((fila) => (
            <group key={fila} position={[0, fila * 0.55, -1.2 - fila * 0.85]}>
              <Caixa p={[0, 0.2, -0.1]} s={[7.6, 0.4 + fila * 0.0, 0.7]} cor={fila % 2 ? "#4A4A4A" : "#5E5E5E"} />
              {[...Array(fila === 0 ? 5 : 8)].map((_, i) => {
                const n = fila === 0 ? 5 : 8, x = -3.2 + (i + 0.5) * (6.4 / n);
                if (fila === 0 && i >= 1 && i < 1 + recentes.length) return null;
                return <Torcedor key={i} p={[x, 0.32, 0]} estilo={ESTILOS[(i * 3 + fila * 5) % ESTILOS.length]} palma={palma} tom={0.62 + rnd(i + fila * 9) * 0.25} />;
              })}
            </group>
          ))}
          {/* primeira fila: quem foi levado há pouco, em preto e branco, sorrindo e batendo palmas sem parar */}
          {recentes.map((tipo, i) => {
            const pp = palmasRecentes ? palma : 0;
            return <Personagem key={tipo} tipo={tipo} pb pose="sentado" p={[-3.2 + (i + 1.5) * (6.4 / 5), 0.4, -1.05]} olhos="vidrado"
              bracoE={[1.25, 0.05 + pp * 0.25]} bracoD={[1.25, 0.05 + pp * 0.25]} />;
          })}
          <PlacaLuz p={[-1.75, 3.3, -2.4]} texto="APLAUSOS" cor="#1FBF5A" acesa={aplausos} />
          <PlacaLuz p={[1.75, 3.3, -2.4]} texto="SILÊNCIO" cor="#D81E2E" acesa={silencio} />
          {children}
        </group>
      )}
    </group>
  );
};
