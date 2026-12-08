import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-35-mae-dona-do-minecraft-mxejufqo/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, Pia3D, Poeira, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Cadeado3D, Caderno3D, Cama3D, Poof3D, Relogio3D, Zumbi3D } from "./Objetos3D";
import { PilhaPratos3D } from "./EscolaInterior3D";
import { CapaTitulo, Estouro2D, LuzVivo, Rastro3D, Velocidade2D } from "./KitVivo";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #35: "E se a sua MÃE fosse a DONA do Minecraft? ⛏️" — formato B (mãe no controle de universo conhecido, como o
// Roblox do #02, 2º mais visto). Mundo de blocos genérico (marca só na fala/título, nada desenhado), a mãe gigante atrás dos
// morros, uma regra nova por cena (HUD "REGRA Nº N"), virada "E aí… modo criativo", ela tira o voo, "desliga esse jogo!" →
// tela desliga → volta ao close da abertura (loop).

const PASTA = "videos/imagina-so-35-mae-dona-do-minecraft-mxejufqo/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number; camisaCor?: string; calcaCor?: string;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; noite?: number; sol?: number; mae?: Ator | null };

// ── marcos ───────────────────────────────────────────────────────────────
const DONA = W(0, "dona"), REGRA = W(0, "regra"), DORMIR = W(0, "dormir"), OITO0 = W(0, "8");
const SOL = W(1, "sol"), ARRUMAR = W(1, "arrumar"), CAMA = W(1, "cama");
const CREEPER = W(2, "creeper"), GRITOU2 = W(2, "gritou"), PE = W(2, "pé"), FUGIU = W(2, "fugiu");
const DIAMANTE = W(3, "diamante"), DEVER = W(3, "dever");
const LAVA = W(4, "lava"), SAI = W(4, "sai"), QUENTE = W(4, "quente");
const MANSAO = W(5, "mansão"), QUARTO = W(5, "quarto"), TIA = W(5, "tia");
const ZUMBIS = W(6, "zumbis"), LOUCA = W(6, "louça");
const CRIATIVO = W(7, "criativo"), VOANDO = W(7, "voando");
const TIROU = W(8, "tirou"), CAIU = W(8, "caiu"), TERRA = W(8, "terra");
const OITO9 = W(9, "oito"), GRITOU9 = W(9, "gritou"), DESLIGA = W(9, "desliga"), JOGO = W(9, "jogo");
// "desliga esse jogo!" → a tela desliga (fecha numa linha) → volta ao close da abertura e corta: loop
const LOOP0 = JOGO + 0.65;
export const MAE_MINECRAFT_DUR = LOOP0 + 0.7;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const DE_PE = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "feliz", ...extra });
const rnd = (i: number) => { const s = Math.sin(i * 12.9898 + 7.3) * 43758.5453; return s - Math.floor(s); };

// ── posições ─────────────────────────────────────────────────────────────
const FILHO: V3 = [0, 0, 1];
const MG: V3 = [0, -1.2, -20]; // mãe gigante atrás dos morros
const MGE = 5.5;
const BAU: V3 = [1.6, 0, -0.4];
const LAVA_P: V3 = [1.4, 0, -1.0];
const MANSAO_P: V3 = [2.6, 0, -3.2];

// ── mundo de blocos ──────────────────────────────────────────────────────
const VERDES = ["#5ad35a", "#4cc24c", "#66dd5f", "#52c955"];
const MORROS: V3[] = [];
[[-12, -11, 3], [-10, -11, 4], [-8, -12, 2], [-6, -11, 3], [-4, -12, 2], [4, -12, 2], [6, -11, 3], [8, -12, 4], [10, -11, 3], [12, -12, 2],
  [-11, -9, 1], [9, -9, 1], [-7, -9, 1]].forEach(([x, z, h]) => { for (let y = 0; y < h; y++) MORROS.push([x, y * 2 + 1, z]); });
const ARVORES: V3[] = [[-7, 0, -5], [-4.5, 0, -7], [7.5, 0, -6], [-9, 0, -1], [9, 0, 0]];

const Arvore: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Caixa p={[0, 1.5, 0]} s={[0.8, 3, 0.8]} cor="#8a5a33" contorno={0.04} />
    <Caixa p={[0, 3.6, 0]} s={[2.6, 1.8, 2.6]} cor="#2fae4a" contorno={0.05} />
    <Caixa p={[0, 4.8, 0]} s={[1.6, 1.0, 1.6]} cor="#36c454" contorno={0.04} />
  </group>
);
const MundoBlocos3D: React.FC<{ t: number; noite: number; sol: number }> = ({ t, noite, sol }) => (
  <group>
    {Array.from({ length: 15 }, (_, i) => Array.from({ length: 11 }, (_, j) => {
      const x = -14 + i * 2, z = -14 + j * 2;
      return <Caixa key={`${i}_${j}`} p={[x, -1, z]} s={[2, 2, 2]} cor={VERDES[(i * 7 + j * 3) % 4]} contorno={0.03} />;
    }))}
    {/* faixa de terra na borda da frente */}
    {Array.from({ length: 15 }, (_, i) => <Caixa key={`d${i}`} p={[-14 + i * 2, -1.6, 7.05]} s={[2, 1.2, 0.1]} cor="#9b6a3c" contorno={0.02} sombra={false} />)}
    {MORROS.map((p, i) => <Caixa key={`m${i}`} p={p} s={[2, 2, 2]} cor={p[1] > 4 ? "#7f8a99" : VERDES[i % 4]} contorno={0.04} />)}
    {ARVORES.map((p, i) => <Arvore key={i} p={p} />)}
    {/* sol (ou lua) de bloco */}
    <Caixa p={[-7, -2 + sol * 15, -22]} s={[3, 3, 0.5]} cor={noite > 0.5 ? "#f2f2ff" : "#ffd23f"} contorno={0.06} brilho={noite > 0.5 ? "#e0e0ff" : "#ffb000"} forca={1.2} sombra={false} />
    {[[-6, 13, -20], [6, 15, -21], [12, 12, -19]].map(([x, y, z], i) => (
      <Caixa key={`n${i}`} p={[x + ((t * 0.5 + i * 3) % 6), y, z]} s={[4, 1, 2]} cor="#ffffff" contorno={0.05} sombra={false} opacidade={1 - noite * 0.6} />
    ))}
  </group>
);

/** Monstro-bomba verde (genérico): corpo de bloco, pavio aceso, cara de bravo; `limpa` = esfrega o pé. */
const Bomba3D: React.FC<{ t: number; pos: V3; rotY?: number; limpa?: number; corre?: number; susto?: boolean }> = ({ t, pos, rotY = 0, limpa = 0, corre = 0, susto = false }) => {
  const passo = corre > 0 ? Math.sin(t * 22) * 0.6 : 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]].map(([x, z], i) => (
        <group key={i} position={[x, 0.45, z]} rotation={[i === 1 ? -limpa * (0.8 + 0.4 * Math.sin(t * 20)) : (i % 2 ? passo : -passo), 0, 0]}>
          <Caixa p={[0, -0.22, 0]} s={[0.36, 0.45, 0.36]} cor="#3f9a3f" contorno={0.03} />
        </group>
      ))}
      <Caixa p={[0, 1.25, 0]} s={[0.9, 1.3, 0.8]} cor="#5cc55c" contorno={0.045} />
      {Array.from({ length: 6 }, (_, i) => <Caixa key={i} p={[-0.3 + (i % 3) * 0.3, 0.85 + Math.floor(i / 3) * 0.5, 0.41]} s={[0.16, 0.16, 0.02]} cor="#46a846" contorno={0} sombra={false} />)}
      <group position={[0, 2.35, 0.05]}>
        <Caixa s={[1.05, 0.95, 0.95]} cor="#6ed66e" contorno={0.045} />
        {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.24, 0.08, 0.49]} s={[0.24, susto ? 0.3 : 0.22, 0.03]} cor="#ffffff" contorno={0.015} sombra={false} />)}
        {[-1, 1].map((l) => <Caixa key={`p${l}`} p={[l * 0.22, 0.06, 0.51]} s={[0.1, 0.12, 0.02]} cor="#1b1b22" contorno={0} sombra={false} />)}
        {[-1, 1].map((l) => <Caixa key={`s${l}`} p={[l * 0.24, 0.3, 0.5]} s={[0.3, 0.06, 0.02]} cor="#1f5a1f" contorno={0} rot={[0, 0, susto ? -l * 0.3 : l * 0.35]} sombra={false} />)}
        <Caixa p={[0, -0.22, 0.5]} s={[susto ? 0.2 : 0.36, susto ? 0.18 : 0.06, 0.02]} cor="#1b1b22" contorno={0} sombra={false} />
        <Caixa p={[0, 0.62, 0]} s={[0.08, 0.35, 0.08]} cor="#8a5a33" contorno={0.015} />
        <Caixa p={[0, 0.84 + Math.sin(t * 30) * 0.03, 0]} s={[0.16, 0.16, 0.16]} cor="#ffd23f" contorno={0} brilho="#ff8a3d" forca={2} sombra={false} />
      </group>
    </group>
  );
};

/** Gema azul brilhante. */
const Gema3D: React.FC<{ t: number; pos: V3; esc?: number }> = ({ t, pos, esc = 1 }) => (
  <group position={[pos[0], pos[1] + Math.sin(t * 3) * 0.1, pos[2]]} rotation={[0, t * 1.5, 0]} scale={esc}>
    <mesh castShadow><octahedronGeometry args={[0.45, 0]} /><meshToonMaterial color="#5ff2ff" emissive="#2fd8ff" emissiveIntensity={0.7} /></mesh>
    <mesh scale={1.12}><octahedronGeometry args={[0.45, 0]} /><meshBasicMaterial color="#1b1b22" side={1} /></mesh>
  </group>
);

/** Baú de madeira; `abre` levanta a tampa. */
const Bau3D: React.FC<{ pos: V3; abre?: number; sacode?: number; t: number }> = ({ pos, abre = 0, sacode = 0, t }) => (
  <group position={pos} rotation={[0, 0, Math.sin(t * 40) * 0.04 * sacode]}>
    <Caixa p={[0, 0.5, 0]} s={[1.6, 1.0, 1.1]} cor="#a8703c" contorno={0.04} />
    <group position={[0, 1.0, -0.55]} rotation={[-abre * 1.6, 0, 0]}>
      <Caixa p={[0, 0.2, 0.55]} s={[1.65, 0.4, 1.15]} cor="#c0844a" contorno={0.04} />
    </group>
    <Caixa p={[0, 0.98, 0.57]} s={[1.7, 0.12, 0.05]} cor="#6b4422" contorno={0} sombra={false} />
  </group>
);

/** Poça de lava borbulhando. */
const Lava3D: React.FC<{ t: number; pos: V3 }> = ({ t, pos }) => (
  <group position={pos}>
    {Array.from({ length: 9 }, (_, i) => {
      const x = (i % 3) * 1.2 - 1.2, z = Math.floor(i / 3) * 1.2 - 1.2;
      const c = i % 2 ? "#ff8a3d" : "#ff5a1f";
      return <Caixa key={i} p={[x, 0.03 + Math.sin(t * 3 + i) * 0.02, z]} s={[1.2, 0.08, 1.2]} cor={c} contorno={0} brilho={c} forca={1.2} sombra={false} />;
    })}
    {Array.from({ length: 5 }, (_, i) => {
      const f = (t * 0.9 + rnd(i)) % 1;
      return <Caixa key={`b${i}`} p={[(rnd(i + 3) - 0.5) * 3, 0.1 + f * 0.6, (rnd(i + 5) - 0.5) * 3]} s={[0.22, 0.22, 0.22]} cor="#ffd23f" contorno={0} brilho="#ffd23f" forca={1.5} sombra={false} opacidade={1 - f} />;
    })}
    {/* placa de madeira */}
    <Caixa p={[-2.3, 0.8, 0.6]} s={[0.15, 1.6, 0.15]} cor="#8a5a33" contorno={0.02} />
    <Caixa p={[-2.3, 1.7, 0.6]} s={[1.5, 0.8, 0.12]} cor="#d49b61" contorno={0.03} />
    <pointLight position={[0, 1.2, 0]} intensity={5} distance={7} color="#ff7a2e" />
  </group>
);

/** Mansão de blocos; `tia` 0..1 faz brotar o quarto rosa da tia em cima. */
const Mansao3D: React.FC<{ pos: V3; tia: number }> = ({ pos, tia }) => (
  <group position={pos}>
    <Caixa p={[0, 1.5, 0]} s={[5, 3, 3]} cor="#f2ead8" contorno={0.05} />
    <Caixa p={[0, 3.25, 0]} s={[5.4, 0.5, 3.4]} cor="#c0392b" contorno={0.05} />
    <Caixa p={[0, 1.0, 1.52]} s={[1.0, 2.0, 0.06]} cor="#8a5a33" contorno={0.03} />
    {[-1.7, 1.7].map((x) => <Caixa key={x} p={[x, 1.9, 1.52]} s={[1.0, 0.9, 0.06]} cor="#7fd3ff" contorno={0.03} brilho="#bfe9ff" forca={0.3} />)}
    {[-2.5, 2.5].map((x) => <Caixa key={`t${x}`} p={[x, 2.2, 1.5]} s={[0.6, 4.4, 0.6]} cor="#d8c3a0" contorno={0.04} />)}
    {tia > 0 && (
      <group position={[-1.2, 3.5, 0.3]} scale={[tia, tia, tia]}>
        <Caixa p={[0, 1.0, 0]} s={[2.2, 2.0, 2.0]} cor="#ff8fc4" contorno={0.05} />
        <Caixa p={[0, 2.15, 0]} s={[2.5, 0.3, 2.3]} cor="#ff5fa2" contorno={0.04} />
        <Caixa p={[0, 1.1, 1.02]} s={[1.0, 0.8, 0.05]} cor="#7fd3ff" contorno={0.025} />
      </group>
    )}
  </group>
);

/** Prato na mão do zumbi (com espuma). */
const Prato = (t: number, i: number) => (
  <group position={[0, 1.85 + Math.sin(t * 9 + i) * 0.08, 0.85]} rotation={[0.3, Math.sin(t * 12 + i) * 0.5, 0]}>
    <Caixa s={[0.8, 0.06, 0.8]} cor="#ffffff" contorno={0.02} />
    <Caixa p={[0.2, 0.08, 0.1]} s={[0.25, 0.12, 0.25]} cor="#e6f6ff" contorno={0} sombra={false} />
  </group>
);

// ── estado ───────────────────────────────────────────────────────────────
const MAE_CLOSE = (t: number, dist = 3.6) => closeRosto(MG, { esc: MGE, rotY: 0, dist, alto: -0.2 });
const maeG = (extra: Partial<Ator> = {}): Ator => ({ pos: MG, rotY: 0, esc: MGE, coroa: true, expr: "furiosa", ...extra });
const LARGO = (t: number, a: number, b: number): Plano => ({ pos: lerp3([0.5, 5.2, 13.5], [0.4, 4.8, 12.0], prog(t, a, b)), alvo: [0, 6.0, -6], fov: 60 });

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  if (k === 0) {
    // close da mãe gigante, cara nova a cada ~0,7 s; no "dona" abre: ela atrás dos morros e você lá embaixo; "Regra nº 1" dedo em pé
    const e = exprSeq(t, [[0, "furiosa"], [0.7, "orgulhosa"], [1.4, "maniaca"], [REGRA - 0.1, "desconfiada"], [OITO0 - 0.1, "furiosa"]]);
    const aberto = t >= DONA - 0.1 && t < REGRA - 0.1;
    const dedo = t >= REGRA - 0.1;
    return {
      cam: aberto ? LARGO(t, DONA, REGRA) : MAE_CLOSE(t, t < 0.7 ? 3.4 : dedo ? 4.6 : 3.9),
      mae: maeG({ expr: e, bracoD: dedo ? [-2.9, 0.25] : [-0.4, 0.3], bracoE: aberto ? [-2.6, -0.6] : [-0.2, -0.3],
        boca: t >= OITO0 - 0.1 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 16)) : 0 }),
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: "choque", cabeca: [-0.5, 0] }) }],
      objs: dedo ? <group position={[MG[0] - 2.4 * MGE * 0.55, MG[1] + 3.0 * MGE, MG[2] + 1.6]}><Relogio3D h={8} esc={1.1} /></group> : null,
    };
  }

  if (k === 1) {
    // noite; você arruma a cama em turbo e o sol nasce
    const turbo = t >= ARRUMAR - 0.1 && t < CAMA + 0.2 ? Math.sin(t * 45) * 0.6 : 0;
    const nasce = prog(t, CAMA - 0.05, S[2] - 0.1);
    return {
      noite: 1 - nasce, sol: nasce,
      cam: { pos: lerp3([2.6, 3.0, 7.4], [2.2, 3.6, 8.2], prog(t, S[1], S[2])), alvo: [-0.6, 2.2 + nasce * 2.0, -2] },
      atores: [{ tipo: "filho", a: DE_PE([1.2, 0, 0.8], -0.7, { expr: t >= CAMA ? "orgulhosa" : t >= ARRUMAR ? "maniaca" : "sono",
        bracoD: [-1.3 + turbo, 0.3], bracoE: [-1.3 - turbo, -0.3] }) }],
      objs: <Cama3D pos={[-1.2, 0, 0]} />,
    };
  }

  if (k === 2) {
    // o monstro-bomba chega; a mãe gigante grita "limpa esse pé!"; ele limpa e foge
    const chega = prog(t, CREEPER - 0.3, GRITOU2);
    const foge = prog(t, FUGIU - 0.1, FUGIU + 0.6);
    const bPos: V3 = foge > 0 ? lerp3([1.4, 0, 0.6], [11, 0, 3], foge) : lerp3([5.5, 0, -1.5], [1.4, 0, 0.6], chega);
    const close = t >= GRITOU2 - 0.05 && t < PE + 0.35;
    if (close) {
      return { cam: MAE_CLOSE(t, 3.5), atores: [],
        mae: maeG({ expr: "furiosa", boca: 0.6 + 0.4 * Math.abs(Math.sin(t * 16)), bracoD: [-1.9, 0.3], olhos: t >= PE ? 0.8 : 0 }) };
    }
    return {
      cam: t < FUGIU - 0.1 ? { pos: [-1.6, 2.6, 7.2], alvo: [0.9, 1.6, 0.4] } : { pos: [-1.2, 3.0, 8.4], alvo: [2.6, 1.6, 0.8] },
      atores: [{ tipo: "filho", a: DE_PE([-0.8, 0, 1.0], 0.6, { expr: t >= FUGIU ? "orgulhosa" : "choque", suor: t < FUGIU ? 0.8 : 0, bracoE: [-0.6, -0.5], bracoD: [-0.6, 0.5] }) }],
      objs: <Bomba3D t={t} pos={bPos} rotY={foge > 0 ? PI / 2 + 0.3 : -PI / 2 - 0.3} limpa={t >= PE + 0.35 && foge === 0 ? 1 : 0} corre={foge > 0 || chega < 1 ? 1 : 0} susto={t >= PE} />,
    };
  }

  if (k === 3) {
    // o baú com o diamante está trancado; só abre com o dever de casa
    const dever = t >= DEVER - 0.05;
    const abre = prog(t, DEVER + 0.3, DEVER + 0.7);
    return {
      cam: dever ? { pos: [-0.4, 2.8, 5.8], alvo: [0.8, 1.5, -0.2] } : { pos: lerp3([2.6, 2.4, 4.4], [2.2, 2.2, 3.8], prog(t, S[3], DEVER)), alvo: [BAU[0], 1.0, BAU[2]] },
      atores: [{ tipo: "filho", a: DE_PE([-0.3, 0, 0.8], 0.6, { expr: dever ? (abre > 0.5 ? "apaixonada" : "choque") : "maniaca", suor: dever ? 0 : 0.6,
        bracoD: dever ? [-1.5, 0.2] : [-1.4 + Math.sin(t * 30) * 0.3, 0.3], segura: dever ? <Caderno3D pos={[0, -0.1, 0.15]} rot={[1.3, 0, 0]} esc={0.9} escrita={rampa(t, DEVER, DEVER + 0.8)} /> : undefined }) }],
      objs: (
        <>
          <Bau3D t={t} pos={BAU} abre={abre} sacode={dever ? 0 : 1} />
          {abre < 0.5 && <Cadeado3D pos={[BAU[0], 0.75, BAU[2] + 0.62]} esc={0.35} />}
          {abre > 0 && <Gema3D t={t} pos={[BAU[0], 1.3 + abre * 0.9, BAU[2]]} esc={0.9 + abre * 0.3} />}
          {abre > 0.5 && <Brilhos t={t} pos={[BAU[0], 2.3, BAU[2]]} raio={0.8} n={8} />}
        </>
      ),
    };
  }

  if (k === 4) {
    // a lava virou "chão quente" — você na beirada, ela grita "sai daí!", você pula de volta
    const pula = prog(t, SAI - 0.05, SAI + 0.45);
    const pos: V3 = lerp3([-0.4, 0, 0.6], [-1.6, 0, 2.0], pula);
    pos[1] = Math.sin(pula * PI) * 1.4;
    return {
      cam: { pos: lerp3([3.6, 3.4, 6.0], [3.2, 3.2, 5.4], prog(t, S[4], S[5])), alvo: [0.4, 1.0, -0.6] },
      atores: [{ tipo: "filho", a: DE_PE(pos, t < SAI ? -0.6 : 0.4, { expr: t >= SAI ? "choque" : "orgulhosa", suor: t >= SAI ? 1 : 0,
        bracoE: t >= SAI ? [-2.6, -0.6] : [0, -0.15], bracoD: t >= SAI ? [-2.6, 0.6] : [0, 0.15], pernaE: pula > 0 && pula < 1 ? 0.5 : 0, pernaD: pula > 0 && pula < 1 ? -0.5 : 0 }) }],
      objs: <Lava3D t={t} pos={LAVA_P} />,
    };
  }

  if (k === 5) {
    // a mansão que você construiu… e o quarto da tia brota no telhado
    const tia = rampa(t, QUARTO - 0.15, QUARTO + 0.25);
    const tiaAcena = t >= TIA - 0.1;
    return {
      cam: t < QUARTO - 0.2 ? { pos: [-1.0, 2.6, 7.6], alvo: [1.4, 2.2, -1.6] } : { pos: lerp3([-1.4, 4.2, 9.6], [-1.6, 4.6, 10.6], prog(t, QUARTO, S[6])), alvo: [1.6, 3.6, -2.4] },
      atores: [
        { tipo: "filho", a: DE_PE([-0.6, 0, 1.4], 0.25, { expr: t >= TIA ? "choque" : "orgulhosa", bracoE: t < QUARTO ? [-2.7, -0.4] : [0, -0.2], bracoD: t < QUARTO ? [-2.7, 0.4] : [-1.0, 0.4] }) },
        ...(tia > 0.6 ? [{ tipo: "mae" as Tipo, a: DE_PE([MANSAO_P[0] - 1.2, 3.5 + 0.0, MANSAO_P[2] + 1.6], 0, { esc: 0.75, expr: "orgulhosa", camisaCor: "#7b4bd6", calcaCor: "#4b2a9a",
          bracoD: tiaAcena ? [-2.8, 0.3 + Math.sin(t * 12) * 0.3] : [0, 0.12] }) }] : []),
      ],
      objs: <><Mansao3D pos={MANSAO_P} tia={tia} /><Poof3D t={t} t0={QUARTO - 0.1} pos={[MANSAO_P[0] - 1.2, 4.6, MANSAO_P[2]]} /></>,
    };
  }

  if (k === 6) {
    // os zumbis lavando a louça (de cara triste)
    return {
      cam: { pos: lerp3([0.4, 3.0, 7.4], [0.3, 2.7, 6.4], prog(t, S[6], S[7])), alvo: [0, 1.6, -0.4] },
      atores: [],
      objs: (
        <>
          <group position={[0, 0, -1.8]} rotation={[0, PI / 2, 0]}><Pia3D t={t} pratos={10} /></group>
          {[-2.0, 0, 2.0].map((x, i) => (
            <group key={x}>
              <Zumbi3D t={t + i} pos={[x, 0, -0.4]} rotY={0} passo={0.15} />
              <group position={[x, 0, -0.4]}>{Prato(t, i)}</group>
            </group>
          ))}
          <PilhaPratos3D pos={[-3.6, 0, -1.2]} quantidade={Math.round(rampa(t, ZUMBIS, LOUCA + 0.4, 8, 28))} esc={1.1} />
          <PilhaPratos3D pos={[3.6, 0, -1.2]} quantidade={Math.round(rampa(t, ZUMBIS, LOUCA + 0.4, 6, 24))} esc={1.1} />
          {t >= LOUCA - 0.2 && <Brilhos t={t} pos={[0, 2.4, 0.2]} raio={2.2} n={10} cor="#e6f6ff" />}
        </>
      ),
    };
  }

  if (k === 7) {
    // "E aí… modo criativo" — você sai voando
    const voa = prog(t, VOANDO - 0.25, S[8] + 0.1);
    const y = 0.3 + voa * 6.5;
    return {
      cam: { pos: [1.8, 2.6 + voa * 4.5, 8.0 - voa * 1.5], alvo: [0, 2.2 + voa * 6.0, 0.8] },
      atores: [{ tipo: "filho", a: DE_PE([0, t >= CRIATIVO - 0.1 ? y : 0, 1], 0, { expr: t >= VOANDO ? "orgulhosa" : "maniaca",
        bracoE: [-3.0, -0.4], bracoD: [-3.0, 0.4], pernaE: voa > 0 ? 0.25 : 0, pernaD: voa > 0 ? -0.15 : 0 }) }],
      objs: t >= CRIATIVO - 0.1 ? <Brilhos t={t} pos={[0, y + 1.5, 1]} raio={1.3} n={10} /> : null,
    };
  }

  if (k === 8) {
    // ela tirou o seu voo (dedo gigante) → você cai de cara na terra
    const tira = t >= TIROU - 0.1;
    const cai = prog(t, CAIU - 0.15, TERRA);
    const yC = 6.8 * (1 - cai * cai);
    const noChao = t >= TERRA;
    if (t < CAIU - 0.15) {
      return { cam: MAE_CLOSE(t, 4.4), atores: [],
        mae: maeG({ expr: tira ? "maniaca" : "desconfiada", bracoD: tira ? [-1.7, 0.1] : [-0.4, 0.3], boca: tira && t < TIROU + 0.4 ? 0.5 : 0 }) };
    }
    return {
      cam: noChao ? { pos: [1.8, 2.0, 5.0], alvo: [0, 0.6, 0.6] } : { pos: [1.8, 2.6 + yC * 0.6, 8.0], alvo: [0, 0.9 + yC, 0.8] },
      atores: [{ tipo: "filho", a: DE_PE([0, noChao ? 0.45 : yC, 1], 0, { expr: noChao ? "tonta" : "choque",
        rot: noChao ? [PI / 2 - 0.05, 0, 0] : [cai * 0.8, 0, 0], bracoE: [-3.0, -0.6], bracoD: [-3.0, 0.6] }) }],
      objs: <><Poeira t={t} t0={TERRA} pos={[0, 0, 1.6]} /><Poof3D t={t} t0={TERRA} pos={[0, 0.6, 1.8]} /></>,
    };
  }

  // 9: "Oito horas. Ela gritou: desliga esse jogo!" — anoitece de vez, close da mãe gigante gritando
  const anoitece = prog(t, OITO9 - 0.1, GRITOU9);
  return {
    noite: anoitece, sol: 1 - anoitece,
    cam: MAE_CLOSE(t, t >= DESLIGA ? 3.4 : 4.4),
    atores: [],
    mae: maeG({ expr: t >= GRITOU9 ? "furiosa" : "desconfiada", olhos: t >= DESLIGA ? 0.8 : 0, bracoD: t >= DESLIGA ? [-2.9, 0.25] : [-0.4, 0.3],
      boca: t >= GRITOU9 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 16)) : 0 }),
    objs: t < GRITOU9 ? <group position={[MG[0] - 2.4 * MGE * 0.55, MG[1] + 3.0 * MGE, MG[2] + 1.6]}><Relogio3D h={8} esc={1.1} /></group> : null,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.esc ?? 1}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} seguraE={a.seguraE} boca={a.boca} coroa={a.coroa}
      suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} camisaCor={a.camisaCor} calcaCor={a.calcaCor} />
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.35, 0.1], [DONA, 0.4, 0.12], [OITO0, 0.3, 0.08], [CAMA, 0.3, 0.06], [GRITOU2, 0.4, 0.12],
  [PE, 0.3, 0.1], [SAI, 0.3, 0.08], [QUARTO, 0.3, 0.08], [TIROU, 0.3, 0.08], [TERRA, 0.5, 0.2], [DESLIGA, 0.4, 0.14]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  const noite = e.noite ?? 0;
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const rastro = (x: number) => { const a = estado(x).atores[0]; return a ? <Personagem a={a.a} tipo={a.tipo} /> : null; };
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <LuzVivo forca={1 - noite * 0.55} ciano={noite > 0.5 ? "#6f7bff" : "#4fd8ff"} />
      <MundoBlocos3D t={t} noite={noite} sol={e.sol ?? 1} />
      {e.mae && <Personagem a={e.mae} tipo="mae" />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
      {k === 7 && t >= VOANDO - 0.25 && <Rastro3D t={t} quadro={rastro} n={3} passo={0.06} />}
      {k === 8 && t >= CAIU - 0.15 && t < TERRA && <Rastro3D t={t} quadro={rastro} n={3} passo={0.05} />}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Regra de cada cena: [início, número, texto]. A da cena 7 (modo criativo) é sua, não dela. */
const REGRAS: [number, number, string][] = [
  [REGRA - 0.1, 1, "DORMIR ÀS 8 😴"], [SOL - 0.1, 2, "SOL SÓ COM CAMA ARRUMADA ☀️"], [GRITOU2, 3, "PÉ LIMPO, MONSTRO! 🦶"],
  [DIAMANTE - 0.1, 4, "DIAMANTE SÓ DEPOIS DO DEVER 📚"], [LAVA - 0.1, 5, "LAVA = CHÃO QUENTE 🔥"], [QUARTO - 0.1, 6, "QUARTO PRA TIA 🏠"],
  [ZUMBIS - 0.1, 7, "ZUMBI LAVA A LOUÇA 🍽"], [TIROU - 0.1, 8, "PROIBIDO VOAR 🚫"], [OITO9 - 0.1, 9, "8 HORAS: DESLIGA! 📴"],
];
const regraDe = (t: number) => (t >= LOOP0 || t < REGRAS[0][0] ? null : REGRAS.filter(([t0]) => t >= t0).pop()!);

/** HUD "📜 REGRA Nº N" no alto o vídeo todo + faixa com o texto da regra. */
const HudRegra: React.FC<{ capa: boolean }> = ({ capa }) => {
  const { t, fps } = useT();
  const r = regraDe(t);
  const n = r ? r[1] : 0;
  const pop = r ? 1 + 0.3 * (1 - Math.min(1, mola(t, r[0], fps, 9, 300))) : 1;
  const entra = r ? mola(t, r[0], fps, 10, 240) : 0;
  const criativo = t >= S[7] - 0.04 && t < TIROU - 0.1;
  return (
    <>
      {(n > 0 || criativo) && <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `scale(${pop})` }}>
        <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 76, background: criativo ? "#5ad35a" : COR.amarelo }}>
          {criativo ? "✨ MODO CRIATIVO" : `📜 REGRA Nº ${n}`}
        </span>
      </div>}
      {r && !capa && !criativo && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 290, textAlign: "center", transform: `scale(${0.4 + 0.6 * entra}) rotate(-3deg)` }}>
          <span style={{ ...cartao, display: "inline-block", padding: "10px 30px", fontSize: 58, lineHeight: 1.1, background: "#ffffff" }}>{r[2]}</span>
        </div>
      )}
    </>
  );
};

/** Céu: dia ↔ noite. */
const ceu = (noite: number) => noite > 0.02
  ? `linear-gradient(180deg, rgba(20,16,60,${noite}) 0%, rgba(60,40,140,${noite}) 70%), linear-gradient(180deg, #2fa8ff 0%, #8fdcff 65%, #d6f4ff 100%)`
  : "linear-gradient(180deg, #2fa8ff 0%, #8fdcff 65%, #d6f4ff 100%)";

/** "Desliga esse jogo!": a tela fecha numa linha branca (TV antiga) antes do loop. */
const Desliga: React.FC = () => {
  const { t } = useT();
  if (t < DESLIGA + 0.15 || t >= LOOP0) return null;
  const k = prog(t, DESLIGA + 0.15, LOOP0 - 0.15);
  const h = (1 - k) * 50;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${50 - h}%`, background: "#0b0b12" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${50 - h}%`, background: "#0b0b12" }} />
      {k > 0.85 && <div style={{ position: "absolute", left: `${(k - 0.85) * 300}%`, right: `${(k - 0.85) * 300}%`, top: "49.6%", height: 10, background: "#ffffff", boxShadow: "0 0 30px #fff" }} />}
    </AbsoluteFill>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: PE, t1: FUGIU - 0.1, txt: "LIMPA ESSE PÉ!", cor: COR.vermelho, corTxt: "#ffffff", tam: 130 },
  { t0: TERRA, t1: S[9] - 0.05, txt: "PLOFT!", cor: "#9b6a3c", tam: 200 },
];
const BANNERS: Banner[] = [
  { t0: SAI, t1: S[5], txt: "🔥 SAI DAÍ!", y: 470, tam: 120, cor: "#ff8a3d" },
  { t0: TIA, t1: S[6], txt: "👵 OI, SOBRINHO!", y: 470, tam: 90, cor: "#ff8fc4" },
];
const emEst = (x: number) => EST.some((b) => x >= b.t0 - 0.2 && x < b.t1);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !emEst(c.t)).map((c) => ({ ...c, dur: 1.3 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "whoosh", v: 0.45 }, { t: 0.05, s: "impacto", v: 0.35 }, { t: DONA, s: "grave", v: 0.5 }, { t: DONA, s: "aura", v: 0.35 },
  { t: REGRA - 0.1, s: "martelo", v: 0.4 }, { t: OITO0, s: "alarme", v: 0.3 },
  { t: SOL - 0.1, s: "grilo", v: 0.35 }, ...Array.from({ length: 6 }).map((_, i) => ({ t: ARRUMAR + i * 0.12, s: "tecla", v: 0.3 })), { t: CAMA, s: "plim", v: 0.5 },
  { t: CREEPER - 0.3, s: "risco", v: 0.4 }, { t: GRITOU2, s: "grave", v: 0.5 }, { t: PE, s: "impacto", v: 0.45 }, { t: FUGIU, s: "whoosh", v: 0.5 },
  { t: DIAMANTE - 0.1, s: "erro", v: 0.35 }, { t: DEVER, s: "pop", v: 0.45 }, { t: DEVER + 0.4, s: "plim", v: 0.55 },
  { t: LAVA - 0.1, s: "fogo", v: 0.45 }, { t: SAI, s: "whoosh", v: 0.45 },
  { t: MANSAO, s: "aura", v: 0.35 }, { t: QUARTO - 0.1, s: "pop", v: 0.55 }, { t: TIA, s: "piu", v: 0.4 },
  { t: ZUMBIS - 0.1, s: "grave", v: 0.35 }, { t: LOUCA, s: "plim", v: 0.35 },
  { t: CRIATIVO, s: "aura", v: 0.45 }, { t: VOANDO - 0.2, s: "whoosh", v: 0.55 },
  { t: TIROU - 0.1, s: "erro", v: 0.45 }, { t: CAIU - 0.15, s: "whoosh", v: 0.5 }, { t: TERRA, s: "impacto", v: 0.65 },
  { t: OITO9, s: "alarme", v: 0.4 }, { t: GRITOU9, s: "grave", v: 0.45 }, { t: DESLIGA + 0.15, s: "risco", v: 0.5 }, { t: LOOP0, s: "whoosh", v: 0.45 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoMaeMinecraft3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: ceu(e.noite ?? 0) }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {!loop && <>
        <Velocidade2D t0={ARRUMAR - 0.1} t1={CAMA + 0.2} cx={40} cy={45} />
        <Velocidade2D t0={FUGIU - 0.1} t1={S[3] - 0.05} cx={70} cy={50} />
        <Velocidade2D t0={VOANDO - 0.25} t1={S[8]} cx={50} cy={30} />
        <Velocidade2D t0={CAIU - 0.15} t1={TERRA} cx={50} cy={60} />
      </>}
      <Marca3D />
      <HudRegra capa={capa} />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={290} linhas={[{ txt: "E SE A SUA MÃE", tam: 88 }, { txt: "FOSSE DONA DO", tam: 100 }, { txt: "MINECRAFT? ⛏️", tam: 128, cor: COR.amarelo }]} />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={420} />)}
      {!loop && BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      {(e.noite ?? 0) > 0.02 && !loop && <AbsoluteFill style={{ background: `rgba(14,10,50,${0.5 * (e.noite ?? 0)})` }} />}
      <Desliga />
      <Flash picos={[DONA, CAMA, DEVER + 0.4, TERRA]} />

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
