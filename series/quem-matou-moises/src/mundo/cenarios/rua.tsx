// RUA DE BAIRRO (base fixa): a rua de comércio e casas de modelos/bairro.tsx, travada na semente 3 (sempre os mesmos prédios).
// Metros. Rua de 8 m (x −4…4) correndo em −z; calçadas de 2,6 m; fachadas em x = ±6,6. Câmera: yaw 0 = olhando para −z.
// Fixos: carro bege com caixas (−2,85; −6), carro vinho (2,85; −21), orelhão (5; −9), semáforo e faixa (z −15,5…−17),
// bar na calçada (5,6; −24,5), moto de entrega, ponto de ônibus (−5,2; −27), árvores, lixeiras, postes a cada 15 m com fios.
// Camadas: hora, clima (chuva = poças e pingos), estado (normal, festa com bandeirinhas, apagão com os postes apagados).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { Chuva, Clima, Encaixe, Hora, V3 } from "./pecas-base";
import { noiteDe } from "./fora-pecas";
import { Arvore, BarNaCalcada, Bx, Carro, Chao, Cl, FACE, Fio, Lixeira, Moto, Orelhao, POSTES, Poste, Predio, RUA, Semaforo, Torres, canvasTex, ruaDe, topo } from "./bairro";

export const SEMENTE = 3;
export const OLHOS: Record<string, V3> = {
  calcada: [-RUA - 1.1, 1.6, 3], meio_da_rua: [0, 1.6, -4], dentro_do_carro: [-RUA + 1.53, 1.42, -5.85], ponto_de_onibus: [-RUA - 1.6, 1.55, -27.3],
};
export const ALVOS: Record<string, V3> = { fundo: [0.5, 2.6, -40], bar: [RUA + 1.6, 1.0, -24.5], esquina: [RUA + 1.2, 1.5, -16], carro: [-RUA + 1.15, 1.0, -6] };
export const ENCAIXES: Record<string, Encaixe> = {
  carro_parado: { p: [-RUA + 1.15, 0, -6], ry: 0, nota: "carro bege estacionado: alguém dentro, porta aberta" },
  esquina: { p: [RUA + 1.3, 0.15, -16.2], ry: -Math.PI / 2, nota: "esquina do semáforo: figura parada" },
  janela_acesa: { p: [-FACE + 0.05, 5.8, -12], ry: Math.PI / 2, nota: "janela do 1º andar à esquerda: silhueta" },
  placa_loja: { p: [FACE - 0.25, 3.05, -11], ry: -Math.PI / 2, nota: "placa de loja da direita: nome trocável pela série" },
  orelhao: { p: [RUA + 1.0, 0.15, -9], ry: -Math.PI / 2, nota: "orelhão: toca sozinho" },
  bueiro: { p: [RUA - 0.5, 0, -30], ry: 0, nota: "bueiro: olhos, mão, voz" },
  ponto_de_onibus: { p: [-RUA - 1.3, 0.15, -27], ry: Math.PI / 2, nota: "ponto de ônibus: alguém esperando" },
  bar: { p: [RUA + 1.6, 0.15, -24.5], ry: -Math.PI / 2, nota: "mesas do bar na calçada: figurantes" },
  meio_da_rua: { p: [0, 0, -12], ry: 0, nota: "meio da rua: algo no asfalto, figura no farol" },
};
export const SOM: Record<Hora, string> = {
  dia: "carros, moto, gente conversando, rádio da loja, ônibus freando",
  entardecer: "bar enchendo, portas de aço descendo, cachorro",
  noite: "poste zumbindo, bar ao longe, cachorro, uma moto passando",
  madrugada: "quase nada: o semáforo estalando, um cachorro, vento nos fios",
};

/** Ponto de ônibus de concreto com cobertura e banco. */
const PontoOnibus = ({ p }: { p: V3 }) => (
  <group position={p}>
    {[-0.9, 0.9].map((z) => <Bx key={z} p={[-0.4, 1.2, z]} s={[0.1, 2.4, 0.1]} cor="#8A8680" />)}
    <Bx p={[0, 2.45, 0]} s={[1.3, 0.1, 2.2]} cor="#6A6E74" r={[0, 0, -0.08]} />
    <Bx p={[-0.55, 1.2, 0]} s={[0.05, 1.6, 2.0]} cor="#9AB0C0" />
    <Bx p={[-0.25, 0.45, 0]} s={[0.4, 0.06, 1.6]} cor="#7A5A3A" />
    <mesh position={[-0.52, 1.6, 0.4]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.8, 1.0]} /><meshToonMaterial map={canvasTex("cartaz-onibus", 128, 160, (c) => { c.fillStyle = "#F2C230"; c.fillRect(0, 0, 128, 160); c.fillStyle = "#C8302C"; c.font = "bold 26px sans-serif"; c.textAlign = "center"; c.fillText("SHOW", 64, 50); c.fillStyle = "#1E1E22"; c.font = "16px sans-serif"; c.fillText("SÁBADO 20H", 64, 90); })} /></mesh>
    <Cl p={[0.35, 1.3, 1.05]} r1={0.04} h={2.6} cor="#5A5A60" /><mesh position={[0.35, 2.4, 1.05]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.22, 20]} /><meshToonMaterial color="#1E4FA0" side={THREE.DoubleSide} /></mesh>{/* placa do ponto */}
  </group>
);
/** Varal de bandeirinhas atravessando a rua (festa). */
const Bandeirinhas = ({ z }: { z: number }) => {
  const n = 22, cores = ["#E8556B", "#F2C230", "#3A8AC8", "#2F8A4A", "#F28A30"];
  return <group>
    <Fio a={[-FACE, 5.2, z]} b={[FACE, 5.2, z]} cai={0.9} />
    {[...Array(n)].map((_, i) => { const t = (i + 0.5) / n, x = -FACE + t * 2 * FACE, y = 5.2 - 0.9 * 4 * t * (1 - t) - 0.18; return <mesh key={i} position={[x, y, z]} rotation={[0, 0, Math.PI]}><circleGeometry args={[0.2, 3]} /><meshToonMaterial color={cores[i % 5]} side={THREE.DoubleSide} /></mesh>; })}
  </group>;
};

/** A rua inteira. Ponha junto com <LuzFora />. */
export const Rua = ({ hora, clima = "limpo", estado = "normal", t = 0, mapa }: { hora: Hora; clima?: Clima; estado?: "normal" | "festa" | "apagao"; t?: number; mapa?: boolean }) => {
  const predios = useMemo(() => ruaDe(SEMENTE).filter((b) => b.z0 > -110), []);
  const noite = noiteDe(hora), postes = (hora !== "dia") && estado !== "apagao";
  return <group>
    {!mapa && <Torres noite={noite && estado !== "apagao"} />}
    <Chao pocas={clima === "chuva"} />
    {predios.map((b) => <Predio key={b.i} b={b} noite={noite && estado !== "apagao"} />)}
    {POSTES.slice(0, 8).map((p, k) => <Poste key={k} {...p} luz={postes} />)}
    {POSTES.slice(0, 6).map((p, k) => <React.Fragment key={k}>
      <Fio a={topo(p)} b={topo(POSTES[k + 2])} cai={0.6} /><Fio a={[topo(p)[0], 7.6, p.z]} b={[topo(POSTES[k + 2])[0], 7.6, POSTES[k + 2].z]} cai={0.8} />
      {k % 2 === 0 && <Fio a={topo(p)} b={topo(POSTES[k + 1])} cai={0.9} />}
    </React.Fragment>)}
    <Carro p={[-RUA + 1.15, 0, -6]} cor="#C9BFA8" placa="QRT-2B71" caixas />
    <Carro p={[RUA - 1.15, 0, -21]} ry={Math.PI} cor="#7A2A2E" placa="KJH-5C02" />
    <Carro p={[-RUA + 1.15, 0, -34]} cor="#2E4A6A" placa="MNB-8D44" />
    <Carro p={[RUA - 1.15, 0, -52]} ry={Math.PI} cor="#3A3A3E" placa="FGT-1A90" />
    <Arvore p={[-RUA - 0.9, 0.15, -14]} /><Arvore p={[RUA + 0.9, 0.15, -30]} /><Arvore p={[-RUA - 0.9, 0.15, -46]} />
    <Orelhao p={[RUA + 1.0, 0.15, -9]} ry={-Math.PI / 2} /><Lixeira p={[-RUA - 0.5, 0.15, -2]} /><Lixeira p={[RUA + 0.5, 0.15, -40]} />
    <Semaforo p={[RUA + 0.5, 0.15, -15.5]} />
    <BarNaCalcada p={[RUA + 1.6, 0.15, -24.5]} /><Moto p={[RUA - 0.6, 0, -12]} />
    <PontoOnibus p={[-RUA - 1.3, 0.15, -27]} />
    {[[-RUA - 0.3, -8.5], [RUA + 0.3, -36]].map(([x, z]) => <Bx key={z} p={[x, 0.4, z]} s={[0.12, 0.8, 0.12]} cor="#E8E4D8" />)}{/* frades da calçada */}
    {estado === "festa" && [-8, -18, -30, -42].map((z) => <Bandeirinhas key={z} z={z} />)}
    {clima === "chuva" && <Chuva centro={[0, 7, -14]} t={t} caixa={[16, 14, 30]} n={3000} />}
    {clima === "chuva" && [...Array(8)].map((_, i) => <mesh key={"p" + i} rotation={[-Math.PI / 2, 0, 0]} position={[(rnd(i) - 0.5) * 6, 0.01, -4 - i * 5.5]} scale={[1.6, 1, 1]} userData={{ semSombra: true }}><circleGeometry args={[0.5 + rnd(i + 3) * 0.5, 20]} /><meshBasicMaterial color={postes ? "#6A5A40" : "#3A4050"} transparent opacity={0.35} /></mesh>)}{/* reflexo das luzes nas poças */}
  </group>;
};
