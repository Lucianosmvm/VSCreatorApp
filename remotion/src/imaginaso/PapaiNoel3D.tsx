import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-19-voce-virou-o-papai-noel-mx34yilz/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, Mundo3D, tremor } from "./Bloco3D";
import { ArCondicionado3D, Cachorro3D, Pergaminho3D, Poof3D, Rena3D, Treno3D } from "./Objetos3D";
import { Faixa3D, Legenda3D, Marca3D, montarFala, type Banner } from "./Camada2D";

// Imagina Só #19: "E se você virasse o PAPAI NOEL?" — formato A (começa na ação), ~35 s, sem CTA, loop:
// depois de "ano inteiro" volta ao trenó cravado no telhado.

const PASTA = "videos/imagina-so-19-voce-virou-o-papai-noel-mx34yilz/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; amassa?: V3; some?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

const VIZINHO = W(0, "vizinho");
const OBEDECEM = W(1, "obedecem"), GRAMA = W(1, "grama");
const BILHOES = W(2, "bilhões"), NOITE = W(2, "noite");
const CHAMINE = W(3, "chaminé"), NAO_TEM = W(3, "tem");
const GRAUS = W(4, "graus"), DERRETE = W(4, "derrete");
const ACORDA = W(5, "acorda"), CORRE = W(5, "corre");
const PEDIDO = W(6, "pedido");
const MANHA = W(7, "manhã"), BATERIA = W(7, "bateria");
const DORME = W(8, "dorme"), INTEIRO = W(8, "inteiro");
const LOOP0 = INTEIRO + 1.0;
export const NOEL_DUR = LOOP0 + 0.6;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const NOEL = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "medo", ...extra });
const corre = (t: number, f = 18): Partial<Ator> => ({ pernaE: Math.sin(t * f) * 0.7, pernaD: -Math.sin(t * f) * 0.7,
  bracoE: [-Math.sin(t * f) * 0.9, -0.1], bracoD: [Math.sin(t * f) * 0.9, 0.1] });
const saco = <Caixa p={[0, -0.2, 0.3]} s={[0.9, 0.9, 0.9]} cor="#8a5a3c" contorno={0.04} />;

type Estado = { cam: Plano; atores: Ator[]; objs?: React.ReactNode; noite?: number };

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.02);
  const k = cenaDe(t);

  if (k === 0) {
    // trenó cravado no telhado do vizinho; você pendurado na beirada
    return {
      noite: 0.75,
      cam: { pos: lerp3([4.6, 5.2, 4.0], [4.0, 5.4, 2.8], prog(t, 0, S[1])), alvo: [-1.0, 6.4, -6.6] },
      atores: [NOEL([0.4, 5.2 + Math.sin(t * 6) * 0.05, -6.6], 0.2, { bracoE: [-2.9, -0.2], bracoD: [-2.9, 0.2], pernaE: Math.sin(t * 9) * 0.4, pernaD: -Math.sin(t * 9) * 0.4 })],
      objs: (
        <>
          <Treno3D pos={[-1.6, 7.7, -7.3]} rot={[0.15, 0.4, -0.5]} />
          {t >= VIZINHO - 0.3 && <Poof3D t={t} t0={VIZINHO - 0.3} pos={[-1.6, 6.6, -7.0]} />}
        </>
      ),
    };
  }

  if (k === 1) {
    // as renas não obedecem: uma vai comer a grama
    const puxa = Math.sin(t * 6) * 0.25;
    return {
      noite: 0.7,
      cam: { pos: lerp3([2.4, 3.2, 8.4], [2.2, 3.0, 7.6], prog(t, S[1], S[2])), alvo: [0.6, 1.6, 0] },
      atores: [NOEL([-1.4, 0, 0.6], PI / 2 - 0.3, { rot: [0, 0, -0.3 + puxa * 0.3], bracoE: [-1.3, -0.1], bracoD: [-1.3, 0.1], expr: "brava" })],
      objs: (
        <>
          <Rena3D t={t} pos={[1.8, 0, 0.2]} rotY={0.4} come={t >= GRAMA - 0.3 ? 1 : 0.2} />
          <Rena3D t={t} pos={[3.4, 0, -1.6]} rotY={-1.2} come={0.3} nariz />
          <Caixa p={[0.2, 1.3, 0.5]} s={[2.4, 0.05, 0.05]} rot={[0, 0.2, 0.05]} cor="#7a4a2a" contorno={0} />
        </>
      ),
    };
  }

  if (k === 2) {
    // a lista: 2 bilhões de crianças
    const comp = interpolate(t, [S[2] + 0.2, S[3]], [0, 12], clamp);
    return {
      noite: 0.7,
      cam: { pos: lerp3([2.6, 4.2, 6.6], [2.4, 5.2, 8.0], prog(t, S[2], S[3])), alvo: [0, 1.6, 2.2], fov: 55 },
      atores: [NOEL([0, 0, -0.5], 0, { expr: t >= NOITE ? "medo" : "feliz", bracoE: [-1.5, 0.3], bracoD: [-1.5, -0.3] })],
      objs: <Pergaminho3D pos={[0, 1.4, 0.2]} comp={comp} />,
    };
  }

  if (k === 3) {
    // casa sem chaminé: entalado de cabeça no ar-condicionado
    const entala = t >= NAO_TEM - 0.1;
    return {
      noite: 0.7,
      cam: entala ? { pos: [3.4, 5.4, 1.8], alvo: [0, 5.2, -6.4] } : { pos: [2.6, 2.8, 2.6], alvo: [0, 3.0, -5.0] },
      atores: [entala
        ? NOEL([0, 7.5, -6.5], 0, { rot: [PI, 0, 0], pernaE: Math.sin(t * 14) * 0.5, pernaD: -Math.sin(t * 14) * 0.5, bracoE: [0, -0.4], bracoD: [0, 0.4] })
        : NOEL([0, 0, -4.0], PI, { expr: "feliz", cabeca: [-0.4, 0] })],
      objs: <ArCondicionado3D pos={[0, 4.4, -6.85]} esc={1.3} />,
    };
  }

  if (k === 4) {
    // 38 graus: a roupa vermelha derrete com você dentro
    const derrete = rampa(t, DERRETE - 0.2, S[5]);
    return {
      cam: { pos: lerp3([0.4, 2.6, 6.0], [0.4, 2.4, 5.2], prog(t, S[4], S[5])), alvo: [0, 1.8, 0] },
      atores: [NOEL([0, 0, 0], 0, { amassa: [1 + derrete * 0.5, 1 - derrete * 0.55, 1 + derrete * 0.5], bracoE: [-2.4 + derrete * 2, -0.5], bracoD: [-2.4 + derrete * 2, 0.5] })],
      objs: <>{[0, 1, 2, 3].map((i) => <Caixa key={i} p={[-0.4 + i * 0.27, 3.0 - ((t * 2.2 + i * 0.3) % 1.8), 0.4]} s={[0.1, 0.16, 0.1]} cor="#7fd3ff" contorno={0} sombra={false} />)}</>,
    };
  }

  if (k === 5) {
    // o cachorro acorda e o Papai Noel corre
    const x = Math.max(0, t - (ACORDA + 0.2)) * 4;
    return {
      noite: 0.7,
      cam: t < ACORDA + 0.2 ? { pos: [0.2, 2.2, 5.6], alvo: [-0.4, 1.4, 0.2], fov: 48 } : { pos: [x - 0.2, 3.0, 10.4], alvo: [x - 0.4, 1.4, 0] },
      atores: [NOEL([x + 0.6, Math.abs(Math.sin(t * 12)) * 0.15, 0.3], PI / 2, { ...corre(t), segura: saco, bracoD: [-1.4, 0.1] })],
      objs: <Cachorro3D t={t} pos={[x - 1.4, 0, 0.3]} rotY={t >= ACORDA + 0.2 ? PI / 2 : 0} boca={t >= ACORDA ? 0.5 + 0.5 * Math.abs(Math.sin(t * 12)) : 0} esc={1.2} />,
    };
  }

  if (k === 6) {
    // o pedido mais difícil (carta em 2D) — você coçando a barba
    return {
      noite: 0.6,
      cam: { pos: lerp3([0.5, 2.8, 4.8], [0.4, 2.7, 4.2], prog(t, S[6], S[7])), alvo: [0, 2.3, 0] },
      atores: [NOEL([0, 0, 0], 0, { expr: t >= PEDIDO + 0.8 ? "medo" : "feliz", bracoD: [-2.9, 0.4 + Math.sin(t * 12) * 0.15], cabeca: [0, 0.2] })],
    };
  }

  if (k === 7) {
    // 6 da manhã: o trenó fica sem bateria e cai no pátio
    const cai = prog(t, BATERIA - 0.3, BATERIA + 0.4);
    const y = interpolate(cai, [0, 1], [9, 0], clamp);
    return {
      noite: 0.7 - rampa(t, S[7], MANHA + 0.5) * 0.6,
      cam: { pos: [3.6, 3.6, 10.0], alvo: [0, 2.4, -1] },
      atores: [NOEL([0, y + 0.5, -1], PI / 2, { expr: "medo", bracoE: [-2.8, -0.4], bracoD: [-2.8, 0.4], pernaE: -PI / 2, pernaD: -PI / 2 })],
      objs: (
        <>
          <Treno3D pos={[0, y, -1]} rot={[0, 0, -0.3 * (1 - cai)]} />
          {cai >= 1 && <Poof3D t={t} t0={BATERIA + 0.4} pos={[0, -0.2, -0.6]} />}
        </>
      ),
    };
  }

  // 8: você dorme no trenó
  return {
    noite: 0.1,
    cam: { pos: lerp3([2.4, 3.0, 6.0], [2.0, 2.8, 5.0], prog(t, S[8], LOOP0)), alvo: [0, 1.6, -1] },
    atores: [NOEL([0, 0.95, -1], 0.4, { expr: "sono", pernaE: -PI / 2, pernaD: -PI / 2, cabeca: [0.4, 0.3], bracoE: [-0.4, -0.3], bracoD: [-0.4, 0.3] })],
    objs: <Treno3D pos={[0, 0, -1]} saco={false} />,
  };
};

const Pessoa: React.FC<{ a: Ator }> = ({ a }) => {
  if (a.some) return null;
  return (
    <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo="filho" rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} segura={a.segura} seguraE={a.seguraE} boca={a.boca} noel gorro barba={1} />
    </group>
  );
};

const TREMORES: [number, number, number][] = [[VIZINHO - 0.3, 0.4, 0.15], [NAO_TEM, 0.3, 0.1], [BATERIA + 0.4, 0.5, 0.25]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const n = e.noite ?? 0;
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={0} />
      <ambientLight intensity={0.55 * (1 - 0.4 * n)} color={n > 0 ? "#c8d0ff" : "#ffffff"} />
      <hemisphereLight args={["#cfefff", "#7fbf5a", 0.7 * (1 - 0.55 * n)]} />
      <directionalLight position={[6, 12, 8]} intensity={1.6 * (1 - 0.45 * n)} color={n > 0 ? "#b0b8ff" : "#ffffff"} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {n > 0 && <pointLight position={[0, 6, 4]} color="#ffe9a8" intensity={1.5 * n} distance={14} />}
      <Mundo3D t={t} />
      {e.atores.map((a, i) => <Pessoa key={i} a={a} />)}
      {e.objs}
      {cenaDe(t) === 8 && t < LOOP0 && <Brilhos t={t} pos={[0.2, 3.6, -1]} raio={0.5} n={3} cor="#ffffff" />}
    </>
  );
};

const BANNERS: Banner[] = [
  { t0: GRAUS, t1: S[5], txt: "🌡 38°C", y: 240, tam: 130, cor: COR.vermelho },
  { t0: S[8] + 0.3, t1: LOOP0, txt: "💤 ATÉ O ANO QUE VEM", y: 240, tam: 70, cor: "#ffffff" },
];
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

const Contador: React.FC = () => {
  const { t } = useT();
  if (t < BILHOES - 0.2 || t >= S[3]) return null;
  const n = Math.round(rampa(t, BILHOES - 0.2, BILHOES + 0.6, 1, 2000000000));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}><span style={{ ...cartao, padding: "8px 28px", fontSize: 72, display: "inline-block" }}>📜 {n.toLocaleString("pt-BR")}</span></div>;
};
const Carta: React.FC = () => {
  const { t, fps } = useT();
  if (t < PEDIDO - 0.1 || t >= S[7]) return null;
  const s = mola(t, PEDIDO - 0.1, fps, 10, 220);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 230, transform: `scale(${s}) rotate(-3deg)`, ...cartao, background: "#fff8e6", padding: "24px 30px", fontSize: 46, lineHeight: 1.25 }}>
      <div style={{ fontSize: 34, color: "#8a7a5a" }}>Querido Papai Noel,</div>
      eu quero um irmão que <span style={{ color: COR.vermelho }}>NÃO MEXA</span> nas minhas coisas. 🙏
    </div>
  );
};
const Bateria: React.FC = () => {
  const { t } = useT();
  if (t < BATERIA - 0.5 || t >= S[8]) return null;
  const pct = Math.max(0, Math.round(rampa(t, BATERIA - 0.5, BATERIA, 12, 0)));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}><span style={{ ...cartao, padding: "8px 30px", fontSize: 110, display: "inline-block", color: pct === 0 ? COR.vermelho : COR.linha }}>🔋 {pct}%</span></div>;
};
const Relogio: React.FC = () => {
  const { t } = useT();
  if (t < MANHA - 0.4 || t >= BATERIA - 0.5) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}><span style={{ ...cartao, padding: "8px 30px", fontSize: 110, display: "inline-block" }}>⏰ 06:00</span></div>;
};

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "impacto", v: 0.5 }, { t: VIZINHO - 0.3, s: "impacto", v: 0.6 }, { t: VIZINHO, s: "erro", v: 0.35 },
  { t: OBEDECEM, s: "erro", v: 0.3 }, { t: GRAMA, s: "pop", v: 0.4 },
  { t: BILHOES - 0.2, s: "contagem", v: 0.4 }, { t: NOITE, s: "risco", v: 0.35 },
  { t: CHAMINE, s: "whoosh", v: 0.4 }, { t: NAO_TEM, s: "impacto", v: 0.5 },
  { t: GRAUS, s: "erro", v: 0.35 }, { t: DERRETE, s: "pop", v: 0.3 },
  { t: ACORDA, s: "buzina", v: 0.3 }, { t: ACORDA + 0.2, s: "whoosh", v: 0.5 }, { t: CORRE, s: "pop", v: 0.35 },
  { t: PEDIDO - 0.1, s: "pop", v: 0.45 },
  { t: MANHA - 0.4, s: "plim", v: 0.4 }, { t: BATERIA, s: "erro", v: 0.45 }, { t: BATERIA + 0.4, s: "impacto", v: 0.7 },
  { t: DORME, s: "aura", v: 0.25 },
];

export const ImaginaSoPapaiNoel3D: React.FC = () => {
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
        <Contador />
        <Carta />
        <Relogio />
        <Bateria />
        <Legenda3D fala={F} fim={LOOP0} />
      </AbsoluteFill>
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
