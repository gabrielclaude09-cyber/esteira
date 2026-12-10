// Ângulos de aprovação da base fixa de cenários (um quadro por ângulo). Rode: node scripts/angulos.mjs <cenario>
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cam, Clima, Etiquetas, Hora, SombrasBase, V3 } from "./cenarios/pecas-base";
import * as F from "./cenarios/floresta";
import * as S from "./cenarios/sala";
import * as Q from "./cenarios/quarto";
import * as C from "./cenarios/corredor";
import * as K from "./cenarios/cozinha";
import * as QT from "./cenarios/quintal";
import * as R from "./cenarios/rua";
import * as E from "./cenarios/estrada";
import * as P from "./cenarios/praca";
import * as ES from "./cenarios/escola";
import * as FV from "./cenarios/favela";
const chaoFV = FV.chao;
import { LuzFora } from "./cenarios/fora-pecas";
import { LuzCasa } from "./cenarios/casa-pecas";

type Angulo = { arquivo: string; titulo: string; pos: V3; alvo: V3; hora: Hora; clima?: Clima; etiquetas?: boolean; fov?: number; favela?: Partial<FV.FavelaProps> & { foco?: V3; raio?: number } };
type Cenario = { angulos: Angulo[]; cena: (a: Angulo) => React.ReactNode };

export const CENARIOS: Record<string, Cenario> = {
  floresta: {
    angulos: [
      { arquivo: "1-dia", titulo: "Entrada da trilha · dia", pos: F.OLHOS.entrada, alvo: F.ALVOS.trilha_fundo, hora: "dia" },
      { arquivo: "1-noite", titulo: "Entrada da trilha · noite", pos: F.OLHOS.entrada, alvo: F.ALVOS.trilha_fundo, hora: "noite" },
      { arquivo: "2", titulo: "Borda da clareira · entardecer", pos: [F.CLAREIRA[0] - 2.5, 1.6, F.CLAREIRA[2] + 6.5], alvo: [F.MARCO[0] - 1, 3.2, F.MARCO[2]], hora: "entardecer" },
      { arquivo: "3", titulo: "Mapa (copas escondidas) · encaixes", pos: [5, 32, 21], alvo: [-1, 0, -10], hora: "dia", etiquetas: true, fov: 62 },
    ],
    cena: (a) => {
      const foco: V3 = a.etiquetas ? [0, 0, -12] : [a.pos[0], 0, a.pos[2] - 6];
      return <>
        <F.LuzFloresta hora={a.hora} clima={a.clima} foco={foco} mapa={a.etiquetas} />
        <F.Floresta hora={a.hora} clima={a.clima} foco={foco} mapa={a.etiquetas} />
        {a.etiquetas && <Etiquetas encaixes={F.ENCAIXES} escala={2.2} />}
      </>;
    },
  },
};
CENARIOS.sala = {
  angulos: [
    { arquivo: "1-dia", titulo: "Do sofá · dia", pos: S.OLHOS.sofa, alvo: [0.2, 1.0, -2.5], hora: "dia" },
    { arquivo: "1-noite", titulo: "Do sofá · noite", pos: S.OLHOS.sofa, alvo: [0.2, 1.0, -2.5], hora: "noite" },
    { arquivo: "2", titulo: "Virando para a sala de jantar · noite", pos: [-0.4, 1.6, 1.6], alvo: [5, 1.0, -0.6], hora: "noite" },
    { arquivo: "3", titulo: "Mapa (teto escondido) · encaixes", pos: [-4.6, 13.5, 0.25], alvo: [1.9, 0, 0.25], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzCasa hora={a.hora} />
    <S.Sala hora={a.hora} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={S.ENCAIXES} escala={0.7} />}
  </>,
};

CENARIOS.quarto = {
  angulos: [
    { arquivo: "1-dia", titulo: "Da porta · dia", pos: Q.OLHOS.porta, alvo: [-0.9, 0.95, -1.3], hora: "dia" },
    { arquivo: "1-noite", titulo: "Da porta · noite", pos: Q.OLHOS.porta, alvo: [-0.9, 0.95, -1.3], hora: "noite" },
    { arquivo: "2", titulo: "Debaixo da cama · noite", pos: Q.OLHOS.debaixo_da_cama, alvo: [2, 0.22, 0.6], hora: "noite" },
    { arquivo: "3", titulo: "Mapa (teto escondido) · encaixes", pos: [0.3, 9.5, 5.2], alvo: [0, 0, 0], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzCasa hora={a.hora} alvo={[0.5, 0, -0.5]} />
    <Q.Quarto hora={a.hora} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={Q.ENCAIXES} escala={0.55} />}
  </>,
};

CENARIOS.corredor = {
  angulos: [
    { arquivo: "1-dia", titulo: "Começo do corredor · dia", pos: C.OLHOS.comeco, alvo: C.ALVOS.fundo, hora: "dia" },
    { arquivo: "1-noite", titulo: "Começo do corredor · noite", pos: C.OLHOS.comeco, alvo: C.ALVOS.fundo, hora: "noite" },
    { arquivo: "2", titulo: "Porta do banheiro · noite", pos: C.OLHOS.porta_banheiro, alvo: C.ALVOS.espelho, hora: "noite" },
    { arquivo: "3", titulo: "Mapa (teto escondido) · encaixes", pos: [1.0, 10, 1.2], alvo: [1.0, 0, -3.6], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzCasa hora={a.hora} alvo={[0.8, 0, -3.8]} />
    <C.Corredor hora={a.hora} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={C.ENCAIXES} escala={0.5} />}
  </>,
};

CENARIOS.cozinha = {
  angulos: [
    { arquivo: "1-dia", titulo: "Do canto do porão · dia", pos: K.OLHOS.canto, alvo: [-1.0, 0.95, -1.3], hora: "dia" },
    { arquivo: "1-noite", titulo: "Do canto do porão · noite", pos: K.OLHOS.canto, alvo: [-1.0, 0.95, -1.3], hora: "noite" },
    { arquivo: "2", titulo: "Sentado à mesa, virando para o porão · noite", pos: K.OLHOS.mesa, alvo: [2.2, 1.05, 0.5], hora: "noite" },
    { arquivo: "3", titulo: "Mapa (teto escondido) · encaixes", pos: [0, 9.5, 3.6], alvo: [0, 0, -0.9], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzCasa hora={a.hora} alvo={[0, 0, -0.8]} />
    <K.Cozinha hora={a.hora} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={K.ENCAIXES} escala={0.55} />}
  </>,
};

CENARIOS.quintal = {
  angulos: [
    { arquivo: "1-dia", titulo: "Da porta da cozinha · dia", pos: QT.OLHOS.porta_cozinha, alvo: QT.ALVOS.fundo, hora: "dia" },
    { arquivo: "1-noite", titulo: "Da porta da cozinha · noite", pos: QT.OLHOS.porta_cozinha, alvo: QT.ALVOS.fundo, hora: "noite" },
    { arquivo: "2", titulo: "Em cima do telhado · noite", pos: QT.OLHOS.telhado, alvo: [-1.5, 0.5, -8], hora: "noite" },
    { arquivo: "3", titulo: "Mapa (copa e telhado escondidos) · encaixes", pos: [0, 24, 7], alvo: [0, 0, -5.5], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzFora hora={a.hora} clima={a.clima} foco={[0, 0, -6]} mapa={a.etiquetas} raio={18} />
    <QT.Quintal hora={a.hora} clima={a.clima} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={QT.ENCAIXES} escala={1.1} />}
  </>,
};

CENARIOS.rua = {
  angulos: [
    { arquivo: "1-dia", titulo: "Na calçada · dia", pos: R.OLHOS.calcada, alvo: R.ALVOS.fundo, hora: "dia" },
    { arquivo: "1-noite", titulo: "Na calçada · noite", pos: R.OLHOS.calcada, alvo: R.ALVOS.fundo, hora: "noite" },
    { arquivo: "2", titulo: "No meio da rua · noite com chuva", pos: R.OLHOS.meio_da_rua, alvo: [3.2, 1.8, -24], hora: "noite", clima: "chuva" },
    { arquivo: "3", titulo: "Mapa · encaixes", pos: [0, 34, 12], alvo: [0, 0, -20], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzFora hora={a.hora} clima={a.clima} foco={[0, 0, -16]} mapa={a.etiquetas} raio={30} />
    <R.Rua hora={a.hora} clima={a.clima} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={R.ENCAIXES} escala={1.6} />}
  </>,
};

CENARIOS.estrada = {
  angulos: [
    { arquivo: "1-dia", titulo: "Banco do carona · dia", pos: E.OLHOS.carona, alvo: E.ALVOS.frente, hora: "dia" },
    { arquivo: "1-noite", titulo: "Banco do carona · noite (só os faróis)", pos: E.OLHOS.carona, alvo: E.ALVOS.frente, hora: "noite" },
    { arquivo: "2", titulo: "A pé no acostamento · fim de tarde", pos: E.OLHOS.acostamento, alvo: [-7, 2.5, -75], hora: "entardecer" },
    { arquivo: "3", titulo: "Mapa (copas escondidas) · encaixes", pos: [2, 75, 30], alvo: [0, 0, -58], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzFora hora={a.hora} clima={a.clima} foco={a.etiquetas ? [0, 0, -50] : [a.pos[0], 0, a.pos[2] - 14]} mapa={a.etiquetas} raio={a.etiquetas ? 70 : 30} />
    <E.Estrada hora={a.hora} clima={a.clima} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={E.ENCAIXES} escala={3.2} />}
  </>,
};

CENARIOS.praca = {
  angulos: [
    { arquivo: "1-dia", titulo: "No meio da praça · dia", pos: P.OLHOS.meio, alvo: [1.5, 4.5, -40], hora: "dia" },
    { arquivo: "1-noite", titulo: "No meio da praça · noite", pos: P.OLHOS.meio, alvo: [1.5, 4.5, -40], hora: "noite" },
    { arquivo: "2", titulo: "Na escadaria da igreja · noite", pos: P.OLHOS.escadaria, alvo: [1, 1.2, -8], hora: "noite" },
    { arquivo: "3", titulo: "Mapa (copas escondidas) · encaixes", pos: [0, 58, 18], alvo: [0, 0, -17], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzFora hora={a.hora} clima={a.clima} foco={[0, 0, -18]} mapa={a.etiquetas} raio={34} />
    <P.Praca hora={a.hora} clima={a.clima} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={P.ENCAIXES} escala={2.4} />}
  </>,
};

CENARIOS.escola = {
  angulos: [
    { arquivo: "1-dia", titulo: "Sentado na carteira · dia", pos: ES.OLHOS.carteira, alvo: [0.3, 1.45, -6], hora: "dia" },
    { arquivo: "1-noite", titulo: "Sentado na carteira · noite", pos: ES.OLHOS.carteira, alvo: [0.3, 1.45, -6], hora: "noite" },
    { arquivo: "2", titulo: "Corredor dos armários · noite", pos: ES.OLHOS.corredor, alvo: [5.5, 1.3, -16], hora: "noite" },
    { arquivo: "3", titulo: "Mapa (telhado escondido) · encaixes", pos: [-6, 44, 24], alvo: [-8, 0, -6], hora: "dia", etiquetas: true, fov: 62 },
  ],
  cena: (a) => <>
    <LuzFora hora={a.hora} clima={a.clima} foco={a.etiquetas ? [-8, 0, -6] : a.pos[0] > 4 ? [5.5, 0, -7] : [-2, 0, -3]} mapa={a.etiquetas} raio={a.etiquetas ? 34 : 16} />
    <ES.Escola hora={a.hora} clima={a.clima} mapa={a.etiquetas} />
    {a.etiquetas && <Etiquetas encaixes={ES.ENCAIXES} escala={1.8} />}
  </>,
};

// BASE-FAVELA (Quem Matou Moisés?): os 4 ambientes conectados + o mapa do caminho
const ROTA: Record<string, { p: V3; ry: number; nota: string }> = {
  "1 QUARTO": { p: [-5.5, 1, 1.5], ry: 0, nota: "" }, "2 ESCADA FERRO": { p: [-1.5, 3.5, 6.5], ry: 0, nota: "" }, "3 LAJE": { p: [-2.5, 2, -3.5], ry: 0, nota: "" },
  "4 ESCADA CIMENTO": { p: [11, 0.5, 1], ry: 0, nota: "" }, "5 BECO": { p: [11, -1, -11], ry: 0, nota: "" }, "6 ESCADARIA": { p: [12, -6, -24], ry: 0, nota: "" }, "7 VIA ÁPIA": { p: [-9, -8, -35], ry: 0, nota: "" },
};
CENARIOS.favela = {
  angulos: [
    { arquivo: "1a-quarto", titulo: "1 · Quarto do Moisés · 16h", pos: [-0.25, 1.6, 1.75], alvo: [-2.3, 1.15, -0.4], hora: "dia", fov: 78, favela: { onde: "quarto", xis: 1, foco: [-1.4, 0, 0.5], raio: 8 } },
    { arquivo: "1b-quarto", titulo: "(virando para a porta)", pos: [-1.1, 1.65, 1.75], alvo: [-0.7, 1.05, -1.0], hora: "dia", fov: 90, favela: { onde: "quarto", xis: 1, foco: [-1.4, 0, 0.5], raio: 8 } },
    { arquivo: "2b-laje", titulo: "(virando para o varal e a escada de ferro)", pos: [2.6, 4.4, -3.2], alvo: [-1.4, 3.2, 1.6], hora: "entardecer", fov: 82, favela: { onde: "laje", foco: [0.5, 2.8, -1], raio: 12 } },
    { arquivo: "2-laje", titulo: "2 · A laje · pôr do sol", pos: [0.9, 4.45, 1.9], alvo: [0.0, 3.9, -8], hora: "entardecer", fov: 80, favela: { onde: "laje", foco: [0.5, 2.8, -3], raio: 12 } },
    { arquivo: "3-beco", titulo: "3 · Becos e escadaria · noite de jogo", pos: [5.15, 1.6, -5.4], alvo: [4.9, 0.3, -18], hora: "noite", fov: 74, favela: { onde: "beco", fogos: 0.7, foco: [5, 0, -12], raio: 14, jogo: { placar: "0 × 0", tempo: "40' 2ºT" } } },
    { arquivo: "3b-beco", titulo: "(descendo a escadaria)", pos: [5.4, chaoFV(-19) + 1.6, -19], alvo: [4.6, chaoFV(-27) + 0.6, -27], hora: "noite", fov: 80, favela: { onde: "beco", fogos: 0.4, foco: [5, -3, -24], raio: 12 } },
    { arquivo: "4b-via", titulo: "(mototáxis e a passarela)", pos: [4.0, -4.25, -30.9], alvo: [17, -4.7, -32.6], hora: "noite", fov: 80, favela: { onde: "via", foco: [12, -6, -33], raio: 14, jogo: { placar: "0 × 0", tempo: "40' 2ºT" } } },
    { arquivo: "4-via", titulo: "4 · Via Ápia · torcida", pos: [5.0, -4.4, -31.2], alvo: [-4, -4.6, -37.5], hora: "noite", fov: 76, favela: { onde: "via", foco: [0, -6, -35], raio: 18, jogo: { placar: "0 × 0", tempo: "40' 2ºT" } } },
    { arquivo: "5-mapa", titulo: "O caminho sem cortes (de cima)", pos: [-12, 31, 12], alvo: [2, -2, -14], hora: "dia", fov: 64, etiquetas: true, favela: { onde: "mapa", mapa: true, rota: true, foco: [1, 0, -16], raio: 30 } },
  ],
  cena: (a) => <>
    <FV.LuzFavela hora={a.hora} foco={a.favela?.foco} raio={a.favela?.raio} onde={a.favela?.onde} />
    <FV.Favela hora={a.hora} {...a.favela} />
    {a.etiquetas && <Etiquetas encaixes={ROTA} escala={2.1} />}
  </>,
};

export type Props = { cenario: string; nomes?: string[] };

export const Angulos = ({ cenario }: Props) => {
  const nome = cenario, lista = CENARIOS[nome].angulos, a = lista[useCurrentFrame() % lista.length];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: a.fov ?? 72, near: 0.03, far: 400 }}>
        <Cam pos={a.pos} alvo={a.alvo} />
        <SombrasBase />
        {CENARIOS[nome].cena(a)}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 50, width: "100%", textAlign: "center", color: "#fff", fontFamily: "sans-serif", fontWeight: 800, fontSize: 46, textShadow: "0 2px 10px #000" }}>{a.titulo}</div>
    </AbsoluteFill>
  );
};
