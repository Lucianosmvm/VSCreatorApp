import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-32-dia-em-que-seus-pais-se-co-mxd7epsc/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Coracao3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Poof3D, Respingo3D } from "./Objetos3D";
import { Sala3D } from "../laemcasa/Kit";
import { CEU_POR_DO_SOL, CapaTitulo, ChuvaObjetos3D, Estouro2D, LuzVivo, POV2D, QuartoVivo3D, Raios2D, Rastro3D, Velocidade2D } from "./KitVivo";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, Sobe3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #32: "E se você voltasse pro dia em que seus PAIS se conheceram? ⏪" — viagem no tempo (tendência real:
// "What If You Got Stuck in the Year Your Parents Met?", 635 mil em 3 dias). Rebobinar com chiado e câmera girando,
// pais jovens (pai de cabelão e violão, mãe de aparelho que ganha a coroa ao "mandar"), sorvete em câmera lenta + quadro
// congelado, você sumindo (barra "VOCÊ %"), empurrão e SPLASH, volta ao presente e a mãe desconfiada → loop no close do filho.

const PASTA = "videos/imagina-so-32-dia-em-que-seus-pais-se-co-mxd7epsc/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  segura?: React.ReactNode; coroa?: boolean; suor?: number; bochecha?: number; lagrimas?: number; rot?: V3;
  camisaCor?: string; calcaCor?: string; boneCor?: string; cabelao?: boolean; aparelho?: boolean; some?: boolean; caraSorvete?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };
type Local = "sala" | "praca";

// ── marcos ───────────────────────────────────────────────────────────────
const CAIU0 = W(0, "caiu"), PASSADO = W(0, "passado"), PAIS0 = W(0, "pais");
const CABELAO = W(1, "cabelão"), CANTOR = W(1, "cantor");
const APARELHO = W(2, "aparelho"), MANDAVA = W(2, "mandava"), MUNDO = W(2, "mundo");
const DERRUBAR = W(3, "derrubar"), NELA = W(3, "nela"), CONHECERAM3 = W(3, "conheceram");
const PEGOU = W(4, "pegou"), AR = W(4, "ar"), QUERER = W(4, "querer");
const NEM = W(5, "nem"), OLHARAM = W(5, "olharam"), MAO = W(5, "mão"), SUMIR = W(5, "sumir");
const EMPURROU = W(6, "empurrou"), CAIU6 = W(6, "caiu"), CARA = W(6, "cara"), SORVETE6 = W(6, "sorvete");
const RIU = W(7, "riu"), APAIXONOU = W(7, "apaixonou");
const AI8 = W(8, "aí"), VOLTOU = W(8, "voltou"), CASA = W(8, "casa"), MAE8 = W(8, "mãe"), ESTRANHO = W(8, "estranho");
const VI9 = W(9, "vi"), LUGAR = W(9, "lugar");
const LOOP0 = LUGAR + 0.75;
export const VOLTA_DUR = LOOP0 + 0.6;
const TR1: [number, number] = [CAIU0 - 0.05, PASSADO + 0.55]; // rebobinar → 1999
const TR2: [number, number] = [VOLTOU - 0.15, CASA + 0.25]; // avançar → 2026
const CONGELA: [number, number] = [AR - 0.05, AR + 0.4]; // quadro congelado do sorvete

const ease = Easing.out(Easing.cubic);
const inOut = Easing.inOut(Easing.cubic);
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const emTR = (t: number, [a, b]: [number, number]) => t >= a && t < b;

// ── posições ──────────────────────────────────────────────────────────────
const FILHO_SALA: V3 = [0.6, 0, 0.6];
const MAE_SALA: V3 = [-1.2, 0, 0.2];
const PAI_J0: V3 = [-3.6, 0, 0.4];
const MAE_J0: V3 = [3.4, 0, 0.4];
const FILHO_P: V3 = [-0.6, 0, 2.4];
const ENCONTRO = 0.3;
const rosto = (p: V3, rotY = 0, dist = 3.4): Plano => closeRosto(p, { rotY, dist });
const rostoMae = (p: V3, dist = 5, dx = 0): Plano => ({ pos: [p[0] + dx, 2.75, p[2] + dist], alvo: [p[0], 2.5, p[2]], fov: 44 });

// ── objetos ───────────────────────────────────────────────────────────────
const Sorvete: React.FC<{ esc?: number; rot?: V3 }> = ({ esc = 1, rot = [0, 0, 0] }) => (
  <group scale={esc} rotation={rot}>
    <Caixa p={[0, -0.35, 0]} s={[0.26, 0.7, 0.26]} cor="#d99a4e" contorno={0.025} />
    <Caixa p={[0, 0.1, 0]} s={[0.46, 0.34, 0.46]} cor="#ff9ec4" contorno={0.03} />
    <Caixa p={[0, 0.42, 0]} s={[0.4, 0.3, 0.4]} cor="#fff1d6" contorno={0.03} />
    <Caixa p={[0, 0.7, 0]} s={[0.32, 0.26, 0.32]} cor="#7a4426" contorno={0.03} />
    <Caixa p={[0.05, 0.92, 0.05]} s={[0.12, 0.12, 0.12]} cor={COR.vermelho} contorno={0.015} />
  </group>
);
const Violao: React.FC = () => (
  <group rotation={[0, 0, -0.9]}>
    <Caixa p={[0, -0.25, 0.1]} s={[0.7, 0.8, 0.2]} cor="#c8742c" contorno={0.03} />
    <Caixa p={[0, -0.2, 0.21]} s={[0.22, 0.22, 0.02]} cor={COR.linha} contorno={0} />
    <Caixa p={[0, 0.55, 0.1]} s={[0.14, 0.9, 0.1]} cor="#7a4a2a" contorno={0.02} />
  </group>
);
/** extras de cabeça: cabelão do pai jovem, aparelho da mãe jovem, sorvete na cara */
const Extras: React.FC<{ a: Ator }> = ({ a }) => (
  <group position={[0, 2.5, 0]}>
    {a.cabelao && <>
      <Caixa p={[0, 0.62, -0.05]} s={[1.5, 0.5, 1.4]} cor="#3a2414" contorno={0.035} />
      <Caixa p={[0, -0.15, -0.62]} s={[1.5, 1.5, 0.3]} cor="#3a2414" contorno={0.035} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.7, -0.05, -0.15]} s={[0.25, 1.25, 0.9]} cor="#3a2414" contorno={0.03} />)}
    </>}
    {a.aparelho && <Caixa p={[0, -0.27, 0.54]} s={[0.46, 0.07, 0.03]} cor="#e8eef5" contorno={0.012} brilho="#ffffff" forca={0.6} sombra={false} />}
    {a.caraSorvete && <>
      <Caixa p={[0, -0.05, 0.56]} s={[0.95, 0.6, 0.1]} cor="#ff9ec4" contorno={0.02} />
      <Caixa p={[0.25, 0.2, 0.6]} s={[0.3, 0.25, 0.1]} cor="#fff1d6" contorno={0.015} />
    </>}
  </group>
);

const Personagem: React.FC<{ a: Ator; tipo: Tipo; t: number }> = ({ a, tipo, t }) => {
  if (a.some && Math.floor(t * 30) % 4 < 2) return null; // piscando = sumindo
  return (
    <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
      <group rotation={[0, a.rotY ?? 0, 0]}>
        <Boneco3D tipo={tipo} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
          segura={a.segura} coroa={a.coroa} suor={a.suor} bochecha={a.bochecha} lagrimas={a.lagrimas}
          camisaCor={a.camisaCor} calcaCor={a.calcaCor} boneCor={a.boneCor} pele={a.some ? "#bfe0ff" : undefined} />
        <Extras a={a} />
      </group>
    </group>
  );
};

/** praça de 1999: grama, caminho, banco, árvores, poste e carrinho de sorvete */
const Arvore: React.FC<{ p: V3; h?: number }> = ({ p, h = 1 }) => (
  <group position={p} scale={h}>
    <Caixa p={[0, 1.2, 0]} s={[0.5, 2.4, 0.5]} cor="#8a5a3c" contorno={0.04} />
    <Caixa p={[0, 3.0, 0]} s={[2.2, 1.6, 2.2]} cor="#5fd65a" contorno={0.05} />
    <Caixa p={[0, 4.0, 0]} s={[1.4, 0.8, 1.4]} cor="#4fc24a" contorno={0.04} />
  </group>
);
const Praca: React.FC<{ t: number; vivo?: boolean }> = ({ t, vivo = false }) => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[30, 0.2, 24]} cor={vivo ? "#4fd34a" : "#7bd66b"} contorno={0.04} />
    {vivo && [[-3.5, 3.2, "#ff5fa2"], [3.8, 3.6, "#ffd23f"], [-1.2, 4.2, "#4fd8ff"], [5.6, 2.4, "#ff8a3d"], [-5.8, 2.6, "#ffffff"]].map(([x, z, c], i) => <Caixa key={i} p={[x as number, 0.12, z as number]} s={[0.3, 0.2, 0.3]} cor={c as string} contorno={0.02} />)}
    <Caixa p={[0, 0.02, 0.6]} s={[30, 0.04, 2.4]} cor="#e8d2a4" contorno={0.02} />
    <Arvore p={[-6.5, 0, -4]} h={1.1} /><Arvore p={[6.2, 0, -4.5]} /><Arvore p={[-2.2, 0, -7]} h={1.2} /><Arvore p={[2.8, 0, -7.5]} h={0.9} />
    {/* banco */}
    <group position={[-4.2, 0, -1.6]}>
      <Caixa p={[0, 0.6, 0]} s={[2.2, 0.15, 0.7]} cor="#c8742c" contorno={0.03} />
      <Caixa p={[0, 1.05, -0.32]} s={[2.2, 0.6, 0.12]} cor="#c8742c" contorno={0.03} />
      {[-0.9, 0.9].map((x) => <Caixa key={x} p={[x, 0.3, 0]} s={[0.12, 0.6, 0.6]} cor="#555566" contorno={0.02} />)}
    </group>
    {/* poste */}
    <Caixa p={[4.4, 1.8, -1.6]} s={[0.16, 3.6, 0.16]} cor="#3a3a48" contorno={0.03} />
    <Caixa p={[4.4, 3.7, -1.6]} s={[0.5, 0.35, 0.5]} cor="#fff6c2" contorno={0.03} brilho="#fff6c2" forca={0.4} />
    {/* carrinho de sorvete */}
    <group position={[1.6, 0, -2.6]}>
      <Caixa p={[0, 0.85, 0]} s={[1.8, 1.0, 0.9]} cor="#ffffff" contorno={0.04} />
      <Caixa p={[0, 0.85, 0.46]} s={[1.6, 0.3, 0.03]} cor="#ff9ec4" contorno={0} />
      <Caixa p={[0, 2.4, 0]} s={[2.2, 0.15, 1.3]} cor="#ff5fa2" contorno={0.03} />
      <Caixa p={[0, 1.7, 0]} s={[0.08, 1.4, 0.08]} cor="#cccccc" contorno={0} />
      {[-0.6, 0.6].map((x) => <Caixa key={x} p={[x, 0.22, 0.4]} s={[0.4, 0.4, 0.12]} cor="#333344" contorno={0.02} />)}
      <Caixa p={[0.3, 1.5, 0]} s={[0.3, 0.3, 0.3]} cor="#fff1d6" contorno={0.02} />
    </group>
    <Brilhos t={t} pos={[4.4, 3.9, -1.6]} raio={0.3} n={4} cor="#fff6c2" />
  </group>
);

// ── estado por instante ───────────────────────────────────────────────────
type Estado = { cam: Plano; local: Local; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode };
const pessoa = (tipo: Tipo, pos: V3, o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo, a: { pos, rotY: 0, expr: "feliz", ...o } });
const anda = (t: number, f = 9, amp = 0.5) => ({ pernaE: Math.sin(t * f) * amp, pernaD: -Math.sin(t * f) * amp });
const paiJ = (pos: V3, o: Partial<Ator> = {}) => pessoa("pai", pos, { cabelao: true, camisaCor: "#ff8a3d", calcaCor: "#3b5a8f", ...o });
const maeJ = (t: number, pos: V3, o: Partial<Ator> = {}) => pessoa("mae", pos, { aparelho: true, camisaCor: "#4fd8ff", calcaCor: "#7b4bd6", coroa: t >= MANDAVA, ...o });
const amigas = (t: number, pulo = 0): { a: Ator; tipo: Tipo }[] => [
  pessoa("filho", [MAE_J0[0] + 1.6, pulo, MAE_J0[2] - 1.0], { rotY: -0.6, camisaCor: "#5ad35a", boneCor: "#ffd23f", expr: t >= MUNDO ? "choque" : "feliz", ...(pulo > 0 ? { bracoE: [-2.9, -0.3] as [number, number], bracoD: [-2.9, 0.3] as [number, number] } : {}) }),
  pessoa("filho", [MAE_J0[0] - 1.4, pulo, MAE_J0[2] - 1.2], { rotY: 0.6, camisaCor: "#ff5fa2", boneCor: "#7b4bd6", expr: t >= MUNDO ? "choque" : "feliz", ...(pulo > 0 ? { bracoE: [-2.9, -0.3] as [number, number], bracoD: [-2.9, 0.3] as [number, number] } : {}) }),
];
const LARGO_P: Plano = { pos: [0, 4.2, 11.5], alvo: [0, 1.8, 0], fov: 56 };

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  if (t >= CONGELA[0] && t < CONGELA[1]) return estado(CONGELA[0] - 0.001); // quadro congelado
  const k = cenaDe(t);

  // ABERTURA: close do filho em choque na sala → rebobina e cai na praça de 1999 → plano aberto dos pais jovens
  if (k === 0) {
    if (t < TR1[0]) return { local: "sala", cam: rosto(FILHO_SALA, 0, 3.0), atores: [pessoa("filho", FILHO_SALA, { expr: "choque", suor: 0.7 })] };
    if (t < TR1[1]) {
      const p = lin(t, TR1[0], TR1[1]);
      const y = 7 * (1 - inOut(p));
      return {
        local: "praca", cam: { pos: [0, 3.2 + y * 0.4, 8.5], alvo: [0, 1.6 + y * 0.7, 1.0], fov: 56, roll: -p * PI * 2 },
        atores: [pessoa("filho", [FILHO_P[0], y, FILHO_P[2]], { rot: [0, 0, p * PI * 3], expr: "choque", bracoE: [-2.9, -0.4], bracoD: [-2.9, 0.4] })],
      };
    }
    return {
      local: "praca", cam: LARGO_P,
      atores: [pessoa("filho", FILHO_P, { expr: "tonta", rotY: 0 }), paiJ(PAI_J0, { rotY: 0.5, segura: <Violao /> }), maeJ(t, MAE_J0, { rotY: -0.5 }), ...amigas(t)],
      objs: <Poof3D t={t} t0={TR1[1] - 0.05} pos={FILHO_P} />,
    };
  }
  // o seu pai tinha cabelão… e achava que era cantor (câmera orbitando)
  if (k === 1) {
    const cantando = t >= CANTOR - 0.1;
    const ang = cantando ? Math.sin((t - CANTOR) * 1.4) * 0.6 : 0.4;
    return {
      local: "praca", cam: closeRosto(PAI_J0, { rotY: ang, dist: t < CABELAO ? 3.0 : 4.2 }),
      atores: [paiJ(PAI_J0, { rotY: ang, expr: cantando ? "maniaca" : exprSeq(t, [[S[1], "feliz"], [CABELAO, "orgulhosa"]]), segura: <Violao />,
        ...(cantando ? { bracoE: [-1.2 + Math.sin(t * 20) * 0.25, -0.3] as [number, number] } : {}) })],
      objs: t >= CABELAO - 0.05 && t < CABELAO + 0.6 && <Brilhos t={t} pos={[PAI_J0[0], 3.4, PAI_J0[2]]} raio={0.9} n={8} />,
    };
  }
  // a sua mãe usava aparelho… e já mandava em todo mundo (coroa aparece no "mandava")
  if (k === 2) {
    const largo = t >= MANDAVA - 0.05;
    return {
      local: "praca", cam: largo ? { pos: [MAE_J0[0] - 1.2, 3.6, MAE_J0[2] + 7.5], alvo: [MAE_J0[0], 1.8, MAE_J0[2] - 0.6], fov: 54 } : rostoMae(MAE_J0, 4.2, -0.6),
      atores: [maeJ(t, MAE_J0, { rotY: -0.15, expr: largo ? "orgulhosa" : "maniaca", ...(largo ? { bracoD: [-1.6, 0.3] as [number, number] } : {}) }),
        ...amigas(t, t >= MUNDO ? Math.abs(Math.sin((t - MUNDO) * 9)) * 0.5 : 0)],
      objs: <>{t >= APARELHO - 0.05 && t < APARELHO + 0.7 && <Brilhos t={t} pos={[MAE_J0[0], 2.3, MAE_J0[2] + 0.6]} raio={0.4} n={6} cor="#ffffff" />}
        {t >= MANDAVA - 0.05 && t < MANDAVA + 0.6 && <Brilhos t={t} pos={[MAE_J0[0], 3.5, MAE_J0[2]]} raio={0.6} n={8} cor="#ffd23f" />}</>,
    };
  }
  // ele ia derrubar sorvete nela (câmera lenta: os dois vindo um na direção do outro)
  if (k === 3 || (k === 4 && t < PEGOU)) {
    const p = lin(t, S[3], PEGOU) * 0.85;
    const px = -2.4 + (ENCONTRO - 0.8 + 2.4) * p;
    const mx = 2.8 + (ENCONTRO + 0.8 - 2.8) * p;
    const tropeca = t >= CONHECERAM3 ? lin(t, CONHECERAM3, PEGOU) : 0;
    return {
      local: "praca", cam: { pos: [ENCONTRO, 3.4, 10.6 - p * 2.0], alvo: [ENCONTRO, 1.8, 0.4], fov: 54 },
      atores: [
        paiJ([px, 0, PAI_J0[2]], { rotY: PI / 2 - 0.75, rot: [0, 0, -tropeca * 0.35], ...anda(t, 5, 0.4), segura: <Sorvete esc={1.2} />, bracoD: [-1.4, 0.1], expr: tropeca > 0 ? "choque" : "apaixonada" }),
        maeJ(t, [mx, 0, MAE_J0[2]], { rotY: -PI / 2 + 0.75, ...anda(t, 5, 0.4), expr: "feliz" }),
      ],
      objs: t >= NELA && t < NELA + 0.6 && <Coracao3D pos={[ENCONTRO, 3.8 + (t - NELA), 0.4]} esc={0.5} />,
    };
  }
  // mas você pegou o sorvete no ar (quadro congelado no "ar"). sem querer.
  if (k === 4) {
    const voo = lin(t, PEGOU, AR);
    const SV: V3 = [ENCONTRO - 0.2 + voo * -0.6, 2.4 + Math.sin(voo * PI) * 1.6, 0.4 + voo * 1.2];
    const pulo = t < AR + 0.45 ? Math.sin(Math.min(1, lin(t, PEGOU, AR + 0.45)) * PI) * 1.4 : 0;
    const pego = t >= AR - 0.05;
    const FX: V3 = [ENCONTRO - 0.6, pulo, 1.8];
    return {
      local: "praca", cam: pego ? rosto([FX[0], 0, FX[2]], 0.2, 4.0) : { pos: [ENCONTRO - 0.4, 3.0, 7.4], alvo: [ENCONTRO - 0.4, 2.2, 0.8], fov: 54 },
      atores: [
        pessoa("filho", FX, { rotY: 0.2, expr: t >= QUERER ? "estrabica" : pego ? "choque" : "desconfiada", bracoD: [-2.9, 0.3], segura: pego ? <Sorvete esc={1.2} /> : undefined, suor: t >= QUERER ? 1 : 0 }),
        paiJ([ENCONTRO - 1.5, 0, PAI_J0[2]], { rotY: PI / 2 - 0.75, expr: "choque" }),
        maeJ(t, [ENCONTRO + 1.5, 0, MAE_J0[2]], { rotY: -PI / 2 + 0.75, expr: "feliz" }),
      ],
      objs: !pego && <group position={SV}><Sorvete esc={1.2} rot={[voo * 6, 0, voo * 3]} /></group>,
    };
  }
  // eles nem se olharam… e a sua mão começou a sumir
  if (k === 5) {
    if (t < MAO - 0.1) {
      const p = lin(t, S[5], MAO);
      return {
        local: "praca", cam: { pos: [ENCONTRO, 3.8, 12.0], alvo: [ENCONTRO, 1.8, 0.2], fov: 54 },
        atores: [
          paiJ([ENCONTRO - 1.0 + p * 3.0, 0, -0.8], { rotY: PI / 2 - 0.75, ...anda(t), expr: "feliz", segura: <Violao /> }),
          maeJ(t, [ENCONTRO + 1.0 - p * 3.0, 0, 1.2], { rotY: -PI / 2 + 0.75, ...anda(t), expr: "orgulhosa" }),
        ],
      };
    }
    const FX: V3 = [ENCONTRO - 0.6, 0, 2.6];
    return {
      local: "praca", cam: { pos: [FX[0] + 0.4, 2.2, FX[2] + 3.6], alvo: [FX[0] + 0.2, 1.7, FX[2]], fov: 48 },
      atores: [pessoa("filho", FX, { rotY: 0.1, expr: exprSeq(t, [[MAO, "choque"], [SUMIR, "chorando"]]), lagrimas: t >= SUMIR ? 0.8 : 0, some: true, bracoD: [-1.6, 0.2] })],
    };
  }
  // você empurrou o seu pai → caiu de cara no sorvete (SPLASH)
  if (k === 6) {
    const PP: V3 = [ENCONTRO - 0.4, 0, 0.6];
    const queda = prog(t, CAIU6, CARA + 0.1);
    const splash = t >= SORVETE6 - 0.1;
    return {
      local: "praca", cam: t < CAIU6 ? { pos: [PP[0] - 0.6, 3.8, PP[2] + 9.6], alvo: [PP[0] + 0.6, 1.8, PP[2]], fov: 54 }
        : { pos: [PP[0] + 1.6, 3.2 - queda * 0.6, PP[2] + 7.4], alvo: [PP[0] + 1.4, 1.0, PP[2]], fov: 52 },
      atores: [
        pessoa("filho", [PP[0] - 1.3, 0, PP[2] + 0.2], { rotY: PI / 2, expr: "furiosa", ...(t >= EMPURROU ? { bracoE: [-1.6, 0] as [number, number], bracoD: [-1.6, 0] as [number, number] } : {}) }),
        paiJ([PP[0] + queda * 0.6, 0, PP[2]], { rotY: PI / 2, rot: [0, 0, -queda * 1.35], expr: splash ? "tonta" : "choque", caraSorvete: splash, bracoE: [-2.6, -0.4], bracoD: [-2.6, 0.4] }),
        maeJ(t, [PP[0] + 3.4, 0, PP[2] - 0.2], { rotY: -PI / 2 + 0.5, expr: splash ? "choque" : "feliz" }),
      ],
      objs: <>{!splash && <group position={[PP[0] + 2.4, 0.5, PP[2]]}><Sorvete esc={1.4} rot={[0, 0, 0.3]} /></group>}
        <Respingo3D t={t} t0={SORVETE6 - 0.1} pos={[PP[0] + 2.4, 0.6, PP[2]]} cor="#ff9ec4" />
        <Respingo3D t={t} t0={SORVETE6} pos={[PP[0] + 2.2, 0.7, PP[2] + 0.2]} cor="#fff1d6" /></>,
    };
  }
  // a sua mãe riu tanto que se apaixonou (corações; o filho volta)
  if (k === 7) {
    const MJ: V3 = [ENCONTRO + 3.0, 0, 0.4];
    return {
      local: "praca", cam: rostoMae(MJ, t < APAIXONOU ? 4.6 : 3.8, -0.3),
      atores: [maeJ(t, MJ, { rotY: -0.25, expr: t >= APAIXONOU ? "apaixonada" : "maniaca", bochecha: t >= APAIXONOU ? 1 : 0.4,
        bracoE: [-0.6 + Math.sin(t * 16) * 0.2, -0.3], bracoD: [-0.6 - Math.sin(t * 16) * 0.2, 0.3] })],
      objs: t >= APAIXONOU - 0.1 && [0, 1, 2, 3].map((i) => {
        const d = ((t - APAIXONOU) * 0.9 + i * 0.25) % 1;
        return <Coracao3D key={i} pos={[MJ[0] - 1.2 + i * 0.8, 2.6 + d * 2.2, MJ[2] + 0.6]} esc={0.35 + 0.15 * (1 - d)} />;
      }),
    };
  }
  // e aí, você voltou pra casa (avança o tempo) → a mãe te olhou estranho
  if (k === 8) {
    if (t < TR2[0]) {
      return { local: "praca", cam: { pos: [FILHO_P[0], 2.8, FILHO_P[2] + 4.2], alvo: [FILHO_P[0], 2.2, FILHO_P[2]], fov: 50 }, atores: [pessoa("filho", FILHO_P, { expr: "feliz", bracoE: [-2.9, -0.3], bracoD: [-2.9, 0.3] })] };
    }
    if (t < TR2[1]) {
      const p = lin(t, TR2[0], TR2[1]);
      return { local: "sala", cam: { pos: [0, 3.0, 8.0], alvo: [0, 1.8, 0], fov: 56, roll: p * PI * 2 }, atores: [pessoa("filho", [FILHO_SALA[0], 6 * (1 - inOut(p)), FILHO_SALA[2]], { rot: [0, 0, -p * PI * 3], expr: "choque" })] };
    }
    const z = prog(t, MAE8 - 0.1, ESTRANHO + 0.4);
    return {
      local: "sala", cam: t < MAE8 - 0.1 ? { pos: [-0.2, 3.4, 8.6], alvo: [-0.2, 1.9, 0.2], fov: 54 } : rostoMae(MAE_SALA, 6.0 - z * 1.4, 0.4),
      atores: [pessoa("filho", FILHO_SALA, { rotY: -0.3, expr: "feliz" }), pessoa("mae", MAE_SALA, { coroa: true, rotY: 0.2, expr: t >= MAE8 ? "desconfiada" : "feliz" })],
      objs: <Poof3D t={t} t0={TR2[1] - 0.05} pos={FILHO_SALA} />,
    };
  }
  // ela disse: eu já te vi em algum lugar (close extremo, aproximando)
  const z = prog(t, S[9], LUGAR + 0.3);
  return {
    local: "sala", cam: rostoMae(MAE_SALA, 4.4 - z * 1.3, 0.2),
    atores: [pessoa("mae", MAE_SALA, { coroa: true, rotY: 0.1, expr: t >= VI9 ? "desconfiada" : "orgulhosa" })],
  };
};

const TREMORES: [number, number, number][] = [[CAIU0, 0.3, 0.06], [TR1[1] - 0.05, 0.35, 0.1], [MANDAVA, 0.25, 0.05], [AR, 0.3, 0.08], [MAO, 0.6, 0.05],
  [EMPURROU, 0.25, 0.06], [SORVETE6, 0.4, 0.12], [TR2[1] - 0.05, 0.35, 0.1], [LUGAR, 0.35, 0.07]];

// ── v2 (kit VIVO): palco de raios nas falas de impacto, POV das mãos sumindo, rastro, quarto vivo ──
const PALCOS: { a: number; b: number; c1: string; c2: string }[] = [
  { a: CABELAO - 0.05, b: S[2] - 0.05, c1: "#ff8a3d", c2: "#ffb347" },
  { a: MANDAVA - 0.05, b: S[3] - 0.05, c1: "#ff5fa2", c2: "#ff8fc4" },
  { a: MAO - 0.1, b: S[6] - 0.05, c1: "#5a2bb0", c2: "#7b4bd6" },
  { a: APAIXONOU - 0.1, b: S[8] - 0.05, c1: "#ff5fa2", c2: "#ffa3cf" },
  { a: ESTRANHO - 0.1, b: LOOP0, c1: "#3a1f7a", c2: "#5a2bb0" },
];
const palcoDe = (t: number) => (t >= LOOP0 ? undefined : PALCOS.find((p) => t >= p.a && t < p.b));
const POV_MAO: [number, number] = [MAO - 0.1, S[6] - 0.05];

const Cena3D: React.FC<{ v2?: boolean }> = ({ v2 = false }) => {
  const { t } = useT();
  const e = estado(t);
  const palco = v2 && palcoDe(t);
  const pov = v2 && emTR(t, POV_MAO);
  const k = cenaDe(t);
  const rastroDe = (idx: number) => (x: number) => { const a = estado(x).atores[idx]; return a ? <Personagem a={a.a} tipo={a.tipo} t={x} /> : null; };
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      {v2 ? <LuzVivo /> : <>
        <ambientLight intensity={VIVO.luz.ambiente} />
        <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55]} />
        <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol} castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      </>}
      {palco ? null : e.local === "sala" ? (v2 ? <QuartoVivo3D t={t} /> : <Sala3D />) : <Praca t={t} vivo={v2} />}
      {!pov && e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} t={t} />)}
      {!pov && e.objs}
      {v2 && k === 4 && t >= PEGOU && t < AR + 0.4 && <Rastro3D t={Math.min(t, CONGELA[0] - 0.001)} quadro={rastroDe(0)} n={3} passo={0.07} />}
      {v2 && k === 6 && t >= CAIU6 && t < CARA + 0.3 && <Rastro3D t={t} quadro={rastroDe(1)} n={3} passo={0.06} />}
      {v2 && t >= APAIXONOU - 0.1 && t < S[8] && <ChuvaObjetos3D t={t} t0={APAIXONOU - 0.1} n={14} area={[8, 4]} centro={[ENCONTRO + 3.0, 0, -1]}
        item={() => <Coracao3D esc={0.45} />} />}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** ano no alto: 2026 → 1999 no rebobinar, 1999 → 2026 na volta */
const anoDe = (t: number) => {
  if (t >= LOOP0) return 2026;
  if (t < TR1[0]) return 2026;
  if (t < TR1[1]) return Math.round(2026 - 27 * inOut(lin(t, TR1[0], TR1[1] - 0.1)));
  if (t < TR2[0]) return 1999;
  if (t < TR2[1]) return Math.round(1999 + 27 * inOut(lin(t, TR2[0], TR2[1] - 0.1)));
  return 2026;
};
const Ano: React.FC<{ top?: number }> = ({ top = 150 }) => {
  const { t } = useT();
  const ano = anoDe(t);
  const gira = emTR(t, TR1) || emTR(t, TR2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 30px", fontSize: 58, background: ano === 1999 ? "#ffe0a8" : "#ffffff",
        transform: `scale(${gira ? 1.15 : 1}) rotate(${gira ? Math.sin(t * 40) * 4 : 0}deg)` }}>📅 {ano}</span>
    </div>
  );
};
/** barra "VOCÊ %": cai quando os pais não se olham, volta quando a mãe se apaixona */
const pctDe = (t: number) => {
  if (t < MAO - 0.1 || t >= LOOP0) return 100;
  if (t < SUMIR + 0.6) return Math.round(100 - 65 * lin(t, MAO - 0.1, SUMIR + 0.6));
  if (t < APAIXONOU) return 35 - Math.round(10 * lin(t, SUMIR + 0.6, EMPURROU));
  return Math.round(25 + 75 * prog(t, APAIXONOU, APAIXONOU + 0.6));
};
const Voce: React.FC = () => {
  const { t } = useT();
  if (t < MAO - 0.1 || t >= TR2[0]) return null;
  const p = pctDe(t);
  const cor = p > 70 ? COR.verde : p > 40 ? COR.amarelo : COR.vermelho;
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: 270, ...cartao, padding: "8px 18px", display: "flex", alignItems: "center", gap: 16, fontSize: 40,
      transform: `translateX(${p < 40 ? Math.sin(t * 50) * 6 : 0}px)` }}>
      <span style={{ whiteSpace: "nowrap" }}>🧍 VOCÊ</span>
      <div style={{ flex: 1, height: 36, background: "#e8e8ee", borderRadius: 18, border: `5px solid ${COR.linha}`, overflow: "hidden" }}>
        <div style={{ width: `${p}%`, height: "100%", background: cor }} />
      </div>
      <span style={{ width: 110, textAlign: "right" }}>{p}%</span>
    </div>
  );
};
/** efeito de fita (VHS) nas viagens: faixas, chiado, ícone ⏪/⏩ */
const Fita: React.FC = () => {
  const { t } = useT();
  const tr = emTR(t, TR1) ? TR1 : emTR(t, TR2) ? TR2 : null;
  if (!tr) return null;
  const p = lin(t, tr[0], tr[1]);
  const f = Math.floor(t * 30);
  const forca = Math.sin(p * PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 14 }, (_, i) => {
        const y = ((i * 137 + f * 23) % 1920);
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 10 + (i % 3) * 14, background: i % 2 ? "rgba(255,255,255,.55)" : "rgba(120,60,255,.35)",
          transform: `translateX(${((i * 53 + f * 17) % 80) - 40}px)`, opacity: forca }} />;
      })}
      <AbsoluteFill style={{ background: "rgba(40,10,80,.25)", opacity: forca }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontSize: 260, opacity: forca, transform: `scale(${0.6 + 0.6 * forca})` }}>{tr === TR1 ? "⏪" : "⏩"}</div>
    </AbsoluteFill>
  );
};
/** quadro congelado: borda branca + ⏸ */
const Congela: React.FC = () => {
  const { t } = useT();
  if (t < CONGELA[0] || t >= CONGELA[1]) return null;
  return (
    <AbsoluteFill style={{ border: "22px solid #ffffff", boxShadow: "inset 0 0 0 10px #1b1530", background: "rgba(255,255,255,.12)" }}>
      <div style={{ position: "absolute", right: 70, top: 300, fontSize: 120 }}>⏸️</div>
    </AbsoluteFill>
  );
};
/** notas musicais saindo do violão */
const Notas: React.FC = () => <>{[0, 1, 2].map((i) => <Sobe3D key={i} t0={CANTOR + i * 0.3} txt={["🎵", "🎶", "🎵"][i]} x={[620, 760, 540][i]} y={[900, 820, 960][i]} tam={110} />)}</>;

const BANNERS: Banner[] = [
  { t0: AR - 0.05, t1: AR + 0.9, txt: "PEGOU! 🍦", y: 420, tam: 130 },
  { t0: SORVETE6 - 0.1, t1: SORVETE6 + 1.0, txt: "SPLASH! 🍦", y: 420, tam: 140, cor: "#ff9ec4" },
];
const emBanner = (x: number) => BANNERS.some((b) => x >= b.t0 - 0.2 && x < b.t1) || emTR(x, [TR1[0] - 0.1, TR1[1]]) || emTR(x, [TR2[0] - 0.1, TR2[1]]);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !emBanner(c.t)).map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "risco", v: 0.3 }, { t: CAIU0, s: "aura", v: 0.45 }, { t: TR1[0] + 0.1, s: "whoosh", v: 0.5 }, { t: TR1[1] - 0.05, s: "impacto", v: 0.5 },
  { t: CABELAO, s: "plim", v: 0.4 }, { t: CANTOR, s: "piu", v: 0.35 },
  { t: APARELHO, s: "plim", v: 0.4 }, { t: MANDAVA, s: "martelo", v: 0.4 },
  { t: DERRUBAR, s: "whoosh", v: 0.25 }, { t: PEGOU, s: "whoosh", v: 0.4 }, { t: AR, s: "pop", v: 0.55 }, { t: QUERER, s: "risco", v: 0.3 },
  { t: MAO, s: "erro", v: 0.45 }, { t: SUMIR, s: "alarme", v: 0.2 },
  { t: EMPURROU, s: "whoosh", v: 0.4 }, { t: SORVETE6 - 0.1, s: "impacto", v: 0.55 },
  { t: RIU, s: "pop", v: 0.35 }, { t: APAIXONOU, s: "plim", v: 0.5 },
  { t: TR2[0] + 0.1, s: "aura", v: 0.45 }, { t: TR2[1] - 0.05, s: "impacto", v: 0.45 },
  { t: ESTRANHO, s: "grave", v: 0.4 }, { t: LUGAR, s: "grave", v: 0.5 }, { t: LOOP0, s: "risco", v: 0.35 },
];

const passado = (t: number) => t >= TR1[1] - 0.25 && t < TR2[0] + 0.3 && t < LOOP0;

const CAPA_T1 = 2.6;
const VoltaNoTempo: React.FC<{ v2?: boolean }> = ({ v2 = false }) => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  const k = loop ? 0 : cenaDe(t);
  const rosa = k === 7;
  const fundo = e.local === "sala" ? VIVO.ceu : rosa ? VIVO.ceuRosa : v2 ? CEU_POR_DO_SOL : "linear-gradient(180deg, #f0b46a 0%, #ffdcaa 70%)";
  const palco = v2 ? palcoDe(t) : undefined;
  const capa = v2 && (t < CAPA_T1 || loop);
  return (
    <AbsoluteFill style={{ background: fundo }}>
      {palco && <Raios2D cor1={palco.c1} cor2={palco.c2} cy={40} />}
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D v2={v2} />
      </ThreeCanvas>
      {!v2 && passado(t) && !rosa && <AbsoluteFill style={{ background: "rgba(255,190,110,.18)", mixBlendMode: "multiply" }} />}
      {k === 5 && t >= MAO - 0.1 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(90,40,200,0) 35%, rgba(70,20,160,.55) 100%)" }} />}
      {v2 && <>
        <Velocidade2D t0={TR1[0]} t1={TR1[1]} />
        <Velocidade2D t0={PEGOU} t1={CONGELA[0]} cy={40} />
        <Velocidade2D t0={EMPURROU} t1={CARA + 0.2} cx={60} cy={55} />
        <POV2D t0={POV_MAO[0]} t1={POV_MAO[1]} pele="#bfe0ff" treme={1} opacidade={Math.floor(t * 30) % 4 < 2 ? 0.35 : 1 - 0.5 * lin(t, MAO, SUMIR + 0.5)} />
      </>}
      <Marca3D />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} linhas={[{ txt: "E SE VOCÊ VOLTASSE", tam: 76 }, { txt: "NO TEMPO ⏪", tam: 150, cor: COR.amarelo },
        { txt: "PRO DIA EM QUE SEUS PAIS", tam: 60 }, { txt: "SE CONHECERAM?", tam: 60 }]} />}
      <Ano top={capa ? 640 : 150} />
      <Voce />
      <Notas />
      {!v2 && BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {v2 && <>
        <Estouro2D t0={AR - 0.05} t1={AR + 0.9} txt="PEGOU!" sub="🍦 no ar" tam={170} y={300} />
        <Estouro2D t0={SORVETE6 - 0.1} t1={SORVETE6 + 1.0} txt="SPLASH!" sub="🍦💥" cor="#ff5fa2" corTxt="#ffffff" tam={160} y={300} />
      </>}
      <Congela />
      <Fita />
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[TR1[1] - 0.05, AR, TR2[1] - 0.05]} />

      {tl.cenas.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.12} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
export const ImaginaSoVoltaNoTempo3D: React.FC = () => <VoltaNoTempo />;
/** v2 com o kit VIVO (KitVivo.tsx): mesma narração e mesmo roteiro visual. */
export const ImaginaSoVoltaNoTempo3Dv2: React.FC = () => <VoltaNoTempo v2 />;
