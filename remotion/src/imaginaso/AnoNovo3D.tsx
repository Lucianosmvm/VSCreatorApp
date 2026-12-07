import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-29-ano-novo-na-sua-casa-mxd4lpv2/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Celular3D, Churrasqueira3D, Explosao3D, Sofa3D } from "./Objetos3D";
import { Onibus3D, Rua3D } from "./Cenarios3D";
import { Sala3D } from "../laemcasa/Kit";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #29: "E se o ANO NOVO fosse na SUA casa? 🎆" — padrão novo (tema próprio, para publicar 28–31/12).
// Dois recursos fixos no alto: "👥 CONVIDADOS" (4 → 400) e o relógio (23:50 → 00:00). O tio Nando traz "uns amigos"
// (ônibus lotado), churrasco pra 100, lentilha da vó, banda do vizinho, chão tremendo; virada "E aí…" com a luz
// acabando e a mãe acendendo a lanterna em cima do sofá; 400 lanternas na contagem; loop: "ano que vem é aqui de novo?".

const PASTA = "videos/imagina-so-29-ano-novo-na-sua-casa-mxd4lpv2/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
  camisaCor?: string; boneCor?: string; calcaCor?: string; oculos?: boolean;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const CASA0 = W(0, "casa");
const QUATRO = W(1, "4"), TIO1 = W(1, "tio"), AMIGOS = W(1, "amigos");
const ONIBUS = W(2, "ônibus"), LOTADO = W(2, "Lotado");
const CHURRAS = W(3, "churrasqueira"), CEM = W(3, "100");
const LENTILHA = W(4, "lentilha"), SORTE = W(4, "sorte");
const BANDA = W(5, "banda"), BUMBO = W(5, "bumbo");
const Q400 = W(6, "400"), DANCANDO = W(6, "dançando"), TREMER = W(6, "tremer");
const MINUTO = W(7, "minuto"), LUZ = W(7, "luz"), ACABOU = W(7, "acabou");
const SUBIU = W(8, "subiu"), LANTERNA = W(8, "lanterna");
const LANTERNAS = W(9, "lanternas"), DEZ = W(9, "Dez"), NOVE = W(9, "nove"), OITO = W(9, "oito");
const FELIZ = W(10, "Feliz"), TIO10 = W(10, "tio"), NOVO10 = W(10, "novo", 1);
const LOOP0 = NOVO10 + 0.7;
export const ANO_NOVO_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);

// ── recursos fixos de tela ────────────────────────────────────────────────
const convidados = (t: number): number => {
  if (t >= LOOP0) return 4;
  const k = cenaDe(t);
  if (k <= 1) return 4;
  if (k === 2) return Math.round(rampa(t, LOTADO, LOTADO + 0.8, 4, 60));
  if (k === 3) return Math.round(rampa(t, CEM - 0.2, CEM + 0.3, 60, 100));
  if (k === 4) return Math.round(rampa(t, S[4], S[5], 100, 150));
  if (k === 5) return Math.round(rampa(t, BANDA, BUMBO + 0.3, 150, 250));
  return Math.round(rampa(t, Q400 - 0.3, Q400 + 0.3, 250, 400));
};
const relogio = (t: number): string => {
  if (t >= LOOP0) return "23:50";
  const k = cenaDe(t);
  if (k === 10) return "00:00";
  if (k === 9) return t >= OITO ? "23:59:52" : t >= NOVE ? "23:59:51" : t >= DEZ ? "23:59:50" : "23:59:40";
  return ["23:50", "23:51", "23:52", "23:53", "23:54", "23:55", "23:57", "23:59", "23:59"][k];
};

// ── posições ──────────────────────────────────────────────────────────────
const MAE: V3 = [0, 0, 0.8];
const DAVI: V3 = [-1.5, 0, 1.2];
const PAI: V3 = [1.5, 0, 1.0];
const VO: V3 = [-2.8, 0, 0.6];
const TIO: V3 = [2.8, 0, 0.8];
const SOFA: V3 = [0, 0, -3.2];
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const rosto = (p: V3, rotY = 0, dist = 3.6): Plano => closeRosto(p, { rotY, dist });
const TIO_ROUPA = { oculos: true, camisaCor: "#e0a020", calcaCor: "#5b6070" };
const VIZ_ROUPA = { camisaCor: "#e0364f", calcaCor: "#2b2b33", boneCor: "#ffffff" };

// ── multidão e objetos ────────────────────────────────────────────────────
const ROUPAS = ["#ff5fa2", "#3f8cff", "#5ad35a", "#ffd23f", "#ff8a3d", "#7b4bd6", "#00b8d4", "#e0364f", "#ffffff"];
const PELES = ["#f2c49b", "#d9a273", "#a8714a", "#f6d3b3"];
/** pessoa simples (barata) para a multidão; `danca` pula, `lanterna` acende uma luz em cima da mão */
const Gente: React.FC<{ pos: V3; i: number; t: number; danca?: number; lanterna?: boolean; escuro?: boolean }> = ({ pos, i, t, danca = 0, lanterna = false, escuro = false }) => {
  const y = danca * Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.35;
  const roupa = escuro ? "#2a2a40" : ROUPAS[i % ROUPAS.length];
  const pele = escuro ? "#3a3a55" : PELES[i % PELES.length];
  return (
    <group position={[pos[0], pos[1] + y, pos[2]]} rotation={[0, Math.sin(i * 2.1) * 0.4, 0]}>
      <Caixa p={[0, 0.45, 0]} s={[0.55, 0.9, 0.35]} cor={escuro ? "#20202e" : "#33384a"} contorno={0.03} />
      <Caixa p={[0, 1.35, 0]} s={[0.8, 0.9, 0.5]} cor={roupa} contorno={0.04} />
      <Caixa p={[0, 2.15, 0]} s={[0.72, 0.7, 0.66]} cor={pele} contorno={0.04} />
      <Caixa p={[0, 2.55, 0]} s={[0.76, 0.18, 0.7]} cor={escuro ? "#15151f" : ["#3a2416", "#1d1530", "#c9a060", "#7a3a1a"][i % 4]} contorno={0.03} />
      <group position={[0.5, 1.7, 0]} rotation={[0, 0, lanterna || danca > 0 ? 2.6 + Math.sin(t * 6 + i) * 0.3 : 0.1]}>
        <Caixa p={[0, -0.35, 0]} s={[0.22, 0.7, 0.22]} cor={roupa} contorno={0.03} />
        {lanterna && <Caixa p={[0, -0.8, 0]} s={[0.18, 0.18, 0.18]} cor="#fff6c2" contorno={0} brilho="#fff6c2" forca={1} sombra={false} />}
      </group>
    </group>
  );
};
/** n pessoas espalhadas pela sala, atrás da família */
const Multidao: React.FC<{ t: number; n: number; danca?: number; lanterna?: boolean; escuro?: boolean }> = ({ t, n, danca = 0, lanterna = false, escuro = false }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const fila = Math.floor(i / 7), col = i % 7;
      const x = -5.4 + col * 1.8 + (fila % 2) * 0.9;
      const z = -0.9 - fila * 1.2;
      return <Gente key={i} pos={[x, 0, z]} i={i} t={t} danca={danca} lanterna={lanterna} escuro={escuro} />;
    })}
  </>
);
/** pessoas saindo do ônibus pela porta (x da porta) */
const SaindoOnibus: React.FC<{ t: number; t0: number; porta: V3 }> = ({ t, t0, porta }) => (
  <>
    {Array.from({ length: 12 }).map((_, i) => {
      const d = (t - t0) * 2.2 - i * 0.35;
      if (d < 0) return null;
      const p: V3 = [porta[0] - Math.min(d, 3) * 1.1 + (i % 3) * 0.4, 0, porta[2] - Math.min(d, 3) * 0.9 - (i % 2) * 0.6];
      return <Gente key={i} pos={p} i={i + 3} t={t} danca={0.5} />;
    })}
  </>
);
const Confete: React.FC<{ t: number; t0: number; n?: number; centro?: V3 }> = ({ t, t0, n = 30, centro = [0, 0, 0] }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const d = t - t0 - (i % 6) * 0.05;
      if (d < 0) return null;
      const y = 6.5 - ((d * 2.2 + i * 0.37) % 7);
      return <Caixa key={i} p={[centro[0] - 4 + ((i * 1.37) % 8), y, centro[2] - 1 + ((i * 0.91) % 3)]} s={[0.16, 0.16, 0.03]}
        rot={[d * 5 + i, d * 3, i]} cor={ROUPAS[i % ROUPAS.length]} contorno={0} sombra={false} />;
    })}
  </>
);
const Panela: React.FC<{ pos?: V3; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[0.8, 0.5, 0.8]} cor="#9aa3ad" contorno={0.04} />
    <Caixa p={[0, 0.26, 0]} s={[0.7, 0.04, 0.7]} cor="#8a5a2c" contorno={0} />
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.5, 0.15, 0]} s={[0.2, 0.08, 0.12]} cor="#5b6070" contorno={0.02} />)}
  </group>
);
const Bumbo: React.FC<{ pos?: V3; esc?: number; bate?: number }> = ({ pos = [0, 0, 0], esc = 1, bate = 0 }) => (
  <group position={pos} scale={esc * (1 + bate * 0.08)}>
    <Caixa s={[1.2, 1.2, 0.7]} cor="#e0364f" contorno={0.05} />
    <Caixa p={[0, 0, 0.36]} s={[1.0, 1.0, 0.02]} cor="#ffffff" contorno={0.02} />
    <Caixa p={[0, 0, 0.38]} s={[0.4, 0.4, 0.02]} cor="#ffd23f" contorno={0} />
  </group>
);
const Fumaca: React.FC<{ t: number; pos: V3 }> = ({ t, pos }) => (
  <>
    {Array.from({ length: 8 }).map((_, i) => {
      const d = (t * 0.8 + i * 0.125) % 1;
      return <Caixa key={i} p={[pos[0] + Math.sin(i * 2) * 0.4 + d * 0.6, pos[1] + d * 4, pos[2]]} s={[0.5 + d, 0.5 + d, 0.5 + d]} cor="#d8d8e0" contorno={0} sombra={false} opacidade={0.7 * (1 - d)} />;
    })}
  </>
);

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; luz?: number; rua?: boolean };
const mae = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "mae", a: { pos: MAE, rotY: 0, coroa: true, expr: "feliz", ...o } });
const tio = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "pai", a: { pos: TIO, rotY: -0.4, expr: "maniaca", ...TIO_ROUPA, ...o } });
const familia = (expr: Expr, extra: Partial<Ator> = {}): { a: Ator; tipo: Tipo }[] => [
  { tipo: "avo", a: { pos: VO, rotY: 0.3, expr, ...extra } },
  { tipo: "filho", a: { pos: DAVI, rotY: 0.2, expr, ...extra } },
  mae({ expr, ...extra }),
  { tipo: "pai", a: { pos: PAI, rotY: -0.2, expr, ...extra } },
  tio({ expr, ...extra }),
];
const LARGO: Plano = { pos: [0, 4.6, 10.4], alvo: [0, 2.0, -0.8], fov: 56 };

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  // ABERTURA: close na mãe — "o Ano Novo vai ser na sua casa"
  if (k === 0) {
    const e = exprSeq(t, [[0, "desconfiada"], [0.45, "choque"], [CASA0 - 0.2, "estrabica"], [CASA0 + 0.3, "maniaca"]]);
    return {
      cam: { pos: [MAE[0] - 0.6, 3.0, MAE[2] + (t < CASA0 ? 4.4 : 5.2)], alvo: [MAE[0], 2.5, MAE[2]], fov: 46 },
      atores: [mae({ expr: e, ...(t >= CASA0 ? bracosCima : {}) })],
      objs: <Confete t={t} t0={CASA0} n={24} centro={MAE} />,
    };
  }
  // mãe convidou 4 / tio Nando "vou levar uns amigos"
  if (k === 1) {
    const tioFala = t >= TIO1 - 0.1;
    return {
      cam: tioFala ? rosto(TIO, -0.4, 3.6) : { pos: [MAE[0] - 0.6, 3.0, MAE[2] + 5.2], alvo: [MAE[0], 2.4, MAE[2]], fov: 46 },
      atores: tioFala
        ? [tio({ expr: exprSeq(t, [[TIO1 - 0.1, "orgulhosa"], [AMIGOS - 0.3, "desconfiada"], [AMIGOS + 0.2, "maniaca"]]), bracoD: [-1.4, 0.4] })]
        : [mae({ expr: "orgulhosa", bracoD: [-2.0, 0.2], segura: <Celular3D esc={1.4} /> })],
    };
  }
  // chegou um ônibus. Lotado.
  if (k === 2) {
    const x = rampa(t, S[2], ONIBUS + 0.5, 22, 4.0);
    return {
      rua: true,
      cam: t < LOTADO - 0.1 ? { pos: [-2.0, 3.6, 9.0], alvo: [2.0, 1.8, -0.5], fov: 54 } : { pos: [0.0, 3.8, 9.6], alvo: [0.8, 1.6, -2.0], fov: 56 },
      atores: [mae({ pos: [-2.4, 0, -2.6], rotY: 0.7, expr: t >= LOTADO ? "choque" : "desconfiada", ...(t >= LOTADO ? bracosCima : {}) })],
      objs: <><Onibus3D pos={[x, 0, 0.4]} rodas={x * 1.2} />{t >= LOTADO - 0.1 && <SaindoOnibus t={t} t0={LOTADO - 0.1} porta={[x - 2.6, 0, -0.9]} />}</>,
    };
  }
  // churrasqueira pra 100
  if (k === 3) {
    const CH: V3 = [1.4, 0, -0.6];
    return {
      rua: true,
      cam: t < CEM - 0.2 ? rosto([-0.8, 0, 0.6], 0.4, 3.8) : { pos: [0.2, 4.6, 9.4], alvo: [0.6, 2.2, -0.8], fov: 54 },
      atores: [{ tipo: "pai", a: { pos: [-0.8, 0, 0.6], rotY: 0.4, expr: exprSeq(t, [[S[3], "orgulhosa"], [CHURRAS, "maniaca"], [CEM, "choque"]]),
        ...(t >= CEM ? bracosCima : { bracoD: [-1.4, 0.3] as [number, number] }) } }],
      objs: <><Churrasqueira3D t={t} pos={CH} esc={t >= CEM - 0.2 ? 2.2 : 1.2} /><Fumaca t={t} pos={[CH[0], 3.0, CH[2]]} />
        {t >= CEM - 0.2 && <Multidao t={t} n={10} danca={0.3} />}</>,
    };
  }
  // lentilha da vó pra dar sorte
  if (k === 4) {
    return {
      cam: t < SORTE - 0.3 ? rosto(VO, 0.3, 3.8) : { pos: [-1.2, 4.0, 8.8], alvo: [-1.6, 1.8, -0.6], fov: 54 },
      atores: [{ tipo: "avo", a: { pos: VO, rotY: 0.3, expr: exprSeq(t, [[S[4], "orgulhosa"], [LENTILHA, "maniaca"], [SORTE, "apaixonada"]]),
        bracoE: [-1.5, -0.3], bracoD: [-1.5, 0.3], segura: <Panela esc={1.1} />, bochecha: 0.5 } }],
      objs: <><Multidao t={t} n={14} danca={0.2} />{t >= SORTE && <Brilhos t={t} pos={[VO[0], 3.0, VO[2]]} raio={1.0} n={8} cor="#ffd23f" />}</>,
    };
  }
  // o vizinho e a banda com bumbo
  if (k === 5) {
    const bate = t >= BUMBO ? Math.max(0, Math.sin((t - BUMBO) * 14)) : 0;
    const VIZ: V3 = [1.2, 0, 1.0];
    return {
      cam: t < BUMBO - 0.1 ? rosto(VIZ, -0.3, 3.8) : { pos: [0.6, 3.8, 8.6], alvo: [0.8, 1.8, -0.4], fov: 54 },
      atores: [{ tipo: "pai", a: { pos: VIZ, rotY: -0.3, ...VIZ_ROUPA, expr: exprSeq(t, [[S[5], "orgulhosa"], [BUMBO, "maniaca"]]),
        bracoD: [-1.2 - bate * 0.8, 0.4], bracoE: [-1.2, -0.4] } }],
      objs: <><Bumbo pos={[VIZ[0], 1.4, VIZ[2] + 0.9]} bate={bate} /><Multidao t={t} n={18} danca={t >= BUMBO ? 1 : 0.2} /></>,
    };
  }
  // 400 pessoas dançando, o chão treme
  if (k === 6) {
    return {
      cam: { pos: lerp3([0, 7.0, 13.0], [0, 5.2, 10.8], prog(t, S[6], S[7])), alvo: [0, 1.6, -2.0], fov: 58 },
      atores: familia("maniaca", bracosCima),
      objs: <Multidao t={t} n={35} danca={1} />,
    };
  }
  // VIRADA: faltando 1 minuto, a luz acabou
  if (k === 7) {
    const escuro = t >= ACABOU - 0.05;
    return {
      cam: escuro ? rosto(DAVI, 0.2, 3.8) : LARGO,
      atores: familia(escuro ? "medo" : "maniaca", escuro ? {} : bracosCima),
      objs: <Multidao t={t} n={35} danca={escuro ? 0 : 1} escuro={escuro} />,
      luz: escuro ? 0.18 : 1,
    };
  }
  // a mãe sobe no sofá e acende a lanterna
  if (k === 8) {
    const subiu = t >= SUBIU;
    const acesa = t >= LANTERNA - 0.1;
    const P: V3 = subiu ? [SOFA[0], 0.95, SOFA[2] + 0.2] : [SOFA[0], 0, SOFA[2] + 1.4];
    return {
      cam: { pos: [P[0] - 0.8, 3.2, P[2] + 6.0], alvo: [P[0], 2.8 + P[1] * 0.6, P[2]], fov: 48 },
      atores: [mae({ pos: P, expr: acesa ? "orgulhosa" : "desconfiada", bracoD: acesa ? [-2.8, 0.2] : [-0.4, 0.3],
        segura: acesa ? <group><Celular3D esc={1.4} /><Caixa p={[0, 0.5, 0]} s={[0.3, 0.3, 0.3]} cor="#fff6c2" contorno={0} brilho="#fff6c2" forca={1} sombra={false} /></group> : undefined })],
      objs: <>{acesa && <Brilhos t={t} pos={[P[0] + 0.4, P[1] + 4.0, P[2] + 0.4]} raio={0.9} n={10} cor="#fff6c2" />}<Multidao t={t} n={21} escuro /></>,
      luz: acesa ? 0.4 : 0.18,
    };
  }
  // 400 lanternas: contagem regressiva
  if (k === 9) {
    return {
      cam: { pos: lerp3([0, 4.8, 11.4], [0, 3.8, 8.8], prog(t, S[9], S[10])), alvo: [0, 2.4, -1.6], fov: 56 },
      atores: familia("apaixonada"),
      objs: <><Multidao t={t} n={35} lanterna escuro /><Brilhos t={t} pos={[0, 4.2, -2.4]} raio={4.0} n={20} cor="#fff6c2" /></>,
      luz: 0.4,
    };
  }
  // FELIZ ANO NOVO! … e o tio Nando
  const tioFala = t >= TIO10 - 0.1;
  return {
    cam: tioFala ? rosto(TIO, -0.4, 3.6) : LARGO,
    atores: tioFala ? [tio({ expr: exprSeq(t, [[TIO10 - 0.1, "orgulhosa"], [NOVO10 - 0.3, "maniaca"]]), bracoD: [-1.4, 0.4] })] : familia("apaixonada", { bochecha: 0.6, ...bracosCima }),
    objs: <>
      <Confete t={t} t0={FELIZ} n={40} />
      {!tioFala && <Multidao t={t} n={35} danca={1} />}
      <Explosao3D t={t} t0={FELIZ} pos={[-4.2, 3.8, -4.2]} esc={0.7} />
      <Explosao3D t={t} t0={FELIZ + 0.4} pos={[-4.0, 3.4, -4.2]} esc={0.6} />
    </>,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha}
      camisaCor={a.camisaCor} boneCor={a.boneCor} calcaCor={a.calcaCor} oculos={a.oculos} />
  </group>
);

const TREMORES: [number, number, number][] = [[CASA0, 0.3, 0.08], [LOTADO, 0.4, 0.1], [BUMBO, 0.6, 0.1], [TREMER, 0.9, 0.22], [ACABOU, 0.3, 0.08], [FELIZ, 0.5, 0.14]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const luz = e.luz ?? 1;
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente * luz} color={k >= 7 && k <= 9 ? "#b8b8ff" : "#ffffff"} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55 * luz]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * luz} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {e.rua ? <Rua3D desloc={0} /> : <><Sala3D /><Sofa3D pos={SOFA} esc={1.2} /></>}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** convidados + relógio, no alto, o vídeo todo */
const Painel: React.FC = () => {
  const { t, fps } = useT();
  const n = convidados(t);
  const h = relogio(t);
  const marcos = [QUATRO, LOTADO, CEM, BANDA, Q400, ACABOU, DEZ, NOVE, OITO, FELIZ, LOOP0];
  const ult = Math.max(0, ...marcos.filter((m) => t >= m));
  const p = 1 + 0.2 * (1 - Math.min(1, mola(t, ult, fps, 9, 300)));
  const meia = h === "00:00";
  const cheio = n >= 400 && t < LOOP0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16, transform: `scale(${p})` }}>
      <span style={{ ...cartao, padding: "6px 22px", fontSize: 58, whiteSpace: "nowrap", background: cheio ? COR.vermelho : "#ffffff",
        color: cheio ? "#ffffff" : COR.linha, ...(cheio ? contorno(8) : {}) }}>👥 {n}</span>
      <span style={{ ...cartao, padding: "6px 22px", fontSize: 58, whiteSpace: "nowrap", background: meia ? "#ffd23f" : "#241c46", color: meia ? COR.linha : "#ffffff",
        boxShadow: meia ? "0 0 40px #ffd23f, 0 12px 0 rgba(0,0,0,.25)" : cartao.boxShadow }}>🕛 {h}</span>
    </div>
  );
};
/** contagem regressiva gigante (10, 9, 8…) */
const Contagem: React.FC = () => {
  const { t, fps } = useT();
  if (t >= LOOP0 || cenaDe(t) !== 9 || t < DEZ - 0.05) return null;
  const n = t >= OITO ? 8 : t >= NOVE ? 9 : 10;
  const t0 = n === 8 ? OITO : n === 9 ? NOVE : DEZ;
  const s = mola(t, t0 - 0.05, fps, 9, 260);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 380,
      color: "#fff6c2", transform: `scale(${0.4 + 0.6 * s})`, textShadow: "0 0 60px #ffd23f", ...contorno(18) }}>{n}</div>
  );
};

const BANNERS: Banner[] = [
  { t0: AMIGOS + 0.1, t1: S[2], txt: "😎 \"UNS AMIGOS\"", y: 330, tam: 92 },
  { t0: LOTADO, t1: S[3], txt: "🚌 LOTADO!", y: 330, tam: 110, cor: "#ffffff" },
  { t0: CEM, t1: S[4], txt: "🔥 CHURRASCO PRA 100", y: 330, tam: 82 },
  { t0: SORTE, t1: S[5], txt: "🍀 LENTILHA DA SORTE", y: 330, tam: 82, cor: "#5ad35a" },
  { t0: BUMBO, t1: S[6], txt: "🥁 TUM TUM TUM", y: 330, tam: 96 },
  { t0: TREMER, t1: S[7], txt: "⚠️ CHÃO TREMENDO", y: 330, tam: 90, cor: COR.vermelho },
  { t0: ACABOU, t1: S[8], txt: "🌑 ACABOU A LUZ", y: 330, tam: 96, cor: "#c8d0e8" },
  { t0: FELIZ, t1: TIO10 - 0.1, txt: "🎆 FELIZ ANO NOVO! 🎆", y: 330, tam: 86 },
];
const CHAVES = chavesAuto(F)
  .filter((c) => c.txt.length > 1 && !BANNERS.some((b) => c.t >= b.t0 - 0.3 && c.t <= b.t1) && !(c.t >= DEZ - 0.2 && c.t < S[10]))
  .map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: CASA0, s: "plim", v: 0.5 }, { t: QUATRO, s: "pop", v: 0.4 }, { t: AMIGOS, s: "risco", v: 0.35 },
  { t: ONIBUS, s: "whoosh", v: 0.45 }, { t: LOTADO, s: "impacto", v: 0.45 },
  { t: CEM, s: "contagem", v: 0.4 }, { t: SORTE, s: "plim", v: 0.4 },
  ...[0, 1, 2, 3].map((i) => ({ t: BUMBO + i * 0.45, s: "impacto", v: 0.3 })),
  { t: Q400, s: "contagem", v: 0.45 }, { t: TREMER, s: "grave", v: 0.5 },
  { t: ACABOU, s: "erro", v: 0.45 }, { t: LANTERNA, s: "plim", v: 0.45 }, { t: LANTERNAS, s: "aura", v: 0.45 },
  { t: DEZ, s: "tecla", v: 0.45 }, { t: NOVE, s: "tecla", v: 0.45 }, { t: OITO, s: "tecla", v: 0.45 },
  { t: FELIZ, s: "impacto", v: 0.55 }, { t: FELIZ + 0.4, s: "plim", v: 0.5 }, { t: LOOP0, s: "whoosh", v: 0.4 },
];

export const ImaginaSoAnoNovo3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const k = loop ? 0 : cenaDe(t);
  const noite = k >= 7 && k <= 9;
  const festa = k === 10;
  return (
    <AbsoluteFill style={{ background: noite ? "#1a1a3a" : festa ? VIVO.ceuRoxo : VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {noite && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(20,20,60,0) 35%, rgba(10,10,40,0.6) 100%)" }} />}
      {festa && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,210,63,0) 55%, rgba(255,95,162,0.3) 100%)" }} />}
      <Marca3D />
      <Painel />
      <Contagem />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[CASA0, FELIZ]} />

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
