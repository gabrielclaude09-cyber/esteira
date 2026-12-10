// Personagem-base: um componente para todos. O corpo vem do arquétipo (travado, corpo.tsx);
// tudo o que a série muda vem da Camada (dado puro: cores, tecidos, cabelo, peças de roupa e acessórios).
// Personagem novo numa série = escolher o arquétipo e preencher uma Camada. Nada de modelar do zero.
import React, { useRef } from "react";
import * as THREE from "three";
import { rnd } from "./pecas";
import { raio, torno, useContorno } from "./acabamento";
import {
  ARQUETIPOS, Arq, Algas, Anel, Mat, Bloco, Braco, Calcado, Calota, Cone, Esf, Mao, Membro, Olho, OlhoBotao, OlhoGelado, Olhos, Pes, Perna, Pingos, Pose, Tecido, Tubo, V3, tecido, kDe,
} from "./corpo";

export type Cabelo = "curto" | "espetado" | "cacheado" | "rabo" | "coque_alto" | "coque_vo" | "chiquinhas" | "penteado" | "solto" | "colado" | "longo_colado" | "lados" | "nenhum";
/** Peças fixas do vocabulário. cor/cor2/cor3 conforme a peça (ver PECAS.md). */
export type Peca =
  // cabeça
  | "brinco" | "brinco_bola" | "oculos" | "gorro_natal" | "gorro_noel" | "gorro_duende" | "chapeu_palha" | "chapeu_coco" | "tiara_chifre" | "lenco_cabeca" | "flor_cabelo" | "capuz_capa" | "barba_grande" | "bigode" | "algas"
  // tronco
  | "moletom" | "gola_alta" | "gola_redonda" | "gola_pelo" | "gola_pontas" | "colarinho" | "camisa" | "botoes" | "botoes_duplos" | "alamares" | "cinto" | "terno" | "flor_lapela" | "suspensorio" | "lenco_pescoco" | "avental" | "xale" | "faixa" | "faixa_pelo" | "laco_costas" | "pingos"
  // mãos
  | "sino";
export type Extra = { tipo: Peca; cor: string; cor2?: string; cor3?: string };
type Pano = { cor: string; tecido?: Tecido; estampa?: string };

export type Camada = {
  nome: string; arq: Arq;
  pele: string; iris: string; cabelo: { cor: string; forma: Cabelo };
  /** tronco e braços; manga curta mostra o antebraço */ cima: Pano & { manga?: "longa" | "curta"; punho?: string; punhoTecido?: Tecido };
  /** pernas: cor "pele" = perna de fora; curta = bermuda (canela de fora) */ pernas: Pano & { curta?: boolean };
  /** barra que desce do quadril: casaco comprido, vestido, capa, saia. comp em k (0,12 a 0,75); abre = quanto alarga embaixo */
  saia?: Pano & { comp: number; abre: number; barra?: string; barraTecido?: Tecido };
  pes: Pes;
  extras?: Extra[];
  /** rosto */ olho?: "normal" | "gelado" | "botao"; olhosPadrao?: Olhos; boca?: "normal" | "sorriso" | "costurada" | "escondida" | "afogada";
  labio?: string; bochecha?: string; sobrancelha?: string; nariz?: "normal" | "vermelho" | "furos"; orelha?: "normal" | "pontuda";
  /** textura da pele (pano de boneco, enrugada de afogado) */ peleTecido?: Tecido; luvas?: string;
};

export type Props = {
  c: Camada; p?: V3; ry?: number; pose?: Pose; olhos?: Olhos; bracoE?: Braco; bracoD?: Braco;
  cabeca?: V3; boca?: number; escala?: number; assento?: number; curva?: number; halo?: number;
  /** objeto na mão direita */ maoD?: React.ReactNode; maoE?: React.ReactNode;
};

export const Personagem = (props: Props) => {
  const { c, p = [0, 0, 0], ry = 0, pose = "em_pe", bracoE = [0, 0.1], bracoD = [0, 0.1], escala = 1, assento = 0.45 } = props;
  const A = ARQUETIPOS[c.arq];
  const R = A.rosto;
  const ex = (t: Peca) => c.extras?.find((e) => e.tipo === t);
  const coro = c.arq === "coro_adulto" || c.arq === "coro_adulta";
  // coro adulto: cabeça caída de lado, cada um para um lado (pela posição)
  const torto = coro ? (rnd(Math.round(p[0] * 7 + p[2] * 13) + 3) > 0.5 ? 1 : -1) * (0.32 + 0.2 * rnd(Math.round(p[0] * 5 - p[2] * 3) + 9)) : 0;
  const cb = props.cabeca ?? [0, 0, 0];
  const cabeca: V3 = coro ? [cb[0] + 0.12, cb[1], cb[2] + torto] : cb;
  const curva = props.curva ?? A.curva ?? 0;
  const olhos: Olhos = props.olhos ?? c.olhosPadrao ?? "normal";
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const boca = props.boca ?? 0;
  const rc = A.rc, k = kDe(c.arq), P = A.perfil;
  const yQ = pose === "em_pe" ? 0.78 * k : pose === "sentado" ? assento : pose === "ajoelhado" ? 0.45 * k : 0.1 * k;
  const ombroY = 0.52 * k, ombroX = (raio(P, 0.52) + 0.03) * k;
  const pesc = (A.pescoco ?? 0) * k;
  const yCab = 0.7 * k + rc + pesc;
  const frente = (y: number) => raio(P, y) * k; // raio do tronco na altura y (em k, acima do quadril)
  const peleMap = tecido(c.peleTecido, c.pele);
  const cimaMap = tecido(c.cima.tecido, c.cima.cor, c.cima.estampa);
  const pernaPele = c.pernas.cor === "pele";
  const calca = pernaPele ? c.pele : c.pernas.cor, calcaMap = pernaPele ? peleMap : tecido(c.pernas.tecido, c.pernas.cor, c.pernas.estampa);
  const saiaMap = c.saia && tecido(c.saia.tecido, c.saia.cor, c.saia.estampa);
  const cab = c.cabelo.cor, sob = c.sobrancelha ?? cab;
  const olheira = coro ? "#56645E" : undefined;

  // ---------- cabelo ----------
  const cabelo = (() => {
    switch (c.cabelo.forma) {
      case "nenhum": return null;
      case "curto": return <Calota rc={rc} cor={cab} frente={0.36} s={1.04} />;
      case "espetado": return <><Calota rc={rc} cor={cab} frente={0.42} />
        {[...Array(7)].map((_, i) => <mesh key={i} position={[(i - 3) * rc * 0.22, rc * 0.82, rc * 0.45 - Math.abs(i - 3) * rc * 0.05]} rotation={[0.9, 0, (i - 3) * 0.2]}><coneGeometry args={[rc * 0.16, rc * 0.42, 6]} /><Mat cor={cab} /></mesh>)}</>;
      case "cacheado": return <><Calota rc={rc} cor={cab} frente={0.42} s={1.07} />
        {[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2; return <Esf key={i} p={[Math.sin(a) * rc * 0.6, rc * (0.86 - 0.05 * Math.cos(a)), Math.cos(a) * rc * 0.55 - rc * 0.05]} s={[rc * 0.2, rc * 0.14, rc * 0.2]} cor={cab} />; })}</>;
      case "rabo": return <><Calota rc={rc} cor={cab} frente={0.4} s={1.05} />
        <Esf p={[rc * 0.25, rc * 0.62, rc * 0.62]} r={[0.3, 0, -0.5]} s={[rc * 0.55, rc * 0.18, rc * 0.3]} cor={cab} />
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.8, rc * 0.25, -rc * 0.3]} s={[rc * 0.3, rc * 0.45, rc * 0.6]} cor={cab} />)}
        <group position={[0, rc * 0.38, -rc * 1.05]} rotation={[0.35, 0, 0]}>
          <Esf p={[0, -rc * 0.45, -rc * 0.06]} s={[rc * 0.26, rc * 0.55, rc * 0.24]} cor={cab} />
          <Cone p={[0, -rc * 1.05, -rc * 0.08]} r={[Math.PI, 0, 0]} raioC={rc * 0.18} h={rc * 0.4} cor={cab} />
        </group></>;
      case "coque_alto": return <><Calota rc={rc} cor={cab} frente={0.4} s={1.05} />
        <Esf p={[0, rc * 0.2, -rc * 0.75]} s={[rc * 0.85, rc * 0.7, rc * 0.4]} cor={cab} />
        <Esf p={[0, rc * 0.45, -rc * 1.05]} s={[rc * 0.38, rc * 0.36, rc * 0.34]} cor={cab} />
        <Bloco p={[0, rc * 0.45, -rc * 1.3]} r={[0, 0, 0.3]} d={[rc * 0.6, rc * 0.08, rc * 0.08]} cor="#7A4E2D" /></>;
      case "coque_vo": return <><Calota rc={rc} cor={cab} frente={0.42} s={1.04} />
        <Esf p={[0, rc * 0.85, -rc * 0.55]} s={[rc * 0.42, rc * 0.36, rc * 0.4]} cor={cab} /></>;
      case "chiquinhas": return <><Calota rc={rc} cor={cab} frente={0.42} />
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.9, -rc * 0.25, -rc * 0.25]} s={[rc * 0.32, rc * 0.55, rc * 0.3]} cor={cab} />)}</>;
      case "penteado": return <><Calota rc={rc} cor={cab} frente={0.38} s={1.05} />
        <Esf p={[-rc * 0.2, rc * 0.82, rc * 0.25]} r={[0.3, 0, 0.4]} s={[rc * 0.65, rc * 0.2, rc * 0.45]} cor={cab} />
        <Bloco p={[rc * 0.32, rc * 0.92, rc * 0.2]} r={[0.2, 0, -0.3]} d={[rc * 0.02, rc * 0.04, rc * 0.6]} cor={"#" + new THREE.Color(cab).multiplyScalar(0.7).getHexString()} sem /></>;
      case "solto": return <><Calota rc={rc} cor={cab} frente={0.42} s={1.05} />
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.85, -rc * 0.3, -rc * 0.2]} s={[rc * 0.3, rc * 0.55, rc * 0.4]} cor={cab} />)}</>;
      case "colado": case "longo_colado": return <>
        <group scale={[0.92, R.s[1], 1]}><Calota rc={rc} cor={cab} frente={0.44} s={1.05} /></group>
        {c.cabelo.forma === "longo_colado" && <>
          {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.8, -rc * 0.55, -rc * 0.25]} s={[rc * 0.3, rc * 0.95, rc * 0.34]} cor={cab} />)}
          <Esf p={[0, -rc * 0.5, -rc * 0.7]} s={[rc * 0.85, rc * 1.05, rc * 0.4]} cor={cab} />
        </>}</>;
      case "lados": return <>
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.85, -rc * 0.05, -rc * 0.2]} s={[rc * 0.35, rc * 0.5, rc * 0.5]} cor={cab} />)}
        <Esf p={[0, -rc * 0.2, -rc * 0.42]} s={[rc * 0.92, rc * 0.78, rc * 0.62]} cor={cab} map={tecido("pelo", cab)} /></>;
    }
  })();

  // ---------- acessórios da cabeça ----------
  const e = (t: Peca, f: (x: Extra) => React.ReactNode) => { const x = ex(t); return x ? <React.Fragment key={t}>{f(x)}</React.Fragment> : null; };
  const naCabeca = <>
    {e("brinco", (x) => [1, -1].map((l) => <Esf key={l} p={[l * rc * 1.0, -rc * 0.3, 0]} s={[rc * 0.07, rc * 0.07, rc * 0.07]} cor={x.cor} brilho={0.2} />))}
    {e("brinco_bola", (x) => [1, -1].map((l) => <group key={l} position={[l * rc * 1.0, -rc * 0.38, rc * 0.02]}>
      <Tubo p={[0, rc * 0.08, 0]} r1={0.004} h={rc * 0.12} cor="#D8A531" sem />
      <Tubo p={[0, -rc * 0.02, 0]} r1={rc * 0.045} h={rc * 0.05} cor="#D8A531" brilho={0.2} />
      <Esf p={[0, -rc * 0.15, 0]} s={[rc * 0.12, rc * 0.12, rc * 0.12]} cor={x.cor} brilho={0.25} />
      <Esf p={[rc * 0.04, -rc * 0.11, rc * 0.08]} s={[rc * 0.03, rc * 0.03, rc * 0.02]} cor="#FFFFFF" brilho={1} sem />
    </group>))}
    {e("oculos", (x) => <>
      {[1, -1].map((l) => <Anel key={l} p={[l * rc * 0.36, rc * 0.08, rc * 1.04]} raioA={rc * 0.26} tubo={rc * 0.03} cor={x.cor} sem />)}
      <Bloco p={[0, rc * 0.1, rc * 1.05]} d={[rc * 0.2, rc * 0.03, rc * 0.03]} cor={x.cor} sem />
      {[1, -1].map((l) => <Bloco key={"h" + l} p={[l * rc * 0.68, rc * 0.1, rc * 0.4]} r={[0, l * 1.35, 0]} d={[rc * 1.1, rc * 0.03, rc * 0.03]} cor={x.cor} sem />)}
    </>)}
    {e("gorro_natal", (x) => <group position={[0, rc * 0.7, -rc * 0.05]} rotation={[-0.15, 0, 0.35]}>
      <Tubo r1={rc * 1.02} h={rc * 0.25} cor={x.cor2 ?? "#F4F1EA"} map={tecido("pelo", x.cor2 ?? "#F4F1EA")} />
      <Cone p={[0, rc * 0.6, 0]} r={[0, 0, -0.5]} raioC={rc * 0.95} h={rc * 1.1} cor={x.cor} />
      <Esf p={[rc * 0.55, rc * 0.95, 0]} s={[rc * 0.2, rc * 0.2, rc * 0.2]} cor={x.cor2 ?? "#F4F1EA"} map={tecido("pelo", x.cor2 ?? "#F4F1EA")} />
    </group>)}
    {e("gorro_noel", (x) => <group position={[0, rc * 0.62, -rc * 0.05]} rotation={[-0.25, 0, 0]}>
      <Tubo r1={rc * 1.06} h={rc * 0.3} cor={x.cor2 ?? "#F4F1EA"} map={tecido("pelo", x.cor2 ?? "#F4F1EA")} />
      <Cone p={[0, rc * 0.55, -rc * 0.25]} r={[-0.7, 0, 0]} raioC={rc * 0.98} h={rc * 1.2} cor={x.cor} map={tecido(c.cima.tecido, x.cor)} />
      <Esf p={[0, rc * 0.7, -rc * 0.95]} s={[rc * 0.24, rc * 0.24, rc * 0.24]} cor={x.cor2 ?? "#F4F1EA"} map={tecido("pelo", x.cor2 ?? "#F4F1EA")} />
    </group>)}
    {e("gorro_duende", (x) => <group position={[0, rc * 0.5, -rc * 0.04]} rotation={[-0.1, 0, 0.08]} scale={[R.s[0], 1, R.s[2]]}>
      <Tubo r1={rc * 0.98} r2={rc * 1.0} h={rc * 0.24} cor={x.cor2 ?? "#C8302C"} map={tecido("feltro", x.cor2 ?? "#C8302C")} />
      <group position={[0, rc * 0.1, 0]} rotation={[0, 0, -0.18]}>
        <Cone p={[0, rc * 0.5, 0]} raioC={rc * 0.86} h={rc * 1.0} cor={x.cor} map={tecido("feltro", x.cor)} />
        <Esf p={[0, rc * 1.02, 0]} s={[rc * 0.15, rc * 0.15, rc * 0.15]} cor={x.cor3 ?? "#D8A531"} brilho={0.25} />
      </group>
    </group>)}
    {e("chapeu_palha", (x) => <group position={[0, rc * 0.8, 0]} rotation={[-0.08, 0, 0]}>
      <Tubo r1={rc * 1.45} h={rc * 0.06} cor={x.cor} seg={24} />
      <Tubo p={[0, rc * 0.2, 0]} r1={rc * 0.82} r2={rc * 0.9} h={rc * 0.4} cor={x.cor} seg={24} />
      <Tubo p={[0, rc * 0.06, 0]} r1={rc * 0.91} h={rc * 0.1} cor={x.cor2 ?? "#E8556B"} seg={24} />
    </group>)}
    {e("chapeu_coco", (x) => <group position={[0, rc * 1.0, -rc * 0.02]} rotation={[-0.12, 0, 0.06]}>
      <mesh scale={[rc * 0.9, rc * 0.62, rc * 0.92]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat cor={x.cor} /></mesh>
      <Tubo p={[0, 0.005, 0]} r1={rc * 1.25} h={rc * 0.05} cor={x.cor} seg={24} />
      <Tubo p={[0, rc * 0.07, 0]} r1={rc * 0.91} h={rc * 0.1} cor={x.cor2 ?? "#3B4638"} seg={24} />
      {ex("algas") && <Algas cor={ex("algas")!.cor} comp={rc * 0.6} pontos={[[rc * 1.1, 0, rc * 0.3], [-rc * 1.15, 0, -rc * 0.2], [rc * 0.3, 0, -rc * 1.2]]} />}
    </group>)}
    {e("tiara_chifre", (x) => <>
      {[1, -1].map((l) => <group key={l} position={[l * rc * 0.55, rc * 0.95, 0]} rotation={[0, 0, -l * 0.35]}>
        <Tubo p={[0, rc * 0.22, 0]} r1={rc * 0.05} r2={rc * 0.07} h={rc * 0.45} cor={x.cor} />
        <Tubo p={[l * rc * 0.12, rc * 0.3, 0]} r={[0, 0, -l * 0.9]} r1={rc * 0.035} h={rc * 0.22} cor={x.cor} />
        <Tubo p={[-l * rc * 0.08, rc * 0.42, 0]} r={[0, 0, l * 0.7]} r1={rc * 0.03} h={rc * 0.16} cor={x.cor} />
      </group>)}
      <Anel p={[0, rc * 0.25, 0]} r={[0.15, 0, 0]} raioA={rc * 1.0} tubo={rc * 0.045} arco={Math.PI} cor={x.cor2 ?? "#5C3A22"} />
    </>)}
    {e("lenco_cabeca", (x) => <mesh position={[0, rc * 0.35, -rc * 0.05]} rotation={[-0.35, 0, 0]} scale={[rc * 1.1, rc * 1.0, rc * 1.12]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.32]} /><Mat cor={x.cor} /></mesh>)}
    {e("flor_cabelo", (x) => <Esf p={[rc * 0.75, rc * 0.55, rc * 0.4]} s={[rc * 0.16, rc * 0.16, rc * 0.1]} cor={x.cor} sem />)}
    {e("capuz_capa", (x) => <group position={[0, rc * 0.1, -rc * 0.08]}>
      <mesh scale={[rc * 1.22, rc * 1.2, rc * 1.2]} rotation={[-0.75, 0, 0]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.68]} /><Mat cor={x.cor} map={tecido(c.cima.tecido, x.cor)} lado={THREE.DoubleSide} /></mesh>
      <Anel p={[0, 0, rc * 0.25]} r={[0.2, 0, 0]} raioA={rc * 1.05} tubo={rc * 0.07} arco={Math.PI} cor={x.cor} map={tecido(c.cima.tecido, x.cor)} />
    </group>)}
    {e("barba_grande", (x) => <>
      <group position={[0, -rc * 0.55, rc * 0.45]}>
        {[...Array(13)].map((_, i) => { const a = (i / 12 - 0.5) * 2.4; return <Esf key={i} p={[Math.sin(a) * rc * 0.62, -rc * (0.15 + Math.cos(a) * 0.55), Math.cos(a) * rc * 0.35]} s={[rc * 0.34, rc * (0.45 + 0.35 * Math.cos(a)), rc * 0.32]} cor={rnd(i) > 0.6 ? "#E6E1D6" : x.cor} />; })}
        <Esf p={[0, -rc * 0.9, rc * 0.3]} s={[rc * 0.5, rc * 0.6, rc * 0.35]} cor={x.cor} />
      </group>
      {[1, -1].map((l) => <Esf key={"b" + l} p={[l * rc * 0.24, -rc * 0.34, rc * 0.92]} r={[0, 0, -l * 0.35]} s={[rc * 0.32, rc * 0.12, rc * 0.14]} cor={x.cor} />)}
    </>)}
    {e("bigode", (x) => [1, -1].map((l) => <Esf key={l} p={[l * rc * 0.12, -rc * 0.29, rc * 0.93]} r={[0, 0, l * 0.25]} s={[rc * 0.13, rc * 0.035, rc * 0.04]} cor={x.cor} sem />))}
    {e("algas", (x) => <Algas cor={x.cor} comp={rc * (c.cabelo.forma === "longo_colado" ? 1.5 : 1.0)}
      pontos={[[rc * 0.85, rc * 0.4, -rc * 0.1], [rc * 0.95, rc * 0.75, 0], [-rc * 0.95, rc * 0.8, rc * 0.1], [-rc * 0.6, rc * 0.85, -rc * 0.6], [-rc * 0.9, rc * 0.3, 0], [rc * 0.5, rc * 0.7, -rc * 0.6], [-rc * 0.4, rc * 0.6, -rc * 0.8], [0, rc * 0.2, -rc * 1.0], [rc * 0.7, rc * 0.75, rc * 0.4]]} />)}
  </>;

  // ---------- cabeça ----------
  const corOlhoPele = olheira ?? c.pele;
  const forma = c.boca ?? "normal";
  const cabecaG = (
    <group position={[0, yCab, 0]} rotation={cabeca}>
      <Esf s={[rc * R.s[0], rc * R.s[1], rc * R.s[2]]} cor={c.pele} map={peleMap} />
      {c.orelha === "pontuda"
        ? [1, -1].map((l) => <Cone key={l} p={[l * rc * 1.05, rc * 0.15, 0]} r={[0, 0, -l * 1.1]} raioC={rc * 0.16} h={rc * 0.5} cor={c.pele} map={peleMap} />)
        : [1, -1].map((l) => <Esf key={l} p={[l * rc * 0.98, 0, 0]} s={[rc * 0.17, rc * 0.24, rc * 0.1]} cor={c.pele} map={peleMap} />)}
      {c.nariz === "furos"
        ? [1, -1].map((l) => <Esf key={"n" + l} p={[l * rc * 0.06, -rc * 0.2, rc * 0.86]} s={[rc * 0.035, rc * 0.05, rc * 0.03]} cor="#0D1412" sem />)
        : <Esf p={[0, -rc * 0.16, rc * 0.95]} s={[rc * 0.13 * (R.nariz ?? 1), rc * 0.11 * (R.nariz ?? 1), rc * 0.1 * (R.nariz ?? 1)]} cor={c.nariz === "vermelho" ? "#E8899A" : c.pele} map={c.nariz === "vermelho" ? undefined : peleMap} />}
      {/* bochechas (ou olheiras e lágrimas pretas no coro afogado) */}
      {coro ? [1, -1].map((l) => <group key={l}>
        <Esf p={[l * rc * 0.3, rc * 0.04, rc * 0.74]} s={[rc * 0.27, rc * 0.25, rc * 0.1]} cor={olheira!} sem />
        {[0, 1].map((j) => <Esf key={j} p={[l * rc * (0.27 + j * 0.13), -rc * (0.36 + j * 0.1), rc * (0.84 - j * 0.08)]} r={[0.25, 0, 0]} s={[rc * 0.03, rc * (0.3 - j * 0.08), rc * 0.03]} cor="#0D1412" sem />)}
      </group>)
        : c.bochecha !== "nenhuma" && [1, -1].map((l) => <Esf key={l} p={[l * rc * 0.55, -rc * 0.22, rc * 0.74]} s={c.arq === "gigante" ? [rc * 0.24, rc * 0.17, rc * 0.12] : [rc * 0.15, rc * 0.08, rc * 0.04]} cor={c.bochecha ?? "#C46A55"} sem />)}
      {/* olhos */}
      {c.olho === "gelado" ? [1, -1].map((l) => <OlhoGelado key={l} x={l * rc * 0.33} rc={rc} cor={c.iris} halo={props.halo} />)
        : c.olho === "botao" ? [1, -1].map((l) => <OlhoBotao key={l} x={l * rc * 0.36} rc={rc} cor={c.iris} />)
        : [1, -1].map((l) => <Olho key={l} x={l * rc * 0.36} rc={rc} iris={c.iris} olhos={olhos} pele={corOlhoPele} tam={R.olho} cilios={R.cilios} fundo={coro ? 0.83 : 0.86} />)}
      {/* sobrancelhas (o coro e o boneco não têm) */}
      {R.sob && !coro && [1, -1].map((l) => { const [sy, se, sl, sg] = R.sob!, a = Math.asin(0.36) * 0.95;
        return <Bloco key={"s" + l} p={[l * Math.sin(a) * rc * 0.9, rc * sy, Math.cos(a) * rc * 0.9]} r={[0, l * a, l * sg]} d={[rc * sl, rc * se, rc * 0.08]} cor={sob} sem />; })}
      {/* boca */}
      {forma === "sorriso" ? <group position={[0, -rc * 0.42, rc * 0.86]}>
        <Anel r={[0, 0, Math.PI]} raioA={rc * 0.24} tubo={rc * (0.05 + 0.04 * boca)} arco={Math.PI} cor="#3A0F12" sem />
        <Bloco p={[0, -rc * 0.06, rc * 0.03]} d={[rc * 0.3, rc * (0.05 + 0.03 * boca), rc * 0.02]} cor="#F7F3EA" sem />
        {[1, -1].map((l) => <Esf key={l} p={[l * rc * 0.26, rc * 0.02, 0]} s={[rc * 0.035, rc * 0.035, rc * 0.02]} cor="#B65A4E" sem />)}
      </group>
      : forma === "costurada" ? [...Array(9)].map((_, i) => { const a = -0.9 + (i / 8) * 1.8;
        return <Bloco key={i} p={[Math.sin(a) * rc * 0.5, -rc * 0.32 - Math.cos(a) * rc * 0.12, rc * (0.86 - Math.abs(a) * 0.12)]} r={[0, a * 0.6, i % 2 ? 0.9 : -0.9]} d={[rc * 0.1, rc * 0.018, 0.004]} cor={c.labio ?? "#3A1F14"} sem />; })
      : forma === "afogada" ? <group position={[0, -rc * 0.62, rc * 0.74]} rotation={[0.35, 0, 0.12]}>
        <Esf p={[0, -rc * 0.05, 0]} s={[rc * 0.17, rc * (0.3 + 0.1 * boca), rc * 0.08]} cor="#030505" sem />
        <Esf p={[rc * 0.04, -rc * 0.32, rc * 0.03]} s={[rc * 0.025, rc * 0.18, rc * 0.02]} cor="#1E2A26" sem />
        <Esf p={[0, rc * (0.19 + 0.12 * boca), 0.004]} s={[rc * 0.13, rc * 0.022, rc * 0.04]} cor={c.labio ?? "#5E6C66"} sem />
      </group>
      : forma === "normal" && <group position={[0, -rc * 0.45, rc * 0.86]}>
        <Esf s={[rc * 0.2, rc * (0.03 + 0.12 * boca), rc * 0.05]} cor="#3A0F12" sem />
        <Esf p={[0, rc * (0.035 + 0.12 * boca), 0.004]} s={[rc * 0.2, rc * 0.025, rc * 0.04]} cor={c.labio ?? "#9A5040"} sem />
      </group>}
      {cabelo}
      {naCabeca}
    </group>
  );

  // ---------- peças presas ao tronco ----------
  const naRoupa = <>
    {c.saia && <>
      <Tubo p={[0, -(c.saia.comp * k) / 2, 0]} r1={frente(0) + 0.004} r2={frente(0) * c.saia.abre} h={c.saia.comp * k} cor={c.saia.cor} map={saiaMap} aberto seg={24} />
      {c.saia.barra && <Tubo p={[0, -c.saia.comp * k, 0]} r1={frente(0) * (c.saia.abre + 0.03)} h={0.05 * k} cor={c.saia.barra} map={tecido(c.saia.barraTecido, c.saia.barra)} aberto seg={24} />}
    </>}
    {e("moletom", (x) => <>
      <Esf p={[0, 0.58 * k, -0.13 * k]} s={[0.17 * k, 0.1 * k, 0.11 * k]} cor={c.cima.cor} map={cimaMap} />
      <Anel p={[0, 0.6 * k, 0]} r={[Math.PI / 2, 0, 0]} raioA={0.085 * k} tubo={0.02 * k} cor={x.cor} />
      <Bloco p={[0, 0.14 * k, frente(0.14) + 0.004]} d={[0.26 * k, 0.13 * k, 0.014]} cor={x.cor3 ?? x.cor} map={cimaMap} />
      {[1, -1].map((l) => <Tubo key={l} p={[l * 0.045 * k, 0.5 * k, frente(0.5) + 0.008]} r1={0.005} h={0.13 * k} cor={x.cor2 ?? "#F1ECE2"} />)}
      <Tubo p={[0, -0.04 * k, 0]} r1={frente(0) + 0.006} h={0.06 * k} cor={x.cor} map={tecido("canelado", x.cor)} />
    </>)}
    {e("gola_alta", (x) => <Tubo p={[0, 0.62 * k, 0]} r1={0.085 * k} r2={0.1 * k} h={0.1 * k} cor={x.cor} />)}
    {e("gola_redonda", (x) => <Anel p={[0, 0.6 * k, 0]} r={[Math.PI / 2, 0, 0]} raioA={0.078 * k} tubo={0.016 * k} cor={x.cor} />)}
    {e("gola_pelo", (x) => <Anel p={[0, 0.6 * k, 0]} r={[Math.PI / 2, 0, 0]} raioA={0.085 * k} tubo={0.03 * k} cor={x.cor} map={tecido("pelo", x.cor)} />)}
    {e("gola_pontas", (x) => [...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <Cone key={i} p={[Math.sin(a) * frente(0.58) * 1.05, 0.55 * k, Math.cos(a) * frente(0.58) * 1.05]} r={[Math.PI - Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]} raioC={0.035 * k} h={0.12 * k} cor={x.cor} />; }))}
    {e("colarinho", (x) => <Bloco p={[0, 0.54 * k, frente(0.54) - 0.006]} r={[-0.25, 0, 0]} d={[0.08 * k, 0.1 * k, 0.01]} cor={x.cor} />)}
    {e("camisa", (x) => <>
      {[0.46, 0.34, 0.22, 0.1].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.003]} s={[0.012, 0.012, 0.005]} cor={x.cor2 ?? "#F1E3C6"} />)}
      <Bloco p={[0, 0.27 * k, frente(0.27)]} d={[0.012, 0.42 * k, 0.006]} cor={x.cor} />
      {[1, -1].map((l) => <Bloco key={l} p={[l * 0.05 * k, 0.62 * k, 0.045 * k]} r={[0.5, 0, l * 0.5]} d={[0.07 * k, 0.05 * k, 0.012]} cor={x.cor} />)}
    </>)}
    {e("botoes", (x) => [0.42, 0.3, 0.18].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.004]} s={[0.014, 0.014, 0.006]} cor={x.cor} />))}
    {e("botoes_duplos", (x) => [0.42, 0.3, 0.18].map((y) => [1, -1].map((l) => <Esf key={y + "" + l} p={[l * 0.05 * k, y * k, frente(y) + 0.004]} s={[0.014, 0.014, 0.006]} cor={x.cor} />)))}
    {e("alamares", (x) => [0.44, 0.2, 0.0].map((y) => <Bloco key={y} p={[0, y * k, frente(y) + 0.008]} d={[0.06 * k, 0.018 * k, 0.012]} cor={x.cor} />))}
    {e("cinto", (x) => <>
      <Tubo p={[0, 0.08 * k, 0]} r1={frente(0.08) + 0.01} h={0.06 * k} cor={x.cor} />
      <Bloco p={[0, 0.08 * k, frente(0.08) + 0.016]} d={[0.08 * k, 0.07 * k, 0.012]} cor={x.cor2 ?? "#C9B48A"} />
    </>)}
    {e("terno", (x) => <>
      <Bloco p={[0, 0.44 * k, frente(0.44) - 0.004]} d={[0.08 * k, 0.16 * k, 0.006]} cor={x.cor} />
      <Bloco p={[0, 0.42 * k, frente(0.42) + 0.002]} d={[0.04 * k, 0.24 * k, 0.006]} cor={x.cor2 ?? "#6B2A3A"} />
      <Bloco p={[0, 0.555 * k, frente(0.555)]} d={[0.05 * k, 0.035 * k, 0.008]} cor={x.cor2 ?? "#6B2A3A"} />
      {[1, -1].map((l) => { const Rr = frente(0.42), a = Math.asin((0.075 * k) / Rr);
        return <Bloco key={l} p={[l * Math.sin(a) * Rr, 0.42 * k, Math.cos(a) * Rr - 0.004]} r={[0, l * a, l * 0.3]} d={[0.05 * k, 0.17 * k, 0.005]} cor={x.cor3 ?? c.cima.cor} map={cimaMap} />; })}
      {[0.26, 0.14].map((y) => <Esf key={y} p={[0, y * k, frente(y) + 0.004]} s={[0.013, 0.013, 0.006]} cor="#6B5A3A" />)}
    </>)}
    {e("flor_lapela", (x) => <group position={[0.1 * k, 0.48 * k, Math.sqrt(frente(0.48) ** 2 - (0.1 * k) ** 2) + 0.012]} rotation={[0, Math.asin((0.1 * k) / frente(0.48)), 0]}>
      {[...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2; return <Esf key={i} p={[Math.sin(a) * 0.018, Math.cos(a) * 0.018, 0]} s={[0.014, 0.014, 0.008]} cor={x.cor} sem />; })}
      <Esf p={[0, 0, 0.006]} s={[0.01, 0.01, 0.008]} cor={x.cor2 ?? "#F2A541"} sem />
    </group>)}
    {e("suspensorio", (x) => [1, -1].map((l) => <Bloco key={l} p={[l * 0.07 * k, 0.3 * k, frente(0.3) + 0.004]} d={[0.03 * k, 0.6 * k, 0.008]} cor={x.cor} />))}
    {e("lenco_pescoco", (x) => <Anel p={[0, 0.6 * k, 0]} r={[Math.PI / 2, 0, 0]} raioA={0.08 * k} tubo={0.02 * k} cor={x.cor} />)}
    {e("avental", (x) => <>
      {c.saia && <Bloco p={[0, -0.2 * k, frente(0) * Math.min(1.25, 1 + (c.saia.abre - 1) * 0.45)]} r={[0.25, 0, 0]} d={[0.26 * k, 0.42 * k, 0.01]} cor={x.cor} />}
      <Bloco p={[0, 0.25 * k, frente(0.25) + 0.012]} d={[0.2 * k, 0.3 * k, 0.008]} cor={x.cor} />
    </>)}
    {e("xale", (x) => <>
      <Tubo p={[0, 0.5 * k, 0]} r1={frente(0.56) + 0.02} r2={frente(0.42) + 0.035} h={0.2 * k} cor={x.cor} map={tecido(coro ? "encharcado" : "trico", x.cor)} aberto seg={24} />
      {x.cor2 && <>{/* pontas na frente com franja */}
        {[1, -1].map((l) => <Bloco key={l} p={[l * 0.1 * k, 0.3 * k, frente(0.3) + 0.02]} r={[0.05, 0, l * 0.12]} d={[0.1 * k, 0.36 * k, 0.02]} cor={x.cor} map={tecido("trico", x.cor)} />)}
        {[1, -1].map((l) => [0, 1, 2].map((i) => <Tubo key={l + "f" + i} p={[l * 0.1 * k + (i - 1) * 0.02 * k, 0.1 * k, frente(0.1) + 0.022]} r1={0.003} h={0.06 * k} cor={x.cor2!} sem seg={4} />))}
      </>}
    </>)}
    {e("faixa", (x) => <Tubo p={[0, 0.3 * k, 0]} r1={frente(0.3) + 0.006} h={0.05 * k} cor={x.cor} />)}
    {e("faixa_pelo", (x) => [...Array(12)].map((_, i) => { const y = -0.02 + i * 0.05; return <Bloco key={"fx" + i} p={[0, y * k, frente(y) - 0.004]} r={[Math.atan2(frente(y + 0.03) - frente(y - 0.03), 0.06 * k), 0, 0]} d={[0.09 * k, 0.058 * k, 0.04]} cor={x.cor} map={tecido("pelo", x.cor)} />; }))}
    {e("laco_costas", (x) => <>
      <Tubo p={[0, 0.02 * k, 0]} r1={frente(0.02) + 0.006} h={0.05 * k} cor={x.cor} />
      <group position={[0, 0.02 * k, -frente(0.02) - 0.02]}>{[1, -1].map((l) => <Esf key={l} p={[l * 0.05 * k, 0, 0]} s={[0.06 * k, 0.035 * k, 0.02 * k]} cor={x.cor} />)}</group>
    </>)}
    {e("pingos", (x) => <Pingos r={frente(0) * (c.saia ? c.saia.abre * 0.95 : 1.15)} y={-(c.saia?.comp ?? 0.4) * k - 0.02} n={8} cor={x.cor} />)}
    {coro && ex("algas") && <Algas cor={ex("algas")!.cor} comp={0.18} pontos={[[frente(0.55), 0.56 * k, 0], [-frente(0.55), 0.56 * k, 0.02], [frente(0.4), 0.42 * k, 0.03], [-frente(0.4), 0.4 * k, -0.02], [0.04, 0.45 * k, -frente(0.45)]]} />}
  </>;

  const sino = ex("sino") && (
    <group position={[0, -0.12 * k, 0.03]}>
      <Tubo p={[0, 0.06, 0]} r1={0.014} h={0.1} cor="#5A3A1E" />
      <mesh position={[0, 0.01, 0]}><latheGeometry args={[[[0.001, 0], [0.035, -0.005], [0.05, -0.04], [0.058, -0.09], [0.075, -0.125], [0.09, -0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 28]} /><Mat cor={ex("sino")!.cor} brilho={0.45} lado={THREE.DoubleSide} /></mesh>
      <Anel p={[0, -0.128, 0]} r={[Math.PI / 2, 0, 0]} raioA={0.085} tubo={0.009} cor="#D8A531" />
      <Esf p={[0, -0.15, 0]} s={[0.02, 0.02, 0.02]} cor="#3A2410" />
    </group>
  );

  const pes = <Calcado k={k} pes={c.pes} pele={c.pele} />;
  const punhoMap = c.cima.punho ? tecido(c.cima.punhoTecido, c.cima.punho) : undefined;
  const braco = (lado: 1 | -1, b: Braco, obj?: React.ReactNode) => (
    <Membro lado={lado} k={k} ombro={[lado * ombroX, ombroY, 0]} braco={b} manga={c.cima.cor} mangaMap={cimaMap} punho={c.cima.punho} punhoMap={punhoMap}
      pele={c.pele} peleMap={peleMap} maoCor={c.luvas} curta={c.cima.manga === "curta"} objeto={obj} alonga={A.alonga} unha={coro ? "#2A3330" : undefined} />
  );
  return (
    <group position={p} rotation={[0, ry, 0]} scale={escala} ref={ref}>
      <Perna lado={1} k={k} yQ={yQ} pose={pose} calca={calca} calcaMap={calcaMap} sapato={pes} pele={c.pele} peleMap={peleMap} curta={c.pernas.curta} />
      <Perna lado={-1} k={k} yQ={yQ} pose={pose} calca={calca} calcaMap={calcaMap} sapato={pes} pele={c.pele} peleMap={peleMap} curta={c.pernas.curta} />
      <group position={[0, yQ, 0]} rotation={[curva, 0, 0]}>
        <mesh geometry={torno(P, k)}><Mat cor={c.cima.cor} map={cimaMap} /></mesh>
        <Tubo p={[0, 0.66 * k + pesc / 2, 0]} r1={(coro ? 0.042 : 0.06) * k} r2={(coro ? 0.05 : 0.06) * k} h={0.12 * k + pesc} cor={c.pele} map={peleMap} />
        {naRoupa}
        {braco(1, bracoE, props.maoE)}
        {braco(-1, bracoD, props.maoD ?? sino)}
        {cabecaG}
      </group>
    </group>
  );
};

/** Braço do protagonista na câmera (POV), em coordenadas de câmera (−z à frente). A manga sai do canto de baixo até `mao`.
 *  lado 1 = mão esquerda, que aparece à esquerda da tela. Usa a manga, o punho e a pele da Camada. */
export const BracoPOV = ({ c, lado, mao, giro = [0, 0, 0], dedos, fecha = 0.1, objeto }: { c: Camada; lado: 1 | -1; mao: V3; giro?: V3; dedos?: V3; fecha?: number; objeto?: React.ReactNode }) => {
  const ref = useRef<THREE.Group>(null);
  useContorno(ref);
  const k = kDe(c.arq), rb = 0.062 * k;
  const ombro = new THREE.Vector3(-lado * 0.3, -0.48, -0.1), m = new THREE.Vector3(...mao);
  const dir = m.clone().sub(ombro), comp = dir.length();
  const ang = (d: THREE.Vector3) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return [e.x, e.y, e.z] as V3; };
  const rot = ang(dir), rotMao = dedos ? ang(new THREE.Vector3(...dedos)) : rot;
  const meio = ombro.clone().add(m).multiplyScalar(0.5);
  const curta = c.cima.manga === "curta";
  return (
    <group ref={ref}>
      <Tubo p={meio.toArray() as V3} r={rot} r1={rb * 0.85} r2={rb * 1.2} h={comp} cor={curta ? c.pele : c.cima.cor} map={curta ? undefined : tecido(c.cima.tecido, c.cima.cor, c.cima.estampa)} />
      {c.cima.punho && !curta && <group position={mao} rotation={rot}><Tubo p={[0, 0.01, 0]} r1={rb * 1.05} h={0.07 * k} cor={c.cima.punho} map={tecido(c.cima.punhoTecido, c.cima.punho)} /></group>}
      <group position={mao} rotation={rotMao}>
        <group position={[0, 0.05 * k, 0]} rotation={giro} scale={[lado, 1, 1]}>
          <group position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}><Mao r={0.058 * k} cor={c.luvas ?? c.pele} fecha={fecha} /></group>
          {objeto}
        </group>
      </group>
    </group>
  );
};
