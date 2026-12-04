import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-23-parar-o-tempo-mx8wm6ji/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Chinelo3D, type Expr, Mundo3D, Pia3D, Poeira, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Celular3D, Churrasqueira3D, Espeto3D, Lupa3D, Passaro3D, Relogio3D, Sofa3D, Xicara3D } from "./Objetos3D";
import { SOFA, Sala3D } from "../laemcasa/Kit";
import { Chave3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala } from "./Camada2D";

// Imagina Só #23: "E se você pudesse PARAR O TEMPO?" — padrão novo (modelo Skylox, 04/12/2026): close no rosto no
// quadro 0, cara nova a cada ~0,7 s, VIVO, palavra-chave gigante, arco com virada "E aí…" (a mãe parava o tempo todo dia),
// final com ternura (ela te ensina) e loop: o pai pisca e continua andando → volta ao "Você parou o tempo".

const PASTA = "videos/imagina-so-23-parar-o-tempo-mx8wm6ji/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number; pedra?: boolean;
  social?: boolean; avental?: boolean; camisaCor?: string; boneCor?: string;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const PAROU = W(0, "parou"), TEMPO0 = W(0, "tempo"), MAE0 = W(0, "mae"), ANDANDO0 = W(0, "andando");
const CONGELADO = W(1, "congelado"), CHINELO = W(1, "chinelo");
const CORREU = W(2, "correu"), DEVAGAR = W(2, "devagar"), PRIMEIRO = W(2, "primeiro");
const ESCONDER = W(3, "esconder"), ESTATUA = W(3, "estatua");
const PEGOU = W(4, "pegou"), VIU = W(4, "viu");
const SO5 = W(5, "so");
const SENTOU = W(6, "sentou"), FINALMENTE = W(6, "finalmente"), SILENCIO = W(6, "silencio");
const DIA = W(7, "dia"), TUDO7 = W(7, "tudo");
const LOUCA = W(8, "louca"), ROUPA = W(8, "roupa"), COCHILO = W(8, "cochilo");
const SABE = W(9, "sabe");
const ENSINOU = W(10, "ensinou"), JUNTOS = W(10, "juntos");
const REGRA = W(11, "regra"), NUNCA = W(11, "nunca");
const PISCOU = W(12, "piscou"), ANDANDO12 = W(12, "andando");
// depois do "andando", volta ao quadro da abertura (seu close, antes de estalar os dedos) e corta: loop
const LOOP0 = ANDANDO12 + 0.8;
export const PARAR_TEMPO_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const DE_PE = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "feliz", ...extra });
const anda = (t: number, v = 8, a = 0.5) => ({ pernaE: Math.sin(t * v) * a, pernaD: -Math.sin(t * v) * a, bracoE: [Math.sin(t * v) * a * 0.8, -0.12] as [number, number], bracoD: [-Math.sin(t * v) * a * 0.8, 0.12] as [number, number] });

const FILHO: V3 = [0.4, 0, 1.2];
const PAI: V3 = [-3.0, 0, -1.6];
const GRELHA: V3 = [-3.0, 0, -0.4];

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; sala?: boolean; parado: boolean };

/** O mundo congelado do pátio: pai estátua na churrasqueira, vizinhos no meio do pulo, bola e pássaro no ar. */
const Congelados: React.FC<{ pai?: boolean; paiAnda?: number }> = ({ pai = true, paiAnda }) => (
  <>
    <Churrasqueira3D t={0} pos={GRELHA} />
    <Passaro3D t={0} pos={[1.6, 4.6, -2.0]} rotY={0.6} />
    <Caixa p={[3.4, 2.6, -3.2]} s={[0.5, 0.5, 0.5]} cor={C_BOLA} contorno={0.04} />
    {pai && paiAnda === undefined && (
      <Boneco3D tipo="pai" pos={PAI} social avental expr="feliz" pedra bracoD={[-1.3, 0.2]} segura={<Espeto3D rot={[PI / 2, 0, 0]} esc={0.6} pos={[0, 0, 0.6]} />} />
    )}
    {[[4.6, -4.2, "#ff8a3d"], [6.0, -3.0, "#5ad35a"]].map(([x, z, c]) => (
      <Boneco3D key={String(x)} tipo="filho" pos={[x as number, 0.9, z as number]} rotY={-0.6} expr="maniaca" camisaCor={c as string} boneCor="#c0392b"
        bracoE={[-2.7, -0.3]} bracoD={[-2.7, 0.3]} pernaE={-0.6} pernaD={0.3} />
    ))}
  </>
);
const C_BOLA = "#ffd23f";

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  if (k === 0) {
    // seu close: estala os dedos e o mundo congela; no "mãe" corta para ela andando no mundo parado
    const naMae = t >= MAE0 - 0.1;
    if (!naMae) {
      const e = exprSeq(t, [[0, "desconfiada"], [0.45, "maniaca"], [TEMPO0, "orgulhosa"], [TEMPO0 + 0.6, "choque"]]);
      return {
        parado: t >= TEMPO0,
        cam: closeRosto(FILHO, { rotY: 0, dist: t < PAROU ? 3.4 : 3.9 }),
        atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: e, bracoD: t >= PAROU - 0.1 && t < TEMPO0 + 0.5 ? [-2.5, 0.35] : [-0.2, 0.15] }) }],
        objs: <><Congelados />{t >= TEMPO0 && t < TEMPO0 + 0.5 && <Brilhos t={t} pos={[FILHO[0] + 0.9, 3.7, FILHO[2]]} raio={0.6} n={7} />}</>,
      };
    }
    const p = lerp3([3.6, 0, -1.0], [2.8, 0, 0.0], prog(t, MAE0, S[1] + 0.4));
    return {
      parado: true,
      cam: closeRosto(p, { rotY: -0.5, dist: 3.8 }),
      atores: [{ tipo: "mae", a: DE_PE(p, -0.5, { coroa: true, expr: exprSeq(t, [[MAE0, "desconfiada"], [ANDANDO0, "furiosa"]]), ...anda(t, 6, 0.4) }) }],
      objs: <Congelados />,
    };
  }

  if (k === 1) {
    // o mundo inteiro congelado (plano aberto) → o chinelo dourado vindo devagar na câmera
    const chinelo = t >= CHINELO - 0.1;
    const vem = prog(t, CHINELO - 0.1, S[2] + 0.1);
    return {
      parado: true,
      cam: chinelo ? { pos: [0.8, 2.6, 6.2], alvo: [1.6, 2.2, 0] } : { pos: lerp3([2.0, 6.5, 12.0], [1.6, 5.6, 10.5], prog(t, S[1], CHINELO)), alvo: [0.4, 2.0, -2.0] },
      atores: [
        { tipo: "mae", a: DE_PE([2.6, 0, 0.0], -0.4, { coroa: true, expr: "furiosa", bracoD: chinelo ? [-2.4, 0.3] : [0, 0.12], ...(chinelo ? {} : anda(t, 6, 0.4)) }) },
        { tipo: "filho", a: DE_PE(FILHO, 0.4, { expr: chinelo ? "choque" : "estrabica", suor: chinelo ? 1 : 0 }) },
      ],
      objs: (
        <>
          <Congelados />
          {chinelo && <Chinelo3D pos={lerp3([2.2, 3.4, 0.2], [0.9, 3.3, 2.6], vem)} rot={[0.4, t * 3, 0.3]} esc={1.0} brilho={0.7} />}
        </>
      ),
    };
  }

  if (k === 2) {
    // você corre feito louco; ela anda devagar… e já está lá te esperando
    const chegou = t >= PRIMEIRO - 0.1;
    const x = lerp3([0.4, 0, 1.2], [-5.5, 0, 1.0], prog(t, CORREU, PRIMEIRO - 0.1));
    if (chegou) {
      return {
        parado: true,
        cam: { pos: [-6.2, 2.9, 7.8], alvo: [-6.4, 2.0, 0.8] },
        atores: [
          { tipo: "filho", a: DE_PE([-5.5, 0, 1.2], -PI / 2 + 0.4, { expr: "choque", suor: 1, bracoE: [-2.5, -0.4], bracoD: [-2.5, 0.4] }) },
          { tipo: "mae", a: DE_PE([-7.4, 0, 0.6], PI / 2 - 0.3, { coroa: true, expr: "orgulhosa", bracoE: [-1.45, 0.95], bracoD: [-1.45, -0.95] }) },
        ],
        objs: <Congelados />,
      };
    }
    return {
      parado: true,
      cam: t < DEVAGAR - 0.2 ? { pos: soma(x, [-3.0, 2.8, 4.6]), alvo: soma(x, [0, 1.8, 0]) } : { pos: [-0.6, 2.8, 6.2], alvo: [2.4, 2.0, 0] },
      atores: [
        { tipo: "filho", a: DE_PE(x, -PI / 2, { expr: "maniaca", ...anda(t, 22, 1.0) }) },
        { tipo: "mae", a: DE_PE([2.6, 0, 0.0], -PI / 2, { coroa: true, expr: "desconfiada", ...anda(t, 3, 0.25) }) },
      ],
      objs: <><Congelados /><Poeira t={t} t0={CORREU} pos={soma(x, [0.8, 0, 0])} /></>,
    };
  }

  if (k === 3) {
    // atrás do pai, que virou estátua na churrasqueira
    const estatua = t >= ESTATUA - 0.15;
    return {
      parado: true,
      cam: estatua ? closeRosto(PAI, { rotY: 0.25, dist: 4.2 }) : { pos: [-1.2, 3.0, 6.8], alvo: [-3.0, 2.0, -1.6] },
      atores: [{ tipo: "filho", a: DE_PE([-2.2, 0, -2.6], 0.3, { expr: t >= ESCONDER ? "estrabica" : "choque", suor: 1,
        cabeca: [0, Math.sin(t * 6) * 0.2], bracoE: [-1.0, -0.3] }) }],
      objs: <Congelados />,
    };
  }

  if (k === 4) {
    // a picanha parada no ar: você pega… e ela viu
    const viu = t >= VIU - 0.1;
    if (viu) {
      return {
        parado: true,
        cam: closeRosto([2.4, 0, 0.6], { rotY: -0.6, dist: t >= VIU + 0.4 ? 3.3 : 3.9 }),
        atores: [{ tipo: "mae", a: DE_PE([2.4, 0, 0.6], -0.6, { coroa: true, expr: "furiosa", olhos: t >= VIU + 0.3 ? 0.8 : 0, bracoE: [-1.45, 0.95], bracoD: [-1.45, -0.95] }) }],
        objs: <Congelados />,
      };
    }
    const pegou = t >= PEGOU + 0.1;
    return {
      parado: true,
      cam: { pos: [-0.6, 3.4, 5.4], alvo: [-1.6, 2.6, -0.2] },
      atores: [{ tipo: "filho", a: DE_PE([-1.2, 0, 0.6], -0.5, { expr: pegou ? "apaixonada" : "maniaca", bochecha: pegou ? 0.7 : 0, bracoD: pegou ? [-1.6, 0.2] : [-2.4, 0.3],
        segura: pegou ? <Espeto3D rot={[PI / 2, 0, 0]} esc={0.7} pos={[0, 0, 0.6]} /> : undefined }) }],
      objs: <><Congelados pai={false} />{!pegou && <Espeto3D pos={[-1.7, 3.2, 0.4]} rot={[0.3, 0, 0.8]} esc={0.8} />}<Boneco3D tipo="pai" pos={PAI} social avental pedra expr="feliz" bracoD={[-2.4, 0.3]} /></>,
    };
  }

  if (k === 5) {
    // só você e ela no mundo parado (de cima, girando devagar)
    const a = rampa(t, S[5], S[6], 0.3, -0.5);
    return {
      parado: true,
      cam: { pos: [Math.sin(a) * 9, 9.5, Math.cos(a) * 9], alvo: [0, 1.0, 0] },
      atores: [
        { tipo: "filho", a: DE_PE([-1.0, 0, 0.5], PI / 2, { expr: t >= SO5 ? "estrabica" : "choque", suor: 1, segura: <Espeto3D rot={[PI / 2, 0, 0]} esc={0.6} pos={[0, 0, 0.6]} />, bracoD: [-1.3, 0.2] }) },
        { tipo: "mae", a: DE_PE([1.2, 0, 0.3], -PI / 2, { coroa: true, expr: "furiosa", bracoE: [-1.45, 0.95], bracoD: [-1.45, -0.95] }) },
      ],
      objs: <Congelados />,
    };
  }

  if (k === 6) {
    // a virada: ela senta no sofá, de olhos fechados, com a xícara — "finalmente, silêncio"
    const sentada = t >= SENTOU;
    const e = exprSeq(t, [[S[6], "desconfiada"], [SENTOU, "feliz"], [FINALMENTE - 0.1, "orgulhosa"]]);
    return {
      parado: true, sala: true,
      cam: t < FINALMENTE - 0.2 ? { pos: [2.6, 3.2, 5.2], alvo: [0, 1.8, -2.2] } : closeRosto([0, 0.2, -2.3], { rotY: 0, dist: 4.3 }),
      atores: [
        { tipo: "mae", a: sentada
          ? { pos: [0, 0.2, -2.3], rotY: 0, coroa: true, expr: e, pernaE: -PI / 2, pernaD: -PI / 2, bracoE: [-0.4, -0.5], bracoD: [-1.3, 0.2],
              segura: <Xicara3D t={t} rot={[1.3, 0, 0]} pos={[0, 0, 0.1]} esc={0.8} /> }
          : DE_PE([1.8, 0, -1.0], -0.8, { coroa: true, expr: e, ...anda(t, 6, 0.4) }) },
        { tipo: "filho", a: DE_PE([3.2, 0, 0.4], -0.7, { expr: t >= SILENCIO ? "choque" : "desconfiada", segura: <Espeto3D rot={[PI / 2, 0, 0]} esc={0.6} pos={[0, 0, 0.6]} />, bracoD: [-1.3, 0.2] }) },
      ],
    };
  }

  if (k === 7) {
    // ela parava o tempo todo dia: relógio parado atrás dela, calendário de ⏸ (2D)
    return {
      parado: true, sala: true,
      cam: closeRosto([0, 0, -1.4], { rotY: 0, dist: lerp3([5.4, 0, 0], [4.6, 0, 0], prog(t, S[7], S[8]))[0] }),
      atores: [{ tipo: "mae", a: DE_PE([0, 0, -1.4], 0, { coroa: true, expr: t >= TUDO7 - 0.3 ? "orgulhosa" : "desconfiada", bracoD: [-2.5, 0.35], bracoE: [-1.45, 0.95] }) }],
      objs: <Relogio3D pos={[0, 4.2, -4.4]} h={7.25} esc={0.55} />,
    };
  }

  if (k === 8) {
    // montagem: louça turbo → roupa dobrada em segundos → cochilo no sofá
    const cena = t < ROUPA - 0.1 ? 0 : t < COCHILO - 0.15 ? 1 : 2;
    const turbo = Math.sin(t * 40) * 0.35;
    if (cena === 0) return {
      parado: true, sala: true,
      cam: { pos: [1.6, 3.2, 4.4], alvo: [-0.4, 2.0, -1.6] },
      atores: [{ tipo: "mae", a: DE_PE([-0.4, 0, -0.9], PI, { coroa: true, expr: "maniaca", bracoD: [-1.1, 0.1 + turbo], bracoE: [-1.1, -0.1 - turbo] }) }],
      objs: <group position={[-0.4, 0, -2.1]}><Pia3D t={t * 6} pratos={10} /></group>,
    };
    if (cena === 1) {
      const n = Math.min(12, Math.floor((t - ROUPA + 0.1) * 14));
      return {
        parado: true, sala: true,
        cam: { pos: [1.0, 3.4, 5.2], alvo: [0, 2.0, -1.2] },
        atores: [{ tipo: "mae", a: DE_PE([-1.0, 0, -1.2], 0.4, { coroa: true, expr: "maniaca", bracoD: [-1.3 + turbo, 0.3], bracoE: [-1.3 - turbo, -0.3] }) }],
        objs: (
          <group position={[0.9, 0, -1.2]}>
            <Caixa p={[0, 0.6, 0]} s={[1.6, 1.2, 1.0]} cor="#d49b61" contorno={0.04} />
            {Array.from({ length: n }).map((_, i) => <Caixa key={i} p={[0, 1.28 + i * 0.16, 0]} s={[1.1, 0.14, 0.8]} cor={["#ff5fa2", "#3f8cff", "#5ad35a", "#ffd23f"][i % 4]} contorno={0.02} />)}
          </group>
        ),
      };
    }
    return {
      parado: true, sala: true,
      cam: { pos: [0.6, 3.0, 3.6], alvo: [0, 1.6, -2.3] },
      atores: [{ tipo: "mae", a: { pos: [0, 0.2, -2.3], rotY: 0, coroa: true, expr: "sono", pernaE: -PI / 2, pernaD: -PI / 2, cabeca: [0.25, 0.3], bracoE: [-0.3, -0.4], bracoD: [-0.3, 0.4] } }],
    };
  }

  if (k === 9) {
    // por isso ela sabe tudo: você no celular, ela atrás com a lupa
    return {
      parado: false, sala: true,
      cam: { pos: [1.4, 3.2, 6.8], alvo: [0.2, 2.2, -0.4] },
      atores: [
        { tipo: "filho", a: DE_PE([-0.4, 0, 0.4], 0.2, { expr: t >= SABE ? "choque" : "maniaca", bracoD: [-1.3, 0.15], segura: <Celular3D pos={[0, 0, 0.15]} rot={[1.3, 0, 0]} esc={1.3} /> }) },
        { tipo: "mae", a: DE_PE([0.9, 0, -1.4], -0.3, { coroa: true, expr: "desconfiada", bracoD: [-1.8, 0.2], segura: <Lupa3D rot={[1.8, 0, 0]} pos={[0, 0, 0.6]} esc={0.55} /> }) },
      ],
    };
  }

  if (k === 10) {
    // ela te ensina o truque: os dois estalam os dedos juntos e comemoram (ternura/vitória)
    const juntos = t >= JUNTOS - 0.3;
    const pulo = juntos ? Math.abs(Math.sin((t - JUNTOS) * 7)) * 0.6 : 0;
    return {
      parado: t >= ENSINOU + 0.3,
      cam: { pos: lerp3([0.4, 3.0, 8.2], [0.4, 2.8, 7.0], prog(t, S[10], S[11])), alvo: [0.4, 2.2, 0.4] },
      atores: [
        { tipo: "filho", a: DE_PE([-0.6, pulo, 0.6], 0.35, { expr: juntos ? "maniaca" : "apaixonada", bochecha: 0.6, bracoD: [-2.6, 0.35], bracoE: juntos ? [-2.6, -0.35] : [0, -0.12] }) },
        { tipo: "mae", a: DE_PE([1.4, pulo, 0.4], -0.35, { coroa: true, expr: juntos ? "maniaca" : "orgulhosa", bracoE: [-2.6, -0.35], bracoD: juntos ? [-2.6, 0.35] : [0, 0.12] }) },
      ],
      objs: (
        <>
          <Congelados />
          {juntos && <Brilhos t={t} pos={[0.4, 3.8, 0.5]} raio={1.3} n={10} />}
        </>
      ),
    };
  }

  if (k === 11) {
    // a regra: dedo na boca, close na mãe
    return {
      parado: true,
      cam: closeRosto([1.0, 0, 0.6], { rotY: -0.2, dist: t >= NUNCA ? 4.0 : 4.6 }),
      atores: [{ tipo: "mae", a: DE_PE([1.0, 0, 0.6], -0.2, { coroa: true, expr: t >= NUNCA ? "desconfiada" : "orgulhosa", bracoD: [-2.75, -0.55], cabeca: [0, 0.1] }) }],
      objs: <Congelados />,
    };
  }

  // 12: o pai pisca… e continua andando — o mundo dele não estava parado
  const piscou = t >= PISCOU - 0.05;
  const andando = t >= ANDANDO12 - 0.45;
  const p = andando ? lerp3(PAI, [-1.6, 0, 1.4], prog(t, ANDANDO12 - 0.45, LOOP0)) : PAI;
  return {
    parado: true,
    cam: piscou && !andando ? closeRosto(PAI, { rotY: -0.6, dist: 4.0 }) : { pos: [0.8, 3.0, 8.0], alvo: [-1.2, 2.0, -0.6] },
    atores: [
      { tipo: "pai", a: DE_PE(p, andando ? 0.5 : 0, { social: true, avental: true, pedra: !piscou, expr: piscou && t < PISCOU + 0.25 ? "sono" : piscou ? "orgulhosa" : "feliz",
        segura: <Espeto3D rot={[PI / 2, 0, 0]} esc={0.6} pos={[0, 0, 0.6]} />, ...(andando ? anda(t, 6, 0.4) : { bracoD: [-1.3, 0.2] as [number, number] }) }) },
      { tipo: "filho", a: DE_PE([1.2, 0, 1.4], -0.6, { expr: andando ? "choque" : "desconfiada", suor: andando ? 1 : 0 }) },
      { tipo: "mae", a: DE_PE([2.6, 0, 0.6], -0.6, { coroa: true, expr: andando ? "choque" : "orgulhosa", suor: andando ? 1 : 0 }) },
    ],
    objs: <Congelados pai={false} />,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} seguraE={a.seguraE} boca={a.boca} coroa={a.coroa}
      suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} pedra={a.pedra} social={a.social} avental={a.avental}
      camisaCor={a.camisaCor} boneCor={a.boneCor} />
  </group>
);

const TREMORES: [number, number, number][] = [[TEMPO0, 0.4, 0.12], [VIU + 0.3, 0.4, 0.12], [ANDANDO12, 0.4, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <ambientLight intensity={VIVO.luz.ambiente} />
      <hemisphereLight args={["#e6f6ff", "#9fe08a", 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {e.sala ? <Sala3D><Sofa3D pos={SOFA} /></Sala3D> : <Mundo3D t={e.parado ? TEMPO0 : t} />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Filtro do tempo parado: azul frio + borda escura + onda que se espalha no estalo. */
const TempoParado: React.FC<{ parado: boolean }> = ({ parado }) => {
  const { t } = useT();
  const onda = t - TEMPO0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {parado && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(120,190,255,0.10) 45%, rgba(40,60,140,0.45) 100%)" }} />}
      {onda >= 0 && onda < 0.6 && (
        <div style={{ position: "absolute", left: 540 - onda * 2200, top: 900 - onda * 2200, width: onda * 4400, height: onda * 4400, borderRadius: "50%",
          border: `${30 * (1 - onda / 0.6)}px solid rgba(190,230,255,0.85)` }} />
      )}
    </AbsoluteFill>
  );
};

/** Selo no alto o vídeo todo: ⏸ TEMPO PARADO (o recurso fixo de tela, como o contador do #24). */
const Selo: React.FC<{ parado: boolean }> = ({ parado }) => {
  const { t, fps } = useT();
  if (t < TEMPO0) return null;
  const alerta = t >= ANDANDO12 - 0.45 && t < LOOP0;
  const s = mola(t, TEMPO0, fps, 9, 260);
  const treme = alerta ? Math.sin(t * 50) * 5 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `translateX(${treme}px) scale(${0.4 + 0.6 * s})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 72, background: alerta ? "#ff4d5e" : parado ? "#4fd8ff" : "#5ad35a",
        color: "#ffffff", ...contorno(10) }}>{alerta ? "⚠ O PAI?!" : parado ? "⏸ TEMPO PARADO" : "▶ TEMPO NORMAL"}</span>
    </div>
  );
};

/** Calendário: um ⏸ por dia (cena 7). */
const Calendario: React.FC = () => {
  const { t, fps } = useT();
  if (t < DIA - 0.3 || t >= S[8]) return null;
  const dias = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 300, display: "flex", gap: 8, justifyContent: "center" }}>
      {dias.map((d, i) => {
        const s = mola(t, DIA - 0.3 + i * 0.08, fps, 10, 240);
        return (
          <div key={d} style={{ ...cartao, border: `6px solid ${COR.linha}`, borderRadius: 20, transform: `scale(${s})`, padding: "4px 6px", textAlign: "center", width: 120 }}>
            <div style={{ fontSize: 26, color: "#6b6f80" }}>{d}</div><div style={{ fontSize: 50 }}>⏸</div>
          </div>
        );
      })}
    </div>
  );
};

/** Zzz no cochilo e "REGRA Nº 1". */
const Extras: React.FC = () => {
  const { t, fps } = useT();
  const zzz = t >= COCHILO - 0.15 && t < S[9];
  const regra = t >= REGRA - 0.1 && t < S[12];
  const s = mola(t, REGRA - 0.1, fps, 9, 260);
  return (
    <>
      {zzz && [0, 1, 2].map((i) => {
        const d = ((t - COCHILO) * 1.2 + i * 0.33) % 1;
        return <div key={i} style={{ position: "absolute", left: 560 + i * 60 + d * 80, top: 620 - d * 260, fontFamily: "Poppins", fontWeight: 900, fontSize: 70 + i * 16,
          color: "#ffffff", opacity: 1 - d, ...contorno(10) }}>Z</div>;
      })}
      {regra && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", transform: `scale(${0.3 + 0.7 * s}) rotate(-4deg)` }}>
          <span style={{ ...cartao, display: "inline-block", padding: "8px 34px", fontSize: 76, background: COR.vermelho, color: "#ffffff", ...contorno(10) }}>📜 REGRA Nº 1</span>
        </div>
      )}
    </>
  );
};

const CHAVES = chavesAuto(F);

const SONS: { t: number; s: string; v: number }[] = [
  { t: PAROU, s: "whoosh", v: 0.4 }, { t: TEMPO0, s: "risco", v: 0.5 }, { t: TEMPO0 + 0.05, s: "grave", v: 0.45 }, { t: MAE0, s: "pop", v: 0.3 },
  { t: CONGELADO, s: "aura", v: 0.35 }, { t: CHINELO, s: "whoosh", v: 0.45 },
  { t: CORREU, s: "freio", v: 0.35 }, { t: PRIMEIRO, s: "erro", v: 0.45 },
  { t: ESTATUA, s: "martelo", v: 0.45 }, { t: PEGOU, s: "plim", v: 0.4 }, { t: VIU, s: "risco", v: 0.5 }, { t: VIU + 0.3, s: "grave", v: 0.5 },
  { t: S[5], s: "grilo", v: 0.4 }, { t: SENTOU, s: "pop", v: 0.35 }, { t: SILENCIO, s: "plim", v: 0.4 },
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: DIA - 0.3 + i * 0.08, s: "pop", v: 0.2 })),
  { t: LOUCA, s: "risco", v: 0.35 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: ROUPA + i * 0.12, s: "tecla", v: 0.25 })), { t: COCHILO, s: "piu", v: 0.35 },
  { t: SABE, s: "erro", v: 0.4 }, { t: ENSINOU, s: "aura", v: 0.4 }, { t: JUNTOS, s: "plim", v: 0.5 },
  { t: REGRA, s: "martelo", v: 0.4 }, { t: PISCOU, s: "piu", v: 0.45 }, { t: ANDANDO12 - 0.45, s: "grave", v: 0.5 }, { t: ANDANDO12, s: "alarme", v: 0.35 },
  { t: LOOP0, s: "whoosh", v: 0.45 },
];

export const ImaginaSoPararTempo3D: React.FC = () => {
  const { t } = useT();
  const tr = TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp * 100)).reduce((x, y) => soma(x, y), [0, 0, 0] as V3);
  const e = estado(t);
  const loop = t >= LOOP0;
  return (
    <AbsoluteFill style={{ background: VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <TempoParado parado={e.parado} />
      <AbsoluteFill style={{ transform: `translate(${tr[0]}px, ${tr[1]}px)` }}>
        <Marca3D />
        <Selo parado={e.parado} />
        <Calendario />
        <Extras />
        {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
        {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      </AbsoluteFill>
      <Flash picos={[TEMPO0, JUNTOS]} />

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
