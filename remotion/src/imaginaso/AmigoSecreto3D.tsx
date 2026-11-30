import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-20-amigo-secreto-da-familia-mx34yqr8/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Boneco3D, Brilhos, Camera, Coracao3D, type Expr, Mundo3D, tremor } from "./Bloco3D";
import { Meia3D, Pave3D, Presente3D } from "./Objetos3D";
import { LUGARES, MesaCeia3D } from "./Ceia3D";
import { Balao3D, Faixa3D, Legenda3D, Marca3D, montarFala, type Banner } from "./Camada2D";

// Imagina Só #20: "Amigo secreto da família" — situações de Natal que toda família reconhece,
// ~35 s, sem CTA, loop: depois de "nada" volta ao papelzinho com o seu próprio nome.

const PASTA = "videos/imagina-so-20-amigo-secreto-da-familia-mx34yqr8/";
const F = montarFala(tl, { vel: 1.0, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Pessoa = "voce" | "mae" | "pai" | "avo" | "tio" | "primo";
type Ajuste = { expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; boca?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  pos?: V3; rotY?: number; cabeca?: [number, number]; some?: boolean };
type Plano = { pos: V3; alvo: V3; fov?: number };

const NOME = W(0, "nome");
const PAVE = W(1, "pavê"), DECIMA = W(1, "décima"), EDUCACAO = W(1, "educação");
const AVO_T = W(2, "avó"), TIROU = W(2, "tirou");
const MEIA = W(3, "meia"), PASSADO = W(3, "passado");
const PRIMO = W(4, "primo"), DICA = W(4, "dica");
const DEZ = W(5, "10"), CINQUENTA = W(5, "50");
const SEU = W(6, "presente"), VALE = W(6, "vale-abraço");
const PEDE = W(7, "pede"), TIO8 = W(7, "tio");
const GANHOU = W(8, "ganhou"), NADA = W(8, "nada");
const LOOP0 = NADA + 1.0;
export const AMIGO_DUR = LOOP0 + 0.6;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
function lerpPlano(a: Plano, b: Plano, q: number): Plano {
  return { pos: lerp3(a.pos, b.pos, q), alvo: lerp3(a.alvo, b.alvo, q), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * q };
}
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fala = (t: number) => 0.4 + 0.6 * Math.abs(Math.sin(t * 15));

const TIPOS: Record<Pessoa, { tipo: Tipo; extra: Record<string, unknown> }> = {
  voce: { tipo: "filho", extra: { gorro: true } },
  mae: { tipo: "mae", extra: { coroa: true } },
  pai: { tipo: "pai", extra: {} },
  avo: { tipo: "avo", extra: {} },
  tio: { tipo: "pai", extra: { oculos: true, camisaCor: "#e0a020", calcaCor: "#5b6070" } },
  primo: { tipo: "filho", extra: { camisaCor: "#ff8a3d", boneCor: "#c0392b", calcaCor: "#33384a" } },
};

type Estado = { cam: Plano; ajustes: Partial<Record<Pessoa, Ajuste>>; objs?: React.ReactNode };
const MESA_CAM: Plano = { pos: [0.6, 9.0, 6.2], alvo: [0, 1.4, -0.2], fov: 52 };
// câmera alta, na direção em que a pessoa olha, por cima da mesa e das cabeças (nunca colada)
const close = (quem: Pessoa, dist = 5.4): Plano => {
  const p = LUGARES[quem].pos;
  const dir = [Math.sin(LUGARES[quem].rotY), Math.cos(LUGARES[quem].rotY)];
  return { pos: [p[0] + dir[0] * dist + 0.5, 4.4, p[2] + dir[1] * dist + 0.5], alvo: [p[0], 2.3, p[2]], fov: 44 };
};

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.02);
  const k = cenaDe(t);

  if (k === 0) {
    // você abre o papelzinho e tirou você mesmo
    return {
      cam: lerpPlano(close("voce", 5.8), close("voce", 5.0), prog(t, 0, S[1])),
      ajustes: { voce: { expr: t >= NOME ? "medo" : "feliz", bracoE: [-1.5, -0.2], bracoD: [-1.5, 0.2] } },
    };
  }
  if (k === 1) {
    // tio do pavê; todo mundo ri por educação
    const ri = t >= EDUCACAO - 0.2;
    return {
      cam: t < DECIMA - 0.1 ? close("tio") : MESA_CAM,
      ajustes: {
        tio: { expr: "feliz", boca: t < EDUCACAO ? fala(t) : 0, bracoD: [-2.4, 0.4] },
        ...(ri ? Object.fromEntries((["voce", "mae", "pai", "avo", "primo"] as Pessoa[]).map((p) => [p, { expr: "sono" as Expr, boca: 0.3 }])) : {}),
      },
      objs: <Pave3D pos={[1.0, 1.45, -0.5]} esc={0.55} />,
    };
  }
  if (k === 2) {
    // a avó entrega quem tirou
    return { cam: close("avo"), ajustes: { avo: { expr: "feliz", boca: fala(t), bracoD: [-1.6, 0.6] } } };
  }
  if (k === 3) {
    // o pai dá uma meia, a mesma do ano passado
    return {
      cam: close("pai"),
      ajustes: { pai: { expr: "feliz", bracoD: [-1.5, 0.2], segura: <Meia3D rot={[1.4, 0, 0]} pos={[0, 0, 0.2]} esc={1.3} /> }, voce: { expr: t >= PASSADO ? "medo" : "feliz" } },
    };
  }
  if (k === 4) {
    // o primo fala demais
    return { cam: { pos: [2.6, 5.0, 3.6], alvo: [0, 2.3, -1.9], fov: 44 }, ajustes: { primo: { expr: "feliz", boca: fala(t * 1.4), bracoE: [-2.0 + Math.sin(t * 10) * 0.4, -0.5], bracoD: [-2.0 - Math.sin(t * 10) * 0.4, 0.5] } } };
  }
  if (k === 5) {
    // presente de 10 reais em papel de 50
    return {
      cam: close("mae"),
      ajustes: { mae: { expr: "feliz", bracoE: [-1.5, -0.2], bracoD: [-1.5, 0.2] } },
      objs: <Presente3D pos={[-1.2, 1.45, 0.9]} esc={t >= CINQUENTA ? 1.3 : 0.9} cor={COR.amarelo} aberta={t >= CINQUENTA + 0.4 ? 0.5 : 0} />,
    };
  }
  if (k === 6) {
    // seu presente: um vale-abraço feito à mão
    return { cam: close("voce"), ajustes: { voce: { expr: "feliz", bracoE: [-1.6, -0.3], bracoD: [-1.6, 0.3] } } };
  }
  if (k === 7) {
    // todo mundo pede um vale-abraço — inclusive o tio do pavê
    const vem = prog(t, PEDE - 0.2, TIO8);
    const perto = (p: Pessoa): V3 => lerp3(LUGARES[p].pos, [LUGARES[p].pos[0] * 0.5, 0, LUGARES[p].pos[2] * 0.5 + 1.2], vem);
    const abre: Ajuste = { expr: "feliz", bracoE: [-1.4, -0.9], bracoD: [-1.4, 0.9] };
    return {
      cam: { pos: [0.6, 4.8, 10.6], alvo: [0, 1.9, 1.2] },
      ajustes: {
        voce: { expr: "medo", pos: [0, 0, 3.0], rotY: 0 },
        mae: { ...abre, pos: perto("mae") }, pai: { ...abre, pos: perto("pai") }, avo: { ...abre, pos: perto("avo") },
        primo: { ...abre, pos: perto("primo") }, tio: { ...abre, pos: perto("tio"), boca: t >= TIO8 ? fala(t) : 0 },
      },
    };
  }
  // 8: você ganhou de todo mundo sem gastar nada
  return {
    cam: { pos: lerp3([0.6, 3.6, 8.4], [0.5, 3.4, 7.6], prog(t, S[8], LOOP0)), alvo: [0, 2.2, 2.4] },
    ajustes: { voce: { pos: [0, 0, 2.6], rotY: 0, expr: "feliz", bracoE: [-2.8, -0.4], bracoD: [-2.8, 0.4] } },
    objs: <>{[0, 1, 2, 3].map((i) => <Coracao3D key={i} pos={[-0.6 + i * 0.4, 3.4 + ((t * 1.2 + i * 0.4) % 1.4), 2.6]} esc={0.45} />)}<Brilhos t={t} pos={[0, 2.4, 2.6]} raio={1.0} n={8} /></>,
  };
};

const Familia: React.FC<{ e: Estado }> = ({ e }) => (
  <>
    {(Object.keys(LUGARES) as Pessoa[]).map((p) => {
      const a = e.ajustes[p] ?? {};
      if (a.some) return null;
      const { tipo, extra } = TIPOS[p];
      return (
        <group key={p} position={a.pos ?? LUGARES[p].pos}>
          <Boneco3D tipo={tipo} rotY={a.rotY ?? LUGARES[p].rotY} expr={a.expr ?? "feliz"} bracoE={a.bracoE} bracoD={a.bracoD} boca={a.boca}
            cabeca={a.cabeca} segura={a.segura} seguraE={a.seguraE} {...extra} />
        </group>
      );
    })}
  </>
);

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = tremor(t, CINQUENTA, 0.3, 0.08);
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={0} />
      <ambientLight intensity={0.5} color="#fff0e0" />
      <hemisphereLight args={["#cfefff", "#7fbf5a", 0.6]} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <pointLight position={[0, 4, 1]} color="#ffd9a0" intensity={1.2} distance={10} />
      <Mundo3D t={t} />
      <MesaCeia3D t={t} />
      <Familia e={e} />
      {e.objs}
    </>
  );
};

const BANNERS: Banner[] = [
  { t0: EDUCACAO - 0.2, t1: S[2], txt: "😐 HA. HA. HA.", y: 240, tam: 100, cor: "#ffffff" },
  { t0: PASSADO, t1: S[4], txt: "🧦 2025 = 2026", y: 240, tam: 100 },
  { t0: DICA, t1: S[5], txt: "🕵️ DESCOBERTO NA 1ª DICA", y: 240, tam: 62, cor: "#ffffff" },
  { t0: DEZ, t1: S[6], txt: "🎁 R$ 10 em papel de R$ 50", y: 240, tam: 62 },
  { t0: GANHOU, t1: LOOP0, txt: "💰 GASTOU: R$ 0", y: 240, tam: 100, cor: COR.verde },
];
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

/** Papelzinho do sorteio com o seu próprio nome (frame 0 = começo do loop). */
const Papel: React.FC = () => {
  const { t, fps } = useT();
  const fim = t >= LOOP0 ? true : t < S[1];
  if (!fim) return null;
  const tt = t >= LOOP0 ? 0.02 : t;
  const s = mola(tt, 0.0, fps, 10, 240);
  return (
    <div style={{ position: "absolute", left: 160, right: 160, top: 260, transform: `scale(${Math.max(0.6, s)}) rotate(-4deg)`, ...cartao, background: "#fffbe8", padding: "20px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 34, color: "#8a7a5a" }}>🎁 VOCÊ TIROU:</div>
      <div style={{ fontSize: 96, color: COR.vermelho }}>VOCÊ 😱</div>
    </div>
  );
};
/** Vale-abraço desenhado à mão. */
const Vale: React.FC = () => {
  const { t, fps } = useT();
  if (t < VALE - 0.1 || t >= S[8]) return null;
  const s = mola(t, VALE - 0.1, fps, 10, 220);
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: 240, transform: `scale(${s}) rotate(3deg)`, ...cartao, background: "#fff0f6", padding: "18px 24px", textAlign: "center", borderStyle: "dashed" }}>
      <div style={{ fontSize: 40, color: COR.rosa }}>✂️ VALE</div>
      <div style={{ fontSize: 84 }}>1 ABRAÇO ❤️</div>
    </div>
  );
};

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "pop", v: 0.4 }, { t: NOME, s: "risco", v: 0.45 },
  { t: PAVE, s: "plim", v: 0.3 }, { t: EDUCACAO - 0.2, s: "erro", v: 0.3 },
  { t: TIROU, s: "pop", v: 0.4 }, { t: MEIA, s: "pop", v: 0.4 }, { t: PASSADO, s: "erro", v: 0.35 },
  ...Array.from({ length: 6 }).map((_, i) => ({ t: PRIMO + i * 0.3, s: "tecla", v: 0.25 })), { t: DICA, s: "martelo", v: 0.4 },
  { t: DEZ, s: "contagem", v: 0.3 }, { t: CINQUENTA, s: "plim", v: 0.45 },
  { t: VALE - 0.1, s: "pop", v: 0.45 }, { t: PEDE, s: "whoosh", v: 0.4 }, { t: TIO8, s: "buzina", v: 0.3 },
  { t: GANHOU, s: "plim", v: 0.5 },
];

export const ImaginaSoAmigoSecreto3D: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #4fb6ff 0%, #bfe7ff 70%)" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Marca3D />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      <Papel />
      <Vale />
      {k === 2 && t >= TIROU - 0.1 && <Balao3D t0={TIROU - 0.1} t1={S[3]} txt="Eu tirei o Joãozinho! 🤭" x={540} y={560} tam={50} letra={0.03} />}
      {k === 4 && <Balao3D t0={PRIMO + 0.1} t1={S[5]} txt="É alguém que joga bola e tem um cachorro..." x={540} y={560} tam={36} letra={0.02} />}
      <Legenda3D fala={F} fim={LOOP0} />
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
