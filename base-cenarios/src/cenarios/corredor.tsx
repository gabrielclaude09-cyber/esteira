// CORREDOR + BANHEIRO (base fixa). Metros. Chão em y = 0, pé-direito 2,7. Câmera: yaw 0 = olhando para −z (o fundo).
// Corredor: x −0,6…0,6 · z 0,4…−8 (começa no arco da sala). Esquerda (x = −0,6): porta do quarto 1 (z −2) e do quarto 2 (z −5,5).
// Direita (x = 0,6): aparador e interruptor (começo), porta do banheiro (z −3,5, aberta para dentro), armário de roupa de cama (z −6,2).
// Fundo (z = −8): porta do quarto dos fundos e o relógio. Banheiro: x 0,6…2,8 · z −2,4…−4,8.
// Banheiro: box com cortina de plástico (canto da frente), pia com armarinho de espelho (parede x = 2,8, de frente para a porta),
// vaso (parede do fundo), basculante alto. Camadas: hora, luzes (corredor / banheiro), água no chão, estado abandonado.
import React from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { Bx, Cl, LaFora, Parede, Plano, Porta, Quadrinho, T, Tomada, desenhoFoto, desenhoPaisagem, desenhoSanto } from "./casa-pecas";
import { Luz, tex } from "./acabamento";
import { Encaixe, Hora, M, V3 } from "./pecas-base";

export const OLHOS: Record<string, V3> = {
  comeco: [0, 1.6, 0.2], porta_banheiro: [0.0, 1.6, -3.5], dentro_do_box: [2.2, 1.6, -2.75], fim: [0, 1.6, -7.3], porta_quarto_1: [-0.3, 1.6, -2],
};
export const ALVOS: Record<string, V3> = { fundo: [0, 1.3, -8], espelho: [2.8, 1.45, -3.75], porta_banheiro: [0.6, 1.1, -3.5], comeco: [0, 1.3, 0.4] };
export const ENCAIXES: Record<string, Encaixe> = {
  fim_do_corredor: { p: [0, 0, -7.4], ry: 0, nota: "fim do corredor, na frente da porta do fundo: figura parada olhando para cá" },
  porta_banheiro: { p: [0.6, 0, -3.5], ry: -Math.PI / 2, nota: "batente do banheiro: alguém espiando, luz saindo, sombra" },
  espelho_banheiro: { p: [2.74, 1.55, -3.75], ry: -Math.PI / 2, nota: "espelho do armarinho: reflexo errado, escrita no vapor" },
  atras_da_cortina: { p: [2.2, 0, -2.75], ry: 0, nota: "dentro do box, atrás da cortina: silhueta" },
  chao: { p: [0, 0.01, -4.6], ry: 0, nota: "chão do corredor: pegadas, água, rastro, objeto caído" },
  interruptor: { p: [0.58, 1.2, 0.1], ry: -Math.PI / 2, nota: "interruptor: luz que não acende, mão na parede" },
  porta_quarto_1: { p: [-0.6, 0, -2], ry: Math.PI / 2, nota: "porta do quarto 1 (liga com o quarto da base)" },
  porta_quarto_2: { p: [-0.6, 0, -5.5], ry: Math.PI / 2, nota: "porta do quarto 2: fresta, batida, luz por baixo" },
  porta_do_fundo: { p: [0, 0, -8], ry: 0, nota: "porta do fundo: maçaneta mexendo, trancada" },
  armario_roupa: { p: [0.85, 0, -6.2], ry: -Math.PI / 2, nota: "armário de roupa de cama: esconderijo" },
  aparador: { p: [0.42, 0.82, -1.0], ry: -Math.PI / 2, nota: "aparador: telefone tocando, bilhete, chaves" },
  vaso_sanitario: { p: [2.2, 0, -4.4], ry: 0, nota: "vaso / canto do fundo do banheiro" },
};
export const SOM: Record<Hora, string> = {
  dia: "casa viva: TV da sala ao longe, torneira, passos no taco",
  entardecer: "panela na cozinha, rádio baixinho, o relógio",
  noite: "relógio do corredor, pingo da torneira, zumbido da lâmpada do banheiro",
  madrugada: "silêncio: o relógio, a caixa d'água enchendo, o taco estalando",
};

const H = 2.7;
/** Azulejo de 15 cm com rejunte; repetição pelo tamanho do plano (não estica). */
const azulejo = (w: number, h: number, cor = "#EEF1EE", rej = "#B9C0BC", lado = 15) => {
  const t = tex(`azulejo-${cor}-${lado}`, (c, s) => {
    c.fillStyle = rej; c.fillRect(0, 0, s, s);
    const n = 4, q = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = rnd(i * 7 + j * 13) * 10; c.fillStyle = cor; c.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); c.fillStyle = `rgba(255,255,255,${0.12 + k * 0.01})`; c.fillRect(i * q + 4, j * q + 4, q * 0.35, 3); }
  }).clone();
  t.repeat.set(w / ((4 * lado) / 100), h / ((4 * lado) / 100)); t.needsUpdate = true;
  return t;
};
const passadeira = () => tex("passadeira", (c, w) => {
  c.fillStyle = "#8A2E2A"; c.fillRect(0, 0, w, w);
  c.fillStyle = "#D9B98A"; c.fillRect(0, 0, 22, w); c.fillRect(w - 22, 0, 22, w);
  c.fillStyle = "#3A1A18"; c.fillRect(26, 0, 6, w); c.fillRect(w - 32, 0, 6, w);
  for (let y = 0; y < w; y += 64) { c.fillStyle = "#C8A060"; c.beginPath(); c.moveTo(w / 2, y + 8); c.lineTo(w / 2 + 40, y + 32); c.lineTo(w / 2, y + 56); c.lineTo(w / 2 - 40, y + 32); c.fill(); c.fillStyle = "#8A2E2A"; c.beginPath(); c.arc(w / 2, y + 32, 10, 0, 6.3); c.fill(); }
}, [1, 7]);
const cortina = () => tex("cortina-box", (c, w) => {
  c.fillStyle = "#CFE0EA"; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? "rgba(70,120,170,0.55)" : "rgba(240,200,90,0.55)"; c.beginPath(); c.arc(rnd(i + 3) * w, rnd(i + 31) * w, 6 + rnd(i) * 6, 0, 6.3); c.fill(); }
}, [1, 3]);

// ---------- corredor ----------
const Aparador = ({ limpo }: { limpo: boolean }) => (
  <group position={[0.42, 0, -1.0]}>
    <Bx p={[0, 0.78, 0]} s={[0.32, 0.04, 0.8]} cor="#5A3A24" map={T.madeira()} />
    {[[-0.12, -0.35], [-0.12, 0.35], [0.12, -0.35], [0.12, 0.35]].map(([x, z]) => <Cl key={`${x}${z}`} p={[x, 0.39, z]} r1={0.018} h={0.78} cor="#4A2E1C" />)}
    <Bx p={[0, 0.25, 0]} s={[0.28, 0.02, 0.72]} cor="#4A2E1C" />{/* prateleira de baixo */}
    {limpo && <>
      <mesh position={[0, 0.805, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.26, 0.6]} /><M cor="#fff" map={T.croche()} /></mesh>{/* paninho */}
      <group position={[0, 0.82, -0.18]} rotation={[0, -Math.PI / 2, 0]}>{/* telefone de disco */}
        <Bx p={[0, 0.04, 0]} s={[0.2, 0.08, 0.22]} cor="#2A2A2E" />
        <Cl p={[0, 0.085, 0.03]} r={[0.35, 0, 0]} r1={0.065} h={0.012} cor="#E8E2D0" />
        <Bx p={[0, 0.115, -0.05]} s={[0.22, 0.04, 0.06]} cor="#2A2A2E" />
        <mesh position={[0.14, 0.05, 0.05]} rotation={[0, 0, 0.3]}><torusGeometry args={[0.05, 0.006, 4, 12]} /><M cor="#1E1E22" /></mesh>{/* fio enrolado */}
      </group>
      <Cl p={[0, 0.88, 0.2]} r1={0.05} r2={0.04} h={0.12} cor="#C9A14A" />{/* vasinho */}
      {[0, 1, 2].map((i) => <mesh key={i} position={[(i - 1) * 0.03, 0.98, 0.2 + (i - 1) * 0.02]}><sphereGeometry args={[0.03, 8, 6]} /><M cor={["#E8556B", "#F2C230", "#F4F1EA"][i]} /></mesh>)}
      <Bx p={[0.02, 0.81, 0.02]} r={[0, 0.3, 0]} s={[0.1, 0.01, 0.14]} cor="#F4F1EA" />{/* bilhete/caderninho */}
      {[0, 1, 2].map((i) => <Bx key={"l" + i} p={[0, 0.3 + i * 0.03, 0.15]} s={[0.22, 0.025, 0.3]} cor={["#A8452F", "#2A4A6A", "#C8A24A"][i]} />)}{/* lista telefônica, revistas */}
    </>}
    <group position={[0.16, 1.4, 0.05]}>{/* porta-chaves */}
      <Bx p={[0, 0, 0]} s={[0.02, 0.1, 0.3]} cor="#7A4C2A" />
      {[-0.1, 0, 0.1].map((z, i) => <group key={z}><Cl p={[-0.03, -0.02, z]} r={[0, 0, Math.PI / 2]} r1={0.005} h={0.04} cor="#C9A14A" />{i !== 1 && <Bx p={[-0.04, -0.08, z]} s={[0.006, 0.07, 0.025]} cor="#B8B8BE" />}</group>)}
    </group>
  </group>
);
const Interruptor = () => (
  <group position={[0.59, 1.2, 0.1]} rotation={[0, -Math.PI / 2, 0]}>
    <Bx p={[0, 0, 0]} s={[0.08, 0.12, 0.015]} cor="#F2EEE4" />
    <Bx p={[0, 0.01, 0.01]} s={[0.025, 0.04, 0.012]} cor="#E0DACC" />
  </group>
);
const ArmarioRoupa = () => (
  <group position={[0.6, 0, -6.2]}>
    <Bx p={[0.27, 1.05, 0]} s={[0.5, 2.1, 0.9]} cor="#2A1E14" />{/* nicho */}
    {[-0.22, 0.22].map((z) => <group key={z}>
      <Bx p={[0.02, 1.02, z]} s={[0.03, 2.0, 0.43]} cor="#E8E2D0" map={T.madeira("#E8E2D0")} />
      <Bx p={[-0.01, 1.05, z > 0 ? 0.03 : -0.03]} s={[0.02, 0.16, 0.02]} cor="#B08A3A" />
    </group>)}
    {[-0.47, 0.47].map((z) => <Bx key={"b" + z} p={[0.0, 1.05, z]} s={[0.06, 2.12, 0.05]} cor="#4A2E1C" />)}
    <Bx p={[0.0, 2.12, 0]} s={[0.06, 0.05, 0.99]} cor="#4A2E1C" />
  </group>
);
const Relogio = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cl p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} r1={0.16} h={0.05} cor="#5A3A24" />
    <Cl p={[0, 0, 0.026]} r={[Math.PI / 2, 0, 0]} r1={0.135} h={0.005} cor="#F4F1EA" />
    {[...Array(12)].map((_, i) => <Bx key={i} p={[Math.sin((i / 12) * 6.28) * 0.11, Math.cos((i / 12) * 6.28) * 0.11, 0.03]} s={[0.01, 0.02, 0.004]} cor="#2A2A2E" />)}
    <Bx p={[0.02, 0.03, 0.033]} r={[0, 0, -0.6]} s={[0.012, 0.08, 0.004]} cor="#1E1E22" />
    <Bx p={[-0.03, 0.01, 0.034]} r={[0, 0, 1.3]} s={[0.01, 0.1, 0.004]} cor="#1E1E22" />
  </group>
);
const Plafon = ({ p, aceso, cor = "#FFE6B8" }: { p: V3; aceso: boolean; cor?: string }) => (
  <group position={p}>
    <mesh position={[0, -0.04, 0]} userData={{ semSombra: true }}><sphereGeometry args={[0.16, 16, 8, 0, 6.3, Math.PI / 2, Math.PI / 2]} /><meshToonMaterial color="#F4ECD8" emissive={cor} emissiveIntensity={aceso ? 1 : 0} side={THREE.DoubleSide} /></mesh>
    {aceso && <pointLight position={[0, -0.3, 0]} color={cor} intensity={2.6} distance={7} decay={1.3} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
  </group>
);

// ---------- banheiro ----------
const Pia = () => (
  <group position={[2.8, 0, -3.75]} rotation={[0, -Math.PI / 2, 0]}>
    <Cl p={[0, 0.4, 0.18]} r1={0.08} r2={0.11} h={0.8} cor="#F4F4F0" />{/* coluna */}
    <Bx p={[0, 0.82, 0.24]} s={[0.56, 0.08, 0.44]} cor="#F4F4F0" />
    <mesh position={[0, 0.865, 0.26]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}><circleGeometry args={[0.2, 24]} /><M cor="#D8DCDC" /></mesh>{/* cuba */}
    <Cl p={[0, 0.93, 0.06]} r1={0.015} h={0.12} cor="#C8CCD0" /><Bx p={[0, 0.98, 0.11]} s={[0.025, 0.025, 0.1]} cor="#C8CCD0" />{/* torneira */}
    <Cl p={[0.2, 0.92, 0.1]} r1={0.03} h={0.1} cor="#A8D0E0" />{/* copo das escovas */}
    {[-0.01, 0.01].map((x, i) => <Bx key={x} p={[0.2 + x, 0.99, 0.1]} r={[0, 0, (i ? -1 : 1) * 0.15]} s={[0.01, 0.16, 0.01]} cor={i ? "#E8556B" : "#3A8AC8"} />)}
    <Bx p={[-0.2, 0.88, 0.12]} s={[0.08, 0.02, 0.05]} cor="#F2C230" />{/* sabonete */}
    {/* armarinho de espelho */}
    <Bx p={[0, 1.55, 0.06]} s={[0.5, 0.62, 0.12]} cor="#E8E2D0" />
    <mesh position={[0, 1.55, 0.125]}><planeGeometry args={[0.44, 0.56]} /><meshToonMaterial color="#B8CCD8" emissive="#405060" emissiveIntensity={0.25} /></mesh>
    <Bx p={[0, 1.9, 0.08]} s={[0.56, 0.05, 0.16]} cor="#E8E2D0" />{/* prateleirinha */}
    <Cl p={[-0.18, 1.98, 0.08]} r1={0.03} h={0.12} cor="#F4F1EA" /><Cl p={[0.15, 1.97, 0.08]} r1={0.025} h={0.09} cor="#E8A0B0" />
  </group>
);
const Vaso = () => (
  <group position={[2.2, 0, -4.8]}>
    <Cl p={[0, 0.2, 0.35]} r1={0.13} r2={0.11} h={0.4} cor="#F4F4F0" />
    <mesh position={[0, 0.41, 0.42]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.3, 1]}><torusGeometry args={[0.15, 0.035, 8, 20]} /><M cor="#F4F4F0" /></mesh>{/* assento */}
    <mesh position={[0, 0.405, 0.42]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.3, 1]}><circleGeometry args={[0.13, 20]} /><M cor="#B8C4CC" /></mesh>{/* água */}
    <mesh position={[0, 0.62, 0.18]} rotation={[-1.45, 0, 0]} scale={[1, 1.3, 1]}><cylinderGeometry args={[0.18, 0.18, 0.025, 20]} /><M cor="#F4F4F0" /></mesh>{/* tampa levantada */}
    <Bx p={[0, 0.62, 0.1]} s={[0.4, 0.4, 0.18]} cor="#F4F4F0" />{/* caixa acoplada */}
    <Bx p={[0.12, 0.84, 0.1]} s={[0.05, 0.02, 0.03]} cor="#C8CCD0" />
  </group>
);
const Box = ({ t = 0 }: { t?: number }) => (
  <group>
    <Bx p={[2.2, 0.04, -2.78]} s={[1.2, 0.08, 0.05]} cor="#E8E8E4" />{/* soleira do box */}
    <mesh position={[2.2, 0.009, -2.6]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 12]} /><M cor="#5A6066" /></mesh>{/* ralo */}
    <Cl p={[2.2, 2.05, -2.48]} r={[Math.PI / 2, 0, 0]} r1={0.012} h={0.16} cor="#C8CCD0" />
    <Cl p={[2.2, 1.98, -2.56]} r={[0.4, 0, 0]} r1={0.08} r2={0.05} h={0.1} cor="#E8E8E4" />{/* chuveiro elétrico */}
    <group position={[2.75, 1.2, -2.7]}><Bx p={[0, 0, 0]} s={[0.1, 0.02, 0.3]} cor="#E8E8E4" />{[0, 1, 2].map((i) => <Cl key={i} p={[-0.01, 0.08, -0.1 + i * 0.1]} r1={0.03} h={0.15} cor={["#3A8AC8", "#F2C230", "#E8556B"][i]} />)}</group>{/* xampus */}
    <Cl p={[2.2, 2.2, -3.12]} r={[0, 0, Math.PI / 2]} r1={0.012} h={1.2} cor="#C8CCD0" />{/* varão */}
    {[...Array(12)].map((_, i) => <mesh key={i} position={[1.66 + i * 0.09, 1.12, -3.12 + (i % 2 ? 0.03 : -0.03) + Math.sin(t * 2 + i) * 0.01]} rotation={[0, i % 2 ? 0.5 : -0.5, 0]}><planeGeometry args={[0.1, 2.1]} /><meshToonMaterial map={cortina()} color="#fff" transparent opacity={0.82} side={THREE.DoubleSide} /></mesh>)}
  </group>
);
const Toalhas = () => (
  <>
    <group position={[1.4, 1.35, -4.77]}>
      <Cl p={[0, 0, 0.05]} r={[0, 0, Math.PI / 2]} r1={0.012} h={0.7} cor="#C8CCD0" />
      <Bx p={[-0.12, -0.3, 0.06]} s={[0.36, 0.6, 0.03]} cor="#E8A0B0" />
      <Bx p={[0.2, -0.22, 0.07]} s={[0.22, 0.44, 0.03]} cor="#F4F1EA" />
    </group>
    <group position={[0.63, 1.4, -4.4]} rotation={[0, Math.PI / 2, 0]}>{/* rosto, ao lado da porta */}
      <Bx p={[0, 0.02, 0.03]} s={[0.04, 0.04, 0.06]} cor="#C8CCD0" />
      <Bx p={[0, -0.2, 0.06]} s={[0.26, 0.4, 0.025]} cor="#5AA0C8" />
    </group>
    <group position={[2.77, 0.75, -4.2]}><Cl p={[0, 0, 0]} r={[0, 0, Math.PI / 2]} r1={0.055} h={0.11} cor="#F4F1EA" /><Bx p={[0.03, 0.06, 0]} s={[0.05, 0.01, 0.14]} cor="#C8CCD0" /></group>{/* papel higiênico */}
  </>
);

/** O corredor com o banheiro. `luzCorredor`/`luzBanheiro` ligam os plafons (padrão pela hora); `agua` = poça saindo do banheiro.
 *  `mapa` tira o teto (plano de cima da aprovação). */
export const Corredor = ({ hora, estado = "normal", luzCorredor, luzBanheiro, agua, t = 0, mapa }: { hora: Hora; estado?: "normal" | "abandonado"; luzCorredor?: boolean; luzBanheiro?: boolean; agua?: boolean; t?: number; mapa?: boolean }) => {
  const claro = hora === "dia" || hora === "entardecer";
  const lc = luzCorredor ?? hora === "entardecer", lb = luzBanheiro ?? hora === "noite";
  const largado = estado === "abandonado";
  const papel = T.papel("#E3D7BE", "#D8C8A8");
  const pintado = "#E9E6DC";
  return <group>
    {/* chão e teto */}
    <Plano p={[0, 0, -3.8]} r={[-Math.PI / 2, 0, 0]} w={1.2} h={8.4} cor="#6E4A2C" map={T.taco()} />
    <Plano p={[1.7, 0.001, -3.6]} r={[-Math.PI / 2, 0, 0]} w={2.2} h={2.4} cor="#fff" map={azulejo(2.2, 2.4, "#D8DCE0", "#9AA2A8", 10)} />
    {!mapa && <Plano p={[0, H, -3.8]} r={[Math.PI / 2, 0, 0]} w={1.2} h={8.4} cor="#EDE4D0" map={T.forro()} />}
    {!mapa && <Plano p={[1.7, H, -3.6]} r={[Math.PI / 2, 0, 0]} w={2.2} h={2.4} cor="#F2F0EA" />}
    {/* paredes do corredor */}
    <Parede de={[-0.6, 0.4]} ate={[-0.6, -8]} map={papel} vaos={[{ u: 2.4, w: 1.0, y0: 0, h: 2.12 }, { u: 5.9, w: 1.0, y0: 0, h: 2.12 }]} />
    <Parede de={[0.6, -8]} ate={[0.6, 0.4]} map={papel} vaos={[{ u: 4.5, w: 1.0, y0: 0, h: 2.12 }, { u: 1.8, w: 0.9, y0: 0, h: 2.1 }]} />
    <Parede de={[-0.6, -8]} ate={[0.6, -8]} map={papel} vaos={[{ u: 0.6, w: 1.0, y0: 0, h: 2.12 }]} />
    {/* paredes do banheiro: pintura em cima, azulejo até 1,5 m */}
    <Parede de={[0.6, -4.8]} ate={[2.8, -4.8]} cor={pintado} />
    <Parede de={[2.8, -4.8]} ate={[2.8, -2.4]} cor={pintado} vaos={[{ u: 0.45, w: 0.5, y0: 1.85, h: 0.4 }]} />
    <Parede de={[2.8, -2.4]} ate={[0.6, -2.4]} cor={pintado} />
    {[[-2.7, 0.6], [-4.4, 0.8]].map(([z, w]) => <Plano key={z} p={[0.605, H / 2, z]} r={[0, Math.PI / 2, 0]} w={w} h={H} cor={pintado} />)}
    <Plano p={[0.605, (2.12 + H) / 2, -3.5]} r={[0, Math.PI / 2, 0]} w={1.0} h={H - 2.12} cor={pintado} />
    <Plano p={[1.7, 0.75, -4.79]} w={2.2} h={1.5} cor="#fff" map={azulejo(2.2, 1.5)} />
    <Plano p={[2.79, 0.75, -3.6]} r={[0, -Math.PI / 2, 0]} w={2.4} h={1.5} cor="#fff" map={azulejo(2.4, 1.5)} />
    <Plano p={[1.7, 1.05, -2.41]} r={[0, Math.PI, 0]} w={2.2} h={2.1} cor="#fff" map={azulejo(2.2, 2.1)} />{/* box: azulejo mais alto */}
    {[[-2.7, 0.6], [-4.4, 0.8]].map(([z, w]) => <Plano key={"a" + z} p={[0.61, 0.75, z]} r={[0, Math.PI / 2, 0]} w={w} h={1.5} cor="#fff" map={azulejo(w, 1.5)} />)}
    {[[-4.78, 1.7, 0, 2.2], [-3.6, 2.78, -Math.PI / 2, 2.4]].map(([z, x, r, w]) => <Bx key={"f" + z} p={[x, 1.51, z]} r={[0, r, 0]} s={[w, 0.03, 0.02]} cor="#3A6FA8" />)}{/* faixa de azulejo */}
    {!mapa && <LaFora p={[3.6, 2.0, -4.35]} ry={-Math.PI / 2} hora={hora} w={1.6} h={1.3} />}
    <group position={[2.8, 2.05, -4.35]}>{[-0.24, 0.24].map((z) => <Bx key={z} p={[0, 0, z]} s={[0.08, 0.44, 0.04]} cor="#E8E8E4" />)}<Bx p={[-0.06, 0.02, 0]} r={[0, 0, 0.5]} s={[0.02, 0.36, 0.48]} cor="#C8D4DC" /></group>{/* basculante aberto */}
    {/* portas */}
    <Porta p={[-0.6, 0, -2]} ry={Math.PI / 2} aberta={largado ? 0.5 : 0} />
    <Porta p={[-0.6, 0, -5.5]} ry={Math.PI / 2} cor="#6A4428" />
    <Porta p={[0, 0, -8]} ry={0} cor="#5A3A24" />
    <Porta p={[0.6, 0, -3.5]} ry={Math.PI / 2} aberta={1.4} cor="#E8E2D0" />
    {[[-0.66, -5.5, Math.PI / 2], [0, -8.06, 0]].map(([x, z, r]) => <mesh key={"fr" + z} position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, r]} userData={{ semSombra: true }}><planeGeometry args={[0.85, 0.1]} /><meshBasicMaterial color="#0E0C10" transparent opacity={0.85} /></mesh>)}{/* fresta escura */}
    {/* corredor: móveis e coisas */}
    {!largado && <mesh position={[0, 0.006, -3.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.66, 6.6]} /><M cor="#fff" map={passadeira()} /></mesh>}
    <Aparador limpo={!largado} />
    <Interruptor />
    <Tomada p={[-0.59, 0.32, -3.2]} ry={Math.PI / 2} />
    <ArmarioRoupa />
    <Relogio p={[0, 2.42, -7.97]} />
    <Quadrinho p={[-0.58, 1.6, -0.6]} r={[0, Math.PI / 2, 0]} w={0.36} h={0.46} oval chave="c-avos" desenho={desenhoFoto("#C8BEA8", ["#3A2A20", "#5A4A3A"])} />
    <Quadrinho p={[-0.58, 1.65, -3.7]} r={[0, Math.PI / 2, largado ? 0.25 : 0.06]} w={0.5} h={0.36} chave="c-paisagem" moldura="#6A4428" desenho={desenhoPaisagem} />
    <Quadrinho p={[-0.58, 1.6, -4.4]} r={[0, Math.PI / 2, 0]} w={0.28} h={0.36} chave="c-santo" desenho={desenhoSanto} />
    <Quadrinho p={[-0.58, 1.55, -6.8]} r={[0, Math.PI / 2, largado ? -0.4 : -0.1]} w={0.42} h={0.32} chave="c-familia" moldura="#2A2A2E" desenho={desenhoFoto("#9AB0C0", ["#A8452F", "#2A4A6A", "#C8A24A", "#5A7A3A"])} />
    <Quadrinho p={[0.58, 1.6, -5.1]} r={[0, -Math.PI / 2, 0]} w={0.32} h={0.42} chave="c-formatura" moldura="#C9A14A" desenho={desenhoFoto("#2A3550", ["#1E1E22"])} />
    <group position={[-0.45, 0, -7.75]} rotation={[0.12, 0, 0.12]}><Cl p={[0, 0.45, 0]} r1={0.012} h={0.9} cor="#2A2A2E" /><Cl p={[0, 0.55, 0]} r1={0.06} r2={0.03} h={0.6} cor="#2A3A5A" /><mesh position={[0, 0.92, 0.03]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.035, 0.008, 4, 10, Math.PI]} /><M cor="#2A2A2E" /></mesh></group>{/* guarda-chuva */}
    {!largado && [-0.08, 0.06].map((x) => <Bx key={"ch" + x} p={[x - 0.2, 0.02, -3.1 - x]} r={[0, 0.5 + x, 0]} s={[0.1, 0.03, 0.26]} cor="#7A4E2D" />)}{/* chinelos */}
    <Plafon p={[0, H, -2.4]} aceso={lc} />
    <Plafon p={[0, H, -6.0]} aceso={lc} />
    {/* banheiro */}
    <Plafon p={[1.7, H, -3.6]} aceso={lb} cor="#F2F4FF" />
    <Pia />
    <Vaso />
    <Box t={t} />
    <Toalhas />
    <Bx p={[1.6, 0.01, -3.3]} s={[0.6, 0.015, 0.4]} cor="#5AA0C8" />{/* tapetinho */}
    <Cl p={[2.6, 0.15, -4.6]} r1={0.1} r2={0.085} h={0.3} cor="#E8E8E4" />{/* lixeira */}
    <Cl p={[0.95, 0.27, -4.5]} r1={0.2} r2={0.17} h={0.54} cor="#C8A06A" />{/* cesto de roupa suja */}
    <mesh position={[0.95, 0.56, -4.5]}><sphereGeometry args={[0.16, 10, 6, 0, 6.3, 0, 1.5]} /><M cor="#3A6FA8" /></mesh>
    {/* camadas */}
    {agua && <>
      <mesh position={[0.9, 0.004, -3.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]} userData={{ semSombra: true }}><circleGeometry args={[0.45, 28]} /><meshToonMaterial color="#1A2026" transparent opacity={0.55} /></mesh>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.15 - i * 0.05, 0.011, -3.9 - i * 0.55]} rotation={[-Math.PI / 2, 0, 0.2 * (i % 2 ? 1 : -1)]} scale={[0.6, 1, 1]} userData={{ semSombra: true }}><circleGeometry args={[0.1, 14]} /><meshToonMaterial color="#1A2026" transparent opacity={0.5} /></mesh>)}{/* pegadas molhadas */}
    </>}
    {largado && [[-0.58, 1.2, -1.2], [0.58, 2.2, -6.9], [-0.58, 2.4, -5.0]].map(([x, y, z], i) => <mesh key={"m" + i} position={[x * 0.995, y, z]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} userData={{ semSombra: true }}><circleGeometry args={[0.35 + i * 0.1, 18]} /><meshBasicMaterial color="#3A2E1E" transparent opacity={0.3} /></mesh>)}{/* manchas */}
    {claro && !mapa && <Luz pos={[0, 1.9, 2.2]} alvo={[0, 0.3, -6]} intensidade={hora === "dia" ? 1.6 : 1.2} cor={hora === "dia" ? "#FFF0D8" : "#FFB878"} angulo={0.5} />}{/* luz da sala entrando */}
    {claro && <pointLight position={[2.4, 2.1, -4.2]} color="#FFF4E0" intensity={1.4} distance={4} decay={1.2} />}{/* basculante */}
  </group>;
};
