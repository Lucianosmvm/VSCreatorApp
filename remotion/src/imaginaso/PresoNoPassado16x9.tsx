import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-longo-01-preso-no-dia-em-que--mxddtm7s/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Chinelo3D, Coracao3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { ArvoreNatal3D, Bola3D, Bolo3D, Cachorro3D, Caderno3D, Cadeado3D, Holofote3D, Moeda3D, Pizza3D, Poof3D, Relogio3D, Respingo3D, TV3D } from "./Objetos3D";
import { Cozinha3D, Sala3D, falaBoca } from "../laemcasa/Kit";
import { CEU_POR_DO_SOL, CapaTitulo, ChuvaObjetos3D, Estouro2D, FaseHUD, Fantasma3D, LuzVivo, QuartoVivo3D, Raios2D, Rastro3D } from "./KitVivo";
import { Balao3D, Flash, Legenda3D, Marca3D, Sobe3D, montarFala } from "./Camada2D";

// Imagina Só — vídeo LONGO 01 (16:9, ~8 min): "E se você ficasse PRESO no dia em que seus pais se conheceram?"
// Expansão do Short #32: controle da vó "não aperta" → praça de 1999 → pais jovens → você pega o sorvete e começa a
// sumir (barra VOCÊ % + relógio até meia-noite) → 7 tentativas (bilhete, canto, tio Nando, pizza, vó do chinelo, bode…)
// → baile no escuro, pai na lanterna, sorvete na cabeça → volta pra casa → a vó sempre soube.

const PASTA = "videos/imagina-so-longo-01-preso-no-dia-em-que--mxddtm7s/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;
const FIM = F.fim + 0.6;
export const PRESO_DUR = FIM + 2.4;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  segura?: React.ReactNode; seguraE?: React.ReactNode; coroa?: boolean; suor?: number; bochecha?: number; lagrimas?: number; rot?: V3;
  camisaCor?: string; calcaCor?: string; boneCor?: string; avental?: boolean; social?: boolean; oculos?: boolean; boca?: number; cabeca?: [number, number];
  cabelao?: boolean; bigode?: boolean; aparelho?: boolean; topete?: boolean; coque?: boolean; nariz?: boolean; caraSorvete?: boolean; sorveteCabeca?: boolean;
  op?: number; pisca?: boolean; esc?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };
type Local = "quarto" | "cozinha" | "sala" | "praca" | "baile" | "palco";
type Estado = { cam: Plano; local: Local; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; escuro?: boolean; lanterna?: V3 };

// ── tempo ─────────────────────────────────────────────────────────────────
const ease = Easing.out(Easing.cubic);
const inOut = Easing.inOut(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const mix = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fimCena = (k: number) => (k + 1 < S.length ? S[k + 1] : F.fim);
const emTR = (t: number, [a, b]: [number, number]) => t >= a && t < b;
/** interpola keyframes [t, valor] */
const chaves = (t: number, ks: [number, number][]) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * lin(t, ks[i - 1][0], ks[i][0]);
  return ks[ks.length - 1][1];
};

// ── marcos ────────────────────────────────────────────────────────────────
const TR1: [number, number] = [W(6, "sala") - 0.1, W(6, "caiu") + 0.35]; // rebobina → 1999
const TR2: [number, number] = [W(56, "girou") - 0.2, W(56, "caiu") + 0.35]; // volta → 2026
const AR23 = W(23, "ar");
const CONGELA: [number, number] = [AR23 - 0.05, AR23 + 0.45];
const LUZ_OFF = W(50, "acabou");
const LANTERNA = W(52, "acendeu");
const LUZ_ON = W(55, "voltou");
const APAIXONOU = W(55, "apaixonou");
const VOLTA100 = W(55, "100");

/** quanto de VOCÊ ainda existe (%) */
const PCT: [number, number][] = [
  [W(25, "mão"), 100], [W(25, "transparente") + 0.3, 80], [W(26, "existir"), 70], [W(28, "nota"), 62], [W(31, "cotovelo"), 50],
  [W(35, "nariz"), 40], [W(42, "braços"), 32], [W(44, "correndo"), 25], [W(45, "bode", 1), 20], [W(46, "11"), 14],
  [W(47, "10"), 10], [W(47, "9"), 9], [W(47, "8"), 8], [W(54, "sorriu"), 5], [APAIXONOU, 5], [VOLTA100, 100],
];
const pctDe = (t: number) => Math.round(chaves(t, PCT));
const BARRA: [number, number] = [W(25, "transparente"), VOLTA100 + 1.6];
/** relógio do dia (horas decimais) até a meia-noite */
const HORA: [number, number][] = [[W(26, "meianoite"), 16], [S[38], 18.5], [S[46], 23], [S[48], 23.2], [LUZ_OFF, 23.6], [APAIXONOU, 23.97]];
const horaTxt = (t: number) => { const h = chaves(t, HORA); const m = Math.floor((h % 1) * 60); return `${Math.floor(h)}:${String(m).padStart(2, "0")}`; };

// ── posições ──────────────────────────────────────────────────────────────
const PAI_B: V3 = [-4.2, 0, -0.5]; // pai no banco
const MAE_E: V3 = [4.4, 0, 0.6]; // mãe chegando pela direita
const EU: V3 = [0, 0, 2.6];
const CARRINHO: V3 = [1.6, 0, -2.6];
const BANCA: V3 = [7.6, 0, -2.8];
const ORELHAO: V3 = [-7.6, 0, -1.4];
const CAIXOTE: V3 = [-0.8, 0, 1.6];
const ENC = 0.3; // ponto do encontro
const QV: V3 = [0.6, 0, 0.8]; // filho no quarto da vó
const COMODA: V3 = [2.6, 0, -3.9];
const SALA_EU: V3 = [0.4, 0, 0.8];
const PALCO_B: V3 = [0, 0.7, -3.4]; // pai no palco do baile
const MAE_B: V3 = [2.8, 0, 0.2];

// ── câmera ────────────────────────────────────────────────────────────────
const cam = (pos: V3, alvo: V3, fov = 38, roll = 0): Plano => ({ pos, alvo, fov, roll });
const close = (p: V3, rotY = 0, dist = 4.6, lado = 0): Plano => ({ ...closeRosto(p, { rotY, dist: dist * 1.55, lado, alto: 0.25 }), fov: 34 });
const largo = (cx = 0, cz = 0, dist = 15, h = 4.6): Plano => cam([cx, h, cz + dist], [cx, 1.8, cz - 0.5], 40);
const medio = (p: V3, dist = 8, dx = 0, h = 3.3): Plano => cam([p[0] + dx, h, p[2] + dist], [p[0], 1.9, p[2]], 38);
const dois = (a: V3, b: V3, dist = 8.5, dx = 0): Plano => medio([(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], dist, dx);
/** aproxima a câmera do alvo de `a` a `b` (zoom lento) */
const empurra = (p: Plano, t: number, a: number, b: number, f = 0.25): Plano => ({ ...p, pos: mix(p.pos, p.alvo, prog(t, a, b) * f) });

// ── objetos ───────────────────────────────────────────────────────────────
const Sorvete: React.FC<{ esc?: number; rot?: V3 }> = ({ esc = 1, rot = [0, 0, 0] }) => (
  <group scale={esc} rotation={rot}>
    <Caixa p={[0, -0.35, 0]} s={[0.26, 0.7, 0.26]} cor="#d99a4e" contorno={0.025} />
    <Caixa p={[0, 0.1, 0]} s={[0.46, 0.34, 0.46]} cor="#ff9ec4" contorno={0.03} />
    <Caixa p={[0, 0.42, 0]} s={[0.4, 0.3, 0.4]} cor="#ff7ab0" contorno={0.03} />
    <Caixa p={[0.05, 0.66, 0.05]} s={[0.12, 0.12, 0.12]} cor={COR.vermelho} contorno={0.015} />
  </group>
);
const Violao: React.FC = () => (
  <group rotation={[0, 0, -0.9]}>
    <Caixa p={[0, -0.25, 0.1]} s={[0.7, 0.8, 0.2]} cor="#c8742c" contorno={0.03} />
    <Caixa p={[0, -0.2, 0.21]} s={[0.22, 0.22, 0.02]} cor={COR.linha} contorno={0} />
    <Caixa p={[0, 0.55, 0.1]} s={[0.14, 0.9, 0.1]} cor="#7a4a2a" contorno={0.02} />
  </group>
);
const Lanterna: React.FC = () => (
  <group rotation={[PI / 2, 0, 0]}>
    <Caixa s={[0.22, 0.6, 0.22]} cor="#3a3a48" contorno={0.02} />
    <Caixa p={[0, 0.34, 0]} s={[0.32, 0.12, 0.32]} cor="#fff6c2" contorno={0.02} brilho="#fff6c2" forca={1.5} />
  </group>
);
const Prancheta: React.FC = () => (
  <group rotation={[-0.5, 0, 0]}>
    <Caixa s={[0.7, 0.9, 0.06]} cor="#a8703e" contorno={0.02} />
    <Caixa p={[0, -0.05, 0.04]} s={[0.56, 0.66, 0.02]} cor="#ffffff" contorno={0} />
    <Caixa p={[0, 0.4, 0.05]} s={[0.3, 0.1, 0.04]} cor="#cccccc" contorno={0.01} />
  </group>
);
const Cadeiras: React.FC = () => (
  <group position={[0, 0.2, 0.3]}>
    {[0, 0.25, 0.5].map((y, i) => <Caixa key={i} p={[0, y, 0]} s={[0.9, 0.1, 0.9]} cor={["#ff5fa2", "#4fd8ff", "#ffd23f"][i]} contorno={0.02} />)}
  </group>
);
/** controle da vó: um botão vermelho só (e o azul "futuro" no fim) */
const ControleVo: React.FC<{ apertado?: boolean; futuro?: boolean; brilho?: number }> = ({ apertado = false, futuro = false, brilho = 0 }) => (
  <group>
    <Caixa s={[0.7, 0.24, 1.8]} cor="#3a3a48" contorno={0.03} brilho={brilho > 0 ? "#ffd23f" : undefined} forca={brilho} />
    <Caixa p={[0, 0.16 - (apertado ? 0.07 : 0), 0.35]} s={[0.4, 0.14, 0.4]} cor={COR.vermelho} contorno={0.02} />
    <Caixa p={[0, 0.13, -0.35]} s={[0.56, 0.02, 0.5]} cor="#fff6dc" contorno={0.01} />
    {futuro && <Caixa p={[0, 0.16, 0.8]} s={[0.32, 0.14, 0.24]} cor="#4fd8ff" contorno={0.02} brilho="#4fd8ff" forca={0.8} />}
  </group>
);
const Pombo: React.FC<{ t: number; pos: V3; rotY?: number; esc?: number; voa?: number }> = ({ t, pos, rotY = 0, esc = 1, voa = 0 }) => {
  const y = voa > 0 ? voa * 5 : Math.abs(Math.sin(t * 6 + pos[0])) * 0.05;
  const asa = voa > 0 ? Math.sin(t * 30) * 0.9 : 0.15;
  return (
    <group position={[pos[0] + voa * 3, pos[1] + y, pos[2]]} rotation={[0, rotY, 0]} scale={esc}>
      <Caixa p={[0, 0.2, 0]} s={[0.32, 0.3, 0.44]} cor="#9aa0b4" contorno={0.025} />
      <Caixa p={[0, 0.44, 0.14]} s={[0.24, 0.24, 0.24]} cor="#7f86a0" contorno={0.025} />
      <Caixa p={[0, 0.33, 0.14]} s={[0.26, 0.08, 0.26]} cor="#5fb39a" contorno={0} />
      <Caixa p={[0, 0.42, 0.3]} s={[0.08, 0.06, 0.1]} cor="#ff8a3d" contorno={0.01} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.08, 0.5, 0.27]} s={[0.05, 0.04, 0.02]} cor={C_LINHA} contorno={0} sombra={false} />)}
      {[-1, 1].map((l) => <group key={l} position={[l * 0.17, 0.25, 0]} rotation={[0, 0, l * asa]}><Caixa p={[l * 0.12, 0, 0]} s={[0.24, 0.05, 0.32]} cor="#6d738c" contorno={0.015} /></group>)}
    </group>
  );
};
const C_LINHA = "#1b1530";
const Milho: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>{Array.from({ length: 14 }, (_, i) => <Caixa key={i} p={[Math.sin(i * 2.3) * 0.7, 0.04, Math.cos(i * 1.7) * 0.5]} s={[0.08, 0.08, 0.08]} cor="#ffd23f" contorno={0} />)}</group>
);

// ── personagens ───────────────────────────────────────────────────────────
const Extras: React.FC<{ a: Ator }> = ({ a }) => (
  <group position={[0, 2.5, 0]}>
    {a.cabelao && <>
      <Caixa p={[0, 0.62, -0.05]} s={[1.5, 0.5, 1.4]} cor="#3a2414" contorno={0.035} />
      <Caixa p={[0, -0.15, -0.62]} s={[1.5, 1.5, 0.3]} cor="#3a2414" contorno={0.035} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.7, -0.05, -0.15]} s={[0.25, 1.25, 0.9]} cor="#3a2414" contorno={0.03} />)}
    </>}
    {a.bigode && <Caixa p={[0, -0.14, 0.53]} s={[0.46, 0.07, 0.04]} cor="#3a2414" contorno={0} sombra={false} />}
    {a.topete && <>
      <Caixa p={[0, 0.66, 0.15]} s={[1.2, 0.5, 1.1]} cor="#1e1e2a" contorno={0.035} />
      <Caixa p={[0, 0.82, 0.62]} s={[1.0, 0.36, 0.5]} cor="#1e1e2a" contorno={0.03} rot={[0.4, 0, 0]} />
      <Caixa p={[0.2, 0.95, 0.55]} s={[0.3, 0.06, 0.3]} cor="#ffffff" contorno={0} brilho="#ffffff" forca={1} sombra={false} />
    </>}
    {a.coque && <Caixa p={[0, 0.72, -0.3]} s={[0.6, 0.5, 0.6]} cor="#6b3f22" contorno={0.03} />}
    {a.aparelho && <Caixa p={[0, -0.27, 0.54]} s={[0.46, 0.07, 0.03]} cor="#e8eef5" contorno={0.012} brilho="#ffffff" forca={0.6} sombra={false} />}
    {a.nariz && <Caixa p={[0, -0.02, 0.75]} s={[0.36, 0.42, 0.5]} cor="#ffb07a" contorno={0.03} />}
    {a.caraSorvete && <>
      <Caixa p={[0, -0.05, 0.56]} s={[0.95, 0.6, 0.1]} cor="#ff9ec4" contorno={0.02} />
      <Caixa p={[0.25, 0.2, 0.6]} s={[0.3, 0.25, 0.1]} cor="#ff7ab0" contorno={0.015} />
    </>}
    {a.sorveteCabeca && <group position={[0.1, 0.75, 0]} rotation={[PI, 0, 0.2]}><Sorvete esc={1.3} /></group>}
  </group>
);
const Personagem: React.FC<{ a: Ator; tipo: Tipo; t: number }> = ({ a, tipo, t }) => {
  if (a.pisca && Math.floor(t * 30) % 5 < 2) return null;
  const corpo = (
    <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.esc ?? 1}>
      <group rotation={[0, a.rotY ?? 0, 0]}>
        <Boneco3D tipo={tipo} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD} cabeca={a.cabeca}
          segura={a.segura} seguraE={a.seguraE} coroa={a.coroa} suor={a.suor} bochecha={a.bochecha} lagrimas={a.lagrimas} boca={a.boca}
          camisaCor={a.camisaCor} calcaCor={a.calcaCor} boneCor={a.boneCor} avental={a.avental} social={a.social} oculos={a.oculos}
          pele={a.op !== undefined && a.op < 1 ? "#cfe6ff" : undefined} />
        <Extras a={a} />
      </group>
    </group>
  );
  return a.op !== undefined && a.op < 0.99 ? <Fantasma3D opacidade={a.op}>{corpo}</Fantasma3D> : corpo;
};

type P = { a: Ator; tipo: Tipo };
const pessoa = (tipo: Tipo, pos: V3, o: Partial<Ator> = {}): P => ({ tipo, a: { pos, rotY: 0, expr: "feliz", ...o } });
const anda = (t: number, f = 9, amp = 0.5) => ({ pernaE: Math.sin(t * f) * amp, pernaD: -Math.sin(t * f) * amp });
const corre = (t: number) => ({ ...anda(t, 16, 0.9), bracoE: [Math.sin(t * 16) * 0.9, -0.2] as [number, number], bracoD: [-Math.sin(t * 16) * 0.9, 0.2] as [number, number] });
const fala = (t: number, a: number, b: number) => (t >= a && t < b ? falaBoca(t) : 0);
const opDe = (t: number) => { const p = pctDe(t); return p >= 99.5 ? 1 : 0.3 + 0.55 * (p / 100); };
/** você: transparente conforme a barra */
const eu = (t: number, pos: V3, o: Partial<Ator> = {}): P => pessoa("filho", pos, { op: opDe(t), pisca: pctDe(t) < 15 && pctDe(t) > 0 && t < VOLTA100, ...o });
const paiJ = (pos: V3, o: Partial<Ator> = {}) => pessoa("pai", pos, { cabelao: true, bigode: true, camisaCor: "#ff8a3d", calcaCor: "#3b5a8f", ...o });
const maeJ = (t: number, pos: V3, o: Partial<Ator> = {}) => pessoa("mae", pos, { aparelho: true, camisaCor: "#4fd8ff", calcaCor: "#7b4bd6", coroa: t >= W(17, "foi"), ...o });
const nando = (pos: V3, o: Partial<Ator> = {}) => pessoa("pai", pos, { topete: true, camisaCor: "#26262e", calcaCor: "#3b5a8f", ...o });
const voJ = (pos: V3, o: Partial<Ator> = {}) => pessoa("avo", pos, { avental: true, coque: true, camisaCor: "#ff7a59", ...o });
const amigas = (t: number, base: V3, o: Partial<Ator> = {}): P[] => [[-1.5, -1.0, "#5ad35a", "#ffd23f"], [1.4, -1.2, "#ff5fa2", "#7b4bd6"], [0.1, -2.2, "#ffd23f", "#ff5fa2"]].map(
  ([dx, dz, c, b], i) => pessoa("filho", [base[0] + (dx as number), 0, base[2] + (dz as number)], { rotY: (i - 1) * -0.3, camisaCor: c as string, boneCor: b as string, ...o }));
/** gente passando ao fundo da praça (vida) */
const passantes = (t: number): P[] => [0, 1, 2].map((i) => {
  const x = ((t * (0.9 + i * 0.3) + i * 7) % 26) - 13;
  return pessoa(i === 1 ? "pai" : "filho", [i % 2 ? -x : x, 0, -5.5 - i * 0.8], { rotY: i % 2 ? -PI / 2 : PI / 2, ...anda(t + i, 8, 0.5),
    camisaCor: ["#ffd23f", "#4fd8ff", "#ff5fa2"][i], calcaCor: "#2f6fe0", esc: 0.9 });
});

// ── cenários ──────────────────────────────────────────────────────────────
const Arvore: React.FC<{ p: V3; h?: number }> = ({ p, h = 1 }) => (
  <group position={p} scale={h}>
    <Caixa p={[0, 1.2, 0]} s={[0.5, 2.4, 0.5]} cor="#8a5a3c" contorno={0.04} />
    <Caixa p={[0, 3.0, 0]} s={[2.2, 1.6, 2.2]} cor="#5fd65a" contorno={0.05} />
    <Caixa p={[0, 4.0, 0]} s={[1.4, 0.8, 1.4]} cor="#4fc24a" contorno={0.04} />
  </group>
);
const Praca: React.FC<{ t: number; noite?: boolean; caixote?: boolean }> = ({ t, noite = false, caixote = false }) => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[36, 0.2, 28]} cor={noite ? "#2f7a3a" : "#4fd34a"} contorno={0.04} />
    {[[-3.5, 3.2, "#ff5fa2"], [3.8, 3.6, "#ffd23f"], [-1.2, 4.2, "#4fd8ff"], [5.6, 2.4, "#ff8a3d"], [-5.8, 2.6, "#ffffff"], [8.5, 1.8, "#ff5fa2"], [-9, 2.8, "#ffd23f"]].map(([x, z, c], i) =>
      <Caixa key={i} p={[x as number, 0.12, z as number]} s={[0.3, 0.2, 0.3]} cor={c as string} contorno={0.02} />)}
    <Caixa p={[0, 0.02, 0.6]} s={[36, 0.04, 2.4]} cor="#e8d2a4" contorno={0.02} />
    <Arvore p={[-6.5, 0, -4]} h={1.1} /><Arvore p={[6.2, 0, -5.5]} /><Arvore p={[-2.2, 0, -7]} h={1.2} /><Arvore p={[2.8, 0, -7.5]} h={0.9} />
    <Arvore p={[-11, 0, -3]} h={1.2} /><Arvore p={[11.5, 0, -4]} h={1.1} />
    {/* banco */}
    <group position={[-4.2, 0, -1.6]}>
      <Caixa p={[0, 0.6, 0]} s={[2.2, 0.15, 0.7]} cor="#c8742c" contorno={0.03} />
      <Caixa p={[0, 1.05, -0.32]} s={[2.2, 0.6, 0.12]} cor="#c8742c" contorno={0.03} />
      {[-0.9, 0.9].map((x) => <Caixa key={x} p={[x, 0.3, 0]} s={[0.12, 0.6, 0.6]} cor="#555566" contorno={0.02} />)}
    </group>
    {/* poste */}
    <Caixa p={[4.4, 1.8, -1.6]} s={[0.16, 3.6, 0.16]} cor="#3a3a48" contorno={0.03} />
    <Caixa p={[4.4, 3.7, -1.6]} s={[0.5, 0.35, 0.5]} cor="#fff6c2" contorno={0.03} brilho="#fff6c2" forca={noite ? 2 : 0.4} />
    {noite && <pointLight position={[4.4, 3.4, -1.2]} intensity={6} distance={9} color="#fff1b0" />}
    {/* carrinho de sorvete */}
    <group position={CARRINHO}>
      <Caixa p={[0, 0.85, 0]} s={[1.8, 1.0, 0.9]} cor="#ffffff" contorno={0.04} />
      <Caixa p={[0, 0.85, 0.46]} s={[1.6, 0.3, 0.03]} cor="#ff9ec4" contorno={0} />
      <Caixa p={[0, 2.4, 0]} s={[2.2, 0.15, 1.3]} cor="#ff5fa2" contorno={0.03} />
      <Caixa p={[0, 1.7, 0]} s={[0.08, 1.4, 0.08]} cor="#cccccc" contorno={0} />
      {[-0.6, 0.6].map((x) => <Caixa key={x} p={[x, 0.22, 0.4]} s={[0.4, 0.4, 0.12]} cor="#333344" contorno={0.02} />)}
    </group>
    {/* banca de jornal */}
    <group position={BANCA}>
      <Caixa p={[0, 1.2, 0]} s={[2.4, 2.4, 1.6]} cor="#2e9e5a" contorno={0.05} />
      <Caixa p={[0, 2.55, 0.2]} s={[2.9, 0.2, 2.1]} cor="#ffd23f" contorno={0.04} />
      {[-0.7, 0, 0.7].map((x, i) => <Caixa key={x} p={[x, 1.3, 0.82]} s={[0.55, 0.75, 0.04]} cor={["#ffffff", "#ffe0a8", "#ffffff"][i]} contorno={0.015} />)}
      <Caixa p={[0, 0.55, 0.82]} s={[2.0, 0.3, 0.05]} cor="#ffffff" contorno={0.015} />
    </group>
    {/* orelhão */}
    <group position={ORELHAO}>
      <Caixa p={[0, 1.1, 0]} s={[0.14, 2.2, 0.14]} cor="#3a3a48" contorno={0.02} />
      <Caixa p={[0, 2.4, 0.15]} s={[1.0, 1.0, 0.9]} cor="#ff8a3d" contorno={0.04} />
      <Caixa p={[0, 2.0, 0.45]} s={[0.3, 0.5, 0.15]} cor="#ffd23f" contorno={0.02} />
    </group>
    {caixote && <Caixa p={[CAIXOTE[0], 0.35, CAIXOTE[2]]} s={[1.3, 0.7, 1.0]} cor="#c8742c" contorno={0.04} />}
    {!noite && <Brilhos t={t} pos={[4.4, 3.9, -1.6]} raio={0.3} n={3} cor="#fff6c2" />}
  </group>
);
const Comoda: React.FC<{ abre?: number; trancada?: boolean; controle?: boolean }> = ({ abre = 0, trancada = false, controle = true }) => (
  <group position={COMODA}>
    <Caixa p={[0, 1.0, 0]} s={[2.4, 2.0, 1.1]} cor="#a8703e" contorno={0.05} />
    {[0.5, 1.1].map((y) => <Caixa key={y} p={[0, y, 0.56]} s={[2.1, 0.45, 0.06]} cor="#c48a55" contorno={0.02} />)}
    <group position={[0, 1.65, 0.3 + abre * 0.8]}>
      <Caixa s={[2.1, 0.45, 1.0]} cor="#c48a55" contorno={0.025} />
      <Caixa p={[0, 0, 0.52]} s={[0.4, 0.1, 0.08]} cor="#ffd23f" contorno={0.01} />
      {controle && abre > 0.3 && <group position={[0, 0.3, 0]} rotation={[0, 0.3, 0]} scale={0.6}><ControleVo brilho={0.4} /></group>}
    </group>
    {trancada && <Cadeado3D pos={[0, 1.6, 0.85]} esc={0.5} />}
    <Caixa p={[-0.6, 2.25, 0]} s={[0.5, 0.5, 0.5]} cor="#ffffff" contorno={0.03} />
    <Caixa p={[0.5, 2.15, 0]} s={[0.7, 0.3, 0.5]} cor="#e7b6d6" contorno={0.03} />
  </group>
);
const Baile: React.FC<{ t: number; luz: boolean }> = ({ t, luz }) => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[28, 0.2, 20]} cor={luz ? "#5a3a8a" : "#1d1530"} contorno={0.04} />
    {Array.from({ length: 30 }, (_, i) => <Caixa key={i} p={[-7 + (i % 6) * 2.8, 0.01, -3 + Math.floor(i / 6) * 2.4]} s={[1.4, 0.02, 1.2]}
      cor={luz ? ["#ff5fa2", "#4fd8ff", "#ffd23f"][(i + Math.floor(t * 2)) % 3] : "#2a2040"} contorno={0} sombra={false} />)}
    <Caixa p={[0, 4.5, -5.2]} s={[28, 9, 0.3]} cor={luz ? "#7b4bd6" : "#251a40"} contorno={0.06} />
    <Caixa p={[-10.5, 4.5, 0]} s={[0.3, 9, 20]} cor={luz ? "#8d5ee8" : "#251a40"} contorno={0.06} />
    <Caixa p={[10.5, 4.5, 0]} s={[0.3, 9, 20]} cor={luz ? "#8d5ee8" : "#251a40"} contorno={0.06} />
    {/* palco */}
    <Caixa p={[0, 0.35, -3.6]} s={[6.4, 0.7, 2.6]} cor="#c8742c" contorno={0.05} />
    {/* caixa de som do tamanho de uma geladeira */}
    {[-1, 1].map((l) => <group key={l} position={[l * 5.2, 0, -3.8]}>
      <Caixa p={[0, 1.7, 0]} s={[1.6, 3.4, 1.4]} cor="#22222c" contorno={0.05} />
      {[2.5, 1.0].map((y, i) => { const k = luz ? 1 + Math.abs(Math.sin(t * 9)) * 0.08 : 1; return <Caixa key={i} p={[0, y, 0.72]} s={[1.0 * k, 1.0 * k, 0.06]} cor="#5a5a6e" contorno={0.03} />; })}
    </group>)}
    {/* mesa: bolo e ponche */}
    <group position={[-6.4, 0, -1.4]}>
      <Caixa p={[0, 0.9, 0]} s={[2.8, 0.14, 1.3]} cor="#ffffff" contorno={0.03} />
      {[-1.2, 1.2].map((x) => <Caixa key={x} p={[x, 0.45, 0]} s={[0.12, 0.9, 1.1]} cor="#cccccc" contorno={0.02} />)}
      <Bolo3D pos={[-0.6, 0.97, 0]} esc={0.45} />
      <Caixa p={[0.6, 1.2, 0]} s={[0.8, 0.45, 0.8]} cor="#ff4d5e" contorno={0.03} opacidade={0.85} />
    </group>
    {/* mesa do DJ */}
    <Caixa p={[3.0, 0.55, -1.6]} s={[1.8, 1.1, 0.8]} cor="#22222c" contorno={0.04} />
    {/* bandeirinhas e lâmpadas */}
    {Array.from({ length: 24 }, (_, i) => <Caixa key={i} p={[-10 + i * 0.87, 5.6 - Math.sin((i / 23) * PI) * 0.6, -1]} s={[0.36, 0.36, 0.04]} rot={[0, 0, PI / 4]}
      cor={["#ff5fa2", "#ffd23f", "#4fd8ff", "#5ad35a"][i % 4]} contorno={0.015} />)}
    {Array.from({ length: 12 }, (_, i) => <Caixa key={i} p={[-9 + i * 1.65, 6.6, -3]} s={[0.22, 0.22, 0.22]} cor="#fff6c2" contorno={0.01}
      brilho={luz ? "#fff6c2" : undefined} forca={1.4} sombra={false} />)}
  </group>
);

// ── estado por instante ───────────────────────────────────────────────────
const LARGO_P = largo(0, 0, 15.5, 4.8);
const CRUZA_ROLL = (p: number) => -p * PI * 2;

const estado = (t: number): Estado => {
  if (t >= FIM) return estado(FIM - 0.05);
  if (t >= CONGELA[0] && t < CONGELA[1]) return estado(CONGELA[0] - 0.001);
  const k = cenaDe(t);
  const w = (word: string, n = 0) => W(k, word, n);
  const praca = (cam: Plano, atores: P[], objs?: React.ReactNode): Estado => ({ local: "praca", cam, atores, objs });

  switch (k) {
    // ── PRÉVIA ──────────────────────────────────────────────────────────
    case 0: {
      if (t < w("pais")) return praca(empurra(close(EU, 0, 4.2), t, S[0], w("pais"), 0.2), [eu(t, EU, { op: 0.55, expr: "choque", suor: 0.8, pisca: true })]);
      if (t < w("errado")) return praca(LARGO_P, [eu(t, EU, { op: 0.55, expr: "choque" }), paiJ(PAI_B, { rotY: 0.5, segura: <Violao /> }), maeJ(t, MAE_E, { rotY: -0.5, segura: <Prancheta /> })]);
      return praca(close(EU, 0, 3.6), [eu(t, EU, { op: 0.35, expr: "chorando", lagrimas: 1, pisca: true })], <Poof3D t={t} t0={w("some")} pos={EU} />);
    }
    case 1: {
      if (t < w("a")) return praca(close(PAI_B, 0.4 + Math.sin(t * 1.4) * 0.3, 4.4), [paiJ(PAI_B, { rotY: 0.4, expr: "maniaca", segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 20) * 0.25, -0.3] })],
        <Brilhos t={t} pos={[PAI_B[0], 3.4, PAI_B[2]]} raio={1} n={8} />);
      if (t < w("e")) return praca(close(MAE_E, -0.3, 4.2), [maeJ(t, MAE_E, { rotY: -0.3, expr: "maniaca", segura: <Prancheta /> })],
        <Brilhos t={t} pos={[MAE_E[0], 2.3, MAE_E[2] + 0.6]} raio={0.4} n={6} cor="#ffffff" />);
      const x = -6 + 12 * lin(t, w("e"), fimCena(k));
      return praca(cam([x - 1, 3.0, 9], [x, 1.6, 0.6], 40), [eu(t, [x + 1.8, 0, 0.6], { op: 0.6, rotY: PI / 2, expr: "choque", ...corre(t) }),
        voJ([x - 1.2, 0, 0.6], { rotY: PI / 2, expr: "furiosa", ...corre(t), bracoD: [-2.9, 0.2], segura: <Chinelo3D esc={0.9} rot={[0, 0, PI / 2]} /> })]);
    }
    case 2: {
      if (t < w("8") - 0.1) {
        const p = lin(t, S[2], w("8"));
        return praca(dois(PAI_B, MAE_E, 11), [eu(t, [-3 + p * 2, 0, 0.2], { op: 0.6, rotY: PI / 2, expr: "furiosa", bracoE: [-1.6, 0], bracoD: [-1.6, 0], ...anda(t, 12) }),
          paiJ([-1.8 + p * 2, 0, 0.2], { rotY: PI / 2, expr: "choque", segura: <Violao /> }), maeJ(t, [3, 0, 0.2], { rotY: -PI / 2 + 0.6, expr: "desconfiada" })]);
      }
      return praca(empurra(close(EU, 0, 4.4), t, w("8"), fimCena(k), 0.3), [eu(t, EU, { op: 0.6 - 0.4 * lin(t, w("cada"), w("transparente")), expr: "chorando", lagrimas: 0.7, pisca: t >= w("transparente") })]);
    }
    // ── 2026: O CONTROLE DA VÓ ─────────────────────────────────────────
    case 3: {
      const quarto = (c: Plano, at: P[], o?: React.ReactNode): Estado => ({ local: "quarto", cam: c, atores: at, objs: <><Comoda trancada={t < W(4, "aberta")} />{o}</> });
      if (t < w("controle") - 0.1) return quarto(empurra(largo(0.8, -0.5, 12, 4.4), t, S[3], w("controle"), 0.2), [pessoa("filho", QV, { rotY: 0.6, expr: "desconfiada" })]);
      if (t < w("ela")) return quarto(cam([COMODA[0] - 0.4, 2.6, COMODA[2] + 3.6], [COMODA[0], 1.5, COMODA[2]], 36), [],
        t >= w("trancada") - 0.1 && <Brilhos t={t} pos={[COMODA[0], 1.7, COMODA[2] + 0.9]} raio={0.4} n={6} cor="#ffd23f" />);
      if (t < w("mas", 1)) return quarto(close(QV, 0.5, 4.0), [pessoa("filho", QV, { rotY: 0.5, expr: "desconfiada", cabeca: [0.15, 0.2] })]);
      return quarto(cam([-3.2, 2.6, 2], [-5.6, 1.4, -3.4], 38), []);
    }
    case 4: {
      if (t < w("e")) return {
        local: "quarto", cam: largo(0, -0.5, 13, 4.6),
        atores: [pessoa("filho", QV, { rotY: -0.4, expr: t >= w("arrumar") ? "tonta" : "feliz" }),
          pessoa("mae", [-3.2, 0, 0.4], { coroa: true, rotY: 0.6, expr: "orgulhosa", boca: fala(t, w("mandou"), w("e")), ...(t >= w("mandou") ? { bracoD: [-1.6, 0.4] as [number, number] } : {}) })],
        objs: <Comoda trancada={false} />,
      };
      if (t < w("a", 2)) return { local: "quarto", cam: cam([COMODA[0] - 0.6, 3.0, COMODA[2] + 3.4], [COMODA[0], 1.6, COMODA[2]], 36), atores: [],
        objs: <><Comoda abre={prog(t, w("aberta") - 0.2, w("aberta") + 0.4)} /><Brilhos t={t} pos={[COMODA[0], 2.2, COMODA[2] + 0.9]} raio={0.5} n={8} cor="#ffd23f" /></> };
      const VO: V3 = [0, 0, -1.6];
      return { local: "cozinha", cam: empurra(medio(VO, 7, 0.6), t, w("a", 2), fimCena(k), 0.3),
        atores: [pessoa("avo", VO, { avental: true, expr: t >= w("cantando") ? "orgulhosa" : "feliz", boca: t >= w("cantando") ? falaBoca(t) : 0, bracoD: [-1.2 + Math.sin(t * 6) * 0.3, 0.3] })],
        objs: <Bolo3D pos={[VO[0] + 1.4, 1.2, VO[2] - 1.8]} esc={0.6} /> };
    }
    case 5: {
      const CV: V3 = [QV[0], 1.9, QV[2] + 1.4];
      const ap = t >= w("apertou") - 0.05;
      if (t < w("claro")) return { local: "quarto", cam: cam([CV[0] + 0.2, CV[1] + 2.0, CV[2] + 2.2], [CV[0], CV[1], CV[2]], 36), atores: [],
        objs: <><group position={CV} rotation={[0.35, 0.2 + Math.sin(t) * 0.1, 0]}><ControleVo brilho={t >= w("botão") ? 0.5 : 0} /></group>
          {t >= w("botão") && t < w("botão") + 0.7 && <Brilhos t={t} pos={[CV[0], CV[1] + 0.3, CV[2] + 0.3]} raio={0.3} n={6} cor="#ff4d5e" />}</> };
      return { local: "quarto", cam: close(QV, 0, ap ? 3.4 : 4.2), atores: [pessoa("filho", QV, { expr: ap ? "choque" : "maniaca", bracoD: [-1.4, 0.2], segura: <group scale={0.5}><ControleVo apertado={ap} /></group> })] };
    }
    case 6: {
      if (t < TR1[0]) {
        const z = prog(t, S[6], TR1[0]);
        return { local: "quarto", cam: cam([1.2, 2.4, 6.5 - z * 3.0], [3.2, 1.8, -2.5], 38 - z * 6), atores: [pessoa("filho", QV, { rotY: 0.8, expr: "choque" })],
          objs: <TV3D t={t} pos={[3.4, 0, -2.6]} esc={1.2} rotY={-0.5} modo="novela" /> };
      }
      if (t < TR1[1]) {
        const p = lin(t, TR1[0], TR1[1]);
        const y = 8 * (1 - inOut(p));
        return praca({ pos: [0, 3.2 + y * 0.4, 9], alvo: [0, 1.6 + y * 0.7, 1.0], fov: 44, roll: CRUZA_ROLL(p) },
          [pessoa("filho", [EU[0], y, EU[2]], { rot: [0, 0, p * PI * 3], expr: "choque", bracoE: [-2.9, -0.4], bracoD: [-2.9, 0.4] })]);
      }
      return praca(medio(EU, 7, 0.8, 3.0), [pessoa("filho", [EU[0], 0.3, EU[2]], { rot: [PI / 2 - 0.1, 0, 0], expr: "tonta" })],
        <><Poof3D t={t} t0={TR1[1] - 0.05} pos={EU} />{[[-1.4, 1.6], [1.2, 1.8], [-0.6, 3.6], [1.6, 3.4], [2.6, 2.2]].map(([x, z], i) => <Pombo key={i} t={t} pos={[x, 0, z]} rotY={i} />)}
          <Milho pos={[EU[0], 0, EU[2] + 0.4]} /></>);
    }
    // ── 1999: A PRAÇA ──────────────────────────────────────────────────
    case 7: {
      if (t < w("em")) {
        const POMBO: V3 = [0.6, 0, EU[2] + 1.6];
        if (t < w("você", 1)) return praca(cam([POMBO[0], 0.9, POMBO[2] + 2.2], [POMBO[0], 0.5, POMBO[2]], 34), [pessoa("filho", [EU[0], 0.3, EU[2]], { rot: [PI / 2 - 0.1, 0, 0], expr: "tonta" })],
          <Pombo t={t} pos={POMBO} esc={1.6} rotY={-0.4} />);
        return praca(medio(EU, 6.5, 0.5, 2.6), [pessoa("filho", EU, { expr: "choque", rotY: 0.2 })], <><Milho pos={[EU[0], 0, EU[2] + 0.6]} /><Pombo t={t} pos={[0.6, 0, EU[2] + 1.6]} rotY={-PI / 2} esc={1.2} /></>);
      }
      if (t < w("um", 1)) return praca(empurra(LARGO_P, t, w("em"), w("um", 1), 0.15), [pessoa("filho", EU, { expr: "choque" }), ...passantes(t),
        pessoa("pai", [-3, 0, 1.4], { rotY: PI / 2, ...anda(t), calcaCor: "#2f6fe0", camisaCor: "#2f6fe0" }), pessoa("mae", [3.4, 0, 1.0], { rotY: -PI / 2, ...anda(t + 1), calcaCor: "#2f6fe0", camisaCor: "#2f6fe0" })]);
      if (t < w("e")) return praca(cam([ORELHAO[0] + 1.8, 2.8, ORELHAO[2] + 5.5], [ORELHAO[0], 2.0, ORELHAO[2]], 38), [pessoa("filho", [ORELHAO[0] + 1.6, 0, ORELHAO[2] + 1.2], { rotY: -0.8, expr: "choque" })],
        <Brilhos t={t} pos={[ORELHAO[0], 3.0, ORELHAO[2] + 0.4]} raio={0.7} n={8} cor="#ffd23f" />);
      return praca(LARGO_P, [pessoa("filho", EU, { expr: "estrabica" }), ...passantes(t)]);
    }
    case 8: {
      const FB: V3 = [BANCA[0] - 1.6, 0, BANCA[2] + 2.0];
      if (t < w("você")) return praca(empurra(cam([BANCA[0] - 0.8, 2.2, BANCA[2] + 4.4], [BANCA[0], 1.3, BANCA[2] + 0.8], 34), t, S[8], w("você"), 0.35), []);
      if (t < w("o")) return praca(close(FB, -0.4, 3.6), [pessoa("filho", FB, { rotY: -0.4, expr: "choque", suor: 1 })]);
      return praca(medio(FB, 7, -1.2), [pessoa("filho", FB, { rotY: -0.2, expr: t >= w("videogame") ? "chorando" : "desconfiada", lagrimas: t >= w("videogame") ? 0.6 : 0 }), ...passantes(t)]);
    }
    case 9: {
      if (t < w("e")) return praca(medio(EU, 7, 0, 3.0), [pessoa("filho", EU, { expr: "desconfiada", bracoD: [-2.9, 0.2] })]);
      if (t < w("se")) return praca(empurra(close(EU, 0, 4.6), t, w("e"), w("se"), 0.35), [pessoa("filho", EU, { expr: "choque", suor: 1 })]);
      return { local: "palco", cam: close(EU, Math.sin(t * 0.8) * 0.4, 4.0), atores: [pessoa("filho", EU, { expr: "tonta", rot: [0, 0, Math.sin(t * 3) * 0.08] })] };
    }
    // ── O PAI JOVEM ────────────────────────────────────────────────────
    case 10: {
      const toca = { segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 18) * 0.25, -0.3] as [number, number] };
      if (t < w("cabelão")) return praca(empurra(medio(PAI_B, 9, 1.5), t, S[10], w("cabelão"), 0.3), [paiJ(PAI_B, { rotY: 0.3, expr: t >= w("mal") ? "maniaca" : "orgulhosa", boca: falaBoca(t), ...toca })]);
      const ang = 0.6 - 1.2 * lin(t, w("cabelão"), fimCena(k));
      return praca(close(PAI_B, ang, t < w("bigode") ? 5 : 3.8), [paiJ(PAI_B, { rotY: ang, expr: "orgulhosa", ...toca })],
        <>{t >= w("cabelão") && t < w("cabelão") + 0.6 && <Brilhos t={t} pos={[PAI_B[0], 3.4, PAI_B[2]]} raio={0.9} n={8} />}
          {t >= w("camisa") && <Brilhos t={t} pos={[PAI_B[0], 1.6, PAI_B[2] + 0.4]} raio={0.6} n={6} cor="#ff8a3d" />}</>);
    }
    case 11: {
      const toca = { segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 18) * 0.25, -0.3] as [number, number], boca: falaBoca(t) };
      if (t < w("e")) return praca(largo(PAI_B[0] + 1, -1, 12, 4), [paiJ(PAI_B, { rotY: 0.2, expr: "maniaca", ...toca })], <Pombo t={t} pos={[PAI_B[0] + 2, 0, PAI_B[2] + 1]} rotY={-1.2} />);
      if (t < w("ele", 1)) return { local: "palco", cam: close(PAI_B, 0, 4.4), atores: [paiJ(PAI_B, { expr: "orgulhosa", ...toca, cabeca: [-0.15, 0] })] };
      if (t < w("e", 1)) return praca(close(PAI_B, 0.3, 3.8), [paiJ(PAI_B, { rotY: 0.3, expr: "maniaca", ...toca, rot: [0, 0, Math.sin(t * 12) * 0.03] })]);
      return praca(close(PAI_B, -0.2, 3.4), [paiJ(PAI_B, { rotY: -0.2, expr: "orgulhosa", ...toca })], <Brilhos t={t} pos={[PAI_B[0], 3.2, PAI_B[2]]} raio={0.8} n={6} />);
    }
    case 12: {
      const FP: V3 = [PAI_B[0] + 2.2, 0, PAI_B[2] + 0.6];
      if (t < w("ele")) { const p = prog(t, S[12], w("ele")); return praca(dois(PAI_B, FP, 8.5), [paiJ(PAI_B, { rotY: 0.6, segura: <Violao />, expr: "feliz" }), eu(t, mix([FP[0] + 3, 0, FP[2] + 1], FP, p), { rotY: -PI / 2 + 0.4, ...anda(t, 9 * (1 - p)) })]); }
      return praca(close(PAI_B, 0.6, 3.8), [paiJ(PAI_B, { rotY: 0.6, segura: <Violao />, expr: t < w("disse") ? "desconfiada" : "orgulhosa", boca: fala(t, w("um"), fimCena(k)) })],
        t >= w("piscou") && t < w("piscou") + 0.6 && <Brilhos t={t} pos={[PAI_B[0] + 0.3, 3.0, PAI_B[2] + 0.6]} raio={0.3} n={5} />);
    }
    case 13: {
      const FP: V3 = [PAI_B[0] + 2.2, 0, PAI_B[2] + 0.6];
      if (t < w("o")) return praca(close(FP, -0.5, 4.0), [eu(t, FP, { rotY: -0.5, expr: "desconfiada" })]);
      if (t < w("a")) return praca(close(PAI_B, 0.2, 2.8), [paiJ(PAI_B, { rotY: 0.2, expr: "feliz" })], <Brilhos t={t} pos={[PAI_B[0], 2.4, PAI_B[2] + 0.6]} raio={0.4} n={5} />);
      if (t < w("o", 1)) return praca(cam([PAI_B[0] + 0.5, 1.6, PAI_B[2] + 4], [PAI_B[0], 1.4, PAI_B[2]], 36), [paiJ(PAI_B, { rotY: 0.2, expr: "orgulhosa" })]);
      if (t < w("era")) return praca(close(PAI_B, 0, 3.4), [paiJ(PAI_B, { expr: "maniaca", rot: [0, 0, Math.sin(t * 14) * 0.05], boca: falaBoca(t) })]);
      if (t < w("você", 1)) return { local: "palco", cam: empurra(close(FP, 0, 4.4), t, w("era"), w("você", 1), 0.3), atores: [eu(t, FP, { expr: "choque", suor: 1 })] };
      return praca(close(PAI_B, -0.3, 4.0), [paiJ(PAI_B, { rotY: -0.3, expr: "maniaca", segura: <Violao />, boca: falaBoca(t), bracoE: [-1.2 + Math.sin(t * 18) * 0.25, -0.3] })]);
    }
    case 14: {
      if (t < w("pelo")) return praca(medio(PAI_B, 6.5, 1.2), [paiJ(PAI_B, { rotY: 0.4, expr: "maniaca", boca: falaBoca(t), bracoD: [-1.8, 0.5] }), eu(t, [PAI_B[0] + 2.2, 0, PAI_B[2] + 0.6], { rotY: -0.8, expr: "estrabica" })]);
      return praca(close([PAI_B[0] + 2.2, 0, PAI_B[2] + 0.6], -0.6, 3.6), [eu(t, [PAI_B[0] + 2.2, 0, PAI_B[2] + 0.6], { rotY: -0.6, expr: "orgulhosa" })]);
    }
    // ── A MÃE JOVEM ────────────────────────────────────────────────────
    case 15: {
      const p = prog(t, S[15], w("todas"));
      const M = mix([MAE_E[0] + 6, 0, MAE_E[2]], MAE_E, p);
      const andando = p < 0.98 ? anda(t, 9) : {};
      if (t < w("todas")) return praca(cam([M[0] - 3, 3.4, 10], [M[0] - 0.4, 1.8, 0], 40), [maeJ(t, M, { rotY: -PI / 2 + 0.6, expr: "orgulhosa", segura: <Prancheta />, ...andando }), ...amigas(t, M, { rotY: -PI / 2 + 0.6, ...andando })]);
      return praca(medio(MAE_E, 9, -0.8), [maeJ(t, MAE_E, { rotY: -0.3, expr: "orgulhosa", segura: <Prancheta /> }), ...amigas(t, MAE_E, { expr: "maniaca", bracoD: [-2.6, 0.6] })]);
    }
    case 16: {
      if (t < w("tinha")) return praca(close(MAE_E, -0.2, 3.4), [maeJ(t, MAE_E, { rotY: -0.2, expr: "maniaca" })], <Brilhos t={t} pos={[MAE_E[0], 2.3, MAE_E[2] + 0.6]} raio={0.4} n={6} cor="#ffffff" />);
      if (t < w("ela", 1)) return praca(medio(MAE_E, 6.5, -0.6, 3.0), [maeJ(t, MAE_E, { rotY: -0.2, expr: "orgulhosa", segura: <Prancheta />, bracoD: [-1.4, 0.2] })]);
      return praca(empurra(close(MAE_E, -0.4, 4.6), t, w("ela", 1), fimCena(k), 0.2), [maeJ(t, MAE_E, { rotY: -0.4, expr: "desconfiada", segura: <Prancheta />, bracoD: [-1.4, 0.2], boca: fala(t, w("quem"), fimCena(k)) })]);
    }
    case 17: {
      const R: V3 = [MAE_E[0] - 3.2, 0, MAE_E[2] + 0.2];
      if (t < w("e", 1)) return praca(dois(MAE_E, R, 9), [maeJ(t, MAE_E, { rotY: -PI / 2 + 0.5, expr: "furiosa", segura: <Prancheta />, bracoE: [-1.7, -0.1], boca: fala(t, w("você"), w("e", 1)) }),
        pessoa("filho", R, { rotY: PI / 2 - 0.5, camisaCor: "#5ad35a", boneCor: "#ff8a3d", expr: "choque", esc: 1.1 })]);
      if (t < w("ninguém")) {
        const x = R[0] - 6 * prog(t, w("e", 1), w("ninguém"));
        return praca(cam([x + 2, 3, 8], [x, 1.6, 0.6], 40), [pessoa("filho", [x, 0, R[2]], { rotY: -PI / 2, camisaCor: "#5ad35a", boneCor: "#ff8a3d", expr: "choque", ...corre(t), bracoD: [-1.4, 0.2], segura: <Cadeiras />, esc: 1.1 })]);
      }
      if (t < w("nem")) return praca(medio(MAE_E, 8.5, -1), [maeJ(t, MAE_E, { rotY: -0.4, expr: "orgulhosa", segura: <Prancheta /> }), ...amigas(t, MAE_E, { expr: "choque" })]);
      const PD: V3 = [MAE_E[0] - 2.6, 0, MAE_E[2] + 0.8];
      return praca(medio(PD, 6.5, 0.6), [pessoa("pai", PD, { rotY: 0.4, social: true, avental: true, oculos: true, expr: "chorando", suor: 1, ...anda(t, 10), bracoD: [-1.4, 0.2], segura: <Cadeiras /> })]);
    }
    case 18: {
      if (t < w("com")) return { local: "palco", cam: empurra(close(MAE_E, -0.2, 4.6), t, S[18], w("com"), 0.3), atores: [maeJ(t, MAE_E, { rotY: -0.2, expr: "orgulhosa", segura: <Prancheta /> })] };
      if (t < w("algumas")) return praca(LARGO_P, [maeJ(t, MAE_E, { rotY: -0.3, expr: "orgulhosa", segura: <Prancheta />, bracoE: [-1.7, -0.1] }), ...amigas(t, MAE_E, { expr: "orgulhosa", bracoD: [-2.6, 0.6] }),
        pessoa("filho", [MAE_E[0] - 3.2, 0, MAE_E[2] + 0.4], { camisaCor: "#5ad35a", boneCor: "#ff8a3d", segura: <Cadeiras />, bracoD: [-1.4, 0.2] }), pessoa("pai", [MAE_E[0] - 5, 0, MAE_E[2]], { social: true, avental: true, oculos: true, segura: <Cadeiras />, bracoD: [-1.4, 0.2], expr: "tonta" }),
        eu(t, EU, { expr: "choque" })]);
      return praca(close(EU, 0, 3.8), [eu(t, EU, { expr: "estrabica" })]);
    }
    // ── A HISTÓRIA DO SORVETE ──────────────────────────────────────────
    case 19: {
      const PAI_S: V3 = [-1.6, 0, -0.8], MAE_S: V3 = [1.0, 0, -0.8], FS: V3 = [3.6, 0, 0.6];
      const rindo = { expr: "maniaca" as Expr, boca: falaBoca(t), rot: [0, 0, Math.sin(t * 14) * 0.04] as V3 };
      const sala = (c: Plano): Estado => ({ local: "sala", cam: c, atores: [pessoa("pai", PAI_S, { rotY: 0.3, ...rindo }), pessoa("mae", MAE_S, { coroa: true, rotY: -0.2, ...rindo }),
        pessoa("filho", FS, { rotY: -0.6, expr: t >= w("toda") ? "sono" : "feliz", boca: fala(t, w("você", 1), fimCena(k)) })], objs: <ArvoreNatal3D t={t} pos={[-5, 0, -2.8]} esc={1.1} /> });
      if (t < w("eles", 1)) return sala(empurra(largo(0, -0.6, 12, 4.2), t, S[19], w("eles", 1), 0.2));
      if (t < w("você", 1)) return sala(dois(PAI_S, MAE_S, 7.5));
      return sala(close(FS, -0.6, 4.0));
    }
    case 20: {
      // memória (sépia): o tropeço original
      const p = lin(t, S[20], w("derrubou"));
      const PP: V3 = [-1.2 + p * 0.6, 0, 0.6], MM: V3 = [1.6, 0, 0.6];
      const caiu = t >= w("mãe");
      const sv = lin(t, w("derrubou"), w("mãe"));
      if (t < w("foi")) return praca(dois(PP, MM, 8), [paiJ(PP, { rotY: PI / 2 - 0.6, rot: [0, 0, -Math.min(1, p * 1.5) * 0.4], expr: t >= w("tropeçou") ? "choque" : "apaixonada", ...(caiu ? {} : { segura: sv > 0 ? undefined : <Sorvete esc={1.2} />, bracoD: [-1.4, 0.1] as [number, number] }) }),
        maeJ(t, MM, { coroa: false, rotY: -PI / 2 + 0.6, expr: t >= w("riu") ? "maniaca" : caiu ? "choque" : "feliz", caraSorvete: caiu, boca: t >= w("riu") ? falaBoca(t) : 0 })],
        sv > 0 && !caiu && <group position={mix([PP[0] + 0.8, 2.4, 0.6], [MM[0], 2.6, 0.9], sv)}><Sorvete esc={1.2} rot={[sv * 6, 0, sv * 3]} /></group>);
      if (t < w("e", 1)) return { local: "palco", cam: close(MM, -0.2, 4.2), atores: [maeJ(t, MM, { coroa: false, rotY: -0.2, expr: "apaixonada", caraSorvete: true, bochecha: 1 })],
        objs: [0, 1, 2].map((i) => <Coracao3D key={i} pos={[MM[0] - 1 + i, 3.4 + ((t * 0.8 + i * 0.3) % 1) * 1.5, MM[2] + 0.5]} esc={0.35} />) };
      return praca(LARGO_P, [paiJ(PP, { rotY: PI / 2 - 0.6, expr: "apaixonada" }), maeJ(t, MM, { coroa: false, rotY: -PI / 2 + 0.6, expr: "apaixonada", caraSorvete: true })],
        [0, 1, 2, 3].map((i) => <Coracao3D key={i} pos={[-1 + i * 0.9, 3.2 + ((t * 0.7 + i * 0.25) % 1) * 2, 0.6]} esc={0.35} />));
    }
    case 21: {
      const ARV: V3 = [-6.5, 0, -4];
      const ESC: V3 = [ARV[0] + 0.4, 0, ARV[2] + 1.6];
      if (t < w("olhar")) return praca(close(ESC, 0.4, 3.8), [eu(t, ESC, { rotY: 0.4, expr: t >= w("ficar") ? "desconfiada" : "furiosa", bracoD: t >= w("ficar") ? [-2.6, 0.7] : [0, 0.12] })]);
      return praca(cam([ARV[0] + 6, 4.6, ARV[2] + 13], [ARV[0] + 4, 1.8, ARV[2] + 2], 40), [eu(t, ESC, { rotY: 0.9, expr: "desconfiada" }), paiJ([CARRINHO[0] - 1.6, 0, CARRINHO[2] + 1.6], { rotY: 0.3 })]);
    }
    case 22: {
      // câmera lenta: os dois vindo um na direção do outro, contagem de passos
      const p = lin(t, w("começou"), fimCena(k)) * 0.85;
      const px = -2.6 + (ENC - 0.8 + 2.6) * p, mx = 3.2 + (ENC + 0.8 - 3.2) * p;
      if (t < w("começou")) return praca(medio([CARRINHO[0], 0, CARRINHO[2] + 1.4], 6.5, -0.6), [paiJ([CARRINHO[0] - 0.6, 0, CARRINHO[2] + 1.4], { rotY: 0.2, segura: <Sorvete esc={1.2} />, bracoD: [-1.4, 0.1], expr: "orgulhosa" })]);
      const bate = t >= w("coração") ? Math.max(0, Math.sin((t - w("coração")) * 9)) * 0.35 : 0;
      const plano = t < w("você") ? cam([ENC, 3.4, 11 - p * 2], [ENC, 1.8, 0.4], 40) : t < w("o", 2) ? close([-1.6, 0, 2.6], 0.5, 4.2 - p) : cam([ENC, 3.0, 8 - bate * 3], [ENC, 1.8, 0.4], 38);
      return praca(plano, [
        paiJ([px, 0, 0.4], { rotY: PI / 2 - 0.75, ...anda(t, 4, 0.4), segura: <Sorvete esc={1.2} />, bracoD: [-1.4, 0.1], expr: "apaixonada" }),
        maeJ(t, [mx, 0, 0.4], { rotY: -PI / 2 + 0.75, ...anda(t, 4, 0.4), expr: "feliz", segura: <Prancheta /> }),
        eu(t, [-1.6, 0, 2.6], { rotY: 0.5, expr: t >= w("você") ? "choque" : "desconfiada", suor: t >= w("você") ? 1 : 0 }),
      ]);
    }
    case 23: {
      const PX: V3 = [ENC - 1.2, 0, 0.4], MX: V3 = [ENC + 1.2, 0, 0.4];
      const voo = lin(t, w("o"), w("ar"));
      const SV: V3 = [ENC - 0.2 - voo * 1.0, 2.4 + Math.sin(voo * PI) * 1.8, 0.4 + voo * 1.4];
      const pulo = t >= w("pulou") - 0.3 && t < w("ar") + 0.45 ? Math.sin(lin(t, w("pulou") - 0.3, w("ar") + 0.45) * PI) * 1.5 : 0;
      const pego = t >= w("ar") - 0.05;
      const FX: V3 = [mix([-1.6, 0, 2.6], [ENC - 0.8, 0, 1.8], prog(t, w("sem"), w("pulou")))[0], pulo, 1.8];
      if (t < w("e")) return praca(dois(PX, MX, 8), [paiJ(PX, { rotY: PI / 2 - 0.75, rot: [0, 0, -prog(t, S[23], w("o")) * 0.45], expr: "choque", ...(voo > 0 ? {} : { segura: <Sorvete esc={1.2} />, bracoD: [-1.4, 0.1] as [number, number] }) }),
        maeJ(t, MX, { rotY: -PI / 2 + 0.75, expr: "feliz", segura: <Prancheta /> })], voo > 0 && <group position={SV}><Sorvete esc={1.2} rot={[voo * 6, 0, voo * 3]} /></group>);
      if (t < w("foi")) return praca(cam([FX[0] + 0.4, 2.8 + pulo * 0.5, 7.4], [FX[0], 2.0 + pulo * 0.6, 1.2], 40), [eu(t, [FX[0], pulo, FX[2]], { rotY: 0.2, expr: pego ? "choque" : "furiosa", bracoD: [-2.9, 0.3], segura: pego ? <Sorvete esc={1.2} /> : undefined }),
        paiJ(PX, { rotY: PI / 2 - 0.75, expr: "choque" }), maeJ(t, MX, { rotY: -PI / 2 + 0.75, expr: "feliz", segura: <Prancheta /> })], !pego && <group position={SV}><Sorvete esc={1.2} rot={[voo * 6, 0, voo * 3]} /></group>);
      return praca(close([FX[0], 0, FX[2]], 0.2, t < w("desta") ? 4.2 : 3.4), [eu(t, [FX[0], 0, FX[2]], { rotY: 0.2, expr: t >= w("desta") ? "estrabica" : "orgulhosa", segura: <Sorvete esc={1.2} />, bracoD: [-2.6, 0.3], suor: t >= w("desta") ? 1 : 0 })]);
    }
    case 24: {
      const p = lin(t, w("a"), fimCena(k));
      const F2: V3 = [ENC - 0.8, 0, 1.8];
      if (t < w("a")) return praca(LARGO_P, [eu(t, F2, { expr: "choque", segura: <Sorvete esc={1.2} />, bracoD: [-2.6, 0.3] }), paiJ([ENC - 1.2, 0, 0.4], { rotY: PI / 2 - 0.75, expr: "tonta" }), maeJ(t, [ENC + 1.2, 0, 0.4], { rotY: -PI / 2 + 0.75, expr: "feliz", segura: <Prancheta /> })]);
      return praca(cam([ENC, 3.6, 12], [ENC, 1.8, 0.2], 40), [eu(t, F2, { expr: "choque", segura: <Sorvete esc={1.2} />, bracoD: [-2.6, 0.3] }),
        paiJ([ENC - 1.2 - p * 3, 0, -0.6], { rotY: -PI / 2 + 0.75, ...anda(t), expr: "feliz", segura: t >= w("violão") ? <Violao /> : undefined }),
        maeJ(t, [ENC + 1.2 + p * 3.4, 0, 0.6], { rotY: PI / 2 - 0.75, ...anda(t), expr: "orgulhosa", segura: <Prancheta /> })]);
    }
    case 25: {
      // POV das mãos (camada 2D) sobre a praça vista de cima do banco
      return praca(cam([-4.2, 2.2, 2.4], [-4.2, 0.8, -1.6], 40), []);
    }
    case 26: {
      if (t < w("se")) return praca(empurra(close(EU, 0, 4.4), t, S[26], w("se"), 0.25), [eu(t, EU, { expr: "chorando", lagrimas: 1 })]);
      return { local: "palco", cam: close(EU, 0, 4.0), atores: [eu(t, EU, { expr: "choque", suor: 1 })], objs: <Relogio3D pos={[EU[0] + 2.6, 2.6, EU[2] - 1.5]} esc={0.6} h={11.95} /> };
    }
    // ── TENTATIVAS ─────────────────────────────────────────────────────
    case 27: {
      const FB: V3 = [-0.4, 0, 1.6];
      if (t < w("você")) return praca(largo(0, 0, 13), [eu(t, FB, { expr: "furiosa", segura: <Caderno3D esc={0.5} escrita={0} />, bracoD: [-1.4, 0.2] })]);
      if (t < w("escreveu", 1)) return praca(close(FB, 0.3, 3.8), [eu(t, FB, { rotY: 0.3, expr: "maniaca", bracoD: [-1.4 + Math.sin(t * 20) * 0.1, 0.2], segura: <Caderno3D esc={0.5} escrita={lin(t, w("escreveu"), w("deixou"))} /> })]);
      return praca(close(FB, 0.3, 3.8), [eu(t, FB, { rotY: 0.3, expr: "apaixonada", bracoD: [-1.4 + Math.sin(t * 20) * 0.1, 0.2], segura: <Caderno3D esc={0.5} escrita={1} /> })]);
    }
    case 28: {
      if (t < w("embaixo")) return praca(close(MAE_E, -0.3, 4.0), [maeJ(t, MAE_E, { rotY: -0.3, expr: t >= w("corrigiu") ? "desconfiada" : "feliz", segura: <Prancheta />, bracoD: [-1.4, 0.2] })]);
      return praca(close(MAE_E, -0.3, 3.4), [maeJ(t, MAE_E, { rotY: -0.3, expr: "orgulhosa", segura: <Prancheta />, bracoD: [-1.4, 0.2] })]);
    }
    case 29: {
      if (t < w("você")) return praca(largo(-1, 0, 13), [eu(t, [CAIXOTE[0], 0, CAIXOTE[2] + 1.2], { expr: "furiosa" }), paiJ(PAI_B, { rotY: 0.4, segura: <Violao /> }), maeJ(t, MAE_E, { rotY: -0.4, segura: <Prancheta /> })]);
      const sobe = prog(t, w("subiu"), w("subiu") + 0.4);
      const acena = { bracoE: [-2.8 + Math.sin(t * 10) * 0.3, -0.4] as [number, number], bracoD: [-2.8 - Math.sin(t * 10) * 0.3, 0.4] as [number, number] };
      return { local: "praca", cam: t < w("e") ? medio(CAIXOTE, 7, 0.5, 3.2) : largo(-0.5, 0, 14.5, 5), objs: <Caixa p={[CAIXOTE[0], 0.35, CAIXOTE[2]]} s={[1.3, 0.7, 1.0]} cor="#c8742c" contorno={0.04} />,
        atores: [eu(t, [CAIXOTE[0], 0.7 * sobe, CAIXOTE[2]], { expr: "maniaca", boca: falaBoca(t), ...acena }), ...(t >= w("e") ? [...passantes(t), paiJ(PAI_B, { rotY: 0.4, segura: <Violao /> }), maeJ(t, MAE_E, { rotY: -0.4, segura: <Prancheta /> }),
          ...amigas(t, [MAE_E[0] - 1.5, 0, MAE_E[2] + 3], { rotY: -0.8 })] : [])] };
    }
    case 30: {
      const toca = { segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 22) * 0.3, -0.3] as [number, number], boca: falaBoca(t) };
      const PC: V3 = [CAIXOTE[0] - 0.4, 0, CAIXOTE[2] - 1.4];
      if (t < w("as")) return praca(close(PC, 0, 3.8), [paiJ(PC, { expr: "maniaca", ...toca, cabeca: [-0.2, 0] })]);
      if (t < w("um")) return praca(cam([0, 2.8, 9], [0, 2.8, 0], 42), [paiJ(PC, { expr: "maniaca", ...toca })],
        [[-2, 0.8], [1.4, 1.2], [2.6, -0.4], [-3, -0.6], [0.6, 2.4]].map(([x, z], i) => <Pombo key={i} t={t} pos={[x, 0, z]} voa={prog(t, w("pombas") + i * 0.08, w("pombas") + 1.6)} rotY={PI / 2} />));
      if (t < w("a")) return praca(cam([2.4, 1.6, 4.6], [2.4, 0.9, 1.4], 36), [], <Cachorro3D t={t} pos={[2.4, 0, 1.4]} rotY={-0.3} boca={t >= w("uivou") ? 0.7 + Math.sin(t * 8) * 0.3 : 0} />);
      if (t < w("um", 1)) return praca(close(MAE_E, -0.3, 3.8), [maeJ(t, MAE_E, { rotY: -0.3, expr: "furiosa", bracoE: [-2.6, -1.1], bracoD: [-2.6, 1.1] })]);
      const SR: V3 = [PC[0] + 3.4, 0, PC[2] + 1.6];
      const m = lin(t, w("jogou"), w("moeda") + 0.4);
      return praca(dois(PC, SR, 8), [paiJ(PC, { rotY: 0.5, expr: t >= w("pra") ? "tonta" : "maniaca", ...toca }), pessoa("pai", SR, { rotY: -PI / 2 + 0.5, social: true, oculos: true, expr: "furiosa", bracoD: t >= w("jogou") ? [-2.2, 0.3] : [0, 0.12] })],
        m > 0 && m < 1 && <Moeda3D pos={mix([SR[0] - 0.4, 2.6, SR[2]], [PC[0] + 0.3, 2.7, PC[2]], m)} esc={0.3} rot={[t * 8, 0, 0]} />);
    }
    case 31: {
      const ate = t >= w("e", 1);
      return praca(empurra(close(EU, 0, 4.2), t, S[31], fimCena(k), 0.25), [eu(t, EU, { expr: ate ? "furiosa" : "chorando", lagrimas: ate ? 0 : 0.8, bracoD: ate ? [-2.6 + Math.sin(t * 14) * 0.2, 0.7] : [-1.2, 0.2] })]);
    }
    case 32: {
      const MB: V3 = [ENC + 1.6, 0, 0.4], PB: V3 = [ENC - 1.0, 0, 0.0];
      const b = lin(t, w("jogou"), w("tropeçar"));
      if (t < w("você")) return praca(largo(0, 0, 13.5), [eu(t, [-3.4, 0, 2.6], { rotY: 0.5, expr: "maniaca" }), paiJ(PB, { rotY: 0.2, segura: <Violao /> }), maeJ(t, [MB[0] + 2, 0, MB[2]], { rotY: -PI / 2, ...anda(t), segura: <Prancheta /> })]);
      return praca(cam([0, 3.0, 9.5], [0, 1.4, 0.8], 40), [eu(t, [-3.4, 0, 2.6], { rotY: 0.6, expr: "maniaca", bracoD: t >= w("jogou") ? [-1.8, 0.2] : [0, 0.12] }), paiJ(PB, { rotY: 0.2, segura: <Violao /> }),
        maeJ(t, mix([MB[0] + 2, 0, MB[2]], MB, lin(t, w("você"), fimCena(k))), { rotY: -PI / 2, ...anda(t), segura: <Prancheta /> })],
        b > 0 && <Bola3D pos={mix([-3, 0.3, 2.4], [MB[0] - 0.2, 0.3, MB[2] + 0.3], b)} rot={[0, 0, -t * 8]} esc={0.5} />);
    }
    case 33: {
      const MB: V3 = [ENC + 1.6, 0, 0.4], NB: V3 = [ENC + 3.0, 0, 0.6];
      const cai = prog(t, S[33], w("colo"));
      if (t < w("de")) return praca(dois(MB, NB, 8), [maeJ(t, [MB[0] + cai * 1.0, 1.0 * cai, MB[2]], { rot: [0, 0, -cai * 1.2], expr: "choque", segura: <Prancheta /> }),
        nando(NB, { rotY: -0.5, expr: "orgulhosa", bracoE: [-1.6, -0.3], bracoD: [-1.6, 0.3] })]);
      if (t < w("ele")) return praca(empurra(close(NB, -0.3, 4.4), t, w("de"), w("ele"), 0.25), [nando(NB, { rotY: -0.3, expr: "orgulhosa" })],
        t >= w("topete") && <Brilhos t={t} pos={[NB[0], 3.5, NB[2] + 0.5]} raio={0.6} n={8} cor="#ffffff" />);
      return praca(close(NB, -0.3, 3.6), [nando(NB, { rotY: -0.3, expr: t >= w("oi") ? "apaixonada" : "orgulhosa", cabeca: t >= w("jogou") && t < w("e", 1) ? [-0.3, 0] : [0, 0], bracoD: t >= w("jogou") && t < w("e", 1) ? [-2.9, 0.5] : [0, 0.12], boca: fala(t, w("oi"), fimCena(k)) })],
        t >= w("jogou") && <Brilhos t={t} pos={[NB[0], 3.5, NB[2] + 0.5]} raio={0.6} n={6} cor="#ffffff" />);
    }
    case 34: {
      const NB: V3 = [ENC + 3.0, 0, 0.6];
      if (t < w("era")) return praca(close(EU, 0.2, 4.0), [eu(t, EU, { rotY: 0.2, expr: "desconfiada" })]);
      if (t < w("e")) return { local: "palco", cam: empurra(close(EU, 0, 4.6), t, w("era"), w("e"), 0.3), atores: [eu(t, EU, { expr: "choque", suor: 1 })] };
      return praca(close(NB, -0.3, 3.6), [nando(NB, { rotY: -0.3, expr: "apaixonada", bochecha: 1 })], [0, 1].map((i) => <Coracao3D key={i} pos={[NB[0] - 0.6 + i * 1.2, 3.6 + ((t * 0.8 + i * 0.5) % 1), NB[2]]} esc={0.3} />));
    }
    case 35: {
      if (t < w("e")) return { local: "palco", cam: close(EU, 0, 4.0), atores: [eu(t, EU, { expr: t >= w("nariz") ? "choque" : "desconfiada", nariz: t >= w("nariz"), suor: 1 })] };
      if (t < w("e", 1)) return { local: "palco", cam: close(EU, 0.2, 4.0), atores: [eu(t, EU, { expr: "maniaca", nariz: true, topete: true, boca: falaBoca(t) })] };
      return praca(largo(0, -1, 11), [eu(t, EU, { expr: "chorando", lagrimas: 1, nariz: true, topete: true }), pessoa("pai", [-2.2, 0, 1.4], { expr: "tonta", rotY: 0.4 }), pessoa("mae", [2.2, 0, 1.4], { expr: "tonta", rotY: -0.4, coroa: true }), pessoa("avo", [3.8, 0, 0.6], { expr: "sono", rotY: -0.5 })]);
    }
    case 36: {
      const NB: V3 = [ENC + 2.4, 0, 1.2];
      if (t < w("você")) return praca(dois(EU, NB, 7.5), [eu(t, EU, { rotY: 0.8, expr: "desconfiada" }), nando(NB, { rotY: -0.8, expr: "orgulhosa" })]);
      return praca(close(NB, -0.5, 4.2), [nando(NB, { rotY: -0.5, expr: t >= w("pizza") ? "apaixonada" : "desconfiada" }), eu(t, [NB[0] - 1.2, 0, NB[2] + 0.6], { rotY: 1.0, expr: "maniaca", boca: falaBoca(t) })],
        t >= w("pizza") && <><Pizza3D pos={[NB[0] + 1.4, 3.2 + Math.sin(t * 3) * 0.1, NB[2]]} esc={0.6} rot={[0.5, t, 0]} /><Brilhos t={t} pos={[NB[0] + 1.4, 3.2, NB[2]]} raio={0.6} n={6} cor="#ffd23f" /></>);
    }
    case 37: {
      if (t < w("funcionou")) { const x = ENC + 2.4 + 12 * prog(t, S[37], w("funcionou") + 0.3); return praca(cam([ENC + 1, 3.0, 9], [ENC + 3, 1.6, 0.6], 40), [nando([x, 0, 1.2], { rotY: PI / 2, expr: "maniaca", ...corre(t) }), eu(t, EU, { expr: "orgulhosa" })]); }
      if (t < w("você")) return { local: "palco", cam: close([0, 0, 0], 0.3, 3.8), atores: [nando([0, 0, 0], { rotY: 0.3, expr: "apaixonada", bracoD: [-1.4, 0.2], segura: <Pizza3D esc={0.4} rot={[1.2, 0, 0]} /> })] };
      return praca(close(EU, -0.3, 3.8), [eu(t, EU, { rotY: -0.3, expr: t >= w("até") ? "desconfiada" : "orgulhosa" })]);
    }
    // ── A VÓ DE 1999 ───────────────────────────────────────────────────
    case 38: {
      const p = prog(t, S[38], w("uma"));
      const V: V3 = mix([-10, 0, 0.6], [-3.4, 0, 0.6], p);
      if (t < w("uma")) return praca(cam([V[0] + 4, 3.2, 9.5], [V[0] + 1.5, 1.6, 0.6], 40), [voJ(V, { rotY: PI / 2, ...anda(t, 8 * (1 - p) + 1), segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2], expr: "desconfiada" })]);
      if (t < w("chinelo")) return praca(close(V, 0.3, 3.6), [voJ(V, { rotY: 0.3, expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] })]);
      if (t < w("desconfiada")) return praca(cam([V[0] + 1.6, 2.0, V[2] + 2.6], [V[0] + 0.5, 1.6, V[2] + 0.4], 36), [voJ(V, { rotY: 0.3, expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} brilho={1} />, bracoD: [-1.8, 0.4] })],
        <Brilhos t={t} pos={[V[0] + 0.7, 2.2, V[2] + 0.6]} raio={0.4} n={6} cor="#ffd23f" />);
      return praca(close(V, 0, 3.0), [voJ(V, { expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] })]);
    }
    case 39: {
      const V: V3 = [-3.4, 0, 0.6];
      if (t < w("mais")) return { local: "palco", cam: empurra(close(V, 0, 4.6), t, S[39], w("mais"), 0.3), atores: [voJ(V, { expr: "orgulhosa", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-2.6, 0.4] })] };
      if (t < w("e")) { const x = V[0] + 4 * prog(t, w("mais", 1), w("e")); return praca(cam([x, 2.6, 8], [x, 1.6, 0.6], 38), [voJ([x, 0, V[2]], { rotY: PI / 2, ...corre(t), expr: "furiosa" })]); }
      if (t < w("ela")) return praca(cam([V[0] + 5.4, 2.6, V[2] + 4.2], [V[0] + 4.2, 2.0, V[2]], 34), [voJ([V[0] + 4, 0, V[2]], { rotY: 0, expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} brilho={1} />, bracoD: [-2.9, 0.1] })]);
      const x = V[0] + 4 + Math.sin((t - w("ela")) * 1.6) * 2.4;
      return praca(largo(x * 0.5, 0, 11), [voJ([x, 0, V[2]], { rotY: Math.cos((t - w("ela")) * 1.6) > 0 ? PI / 2 : -PI / 2, ...anda(t, 9), expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] }), ...passantes(t)]);
    }
    case 40: {
      const V: V3 = [-1.2, 0, 1.4], E2: V3 = [1.0, 0, 1.8];
      if (t < w("menino")) return praca(dois(V, E2, 7.5), [voJ(V, { rotY: PI / 2 - 0.5, expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] }), eu(t, E2, { rotY: -PI / 2 + 0.5, expr: "choque" })]);
      return praca(empurra(close(V, 0.5, 4.0), t, w("menino"), fimCena(k), 0.3), [voJ(V, { rotY: 0.5, expr: "desconfiada", boca: falaBoca(t), segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] })]);
    }
    case 41: {
      const V: V3 = [-1.2, 0, 1.4], E2: V3 = [1.0, 0, 1.8];
      if (t < w("e")) return praca(close(E2, -0.5, 3.8), [eu(t, E2, { rotY: -0.5, expr: t >= w("eu") ? "maniaca" : "choque", suor: 1, boca: fala(t, w("eu"), w("e")) })]);
      return praca(empurra(close(V, 0.5, 4.2), t, w("e"), fimCena(k), 0.4), [voJ(V, { rotY: 0.5, expr: "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] })]);
    }
    case 42: {
      const V: V3 = [-1.2, 0, 1.4];
      const cruza = { bracoE: [-1.5, 0.9] as [number, number], bracoD: [-1.5, -0.9] as [number, number] };
      if (t < w("ela")) return { local: t < w("ninguém") ? "praca" : "palco", cam: close(V, 0.2, t < w("ninguém") ? 4.2 : 3.6), atores: [voJ(V, { rotY: 0.2, expr: "orgulhosa", ...cruza })] };
      return praca(medio(PAI_B, 7, 1), [paiJ(PAI_B, { rotY: 0.6, expr: "choque", suor: 1, segura: <Violao /> })]);
    }
    case 43: {
      const V: V3 = [-1.2, 0, 1.4], E2: V3 = [1.0, 0, 1.8];
      return praca(t < w("você") ? largo(0, 0, 12) : dois(V, E2, 6.5), [voJ(V, { rotY: PI / 2 - 0.5, expr: t >= w("casar") ? "choque" : "desconfiada", segura: <Chinelo3D esc={0.8} rot={[0, 0, PI / 2]} />, bracoD: [-1.2, 0.2] }),
        eu(t, E2, { rotY: -PI / 2 + 0.5, expr: "maniaca", boca: fala(t, w("você"), fimCena(k)), bracoD: t >= w("rapaz") ? [-1.6, -0.6] : [0, 0.12] })]);
    }
    case 44: {
      const V: V3 = [-1.2, 0, 1.4];
      const ARV: V3 = [-6.5, 0, -4];
      if (t < w("e")) return praca(cam([ARV[0] + 2.6, 2.8, ARV[2] + 6.5], [ARV[0] + 0.6, 2.0, ARV[2] + 1.4], 38), [paiJ([ARV[0] + 0.8, 0, ARV[2] + 1.6], { rotY: PI - 0.4, expr: "apaixonada", segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 18) * 0.25, -0.3] })]);
      if (t < w("você")) return praca(close(V, 0.2, t < w("levantou") ? 4.2 : 3.4), [voJ(V, { rotY: 0.2, expr: "furiosa", boca: fala(t, w("só"), w("e", 1)), segura: <Chinelo3D esc={0.9} rot={[0, 0, PI / 2]} brilho={t >= w("levantou") ? 1 : 0} />,
        bracoD: t >= w("levantou") ? [-2.9, 0.2] : [-1.2, 0.2] })]);
      const x = -8 + 16 * lin(t, w("você"), fimCena(k));
      return praca(cam([x - 1, 3.0, 9], [x, 1.6, 0.6], 40), [eu(t, [x + 2, 0, 0.6], { rotY: PI / 2, expr: "choque", ...corre(t) }), voJ([x - 0.8, 0, 0.6], { rotY: PI / 2, expr: "furiosa", ...corre(t), bracoD: [-2.9, 0.2], segura: <Chinelo3D esc={0.9} rot={[0, 0, PI / 2]} /> })]);
    }
    case 45:
      return { local: "palco", cam: close(EU, Math.sin(t * 0.9) * 0.3, 4.6), atores: [eu(t, EU, { expr: t >= w("o") ? "estrabica" : "tonta", rot: [0, 0, 0.1] })], objs: <Poof3D t={t} t0={w("bombeiros")} pos={[EU[0], 1, EU[2]]} /> };
    // ── 11 DA NOITE ────────────────────────────────────────────────────
    case 46: {
      if (t < w("você")) return { ...praca(cam([0, 3.4, 9], [0, 3.0, -1], 40), [], <Relogio3D pos={[0, 3.2, -1.4]} esc={0.9} h={23 + prog(t, S[46], w("você")) * 0.02} />) };
      return praca(empurra(close(EU, 0, 4.6), t, w("você"), fimCena(k), 0.2), [eu(t, EU, { expr: "chorando", lagrimas: 1 })]);
    }
    case 47:
      return praca(t < w("os") ? close(EU, 0.3, 4.0) : close(EU, -0.3, 3.4), [eu(t, EU, { rotY: t < w("os") ? 0.3 : -0.3, expr: t >= w("você", 2) ? "tonta" : "choque", suor: 1 })]);
    // ── O BAILE ────────────────────────────────────────────────────────
    case 48: {
      const baile = (c: Plano, at: P[] = [], o?: React.ReactNode): Estado => ({ local: "baile", cam: c, atores: at, objs: o });
      const gente = dancantes(t);
      if (t < w("tinha")) return baile(empurra(largo(0, -1, 14, 5), t, S[48], w("tinha"), 0.15), [...gente, maeJ(t, [1.4, 0, -1.2], { expr: "orgulhosa", segura: <Prancheta /> })]);
      if (t < w("e")) return baile(cam([-6.4, 2.6, 2.4], [-6.4, 1.2, -1.4], 36), [], <Brilhos t={t} pos={[-6.4, 1.6, -1.4]} raio={0.8} n={8} cor="#ffd23f" />);
      return baile(cam([5.2, 2.0, 2.6], [5.2, 2.2, -3.8], 40), [pessoa("filho", [4.0, 0, -1.6], { rotY: 0.4, expr: "choque", esc: 0.95 })]);
    }
    case 49: {
      if (t < w("ninguém")) {
        const p = prog(t, S[49], w("entrou") + 0.6);
        return { local: "baile", cam: cam([0, 3.0, 11], [0, 1.6, 2.4], 40), atores: [...dancantes(t), eu(t, [-0.6, 0, 6.2 - p * 3], { expr: "furiosa", bracoE: [-1.6, 0], bracoD: [-1.6, 0] }),
          paiJ([-0.6, 0, 5 - p * 4], { rot: [t >= w("entrou") ? -0.35 : 0, 0, 0], rotY: PI, expr: "choque", segura: <Violao /> })] };
      }
      return { local: "baile", cam: medio([2.4, 0, -1.6], 7, 0.5), atores: [maeJ(t, [2.0, 0, -0.6], { rotY: 0.5, expr: "furiosa", segura: <Prancheta />, bracoE: [-1.7, -0.1], boca: falaBoca(t) }),
        pessoa("filho", [3.0, 0, -2.4], { boneCor: "#26262e", camisaCor: "#ffffff", expr: "choque", bracoE: [-1.2, 0], bracoD: [-1.2, 0] })] };
    }
    case 50: {
      const luz = t < LUZ_OFF;
      if (luz) return { local: "baile", cam: largo(0, -1, 13, 5), atores: dancantes(t) };
      if (t < w("gritaria")) return { local: "baile", escuro: true, cam: empurra(largo(0, -1, 13, 5), t, LUZ_OFF, w("gritaria"), 0.2), atores: dancantes(t, true) };
      if (t < w("e", 1)) return { local: "baile", escuro: true, cam: cam([Math.sin(t * 5) * 0.5, 3.0, 8], [0, 1.6, 0], 42, Math.sin(t * 7) * 0.05), atores: dancantes(t, true) };
      return { local: "baile", escuro: true, cam: cam([-6.4, 2.6, 2.6], [-6.4, 0.8, -1.4], 36), atores: [], objs: <Respingo3D t={t} t0={w("ponche") + 0.4} pos={[-5.8, 0.5, -1.0]} cor="#ff4d5e" /> };
    }
    case 51:
      return { local: "baile", escuro: true, lanterna: undefined, cam: empurra(close(MAE_B, 0, 4.4), t, S[51], fimCena(k), 0.3), atores: [maeJ(t, MAE_B, { expr: t >= w("era") ? "chorando" : "choque", lagrimas: t >= w("era") ? 1 : 0, segura: <Prancheta /> })] };
    case 52: {
      const PC: V3 = t < w("subiu") ? [-1.6, 0, 1.0] : mix([-1.6, 0, 1.0], PALCO_B, prog(t, w("subiu"), w("palco")));
      const toca = t >= w("e") ? { segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 18) * 0.3, -0.3] as [number, number], boca: falaBoca(t) } : { segura: <Lanterna />, bracoD: [-1.6, 0.2] as [number, number] };
      const lan: V3 = [PC[0], PC[1] + 5, PC[2] + 1.5];
      if (t < w("a", 1)) return { local: "baile", escuro: true, lanterna: lan, cam: t < w("subiu") ? close(PC, 0, 4.2) : medio(PALCO_B, 8, 0, 3.6), atores: [paiJ(PC, { expr: t >= w("ainda") ? "maniaca" : "orgulhosa", ...toca })] };
      return { local: "baile", escuro: true, lanterna: [lan[0] + Math.sin(t * 25) * 0.3, lan[1], lan[2]], cam: close(PALCO_B, 0, t < w("mas") ? 4.0 : 3.4), atores: [paiJ(PALCO_B, { expr: t >= w("mas") ? "furiosa" : "choque", suor: 1, ...toca })] };
    }
    case 53: {
      const lan: V3 = [PALCO_B[0], 5.7, PALCO_B[2] + 1.5];
      const toca = { segura: <Violao />, bracoE: [-1.2 + Math.sin(t * 18) * 0.3, -0.3] as [number, number], boca: falaBoca(t) };
      if (t < w("a", 1)) return { local: "baile", escuro: true, lanterna: lan, cam: largo(0, -1, 12, 4.4), atores: [paiJ(PALCO_B, { expr: "maniaca", ...toca }), ...dancantes(t, false, true)] };
      return { local: "baile", escuro: true, lanterna: lan, cam: empurra(close(MAE_B, -0.5, 4.2), t, w("a", 1), fimCena(k), 0.35), atores: [maeJ(t, MAE_B, { rotY: -0.5, expr: t >= w("olhos") ? "apaixonada" : "choque", bochecha: t >= w("olhos") ? 1 : 0 })],
        objs: t >= w("brilharam") && <Brilhos t={t} pos={[MAE_B[0], 2.4, MAE_B[2] + 0.6]} raio={0.6} n={10} cor="#ffffff" /> };
    }
    case 54: {
      const lan: V3 = [PALCO_B[0], 5.7, PALCO_B[2] + 1.5];
      const PF: V3 = [MAE_B[0] - 1.6, 0, MAE_B[2] - 0.2];
      const voo = lin(t, w("o"), w("cabeça"));
      const naCabeca = t >= w("cabeça");
      if (t < w("desta")) return { local: "baile", escuro: true, lanterna: [PF[0], 5, PF[2] + 1], cam: dois(PF, MAE_B, 7), atores: [paiJ(PF, { rotY: PI / 2 - 0.6, rot: [0, 0, -prog(t, S[54], w("fio") + 0.3) * 0.5], expr: "choque", ...(voo > 0 ? {} : { segura: <Sorvete esc={1.2} />, bracoD: [-1.4, 0.1] as [number, number] }) }),
        maeJ(t, MAE_B, { rotY: -PI / 2 + 0.6, expr: naCabeca ? "choque" : "apaixonada", sorveteCabeca: naCabeca })], objs: voo > 0 && !naCabeca && <group position={[mix([PF[0], 2.6, PF[2]], [MAE_B[0], 3.4, MAE_B[2]], voo)[0], 2.6 + Math.sin(voo * PI) * 1.6 + voo * 0.8, MAE_B[2]]}><Sorvete esc={1.2} rot={[voo * 6, 0, voo * 3]} /></group> };
      void lan;
      return { local: "baile", escuro: true, lanterna: [EU[0], 5, EU[2] + 1], cam: close(EU, 0, t < w("e", 1) ? 4.2 : 3.4), atores: [eu(t, EU, { expr: t >= w("sorriu") ? "orgulhosa" : "feliz" })] };
    }
    case 55: {
      const luz = t >= LUZ_ON;
      if (t < w("e")) return { local: "baile", escuro: true, lanterna: [MAE_B[0], 5, MAE_B[2] + 1], cam: close(MAE_B, -0.2, 3.8), atores: [maeJ(t, MAE_B, { rotY: -0.2, expr: t >= APAIXONOU ? "apaixonada" : "maniaca", sorveteCabeca: true, bochecha: 1, boca: t < APAIXONOU ? falaBoca(t) : 0 })] };
      if (t < w("a", 1)) return { local: "baile", escuro: !luz, cam: empurra(close(EU, 0, 4.4), t, w("e"), w("a", 1), 0.25), atores: [eu(t, EU, { expr: t >= VOLTA100 ? "maniaca" : "choque", bracoE: [-2.9, -0.3], bracoD: [-2.9, 0.3] })],
        objs: <Poof3D t={t} t0={VOLTA100 - 0.05} pos={EU} /> };
      return { local: "baile", cam: medio([-5, 0, -1.4], 7.5, 0.5), atores: [pessoa("avo", [-5, 0, -1.4], { avental: true, coque: true, camisaCor: "#ff7a59", expr: "orgulhosa", segura: <Chinelo3D esc={0.9} rot={[0, 0, PI / 2]} />,
        bracoD: [-2.9 + 2.0 * prog(t, w("abaixou"), w("devagar") + 0.8), 0.2] } as Partial<Ator>), ...dancantes(t)] };
    }
    // ── DE VOLTA PRA CASA ──────────────────────────────────────────────
    case 56: {
      if (t < TR2[0]) return { local: "baile", cam: close(EU, 0, 4.0), atores: [eu(t, EU, { expr: "choque", bracoD: [-1.2, 0.2], segura: <group scale={0.5}><ControleVo brilho={Math.floor(t * 8) % 2} /></group> })] };
      if (t < TR2[1]) {
        const p = lin(t, TR2[0], TR2[1]);
        return { local: "sala", cam: { pos: [0, 3.0, 8.5], alvo: [0, 1.8, 0], fov: 44, roll: p * PI * 2 }, atores: [pessoa("filho", [SALA_EU[0], 6 * (1 - inOut(p)), SALA_EU[2]], { rot: [0, 0, -p * PI * 3], expr: "choque" })] };
      }
      if (t < w("o", 1)) return { local: "sala", cam: medio(SALA_EU, 8, 0.6, 4.0), atores: [pessoa("filho", [SALA_EU[0], 0.3, SALA_EU[2]], { rot: [PI / 2 - 0.1, 0, 0], expr: "tonta" })], objs: <Poof3D t={t} t0={TR2[1] - 0.05} pos={SALA_EU} /> };
      if (t < w("tinham")) return { local: "cozinha", cam: cam([1.4, 1.8, 2.4], [1.4, 1.2, -1.4], 36), atores: [], objs: <Bolo3D pos={[1.4, 1.2, -1.4]} esc={0.7} /> };
      return { local: "sala", cam: close(SALA_EU, 0, 4.0), atores: [pessoa("filho", SALA_EU, { expr: "estrabica" })] };
    }
    case 57: {
      const PS: V3 = [-2.0, 0, 0.2], MS: V3 = [2.4, 0, 0.2];
      if (t < w("a")) return { local: "sala", cam: close(PS, 0.3, 4.0), atores: [pessoa("pai", PS, { rotY: 0.3, expr: "maniaca", boca: falaBoca(t), bracoD: [-1.8, 0.5] })] };
      if (t < w("você")) return { local: "sala", cam: close(MS, -0.3, 4.0), atores: [pessoa("mae", MS, { coroa: true, rotY: -0.3, expr: "orgulhosa", bracoE: [-1.7, -0.1], boca: falaBoca(t) })] };
      if (t < w("você", 1)) return { local: "sala", cam: medio(SALA_EU, 6.5, 0, 3.0), atores: [pessoa("filho", SALA_EU, { expr: "maniaca", bracoE: [-2.9, -0.4], bracoD: [-2.9, 0.4] })], objs: <Brilhos t={t} pos={[SALA_EU[0], 2.2, SALA_EU[2]]} raio={1.2} n={10} /> };
      const ab = prog(t, w("abraçou"), w("dois") + 0.3);
      return { local: "sala", cam: dois(PS, MS, 8.5), atores: [pessoa("pai", [PS[0] + ab * 1.0, 0, PS[2]], { rotY: 0.6, expr: t >= w("acharam") ? "desconfiada" : "choque" }), pessoa("mae", [MS[0] - ab * 1.2, 0, MS[2]], { coroa: true, rotY: -0.6, expr: t >= w("acharam") ? "desconfiada" : "choque" }),
        pessoa("filho", [SALA_EU[0], 0, SALA_EU[2] - ab * 0.4], { rotY: PI, expr: "apaixonada", bracoE: [-1.5, -0.9 * ab], bracoD: [-1.5, 0.9 * ab] })] };
    }
    case 58: {
      const VS: V3 = [-4.0, 0, 0.6];
      if (t < w("e")) return { local: "sala", cam: dois(VS, SALA_EU, 8.5), atores: [pessoa("avo", VS, { rotY: 0.8, expr: t >= w("sorriu") ? "orgulhosa" : "desconfiada" }), pessoa("filho", SALA_EU, { rotY: -0.8, expr: "feliz" })] };
      return { local: "sala", cam: empurra(close(VS, 0.5, 4.2), t, w("e"), fimCena(k), 0.35), atores: [pessoa("avo", VS, { rotY: 0.5, expr: "desconfiada", boca: falaBoca(t) })] };
    }
    default: {
      const VS: V3 = [-4.0, 0, 0.6];
      if (t < w("e")) return { local: "sala", cam: close(SALA_EU, -0.4, 3.6), atores: [pessoa("filho", SALA_EU, { rotY: -0.4, expr: "choque", suor: 1 })] };
      if (t < w("com")) return { local: "sala", cam: close(VS, 0.5, 4.0), atores: [pessoa("avo", VS, { rotY: 0.5, expr: "orgulhosa", bracoD: [-1.6, 0.2], segura: <group scale={0.5}><ControleVo futuro brilho={0.3} /></group> })] };
      const CV: V3 = [VS[0] + 0.8, 1.8, VS[2] + 1.6];
      return { local: "sala", cam: empurra(cam([CV[0] + 0.3, CV[1] + 1.8, CV[2] + 2.2], CV, 36), t, w("com"), FIM, 0.3), atores: [],
        objs: <group position={CV} rotation={[0.35, -0.2, 0]}><ControleVo futuro brilho={t >= w("futuro") ? 0.6 : 0} /></group> };
    }
  }
};

/** gente no baile (silhuetas no escuro) */
const dancantes = (t: number, escuro = false, cantando = false): P[] => [[-3.6, 1.2, "#ffd23f"], [-1.6, 2.4, "#4fd8ff"], [1.2, 2.6, "#5ad35a"], [3.6, 1.4, "#ff5fa2"], [-0.2, 3.8, "#ff8a3d"], [5.6, 2.6, "#ffffff"]].map(([x, z, c], i) => {
  const pula = escuro ? 0 : Math.abs(Math.sin(t * 6 + i)) * 0.25;
  const bracos = cantando ? { bracoE: [-2.9 + Math.sin(t * 3 + i) * 0.3, -0.3] as [number, number], bracoD: [-2.9 - Math.sin(t * 3 + i) * 0.3, 0.3] as [number, number] } : escuro
    ? { bracoE: [-1.6 + Math.sin(t * 9 + i) * 0.4, -0.6] as [number, number], bracoD: [-1.6, 0.6] as [number, number] } : { bracoE: [Math.sin(t * 6 + i) * 1.2, -0.3] as [number, number] };
  return pessoa(i % 3 === 1 ? "mae" : i % 3 === 2 ? "pai" : "filho", [(x as number) + (escuro ? Math.sin(t * 2 + i) * 0.6 : 0), pula, z as number], {
    rotY: Math.sin(t + i) * 0.6, camisaCor: c as string, expr: escuro ? "choque" : cantando ? "orgulhosa" : "maniaca", esc: 0.9, ...bracos, boca: cantando ? falaBoca(t + i) : 0 });
});

const TREMORES: [number, number, number][] = [
  [W(0, "some"), 0.3, 0.06], [TR1[1] - 0.05, 0.4, 0.1], [W(5, "apertou"), 0.3, 0.08], [W(13, "pai"), 0.3, 0.05], [W(18, "mãe"), 0.3, 0.05],
  [AR23, 0.3, 0.08], [W(28, "4"), 0.3, 0.06], [W(30, "uivou"), 0.4, 0.04], [W(33, "colo"), 0.3, 0.06], [W(34, "nando"), 0.3, 0.06],
  [W(39, "vó"), 0.3, 0.05], [W(44, "levantou"), 0.3, 0.06], [W(45, "bombeiros"), 0.5, 0.08], [LUZ_OFF, 0.5, 0.08], [W(54, "cabeça"), 0.35, 0.08],
  [VOLTA100, 0.4, 0.08], [TR2[1] - 0.05, 0.4, 0.1], [W(59, "futuro"), 0.4, 0.06],
];

// ── PALCOS de raios (cenário some e o fundo gira) ───────────────────────
const CORES_PALCO: Record<number, [string, string]> = {
  9: ["#3a1f7a", "#5a2bb0"], 11: ["#ff8a3d", "#ffb347"], 13: ["#ff5fa2", "#ff8fc4"], 18: ["#ff5fa2", "#ff8fc4"], 20: ["#ff5fa2", "#ffa3cf"],
  26: ["#3a1f7a", "#5a2bb0"], 34: ["#26262e", "#4b4b5e"], 35: ["#5ad35a", "#8ff08f"], 37: ["#ffd23f", "#ffe58a"], 39: ["#ff7a59", "#ffa48a"], 42: ["#7b4bd6", "#9b6bff"], 45: ["#d62d3a", "#ff4d5e"],
};

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = cenaDe(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const balanco: V3 = [Math.sin(t * 0.35) * 0.12, Math.sin(t * 0.27) * 0.05, 0];
  const noite = k >= 46 && k <= 47;
  const rastroDe = (idx: number) => (x: number) => { const a = estado(x).atores[idx]; return a ? <Personagem a={a.a} tipo={a.tipo} t={x} /> : null; };
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr, balanco)} alvo={e.cam.alvo} fov={e.cam.fov ?? 38} roll={e.cam.roll ?? 0} />
      {e.escuro ? <>
        <ambientLight intensity={0.12} />
        <directionalLight position={[-6, 8, 6]} intensity={0.25} color="#7b6bff" />
        {e.lanterna && <><spotLight position={e.lanterna} angle={0.5} penumbra={0.5} intensity={60} distance={16} decay={1.2} color="#fff3c4"
          target-position={[e.lanterna[0], 0, e.lanterna[2] - 1.5]} />
          <pointLight position={[e.lanterna[0], 3.2, e.lanterna[2] + 0.6]} intensity={4} distance={6} color="#fff3c4" /></>}
      </> : <LuzVivo forca={noite ? 0.55 : 1} />}
      {e.local === "palco" ? null : e.local === "quarto" ? <QuartoVivo3D t={t} /> : e.local === "cozinha" ? <Cozinha3D t={t} /> : e.local === "sala" ? <Sala3D /> :
        e.local === "baile" ? <Baile t={t} luz={!e.escuro} /> : <Praca t={t} noite={noite} />}
      {e.lanterna && <Holofote3D pos={[e.lanterna[0], 0, e.lanterna[2] - 1.5]} altura={e.lanterna[1]} raio={1.8} op={0.18} />}
      {k !== 25 && e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} t={t} />)}
      {e.objs}
      {k === 23 && t >= W(23, "pulou") - 0.3 && t < AR23 + 0.4 && <Rastro3D t={Math.min(t, CONGELA[0] - 0.001)} quadro={rastroDe(0)} n={3} passo={0.07} />}
      {k === 44 && t >= W(44, "você") && <Rastro3D t={t} quadro={rastroDe(1)} n={2} passo={0.08} />}
      {k === 37 && t < W(37, "funcionou") && <Rastro3D t={t} quadro={rastroDe(0)} n={3} passo={0.06} />}
      {k === 55 && t >= APAIXONOU && t < W(55, "e") && <ChuvaObjetos3D t={t} t0={APAIXONOU} n={14} area={[8, 4]} centro={[MAE_B[0], 0, MAE_B[2] - 1]} item={() => <Coracao3D esc={0.45} />} />}
      {k === 55 && t >= VOLTA100 && <ChuvaObjetos3D t={t} t0={VOLTA100} n={18} area={[12, 6]} centro={[0, 0, 0]} item={(i) => <Caixa s={[0.25, 0.25, 0.05]} cor={["#ff5fa2", "#ffd23f", "#4fd8ff", "#5ad35a"][i % 4]} contorno={0} />} />}
    </>
  );
};

// ── camada 2D (16:9) ──────────────────────────────────────────────────────
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });
const cartao: React.CSSProperties = { background: "#ffffff", border: `7px solid ${COR.linha}`, borderRadius: 26, boxShadow: "0 10px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

/** Estouro de gibi menor (a estrela do kit é pensada para 9:16) */
const Estouro: React.FC<React.ComponentProps<typeof Estouro2D> & { x?: number; esc?: number }> = ({ x = 0, esc = 0.62, ...p }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translateX(${x}px) scale(${esc})`, transformOrigin: "50% 0%" }}><Estouro2D {...p} /></div>
);
const Velocidade169: React.FC<{ t0: number; t1: number; cx?: number; cy?: number }> = ({ t0, t1, cx = 50, cy = 45 }) => {
  const { t, f } = useT();
  if (t < t0 || t > t1) return null;
  const op = Math.min(1, (t - t0) / 0.1, (t1 - t) / 0.15);
  const X = (cx / 100) * 1920, Y = (cy / 100) * 1080;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: op }}>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * PI * 2 + ((f * 7 + i * 13) % 10) * 0.012;
        const r0 = 520 + ((i * 97 + f * 53) % 260), r1 = 1600;
        return <line key={i} x1={X + Math.cos(a) * r0} y1={Y + Math.sin(a) * r0} x2={X + Math.cos(a) * r1} y2={Y + Math.sin(a) * r1}
          stroke="#ffffff" strokeWidth={4 + ((i * 31 + f) % 4) * 4} strokeLinecap="round" opacity={0.85} />;
      })}
    </svg>
  );
};
/** mãos em 1ª pessoa (16:9); com `tela`, segurando o celular */
const POV169: React.FC<{ t0: number; t1: number; tela?: React.ReactNode; pele?: string; opacidade?: number; treme?: number }> = ({ t0, t1, tela, pele = "#ffcf9f", opacidade = 1, treme = 0 }) => {
  const { t, fps } = useT();
  if (t < t0 || t > t1) return null;
  const k = mola(t, t0, fps, 12, 200);
  const dx = Math.sin(t * 47) * 10 * treme, dy = Math.cos(t * 39) * 8 * treme;
  const mao = (l: number): React.CSSProperties => ({ position: "absolute", width: 300, height: 420, bottom: tela ? -60 : 40, [l < 0 ? "left" : "right"]: tela ? 560 : 420,
    background: pele, border: `12px solid ${COR.linha}`, borderRadius: 34, transform: `rotate(${l * (tela ? -14 : -8)}deg)`, boxShadow: "inset -28px -28px 0 rgba(0,0,0,.14)" });
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${(1 - k) * 700 + dy}px)`, opacity: opacidade }}>
      {tela && <div style={{ position: "absolute", left: 710, width: 500, bottom: 80, height: 760, background: "#1b1530", border: `12px solid ${COR.linha}`, borderRadius: 50, padding: 22 }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 30, overflow: "hidden", background: "#4fd8ff", position: "relative" }}>{tela}</div></div>}
      <div style={mao(-1)} /><div style={mao(1)} />
    </AbsoluteFill>
  );
};

const anoDe = (t: number) => {
  if (t < TR1[0]) return 2026;
  if (t < TR1[1]) return Math.round(2026 - 27 * inOut(lin(t, TR1[0], TR1[1] - 0.1)));
  if (t < TR2[0]) return 1999;
  if (t < TR2[1]) return Math.round(1999 + 27 * inOut(lin(t, TR2[0], TR2[1] - 0.1)));
  return 2026;
};
const Ano: React.FC = () => {
  const { t } = useT();
  const ano = anoDe(t);
  const gira = emTR(t, TR1) || emTR(t, TR2);
  const k = cenaDe(t);
  const grande = k === 8 && t >= W(8, "data") && t < W(8, "você");
  return (
    <div style={{ position: "absolute", right: 40, top: 40, transformOrigin: "100% 0%", transform: `scale(${grande ? 2.2 : gira ? 1.3 : 1}) rotate(${gira ? Math.sin(t * 40) * 4 : 0}deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 50, background: ano === 1999 ? "#ffe0a8" : "#ffffff" }}>📅 {ano}</span>
    </div>
  );
};
const Barra: React.FC = () => {
  const { t } = useT();
  if (t < BARRA[0] || t > BARRA[1]) return null;
  const p = pctDe(t);
  const cor = p > 70 ? COR.verde : p > 35 ? COR.amarelo : COR.vermelho;
  const k = cenaDe(t);
  const foco = k === 47 || (t >= W(55, "voltou") && t < VOLTA100 + 1.2); // barra grande no centro
  const s = mola(t, BARRA[0], 30, 12, 200);
  const relogio = t >= HORA[0][0];
  return (
    <div style={{ position: "absolute", left: foco ? 360 : 40, width: foco ? 1200 : 640, top: foco ? 300 : 130, ...cartao, padding: foco ? "16px 26px" : "8px 18px", display: "flex", alignItems: "center", gap: 16,
      fontSize: foco ? 64 : 36, transform: `scale(${s}) translateX(${p < 30 ? Math.sin(t * 50) * 6 : 0}px)`, transformOrigin: "0% 0%", opacity: p < 15 && Math.floor(t * 30) % 5 < 2 ? 0.5 : 1 }}>
      <span style={{ whiteSpace: "nowrap" }}>🧍 VOCÊ</span>
      <div style={{ flex: 1, height: foco ? 56 : 30, background: "#e8e8ee", borderRadius: 18, border: `5px solid ${COR.linha}`, overflow: "hidden" }}>
        <div style={{ width: `${p}%`, height: "100%", background: cor }} />
      </div>
      <span style={{ width: foco ? 150 : 90, textAlign: "right" }}>{p}%</span>
      {relogio && <span style={{ whiteSpace: "nowrap", color: chaves(t, HORA) >= 23 ? COR.vermelho : COR.linha }}>🕐 {horaTxt(t)}</span>}
    </div>
  );
};
/** fita VHS nas viagens */
const Fita: React.FC = () => {
  const { t } = useT();
  const rebob: [number, number] = [W(6, "rebobinar") - 0.1, TR1[1]];
  const tr = emTR(t, rebob) ? rebob : emTR(t, TR2) ? TR2 : null;
  if (!tr) return null;
  const p = lin(t, tr[0], tr[1]);
  const f = Math.floor(t * 30);
  const forca = Math.min(1, Math.sin(p * PI) * 1.6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i * 137 + f * 23) % 1080, height: 8 + (i % 3) * 12, background: i % 2 ? "rgba(255,255,255,.55)" : "rgba(120,60,255,.35)",
          transform: `translateX(${((i * 53 + f * 17) % 80) - 40}px)`, opacity: forca }} />
      ))}
      <AbsoluteFill style={{ background: "rgba(40,10,80,.25)", opacity: forca }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontSize: 220, opacity: forca, transform: `scale(${0.6 + 0.6 * forca})` }}>{tr === TR2 ? "⏩" : "⏪"}</div>
    </AbsoluteFill>
  );
};
const Congela: React.FC = () => {
  const { t } = useT();
  if (t < CONGELA[0] || t >= CONGELA[1]) return null;
  return (
    <AbsoluteFill style={{ border: "20px solid #ffffff", boxShadow: "inset 0 0 0 9px #1b1530", background: "rgba(255,255,255,.12)" }}>
      <div style={{ position: "absolute", right: 70, top: 160, fontSize: 110 }}>⏸️</div>
    </AbsoluteFill>
  );
};
/** papel no canto (bilhete, lista, NÃO APERTA) */
const Papel: React.FC<{ t0: number; t1: number; linhas: { t: number; txt: string; cor?: string; risco?: number }[]; titulo?: string; x?: number; y?: number; larg?: number; rot?: number }> = ({
  t0, t1, linhas, titulo, x = 1200, y = 160, larg = 600, rot = -3 }) => {
  const { t, fps } = useT();
  if (t < t0 || t > t1) return null;
  const s = mola(t, t0, fps, 10, 220);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: larg, background: "#fffbe8", border: `7px solid ${COR.linha}`, borderRadius: 18, padding: "18px 30px",
      transform: `rotate(${rot}deg) scale(${s})`, boxShadow: "0 12px 0 rgba(0,0,0,.25)", fontFamily: "Poppins", fontWeight: 800, fontSize: 44, color: "#2a2350",
      backgroundImage: "repeating-linear-gradient(180deg, transparent 0 58px, #bfe0ff 58px 61px)" }}>
      {titulo && <div style={{ fontWeight: 900, fontSize: 48, marginBottom: 6 }}>{titulo}</div>}
      {linhas.map((l, i) => t >= l.t && (
        <div key={i} style={{ position: "relative", color: l.cor ?? "#2a2350", lineHeight: "61px", whiteSpace: "nowrap" }}>
          {l.txt}
          {l.risco !== undefined && t >= l.risco && <div style={{ position: "absolute", left: 0, top: 30, height: 7, width: `${Math.min(1, (t - l.risco) / 0.3) * 100}%`, background: "#e0243a", borderRadius: 4 }} />}
        </div>
      ))}
    </div>
  );
};
const Censurado: React.FC = () => {
  const { t, fps } = useT();
  if (cenaDe(t) !== 45) return null;
  const w = (x: string, n = 0) => W(45, x, n);
  const itens: [number, string][] = [[w("bode"), "🐐"], [w("pamonha"), "🌽🚗"], [w("bombeiros"), "🚒"]];
  const carimbo = mola(t, w("deu") + 0.3, fps, 8, 260);
  const bem = t >= w("o");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 50, fontSize: 170 }}>{itens.map(([t0, e], i) => <span key={i} style={{ transform: `scale(${mola(t, t0, fps, 9, 240)})`, display: "inline-block" }}>{e}</span>)}</div>
      <div style={{ ...cartao, background: COR.vermelho, color: "#ffffff", fontSize: 110, padding: "4px 50px", transform: `rotate(-8deg) scale(${0.3 + 0.7 * carimbo})`, ...contorno(10), position: "absolute", top: 420 }}>CENSURADO</div>
      {bem && <div style={{ position: "absolute", bottom: 210, fontFamily: "Poppins", fontWeight: 900, fontSize: 90, color: COR.verde, ...contorno(14) }}>🐐👍 O BODE ESTÁ BEM</div>}
    </AbsoluteFill>
  );
};
const TelaWifi: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: "#2a2350", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20, fontFamily: "Poppins", fontWeight: 900, color: "#ffffff" }}>
      <div style={{ fontSize: 34, position: "absolute", top: 18, left: 26, right: 26, display: "flex", justifyContent: "space-between" }}><span>📶 ✖</span><span>🔋 99%</span></div>
      <div style={{ fontSize: 180, opacity: Math.floor(t * 4) % 2 ? 1 : 0.4 }}>📡</div>
      <div style={{ fontSize: 48, color: COR.vermelho, ...contorno(6) }}>SEM SINAL</div>
      <div style={{ fontSize: 30, opacity: 0.8 }}>wi-fi: nenhuma rede</div>
    </AbsoluteFill>
  );
};

type Ev = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number; y?: number; x?: number };
const EST: Ev[] = [
  { t0: W(2, "8"), t1: W(2, "e") + 0.2, txt: "8 VEZES", tam: 170, cor: "#7b4bd6" },
  { t0: W(5, "não") - 0.1, t1: W(5, "claro"), txt: "NÃO APERTA", sub: "✍️ à mão", tam: 140, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: W(5, "apertou") - 0.05, t1: W(5, "apertou") + 0.9, txt: "CLIQUE!", tam: 170, cor: COR.amarelo, corTxt: COR.vermelho },
  { t0: W(8, "27"), t1: W(8, "o"), txt: "27 ANOS", sub: "⏪ no passado", tam: 170, cor: "#4fd8ff" },
  { t0: W(13, "era"), t1: W(13, "você", 1), txt: "MEU PAI?!", tam: 170, cor: "#ff8a3d" },
  { t0: W(14, "19"), t1: W(14, "já"), txt: "19 ANOS", tam: 170, cor: "#ff8a3d" },
  { t0: W(18, "era"), t1: W(18, "com"), txt: "MINHA MÃE?!", tam: 150, cor: "#ff5fa2", corTxt: "#ffffff" },
  { t0: W(18, "18"), t1: W(18, "ela"), txt: "18 ANOS", tam: 170, cor: "#ff5fa2", corTxt: "#ffffff" },
  { t0: W(20, "amor") - 0.1, t1: W(20, "era"), txt: "AMOR À", sub: "PRIMEIRA MANCHA 🍦", tam: 160, cor: "#ff5fa2", corTxt: "#ffffff" },
  { t0: W(22, "dez") - 0.05, t1: W(22, "cinco") - 0.05, txt: "10", tam: 260, cor: COR.amarelo },
  { t0: W(22, "cinco") - 0.05, t1: W(22, "três") - 0.05, txt: "5", tam: 260, cor: "#ff8a3d" },
  { t0: W(22, "três") - 0.05, t1: W(22, "o", 2), txt: "3", tam: 260, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: AR23 - 0.05, t1: AR23 + 1.0, txt: "PEGOU!", sub: "🍦 no ar", tam: 170 },
  { t0: W(24, "silêncio") - 0.05, t1: W(24, "a"), txt: "...", tam: 200, cor: "#ffffff", corTxt: COR.linha },
  { t0: W(26, "meianoite") - 0.1, t1: W(26, "você", 1), txt: "🕛 MEIA-NOITE", tam: 110, cor: "#3a1f7a", corTxt: "#ffffff" },
  { t0: W(28, "nota"), t1: W(28, "embaixo"), txt: "NOTA 4", tam: 180, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: W(34, "era"), t1: W(34, "com"), txt: "TIO NANDO?!", tam: 140, cor: "#26262e", corTxt: COR.amarelo },
  { t0: W(34, "17"), t1: W(34, "e"), txt: "17 ANOS", tam: 170, cor: "#26262e", corTxt: COR.amarelo },
  { t0: W(37, "funcionou") - 0.05, t1: W(37, "o"), txt: "FUNCIONOU!", tam: 140, cor: COR.verde, corTxt: "#ffffff" },
  { t0: W(39, "era"), t1: W(39, "mais"), txt: "É A VÓ!", tam: 170, cor: "#ff7a59", corTxt: "#ffffff" },
  { t0: W(42, "ninguém") - 0.05, t1: W(42, "nem"), txt: "NINGUÉM", sub: "MENTE PRA VÓ", tam: 160, cor: "#7b4bd6", corTxt: "#ffffff" },
  { t0: W(47, "10") - 0.05, t1: W(47, "faltava"), txt: "10%", tam: 200, cor: COR.vermelho, corTxt: "#ffffff", y: 520 },
  { t0: W(47, "9") - 0.05, t1: W(47, "8") - 0.05, txt: "9%", tam: 200, cor: COR.vermelho, corTxt: "#ffffff", y: 520 },
  { t0: W(47, "8") - 0.05, t1: W(47, "você", 2), txt: "8%", tam: 200, cor: COR.vermelho, corTxt: "#ffffff", y: 520 },
  { t0: LUZ_OFF - 0.05, t1: LUZ_OFF + 1.0, txt: "PLAFT!", sub: "💡 acabou a luz", tam: 160, cor: "#26262e", corTxt: COR.amarelo },
  { t0: W(54, "cabeça") - 0.05, t1: W(54, "cabeça") + 1.0, txt: "SPLASH!", sub: "🍦💥", tam: 160, cor: "#ff5fa2", corTxt: "#ffffff" },
  { t0: VOLTA100 - 0.05, t1: VOLTA100 + 1.2, txt: "100%", sub: "VOCÊ VOLTOU!", tam: 200, cor: COR.verde, corTxt: "#ffffff" },
  { t0: W(56, "5") - 0.05, t1: W(56, "minutos") + 1.0, txt: "5 MINUTOS", tam: 150, cor: "#4fd8ff" },
  { t0: W(59, "futuro") - 0.05, t1: FIM + 2.4, txt: "FUTURO ⏩", tam: 150, cor: "#4fd8ff", corTxt: "#ffffff" },
];
type Fl = { t0: number; t1: number; txt: string; x: number; y: number; tam?: number };
const BALOES: Fl[] = [
  { t0: W(12, "um"), t1: W(12, "guri") + 1.0, txt: "UM DIA EU VOU SER FAMOSO, GURI! 😉", x: 1300, y: 120, tam: 54 },
  { t0: W(17, "você"), t1: W(17, "e", 1) + 0.4, txt: "VOCÊ, CARREGA AS CADEIRAS!", x: 1300, y: 120, tam: 54 },
  { t0: W(33, "oi"), t1: W(33, "princesa") + 1.0, txt: "OI, PRINCESA 😎", x: 1300, y: 120, tam: 64 },
  { t0: W(36, "pizza") - 0.2, t1: W(36, "cidade") + 0.6, txt: "PIZZA GRÁTIS! 🍕", x: 1300, y: 120, tam: 64 },
  { t0: W(40, "menino"), t1: W(40, "de") - 0.05, txt: "MENINO… ESSE ROSTO NÃO ME É ESTRANHO", x: 1300, y: 120, tam: 48 },
  { t0: W(40, "de"), t1: W(40, "filho") + 1.0, txt: "DE QUEM VOCÊ É FILHO? 🤨", x: 1300, y: 120, tam: 58 },
  { t0: W(41, "eu"), t1: W(41, "e") - 0.05, txt: "EU SOU… UM PRIMO. DA BAHIA! 😅", x: 1300, y: 120, tam: 56 },
  { t0: W(44, "só"), t1: W(44, "você"), txt: "SÓ POR CIMA DO MEU CHINELO! 🩴", x: 1300, y: 120, tam: 56 },
  { t0: W(58, "e", 1), t1: FIM, txt: "E AÍ, PRIMO DA BAHIA? GOSTOU DO BAILE? 😏", x: 1300, y: 120, tam: 50 },
];
const SOBE: { t0: number; txt: string; x: number; y: number; tam?: number; cor?: string }[] = [
  { t0: W(3, "nem"), txt: "❓ CADÊ A TV?", x: 960, y: 420, tam: 90 },
  { t0: W(4, "bolo"), txt: "🎂🎵", x: 1100, y: 380, tam: 110 },
  { t0: W(7, "desprezo"), txt: "😒", x: 1150, y: 360, tam: 150 },
  { t0: W(7, "milho"), txt: "🌽", x: 860, y: 600, tam: 120 },
  { t0: W(7, "jeans"), txt: "👖 ATÉ O PEITO", x: 960, y: 420, tam: 90 },
  { t0: W(7, "ninguém"), txt: "📵", x: 960, y: 420, tam: 150 },
  { t0: W(8, "centavos"), txt: "🍞 R$ 0,15", x: 960, y: 420, tam: 110 },
  { t0: W(8, "videogame"), txt: "🎮 COM FIO", x: 960, y: 420, tam: 110 },
  { t0: W(10, "mal"), txt: "🎵❌", x: 1250, y: 360, tam: 120 },
  { t0: W(11, "nota"), txt: "🎵💥", x: 1180, y: 360, tam: 120 },
  { t0: W(13, "chuveiro"), txt: "🚿🎵", x: 1250, y: 360, tam: 130 },
  { t0: W(14, "ruim"), txt: "🥁 BA DUM TSS", x: 1250, y: 380, tam: 90 },
  { t0: W(15, "obedecendo"), txt: "🫡", x: 1300, y: 360, tam: 130 },
  { t0: W(19, "sorvete"), txt: "🍦", x: 960, y: 380, tam: 150 },
  { t0: W(19, "cor"), txt: "🥱", x: 1220, y: 360, tam: 130 },
  { t0: W(23, "goleiro"), txt: "🧤⚽", x: 1250, y: 360, tam: 120 },
  { t0: W(24, "olharam"), txt: "🦗", x: 960, y: 420, tam: 130 },
  { t0: W(30, "uivou"), txt: "AUUUU 🐶", x: 1200, y: 340, tam: 100 },
  { t0: W(30, "moeda"), txt: "🪙 PRA PARAR", x: 1100, y: 340, tam: 90 },
  { t0: W(31, "nariz"), txt: "👃🤏", x: 1200, y: 360, tam: 120 },
  { t0: W(35, "piada"), txt: "🤡", x: 1250, y: 360, tam: 140 },
  { t0: W(35, "família"), txt: "😩😩😩", x: 960, y: 360, tam: 110 },
  { t0: W(37, "comida"), txt: "🍕🍔🌭", x: 1250, y: 380, tam: 100 },
  { t0: W(39, "mira"), txt: "🎯", x: 1250, y: 360, tam: 140 },
  { t0: W(42, "1999"), txt: "📅 1999", x: 1250, y: 360, tam: 100 },
  { t0: W(42, "pai"), txt: "😰", x: 1150, y: 340, tam: 140 },
  { t0: W(43, "casar"), txt: "💍", x: 1050, y: 360, tam: 140 },
  { t0: W(48, "bolo"), txt: "🎂", x: 760, y: 380, tam: 120 },
  { t0: W(48, "ponche"), txt: "🍹", x: 1060, y: 380, tam: 120 },
  { t0: W(48, "geladeira"), txt: "🔊 = 🧊", x: 960, y: 380, tam: 120 },
  { t0: W(50, "gritaria"), txt: "AAAAH!", x: 600, y: 300, tam: 110, cor: "#ffffff" },
  { t0: W(50, "esbarrando"), txt: "AI! 💥", x: 1300, y: 340, tam: 100, cor: "#ffffff" },
  { t0: W(51, "controle"), txt: "😱", x: 1250, y: 360, tam: 140 },
  { t0: W(52, "tremia"), txt: "🔦〰️", x: 1250, y: 360, tam: 110 },
  { t0: W(53, "cantou"), txt: "🎤🎶", x: 960, y: 300, tam: 130 },
  { t0: W(56, "apitou"), txt: "📳 PI-PI-PI", x: 1150, y: 340, tam: 90 },
  { t0: W(56, "fubá"), txt: "🎂🔥", x: 960, y: 360, tam: 120 },
  { t0: W(57, "doente"), txt: "🤒?", x: 960, y: 300, tam: 120 },
];
const HUD: { t0: number; txt: string; nivel?: string; cor?: string }[] = [
  { t0: S[27], txt: "TENTATIVA 2", nivel: "💌 BILHETE" }, { t0: S[29], txt: "TENTATIVA 3", nivel: "🎤 SERENATA" }, { t0: S[32], txt: "TENTATIVA 4", nivel: "⚽ ACIDENTE" },
  { t0: S[36], txt: "TENTATIVA 5", nivel: "🍕 PIZZA FALSA" }, { t0: S[43], txt: "TENTATIVA 6", nivel: "👵 PEDIR À VÓ" }, { t0: S[45], txt: "TENTATIVA 7", nivel: "🐐 ???" },
  { t0: S[48], txt: "ÚLTIMA CHANCE", nivel: "🪩 O BAILE", cor: "#ff5fa2" },
];
const HudTentativa: React.FC = () => {
  const { t, fps } = useT();
  const h = [...HUD].reverse().find((x) => t >= x.t0);
  if (!h || t > h.t0 + 2.6) return null;
  const s = mola(t, h.t0, fps, 10, 220), sai = lin(t, h.t0 + 2.3, h.t0 + 2.6);
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${0.85 * s})`, transformOrigin: "50% 0%", opacity: 1 - sai }}><FaseHUD fase={h.txt} nivel={h.nivel} top={150} cor={h.cor} /></div>;
};

const PALCO_2D = (t: number): [string, string] | undefined => {
  const e = estado(t);
  return e.local === "palco" ? CORES_PALCO[cenaDe(t)] ?? ["#7b4bd6", "#9b6bff"] : undefined;
};
const fundoDe = (t: number, e: Estado) => {
  const k = cenaDe(t);
  if (e.local === "baile") return e.escuro ? "#07051a" : "linear-gradient(180deg, #2a1f6a 0%, #5a2bb0 100%)";
  if (e.local !== "praca") return VIVO.ceu;
  if (k >= 46) return "linear-gradient(180deg, #0b0830 0%, #2a1f6a 70%, #4b2a9a 100%)";
  if (k >= 38) return CEU_POR_DO_SOL;
  return VIVO.ceu;
};

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "risco", v: 0.3 }, { t: W(0, "some"), s: "erro", v: 0.4 }, { t: W(1, "cabelão"), s: "plim", v: 0.35 }, { t: W(1, "aparelho"), s: "plim", v: 0.35 },
  { t: W(1, "correndo"), s: "whoosh", v: 0.4 }, { t: W(2, "8"), s: "impacto", v: 0.4 }, { t: W(3, "trancada"), s: "martelo", v: 0.3 },
  { t: W(4, "aberta"), s: "plim", v: 0.4 }, { t: W(5, "não"), s: "grave", v: 0.4 }, { t: W(5, "apertou"), s: "pop", v: 0.55 },
  { t: W(6, "rebobinar"), s: "aura", v: 0.45 }, { t: TR1[0] + 0.1, s: "whoosh", v: 0.5 }, { t: TR1[1] - 0.05, s: "impacto", v: 0.5 },
  { t: W(7, "desprezo"), s: "piu", v: 0.4 }, { t: W(8, "1999"), s: "contagem", v: 0.35 }, { t: W(8, "27"), s: "impacto", v: 0.35 }, { t: W(9, "nada"), s: "erro", v: 0.35 },
  { t: W(10, "mal"), s: "erro", v: 0.25 }, { t: W(11, "nota"), s: "buzina", v: 0.2 }, { t: W(12, "piscou"), s: "plim", v: 0.35 }, { t: W(13, "pai"), s: "impacto", v: 0.4 },
  { t: W(14, "ruim"), s: "risco", v: 0.3 }, { t: W(16, "aparelho"), s: "plim", v: 0.35 }, { t: W(17, "cadeiras"), s: "martelo", v: 0.35 }, { t: W(18, "mãe"), s: "impacto", v: 0.4 },
  { t: W(20, "derrubou"), s: "whoosh", v: 0.35 }, { t: W(20, "mancha"), s: "plim", v: 0.45 }, { t: W(22, "dez"), s: "contagem", v: 0.35 }, { t: W(22, "cinco"), s: "contagem", v: 0.35 },
  { t: W(22, "três"), s: "contagem", v: 0.35 }, { t: W(23, "tropeçou"), s: "whoosh", v: 0.35 }, { t: W(23, "pulou"), s: "whoosh", v: 0.45 }, { t: AR23, s: "pop", v: 0.55 },
  { t: W(24, "silêncio"), s: "grilo", v: 0.45 }, { t: W(25, "transparente"), s: "aura", v: 0.4 }, { t: W(26, "meianoite"), s: "alarme", v: 0.25 },
  { t: S[27], s: "campainha", v: 0.3 }, { t: W(28, "nota"), s: "erro", v: 0.4 }, { t: S[29], s: "campainha", v: 0.3 }, { t: W(30, "pombas"), s: "whoosh", v: 0.35 },
  { t: W(30, "uivou"), s: "buzina", v: 0.2 }, { t: W(30, "moeda"), s: "plim", v: 0.35 }, { t: W(31, "cotovelo"), s: "erro", v: 0.35 }, { t: S[32], s: "campainha", v: 0.3 },
  { t: W(33, "colo"), s: "pop", v: 0.4 }, { t: W(33, "topete"), s: "plim", v: 0.4 }, { t: W(34, "nando"), s: "impacto", v: 0.45 }, { t: W(35, "nariz"), s: "pop", v: 0.4 },
  { t: S[36], s: "campainha", v: 0.3 }, { t: W(36, "pizza"), s: "plim", v: 0.4 }, { t: W(37, "saiu"), s: "whoosh", v: 0.45 }, { t: W(38, "chinelo"), s: "grave", v: 0.4 },
  { t: W(39, "vó"), s: "impacto", v: 0.4 }, { t: W(41, "olhos"), s: "grave", v: 0.4 }, { t: W(42, "ninguém"), s: "martelo", v: 0.4 }, { t: S[43], s: "campainha", v: 0.3 },
  { t: W(44, "levantou"), s: "aura", v: 0.4 }, { t: W(44, "correndo"), s: "whoosh", v: 0.45 }, { t: S[45], s: "campainha", v: 0.3 }, { t: W(45, "bombeiros"), s: "alarme", v: 0.3 },
  { t: W(46, "11"), s: "grave", v: 0.45 }, { t: W(47, "10"), s: "alarme", v: 0.3 }, { t: W(47, "9"), s: "erro", v: 0.3 }, { t: W(47, "8"), s: "erro", v: 0.3 },
  { t: S[48], s: "campainha", v: 0.3 }, { t: W(49, "empurrou"), s: "whoosh", v: 0.4 }, { t: LUZ_OFF, s: "impacto", v: 0.5 }, { t: W(50, "ponche"), s: "pop", v: 0.4 },
  { t: LANTERNA, s: "plim", v: 0.45 }, { t: W(53, "brilharam"), s: "plim", v: 0.45 }, { t: W(54, "fio"), s: "whoosh", v: 0.35 }, { t: W(54, "cabeça"), s: "impacto", v: 0.55 },
  { t: APAIXONOU, s: "plim", v: 0.5 }, { t: VOLTA100, s: "aura", v: 0.5 }, { t: W(56, "apitou"), s: "alarme", v: 0.3 }, { t: TR2[0] + 0.1, s: "whoosh", v: 0.5 },
  { t: TR2[1] - 0.05, s: "impacto", v: 0.45 }, { t: W(56, "5"), s: "contagem", v: 0.3 }, { t: W(58, "baile"), s: "grave", v: 0.5 }, { t: W(59, "futuro"), s: "aura", v: 0.5 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoPresoNoPassado16x9: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = cenaDe(t);
  const palco = PALCO_2D(t);
  const w = (kk: number, x: string, n = 0) => W(kk, x, n);
  const fim = t >= F.fim;
  return (
    <AbsoluteFill style={{ background: fundoDe(t, e) }}>
      {palco && <Raios2D cor1={palco[0]} cor2={palco[1]} cy={45} />}
      <ThreeCanvas width={1920} height={1080} shadows flat camera={{ fov: 38, position: [0, 3, 12], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {/* memória em sépia */}
      {k === 20 && e.local === "praca" && <AbsoluteFill style={{ background: "rgba(255,190,110,.28)", mixBlendMode: "multiply" }} />}
      {k === 20 && <AbsoluteFill style={{ boxShadow: "inset 0 0 160px 60px rgba(90,50,10,.55)" }} />}
      {/* vinheta roxa de "sumindo" */}
      {(k === 9 && t >= w(9, "e")) || k === 25 || k === 26 || k === 31 || k === 46 || k === 47 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(90,40,200,0) 40%, rgba(70,20,160,.5) 100%)" }} /> : null}
      <Velocidade169 t0={TR1[0]} t1={TR1[1]} />
      <Velocidade169 t0={W(1, "correndo")} t1={S[2]} cx={60} />
      <Velocidade169 t0={W(17, "e", 1)} t1={W(17, "ninguém")} cx={30} />
      <Velocidade169 t0={W(23, "pulou") - 0.3} t1={CONGELA[0]} cy={40} />
      <Velocidade169 t0={S[37]} t1={W(37, "funcionou")} cx={70} />
      <Velocidade169 t0={W(39, "mais", 1)} t1={W(39, "e")} cx={60} />
      <Velocidade169 t0={W(44, "você")} t1={S[45]} cx={60} />
      <Velocidade169 t0={TR2[0]} t1={TR2[1]} />
      <POV169 t0={S[9]} t1={W(9, "e") - 0.05} tela={<TelaWifi />} treme={0.5} />
      <POV169 t0={S[25]} t1={S[26] - 0.05} pele="#bfe0ff" treme={1} opacidade={Math.floor(t * 30) % 4 < 2 ? 0.35 : 1 - 0.55 * lin(t, w(25, "mão"), w(25, "dedos"))} />
      <Marca3D />
      {t < CAPA_T1 && <CapaTitulo t1={CAPA_T1} top={120} linhas={[{ txt: "E SE VOCÊ FICASSE", tam: 80 }, { txt: "PRESO NO PASSADO ⏪", tam: 140, cor: COR.amarelo }, { txt: "NO DIA EM QUE SEUS PAIS SE CONHECERAM?", tam: 62 }]} />}
      {t >= CAPA_T1 && <Ano />}
      <Barra />
      <HudTentativa />
      {/* bilhete (tentativa 2) e correção da mãe */}
      <Papel t0={w(27, "bilhete")} t1={w(28, "melhore") + 1.2} titulo="💌 PRA VOCÊ" linhas={[
        { t: w(27, "escreveu"), txt: "Seu sorriso é lindo", risco: w(28, "corrigiu") + 0.2 },
        { t: w(27, "poema"), txt: "AMOR rima com DOR ❤️" },
        { t: w(27, "sorvete", 0), txt: "SORVETE com CHICLETE 🍦", risco: w(28, "3") + 0.2 },
        { t: w(27, "assinou"), txt: "Ass.: o cara do violão 😎", risco: w(28, "erros") + 0.2 },
        { t: w(28, "letra"), txt: "Letra feia. Melhore. ✍️", cor: "#e0243a" },
      ]} />
      {/* lista da prancheta */}
      <Papel t0={w(16, "anotava")} t1={S[17]} titulo="📋 FESTA DO BAIRRO" x={1240} linhas={[
        { t: w(16, "refrigerante"), txt: "🥤 refrigerante ✔" }, { t: w(16, "som"), txt: "🔊 som ✔" }, { t: w(16, "limpava"), txt: "🧹 limpar depois ✔" }]} />
      <Papel t0={w(5, "escrito")} t1={w(5, "não") - 0.1} titulo="" x={760} y={220} larg={420} rot={-4} linhas={[{ t: w(5, "escrito"), txt: "NÃO APERTA!!", cor: "#e0243a" }]} />
      {EST.map((b, i) => <Estouro key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={b.y ?? 200} x={b.x ?? 0} />)}
      {BALOES.map((b, i) => <Balao3D key={i} t0={b.t0} t1={b.t1} txt={b.txt} x={b.x} y={b.y} tam={b.tam} letra={0.025} />)}
      {SOBE.map((s, i) => <Sobe3D key={i} t0={s.t0} txt={s.txt} x={s.x} y={s.y} tam={s.tam} cor={s.cor} />)}
      <Censurado />
      <Congela />
      <Fita />
      {!fim && <Legenda3D fala={F} fim={F.fim} top={890} escala={0.66} />}
      <Flash picos={[TR1[1] - 0.05, W(5, "apertou"), AR23, LANTERNA, VOLTA100, TR2[1] - 0.05]} />
      {fim && <CapaTitulo t1={999} top={160} linhas={[{ txt: "E SE FOSSE VOCÊ?", tam: 110, cor: COR.amarelo }, { txt: "💭 IMAGINA SÓ", tam: 80 }]} />}

      {tl.cenas.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.09} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
