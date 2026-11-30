import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-21-presente-que-realiza-desej-mx34yyi7/timeline.json";
import { COR, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Camera, Coracao3D, type Expr, Mundo3D, tremor } from "./Bloco3D";
import { Iglu3D, Panetone3D, Pave3D, Poof3D, Presente3D } from "./Objetos3D";
import { LUGARES, MesaCeia3D } from "./Ceia3D";
import { Faixa3D, Flash, Legenda3D, Marca3D, montarFala, type Banner } from "./Camada2D";

// Imagina Só #21: "E se o seu presente de Natal realizasse tudo o que você fala?" — formato A,
// ~35 s, sem CTA, loop: depois de "feliz Natal" volta ao presente se abrindo.

const PASTA = "videos/imagina-so-21-presente-que-realiza-desej-mx34yyi7/";
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Pessoa = "voce" | "mae" | "pai" | "avo" | "tio" | "primo";
type Ajuste = { expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; boca?: number; gelo?: boolean; some?: boolean; pos?: V3; rotY?: number; cabeca?: [number, number] };
type Plano = { pos: V3; alvo: V3; fov?: number };

const LITERAL = W(0, "literalmente");
const FOME = W(1, "fome"), CHOVE = W(1, "chove");
const CALOR = W(2, "calor"), IGLU = W(2, "iglu");
const FALAR = W(3, "falar"), VIRA_PAVE = W(3, "pavê", 1);
const SUMISSE = W(4, "sumisse"), VAZIA = W(4, "vazia");
const GRACA = W(5, "graça");
const VOLTA = W(6, "volta");
const VOLTAM = W(7, "voltam"), AINDA = W(7, "ainda");
const FELIZ = W(8, "feliz"), NATAL = W(8, "natal");
const LOOP0 = NATAL + 1.0;
export const PRESENTE_DUR = LOOP0 + 0.6;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);

const TIPOS: Record<Pessoa, { tipo: Tipo; extra: Record<string, unknown> }> = {
  voce: { tipo: "filho", extra: { gorro: true } },
  mae: { tipo: "mae", extra: { coroa: true } },
  pai: { tipo: "pai", extra: {} },
  avo: { tipo: "avo", extra: {} },
  tio: { tipo: "pai", extra: { oculos: true, camisaCor: "#e0a020", calcaCor: "#5b6070" } },
  primo: { tipo: "filho", extra: { camisaCor: "#ff8a3d", boneCor: "#c0392b", calcaCor: "#33384a" } },
};
const OUTROS: Pessoa[] = ["mae", "pai", "avo", "tio", "primo"];
const MESA_CAM: Plano = { pos: [0.6, 9.0, 6.2], alvo: [0, 1.4, -0.2], fov: 52 };
const VOCE_CAM: Plano = { pos: [0.5, 5.6, -3.6], alvo: [0, 2.4, 1.9], fov: 46 };

type Estado = { cam: Plano; ajustes: Partial<Record<Pessoa, Ajuste>>; objs?: React.ReactNode; iglu?: boolean; tioPave?: boolean; vazia?: boolean };

const todos = (a: Ajuste) => Object.fromEntries(OUTROS.map((p) => [p, a]));

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.02);
  const k = cenaDe(t);
  const abre = prog(t, 0.1, 0.6);

  if (k === 0) {
    // o presente se abre brilhando
    return {
      cam: lerpPlano(VOCE_CAM, { pos: [0.4, 5.2, -2.8], alvo: [0, 2.2, 1.6], fov: 44 }, prog(t, 0, S[1])),
      ajustes: { voce: { expr: t >= LITERAL ? "medo" : "feliz", bracoE: [-1.4, -0.3], bracoD: [-1.4, 0.3] } },
      objs: <><Presente3D pos={[0, 1.45, 0.9]} esc={0.8} aberta={abre} /><Brilhos t={t} pos={[0, 2.4, 0.9]} raio={0.7} n={10} /></>,
    };
  }
  if (k === 1) {
    // "tô morrendo de fome" → chove panetone
    return {
      cam: MESA_CAM,
      ajustes: { voce: { expr: t >= CHOVE ? "medo" : "feliz", boca: t >= FOME - 0.8 && t < FOME + 0.2 ? 0.7 : 0 }, ...todos({ expr: "medo", bracoE: [-2.6, -0.4], bracoD: [-2.6, 0.4] }) },
      objs: <>{t >= CHOVE - 0.1 && Array.from({ length: 14 }).map((_, i) => {
        const t0 = CHOVE - 0.1 + i * 0.12;
        const y = interpolate(t, [t0, t0 + 0.6], [10, 0.45], { ...clamp, easing: Easing.in(Easing.quad) });
        return t >= t0 ? <Panetone3D key={i} pos={[-3 + ((i * 37) % 60) / 10, y, -2 + ((i * 53) % 40) / 10]} esc={0.5} /> : null;
      })}</>,
    };
  }
  if (k === 2) {
    // "que calor!" → a casa vira um iglu
    const iglu = t >= IGLU - 0.2;
    return {
      iglu,
      cam: iglu ? { pos: [0, 9.5, 9.5], alvo: [0, 1.2, 0] } : VOCE_CAM,
      ajustes: { voce: { expr: iglu ? "medo" : "brava", gelo: iglu, boca: !iglu ? 0.6 : 0 }, ...(iglu ? todos({ gelo: true, expr: "medo" }) : {}) },
      objs: iglu ? <Poof3D t={t} t0={IGLU - 0.2} pos={[0, 2, 0]} /> : null,
    };
  }
  if (k === 3) {
    // o tio do pavê vira um pavê
    const virou = t >= VIRA_PAVE - 0.3;
    return {
      tioPave: virou,
      cam: { pos: [-0.6, 5.8, -1.2], alvo: [2.2, 1.8, -0.9], fov: 48 },
      ajustes: { tio: { expr: "feliz", boca: !virou ? 0.4 + 0.6 * Math.abs(Math.sin(t * 15)) : 0, some: virou } },
      objs: <>{virou && <Pave3D pos={[2.2, 0, -0.9]} esc={1.6} rosto boca={0.4 + 0.6 * Math.abs(Math.sin(t * 15))} />}<Poof3D t={t} t0={VIRA_PAVE - 0.3} pos={[2.2, 0.2, -0.6]} /></>,
    };
  }
  if (k === 4) {
    // "queria que todo mundo sumisse" → poof, ceia vazia
    const sumiu = t >= SUMISSE + 0.2;
    return {
      tioPave: true,
      cam: MESA_CAM,
      ajustes: { voce: { expr: "brava" }, ...(sumiu ? todos({ some: true }) : {}) },
      objs: <>{OUTROS.map((p, i) => <Poof3D key={p} t={t} t0={SUMISSE + 0.2 + i * 0.06} pos={[LUGARES[p].pos[0], 0.2, LUGARES[p].pos[2] + 0.3]} />)}</>,
    };
  }
  if (k === 5) {
    // sozinho: a ceia é toda sua, mas não tem graça
    return {
      tioPave: true,
      cam: lerpPlano({ pos: [0.6, 5.6, -4.8], alvo: [0, 1.8, 1.0] }, VOCE_CAM, prog(t, S[5], S[6])),
      ajustes: { ...todos({ some: true }), voce: { expr: t >= GRACA ? "medo" : "feliz", cabeca: [t >= GRACA ? 0.35 : 0, 0], bracoE: [-1.0, -0.2], bracoD: [-1.0, 0.2] } },
    };
  }
  if (k === 6) {
    // "queria minha família de volta!"
    return {
      tioPave: true,
      cam: VOCE_CAM,
      ajustes: { ...todos({ some: true }), voce: { expr: "medo", boca: t < VOLTA + 0.3 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 15)) : 0, bracoE: [-2.8, -0.4], bracoD: [-2.8, 0.4] } },
    };
  }
  if (k === 7) {
    // todos voltam — o tio ainda feito de pavê
    const voltou = t >= VOLTAM;
    return {
      tioPave: true,
      cam: t >= AINDA - 0.1 ? { pos: [-0.6, 5.8, -1.2], alvo: [2.2, 1.8, -0.9], fov: 48 } : MESA_CAM,
      ajustes: { ...(voltou ? todos({ expr: "feliz", bracoE: [-2.6, -0.4], bracoD: [-2.6, 0.4] }) : todos({ some: true })), tio: { some: true }, voce: { expr: "feliz" } },
      objs: <>{OUTROS.map((p, i) => <Poof3D key={p} t={t} t0={VOLTAM + i * 0.06} pos={[LUGARES[p].pos[0], 0.2, LUGARES[p].pos[2] + 0.3]} />)}</>,
    };
  }
  // 8: "feliz Natal" — abraço da família
  return {
    tioPave: true,
    cam: lerpPlano({ pos: [0.6, 7.0, -5.8], alvo: [0, 2.2, 1.2] }, { pos: [0.5, 6.6, -5.2], alvo: [0, 2.4, 1.4] }, prog(t, S[8], LOOP0)),
    ajustes: { ...todos({ expr: "feliz", bracoE: [-1.4, -0.9], bracoD: [-1.4, 0.9] }), tio: { some: true }, voce: { expr: "feliz", boca: t >= FELIZ && t < NATAL + 0.4 ? 0.6 : 0, bracoE: [-2.8, -0.4], bracoD: [-2.8, 0.4] } },
    objs: <>{[0, 1, 2, 3].map((i) => <Coracao3D key={i} pos={[-0.6 + i * 0.4, 3.4 + ((t * 1.2 + i * 0.4) % 1.4), 1.9]} esc={0.45} />)}</>,
  };
};

function lerpPlano(a: Plano, b: Plano, q: number): Plano {
  return { pos: lerp3(a.pos, b.pos, q), alvo: lerp3(a.alvo, b.alvo, q), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * q };
}

const Familia: React.FC<{ e: Estado; t: number }> = ({ e, t }) => (
  <>
    {(Object.keys(LUGARES) as Pessoa[]).map((p) => {
      const a = e.ajustes[p] ?? {};
      if (a.some) return null;
      // o primo senta do lado da câmera nos planos de frente: some neles para não tapar a cena
      if (p === "primo" && ![1, 4, 7].includes(cenaDe(t))) return null;
      const { tipo, extra } = TIPOS[p];
      return (
        <group key={p} position={a.pos ?? LUGARES[p].pos}>
          <Boneco3D tipo={tipo} rotY={a.rotY ?? LUGARES[p].rotY} expr={a.expr ?? "feliz"} bracoE={a.bracoE} bracoD={a.bracoD} boca={a.boca}
            gelo={a.gelo} cabeca={a.cabeca} {...extra} />
        </group>
      );
    })}
    {e.tioPave && !(cenaDe(t) === 3) && <Pave3D pos={[2.2, 0, -0.9]} esc={1.6} rosto boca={0} />}
  </>
);

const TREMORES: [number, number, number][] = [[CHOVE, 0.6, 0.12], [IGLU - 0.2, 0.4, 0.15], [SUMISSE + 0.2, 0.3, 0.12], [VOLTAM, 0.3, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={0} />
      <ambientLight intensity={0.5} color={e.iglu ? "#dff2ff" : "#fff0e0"} />
      <hemisphereLight args={["#cfefff", "#7fbf5a", 0.6]} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <pointLight position={[0, 4, 1]} color="#ffd9a0" intensity={1.2} distance={10} />
      <Mundo3D t={t} />
      <MesaCeia3D t={t} vazia={false} />
      <Familia e={e} t={t} />
      {e.iglu && <group position={[0, 0, 0]} scale={[1, 1, 1]}><Iglu3D pos={[0, 0, 0]} esc={1.25} /></group>}
      {e.objs}
    </>
  );
};

const BANNERS: Banner[] = [
  { t0: LITERAL, t1: S[1], txt: "✨ PRESENTE MÁGICO", y: 240, tam: 90 },
  { t0: CHOVE, t1: S[2], txt: "🍞 × 100", y: 240, tam: 120 },
  { t0: IGLU, t1: S[3], txt: "❄️ -30°C", y: 240, tam: 120, cor: "#7fd3ff" },
  { t0: VIRA_PAVE, t1: S[4], txt: "🍮 TIO DO PAVÊ", y: 240, tam: 96 },
  { t0: VAZIA, t1: S[6], txt: "🪑 0 CONVIDADOS", y: 240, tam: 90, cor: "#ffffff" },
  { t0: AINDA, t1: S[8], txt: "🍮 AINDA DE PAVÊ", y: 240, tam: 92 },
];

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.1, s: "aura", v: 0.45 }, { t: 0.4, s: "plim", v: 0.5 }, { t: LITERAL, s: "pop", v: 0.35 },
  { t: CHOVE - 0.1, s: "whoosh", v: 0.45 }, ...Array.from({ length: 8 }).map((_, i) => ({ t: CHOVE + 0.5 + i * 0.12, s: "pop", v: 0.22 })),
  { t: CALOR, s: "erro", v: 0.3 }, { t: IGLU - 0.2, s: "impacto", v: 0.55 },
  { t: FALAR, s: "pop", v: 0.35 }, { t: VIRA_PAVE - 0.3, s: "pop", v: 0.5 }, { t: VIRA_PAVE, s: "plim", v: 0.4 },
  { t: SUMISSE + 0.2, s: "pop", v: 0.5 }, { t: VAZIA, s: "risco", v: 0.4 },
  { t: GRACA, s: "erro", v: 0.3 }, { t: VOLTA, s: "aura", v: 0.4 },
  { t: VOLTAM, s: "pop", v: 0.5 }, { t: AINDA, s: "buzina", v: 0.3 },
  { t: FELIZ, s: "plim", v: 0.5 },
];

export const ImaginaSoPresente3D: React.FC = () => {
  const { t } = useT();
  const tr = TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp * 100)).reduce((x, y) => soma(x, y), [0, 0, 0] as V3);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #4fb6ff 0%, #bfe7ff 70%)" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <AbsoluteFill style={{ transform: `translate(${tr[0]}px, ${tr[1]}px)` }}>
        <Marca3D />
        {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
        <Legenda3D fala={F} fim={LOOP0} />
      </AbsoluteFill>
      <Flash picos={[0.4, IGLU - 0.2, VOLTAM]} />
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
