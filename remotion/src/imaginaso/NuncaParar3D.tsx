import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-37-nunca-parar-de-jogar-mxez8xml/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, type Expr, Mundo3D, Poeira, Tigela3D, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Passaro3D, Sofa3D, TVJogo3D, Teia3D, Trofeu3D } from "./Objetos3D";
import { Sala3D } from "../laemcasa/Kit";
import { Caminhao } from "./MelhorAmigo3D";
import { CapaTitulo, ChuvaObjetos3D, Estouro2D, LuzVivo, Velocidade2D } from "./KitVivo";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #37: "E se você NUNCA parasse de jogar? 🎮" — tema genérico do Skylox ("never stopped playing", 790 mil) na nossa
// família. Contador fixo "🎮 JOGANDO: DIA N", você no sofá de frente pra câmera (a TV fica atrás da câmera e ilumina o rosto),
// mãe chamando 47×, teia + passarinho, barba aos 10 anos, família se muda, zerou → parte 2, virada "E aí… a luz acabou",
// sai de casa e derrete no sol, a mãe lá fora: "o almoço esfriou" → você corre de volta pro sofá = loop com o close.

const PASTA = "videos/imagina-so-37-nunca-parar-de-jogar-mxez8xml/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; boca?: number; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
  barba?: number; pele?: string; amassa?: V3; social?: boolean; avental?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Set = "sala" | "vazia" | "fora";
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; set: Set; tv?: boolean };

// ── marcos ───────────────────────────────────────────────────────────────
const JOGAR = W(0, "jogar"), NUNCA = W(0, "nunca"), PAROU = W(0, "parou");
const DIA2 = W(1, "dia"), CHAMOU = W(1, "chamou"), V47 = W(1, "47"), VEZES = W(1, "vezes");
const DIA5 = W(2, "dia"), VIROU = W(2, "virou"), SOFA_W = W(2, "sofa");
const DIA10 = W(3, "dia"), BARBA = W(3, "barba"), ANOS = W(3, "anos");
const DIA30 = W(4, "dia"), MUDOU = W(4, "mudou"), ESQUECEU = W(4, "esqueceu");
const DIA100 = W(5, "dia"), ZEROU = W(5, "zerou"), JOGO = W(5, "jogo");
const APARECEU = W(6, "apareceu"), PARTE = W(6, "parte");
const LUZ = W(7, "luz"), ACABOU = W(7, "acabou");
const SAIU = W(8, "saiu"), PRIMEIRA = W(8, "primeira"), DIAS8 = W(8, "dias");
const FORA = W(9, "fora"), DISSE = W(9, "disse"), ESFRIOU = W(9, "esfriou");
// "o almoço esfriou" → você corre de volta → quadro da abertura (loop)
const LOOP0 = ESFRIOU + 0.75;
export const NUNCA_PARAR_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fala = (t: number, a: number, b = 99) => (t >= a && t < b ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0);
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };

// ── posições: sofá de frente pra câmera (+z); a TV fica do lado da câmera, fora do quadro ──
const SOFA: V3 = [0, 0, -2.2];
const KID: V3 = [0, 0.2, -2.0];
const TV: V3 = [0, 0, 5.2];
const PORTA: V3 = [5.6, 0, -1.0]; // a mãe aparece aqui na cena 2
const LARGO: Plano = { pos: [5.2, 3.8, 6.2], alvo: [0, 1.8, -2.0], fov: 52 };
const ROSTO = (dist = 3.2, lado = 0): Plano => ({ ...closeRosto(KID, { dist, alto: 0.15, lado }) });
const barbaDe = (t: number) => (t >= LOOP0 ? 0 : t < BARBA - 0.1 ? 0 : t < S[4] ? prog(t, BARBA - 0.1, ANOS) : 1);
const teiaDe = (t: number) => (t >= LOOP0 ? 0 : t < VIROU - 0.1 ? 0 : t < S[4] ? prog(t, VIROU - 0.1, SOFA_W + 0.3) : 1);

/** você no sofá: dedos frenéticos no controle (braços à frente tremendo) */
const jogando = (t: number, extra: Partial<Ator> = {}): Ator => {
  const tr = Math.sin(t * 38) * 0.08;
  return { pos: KID, rotY: 0, ...SENT, bracoE: [-1.25 + tr, -0.25], bracoD: [-1.25 - tr, 0.25], barba: barbaDe(t), ...extra };
};
const ControleNaMao: React.FC<{ t: number; y?: number }> = ({ t, y = 0 }) => (
  <Controle3D pos={[KID[0] + Math.sin(t * 30) * 0.02, KID[1] + 1.35 + y, KID[2] + 1.05]} rot={[0.5, 0, 0]} esc={0.9} />
);

// ── peças locais ───────────────────────────────────────────────────────────
/** Luz da tela no rosto (pisca com o jogo). */
const LuzTela: React.FC<{ t: number; liga: boolean }> = ({ t, liga }) =>
  liga ? <pointLight position={[0, 2.6, 0.6]} intensity={2.2 + Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3) * 0.4} distance={6} color="#7fd3ff" /> : null;
/** Ninho de passarinho no boné. */
const Ninho: React.FC<{ t: number; k: number; y?: number }> = ({ t, k, y = -0.35 }) => k <= 0 ? null : (
  <group position={[KID[0] + 0.1, KID[1] + 2.9 + y, KID[2] - 0.1]} scale={k}>
    <Caixa p={[0, 0.08, 0]} s={[0.9, 0.18, 0.9]} cor="#8a5a33" contorno={0.03} />
    <Passaro3D t={t} pos={[0, 0.2, 0]} esc={0.55} rotY={0.4} />
  </group>
);
/** Sala vazia depois da mudança (só chão, parede, marca de quadro na parede). */
const SalaVazia: React.FC = () => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[20, 0.2, 16]} cor="#c99a6b" contorno={0.04} />
    <Caixa p={[0, 4, -4.7]} s={[18, 8, 0.3]} cor="#f4e6c8" contorno={0.06} />
    <Caixa p={[-8.6, 4, 0]} s={[0.3, 8, 14]} cor="#ead8b2" contorno={0.06} />
    {[[3.4, 3.9], [5.2, 3.5]].map(([x, y]) => <Caixa key={x} p={[x, y, -4.53]} s={[1.3, 1.6, 0.02]} cor="#e2cfa6" contorno={0} sombra={false} />)}
  </group>
);
/** Caixas de mudança. */
const CaixaMudanca: React.FC<{ pos: V3; rot?: number }> = ({ pos, rot = 0 }) => (
  <group position={pos} rotation={[0, rot, 0]}>
    <Caixa p={[0, 0.45, 0]} s={[1.0, 0.9, 0.9]} cor="#c08a52" contorno={0.04} />
    <Caixa p={[0, 0.91, 0]} s={[1.02, 0.04, 0.2]} cor="#e8d4a8" contorno={0} sombra={false} />
  </group>
);
/** Fumacinha subindo (derretendo no sol). */
const Fumaca: React.FC<{ t: number; t0: number; pos: V3 }> = ({ t, t0, pos }) => t < t0 ? null : (
  <group position={pos}>
    {Array.from({ length: 7 }, (_, i) => {
      const f = ((t - t0) * 0.9 + i / 7) % 1;
      return <Caixa key={i} p={[Math.sin(i * 2.1 + t * 2) * 0.6, f * 2.6, Math.cos(i * 1.7) * 0.3]} s={[0.35 + f * 0.4, 0.35 + f * 0.4, 0.35]} cor="#e8eef2" contorno={0} opacidade={0.85 * (1 - f)} sombra={false} />;
    })}
  </group>
);

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const sofa = <Sofa3D pos={SOFA} esc={1.1} />;
  const tv = <group position={TV} rotation={[0, PI, 0]}><TVJogo3D t={t} esc={0.9} /></group>;

  if (k === 0) {
    // close: rosto iluminado pela tela, cara nova a cada ~0,7 s → no "nunca mais parou" abre de lado (sofá + TV)
    const aberto = t >= NUNCA - 0.1;
    return {
      set: "sala", tv: true,
      cam: aberto ? { pos: lerp3([5.6, 3.4, 5.4], [6.4, 3.8, 6.8], prog(t, NUNCA, S[1])), alvo: [0.8, 1.8, -0.2], fov: 54 } : ROSTO(t < 0.7 ? 2.8 : 3.3),
      atores: [{ tipo: "filho", a: jogando(t, { expr: exprSeq(t, [[0, "maniaca"], [0.7, "apaixonada"], [1.4, "estrabica"], [NUNCA - 0.1, "maniaca"]]), suor: t > 1.4 ? 0.6 : 0 }) }],
      objs: <>{sofa}<ControleNaMao t={t} />{aberto && tv}</>,
    };
  }

  if (k === 1) {
    // Dia 2: a mãe na porta com a panela chamando (balões 47×); você nem pisca
    const close = t >= CHAMOU - 0.1 && t < V47 - 0.05;
    return {
      set: "sala", tv: true,
      cam: close ? closeRosto(PORTA, { rotY: -PI / 2 + 0.5, dist: 3.8, alto: 0 }) : { pos: [7.4, 3.6, 8.4], alvo: [3.0, 1.9, -1.4], fov: 54 },
      atores: [
        { tipo: "filho", a: jogando(t, { expr: "estrabica" }) },
        { tipo: "mae", a: { pos: PORTA, rotY: -PI / 2 + 0.5, expr: t >= V47 ? "furiosa" : "desconfiada", coroa: true, boca: fala(t, CHAMOU - 0.1), bracoE: [-1.3, -0.2], bracoD: [-1.3, 0.2] } },
      ],
      objs: <>{sofa}<ControleNaMao t={t} />{tv}<Tigela3D t={t} pos={[PORTA[0] - 0.8, 1.5, PORTA[2] + 0.4]} esc={1.2} /></>,
    };
  }

  if (k === 2) {
    // Dia 5: teia de aranha, você afundado no sofá, passarinho faz ninho no boné
    const teia = teiaDe(t);
    const afunda = prog(t, VIROU - 0.1, SOFA_W + 0.2);
    const ninho = prog(t, SOFA_W - 0.1, S[3] - 0.2);
    return {
      set: "sala", tv: true,
      cam: t < VIROU - 0.1 ? ROSTO(3.6, 0.35) : { pos: lerp3([2.4, 3.0, 4.2], [2.0, 3.4, 3.6], prog(t, VIROU, S[3])), alvo: [0, 2.0, -2.0] },
      atores: [{ tipo: "filho", a: jogando(t, { pos: [KID[0], KID[1] - 0.35 * afunda, KID[2]], expr: "tonta", pele: afunda > 0.3 ? "#cfe0a0" : undefined, amassa: [1, 1 - 0.08 * afunda, 1] }) }],
      objs: <>{sofa}<ControleNaMao t={t} y={-0.35 * afunda} />
        <Teia3D pos={[-1.2, 2.6, -1.9]} rot={[0, 0.3, 0.4]} esc={1.4 * teia} op={teia} /><Teia3D pos={[1.3, 3.0, -2.2]} rot={[0, -0.3, -0.5]} esc={1.1 * teia} op={teia} />
        <Ninho t={t} k={ninho} y={-0.35 * afunda} /></>,
    };
  }

  if (k === 3) {
    // Dia 10: a barba cresce até o controle
    return {
      set: "sala", tv: true,
      cam: ROSTO(t < BARBA - 0.1 ? 3.6 : 2.9, t < ANOS - 0.1 ? 0 : -0.35),
      atores: [{ tipo: "filho", a: jogando(t, { pos: [KID[0], KID[1] - 0.35, KID[2]], expr: t >= ANOS - 0.1 ? "orgulhosa" : t >= BARBA - 0.1 ? "choque" : "estrabica", pele: "#cfe0a0" }) }],
      objs: <>{sofa}<ControleNaMao t={t} y={-0.35} /><Teia3D pos={[-1.2, 2.6, -1.9]} rot={[0, 0.3, 0.4]} esc={1.4} /><Ninho t={t} k={1} /></>,
    };
  }

  if (k === 4) {
    // Dia 30: lá fora, o caminhão de mudança leva a família → dentro, a sala vazia e você sozinho no sofá
    if (t < ESQUECEU - 0.1) {
      const vai = prog(t, MUDOU - 0.3, ESQUECEU);
      const x = 2 - vai * 14;
      return {
        set: "fora",
        cam: { pos: [3.0, 4.2, 14.0], alvo: [-1.0, 3.2, 0.5], fov: 54 },
        atores: [
          { tipo: "pai", a: { pos: [x - 2.0, 1.2, 1.8], rotY: 0.3, expr: "feliz", social: true, bracoD: [-2.8, 0.4 + Math.sin(t * 12) * 0.4] } },
          { tipo: "mae", a: { pos: [x + 0.6, 3.4, 0.5], rotY: 0.2, expr: "feliz", coroa: true, ...SENT } },
          { tipo: "avo", a: { pos: [x + 2.0, 3.4, 0.5], rotY: 0.1, expr: "feliz", ...SENT } },
        ],
        objs: <><group rotation={[0, 0, 0]}><Caminhao pos={[x, 0, 0.5]} rodas={-x * 1.2} /></group><CaixaMudanca pos={[x + 1.2, 3.4, -0.4]} /><Poeira t={t} t0={MUDOU - 0.2} pos={[x + 3, 0, 0.5]} /></>,
      };
    }
    return {
      set: "vazia", tv: true,
      cam: { pos: lerp3([5.4, 3.8, 6.4], [4.4, 3.2, 5.0], prog(t, ESQUECEU, S[5])), alvo: [0, 1.8, -2.0], fov: 54 },
      atores: [{ tipo: "filho", a: jogando(t, { pos: [KID[0], KID[1] - 0.35, KID[2]], expr: "estrabica", pele: "#cfe0a0" }) }],
      objs: <>{sofa}<ControleNaMao t={t} y={-0.35} />{tv}<Ninho t={t} k={1} /><Teia3D pos={[-1.2, 2.6, -1.9]} rot={[0, 0.3, 0.4]} esc={1.4} /></>,
    };
  }

  if (k === 5) {
    // Dia 100: zerou! troféu + confete
    const zerou = t >= ZEROU - 0.1;
    return {
      set: "vazia", tv: true,
      cam: zerou ? { pos: [1.8, 3.4, 5.4], alvo: [0, 2.6, -2.0] } : ROSTO(3.4),
      atores: [{ tipo: "filho", a: { pos: KID, rotY: 0, ...SENT, barba: 1, pele: "#cfe0a0", expr: zerou ? "maniaca" : "estrabica",
        bracoE: zerou ? [-2.9, -0.5 + Math.sin(t * 12) * 0.3] : [-1.25, -0.25], bracoD: zerou ? [-2.9, 0.5 - Math.sin(t * 12) * 0.3] : [-1.25, 0.25] } }],
      objs: <>{sofa}{!zerou && <ControleNaMao t={t} />}{zerou && <Trofeu3D pos={[1.5, 0, -1.2]} esc={1.3} />}
        <ChuvaObjetos3D t={t} t0={ZEROU - 0.1} n={30} area={[8, 5]} centro={[0, 0, -1.0]} item={(i) => <Caixa s={[0.18, 0.18, 0.04]} cor={["#ff5fa2", "#ffd23f", "#4fd8ff", "#5ad35a"][i % 4]} contorno={0} sombra={false} />} /></>,
    };
  }

  if (k === 6) {
    // "agora começa a parte 2" — close em choque, a barba arrepia
    const choque = t >= PARTE - 0.15;
    return {
      set: "vazia", tv: true,
      cam: ROSTO(choque ? 2.7 : 3.4),
      atores: [{ tipo: "filho", a: jogando(t, { expr: choque ? "choque" : "orgulhosa", suor: choque ? 1 : 0, pele: "#cfe0a0", amassa: choque ? [1.05, 1.12, 1.05] : undefined }) }],
      objs: <>{sofa}<ControleNaMao t={t} /></>,
    };
  }

  if (k === 7) {
    // "E aí… a luz acabou." — tudo escuro, só você e o controle morto
    const apagou = t >= LUZ - 0.05;
    return {
      set: "vazia", tv: !apagou,
      cam: ROSTO(apagou ? 3.0 : 3.6),
      atores: [{ tipo: "filho", a: jogando(t, { expr: apagou ? (t >= ACABOU ? "chorando" : "choque") : "estrabica", lagrimas: t >= ACABOU + 0.2 ? 1 : 0, pele: "#cfe0a0",
        bracoE: [-1.25, -0.25], bracoD: [-1.25, 0.25] }) }],
      objs: <>{sofa}<ControleNaMao t={t} /></>,
    };
  }

  if (k === 8) {
    // você sai pela porta pela 1ª vez: o sol estoura e você derrete (fumacinha)
    const anda = prog(t, SAIU - 0.1, PRIMEIRA);
    const derrete = prog(t, PRIMEIRA, DIAS8 + 0.6);
    return {
      set: "fora",
      cam: { pos: lerp3([3.4, 2.6, 4.0], [2.6, 2.4, 3.2], prog(t, SAIU, S[9])), alvo: [0, 3.0, -5.0] },
      atores: [{ tipo: "filho", a: { pos: [0, 0, -6.6 + anda * 1.6], rotY: 0, barba: 1, pele: "#cfe0a0", expr: t >= PRIMEIRA ? "chorando" : "desconfiada",
        bracoE: t >= PRIMEIRA ? [-2.4, -0.2] : [0, -0.15], bracoD: t >= PRIMEIRA ? [-2.4, 0.2] : [0, 0.15],
        pernaE: anda > 0 && anda < 1 ? Math.sin(t * 12) * 0.5 : 0, pernaD: anda > 0 && anda < 1 ? -Math.sin(t * 12) * 0.5 : 0,
        amassa: [1 + derrete * 0.15, 1 - derrete * 0.25, 1 + derrete * 0.15] } }],
      objs: <Fumaca t={t} t0={PRIMEIRA + 0.1} pos={[0, 2.4, -5.0]} />,
    };
  }

  // 9: a mãe lá fora com a mesma panela: "o almoço esfriou" → você corre de volta pra dentro
  const corre = prog(t, ESFRIOU + 0.15, LOOP0);
  const maeP: V3 = [2.0, 0, -4.4];
  return {
    set: "fora",
    cam: t < DISSE - 0.1 ? { pos: [4.6, 3.0, 5.6], alvo: [1.0, 2.0, -5.0] } : closeRosto(maeP, { rotY: -0.5, dist: 4.0, alto: -0.1 }),
    atores: [
      { tipo: "mae", a: { pos: maeP, rotY: -0.5, coroa: true, expr: t >= ESFRIOU - 0.1 ? "orgulhosa" : "desconfiada", boca: fala(t, DISSE - 0.1, ESFRIOU + 0.4), bracoE: [-1.3, -0.2], bracoD: [-1.3, 0.2] } },
      { tipo: "filho", a: { pos: [0 - corre * 0.5, 0, -5.0 - corre * 2.5], rotY: t >= ESFRIOU + 0.15 ? PI : 0.4, barba: 1, pele: "#cfe0a0", expr: t >= ESFRIOU + 0.15 ? "maniaca" : "chorando",
        bracoE: [-0.6, -0.4], bracoD: [-0.6, 0.4], amassa: [1.15, 0.75, 1.15], pernaE: corre > 0 ? Math.sin(t * 22) * 0.7 : 0, pernaD: corre > 0 ? -Math.sin(t * 22) * 0.7 : 0 } },
    ],
    objs: <Tigela3D t={t} pos={[maeP[0] - 0.5, 1.5, maeP[2] + 0.7]} esc={1.2} />,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} boca={a.boca} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha}
        barba={a.barba} pele={a.pele} social={a.social} avental={a.avental} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.3, 0.06], [V47, 0.35, 0.1], [SOFA_W, 0.3, 0.08], [ANOS, 0.3, 0.06], [ZEROU, 0.4, 0.12],
  [PARTE, 0.45, 0.14], [LUZ, 0.3, 0.06], [PRIMEIRA, 0.4, 0.1], [ESFRIOU, 0.3, 0.06]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <LuzVivo forca={1} />
      <LuzTela t={t} liga={!!e.tv} />
      {e.set === "sala" && <Sala3D />}
      {e.set === "vazia" && <SalaVazia />}
      {e.set === "fora" && <Mundo3D t={t} />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Contador fixo: horas na abertura, depois DIA N; vermelho "SEM LUZ" na virada. */
const Contador: React.FC = () => {
  const { t, fps } = useT();
  const tt = t >= LOOP0 ? 0.05 : t;
  const k = cenaDe(tt);
  let txt: string, cor = "#ffffff", corTxt = COR.linha;
  if (k === 0) txt = `🎮 JOGANDO: ${Math.round(rampa(tt, JOGAR, PAROU + 0.4, 0, 24))} h`;
  else {
    const dia = k <= 1 ? 2 : k === 2 ? 5 : k === 3 ? 10 : k === 4 ? 30 : 100;
    txt = `🎮 JOGANDO: DIA ${dia}`;
    if (k >= 7 && tt >= LUZ - 0.05) { txt = k === 7 ? "⚡ SEM LUZ" : "🎮 DIA 100 ⏸"; cor = k === 7 ? COR.vermelho : "#cfd6dd"; corTxt = k === 7 ? "#ffffff" : COR.linha; }
    else if (k >= 4) cor = COR.amarelo;
  }
  const marcos = [DIA2, DIA5, DIA10, DIA30, DIA100, LUZ];
  const ult = marcos.filter((m) => tt >= m - 0.05).pop();
  const pop = ult !== undefined ? 1 + 0.3 * (1 - Math.min(1, mola(tt, ult, fps, 9, 300))) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", transform: `scale(${pop})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 70, background: cor, color: corTxt, whiteSpace: "nowrap" }}>{txt}</span>
    </div>
  );
};

/** Balões da mãe chamando, empilhando até "47×". */
const Chamadas: React.FC = () => {
  const { t } = useT();
  if (t < CHAMOU - 0.1 || t >= S[2] - 0.05) return null;
  const n = Math.round(rampa(t, CHAMOU, V47, 1, 47));
  const baloes = Math.min(8, Math.ceil(n / 6));
  return (
    <>
      {Array.from({ length: baloes }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 80 + ((i * 173) % 640), top: 300 + ((i * 97) % 380), transform: `rotate(${(i % 2 ? 1 : -1) * (4 + i)}deg)` }}>
          <span style={{ ...cartao, display: "inline-block", padding: "8px 22px", fontSize: 46 }}>🍲 ALMOÇO!</span>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 170, color: COR.amarelo, ...contorno(18) }}>{n}×</div>
    </>
  );
};

/** "PARTE 2" na tela do jogo (cartão estilo TV). */
const Parte2: React.FC = () => {
  const { t, fps } = useT();
  if (t < APARECEU - 0.05 || t >= S[7] - 0.05) return null;
  const k = mola(t, APARECEU - 0.05, fps, 10, 240);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 300, transform: `scale(${0.4 + 0.6 * k}) rotate(-3deg)` }}>
      <div style={{ ...cartao, background: "#141a4a", color: "#ffffff", textAlign: "center", padding: "24px 20px", border: `10px solid ${COR.linha}` }}>
        <div style={{ fontSize: 96, color: COR.amarelo, ...contorno(10) }}>PARTE 2</div>
        <div style={{ fontSize: 60 }}>⏳ 300 HORAS</div>
      </div>
    </div>
  );
};

/** Apagão (só um brilho fraco no rosto) e o sol estourando de branco lá fora. */
const Luzes: React.FC = () => {
  const { t } = useT();
  if (t >= LOOP0) return null;
  const k = cenaDe(t);
  if (k === 7 && t >= LUZ - 0.05) {
    const a = Math.min(0.9, lin(t, LUZ - 0.05, LUZ + 0.15) * 0.9);
    return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(10,10,30,${a * 0.55}) 0%, rgba(5,5,20,${a}) 55%)` }} />;
  }
  if (k === 8 && t >= PRIMEIRA - 0.15) {
    const a = 1 - 0.75 * lin(t, PRIMEIRA, PRIMEIRA + 0.9);
    return <AbsoluteFill style={{ background: `radial-gradient(circle at 70% 20%, rgba(255,255,240,${a}) 0%, rgba(255,250,200,${a * 0.6}) 40%, rgba(255,255,255,0) 80%)` }} />;
  }
  return null;
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: ANOS - 0.1, t1: S[4] - 0.05, txt: "10 ANOS!", cor: COR.amarelo, corTxt: "#ffffff", tam: 160 },
  { t0: ZEROU - 0.05, t1: S[6] - 0.05, txt: "ZEROU!", sub: "🏆", cor: "#5ad35a", corTxt: "#ffffff", tam: 190 },
  { t0: PRIMEIRA, t1: DIAS8 + 0.5, txt: "TSSSS!", cor: "#ff8a3d", corTxt: "#ffffff", tam: 180 },
];
const fora2D = (x: number) => EST.some((b) => x >= b.t0 - 0.2 && x < b.t1) || (x >= CHAMOU - 0.2 && x < S[2]) || (x >= APARECEU - 0.2 && x < S[7]);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !fora2D(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  ...Array.from({ length: 10 }, (_, i) => ({ t: 0.05 + i * 0.3, s: "tecla", v: 0.3 })), { t: 0.05, s: "aura", v: 0.35 }, { t: NUNCA, s: "whoosh", v: 0.4 },
  { t: DIA2, s: "pop", v: 0.45 }, ...Array.from({ length: 6 }, (_, i) => ({ t: CHAMOU + i * 0.18, s: "campainha", v: 0.25 })), { t: V47, s: "martelo", v: 0.45 },
  { t: DIA5, s: "pop", v: 0.45 }, { t: SOFA_W, s: "grave", v: 0.4 }, { t: SOFA_W + 0.3, s: "piu", v: 0.45 },
  { t: DIA10, s: "pop", v: 0.45 }, { t: BARBA, s: "aura", v: 0.4 }, { t: ANOS, s: "risco", v: 0.45 },
  { t: DIA30, s: "pop", v: 0.45 }, { t: MUDOU - 0.3, s: "buzina", v: 0.4 }, { t: ESQUECEU, s: "grilo", v: 0.45 },
  { t: DIA100, s: "pop", v: 0.45 }, { t: ZEROU, s: "plim", v: 0.6 }, { t: ZEROU + 0.1, s: "aura", v: 0.45 },
  { t: APARECEU, s: "erro", v: 0.45 }, { t: PARTE, s: "grave", v: 0.55 },
  { t: LUZ - 0.05, s: "psssh", v: 0.45 }, { t: ACABOU, s: "risco", v: 0.35 },
  { t: SAIU, s: "whoosh", v: 0.35 }, { t: PRIMEIRA, s: "fogo", v: 0.5 }, { t: PRIMEIRA, s: "impacto", v: 0.35 },
  { t: FORA, s: "piu", v: 0.35 }, { t: ESFRIOU + 0.15, s: "whoosh", v: 0.55 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoNuncaParar3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Luzes />
      {!loop && <>
        <Velocidade2D t0={MUDOU - 0.3} t1={ESQUECEU - 0.1} cx={20} cy={55} />
        <Velocidade2D t0={ESFRIOU + 0.15} t1={LOOP0} cx={50} cy={50} />
      </>}
      {e.set === "vazia" && t >= ESQUECEU && t < S[5] && !loop && <AbsoluteFill style={{ background: "rgba(40,40,60,.12)" }} />}
      <Marca3D />
      <Contador />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={290} linhas={[{ txt: "E SE VOCÊ", tam: 96 }, { txt: "NUNCA PARASSE", tam: 104 }, { txt: "DE JOGAR? 🎮", tam: 128, cor: COR.amarelo }]} />}
      {!loop && <Chamadas />}
      {!loop && <Parte2 />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={400} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[V47, ZEROU, PARTE, PRIMEIRA]} />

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
