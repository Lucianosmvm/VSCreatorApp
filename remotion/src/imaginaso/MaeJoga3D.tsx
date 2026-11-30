import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-13-mae-jogando-roblox-mwxkwfeu/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Aura, Boneco3D, Caixa, Camera, Chinelo3D, Controle3D, type Expr, Mundo3D, Tigela3D, tremor } from "./Bloco3D";
import { Bolsa3D, Mesa3D, Poof3D, Sofa3D, TVJogo3D, Zumbi3D } from "./Objetos3D";
import { Nuvens3D } from "./Cenarios3D";
import { Faixa3D, Flash, Legenda3D, Marca3D, montarFala, type Banner } from "./Camada2D";

// Imagina Só #13: "E se a sua MÃE jogasse Roblox?" — mãe no controle, piada do controle de cabeça
// pra baixo na fala 1, SEM pergunta no fim: depois de "trabalho!" volta ao quadro da abertura (loop).

const PASTA = "videos/imagina-so-13-mae-jogando-roblox-mwxkwfeu/";
const F = montarFala(tl, { vel: 1.0, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; vestido?: string; pedra?: boolean; oculos?: boolean; amassa?: V3; some?: boolean;
  camisaCor?: string; calcaCor?: string; boneCor?: string;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const CABECA = W(0, "cabeça");
const TRAS = W(1, "trás"), CAI = W(1, "cai"), TRES = W(1, "três");
const CHAT = W(2, "chat"), BOM = W(2, "bom");
const CONVIDA = W(3, "convida");
const SKIN = W(4, "skin"), VESTIDO = W(4, "vestido"), ZUMBI = W(4, "zumbi");
const DEZ = W(5, "10"), APRENDE = W(5, "aprende");
const GANHA = W(6, "ganha"), PAI_T = W(6, "pai");
const LARGA = W(7, "larga");
const FALA = W(8, "fala"), DORMIR = W(8, "dormir"), TRABALHO = W(8, "trabalho");
// SEM CTA: depois de "trabalho!" ~1 s de reação, volta ao quadro da abertura e corta (loop)
const LOOP0 = TRABALHO + 1.1;
export const MAE_JOGA_DUR = LOOP0 + 0.7;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const DE_PE = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "feliz", ...extra });
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const VEST = "#ff5fa2";
const FIGS = [{ cam: "#ff8a3d", bone: "#c0392b" }, { cam: "#5ad35a", bone: "#2e7d32" }, { cam: "#7b4bd6", bone: "#4a2a8a" }, { cam: "#00b3b3", bone: "#006d6d" }];

// sala: sofá de costas pra TV? não — sofá de frente pra TV (TV em -z, sofá em +z olhando -z)
const SOFA: V3 = [0, 0, 1.2];
const MAE_SOFA: V3 = [0, 0.02, 1.5];
const controleInvertido = (t: number) => <Controle3D rot={[1.3 + PI, Math.sin(t * 9) * 0.15, 0]} pos={[-0.35, 0, 0.1]} esc={0.6} />;
const controleCerto = () => <Controle3D rot={[1.3, 0, 0]} pos={[-0.35, 0, 0.1]} esc={0.6} />;

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; noite?: number; ceu?: boolean };

const sala = (t: number, extra?: React.ReactNode, caindo = 0) => (
  <>
    <group position={SOFA} rotation={[0, PI, 0]}><Sofa3D /></group>
    <TVJogo3D t={t} pos={[-3.0, 0, -3.2]} rotY={0.6} esc={0.9} caindo={caindo} />
    {extra}
  </>
);

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  if (k === 0) {
    // a mãe no sofá encarando o controle de cabeça pra baixo
    const close = t >= CABECA - 0.3;
    return {
      cam: close ? { pos: lerp3([2.6, 3.3, -3.6], [2.3, 3.2, -3.0], prog(t, CABECA, S[1])), alvo: [0, 2.0, 1.5], fov: 44 }
        : { pos: lerp3([3.6, 4.6, -6.4], [3.3, 4.4, -5.8], prog(t, 0, CABECA)), alvo: [0, 1.7, 1.2] },
      atores: [{ tipo: "mae", a: { pos: MAE_SOFA, rotY: PI, coroa: true, expr: "medo", oculos: true, ...SENT, cabeca: [0.3, Math.sin(t * 3) * 0.2],
        bracoE: [-1.3, -0.15], bracoD: [-1.3 + Math.sin(t * 18) * 0.1, 0.15], segura: controleInvertido(t) } }],
      objs: sala(t),
    };
  }

  if (k === 1) {
    // dentro do jogo: o boneco dela anda pra trás e cai do mapa, três vezes
    const ciclo = Math.max(0, t - TRAS);
    const fase = (ciclo % 1.0);
    const n = Math.min(3, Math.floor(ciclo / 1.0) + (t >= TRAS ? 1 : 0));
    const x = t < TRAS ? 0 : -fase * 2.4;
    const y = t < TRAS ? 0 : fase > 0.55 ? -Math.pow((fase - 0.55) / 0.45, 2) * 7 : 0;
    return {
      ceu: true,
      cam: { pos: [2.0, 3.4, 8.6], alvo: [-0.4, 1.4, 0] },
      atores: [{ tipo: "mae", a: DE_PE([x, y, 0], -0.3, { coroa: true, expr: "medo", rot: [0, 0, y < 0 ? fase * 2 : 0],
        pernaE: t >= TRAS ? Math.sin(t * 14) * 0.5 : 0, pernaD: t >= TRAS ? -Math.sin(t * 14) * 0.5 : 0, bracoE: [-2.6, -0.5], bracoD: [-2.6, 0.5] }) }],
      objs: (
        <>
          <Caixa p={[0.6, -0.5, 0]} s={[3.2, 1.0, 3.0]} cor="#5ad35a" contorno={0.06} />
          <Caixa p={[0.6, -1.3, 0]} s={[3.0, 0.6, 2.8]} cor="#8a5a3c" contorno={0.05} />
          {n > 0 && <Poof3D t={t} t0={TRAS + (n - 1) * 1.0 + 0.95} pos={[0, -0.2, 0]} />}
        </>
      ),
    };
  }

  if (k === 2) {
    // chat em MAIÚSCULAS (2D) — a mãe digitando com força
    return {
      cam: { pos: [3.0, 3.8, -4.4], alvo: [0, 1.9, 1.5], fov: 46 },
      atores: [{ tipo: "mae", a: { pos: MAE_SOFA, rotY: PI, coroa: true, expr: "feliz", oculos: true, ...SENT,
        bracoE: [-1.3 + Math.abs(Math.sin(t * 20)) * 0.25, -0.15], bracoD: [-1.3 + Math.abs(Math.sin(t * 20 + 1)) * 0.25, 0.15], segura: controleCerto(),
        boca: t >= BOM ? 0.5 + 0.5 * Math.abs(Math.sin(t * 12)) : 0 } }],
      objs: sala(t),
    };
  }

  if (k === 3) {
    // convida o servidor inteiro pra almoçar: jogadores chegando na mesa
    const chegam = FIGS.map((f, i) => {
      const t0 = CONVIDA + i * 0.25;
      const x = interpolate(t, [t0, t0 + 0.7], [9 + i, 1.4 + i * 1.1], clamp);
      const anda = t < t0 + 0.7;
      return { tipo: "filho" as Tipo, a: { pos: [x, 0, 0.6 + (i % 2) * 0.5] as V3, rotY: anda ? -PI / 2 : -1.0, expr: "feliz" as Expr,
        camisaCor: f.cam, boneCor: f.bone, calcaCor: "#33384a", pernaE: anda ? Math.sin(t * 18 + i) * 0.6 : 0, pernaD: anda ? -Math.sin(t * 18 + i) * 0.6 : 0 } };
    });
    return {
      cam: { pos: lerp3([1.8, 3.4, 10.6], [1.8, 3.3, 9.8], prog(t, S[3], S[4])), alvo: [1.4, 1.9, 0] },
      atores: [{ tipo: "mae", a: DE_PE([-1.6, 0, 0.2], 0.6, { coroa: true, bracoD: [-1.5, 0.2], segura: <Tigela3D t={t} rot={[1.5, 0, 0]} pos={[0, 0, 0.1]} esc={0.7} /> }) }, ...chegam],
      objs: <Mesa3D pos={[0.4, 0, -1.0]} />,
    };
  }

  if (k === 4) {
    // skin de vestido de festa e bolsa, fugindo do zumbi
    const vestida = t >= VESTIDO - 0.05;
    const corre = t >= ZUMBI - 0.6;
    const x = corre ? (t - (ZUMBI - 0.6)) * 3.2 : 0;
    return {
      ceu: true,
      cam: corre ? { pos: [x - 0.4, 2.6, 8.4], alvo: [x - 1.0, 1.8, 0], fov: 50 } : { pos: lerp3([0.4, 2.6, 5.6], [0.3, 2.5, 4.8], prog(t, S[4], ZUMBI)), alvo: [0, 1.9, 0] },
      atores: [{ tipo: "mae", a: DE_PE([x, corre ? Math.abs(Math.sin(t * 12)) * 0.15 : 0, 0], corre ? PI / 2 : 0, {
        coroa: true, vestido: vestida ? VEST : undefined, expr: corre ? "medo" : "feliz",
        pernaE: corre ? Math.sin(t * 16) * 0.6 : 0, pernaD: corre ? -Math.sin(t * 16) * 0.6 : 0,
        bracoE: corre ? [Math.sin(t * 16) * 0.8, -0.1] : [-0.3, -0.6], bracoD: corre ? [-Math.sin(t * 16) * 0.8, 0.1] : [-2.6, 0.3],
        segura: vestida ? <Bolsa3D pos={[0, 0, 0.1]} esc={1.1} /> : undefined }) }],
      objs: (
        <>
          <Caixa p={[x, -0.5, 0]} s={[40, 1.0, 4]} cor="#5ad35a" contorno={0.05} />
          <Poof3D t={t} t0={VESTIDO - 0.05} pos={[0, -0.2, 0.2]} />
          {corre && <Zumbi3D t={t} pos={[x - 2.6, 0, 0]} rotY={PI / 2} />}
        </>
      ),
    };
  }

  if (k === 5) {
    // em 10 minutos ela aprende tudo: olhos acesos, aura
    const pro = t >= APRENDE - 0.2;
    return {
      cam: { pos: lerp3([2.6, 3.4, -4.2], [2.2, 3.2, -3.4], prog(t, S[5], S[6])), alvo: [0, 2.1, 1.5], fov: 44 },
      atores: [{ tipo: "mae", a: { pos: MAE_SOFA, rotY: PI, coroa: true, expr: pro ? "brava" : "medo", olhos: pro ? 1 : 0, oculos: !pro, ...SENT,
        bracoE: [-1.3 + Math.abs(Math.sin(t * 26)) * 0.3, -0.15], bracoD: [-1.3 + Math.abs(Math.sin(t * 26 + 1)) * 0.3, 0.15], segura: controleCerto() } }],
      objs: (
        <>
          {sala(t)}
          <Aura t={t} forca={rampa(t, APRENDE - 0.2, APRENDE + 0.3)} pos={[MAE_SOFA[0], 0, MAE_SOFA[2]]} />
        </>
      ),
    };
  }

  if (k === 6) {
    // ganha de você, do pai e do servidor: vocês viram estátua
    const pedra = t >= PAI_T;
    return {
      cam: { pos: lerp3([0.3, 3.8, -7.4], [0.3, 3.6, -6.6], prog(t, S[6], S[7])), alvo: [0, 1.7, 1.4] },
      atores: [
        { tipo: "mae", a: { pos: MAE_SOFA, rotY: PI, coroa: true, expr: "feliz", olhos: 0.6, ...SENT, bracoE: [-2.6, -0.4], bracoD: [-2.6, 0.4], segura: controleCerto() } },
        { tipo: "filho", a: { pos: [-1.3, 0.02, 1.5], rotY: PI, expr: "medo", pedra: t >= GANHA + 0.3, ...SENT, bracoE: [-1.3, -0.15], bracoD: [-1.3, 0.15], segura: controleCerto() } },
        { tipo: "pai", a: { pos: [1.4, 0.02, 1.5], rotY: PI, expr: "medo", pedra, ...SENT, bracoE: [-1.3, -0.15], bracoD: [-1.3, 0.15], segura: controleCerto() } },
      ],
      objs: <group position={SOFA} rotation={[0, PI, 0]} scale={[1.3, 1, 1]}><Sofa3D /></group>,
    };
  }

  if (k === 7) {
    // de noite, ela não larga o controle; a família dorme
    return {
      noite: 0.75,
      cam: { pos: lerp3([3.6, 4.0, -5.6], [3.3, 3.9, -5.0], prog(t, S[7], S[8])), alvo: [0.4, 1.8, 1.4] },
      atores: [
        { tipo: "mae", a: { pos: MAE_SOFA, rotY: PI, coroa: true, expr: "feliz", olhos: 0.4, ...SENT,
          bracoE: [-1.3 + Math.abs(Math.sin(t * 22)) * 0.3, -0.15], bracoD: [-1.3 + Math.abs(Math.sin(t * 22 + 1)) * 0.3, 0.15], segura: controleCerto() } },
        { tipo: "pai", a: { pos: [1.4, 0.02, 1.5], rotY: PI, expr: "sono", ...SENT, cabeca: [0.4, 0.3] } },
      ],
      objs: <>{sala(t)}<pointLight position={[0, 2.6, -2.6]} color="#7fd3ff" intensity={3} distance={7} /></>,
    };
  }

  // 8: você de pijama, braços cruzados: "mãe, vai dormir!"
  const fala = t >= FALA && t < TRABALHO + 0.5 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 15)) : 0;
  return {
    noite: 0.75,
    cam: t < DORMIR - 0.1 ? { pos: [1.8, 3.0, -3.4], alvo: [1.6, 2.1, 0.4], fov: 46 } : { pos: lerp3([1.6, 3.8, -5.6], [1.5, 3.6, -5.0], prog(t, DORMIR, LOOP0)), alvo: [1.1, 1.8, 0.8], fov: 52 },
    atores: [
      { tipo: "mae", a: { pos: MAE_SOFA, rotY: PI, coroa: true, expr: t >= DORMIR ? "medo" : "feliz", ...SENT, cabeca: [-0.2, 0.5],
        bracoE: [-1.3, -0.15], bracoD: [-1.3, 0.15], segura: controleCerto() } },
      { tipo: "filho", a: DE_PE([2.4, 0, 0.0], -2.3, { expr: "brava", camisaCor: "#9fd0ff", calcaCor: "#6fa8e0", boca: fala,
        bracoE: [-1.45, 0.95], bracoD: [-1.45, -0.95], seguraE: <Chinelo3D rot={[PI / 2, 0, 0]} esc={0.7} brilho={0.6} /> }) },
    ],
    objs: <>{sala(t)}<pointLight position={[0, 2.6, -2.6]} color="#7fd3ff" intensity={3} distance={7} /></>,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => {
  if (a.some) return null;
  return (
    <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} seguraE={a.seguraE} boca={a.boca} coroa={a.coroa} vestido={a.vestido}
        pedra={a.pedra} oculos={a.oculos} camisaCor={a.camisaCor} calcaCor={a.calcaCor} boneCor={a.boneCor} />
    </group>
  );
};

const TREMORES: [number, number, number][] = [[CAI, 0.3, 0.1], [APRENDE, 0.4, 0.12], [PAI_T, 0.3, 0.1], [DORMIR, 0.3, 0.1]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const n = e.noite ?? 0;
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <ambientLight intensity={0.55 * (1 - 0.45 * n)} color={n > 0 ? "#b8c8ff" : "#ffffff"} />
      <hemisphereLight args={["#cfefff", "#7fbf5a", 0.7 * (1 - 0.6 * n)]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6 * (1 - 0.5 * n)} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {e.ceu ? <Nuvens3D desloc={t * 2} y={4} /> : <Mundo3D t={t} />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D (só o que a legenda não diz) ─────────────────────────────────
const BANNERS: Banner[] = [
  { t0: CABECA, t1: S[1], txt: "🎮 ↕️ DE CABEÇA PRA BAIXO", y: 240, tam: 62, cor: "#ffffff" },
  { t0: SKIN, t1: ZUMBI - 0.6, txt: "👗 SKIN NOVA", y: 240, tam: 100, cor: COR.rosa },
  { t0: APRENDE, t1: S[6], txt: "🧠 MODO PRO", y: 240, tam: 110 },
  { t0: LARGA, t1: S[8], txt: "🌙 03:47", y: 240, tam: 120, cor: "#ffffff" },
];

const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

/** Contador de quedas 💀 1×→3×. */
const Quedas: React.FC = () => {
  const { t } = useT();
  if (t < TRAS || t >= S[2]) return null;
  const n = Math.min(3, Math.floor((t - TRAS) / 1.0) + 1);
  return <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}><span style={{ ...cartao, padding: "8px 30px", fontSize: 110, display: "inline-block" }}>💀 {n}×</span></div>;
};

/** Chat do jogo com a mensagem da mãe em MAIÚSCULAS e reações. */
const Chat: React.FC = () => {
  const { t, fps } = useT();
  if (t < CHAT - 0.1 || t >= S[3] + 0.4) return null;
  const linhas = [
    { t0: CHAT, quem: "Player_99", txt: "gg", cor: "#3f8cff" },
    { t0: BOM - 0.1, quem: "MAE_123", txt: "BOM DIA!!! 🌻🌻🌻", cor: COR.rosa, grande: true },
    { t0: BOM + 0.6, quem: "Player_99", txt: "???", cor: "#3f8cff" },
    { t0: CONVIDA + 0.2, quem: "MAE_123", txt: "VEM ALMOÇAR TODO MUNDO!!! 🍲", cor: COR.rosa, grande: true },
  ];
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 430, background: "rgba(20,24,40,.85)", border: `8px solid ${COR.linha}`, borderRadius: 26, padding: "18px 24px",
      fontFamily: "Poppins", fontWeight: 900, display: "flex", flexDirection: "column", gap: 10 }}>
      {linhas.filter((l) => t >= l.t0).map((l, i) => {
        const s = mola(t, l.t0, fps, 12, 240);
        return (
          <div key={i} style={{ transform: `scale(${s})`, transformOrigin: "0 50%", fontSize: l.grande ? 54 : 40, color: "#ffffff" }}>
            <span style={{ color: l.cor }}>{l.quem}:</span> {l.txt}
          </div>
        );
      })}
    </div>
  );
};

/** Placar MÃE 99 × VOCÊ 0 × PAI 0. */
const Placar: React.FC = () => {
  const { t, fps } = useT();
  if (t < GANHA || t >= S[7]) return null;
  const s = mola(t, GANHA, fps, 10, 220);
  const lado = (nome: string, v: string, cor: string) => (
    <div style={{ background: cor, border: `7px solid ${COR.linha}`, borderRadius: 22, padding: "8px 18px", textAlign: "center", minWidth: 200 }}>
      <div style={{ fontSize: 36, color: "#fff" }}>{nome}</div>
      <div style={{ fontSize: 84, color: COR.amarelo, lineHeight: 1, WebkitTextStroke: `9px ${COR.linha}`, paintOrder: "stroke fill" }}>{v}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center", gap: 18, transform: `scale(${s})`, fontFamily: "Poppins", fontWeight: 900 }}>
      {lado("MÃE 👑", "99", COR.rosa)}{lado("VOCÊ", "0", COR.azul)}{lado("PAI", "0", "#3a9d5d")}
    </div>
  );
};

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "pop", v: 0.35 }, { t: CABECA, s: "erro", v: 0.4 },
  ...[0, 1, 2].map((i) => ({ t: TRAS + i * 1.0 + 0.6, s: "whoosh", v: 0.4 })), ...[0, 1, 2].map((i) => ({ t: TRAS + i * 1.0 + 0.95, s: "pop", v: 0.4 })),
  ...Array.from({ length: 6 }).map((_, i) => ({ t: CHAT + i * 0.2, s: "tecla", v: 0.3 })), { t: BOM, s: "buzina", v: 0.35 },
  ...[0, 1, 2, 3].map((i) => ({ t: CONVIDA + i * 0.25, s: "pop", v: 0.3 })),
  { t: VESTIDO - 0.05, s: "pop", v: 0.5 }, { t: VESTIDO + 0.1, s: "plim", v: 0.4 }, { t: ZUMBI - 0.6, s: "grave", v: 0.45 }, { t: ZUMBI, s: "erro", v: 0.35 },
  { t: DEZ, s: "contagem", v: 0.35 }, { t: APRENDE - 0.2, s: "aura", v: 0.5 }, { t: APRENDE + 0.1, s: "plim", v: 0.45 },
  { t: GANHA, s: "impacto", v: 0.6 }, { t: PAI_T, s: "erro", v: 0.35 },
  { t: LARGA, s: "risco", v: 0.4 }, { t: DORMIR, s: "martelo", v: 0.5 }, { t: TRABALHO, s: "impacto", v: 0.45 },
  { t: LOOP0 - 0.15, s: "whoosh", v: 0.4 },
];

export const ImaginaSoMaeJoga3D: React.FC = () => {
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
        <Quedas />
        <Chat />
        <Placar />
        <Legenda3D fala={F} fim={LOOP0} />
      </AbsoluteFill>
      <Flash picos={[APRENDE]} />

      {tl.cenas.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.14} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
