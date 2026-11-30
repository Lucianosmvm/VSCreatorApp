import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-18-natal-todo-dia-mx33u2wk/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, Mundo3D, Pia3D, tremor } from "./Bloco3D";
import { ArvoreNatal3D, BolaNatal3D, Bolo3D, Celular3D, Meia3D, Mesa3D, Panetone3D, PiscaPisca3D, Poof3D, Presente3D, Sofa3D, Xicara3D } from "./Objetos3D";
import { Faixa3D, Flash, Legenda3D, Marca3D, montarFala, type Banner } from "./Camada2D";

// Imagina Só #18: "E se o Natal fosse todo dia?" — a mãe organiza tudo (diretrizes de retenção:
// ~34 s, mãe no controle, piada do pisca-pisca na fala 1). Bola de Natal na câmera no fim (loop).

const PASTA = "videos/imagina-so-18-natal-todo-dia-mx33u2wk/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; gorro?: boolean; noel?: boolean; barba?: number; amassa?: V3; some?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const PISCA = W(0, "pisca-pisca");
const ARVORE = W(1, "árvore"), CAIXAS = W(1, "caixas");
const LOUCA = W(2, "louça");
const MEIA = W(3, "meia"), MEIA2 = W(3, "meia", 1);
const NOEL = W(4, "noel"), DERRETE = W(4, "derrete");
const PANETONE = W(5, "panetone");
const FOTO = W(6, "foto"), TREZENTAS = W(6, "300"), PISCA6 = W(6, "pisca");
const CANCELA = W(7, "cancela"), TRABALHO = W(7, "trabalho");
const DESCOBRE = W(8, "descobre");
const FALTA = W(9, "falta"), COMENTA = W(9, "comenta"), FIM = W(9, "aí") + 0.35;
void FALTA; void COMENTA; void FIM;
// SEM pergunta/CTA no fim (preferência do usuário: a pergunta faz o público passar o vídeo).
// Depois de "sozinha", volta para o quadro inicial (mãe com a tomada, você enrolado, luzes apagadas)
// e corta: o loop recomeça e o pisca-pisca acende — parece que ela ligou o Natal de novo.
const LOOP0 = W(8, "sozinha") + 1.0;
export const NATAL_3D_DUR = LOOP0 + 0.85;
const FALA_SEM_CTA = { ...F, blocos: F.blocos.filter((b) => F.palavras[b[0]].k < 9) };
const LIGA = 0.35; // o pisca-pisca acende já no começo

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const DE_PE = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "feliz", ...extra });
const FILHO: V3 = [0.7, 0, 0];
const ARV: V3 = [-2.4, 0, -2.2];

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; noite?: number; arvore?: number; luzes?: boolean };

const estado = (t: number): Estado => {
  if (t >= LOOP0) return { ...estado(0.05), luzes: false };
  const k = cenaDe(t);

  if (k === 0) {
    // enrolado no pisca-pisca, a mãe liga a tomada
    const ligado = t >= LIGA;
    return {
      noite: 0.45, arvore: 1, luzes: ligado,
      cam: { pos: lerp3([0.4, 2.6, 6.2], [0.5, 2.5, 5.0], prog(t, 0, S[1])), alvo: [0.2, 1.9, -0.2] },
      atores: [
        { tipo: "filho", a: DE_PE(FILHO, -0.2, { expr: "medo", bracoE: [0, -0.04], bracoD: [0, 0.04], cabeca: [0, Math.sin(t * 6) * 0.15] }) },
        { tipo: "mae", a: DE_PE([-1.3, 0, -0.4], 0.6, { coroa: true, expr: "feliz", bracoD: [-1.4, 0.1],
          segura: <Caixa p={[0, 0, 0.2]} s={[0.3, 0.2, 0.15]} cor="#f4f4f4" contorno={0.02} /> }) },
      ],
      objs: (
        <>
          <PiscaPisca3D t={t} pos={[FILHO[0], 0.2, FILHO[2]]} r={0.78} h={2.6} voltas={5} acesa={ligado} />
          <Caixa p={[-0.3, 1.5, -0.3]} s={[1.7, 0.05, 0.05]} rot={[0, 0.3, -0.5]} cor="#2a5a2a" contorno={0} />
        </>
      ),
    };
  }

  if (k === 1) {
    // a árvore se monta sozinha; você carrega a torre de caixas
    const balanca = Math.sin(t * 5) * 0.12;
    return {
      arvore: rampa(t, S[1], ARVORE + 0.5), luzes: true,
      cam: { pos: lerp3([-0.4, 3.4, 9.6], [-0.4, 3.3, 8.6], prog(t, S[1], S[2])), alvo: [-0.6, 2.6, -0.8] },
      atores: [
        { tipo: "filho", a: DE_PE([1.0, 0, 0.2], -0.3, { expr: "medo", rot: [0, 0, balanca * 0.4], bracoE: [-2.8, -0.15], bracoD: [-2.8, 0.15],
          pernaE: Math.sin(t * 8) * 0.2, pernaD: -Math.sin(t * 8) * 0.2 }) },
        { tipo: "mae", a: DE_PE([-0.6, 0, 0.6], 0.3, { coroa: true, bracoD: [-2.0, 0.4] }) },
      ],
      objs: (
        <group position={[1.0, 3.2, 0.2]} rotation={[0, 0, balanca]}>
          {[0, 1, 2, 3, 4].map((i) => <Presente3D key={i} pos={[Math.sin(i * 1.7) * 0.15, i * 0.85, 0]} esc={0.9} cor={["#d62d3a", "#3f8cff", "#5ad35a", "#ffd23f", "#ff5fa2"][i]} />)}
        </group>
      ),
    };
  }

  if (k === 2) {
    // ceia todo dia… e a louça também
    const pia = t >= LOUCA - 0.1;
    const esfrega = Math.sin(t * 18) * 0.25;
    return {
      arvore: 1, luzes: true,
      cam: pia ? { pos: [0.0, 3.4, 6.6], alvo: [-0.6, 2.0, -0.6] } : { pos: lerp3([0.4, 4.6, 6.4], [0.4, 4.4, 5.8], prog(t, S[2], LOUCA)), alvo: [0.2, 1.3, 0.2] },
      atores: pia ? [{ tipo: "filho", a: DE_PE([-1.0, 0, -1.0], 0, { expr: "medo", bracoD: [-1.0, 0.1 + esfrega], bracoE: [-1.0, -0.1 - esfrega] }) }] : [],
      objs: pia ? (
        <group position={[-1.0, 0, 0.15]} rotation={[0, PI / 2, 0]}><Pia3D t={t} pratos={16} /></group>
      ) : (
        <>
          <Mesa3D pos={[0.2, 0, 0.2]} />
          <Bolo3D pos={[-0.5, 1.3, 0.2]} esc={0.55} />
          <Panetone3D pos={[0.4, 1.3, -0.2]} esc={0.55} />
          <Caixa p={[0.9, 1.55, 0.4]} s={[0.8, 0.45, 0.6]} cor="#c97a2a" contorno={0.03} />
          {[[-0.8, 0.7], [0.9, -0.5], [-0.1, 0.7]].map(([x, z], i) => <Caixa key={i} p={[x, 1.33, z]} s={[0.5, 0.04, 0.5]} cor="#ffffff" contorno={0.015} />)}
        </>
      ),
    };
  }

  if (k === 3) {
    // presente? uma meia
    const abre = prog(t, MEIA - 0.4, MEIA);
    const pula = prog(t, MEIA - 0.1, MEIA + 0.4);
    return {
      arvore: 1, luzes: true,
      cam: { pos: lerp3([1.6, 3.2, 8.4], [1.5, 3.1, 7.6], prog(t, S[3], S[4])), alvo: [0.7, 1.9, 0.6] },
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: t >= MEIA ? "medo" : "feliz", bracoE: [-1.2, -0.3], bracoD: [-1.2, 0.3] }) }],
      objs: (
        <>
          <Presente3D pos={[FILHO[0], 0, FILHO[2] + 1.2]} esc={1.1} aberta={abre} />
          {t >= MEIA - 0.1 && <Meia3D pos={[FILHO[0], 1.0 + pula * 1.4, FILHO[2] + 1.2]} rot={[0, t * 2, 0]} esc={1.1} />}
          {t >= MEIA && <Brilhos t={t} pos={[FILHO[0], 2.4, FILHO[2] + 1.2]} raio={0.7} n={6} />}
        </>
      ),
    };
  }

  if (k === 4) {
    // o pai vira Papai Noel e derrete no calor
    const derrete = rampa(t, DERRETE - 0.2, S[5]);
    return {
      arvore: 1, luzes: true,
      cam: { pos: lerp3([0.2, 2.8, 6.4], [0.2, 2.6, 5.6], prog(t, S[4], S[5])), alvo: [0, 2.0, -0.4] },
      atores: [{ tipo: "pai", a: DE_PE([0, 0, -0.4], 0, { noel: t >= NOEL - 0.2, gorro: t >= NOEL - 0.2, barba: t >= NOEL - 0.2 ? 1 : 0,
        expr: t >= DERRETE ? "medo" : "feliz", amassa: [1 + derrete * 0.35, 1 - derrete * 0.4, 1 + derrete * 0.35],
        bracoE: [-2.6 + derrete * 2.2, -0.4], bracoD: [-2.6 + derrete * 2.2, 0.4] }) }],
      objs: (
        <>
          <Poof3D t={t} t0={NOEL - 0.2} pos={[0, -0.2, -0.2]} />
          {t >= DERRETE - 0.2 && [0, 1, 2, 3].map((i) => <Caixa key={i} p={[-0.4 + i * 0.27, 3.0 - ((t * 2.2 + i * 0.3) % 1.6), 0.2]} s={[0.1, 0.16, 0.1]} cor="#7fd3ff" contorno={0} sombra={false} />)}
        </>
      ),
    };
  }

  if (k === 5) {
    // o panetone nunca acaba (e você tira as uvas-passas)
    const ciclo = ((t - S[5]) * 2.2) % 1;
    return {
      arvore: 1, luzes: true,
      cam: { pos: lerp3([1.4, 3.4, 6.6], [1.3, 3.3, 5.8], prog(t, S[5], S[6])), alvo: [0.4, 1.8, 0.2] },
      atores: [{ tipo: "filho", a: DE_PE([0.9, 0, -0.6], -0.4, { expr: "medo", bracoD: [-1.5 + Math.sin(t * 14) * 0.2, 0.2] }) }],
      objs: (
        <>
          <Mesa3D pos={[0.2, 0, 0.6]} esc={0.85} />
          <Panetone3D pos={[0.2, 1.12, 0.6]} esc={0.9} fatia={ciclo} />
          {[0, 1, 2, 3].map((i) => {
            const d = ((t * 1.4 + i * 0.25) % 1);
            return <Caixa key={i} p={[0.9 + i * 0.1, 1.9 - d * 1.9, 0.2]} s={[0.1, 0.1, 0.1]} cor="#4a2a5a" contorno={0} sombra={false} />;
          })}
        </>
      ),
    };
  }

  if (k === 6) {
    // a foto da família: 300 fotos, alguém sempre pisca (visão do celular da mãe)
    const n = Math.floor(Math.max(0, t - FOTO) * 4);
    const quem = n % 3;
    return {
      arvore: 1, luzes: true,
      cam: { pos: [0, 2.2, 6.4], alvo: [0, 1.9, -0.8], fov: 46 },
      atores: [
        { tipo: "avo", a: DE_PE([-1.5, 0, -0.9], 0.15, { gorro: true, expr: t >= FOTO && quem === 0 ? "sono" : "feliz" }) },
        { tipo: "pai", a: DE_PE([0, 0, -1.0], 0, { noel: true, gorro: true, barba: 1, expr: t >= FOTO && quem === 1 ? "sono" : "feliz" }) },
        { tipo: "filho", a: DE_PE([1.5, 0, -0.9], -0.15, { gorro: true, expr: t >= FOTO && quem === 2 ? "sono" : "feliz", bracoD: [-2.6, 0.4] }) },
      ],
      objs: <ArvoreNatal3D t={t} pos={[0, 0, -3.4]} esc={1.2} />,
    };
  }

  if (k === 7) {
    // a mãe cancela o Natal: joga o gorro e desliga tudo
    const desliga = t >= CANCELA + 0.1;
    const cai = prog(t, CANCELA, CANCELA + 0.6);
    return {
      noite: desliga ? 0.7 : 0.2, arvore: 1, luzes: !desliga,
      cam: { pos: lerp3([0.2, 2.8, 6.2], [0.2, 2.7, 5.4], prog(t, S[7], S[8])), alvo: [-0.4, 2.2, -0.6] },
      atores: [{ tipo: "mae", a: DE_PE([0, 0, -0.4], 0, { coroa: false, gorro: t < CANCELA, expr: "brava", olhos: desliga ? 0.8 : 0,
        bracoD: t >= CANCELA ? [-0.3, 0.6] : [-2.6, 0.3], bracoE: [-1.45, 0.95] }) }],
      objs: (
        <>
          {t >= CANCELA && (
            <group position={lerp3([0.6, 3.3, -0.2], [1.4, 0.1, 0.8], cai)} rotation={[cai * 3, 0, cai * 2]}>
              <Caixa s={[0.9, 0.5, 0.9]} cor="#d62d3a" contorno={0.03} />
              <Caixa p={[0, -0.3, 0]} s={[1.0, 0.18, 1.0]} cor="#ffffff" contorno={0.02} />
            </group>
          )}
        </>
      ),
    };
  }

  if (k === 8) {
    // sem a mãe, a ceia vira um desastre; ela de pernas pra cima
    return {
      arvore: 1, luzes: false, noite: 0.2,
      cam: { pos: lerp3([0.6, 3.8, 11.2], [0.6, 3.6, 10.4], prog(t, S[8], S[9])), alvo: [0.5, 1.8, -0.8] },
      atores: [
        { tipo: "pai", a: DE_PE([-1.2, 0, 0], 0.4, { expr: "medo", bracoD: [-1.4, 0.2], segura: <Caixa p={[0, 0, 0.35]} s={[0.6, 0.12, 0.6]} cor="#333" contorno={0.02} /> }) },
        { tipo: "filho", a: DE_PE([0.0, 0, 0.6], -0.2, { expr: "medo", bracoE: [-2.6, -0.4], bracoD: [-2.6, 0.4] }) },
        { tipo: "mae", a: { pos: [2.4, 0.02, -2.0], rotY: -0.5, expr: "feliz", coroa: true, pernaE: -PI / 2 - 0.4, pernaD: -PI / 2 - 0.4,
          bracoE: [-0.6, -0.4], bracoD: [-1.3, 0.2], segura: <Xicara3D t={t} rot={[1.3, 0, 0]} pos={[0, 0, 0.1]} esc={0.8} /> } },
      ],
      objs: (
        <>
          <group position={[2.4, 0, -2.3]} rotation={[0, -0.5, 0]}><Sofa3D /></group>
          {[0, 1, 2, 3].map((i) => <Poof3D key={i} t={t} t0={S[8] + 0.15 + i * 0.5} pos={[-1.0, 1.0, 0.6]} />)}
        </>
      ),
    };
  }

  // 9: a família de gorro + bola de Natal na câmera (loop)
  const tchau = Math.sin(t * 12) * 0.35;
  const joga = t >= FIM;
  const v = prog(t, FIM, FIM + 0.42);
  return {
    arvore: 1, luzes: true,
    cam: { pos: lerp3([0, 2.9, 11.0], [0, 2.8, 10.0], prog(t, S[9], NATAL_3D_DUR)), alvo: [0, 2.0, -0.8] },
    atores: [
      { tipo: "avo", a: DE_PE([-2.3, 0, -0.8], 0.4, { gorro: true, bracoE: [-2.6, -0.3 + tchau] }) },
      { tipo: "mae", a: DE_PE([-0.8, 0, -0.4], 0.2, { coroa: true, bracoE: [-2.6, -0.3 + tchau], bracoD: joga ? [-1.0, 0.2] : [-2.6, 0.2] }) },
      { tipo: "pai", a: DE_PE([0.8, 0, -0.4], -0.2, { noel: true, gorro: true, barba: 1, bracoD: [-2.6, 0.3 - tchau] }) },
      { tipo: "filho", a: DE_PE([2.3, 0, -0.8], -0.4, { gorro: true, bracoD: [-2.6, 0.3 - tchau] }) },
    ],
    objs: joga ? <BolaNatal3D pos={lerp3([-0.5, 3.0, -0.2], [0, 2.4, 9.6], v)} rot={[t * 4, t * 3, 0]} esc={1.6} /> : null,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => {
  if (a.some) return null;
  return (
    <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} seguraE={a.seguraE} boca={a.boca} coroa={a.coroa}
        gorro={a.gorro} noel={a.noel} barba={a.barba} />
    </group>
  );
};

const TREMORES: [number, number, number][] = [[LIGA, 0.3, 0.1], [MEIA, 0.3, 0.1], [CANCELA + 0.1, 0.5, 0.2], [FIM + 0.4, 0.3, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const n = e.noite ?? 0;
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <ambientLight intensity={0.55 * (1 - 0.45 * n)} color={n > 0 ? "#c8b8ff" : "#ffffff"} />
      <hemisphereLight args={["#cfefff", "#7fbf5a", 0.7 * (1 - 0.6 * n)]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6 * (1 - 0.45 * n)} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {n > 0 && e.luzes && <pointLight position={[0, 3, 2]} color="#ffd9a0" intensity={1.6 * n} distance={10} />}
      <Mundo3D t={t} />
      {(e.arvore ?? 0) > 0 && cenaDe(t) !== 6 && <ArvoreNatal3D t={t} pos={ARV} cresce={e.arvore} acesa={e.luzes} />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D (só o que a legenda não diz) ─────────────────────────────────
const BANNERS: Banner[] = [
  { t0: LIGA, t1: S[1], txt: "🎄 MODO NATAL: LIGADO", y: 240, tam: 76 },
  { t0: CAIXAS, t1: S[2], txt: "📦 × 5", y: 240, tam: 110, cor: "#ffffff" },
  { t0: LOUCA, t1: S[3], txt: "🍽 × 365", y: 240, tam: 110, cor: "#7fd3ff" },
  { t0: DERRETE, t1: S[5], txt: "🌡 38°C", y: 240, tam: 120, cor: COR.vermelho },
  { t0: PANETONE, t1: S[6], txt: "🍞 ∞", y: 240, tam: 130 },
  { t0: TRABALHO, t1: S[8], txt: "🎄 CANCELADO", y: 240, tam: 100, cor: COR.vermelho },
  { t0: DESCOBRE, t1: S[9], txt: "🛋 MÃE DE FOLGA", y: 240, tam: 92 },
];

const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

/** Calendário de meias: uma por dia. */
const Calendario: React.FC = () => {
  const { t, fps } = useT();
  if (t < MEIA2 - 0.2 || t >= S[4]) return null;
  const dias = ["SEG", "TER", "QUA", "QUI", "SEX"];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 240, display: "flex", gap: 12, justifyContent: "center" }}>
      {dias.map((d, i) => {
        const s = mola(t, MEIA2 - 0.2 + i * 0.1, fps, 10, 240);
        return (
          <div key={d} style={{ ...cartao, transform: `scale(${s})`, padding: "6px 10px", textAlign: "center", width: 150 }}>
            <div style={{ fontSize: 30, color: "#6b6f80" }}>{d}</div><div style={{ fontSize: 64 }}>🧦</div>
          </div>
        );
      })}
    </div>
  );
};

/** Visor da câmera do celular da mãe + contador de fotos + flash a cada clique. */
const Foto: React.FC = () => {
  const { t } = useT();
  if (t < S[6] || t >= S[7]) return null;
  const n = Math.max(1, Math.min(300, Math.round(rampa(t, FOTO, TREZENTAS + 0.4, 1, 300))));
  const ciclo = ((t - FOTO) * 4) % 1;
  const flash = t >= FOTO && ciclo < 0.25 ? 0.7 * (1 - ciclo * 4) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 470, bottom: 620, border: "10px solid #ffffff", borderRadius: 40, opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}>
        <span style={{ ...cartao, padding: "8px 30px", fontSize: 96, display: "inline-block" }}>📸 {n}</span>
      </div>
      {t >= PISCA6 - 0.1 && <div style={{ position: "absolute", left: 0, right: 0, top: 1160, textAlign: "center" }}>
        <span style={{ ...cartao, padding: "6px 24px", fontSize: 56, display: "inline-block", color: COR.vermelho }}>😑 PISCOU!</span>
      </div>}
      <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />
    </AbsoluteFill>
  );
};

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "whoosh", v: 0.4 }, { t: LIGA, s: "plim", v: 0.55 }, { t: LIGA + 0.05, s: "aura", v: 0.35 }, { t: PISCA, s: "pop", v: 0.4 },
  { t: ARVORE - 0.3, s: "aura", v: 0.4 }, { t: ARVORE + 0.3, s: "plim", v: 0.45 }, { t: CAIXAS, s: "erro", v: 0.3 },
  { t: S[2], s: "pop", v: 0.35 }, { t: LOUCA, s: "risco", v: 0.4 },
  { t: MEIA - 0.3, s: "whoosh", v: 0.4 }, { t: MEIA, s: "erro", v: 0.45 }, { t: MEIA2, s: "pop", v: 0.35 },
  { t: NOEL - 0.2, s: "pop", v: 0.5 }, { t: DERRETE, s: "erro", v: 0.35 },
  { t: PANETONE, s: "plim", v: 0.4 }, ...[0, 1, 2].map((i) => ({ t: PANETONE + 0.3 + i * 0.45, s: "pop", v: 0.25 })),
  ...Array.from({ length: 12 }).map((_, i) => ({ t: FOTO + i * 0.25, s: "tecla", v: 0.25 })), { t: PISCA6, s: "erro", v: 0.4 },
  { t: CANCELA, s: "risco", v: 0.55 }, { t: CANCELA + 0.1, s: "impacto", v: 0.6 },
  ...[0, 1, 2, 3].map((i) => ({ t: S[8] + 0.15 + i * 0.5, s: "erro", v: 0.25 })), { t: DESCOBRE, s: "plim", v: 0.4 },
  { t: LOOP0, s: "whoosh", v: 0.45 },
];

export const ImaginaSoNatal3D: React.FC = () => {
  const { t } = useT();
  const tr = TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp * 100)).reduce((x, y) => soma(x, y), [0, 0, 0] as V3);
  const e = estado(t);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #4fb6ff 0%, #bfe7ff 70%)" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b1030 0%, #2a3570 75%)", opacity: e.noite ?? 0 }} />
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <AbsoluteFill style={{ transform: `translate(${tr[0]}px, ${tr[1]}px)` }}>
        <Marca3D />
        {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
        <Calendario />
        <Foto />
        <Legenda3D fala={FALA_SEM_CTA} fim={NATAL_3D_DUR} />
      </AbsoluteFill>
      <Flash picos={[LIGA, CANCELA + 0.1]} />

      {tl.cenas.filter((_, i) => i < 9).map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.14} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
