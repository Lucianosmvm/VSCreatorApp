import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-31-qual-porta-voce-abriria-mxd57a3n/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Caderno3D, TVJogo3D } from "./Objetos3D";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, Sobe3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #31: "Qual PORTA você abriria? 🚪 1, 2 ou 3" — escolha + mistério (comentário).
// Porta 1 = piscina de chocolate (amargo, e o pai dentro). Porta 2 = quarto de videogame (cada jogo com lição de casa).
// Porta 3 nunca abre: a vó espia e foge, a porta treme com luz roxa e alguém bate 3 vezes. Placar fixo 🚪1 🚪2 🚪3
// (❌ nas duas primeiras, ❓ piscando na 3). Cartão "1 · 2 · 3" por 0,5 s e loop para o close da mãe.

const PASTA = "videos/imagina-so-31-qual-porta-voce-abriria-mxd57a3n/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; coroa?: boolean; suor?: number; bochecha?: number; lagrimas?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };
type Local = "corredor" | "choco" | "jogos";

// ── marcos ───────────────────────────────────────────────────────────────
const TRES0 = W(0, "3"), PORTAS0 = W(0, "portas"), VOCE0 = W(0, "você"), UMA0 = W(0, "uma");
const UM1 = W(1, "1"), PISCINA = W(1, "piscina"), CHOCOLATE1 = W(1, "chocolate");
const AMARGO = W(2, "amargo"), PAI2 = W(2, "pai"), NADANDO = W(2, "nadando");
const DOIS3 = W(3, "2"), QUARTO = W(3, "quarto"), VIDEOGAME = W(3, "videogame");
const CADA = W(4, "cada"), JOGO = W(4, "jogo"), LICAO = W(4, "lição"), CASA = W(4, "casa");
const ESPIOU = W(5, "espiou"), SAIU = W(5, "saiu"), CORRENDO = W(5, "correndo");
const AI6 = W(6, "aí"), TREMER = W(6, "tremer");
const BATEU = W(7, "bateu"), TRES7 = W(7, "três"), VEZES = W(7, "vezes");
const QUAL8 = W(8, "qual"), ABRIRIA = W(8, "abriria");
const LOOP0 = ABRIRIA + 0.7;
export const PORTA_DUR = LOOP0 + 0.6;
const TOCS = [BATEU, TRES7, VEZES];

const ease = Easing.out(Easing.cubic);
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const pulso = (t: number, t0: number, dur = 0.25) => (t >= t0 && t < t0 + dur ? 1 - (t - t0) / dur : 0);

// ── corredor das 3 portas ─────────────────────────────────────────────────
const PX = [-2.05, 0, 2.05];
const PZ = -2.8;
const CORES_PORTA = ["#ff5fa2", "#3f8cff", "#7b4bd6"];
const MAE0: V3 = [-0.4, 0, 1.6];
const DAVI0: V3 = [0.6, 0, 1.4];
const LARGO: Plano = { pos: [0, 2.6, 9.6], alvo: [0, 1.9, PZ], fov: 56 };
const naPorta = (i: number, dist = 5.2): Plano => ({ pos: [PX[i] * 0.85, 2.3, PZ + dist], alvo: [PX[i], 1.8, PZ], fov: 50 });
const rosto = (p: V3, rotY = 0, dist = 3.4): Plano => closeRosto(p, { rotY, dist });
const rostoMae = (p: V3, dist = 5): Plano => ({ pos: [p[0], 2.75, p[2] + dist], alvo: [p[0], 2.5, p[2]], fov: 44 });

/** dígito de 7 segmentos (só 1, 2 e 3) feito de caixas */
const SEG: Record<number, string> = { 1: "bc", 2: "abged", 3: "abgcd" };
const Digito: React.FC<{ n: number; pos: V3; cor?: string }> = ({ n, pos, cor = COR.linha }) => {
  const w = 0.42, h = 0.74, e = 0.11;
  const seg: Record<string, [V3, V3]> = {
    a: [[0, h / 2, 0], [w, e, 0.04]], g: [[0, 0, 0], [w, e, 0.04]], d: [[0, -h / 2, 0], [w, e, 0.04]],
    b: [[w / 2, h / 4, 0], [e, h / 2, 0.04]], c: [[w / 2, -h / 4, 0], [e, h / 2, 0.04]],
    f: [[-w / 2, h / 4, 0], [e, h / 2, 0.04]], e: [[-w / 2, -h / 4, 0], [e, h / 2, 0.04]],
  };
  return <group position={pos}>{SEG[n].split("").map((k) => <Caixa key={k} p={seg[k][0]} s={seg[k][1]} cor={cor} contorno={0} sombra={false} />)}</group>;
};

const Porta: React.FC<{ i: number; aberto?: number; treme?: number; luz?: number; bate?: number; dentro?: string }> = ({ i, aberto = 0, treme = 0, luz = 0, bate = 0, dentro = "#1a1030" }) => {
  const L = 1.55, H = 3.2;
  return (
    <group position={[PX[i], 0, PZ]}>
      {/* vão escuro + batente */}
      <Caixa p={[0, H / 2, -0.06]} s={[L, H, 0.2]} cor={dentro} contorno={0} brilho={dentro} forca={0.5} sombra={false} />
      <Caixa p={[0, H + 0.1, 0.02]} s={[L + 0.4, 0.2, 0.3]} cor="#a8703e" contorno={0.04} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * (L / 2 + 0.1), H / 2, 0.02]} s={[0.2, H + 0.2, 0.3]} cor="#a8703e" contorno={0.04} />)}
      {/* luz roxa pelas frestas */}
      {luz > 0 && <>
        {[-1, 1].map((l) => <Caixa key={l} p={[l * (L / 2 - 0.01), H / 2, 0.19]} s={[0.07, H, 0.04]} cor="#c58bff" contorno={0} brilho="#c58bff" forca={1.2 + luz} sombra={false} opacidade={Math.min(1, luz)} />)}
        <Caixa p={[0, 0.04, 0.25]} s={[L, 0.07, 0.3 + luz * 0.6]} cor="#c58bff" contorno={0} brilho="#c58bff" forca={1.2 + luz} sombra={false} opacidade={Math.min(1, luz) * 0.8} />
      </>}
      {/* folha, dobradiça à esquerda */}
      <group position={[-L / 2, 0, 0.12 + bate * 0.16]} rotation={[0, -aberto * 1.75, treme]}>
        <Caixa p={[L / 2, H / 2, 0]} s={[L, H, 0.12]} cor={CORES_PORTA[i]} contorno={0.04} />
        <Caixa p={[L / 2, H / 2 - 0.7, 0.07]} s={[L - 0.4, 1.0, 0.03]} cor={CORES_PORTA[i]} contorno={0.02} />
        <Caixa p={[L / 2, 2.4, 0.08]} s={[0.8, 1.0, 0.04]} cor="#ffffff" contorno={0.025} />
        <Digito n={i + 1} pos={[L / 2, 2.4, 0.12]} />
        <Caixa p={[L - 0.2, 1.5, 0.12]} s={[0.16, 0.16, 0.14]} cor="#ffd23f" contorno={0.02} />
      </group>
    </group>
  );
};

const Corredor: React.FC<{ portas: { aberto?: number; treme?: number; luz?: number; bate?: number; dentro?: string }[] }> = ({ portas }) => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[18, 0.2, 16]} cor="#c99a6b" contorno={0.04} />
    <Caixa p={[0, 0.03, 0.6]} s={[6.4, 0.04, 5]} cor="#e7b6d6" contorno={0.03} />
    <Caixa p={[0, 5.4, PZ - 0.32]} s={[18, 11, 0.3]} cor="#efe2ff" contorno={0.06} />
    <Caixa p={[0, 0.25, PZ - 0.14]} s={[18, 0.5, 0.1]} cor="#a8703e" contorno={0.03} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 8.8, 3.4, 4]} s={[0.3, 7, 14]} cor="#e2d2ff" contorno={0.06} />)}
    {portas.map((p, i) => <Porta key={i} i={i} {...p} />)}
  </group>
);

/** chave dourada (a mãe segura) */
const Chave: React.FC<{ esc?: number }> = ({ esc = 1 }) => (
  <group scale={esc} rotation={[0, 0, PI / 2]}>
    <Caixa p={[0, 0.35, 0]} s={[0.36, 0.36, 0.1]} cor="#ffd23f" contorno={0.025} brilho="#ffd23f" forca={0.3} />
    <Caixa p={[0, 0.35, 0.02]} s={[0.14, 0.14, 0.12]} cor={COR.linha} contorno={0} />
    <Caixa p={[0, -0.05, 0]} s={[0.1, 0.5, 0.08]} cor="#ffd23f" contorno={0.02} />
    <Caixa p={[0.09, -0.22, 0]} s={[0.12, 0.08, 0.08]} cor="#ffd23f" contorno={0.015} />
  </group>
);

// ── sala do chocolate ─────────────────────────────────────────────────────
const POOL: V3 = [0.4, 0, -1.2];
const DAVI_C: V3 = [-1.4, 0, 2.6];
const PiscinaChoco: React.FC<{ t: number }> = ({ t }) => {
  const W2 = 5.8, D = 4.0, h = 0.9;
  return (
    <group position={POOL}>
      <Caixa p={[0, 0.72, 0]} s={[W2, 0.1, D]} cor="#5b3018" contorno={0} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -2.4 + (i % 5) * 1.2, z = -1.3 + Math.floor(i / 5) * 1.8 + (i % 2) * 0.4;
        return <Caixa key={i} p={[x, 0.79 + Math.sin(t * 3 + i) * 0.03, z]} s={[0.6, 0.05, 0.3]} cor="#7a4426" contorno={0} sombra={false} />;
      })}
      <Caixa p={[0, h / 2, D / 2 + 0.15]} s={[W2 + 0.6, h, 0.3]} cor="#fff1d6" contorno={0.04} />
      <Caixa p={[0, h / 2, -D / 2 - 0.15]} s={[W2 + 0.6, h, 0.3]} cor="#fff1d6" contorno={0.04} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * (W2 / 2 + 0.15), h / 2, 0]} s={[0.3, h, D]} cor="#fff1d6" contorno={0.04} />)}
      {/* cascata de chocolate no fundo */}
      <Caixa p={[-1.6, 2.4, -D / 2 - 0.4]} s={[1.0, 4.8, 0.3]} cor="#6b3a1f" contorno={0.03} />
      <Caixa p={[-1.6, 4.9, -D / 2 - 0.4]} s={[1.6, 0.3, 0.6]} cor="#fff1d6" contorno={0.03} />
      {[0, 1, 2].map((i) => <Caixa key={i} p={[-1.6 + (i - 1) * 0.3, 4.6 - ((t * 2 + i * 0.33) % 1) * 3.8, -D / 2 - 0.2]} s={[0.18, 0.4, 0.1]} cor="#8a5030" contorno={0} sombra={false} />)}
    </group>
  );
};
const Boia: React.FC = () => (
  <mesh position={[0, 1.45, 0]} rotation={[PI / 2, 0, 0]} castShadow>
    <torusGeometry args={[0.85, 0.28, 10, 20]} />
    <meshToonMaterial color="#ff5fa2" />
  </mesh>
);
const SalaChoco: React.FC = () => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[18, 0.2, 16]} cor="#ffe6f2" contorno={0.04} />
    {Array.from({ length: 6 }, (_, i) => <Caixa key={i} p={[-7.5 + i * 3, 0.02, 3.5]} s={[1.4, 0.03, 1.4]} cor="#ffc2e2" contorno={0} sombra={false} />)}
  </group>
);

// ── quarto dos videogames ─────────────────────────────────────────────────
const PED = [-2.4, -0.8, 0.8, 2.4];
const CORES_CONSOLE = ["#5ad35a", "#ff8a3d", "#4fd8ff", "#ff5fa2"];
const DAVI_J: V3 = [-2.0, 0, 2.6];
const caiCaderno = (i: number) => CADA - 0.1 + i * 0.32;
const QuartoJogos: React.FC<{ t: number; cadernos: boolean }> = ({ t, cadernos }) => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[18, 0.2, 16]} cor="#3b2a6b" contorno={0.04} />
    <Caixa p={[0, 0.03, 0.4]} s={[8, 0.04, 5]} cor="#4fd8ff" contorno={0.03} />
    <TVJogo3D t={t} pos={[0, 0, -4.2]} esc={0.9} />
    {PED.map((x, i) => {
      const y0 = 1.05;
      const d = cadernos ? prog(t, caiCaderno(i), caiCaderno(i) + 0.28) : 0;
      return (
        <group key={i} position={[x, 0, -1.2 + (i % 2) * 0.4]}>
          <Caixa p={[0, 0.45, 0]} s={[1.2, 0.9, 1.0]} cor="#ffffff" contorno={0.035} />
          <Caixa p={[0, 1.0, 0]} s={[0.9, 0.2, 0.6]} cor={CORES_CONSOLE[i]} contorno={0.03} />
          {!cadernos || d < 1 ? <Controle3D pos={[0, 1.35 + Math.sin(t * 4 + i) * 0.08, 0.1]} esc={0.55} brilho={cadernos ? 0 : 0.4} /> : null}
          {cadernos && t >= caiCaderno(i) - 0.3 && <Caderno3D pos={[0, y0 + 0.12 + (1 - d) * 5, 0]} rot={[0, (i - 1.5) * 0.3, 0]} esc={0.9} />}
          {cadernos && t >= caiCaderno(i) + 0.28 && <Caderno3D pos={[0.05, y0 + 0.24, 0.02]} rot={[0, (i - 1.5) * -0.2, 0]} esc={0.85} />}
        </group>
      );
    })}
  </group>
);

// ── estado por instante ───────────────────────────────────────────────────
type PortaE = { aberto?: number; treme?: number; luz?: number; bate?: number; dentro?: string };
type Estado = { cam: Plano; local: Local; atores: { a: Ator; tipo: Tipo }[]; portas?: PortaE[]; objs?: React.ReactNode; luzRoxa?: number };
const pessoa = (tipo: Tipo, pos: V3, o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo, a: { pos, rotY: 0, expr: "feliz", coroa: tipo === "mae", ...o } });
const misterio = (t: number) => 0.25 + 0.1 * Math.sin(t * 5);
const portasBase = (t: number, o: PortaE[] = []): PortaE[] => [0, 1, 2].map((i) => ({ ...(i === 2 ? { luz: misterio(t) } : {}), ...(o[i] ?? {}) }));
const maeChave = (t: number, o: Partial<Ator> = {}) => pessoa("mae", MAE0, { rotY: 0.15, segura: <Chave esc={1.1} />, ...o });
const corre = (t: number, f = 9) => ({ pernaE: Math.sin(t * f) * 0.6, pernaD: -Math.sin(t * f) * 0.6, bracoE: [Math.sin(t * f) * 0.8, 0] as [number, number], bracoD: [-Math.sin(t * f) * 0.8, 0] as [number, number] });

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  // ABERTURA: close da mãe com a chave → as 3 portas → você em choque → a mãe ergue a chave
  if (k === 0) {
    if (t < TRES0) return { local: "corredor", cam: rostoMae(MAE0, 4.6), atores: [maeChave(t, { expr: "maniaca", bracoD: [-1.6, 0.2] })], portas: portasBase(t) };
    if (t < VOCE0) return { local: "corredor", cam: LARGO, atores: [], portas: portasBase(t, [{ luz: pulso(t, PORTAS0, 0.5) }, { luz: pulso(t, PORTAS0 + 0.15, 0.5) }]) };
    if (t < UMA0) return { local: "corredor", cam: rosto(DAVI0, -0.1, 3.2), atores: [pessoa("filho", DAVI0, { rotY: -0.1, expr: "choque", suor: 0.6 })], portas: portasBase(t) };
    return { local: "corredor", cam: rostoMae(MAE0, 5.4), atores: [maeChave(t, { expr: "orgulhosa", bracoD: [-2.9, 0.3] })], portas: portasBase(t),
      objs: <Brilhos t={t} pos={[MAE0[0] + 0.6, 3.6, MAE0[2] + 0.3]} raio={0.5} n={6} cor="#ffd23f" /> };
  }
  // PORTA 1 abre → piscina de chocolate
  if (k === 1) {
    if (t < PISCINA - 0.1) {
      return { local: "corredor", cam: naPorta(0, 5.4), atores: [], portas: portasBase(t, [{ aberto: prog(t, UM1 - 0.1, UM1 + 0.6), dentro: "#7a4426" }]),
        objs: t >= UM1 && <Brilhos t={t} pos={[PX[0], 1.8, PZ + 0.4]} raio={1.0} n={10} /> };
    }
    return {
      local: "choco", cam: { pos: [-0.4, 5.0 - prog(t, PISCINA, CHOCOLATE1 + 0.6) * 0.6, 11.2 - prog(t, PISCINA, CHOCOLATE1 + 0.6) * 1.4], alvo: [-0.6, 1.4, -0.4], fov: 56 },
      atores: [pessoa("filho", DAVI_C, { rotY: 0.35, expr: "apaixonada", bochecha: 0.8, ...(t >= CHOCOLATE1 ? { bracoE: [-2.9, -0.3] as [number, number], bracoD: [-2.9, 0.3] as [number, number] } : {}) })],
      objs: <><PiscinaChoco t={t} /><Brilhos t={t} pos={[POOL[0], 1.4, POOL[2]]} raio={2.0} n={10} cor="#ffe6a0" /></>,
    };
  }
  // amargo… e o pai já tá nadando nela
  if (k === 2) {
    if (t < PAI2 - 0.1) {
      return { local: "choco", cam: rosto(DAVI_C, 0.35, 3.2), atores: [pessoa("filho", DAVI_C, { rotY: 0.35, expr: exprSeq(t, [[S[2], "apaixonada"], [AMARGO, "estrabica"]]), suor: t >= AMARGO ? 0.8 : 0 })],
        objs: <PiscinaChoco t={t} /> };
    }
    const sobe = prog(t, PAI2 - 0.1, PAI2 + 0.4);
    const paiY = -3 + sobe * 2.1;
    return {
      local: "choco", cam: { pos: [-0.5, 4.2, 9.8], alvo: [-0.4, 1.4, -0.4], fov: 54 },
      atores: [
        pessoa("filho", DAVI_C, { rotY: 0.35, expr: exprSeq(t, [[PAI2, "choque"], [NADANDO + 0.2, "tonta"]]) }),
        pessoa("pai", [POOL[0] + 0.3, paiY, POOL[2] + 0.2], { rotY: -0.25, expr: "orgulhosa", segura: undefined, bracoD: [-2.9 + Math.sin(t * 8) * 0.3, 0.3], bracoE: [-1.4, -0.4] }),
      ],
      objs: <><PiscinaChoco t={t} /><group position={[POOL[0] + 0.3, paiY, POOL[2] + 0.2]}><Boia /></group></>,
    };
  }
  // PORTA 2 abre → quarto cheio de videogame
  if (k === 3) {
    if (t < QUARTO - 0.1) {
      return { local: "corredor", cam: naPorta(1, 5.4), atores: [], portas: portasBase(t, [{}, { aberto: prog(t, DOIS3 - 0.1, DOIS3 + 0.6), dentro: "#4fd8ff" }]),
        objs: t >= DOIS3 && <Brilhos t={t} pos={[PX[1], 1.8, PZ + 0.4]} raio={1.0} n={10} cor="#bff4ff" /> };
    }
    return {
      local: "jogos", cam: { pos: [-0.4, 4.4 - prog(t, QUARTO, VIDEOGAME + 0.6) * 0.4, 10.6 - prog(t, QUARTO, VIDEOGAME + 0.6) * 1.0], alvo: [-0.4, 1.8, -1.0], fov: 56 },
      atores: [pessoa("filho", DAVI_J, { rotY: 0.4, expr: "apaixonada", bochecha: 0.8, segura: <Controle3D esc={0.5} /> })],
      objs: <><QuartoJogos t={t} cadernos={false} /><Brilhos t={t} pos={[0, 2.2, -1.2]} raio={2.6} n={12} cor="#bff4ff" /></>,
    };
  }
  // cada jogo vem com uma lição de casa
  if (k === 4) {
    const close = t >= CASA - 0.1;
    return {
      local: "jogos", cam: close ? rosto(DAVI_J, 0.4, 3.2) : { pos: [-0.4, 4.0, 9.8], alvo: [-0.4, 1.6, -0.8], fov: 56 },
      atores: [pessoa("filho", DAVI_J, { rotY: 0.4, expr: exprSeq(t, [[S[4], "apaixonada"], [CADA + 0.1, "choque"], [LICAO, "chorando"]]), lagrimas: t >= LICAO ? 1 : 0,
        segura: t < CADA ? <Controle3D esc={0.5} /> : <Caderno3D esc={0.7} rot={[PI / 2, 0, 0]} /> })],
      objs: <QuartoJogos t={t} cadernos />,
    };
  }
  // a vó espiou a porta 3… e saiu correndo
  if (k === 5) {
    const VOP: V3 = [PX[2] - 1.3, 0, PZ + 1.2];
    const fresta = t < SAIU ? prog(t, ESPIOU - 0.3, ESPIOU + 0.3) * 0.16 : 0;
    const vo = t < SAIU
      ? pessoa("avo", VOP, { rotY: 1.1, expr: exprSeq(t, [[S[5], "desconfiada"], [ESPIOU + 0.4, "choque"]]), suor: t >= ESPIOU + 0.4 ? 0.8 : 0 })
      : pessoa("avo", [VOP[0] - (t - SAIU) * 7, 0, VOP[2] + (t - SAIU) * 1.5], { rotY: -PI / 2 + 0.3, expr: "medo", suor: 1, ...corre(t, 14) });
    return {
      local: "corredor", cam: { pos: [0.6, 2.9, 6.6], alvo: [1.0, 1.9, PZ + 0.6], fov: 52 }, atores: [vo],
      portas: portasBase(t, [{}, {}, { aberto: fresta, luz: t < SAIU ? 0.4 + fresta * 4 : 0.6 }]),
      luzRoxa: fresta * 5,
      objs: t >= SAIU && t < SAIU + 0.4 && <Brilhos t={t} pos={[PX[2], 1.5, PZ + 0.5]} raio={0.6} n={6} cor="#c58bff" />,
    };
  }
  // e aí, a porta 3 começou a tremer
  if (k === 6) {
    const r = prog(t, AI6, TREMER + 0.3);
    return {
      local: "corredor", cam: { pos: [PX[2] * 0.85, 2.3, PZ + 5.6 - r * 1.4], alvo: [PX[2], 1.8, PZ], fov: 50 }, atores: [],
      portas: portasBase(t, [{}, {}, { treme: Math.sin(t * 45) * 0.035 * (0.3 + r), luz: 0.5 + r * 0.9, bate: Math.abs(Math.sin(t * 30)) * 0.15 * r }]),
      luzRoxa: 0.4 + r * 1.2,
    };
  }
  // alguém lá dentro bateu. três vezes. (TOC TOC TOC)
  if (k === 7) {
    const bate = Math.max(...TOCS.map((x) => pulso(t, x, 0.22)));
    const portas = portasBase(t, [{}, {}, { luz: 1.1 + bate, bate, treme: Math.sin(t * 50) * 0.02 * bate }]);
    if (t < TRES7 - 0.05) {
      return {
        local: "corredor", cam: { pos: [2.6, 3.8, 11.6], alvo: [-0.3, 1.9, -1.0], fov: 54 }, portas, luzRoxa: 1 + bate,
        atores: [
          pessoa("avo", [-2.8, 0, 0.2], { rotY: 0.6, expr: "medo", suor: 1 }),
          pessoa("mae", [-1.7, 0, 0.9], { rotY: 0.6, expr: "choque" }),
          pessoa("pai", [0.5, 0, 0.4], { rotY: 0.7, expr: "medo", suor: 1 }),
          pessoa("filho", [-0.6, 0, 1.4], { rotY: 0.6, expr: "choque" }),
        ],
      };
    }
    if (t < VEZES - 0.05) return { local: "corredor", cam: rosto(DAVI0, -0.5, 3.0), atores: [pessoa("filho", DAVI0, { rotY: -0.5, expr: "choque", suor: 1 })], portas, luzRoxa: 1 + bate };
    return { local: "corredor", cam: naPorta(2, 4.2), atores: [], portas, luzRoxa: 1.2 + bate };
  }
  // QUAL PORTA VOCÊ ABRIRIA?
  const z = prog(t, QUAL8, ABRIRIA + 0.4);
  return { local: "corredor", cam: { pos: [0, 2.6, 10.2 - z * 0.8], alvo: [0, 1.9, PZ], fov: 56 }, atores: [],
    portas: portasBase(t, [{ luz: 0.3 * pulso(t, ABRIRIA, 0.6) }, { luz: 0.3 * pulso(t, ABRIRIA + 0.1, 0.6) }, { luz: 0.9 }]), luzRoxa: 0.8 };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} bochecha={a.bochecha} lagrimas={a.lagrimas} />
  </group>
);

const TREMORES: [number, number, number][] = [[PORTAS0, 0.25, 0.06], [AMARGO, 0.3, 0.06], [LICAO, 0.3, 0.07], [SAIU, 0.3, 0.06], [TREMER, 0.8, 0.07],
  ...TOCS.map((x) => [x, 0.25, 0.12] as [number, number, number])];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {(e.luzRoxa ?? 0) > 0 && <pointLight position={[PX[2], 1.6, PZ + 1.2]} intensity={2.5 * (e.luzRoxa ?? 0)} distance={7} color="#b56bff" />}
      {e.local === "corredor" && <Corredor portas={e.portas ?? portasBase(t)} />}
      {e.local === "choco" && <SalaChoco />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Placar fixo das 3 portas: ❌ na 1 e na 2 quando aparece o "porém", ❓ piscando na 3. */
const MARCAS = [AMARGO, LICAO, ESPIOU];
const Placar: React.FC = () => {
  const { t, fps } = useT();
  const loop = t >= LOOP0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 18 }}>
      {[0, 1, 2].map((i) => {
        const marcado = !loop && t >= MARCAS[i];
        const p = marcado ? 1 + 0.25 * (1 - Math.min(1, mola(t, MARCAS[i], fps, 9, 300))) : 1;
        const pisca = i === 2 && marcado ? 1 + 0.08 * Math.sin(t * 10) : 1;
        const fundo = !marcado ? "#ffffff" : i === 2 ? COR.amarelo : COR.vermelho;
        return (
          <div key={i} style={{ ...cartao, padding: "4px 22px", fontSize: 46, whiteSpace: "nowrap", transform: `scale(${p * pisca})`,
            background: fundo, color: marcado && i < 2 ? "#ffffff" : COR.linha, ...(marcado && i < 2 ? contorno(6) : {}) }}>
            {marcado ? (i === 2 ? "❓" : "❌") : "🚪"} {i + 1}
          </div>
        );
      })}
    </div>
  );
};

/** TOC TOC TOC subindo a cada batida */
const Tocs: React.FC = () => (
  <>{TOCS.map((x, i) => <Sobe3D key={i} t0={x} txt="TOC!" x={[330, 760, 540][i]} y={[760, 640, 900][i]} cor="#c58bff" tam={130} />)}</>
);

/** cartão final "1 · 2 · 3" (0,5 s, colado no loop) */
const Escolha: React.FC = () => {
  const { t, fps } = useT();
  const t0 = LOOP0 - 0.5;
  if (t < t0 || t >= LOOP0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 30 }}>
      {[1, 2, 3].map((n, i) => {
        const k = mola(t, t0 + i * 0.07, fps, 9, 260);
        return <div key={n} style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 260, lineHeight: 1, color: [COR.rosa ?? "#ff5fa2", "#4fd8ff", COR.amarelo][i],
          transform: `scale(${0.3 + 0.7 * k})`, ...contorno(18) }}>{n}</div>;
      })}
    </div>
  );
};

const BANNERS: Banner[] = [
  { t0: AMARGO, t1: AMARGO + 1.2, txt: "❌ AMARGO", y: 380, tam: 130, cor: "#8a5030" },
  { t0: LICAO, t1: LICAO + 1.2, txt: "❌ LIÇÃO", y: 380, tam: 140, cor: COR.vermelho },
];
const emBanner = (x: number) => BANNERS.some((b) => x >= b.t0 - 0.2 && x < b.t1) || TOCS.some((y) => x >= y - 0.2 && x < y + 0.6) || x >= LOOP0 - 0.7;
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !emBanner(c.t)).map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "whoosh", v: 0.3 }, { t: TRES0, s: "pop", v: 0.4 }, { t: PORTAS0, s: "impacto", v: 0.45 }, { t: VOCE0, s: "risco", v: 0.35 }, { t: UMA0, s: "plim", v: 0.4 },
  { t: UM1, s: "whoosh", v: 0.35 }, { t: PISCINA, s: "plim", v: 0.45 },
  { t: AMARGO, s: "erro", v: 0.45 }, { t: PAI2, s: "pop", v: 0.45 },
  { t: DOIS3, s: "whoosh", v: 0.35 }, { t: QUARTO, s: "plim", v: 0.45 },
  ...[0, 1, 2, 3].map((i) => ({ t: caiCaderno(i) + 0.28, s: "martelo", v: 0.3 })), { t: LICAO, s: "erro", v: 0.45 },
  { t: ESPIOU, s: "risco", v: 0.35 }, { t: SAIU, s: "whoosh", v: 0.45 }, { t: CORRENDO, s: "freio", v: 0.25 },
  { t: AI6, s: "grave", v: 0.5 }, { t: TREMER, s: "grave", v: 0.4 },
  ...TOCS.map((x) => ({ t: x, s: "martelo", v: 0.6 })),
  { t: QUAL8, s: "risco", v: 0.35 }, { t: LOOP0 - 0.5, s: "impacto", v: 0.45 }, { t: LOOP0, s: "whoosh", v: 0.35 },
];

const FUNDO: Record<Local, string> = { corredor: VIVO.ceu, choco: VIVO.ceuRosa, jogos: VIVO.ceuRoxo };

export const ImaginaSoQualPorta3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  return (
    <AbsoluteFill style={{ background: FUNDO[e.local] }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {cenaDe(t) >= 6 && !loop && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(60,20,110,0) 40%, rgba(40,10,80,0.55) 100%)" }} />}
      <Marca3D />
      <Placar />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      <Tocs />
      <Escolha />
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[PORTAS0, UM1, DOIS3]} />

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
