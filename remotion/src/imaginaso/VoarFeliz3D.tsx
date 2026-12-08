import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-36-voar-quando-feliz-mxev5lly/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Chinelo3D, Controle3D, type Expr, Mundo3D, Pia3D, Poeira, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Bolo3D, Celular3D, Churrasqueira3D, Lampada3D, Passaro3D, Poof3D } from "./Objetos3D";
import { PilhaPratos3D, SalaAula3D } from "./EscolaInterior3D";
import { Aviao3D, Estrelas3D, Lua3D, Nuvens3D, Terra3D } from "./Cenarios3D";
import { CapaTitulo, Estouro2D, LuzVivo, QuartoVivo3D, Raios2D, Rastro3D, Velocidade2D } from "./KitVivo";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #36: "E se você pudesse VOAR? 🎈" — formato A (você + poder com defeito, começando na ação).
// Feliz = você sobe; triste = você despenca. Teto → telhado → afunda na prova → nuvens → avião → espaço → piada do pavê
// (despenca no churrasco) → virada "E aí… sua mãe descobriu como o poder funciona" → "vai lavar a louça" = cai na pia →
// "amanhã é sábado" → sobe de novo (loop com o close da abertura). Medidor fixo "🎈 ALTURA" no alto.

const PASTA = "videos/imagina-so-36-voar-quando-feliz-mxev5lly/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number; amassa?: V3; avental?: boolean; social?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };
type Set = "quarto" | "palco" | "fora" | "escola" | "ceu" | "espaco" | "pia";
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; set: Set; palco?: [string, string] };

// ── marcos ───────────────────────────────────────────────────────────────
const BATEU = W(0, "bateu"), TETO = W(0, "teto");
const FELIZ1 = W(1, "feliz"), SOBE = W(1, "sobe"), TRISTE = W(1, "triste"), DESPENCA = W(1, "despenca");
const GRITOU = W(2, "gritou"), BOLO = W(2, "bolo"), SAIU = W(2, "saiu"), TELHADO = W(2, "telhado");
const PROVA = W(3, "prova"), AFUNDOU = W(3, "afundou"), JOELHO = W(3, "joelho");
const TIROU = W(4, "tirou"), DEZ = W(4, "10"), NUVENS = W(4, "nuvens");
const GANHOU = W(5, "ganhou"), BATEU5 = W(5, "bateu"), AVIAO = W(5, "aviao");
const VIDEOGAME = W(6, "videogame"), ESPACO = W(6, "espaco");
const AUDIO = W(7, "audio"), PAVE = W(7, "pave"), DESPENCOU = W(7, "despencou");
const DESCOBRIU = W(8, "descobriu"), FUNCIONA = W(8, "funciona");
const VAI = W(9, "vai"), LOUCA = W(9, "louca"), CAI = W(9, "cai"), PIA = W(9, "pia");
const SABADO = W(10, "sabado");
const CRASH = Math.min(DESPENCOU + 0.35, S[8] - 0.3);
// "amanhã é sábado" → você sorri e sobe → volta ao quadro da abertura e corta: loop
const LOOP0 = SABADO + 0.6;
export const VOAR_FELIZ_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const fala = (t: number, a: number) => (t >= a ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0);
const voando = (t: number): Partial<Ator> => ({ pernaE: 0.25 + Math.sin(t * 6) * 0.15, pernaD: -0.15 - Math.sin(t * 6) * 0.15 });
const BRACOS_CIMA: Partial<Ator> = { bracoE: [-2.8, -0.5], bracoD: [-2.8, 0.5] };

// ── posições ─────────────────────────────────────────────────────────────
const Y0 = 3.6; // altura do filho no quadro 0 (já flutuando)
const YTETO = 5.85; // topo da cabeça encosta no teto (y 8.85)
const MAE: V3 = [0, 0, 0.5];
const MAE_CLOSE = (dist = 4.2): Plano => closeRosto(MAE, { dist, alto: -0.2 });
const maeA = (extra: Partial<Ator> = {}): Ator => ({ pos: MAE, rotY: 0, coroa: true, expr: "furiosa", ...extra });
const filhoAbertura = (t: number): Ator => {
  const y = t < BATEU ? Y0 + (YTETO - Y0) * prog(t, 0, BATEU) : YTETO;
  const bate = t >= BATEU - 0.03;
  return {
    pos: [0, y, 0.6], rotY: 0, ...voando(t),
    expr: exprSeq(t, [[0, "feliz"], [0.7, "apaixonada"], [BATEU - 0.03, "choque"], [BATEU + 0.5, "tonta"]]),
    amassa: bate ? [1.18, 0.84 + 0.16 * prog(t, BATEU + 0.2, BATEU + 1.2), 1.18] : undefined,
    bracoE: bate ? [-0.4, -1.1] : [-2.6, -0.5], bracoD: bate ? [-0.4, 1.1] : [-2.6, 0.5],
    bochecha: bate ? 0 : 0.7,
  };
};

// ── peças locais (só desenho do episódio) ──────────────────────────────────
/** Teto do quarto (o QuartoVivo3D não tem) com luminária. */
const Teto: React.FC = () => (
  <group>
    <Caixa p={[0, 9.0, 0]} s={[20, 0.3, 16]} cor="#9b6bff" contorno={0.05} sombra={false} />
    <Caixa p={[2.6, 8.7, -1.5]} s={[1.2, 0.3, 1.2]} cor="#fff6c2" contorno={0.03} brilho="#fff1a8" forca={0.8} sombra={false} />
  </group>
);
/** Cobertor azul caindo do filho depois da batida. */
const Cobertor: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, BATEU, BATEU + 0.9);
  const y = YTETO + 0.8 - (YTETO + 0.8) * k * k;
  return <Caixa p={[0.4 * k, Math.max(0.1, y), 0.9]} s={[2.2, 0.16, 1.6]} rot={[k * 0.4, 0, k * 0.6]} cor="#3f8cff" contorno={0.04} />;
};
/** Telhas voando no estouro do telhado. */
const Telhas: React.FC<{ t: number; t0: number; pos: V3 }> = ({ t, t0, pos }) => {
  if (t < t0) return null;
  const d = t - t0;
  return (
    <group position={pos}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * PI * 2;
        const v = 3 + (i % 3);
        return <Caixa key={i} p={[Math.cos(a) * v * d, 7 * d - 6 * d * d + (i % 2), Math.sin(a) * 1.5 * d]} s={[0.6, 0.18, 0.5]} rot={[d * 8 + i, d * 5, i]} cor="#c0392b" contorno={0.03} />;
      })}
    </group>
  );
};
/** Rachaduras no piso onde você afundou. */
const Rachaduras: React.FC<{ pos: V3; k: number }> = ({ pos, k }) => (
  <group position={pos}>
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * PI * 2 + 0.3;
      const l = (0.9 + (i % 3) * 0.4) * k;
      return <Caixa key={i} p={[Math.cos(a) * (0.6 + l / 2), 0.0, Math.sin(a) * (0.6 + l / 2)]} s={[l, 0.03, 0.08]} rot={[0, -a, 0]} cor="#3a2e28" contorno={0} sombra={false} />;
    })}
    <Caixa p={[0, 0.0, 0]} s={[1.4 * k, 0.03, 1.2 * k]} cor="#2a221e" contorno={0} sombra={false} />
  </group>
);
/** Folha de prova solta na frente do peito. */
const Prova: React.FC<{ pos: V3; nota?: boolean }> = ({ pos, nota }) => (
  <group position={pos} rotation={[0.2, 0, 0]}>
    <Caixa s={[0.9, 1.15, 0.04]} cor="#ffffff" contorno={0.03} />
    {nota
      ? <Caixa p={[0, 0.1, 0.03]} s={[0.5, 0.5, 0.02]} cor="#2fbf4a" contorno={0} sombra={false} />
      : [0.3, 0.1, -0.1, -0.3].map((y) => <Caixa key={y} p={[0, y, 0.03]} s={[0.6, 0.05, 0.02]} cor="#9fb3c2" contorno={0} sombra={false} />)}
  </group>
);
/** Cratera no quintal. */
const Cratera: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Caixa p={[0, 0.02, 0]} s={[3.2, 0.04, 2.4]} cor="#6b4a2e" contorno={0.03} sombra={false} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * PI * 2; return <Caixa key={i} p={[Math.cos(a) * 1.8, 0.2, Math.sin(a) * 1.4]} s={[0.6, 0.4, 0.5]} rot={[0, a, 0.3]} cor="#8a5a33" contorno={0.03} />; })}
  </group>
);

// ── estado ───────────────────────────────────────────────────────────────
const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  if (k === 0) {
    // close: você flutuando feliz → bate a cara no teto (amassa) → câmera de baixo, tonto, cobertor caindo
    const f = filhoAbertura(t);
    const aberto = t >= BATEU + 0.55;
    return {
      set: "quarto",
      cam: aberto ? { pos: [2.6, 3.4, 8.2], alvo: [0.2, 6.2, 0.4] } : { ...closeRosto(f.pos, { dist: t < 0.7 ? 3.0 : 3.5, alto: 0.1 }) },
      atores: [{ tipo: "filho", a: f }],
      objs: <>{t >= BATEU && <Cobertor t={t} />}{t >= BATEU && <Brilhos t={t} pos={[0, YTETO + 2.6, 0.6]} raio={1.0} n={7} cor="#ffd23f" />}</>,
    };
  }

  if (k === 1) {
    // palco de raios: feliz = sobe (raios amarelos), triste = despenca (raios azuis) → PLOFT
    const sobe = prog(t, FELIZ1 - 0.1, TRISTE - 0.15);
    const cai = lin(t, DESPENCA - 0.15, DESPENCA + 0.2);
    const y = t < DESPENCA - 0.15 ? sobe * 3.0 : 3.0 * (1 - cai * cai);
    const triste = t >= TRISTE - 0.1;
    return {
      set: "palco", palco: triste ? ["#3f8cff", "#2f6bd6"] : ["#ffb000", "#ffd23f"],
      cam: { pos: [0, 3.6, 10.5], alvo: [0, 3.0 + y * 0.35, 0] },
      atores: [{ tipo: "filho", a: { pos: [0, y, 0], rotY: 0, expr: triste ? "chorando" : t >= FELIZ1 - 0.1 ? "orgulhosa" : "desconfiada", lagrimas: triste ? 1 : 0,
        ...(triste ? { bracoE: [-0.3, -0.3], bracoD: [-0.3, 0.3] } : BRACOS_CIMA), ...(y > 0.05 ? voando(t) : {}),
        amassa: t >= DESPENCA + 0.2 && t < DESPENCA + 0.6 ? [1.25, 0.7, 1.25] : undefined } }],
      objs: <>{!triste && t >= FELIZ1 && <Brilhos t={t} pos={[0, y + 1.6, 0]} raio={1.4} n={10} />}<Poeira t={t} t0={DESPENCA + 0.2} pos={[0, 0, 0]} /></>,
    };
  }

  if (k === 2) {
    // close da mãe com o bolo gritando → lá fora: você estoura o telhado
    if (t < SAIU - 0.1) {
      return {
        set: "palco", palco: ["#ff5fa2", "#ff8fc4"],
        cam: MAE_CLOSE(t < BOLO - 0.1 ? 4.6 : 5.4),
        atores: [{ tipo: "mae", a: maeA({ expr: t >= BOLO - 0.1 ? "maniaca" : "feliz", boca: fala(t, GRITOU - 0.05) * (t < SAIU - 0.25 ? 1 : 0), bracoD: [-1.3, 0.3], bracoE: [-1.3, -0.3] }) }],
        objs: <Bolo3D pos={[MAE[0] + 1.0, 2.0, MAE[2] + 0.9]} esc={0.75} rot={[0.3, -0.4, 0]} />,
      };
    }
    const sobe = prog(t, SAIU - 0.1, TELHADO + 0.6);
    const y = 3.5 + sobe * 9.5;
    return {
      set: "fora",
      cam: { pos: [3.5, 2.2, 9.5], alvo: [0, 6.5 + sobe * 2.5, -6.5] },
      atores: [{ tipo: "filho", a: { pos: [0, y, -7.4], rotY: 0.2, expr: "apaixonada", bochecha: 0.8, ...BRACOS_CIMA, ...voando(t) } }],
      objs: <><Poof3D t={t} t0={SAIU} pos={[0, 7.6, -7.2]} /><Telhas t={t} t0={SAIU} pos={[0, 7.4, -7.0]} /></>,
    };
  }

  if (k === 3) {
    // sala de aula: prova surpresa → você afunda no chão até o joelho
    const afunda = prog(t, AFUNDOU - 0.1, JOELHO);
    const y = -1.0 * afunda;
    const perto = t >= AFUNDOU - 0.1;
    return {
      set: "escola",
      cam: perto ? { pos: lerp3([1.6, 4.4, 6.6], [1.3, 4.0, 5.8], prog(t, AFUNDOU, S[4])), alvo: [0, 0.4, 1.0] } : { pos: [2.4, 3.0, 7.4], alvo: [0, 2.0, 1.0] },
      atores: [{ tipo: "filho", a: { pos: [0, y, 1.0], rotY: 0, expr: t >= AFUNDOU - 0.1 ? "chorando" : t >= PROVA ? "choque" : "feliz",
        lagrimas: perto ? 1 : 0, suor: t >= PROVA && !perto ? 0.9 : 0, bracoE: [-1.2, -0.2], bracoD: [-1.2, 0.2] } }],
      objs: <><Prova pos={[0, y + 1.55, 1.75]} /><Rachaduras pos={[0, 0.0, 1.0]} k={afunda} /><Poeira t={t} t0={AFUNDOU} pos={[0, 0, 1.0]} /></>,
    };
  }

  if (k === 4) {
    // tirou 10 → sai do buraco como foguete → nas nuvens, um passarinho pousa na cabeça
    if (t < NUVENS - 0.15) {
      const sai = prog(t, DEZ - 0.05, NUVENS - 0.15);
      const y = -1.0 + sai * 6;
      return {
        set: "escola",
        cam: { pos: [1.2, 1.4, 6.0], alvo: [0, 2.2 + sai * 3, 1.0] },
        atores: [{ tipo: "filho", a: { pos: [0, y, 1.0], rotY: 0, expr: t >= DEZ - 0.1 ? "orgulhosa" : "desconfiada", bochecha: t >= DEZ ? 0.8 : 0,
          ...(t >= DEZ - 0.1 ? BRACOS_CIMA : { bracoE: [-1.2, -0.2], bracoD: [-1.2, 0.2] }), ...(sai > 0 ? voando(t) : {}) } }],
        objs: <><Prova pos={[0.9, y + 3.3, 1.2]} nota /><Rachaduras pos={[0, 0.0, 1.0]} k={1} /></>,
      };
    }
    const pousa = prog(t, NUVENS + 0.2, NUVENS + 0.8);
    return {
      set: "ceu",
      cam: { pos: lerp3([2.4, 3.0, 7.6], [1.8, 2.8, 6.6], prog(t, NUVENS, S[5])), alvo: [0, 2.3, 0] },
      atores: [{ tipo: "filho", a: { pos: [0, Math.sin(t * 2) * 0.15, 0], rotY: 0.15, expr: "orgulhosa", bochecha: 0.8, bracoE: [-2.6, -0.5], bracoD: [-0.3, 0.3], ...voando(t) } }],
      objs: <><Nuvens3D desloc={t * 5} y={2} /><Passaro3D t={t} pos={lerp3([3.5, 5.5, 0.5], [0, 3.35 + Math.sin(t * 2) * 0.15, 0], pousa)} esc={0.8} rotY={-PI / 2} voando={pousa < 1} />
        <Prova pos={[-1.0, 3.3 + Math.sin(t * 2) * 0.15, 0.4]} nota /></>,
    };
  }

  if (k === 5) {
    // seu time ganhou → comemora → o avião vem e você bate (amassa) e vai junto
    const xA = 6.1 + (BATEU5 - t) * 13;
    const bateu = t >= BATEU5 - 0.03;
    const fx = bateu ? xA - 6.4 : 0;
    return {
      set: "ceu",
      cam: bateu ? { pos: [fx + 1.0, 3.6, 12.5], alvo: [fx + 2.5, 3.0, -0.5] } : { pos: [2.0, 2.8, 7.8], alvo: [0, 2.2, 0] },
      atores: [{ tipo: "filho", a: { pos: [fx, 0, 0.2], rotY: bateu ? 0 : 0.1, expr: bateu ? "tonta" : t >= GANHOU - 0.1 ? "maniaca" : "orgulhosa",
        amassa: bateu ? [0.55, 1.15, 1.2] : undefined, ...(bateu ? { bracoE: [-0.3, -1.4], bracoD: [-0.3, 1.4] } : { bracoE: [-2.8, -0.5 + Math.sin(t * 14) * 0.3], bracoD: [-2.8, 0.5 - Math.sin(t * 14) * 0.3] }), ...voando(t) } }],
      objs: <><Nuvens3D desloc={t * 5} y={2} /><group position={[xA, 1.7, -0.2]} rotation={[0, PI, 0]}><Aviao3D esc={1.3} /></group>{bateu && <Brilhos t={t} pos={[fx, 3.3, 0.4]} raio={0.9} n={7} cor="#ffd23f" />}</>,
    };
  }

  if (k === 6) {
    // ganhou um videogame → sobe em disparada → espaço (Terra embaixo, Lua ao fundo)
    const noEspaco = t >= ESPACO - 0.15;
    const ctrl = <Controle3D pos={[0, 1.65, 0.75]} esc={1.1} rot={[0.4, 0, 0]} />;
    if (!noEspaco) {
      return {
        set: "ceu",
        cam: { pos: [1.6, 2.4, 7.0], alvo: [0, 2.6, 0] },
        atores: [{ tipo: "filho", a: { pos: [0, 0, 0], rotY: 0, expr: t >= VIDEOGAME - 0.1 ? "apaixonada" : "orgulhosa", bochecha: 1, bracoE: [-1.2, -0.4], bracoD: [-1.2, 0.4], ...voando(t) } }],
        objs: <><Nuvens3D desloc={0} y={2 - (t - S[6]) * 30} />{ctrl}<Brilhos t={t} pos={[0, 1.8, 0.8]} raio={1.0} n={8} /></>,
      };
    }
    return {
      set: "espaco",
      cam: { pos: lerp3([3.5, 3.6, 9.5], [2.6, 3.0, 7.8], prog(t, ESPACO, S[7])), alvo: [0, 1.6, 0] },
      atores: [{ tipo: "filho", a: { pos: [0, Math.sin(t * 1.5) * 0.2, 0], rotY: 0.2, rot: [0, 0, Math.sin(t * 1.2) * 0.15], expr: "apaixonada", bochecha: 1,
        bracoE: [-1.2, -0.4], bracoD: [-1.2, 0.4], ...voando(t) } }],
      objs: <>{ctrl}<Estrelas3D /><Terra3D pos={[0, -16, -8]} raio={12} giro={t * 0.1} brasil /><Lua3D pos={[-14, 10, -34]} raio={4} /></>,
    };
  }

  if (k === 7) {
    // no espaço, áudio do pai com a piada do pavê → cara de tristeza → despenca → PLOFT no churrasco, pai rindo
    if (t < DESPENCOU - 0.35) {
      const f: V3 = [0, Math.sin(t * 1.5) * 0.15, 0];
      return {
        set: "espaco",
        cam: closeRosto(f, { dist: t < AUDIO ? 4.2 : 3.6, alto: 0.15 }),
        atores: [{ tipo: "filho", a: { pos: f, rotY: 0, expr: exprSeq(t, [[S[7], "apaixonada"], [AUDIO - 0.1, "desconfiada"], [PAVE + 0.15, "estrabica"], [PAVE + 0.6, "chorando"]]),
          lagrimas: t >= PAVE + 0.6 ? 1 : 0, bracoD: [-1.6, 0.25], bracoE: [-0.2, -0.3], ...voando(t) } }],
        objs: <><Estrelas3D /><Celular3D pos={[0.7, 2.25, 0.75]} esc={0.9} rot={[0.1, -0.4, 0]} /><Terra3D pos={[0, -16, -8]} raio={12} giro={t * 0.1} brasil /></>,
      };
    }
    if (t < CRASH) {
      const cai = lin(t, DESPENCOU - 0.35, CRASH);
      return {
        set: "ceu",
        cam: { pos: [2.0, 2.2, 8.0], alvo: [0, 1.0, 0] },
        atores: [{ tipo: "filho", a: { pos: [0, 3.2, 0], rot: [PI, 0, Math.sin(t * 20) * 0.2], expr: "chorando", lagrimas: 1, ...BRACOS_CIMA } }],
        objs: <Nuvens3D desloc={0} y={-4 + cai * 30} />,
      };
    }
    return {
      set: "fora",
      cam: { pos: [1.2, 5.0, 10.0], alvo: [1.0, 0.8, 0] },
      atores: [
        { tipo: "filho", a: { pos: [-0.4, 0.45, 1.0], rot: [PI / 2 - 0.05, 0, 0], expr: "tonta", bracoE: [-3.0, -0.6], bracoD: [-3.0, 0.6] } },
        { tipo: "pai", a: { pos: [2.8, 0, -0.6], rotY: -0.5, expr: "maniaca", avental: true, social: true, boca: fala(t, CRASH + 0.1), bracoD: [-1.0, 0.3], bracoE: [-0.5, -0.9] } },
      ],
      objs: <><Cratera pos={[-0.4, 0, 1.0]} /><Churrasqueira3D t={t} pos={[3.2, 0, -2.2]} dourada={1} /><Poeira t={t} t0={CRASH} pos={[-0.4, 0, 1.0]} /><Poof3D t={t} t0={CRASH} pos={[-0.4, 0.6, 1.4]} /></>,
    };
  }

  if (k === 8) {
    // "E aí… sua mãe descobriu como o poder funciona" — close dela; lâmpada acende
    const ideia = t >= DESCOBRIU - 0.05;
    return {
      set: "fora",
      cam: MAE_CLOSE(ideia ? 4.0 : 4.6),
      atores: [{ tipo: "mae", a: maeA({ expr: exprSeq(t, [[S[8], "desconfiada"], [DESCOBRIU - 0.05, "maniaca"], [FUNCIONA, "orgulhosa"]]),
        bracoD: ideia ? [-2.9, 0.25] : [-1.45, -0.95], bracoE: [-1.45, 0.95] }) }],
      objs: <>{ideia && <Lampada3D pos={[1.0, 3.35, 1.0]} esc={0.65} acesa />}{ideia && <Brilhos t={t} pos={[1.0, 3.5, 1.0]} raio={0.8} n={8} />}</>,
    };
  }

  if (k === 9) {
    // você lá em cima feliz → close dela: "vai lavar a louça" → você despenca → de cabeça na pia
    if (t < VAI - 0.1) {
      return {
        set: "ceu",
        cam: { pos: [2.0, 2.8, 7.6], alvo: [0, 2.3, 0] },
        atores: [{ tipo: "filho", a: { pos: [0, Math.sin(t * 2) * 0.15, 0], rotY: 0.15, expr: "orgulhosa", bochecha: 0.8, bracoE: [-0.2, -1.2], bracoD: [-0.2, 1.2], ...voando(t) } }],
        objs: <Nuvens3D desloc={t * 5} y={2} />,
      };
    }
    if (t < CAI - 0.15) {
      return {
        set: "palco", palco: ["#ff4d5e", "#ff7a7a"],
        cam: MAE_CLOSE(t < LOUCA ? 4.2 : 3.8),
        atores: [{ tipo: "mae", a: maeA({ expr: "furiosa", olhos: 0.6, boca: fala(t, VAI - 0.1), bracoD: [-1.9, 0.3], bracoE: [-0.3, -0.3] }) }],
        objs: <Chinelo3D pos={[-1.0, 1.7, 1.2]} rot={[0.3, 0, 0.5]} esc={1.2} brilho={1} />,
      };
    }
    if (t < PIA - 0.05) {
      return {
        set: "ceu",
        cam: { pos: [2.0, 2.2, 8.0], alvo: [0, 1.0, 0] },
        atores: [{ tipo: "filho", a: { pos: [0, 3.2, 0], rot: [PI, 0, Math.sin(t * 20) * 0.2], expr: "chorando", lagrimas: 1, ...BRACOS_CIMA } }],
        objs: <Nuvens3D desloc={0} y={-4 + (t - CAI) * 30} />,
      };
    }
    // de cabeça na pia, pernas balançando, espuma
    const chute = Math.sin(t * 18) * 0.5;
    return {
      set: "pia", palco: ["#4fd8ff", "#8fe8ff"],
      cam: { pos: lerp3([4.4, 3.4, 6.6], [3.6, 3.0, 5.6], prog(t, PIA, S[10])), alvo: [0, 2.4, 0.2] },
      atores: [{ tipo: "filho", a: { pos: [0.05, 4.05, 0.4], rot: [PI, 0, 0], expr: "chorando", pernaE: chute, pernaD: -chute, bracoE: [-0.3, -0.6], bracoD: [-0.3, 0.6] } }],
      objs: <><Pia3D t={t} pratos={12} /><PilhaPratos3D pos={[-1.8, 0, -1.4]} quantidade={30} esc={1.1} /><PilhaPratos3D pos={[1.9, 0, -1.6]} quantidade={22} esc={1.1} />
        <Brilhos t={t} pos={[0.05, 1.6, 0.4]} raio={1.1} n={12} cor="#e6f6ff" /><Poof3D t={t} t0={PIA} pos={[0.05, 1.5, 0.6]} /></>,
    };
  }

  // 10: "Mas amanhã é sábado." — de volta no quarto, molhado e triste → sorri → sobe (emenda no quadro 0)
  const sobe = prog(t, SABADO - 0.1, LOOP0);
  const pos: V3 = [0, Y0 * (lin(t, SABADO - 0.1, LOOP0) ** 1.4), 0.6];
  return {
    set: "quarto",
    cam: closeRosto(pos, { dist: 3.0 + (1 - sobe) * 0.6, alto: 0.1 }),
    atores: [{ tipo: "filho", a: { pos, rotY: 0, expr: t >= SABADO - 0.1 ? "feliz" : "chorando", lagrimas: t < SABADO - 0.1 ? 1 : 0, bochecha: t >= SABADO ? 0.7 : 0,
      ...(t >= SABADO - 0.1 ? { bracoE: [-2.6, -0.5], bracoD: [-2.6, 0.5], ...voando(t) } : { bracoE: [-0.2, -0.2], bracoD: [-0.2, 0.2] }) } }],
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.esc ?? 1}>
    <group scale={a.amassa ?? [1, 1, 1]}>
      <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
        cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} boca={a.boca} coroa={a.coroa} avental={a.avental} social={a.social}
        suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} />
    </group>
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.3, 0.06], [BATEU, 0.45, 0.16], [DESPENCA + 0.2, 0.35, 0.12], [SAIU, 0.4, 0.14], [AFUNDOU, 0.4, 0.1],
  [DEZ, 0.3, 0.08], [BATEU5, 0.45, 0.16], [CRASH, 0.5, 0.2], [DESCOBRIU, 0.3, 0.06], [VAI, 0.35, 0.1], [PIA, 0.45, 0.16]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const rastro = (x: number) => { const a = estado(x).atores[0]; return a ? <Personagem a={a.a} tipo={a.tipo} /> : null; };
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <LuzVivo forca={e.set === "espaco" ? 0.85 : 1} />
      {e.set === "quarto" && <><QuartoVivo3D t={t} /><Teto /></>}
      {e.set === "fora" && <Mundo3D t={t} />}
      {e.set === "escola" && <SalaAula3D />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
      {k === 2 && t >= SAIU && <Rastro3D t={t} quadro={rastro} n={3} passo={0.05} />}
      {k === 4 && t >= DEZ && t < NUVENS - 0.15 && <Rastro3D t={t} quadro={rastro} n={3} passo={0.05} />}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });
const milhar = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Altura (m) que o medidor mostra em cada momento. */
const altura = (t: number): number => {
  if (t >= LOOP0) return altura(0.05);
  const k = cenaDe(t);
  if (k === 0) return 1.2 + 1.3 * prog(t, 0, BATEU);
  if (k === 1) return t < DESPENCA - 0.15 ? 3 * prog(t, FELIZ1 - 0.1, TRISTE - 0.15) : 3 * (1 - lin(t, DESPENCA - 0.15, DESPENCA + 0.2));
  if (k === 2) return t < SAIU - 0.1 ? 0 : 15 * prog(t, SAIU - 0.1, TELHADO + 0.6);
  if (k === 3) return -0.5 * prog(t, AFUNDOU - 0.1, JOELHO);
  if (k === 4) return t < NUVENS - 0.15 ? -0.5 + 300 * prog(t, DEZ, NUVENS - 0.15) : 2000;
  if (k === 5) return t < BATEU5 ? 2000 + 8000 * prog(t, GANHOU, BATEU5) : 10000;
  if (k === 6) return t < ESPACO - 0.15 ? 10000 + 90000 * lin(t, VIDEOGAME, ESPACO - 0.15) : 400000;
  if (k === 7) return t < DESPENCOU - 0.35 ? 400000 : t < CRASH ? 400000 * (1 - lin(t, DESPENCOU - 0.35, CRASH)) ** 3 : 0;
  if (k === 8) return 0;
  if (k === 9) return t < CAI - 0.15 ? 1000 : t < PIA - 0.05 ? 1000 * (1 - lin(t, CAI - 0.15, PIA - 0.05)) : 0;
  return Y0 / 3 * lin(t, SABADO - 0.1, LOOP0);
};
const fmtAltura = (m: number) => {
  if (Math.abs(m) >= 10000) return `${milhar(m / 1000)} km`;
  if (Math.abs(m) >= 100) return `${milhar(m)} m`;
  return `${m.toFixed(1).replace(".", ",")} m`;
};

/** Medidor fixo "🎈 ALTURA" no alto o vídeo todo; seta verde subindo, vermelha caindo. */
const Medidor: React.FC = () => {
  const { t, fps } = useT();
  const h = altura(t), antes = altura(Math.max(0, t - 0.1));
  const sobe = h > antes + 0.001, cai = h < antes - 0.001 || h < 0;
  const cor = cai ? "#ff4d5e" : sobe ? "#5ad35a" : "#ffffff";
  const pop = 1 + 0.08 * Math.abs(Math.sin(t * 10)) * (sobe || cai ? 1 : 0);
  const entra = mola(t, 0, fps, 10, 240);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", transform: `scale(${(0.5 + 0.5 * entra) * pop})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 72, background: cor, whiteSpace: "nowrap", color: cai ? "#ffffff" : COR.linha }}>
        🎈 {fmtAltura(h)} {sobe ? "⬆️" : cai ? "⬇️" : ""}
      </span>
    </div>
  );
};

/** Player de áudio do pai (no espaço). */
const AudioPai: React.FC = () => {
  const { t, fps } = useT();
  if (t < AUDIO - 0.15 || t >= DESPENCOU - 0.35) return null;
  const k = mola(t, AUDIO - 0.15, fps, 10, 240);
  const p = lin(t, AUDIO, DESPENCOU - 0.35);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 330, transform: `scale(${0.4 + 0.6 * k}) rotate(-2deg)` }}>
      <div style={{ ...cartao, padding: "18px 26px", background: "#dcf8c6", display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ fontSize: 70 }}>👨</div>
        <div style={{ fontSize: 60 }}>▶</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, height: 80 }}>
          {Array.from({ length: 22 }, (_, i) => (
            <div key={i} style={{ flex: 1, height: 18 + Math.abs(Math.sin(i * 1.7 + (i / 22 < p ? t * 12 : 0))) * 60, borderRadius: 6, background: i / 22 < p ? "#2fbf4a" : "#8aa38a" }} />
          ))}
        </div>
        <div style={{ fontSize: 46 }}>0:47</div>
      </div>
      {t >= PAVE - 0.2 && <div style={{ marginTop: 18, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 66, color: "#ffffff", ...contorno(12) }}>"É PAVÊ OU PRA COMER?" 🍮</div>}
    </div>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: BATEU, t1: BATEU + 0.75, txt: "TOC!", cor: COR.amarelo, corTxt: "#ffffff", tam: 200 },
  { t0: SAIU, t1: S[3] - 0.05, txt: "CABUM!", cor: "#ff8a3d", corTxt: "#ffffff", tam: 170 },
  { t0: PROVA - 0.05, t1: AFUNDOU - 0.1, txt: "PROVA", sub: "SURPRESA!", cor: COR.vermelho, corTxt: "#ffffff", tam: 170 },
  { t0: DEZ - 0.05, t1: NUVENS - 0.15, txt: "10!", cor: "#5ad35a", corTxt: "#ffffff", tam: 240 },
  { t0: GANHOU - 0.05, t1: BATEU5 - 0.05, txt: "GOOOL!", cor: COR.amarelo, corTxt: "#ffffff", tam: 170 },
  { t0: BATEU5, t1: S[6] - 0.05, txt: "TOINC!", cor: "#4fd8ff", corTxt: "#ffffff", tam: 180 },
  { t0: CRASH, t1: S[8] - 0.02, txt: "PLOFT!", cor: "#9b6a3c", corTxt: "#ffffff", tam: 200 },
  { t0: VAI - 0.05, t1: CAI - 0.15, txt: "LAVA A", sub: "LOUÇA!", cor: COR.vermelho, corTxt: "#ffffff", tam: 170 },
  { t0: PIA - 0.05, t1: S[10] - 0.05, txt: "SPLASH!", cor: "#3f8cff", corTxt: "#ffffff", tam: 170 },
];
const emEst = (x: number) => EST.some((b) => x >= b.t0 - 0.2 && x < b.t1) || (x >= AUDIO - 0.2 && x < DESPENCOU - 0.35);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !emEst(c.t)).map((c) => ({ ...c, dur: 1.2 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "aura", v: 0.4 }, { t: 0.05, s: "whoosh", v: 0.35 }, { t: BATEU, s: "impacto", v: 0.6 }, { t: BATEU + 0.1, s: "piu", v: 0.35 },
  { t: FELIZ1, s: "aura", v: 0.4 }, { t: TRISTE - 0.1, s: "risco", v: 0.4 }, { t: DESPENCA + 0.2, s: "impacto", v: 0.55 },
  { t: GRITOU, s: "campainha", v: 0.35 }, { t: SAIU, s: "impacto", v: 0.55 }, { t: SAIU, s: "whoosh", v: 0.5 },
  { t: PROVA - 0.05, s: "erro", v: 0.45 }, { t: AFUNDOU, s: "grave", v: 0.55 },
  { t: DEZ, s: "plim", v: 0.55 }, { t: DEZ + 0.1, s: "whoosh", v: 0.5 }, { t: NUVENS + 0.5, s: "piu", v: 0.45 },
  { t: GANHOU, s: "buzina", v: 0.4 }, { t: BATEU5, s: "impacto", v: 0.6 }, { t: BATEU5 + 0.05, s: "piu", v: 0.35 },
  { t: VIDEOGAME, s: "plim", v: 0.45 }, { t: ESPACO - 0.15, s: "whoosh", v: 0.5 }, { t: ESPACO, s: "aura", v: 0.4 },
  { t: AUDIO - 0.15, s: "pop", v: 0.5 }, { t: PAVE + 0.15, s: "risco", v: 0.5 }, { t: DESPENCOU - 0.35, s: "whoosh", v: 0.6 }, { t: CRASH, s: "impacto", v: 0.7 },
  { t: DESCOBRIU, s: "plim", v: 0.55 }, { t: VAI - 0.1, s: "grave", v: 0.5 }, { t: CAI - 0.15, s: "whoosh", v: 0.6 }, { t: PIA, s: "psssh", v: 0.6 }, { t: PIA, s: "impacto", v: 0.45 },
  { t: SABADO, s: "aura", v: 0.5 }, { t: LOOP0 - 0.3, s: "whoosh", v: 0.4 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoVoarFeliz3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  const capa = t < CAPA_T1 || loop;
  const fundo = e.set === "espaco" ? "linear-gradient(180deg, #05061a 0%, #141a4a 70%, #2a2f7a 100%)" : VIVO.ceu;
  return (
    <AbsoluteFill style={{ background: fundo }}>
      {(e.set === "palco" || e.set === "pia") && <Raios2D cor1={e.palco?.[0]} cor2={e.palco?.[1]} cy={40} />}
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {!loop && <>
        <Velocidade2D t0={SAIU - 0.1} t1={TELHADO + 0.5} cx={50} cy={30} />
        <Velocidade2D t0={DEZ} t1={NUVENS - 0.15} cx={50} cy={25} />
        <Velocidade2D t0={VIDEOGAME + 0.2} t1={ESPACO - 0.15} cx={50} cy={25} />
        <Velocidade2D t0={DESPENCOU - 0.35} t1={CRASH} cx={50} cy={70} />
        <Velocidade2D t0={CAI - 0.15} t1={PIA - 0.05} cx={50} cy={70} />
      </>}
      <Marca3D />
      <Medidor />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={290} linhas={[{ txt: "E SE VOCÊ", tam: 100 }, { txt: "PUDESSE", tam: 100 }, { txt: "VOAR? 🎈", tam: 150, cor: COR.amarelo }]} />}
      {!loop && <AudioPai />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={400} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[BATEU, SAIU, DEZ, BATEU5, CRASH, DESCOBRIU, PIA]} />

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
