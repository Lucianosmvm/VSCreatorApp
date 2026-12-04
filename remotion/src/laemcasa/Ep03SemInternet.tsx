import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/la-em-casa-ep03-sem-internet-mx8ynbyw/timeline.json";
import { COR, mola, useT } from "../imaginaso/Bloco";
import { Brilhos, Camera, Caixa, Mundo3D, VIVO, closeRosto, exprSeq, tremor, type Expr } from "../imaginaso/Bloco3D";
import { Antena3D, Bola3D, CadeiraBalanco3D, Cachorro3D, Celular3D, Churrasqueira3D, Espeto3D, Passaro3D, Roteador3D, Sofa3D, WifiIcone3D, Xicara3D } from "../imaginaso/Objetos3D";
import { Chave3D, Faixa3D, Flash, chavesAuto, montarFala, type Banner } from "../imaginaso/Camada2D";
import { Atores, type Ator, CorteVertical, Cozinha3D, Legenda169, Quarto3D, SENT, SOFA, Sala3D, Selo, cartao, passo, useVertical, type V3 } from "./Kit";

// LÁ EM CASA — EP03 "Sem internet" (16:9, ~3:12), no PADRÃO NOVO (modelo Skylox, 04/12/2026):
// close no rosto no quadro 0 com cara nova a cada ~0,7 s, VIVO, palavra-chave gigante (Chave3D), recurso fixo de tela
// (relógio do dia + barrinhas de Wi-Fi), virada "E aí…" aos ~80%, final com ternura e loop (a última fala repete a primeira).

const PASTA = "videos/la-em-casa-ep03-sem-internet-mx8ynbyw/";
const F = montarFala(tl, { vel: 1.0, inicio: 0.3 });
const { S, W } = F;
const C = tl.cenas;
const PI = Math.PI;
const FIM = (k: number) => S[k] + C[k].fala;
const QUEM = C.map((c) => c.quem);
const N = C.length;
export const EP03_DUR = FIM(N - 1) + 0.5;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
type Plano = { pos: V3; alvo: V3; fov?: number };
const lerpPlano = (a: Plano, b: Plano, q: number): Plano => ({ pos: lerp3(a.pos, b.pos, q), alvo: lerp3(a.alvo, b.alvo, q), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * q });
const rosto = (p: V3, rotY = 0, dist = 3.6): Plano => closeRosto(p, { rotY, dist });

// ── marcos ───────────────────────────────────────────────────────────────
const CAIU = W(0, "caiu!");
const TENT0 = S[5] + 0.6, TENT47 = W(6, "Tentativa");
const FUMACA_R = FIM(6) - 0.3;
const BARRA = W(11, "barrinha!");
const POMBO = FIM(11) - 0.2;
const GRILO1 = FIM(18) + 0.1, GRILO2 = FIM(19) + 0.1;
const TROVAO = W(28, "banco.") - 0.1;
const DADO = S[32];
const GRADE = S[33] + 0.2, SOLTA = W(34, "menino!");
const VIRADA = S[37];
const VOLTA = FIM(39) + 0.3;
const PUXA = FIM(46) - 0.4;

/** hora do dia na tela (recurso fixo): sobe com a história, 08:00 → 22:00, e volta a 08:00 no loop */
const HORAS: [number, number][] = [[0, 8], [5, 8.5], [9, 9.25], [13, 10], [16, 11], [20, 13], [23, 14], [26, 15], [31, 17], [38, 22], [47, 8]];
const horaDe = (t: number) => {
  const k = cenaDe(t);
  if (k === 37) return 17 + 5 * prog(t, VIRADA + 0.3, FIM(37) + 2.2);
  let h = 8;
  for (const [kk, hh] of HORAS) if (k >= kk) h = hh;
  return h;
};
/** barrinhas de Wi-Fi: 0 o dia todo; 1 no telhado até o pombo; 3 quando a internet volta; 0 de novo depois que a mãe puxa o cabo */
const barrasDe = (t: number) => (t >= BARRA - 0.1 && t < POMBO + 0.3 ? 1 : t >= VOLTA && t < PUXA ? 3 : 0);

// ── posições e poses ──────────────────────────────────────────────────────
const DAVI_Q: V3 = [0, 0, 0.6];
const MAE_C: V3 = [0, 0, -1.0];
const ROT: V3 = [3.8, 1.15, -2.2];
const PAI_R: V3 = [3.8, 0, -3.4];
const CADEIRA: V3 = [-5.4, 0, -1.4];
const GRELHA: V3 = [2.6, 0, -3.2];
const TELHADO: V3 = [1.2, 7.6, -7.3];
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const bracosCruzados = { bracoE: [-1.3, 0.9] as [number, number], bracoD: [-1.3, -0.9] as [number, number] };
const segurando = { bracoE: [-1.4, -0.35] as [number, number], bracoD: [-1.4, 0.35] as [number, number] };
const mao = { bracoD: [-1.5, 0.2] as [number, number] };
const NO_CHAO = -0.68; // y de quem senta no chão com as pernas para frente (SENT)
const DEITADO: V3 = [-PI / 2, 0, 0];

// ── objetos pequenos ─────────────────────────────────────────────────────
const celular = <Celular3D pos={[0, 0, 0.15]} rot={[1.3, 0, 0]} esc={1.2} />;
const Panela: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Caixa p={[0, 0.2, 0]} s={[1.15, 0.45, 1.15]} cor="#b8c4cc" contorno={0.04} />
    <Caixa p={[0.75, 0.3, 0]} s={[0.5, 0.1, 0.12]} cor="#33384a" contorno={0.02} />
  </group>
);
const Girassol: React.FC<{ pos?: V3; esc?: number; rot?: V3 }> = ({ pos = [0, 0, 0], esc = 1, rot = [0, 0, 0] }) => (
  <group position={pos} scale={esc} rotation={rot}>
    <Caixa p={[0, -0.45, 0]} s={[0.07, 0.9, 0.07]} cor="#3f9b4a" contorno={0.015} />
    <Caixa s={[0.5, 0.5, 0.08]} cor="#ffd23f" contorno={0.025} />
    <Caixa p={[0, 0, 0.05]} s={[0.22, 0.22, 0.04]} cor="#7a4a2a" contorno={0} />
  </group>
);
const Cesta: React.FC<{ pos?: V3; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[0.9, 0.45, 0.6]} cor="#c98a4a" contorno={0.03} />
    {[-0.25, 0, 0.25].map((x, i) => <Girassol key={x} pos={[x, 0.6 + (i % 2) * 0.15, 0]} esc={0.7} />)}
  </group>
);
const Notebook: React.FC<{ pos?: V3; rot?: V3 }> = ({ pos = [0, 0, 0], rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <Caixa s={[0.9, 0.06, 0.6]} cor="#9aa5b1" contorno={0.02} />
    <Caixa p={[0, 0.3, -0.3]} s={[0.9, 0.6, 0.05]} cor="#9aa5b1" contorno={0.02} />
  </group>
);
const Notas: React.FC<{ pos?: V3 }> = ({ pos = [0, 0, 0] }) => (
  <group position={pos}>
    {[0, 1, 2, 3].map((i) => <Caixa key={i} p={[i * 0.08, 0, 0]} s={[0.5, 0.26, 0.02]} rot={[0, 0, -0.3 + i * 0.2]} cor={i % 2 ? "#9ccc65" : "#ffd23f"} contorno={0.01} />)}
  </group>
);
const CaixaJogos: React.FC<{ pos?: V3 }> = ({ pos = [0, 0, 0] }) => (
  <group position={pos}>
    {["#e0364f", "#3f8cff", "#5ad35a"].map((c, i) => <Caixa key={c} p={[0, i * 0.22, 0]} s={[1.0 - i * 0.1, 0.2, 0.7]} cor={c} contorno={0.025} />)}
  </group>
);
/** tabuleiro do "jogo do banco" no tapete (sem marca: só casas coloridas) */
const Tabuleiro: React.FC = () => (
  <group position={[0, 0.06, 0.4]}>
    <Caixa s={[2.6, 0.06, 2.6]} cor="#e9fbe3" contorno={0.03} />
    {Array.from({ length: 16 }).map((_, i) => {
      const lado = Math.floor(i / 4), j = i % 4, d = -1.05 + j * 0.7;
      const [x, z] = [[d, -1.05], [1.05, d], [-d, 1.05], [-1.05, -d]][lado];
      return <Caixa key={i} p={[x, 0.04, z]} s={[0.42, 0.03, 0.42]} cor={["#e0364f", "#3f8cff", "#ffd23f", "#5ad35a"][lado]} contorno={0.01} />;
    })}
  </group>
);
const Dado: React.FC<{ t: number }> = ({ t }) => {
  if (t < DADO - 0.2 || t > S[34]) return null;
  const q = prog(t, DADO - 0.2, DADO + 0.9);
  return (
    <group position={[-0.8 + q * 1.4, 0.5 + Math.abs(Math.sin(q * PI * 3)) * (1 - q) * 1.5, 0.4]} rotation={[q * 9, q * 6, 0]}>
      <Caixa s={[0.7, 0.7, 0.7]} cor="#ffffff" contorno={0.04} />
      <Caixa p={[0, 0.36, 0]} s={[0.14, 0.02, 0.14]} cor={COR.vermelho} contorno={0} />
    </group>
  );
};
const Grades: React.FC<{ t: number; pos: V3; rotY?: number }> = ({ t, pos, rotY = 0 }) => {
  if (t < GRADE || t > S[36]) return null;
  const voa = prog(t, SOLTA, SOLTA + 0.6);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[-0.75, -0.25, 0.25, 0.75].map((x, i) => (
        <Caixa key={x} p={[x + voa * (i - 1.5) * 3, 1.0 + voa * 3, 0.9 + voa * 2]} rot={[voa * 4, 0, voa * (i - 1.5)]} s={[0.12, 2.2, 0.12]} cor="#c98a4a" contorno={0.025} />
      ))}
      {voa === 0 && <Caixa p={[0, 2.1, 0.9]} s={[1.8, 0.12, 0.12]} cor="#c98a4a" contorno={0.025} />}
    </group>
  );
};
const Cabo: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <Caixa s={[0.08, 0.9, 0.08]} cor="#222230" contorno={0.015} />
    <Caixa p={[0, 0.5, 0]} s={[0.2, 0.22, 0.14]} cor="#e9eef2" contorno={0.02} />
  </group>
);
/** fumaça (sai do roteador queimado) */
const Fumaca: React.FC<{ t: number; t0: number; pos: V3; esc?: number }> = ({ t, t0, pos, esc = 1 }) => {
  if (t < t0) return null;
  const d = t - t0;
  return (
    <group position={pos} scale={esc}>
      {Array.from({ length: 10 }).map((_, i) => {
        const y = (d * 1.1 + i * 0.3) % 3;
        const s = 0.25 + y * 0.25;
        return <Caixa key={i} p={[Math.sin(i * 2.3 + d) * 0.3, y, Math.cos(i * 1.7) * 0.3]} s={[s, s, s]} cor="#55555f" contorno={0} sombra={false} opacidade={0.85 * (1 - y / 3)} />;
      })}
    </group>
  );
};

/** Rua da vizinhança: calçada, asfalto e fachadas coloridas com porta (vó entregando bom dia). */
const CASAS = [-9, -4.5, 0, 4.5, 9];
const Rua3D: React.FC = () => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[60, 0.2, 30]} cor="#5fd65a" contorno={0} />
    <Caixa p={[0, 0.02, 3.2]} s={[60, 0.04, 4]} cor="#5b6070" contorno={0} />
    <Caixa p={[0, 0.06, 0.4]} s={[60, 0.12, 1.8]} cor="#d8cfb8" contorno={0.02} />
    {CASAS.map((x, i) => (
      <group key={x} position={[x, 0, -2.2]}>
        <Caixa p={[0, 2.4, 0]} s={[4.0, 4.8, 1.2]} cor={["#ffb3d1", "#7fd3ff", "#ffe9a8", "#b48cff", "#9ccc65"][i]} contorno={0.06} />
        <Caixa p={[0, 5.0, 0]} s={[4.4, 0.5, 1.6]} cor="#e0364f" contorno={0.05} />
        <Caixa p={[0, 1.3, 0.62]} s={[1.2, 2.6, 0.1]} cor="#a8703e" contorno={0.04} />
        <Caixa p={[1.3, 3.4, 0.62]} s={[1.0, 0.9, 0.08]} cor="#bfe9ff" contorno={0.04} />
      </group>
    ))}
  </group>
);

type Local = "quarto" | "cozinha" | "sala" | "quintal" | "telhado" | "rua" | "noite";
type Estado = { local: Local; cam: Plano; atores: Ator[]; objs?: React.ReactNode };

/** a sala com o roteador no rack, o sofá e a cadeira da vó */
const salaBase = (t: number, morto: boolean) => (
  <>
    <Caixa p={[ROT[0], 0.55, ROT[2]]} s={[1.6, 1.1, 0.9]} cor="#a8703e" contorno={0.04} />
    <Roteador3D t={t} pos={ROT} rotY={0} morto={morto} />
  </>
);

const estado = (t: number): Estado => {
  if (t >= EP03_DUR) return estado(0.02);
  const k = cenaDe(t);

  // ── ABERTURA: close no Davi no quadro 0 (e a mesma tomada na fala final = loop) ──
  if (k === 0 || k === 2 || k === N - 1) {
    const t0 = S[k];
    const e: Expr = k === 2
      ? exprSeq(t, [[t0, "choque"], [W(2, "internet?") - 0.1, "chorando"], [W(2, "sobrevivo") - 0.1, "tonta"]])
      : exprSeq(t, [[t0, "desconfiada"], [t0 + 0.6, "choque"], [t0 + 1.3, "chorando"], [CAIU - 0.05 + (k ? S[k] - S[0] : 0), "furiosa"], [t0 + 2.6, "choque"]]);
    return {
      local: "quarto",
      cam: rosto(DAVI_Q, 0, k === 2 ? lerp3([3.4, 0, 0], [4.2, 0, 0], prog(t, t0, FIM(2)))[0] : t < t0 + 1.3 ? 3.0 : 3.6),
      atores: [{ quem: "davi", pos: DAVI_Q, rotY: 0, expr: e, lagrimas: e === "chorando" ? 1 : 0, ...(k === 2 ? bracosCima : mao), segura: k === 2 ? undefined : celular } as Ator],
      objs: <WifiIcone3D pos={[1.2, 3.6, DAVI_Q[2] + 0.6]} esc={0.35} quebra={prog(t, t0 + 0.5, t0 + 1.8)} cor="#e0364f" />,
    };
  }
  if (k === 1) {
    return {
      local: "cozinha", cam: rosto(MAE_C, 0, 3.8),
      atores: [{ quem: "mae", pos: MAE_C, rotY: 0, coroa: true, expr: exprSeq(t, [[S[1], "feliz"], [S[1] + 1.0, "orgulhosa"]]), ...mao,
        segura: <Xicara3D t={t} rot={[1.3, 0, 0]} pos={[0, 0, 0.1]} esc={0.8} /> }],
    };
  }
  if (k === 3) {
    return {
      local: "sala", cam: lerpPlano({ pos: [1.6, 3.8, 4.6], alvo: [3.6, 2.0, -2.8], fov: 46 }, { pos: [2.6, 3.6, 2.6], alvo: [3.8, 2.2, -3.0], fov: 44 }, prog(t, S[3], S[4])),
      atores: [{ quem: "pai", pos: PAI_R, rotY: -0.2, expr: "orgulhosa", bracoD: t < FIM(3) ? [-2.4, 0.3] : [-1.2, 0.2] }],
      objs: salaBase(t, true),
    };
  }
  if (k === 4) {
    // vinheta: a família inteira na sala olhando o roteador morto
    return {
      local: "sala", cam: { pos: [0, 4.4, 8.6], alvo: [0.6, 2.0, -1.4], fov: 48 },
      atores: [
        { quem: "davi", pos: [-1.6, 0, -0.4], rotY: 0.6, expr: "chorando", lagrimas: 1, ...bracosCima },
        { quem: "mae", pos: [-3.4, 0, -1.4], rotY: 0.5, coroa: true, expr: "orgulhosa", ...bracosCruzados },
        { quem: "pai", pos: PAI_R, rotY: -0.3, expr: "estrabica", ...mao },
      ],
      objs: salaBase(t, true),
    };
  }

  // ── ATO 1: o pai e o roteador ─────────────────────────────────────────────
  if (k === 5 || k === 6) {
    const liga = Math.sin(t * 9) > 0;
    return {
      local: "sala",
      cam: k === 5 ? { pos: [2.4, 3.4, 2.4], alvo: [3.8, 1.9, -2.8], fov: 46 } : rosto(PAI_R, -0.2, 3.9),
      atores: [{ quem: "pai", pos: PAI_R, rotY: -0.2, expr: k === 5 ? exprSeq(t, [[S[5], "orgulhosa"], [S[5] + 2.2, "maniaca"]]) : exprSeq(t, [[S[6], "tonta"], [W(6, "Agora") - 0.1, "maniaca"]]),
        suor: k === 6 ? 1 : 0, bracoD: liga ? [-1.5, 0.5] : [-1.1, 0.3] }],
      objs: <>{salaBase(t, !liga)}<Fumaca t={t} t0={FUMACA_R} pos={ROT} /></>,
    };
  }
  if (k === 7) {
    return { local: "sala", cam: rosto([-0.6, 0, -0.4], 0.3, 3.8),
      atores: [{ quem: "mae", pos: [-0.6, 0, -0.4], rotY: 0.3, coroa: true, expr: exprSeq(t, [[S[7], "desconfiada"], [W(7, "queimou") - 0.1, "furiosa"]]), ...bracosCruzados }],
      objs: <Fumaca t={t} t0={FUMACA_R} pos={ROT} /> };
  }
  if (k === 8) {
    const cobre = t >= W(8, "aposentei") - 0.2;
    return {
      local: "sala", cam: { pos: [2.4, 3.4, 2.4], alvo: [3.8, 1.9, -2.8], fov: 46 },
      atores: [{ quem: "pai", pos: PAI_R, rotY: -0.2, expr: exprSeq(t, [[S[8], "choque"], [S[8] + 0.9, "orgulhosa"]]), bracoD: cobre ? [-1.3, 0.2] : [-0.3, 0.2] }],
      objs: <>{salaBase(t, true)}{cobre && <Caixa p={[ROT[0], ROT[1] + 0.55, ROT[2]]} s={[1.5, 0.9, 1.0]} cor="#ff9ec4" contorno={0.03} />}<Fumaca t={t} t0={FUMACA_R} pos={ROT} esc={cobre ? 0.4 : 1} /></>,
    };
  }

  // ── o plano do Davi: telhado ──────────────────────────────────────────────
  if (k === 9) {
    return {
      local: "quarto", cam: rosto(DAVI_Q, 0, lerp3([4.6, 0, 0], [3.6, 0, 0], prog(t, S[9], FIM(9)))[0]),
      atores: [{ quem: "davi", pos: DAVI_Q, rotY: 0, expr: exprSeq(t, [[S[9], "desconfiada"], [W(9, "plano") - 0.1, "maniaca"], [W(9, "errado.") - 0.2, "orgulhosa"]]),
        ...mao, segura: <Antena3D pos={[0, 0, 0.3]} rot={[0, 0, 0]} esc={0.5} /> }],
      objs: <Panela pos={[DAVI_Q[0], 3.0, DAVI_Q[2]]} />,
    };
  }
  if (k >= 10 && k <= 12) {
    const balanca = Math.sin(t * 3) * 0.15;
    const pombo = t >= POMBO;
    const pp = lerp3([6, 12, -2], [TELHADO[0], TELHADO[1] + 4.2, TELHADO[2] + 0.2], prog(t, POMBO, POMBO + 0.7));
    const e: Expr = k === 10 ? exprSeq(t, [[S[10], "choque"], [S[10] + 1.2, "maniaca"]]) : k === 11 ? (pombo ? "chorando" : "apaixonada") : exprSeq(t, [[S[12], "furiosa"], [S[12] + 1.4, "desconfiada"]]);
    return {
      local: "telhado",
      cam: k === 10 ? lerpPlano({ pos: [4, 4.5, 6], alvo: [1.2, 8.0, -7.3], fov: 50 }, { pos: [3.0, 9.6, 0.2], alvo: TELHADO.map((v, i) => v + [0, 2.0, 0][i]) as V3, fov: 46 }, prog(t, S[10], S[10] + 2.0))
        : rosto(TELHADO, 0.25, k === 12 ? 4.6 : 3.8),
      atores: [{ quem: "davi", pos: TELHADO, rotY: 0, rot: [0, 0, balanca], expr: e, lagrimas: k === 11 && pombo ? 1 : 0, suor: 1,
        bracoE: [-0.4, -1.2], bracoD: [-2.9, 0.3], segura: <Antena3D pos={[0, 0, 0]} esc={0.5} /> }],
      objs: (
        <>
          <Panela pos={[TELHADO[0], TELHADO[1] + 3.0, TELHADO[2]]} />
          {t >= BARRA - 0.1 && !pombo && <WifiIcone3D pos={[TELHADO[0] + 1.6, TELHADO[1] + 4.6, TELHADO[2]]} esc={0.4} cor="#5ad35a" />}
          {pombo && <Passaro3D t={t} pos={pp} rotY={-0.6} esc={1.4} voando={t < POMBO + 0.7} />}
        </>
      ),
    };
  }

  // ── a vó e o bom dia ──────────────────────────────────────────────────────
  if (k === 13) {
    return {
      local: "sala", cam: rosto([CADEIRA[0], 0.22, CADEIRA[2] + 0.1], 0.35, 3.8),
      atores: [{ quem: "avo", pos: [CADEIRA[0], 0.22, CADEIRA[2] + 0.1], rotY: 0.35, rot: [Math.sin(t * 2) * 0.06, 0, 0], ...SENT,
        expr: exprSeq(t, [[S[13], "choque"], [W(13, "bom") - 0.1, "chorando"]]), lagrimas: t >= W(13, "bom") ? 1 : 0, ...mao, segura: celular }],
    };
  }
  if (k === 14) {
    const sai = prog(t, FIM(14), S[15]);
    const p = lerp3([-3.4, 0, -0.4], [6.5, 0, 0.6], sai);
    return {
      local: "sala", cam: sai === 0 ? rosto([-3.4, 0, -0.4], 0.4, 3.8) : { pos: [0, 3.6, 7.6], alvo: [0.6, 2.0, -0.6], fov: 48 },
      atores: [{ quem: "avo", pos: p, rotY: sai > 0 ? PI / 2 : 0.4, expr: sai > 0 ? "maniaca" : "orgulhosa", ...segurando, ...(sai > 0 ? passo(t, 10, 0.5) : {}), segura: <Cesta pos={[0, -0.7, 0.6]} esc={0.8} /> }],
    };
  }
  if (k === 15) {
    const q = prog(t, S[15], FIM(15) + 0.6);
    const x = -10 + q * 19;
    const porta = CASAS.reduce((m, c) => (Math.abs(c - x) < Math.abs(m - x) ? c : m), CASAS[0]);
    return {
      local: "rua", cam: { pos: [x + 1.0, 3.4, 8.4], alvo: [x, 2.0, -0.6], fov: 48 },
      atores: [
        { quem: "avo", pos: [x, 0, 0.6], rotY: PI / 2 - 0.5, expr: exprSeq(t, [[S[15], "maniaca"], [S[15] + 1.4, "orgulhosa"], [S[15] + 2.8, "apaixonada"]]),
          ...passo(t, 9, 0.4), ...segurando, segura: <Cesta pos={[0, -0.2, 0.5]} /> },
        ...CASAS.map((c, i) => ({ quem: `fig${i}` as const, pos: [c, 0, -1.2] as V3, rotY: 0, esc: 0.85,
          expr: (c <= porta ? "apaixonada" : "desconfiada") as Expr, ...(c <= porta ? { bracoD: [-1.5, 0.2] as [number, number], segura: <Girassol pos={[0, 0, 0.3]} esc={0.8} /> } : {}) })),
      ],
      objs: <><Cachorro3D t={t} pos={[3.0, 0, 0.0]} rotY={0.6} /><Girassol pos={[3.4, 1.4, 1.0]} rot={[0, 0, 1.4]} esc={0.7} /></>,
    };
  }

  // ── o tio chega ───────────────────────────────────────────────────────────
  const familia = (o: Partial<Record<"davi" | "mae" | "pai" | "avo", Partial<Ator>>> = {}): Ator[] => [
    { quem: "davi", pos: [-1.2, 0, -0.6], rotY: 0.5, expr: "desconfiada", ...(o.davi ?? {}) },
    { quem: "mae", pos: [-3.0, 0, -1.6], rotY: 0.6, coroa: true, expr: "desconfiada", ...bracosCruzados, ...(o.mae ?? {}) },
    { quem: "pai", pos: [0.6, 0, -1.8], rotY: 0.3, expr: "desconfiada", ...(o.pai ?? {}) },
    { quem: "avo", pos: [CADEIRA[0], 0.22, CADEIRA[2] + 0.1], rotY: 0.35, ...SENT, expr: "feliz", ...(o.avo ?? {}) },
  ];
  const TIO: V3 = [3.4, 0, 0.2];
  if (k === 16) {
    const p = lerp3([8.5, 0, 0.6], TIO, prog(t, S[16], S[16] + 1.6));
    return {
      local: "sala", cam: { pos: [1.8, 3.6, 7.6], alvo: [1.8, 2.1, -0.6], fov: 48 },
      atores: [{ quem: "tio", pos: p, rotY: t < S[16] + 1.6 ? -PI / 2 : -0.5, expr: exprSeq(t, [[S[16], "maniaca"], [S[16] + 1.4, "orgulhosa"]]),
        ...(t < S[16] + 1.6 ? passo(t, 10, 0.5) : {}), ...mao, segura: <Notebook pos={[0, 0, 0.4]} rot={[0.3, 0, 0]} /> }, ...familia({ davi: { expr: "choque" } })],
    };
  }
  if (k === 17) {
    return { local: "sala", cam: rosto([-3.0, 0, -1.6], 0.6, 3.6),
      atores: [{ quem: "mae", pos: [-3.0, 0, -1.6], rotY: 0.6, coroa: true, expr: "desconfiada", ...bracosCruzados }] };
  }
  if (k === 18 || k === 19) {
    const silencio = t >= (k === 18 ? GRILO1 : GRILO2);
    if (!silencio) {
      return { local: "sala", cam: rosto(TIO, -0.5, 3.6),
        atores: [{ quem: "tio", pos: TIO, rotY: -0.5, expr: exprSeq(t, [[S[k], "maniaca"], [S[k] + 1.2, "orgulhosa"], [S[k] + 2.4, "maniaca"], [S[k] + 3.6, "orgulhosa"]]),
          bracoD: [-2.5, 0.3], bracoE: [-0.6, -0.6] }] };
    }
    const vo = k === 19;
    return {
      local: "sala", cam: { pos: [-0.4, 3.8, 7.8], alvo: [-0.8, 2.0, -0.8], fov: 50 },
      atores: [{ quem: "tio", pos: TIO, rotY: -0.5, expr: "choque", suor: 1, ...mao } as Ator,
        ...familia({ avo: vo ? { expr: "maniaca", rot: [Math.sin(t * 14) * 0.12, 0, 0], bracoD: [-2.6, 0.4] } : { expr: "desconfiada" } })],
    };
  }

  // ── ATO 2: tédio, fuga e sinal de fumaça ──────────────────────────────────
  if (k === 20) {
    return { local: "sala", cam: { pos: [0.3, 6.4, 5.6], alvo: [0, 0.3, 0.6], fov: 44 },
      atores: [{ quem: "davi", pos: [0, 0.3, 2.6], rot: DEITADO, expr: exprSeq(t, [[S[20], "tonta"], [S[20] + 1.6, "chorando"], [S[20] + 3.0, "estrabica"]]),
        bracoE: [0, -1.4], bracoD: [0, 1.4] }] };
  }
  if (k === 21) {
    return { local: "sala", cam: rosto([-0.6, 0, -1.0], 0.2, 3.6),
      atores: [{ quem: "mae", pos: [-0.6, 0, -1.0], rotY: 0.2, coroa: true, expr: exprSeq(t, [[S[21], "orgulhosa"], [S[21] + 1.0, "desconfiada"]]), bracoD: [-1.6, 0.6] }] };
  }
  if (k === 22) {
    const q = prog(t, S[22] + 0.8, S[23]);
    const p = lerp3([-6.5, 0, 0.4], [7.5, 0, 0.8], q);
    return { local: "sala", cam: t < S[22] + 0.8 ? rosto([-6.5, 0, 0.4], 0.4, 3.6) : { pos: [p[0] + 3.2, 3.2, 6.4], alvo: [p[0], 2.0, 0.4], fov: 48 },
      atores: [{ quem: "davi", pos: p, rotY: q > 0 ? PI / 2 : 0.4, expr: q > 0 ? "maniaca" : "choque", ...(q > 0 ? passo(t, 20, 1.0) : {}),
        bracoD: [-3.0, 0.2], segura: celular }, ...familia().filter((a) => a.quem === "mae").map((a) => ({ ...a, expr: "estrabica" as Expr }))] };
  }
  if (k >= 23 && k <= 25) {
    const forma = prog(t, S[23] + 0.6, S[23] + 2.4);
    return {
      local: "quintal",
      cam: k === 24 ? rosto([-1.6, 0, -1.0], 0.5, 3.8) : k === 25 ? { pos: [2.6, 3.4, 4.6], alvo: [2.2, 2.4, -2.0], fov: 46 } : { pos: [2.6, 4.4, 6.6], alvo: [2.6, 3.8, -3.2], fov: 50 },
      atores: [
        { quem: "pai", pos: [1.0, 0, -2.4], rotY: 0.7, expr: k === 25 ? "orgulhosa" : exprSeq(t, [[S[23], "maniaca"], [S[23] + 1.6, "orgulhosa"]]), bracoD: [-2.5, 0.3], segura: <Espeto3D pos={[0, 0, 0.6]} rot={[PI / 2, 0, 0]} esc={0.6} /> },
        { quem: "mae", pos: [-1.6, 0, -1.0], rotY: 0.5, coroa: true, expr: k === 24 ? "desconfiada" : "estrabica", ...bracosCruzados },
        ...(k === 25 ? [{ quem: "tio" as const, pos: [3.8, 0, -1.6] as V3, rotY: -0.6, expr: "apaixonada" as Expr, bochecha: 0.6, ...mao, segura: <Espeto3D pos={[0, 0, 0.6]} rot={[PI / 2, 0, 0]} esc={0.6} /> }] : []),
      ],
      objs: <>
        <Churrasqueira3D t={t} pos={GRELHA} esc={1.1} />
        <WifiIcone3D pos={[GRELHA[0], 3.0 + forma * 1.0, GRELHA[2]]} esc={0.4 + forma * 0.8} cor="#8a8a96" />
        <Fumaca t={t} t0={S[23] - 0.5} pos={[GRELHA[0], 1.8, GRELHA[2]]} />
      </>,
    };
  }

  // ── a vó e os jogos ───────────────────────────────────────────────────────
  if (k >= 26 && k <= 30) {
    const caixa = t >= S[27] + 0.5;
    const tio = k >= 29;
    return {
      local: "sala",
      cam: k === 26 ? rosto([-2.0, 0, -0.4], -0.9, 3.6) : k === 27 || k === 28 ? rosto([-4.2, 0, -0.6], 0.6, k === 28 ? 4.4 : 3.6) : k === 29 ? rosto([0.6, 0, -1.2], 0, 3.6) : rosto([-3.6, 0, 0.6], 0.6, 3.8),
      atores: [
        { quem: "davi", pos: [-2.0, 0, -0.4], rotY: -0.9, expr: k === 28 && t >= TROVAO ? "choque" : "desconfiada" },
        { quem: "avo", pos: [-4.2, 0, -0.6], rotY: 0.6, expr: k === 28 ? exprSeq(t, [[S[28], "orgulhosa"], [TROVAO - 0.2, "maniaca"]]) : "feliz",
          ...(caixa ? segurando : {}), segura: caixa ? <CaixaJogos pos={[0, -0.2, 0.55]} /> : undefined },
        ...(tio ? [{ quem: "tio" as const, pos: [0.6, 0, -1.2] as V3, rotY: 0, expr: (k === 29 ? "maniaca" : "estrabica") as Expr, bracoD: [-2.7, 0.3] as [number, number],
          segura: k === 29 ? <Notas pos={[0, 0, 0.3]} /> : undefined }] : []),
        ...(k === 30 ? [{ quem: "mae" as const, pos: [-3.6, 0, 0.6] as V3, rotY: 0.6, coroa: true, expr: "desconfiada" as Expr, ...bracosCruzados }] : []),
      ],
      objs: k >= 27 && caixa ? <Brilhos t={t} pos={[-4.2, 2.2, 0.2]} raio={0.9} n={8} /> : undefined,
    };
  }

  // ── o jogo do banco no chão da sala ───────────────────────────────────────
  if (k >= 31 && k <= 36) {
    const presos = t >= GRADE && t < SOLTA + 0.2;
    const roda: Ator[] = [
      { quem: "davi", pos: [-2.0, NO_CHAO, 0.5], rotY: PI / 2 - 0.2, ...SENT, expr: k === 31 ? exprSeq(t, [[S[31], "maniaca"], [W(31, "errado.") - 0.2, "orgulhosa"]]) : k === 32 ? "choque" : k === 33 ? "chorando" : k === 34 ? "apaixonada" : "orgulhosa",
        lagrimas: k === 33 ? 1 : 0, ...(k === 31 ? { bracoD: [-2.6, 0.3] as [number, number] } : {}) },
      { quem: "pai", pos: [2.0, NO_CHAO, 0.5], rotY: -PI / 2 + 0.2, ...SENT, expr: k === 32 ? "orgulhosa" : "feliz", ...(k === 32 ? { bracoD: [-1.5, -0.4] as [number, number] } : {}) },
      { quem: "avo", pos: [-0.9, NO_CHAO, -1.4], rotY: 0.3, ...SENT, expr: k === 36 ? "orgulhosa" : k === 34 ? "furiosa" : "feliz", extra: k === 36 ? { oculos: true } : undefined,
        ...(k === 34 ? bracosCima : {}) },
      { quem: "mae", pos: [0.9, NO_CHAO, -1.4], rotY: -0.3, coroa: true, ...SENT, expr: k === 35 ? "furiosa" : k === 36 ? "choque" : "feliz", ...(k >= 35 ? bracosCruzados : {}) },
      { quem: "tio", pos: [3.4, 0, -2.2], rotY: -0.5, expr: k === 36 ? "maniaca" : "feliz", ...(k === 36 ? { bracoE: [-1.6, -0.1] as [number, number], bracoD: [-1.6, 0.1 + Math.abs(Math.sin(t * 16)) * 0.3] as [number, number] } : {}) },
    ];
    const davi = roda[0].pos;
    const cam: Plano = k === 31 ? rosto(davi, PI / 2 - 0.2, 3.6) : k === 32 ? { pos: [0.4, 5.6, 5.4], alvo: [0, 0.6, 0.2], fov: 46 }
      : k === 33 ? rosto(davi, PI / 2 - 0.2, 4.0) : k === 34 ? { pos: [-0.6, 3.8, 5.6], alvo: [-1.2, 1.2, -0.2], fov: 48 }
      : k === 35 ? rosto(roda[3].pos, -0.3, 3.6) : rosto(roda[2].pos, 0.3, 3.8);
    return { local: "sala", cam, atores: roda, objs: <><Tabuleiro /><Dado t={t} />{presos || t < SOLTA + 0.8 ? <Grades t={t} pos={[davi[0], 0, davi[2]]} rotY={PI / 2 - 0.2} /> : null}</> };
  }

  // ── VIRADA "E aí…": montagem da tarde (bola, baralho, risada) ──────────────
  if (k === 37) {
    const d = t - S[37];
    const parte = d < 2.4 ? 0 : d < 4.8 ? 1 : 2;
    if (parte === 0) {
      const b = Math.abs(Math.sin(d * 3.2));
      return { local: "quintal", cam: { pos: [0, 3.6, 8.8], alvo: [0, 2.0, -1.0], fov: 50 },
        atores: [
          { quem: "davi", pos: [-2.6, 0, -0.6], rotY: PI / 2 - 0.3, expr: "maniaca", ...passo(t, 10, 0.6) },
          { quem: "pai", pos: [2.6, 0, -0.6], rotY: -PI / 2 + 0.3, expr: "maniaca", ...passo(t, 10, 0.6) },
        ],
        objs: <Bola3D pos={[Math.sin(d * 1.6) * 2.0, 0.5 + b * 2.4, -0.6]} rot={[d * 5, d * 3, 0]} esc={0.9} /> };
    }
    if (parte === 1) {
      return { local: "sala", cam: { pos: [0.4, 4.8, 5.2], alvo: [0, 0.8, -0.2], fov: 48 },
        atores: [
          { quem: "avo", pos: [-1.2, NO_CHAO, -0.8], rotY: 0.5, ...SENT, expr: "orgulhosa", bracoD: [-1.4, 0.3], segura: <Notas pos={[0, 0, 0.3]} /> },
          { quem: "tio", pos: [1.2, NO_CHAO, -0.8], rotY: -0.5, ...SENT, expr: "chorando", lagrimas: 1, bracoE: [-0.3, -1.2], bracoD: [-0.3, 1.2] },
          { quem: "mae", pos: [0, NO_CHAO, -2.0], rotY: 0, coroa: true, ...SENT, expr: "maniaca", rot: [Math.sin(t * 12) * 0.08, 0, 0] },
        ],
        objs: <Tabuleiro /> };
    }
    return { local: "quintal", cam: { pos: [0, 3.4, 9.6], alvo: [0, 2.0, -1.4], fov: 52 },
      atores: (["davi", "mae", "pai", "avo", "tio"] as const).map((q, i) => ({ quem: q, pos: [-4 + i * 2, Math.abs(Math.sin(t * 6 + i)) * 0.3, -1.0] as V3, rotY: 0,
        coroa: q === "mae", expr: (i % 2 ? "maniaca" : "apaixonada") as Expr, ...bracosCima })) };
  }

  // ── noite no quintal: o melhor dia, a internet volta e ninguém olha ───────
  if (k >= 38 && k <= 41) {
    const volta = t >= VOLTA;
    const DEIT: [Ator["quem"], number][] = [["davi", -1.6], ["mae", 0], ["pai", 1.6], ["avo", -3.2], ["tio", 3.2]];
    const caras: Record<string, Expr> = { davi: k === 38 ? "apaixonada" : k === 41 ? "orgulhosa" : "feliz", mae: k === 39 ? "orgulhosa" : "feliz", pai: k === 40 ? "desconfiada" : "feliz", avo: "feliz", tio: "feliz" };
    return {
      local: "noite",
      cam: k === 38 ? lerpPlano({ pos: [0, 12, 4.0], alvo: [0, 0, -0.6], fov: 50 }, { pos: [0, 8.6, 2.6], alvo: [0, 0, -0.8], fov: 46 }, prog(t, S[38], FIM(38)))
        : k === 41 ? { pos: [-1.6, 4.2, 0.6], alvo: [-1.6, 0.2, -1.6], fov: 46 } : { pos: [0, 9.6, 3.0], alvo: [0, 0, -0.6], fov: 50 },
      atores: DEIT.map(([q, x]) => ({ quem: q, pos: [x, 0.3, -0.4] as V3, rot: DEITADO, coroa: q === "mae", expr: caras[q as string],
        ...(q === "davi" && k === 41 ? { bracoD: [-0.2, 0.6] as [number, number] } : {}) })),
      objs: <>{DEIT.map(([q, x]) => (
        <group key={q} position={[x + 0.9, 0.08, 0.6]}>
          <Caixa s={[0.36, 0.06, 0.66]} cor="#222230" contorno={0.02} />
          {volta && !(q === "davi" && k === 41 && t >= S[41] + 0.6) && <Caixa p={[0, 0.04, 0]} s={[0.3, 0.02, 0.56]} cor="#7fd3ff" contorno={0} brilho="#7fd3ff" forca={1.2} sombra={false} />}
        </group>
      ))}</>,
    };
  }

  // ── revelação: o cabo no bolso da mãe ─────────────────────────────────────
  if (k >= 42 && k <= 45) {
    const MAE: V3 = [0, 0, -0.6];
    const escondeu = t >= S[43] + 0.4;
    const atores: Ator[] = [
      { quem: "mae", pos: MAE, rotY: 0, coroa: true, avental: true, expr: k === 42 ? "choque" : k === 43 ? exprSeq(t, [[S[43], "desconfiada"], [S[43] + 0.7, "orgulhosa"]]) : k === 44 ? "desconfiada" : "orgulhosa",
        ...(k === 43 ? { bracoD: [-0.6, 0.1] as [number, number] } : {}) },
      { quem: "tio", pos: [3.6, 0, 0.0], rotY: -0.7, expr: "desconfiada", bracoD: [-1.6, -0.3] },
      { quem: "pai", pos: [-3.6, 0, 0.0], rotY: 0.7, expr: k === 44 ? exprSeq(t, [[S[44], "choque"], [S[44] + 1.4, "tonta"]]) : k === 45 ? "chorando" : "desconfiada", lagrimas: k === 45 ? 1 : 0 },
      { quem: "davi", pos: [-5.2, 0, -1.0], rotY: 0.6, expr: k >= 44 ? "choque" : "desconfiada" },
    ];
    const cam: Plano = k === 42 ? lerpPlano({ pos: [0, 3.6, 7.2], alvo: [0, 2.0, -0.6], fov: 50 }, { pos: [0.4, 1.9, 2.0], alvo: [0.3, 1.3, -0.4], fov: 40 }, prog(t, S[42] + 0.6, FIM(42)))
      : k === 43 ? rosto(MAE, 0, 3.8) : k === 44 ? rosto([-3.6, 0, 0.0], 0.7, 3.6) : rosto(MAE, 0, 3.4);
    return { local: "noite", cam, atores, objs: !escondeu ? <Cabo pos={[MAE[0] + 0.3, 1.5, MAE[2] + 0.5]} rot={[0, 0, 0.3]} /> : undefined };
  }

  // k === 46: a mãe na sala puxa o cabo do roteador novo e pisca para a câmera
  const puxou = t >= PUXA;
  return {
    local: "sala", cam: lerpPlano({ pos: [2.4, 3.6, 2.8], alvo: [3.8, 1.9, -2.8], fov: 46 }, closeRosto([3.8, 0, -3.4], { rotY: -0.2, dist: 3.6 }) as Plano, prog(t, S[46] + 1.2, S[46] + 2.0)),
    atores: [{ quem: "mae", pos: [3.8, 0, -3.4], rotY: -0.2, coroa: true, avental: true,
      expr: exprSeq(t, [[S[46], "orgulhosa"], [PUXA - 0.3, "desconfiada"], [PUXA + 0.2, "maniaca"]]), bracoD: puxou ? [-2.5, 0.4] : [-1.4, 0.4],
      segura: puxou ? <Cabo pos={[0, 0, 0.4]} rot={[PI / 2, 0, 0]} /> : undefined }],
    objs: <>{salaBase(t, puxou)}</>,
  };
};

// ── cenário e câmera ──────────────────────────────────────────────────────
const Set: React.FC<{ e: Estado; t: number }> = ({ e, t }) => {
  if (e.local === "quarto") return <Quarto3D />;
  if (e.local === "cozinha") return <Cozinha3D t={t} pratos={6} />;
  if (e.local === "sala") return (
    <Sala3D>
      <group position={SOFA}><Sofa3D esc={1.1} /></group>
      <group position={CADEIRA} rotation={[0, 0.35, 0]}><CadeiraBalanco3D /></group>
    </Sala3D>
  );
  if (e.local === "rua") return <Rua3D />;
  return <Mundo3D t={t} />;
};

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = cenaDe(t >= EP03_DUR ? 0.02 : t);
  const tr = soma(tremor(t, CAIU, 0.4, 0.1), tremor(t, TROVAO, 0.5, 0.15), tremor(t, SOLTA, 0.4, 0.12), tremor(t, PUXA, 0.3, 0.08));
  const falando = (q: string) => {
    const quem = QUEM[k];
    return (quem === q || (quem === "todos" && !q.startsWith("fig"))) && t < FIM(k) && t >= S[k];
  };
  const v = useVertical();
  const interno = e.local === "quarto" || e.local === "cozinha" || e.local === "sala";
  let camPos = v ? (e.cam.alvo.map((a, i) => a + (e.cam.pos[i] - a) * 1.5) as V3) : e.cam.pos;
  let fov = v ? Math.min(72, (e.cam.fov ?? 50) + 14) : e.cam.fov ?? 50;
  if (v && interno) {
    const preso: V3 = [Math.max(-8.1, Math.min(8.1, camPos[0])), Math.min(7.5, camPos[1]), Math.max(-4.2, camPos[2])];
    if (preso.some((x, i) => x !== camPos[i])) fov = Math.min(80, fov + 10);
    camPos = preso;
  }
  const noite = e.local === "noite";
  return (
    <>
      <Camera pos={soma(camPos, tr)} alvo={e.cam.alvo} fov={fov} />
      <ambientLight intensity={noite ? 0.7 : VIVO.luz.ambiente} color={noite ? "#9fb4ff" : "#fff4e6"} />
      <hemisphereLight args={[noite ? "#5a6cff" : "#e6f6ff", noite ? "#2a3a5a" : interno ? "#c99a6b" : "#9fe08a", noite ? 0.4 : 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={noite ? 1.0 : VIVO.luz.sol} color={noite ? "#bcd0ff" : "#ffffff"} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
      <Set e={e} t={t} />
      <Atores atores={e.atores} t={t} falando={falando} />
      {e.objs}
    </>
  );
};

// ── 2D ─────────────────────────────────────────────────────────────────────
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Recurso fixo de tela: relógio do dia + barrinhas de Wi-Fi (vermelho sem internet, verde quando volta). */
const Relogio: React.FC = () => {
  const { t } = useT();
  const v = useVertical();
  const k = cenaDe(t);
  if (k === 4) return null;
  const h = horaDe(t);
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 15) * 15 % 60;
  const b = barrasDe(t);
  const cor = b === 0 ? "#ff4d5e" : b === 1 ? "#ffd23f" : "#5ad35a";
  return (
    <div style={{ position: "absolute", right: v ? 30 : 40, top: v ? 150 : 30, display: "flex", gap: 14, alignItems: "center", ...cartao, border: `6px solid ${COR.linha}`,
      borderRadius: 24, padding: "6px 20px", fontSize: v ? 50 : 46, background: "#241c46", color: "#ffffff" }}>
      <span>🕗 {String(hh).padStart(2, "0")}:{String(mm).padStart(2, "0")}</span>
      <span style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 40 }}>
        {[1, 2, 3].map((i) => <span key={i} style={{ width: 12, height: 12 + i * 9, background: i <= b ? cor : "#4a4166", borderRadius: 3 }} />)}
      </span>
      {b === 0 && <span style={{ color: "#ff4d5e" }}>✕</span>}
    </div>
  );
};

/** Contador de tentativas do pai: 1 → 47. */
const Tentativas: React.FC = () => {
  const { t, fps } = useT();
  const v = useVertical();
  if (t < TENT0 || t >= S[7]) return null;
  const n = Math.min(47, 1 + Math.floor(46 * Math.pow(Math.min(1, (t - TENT0) / (TENT47 - TENT0)), 1.6)));
  const s = mola(t, TENT0, fps, 10, 220);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? 300 : 120, textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: v ? 64 : 72, background: n >= 47 ? "#ff4d5e" : "#ffffff", color: n >= 47 ? "#ffffff" : COR.linha }}>
        🔄 TENTATIVA {n}
      </span>
    </div>
  );
};

const Vinheta: React.FC = () => {
  const { t, fps } = useT();
  const v = useVertical();
  if (t < S[4] - 0.1 || t >= S[5] - 0.1) return null;
  const s = mola(t, S[4], fps, 9, 200);
  const sai = interpolate(t, [S[5] - 0.45, S[5] - 0.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: v ? 260 : 60, opacity: sai }}>
      <div style={{ transform: `scale(${s}) rotate(-3deg)`, textAlign: "center" }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: v ? 96 : 150, color: COR.amarelo, lineHeight: 1, ...contorno(22), textShadow: `0 16px 0 ${COR.roxo}` }}>🏠 LÁ EM CASA</div>
        <div style={{ marginTop: 18, display: "inline-block", ...cartao, fontSize: v ? 34 : 44, padding: "8px 30px", background: "#3f8cff", color: "#ffffff" }}>📵 EP 03 · SEM INTERNET</div>
      </div>
    </AbsoluteFill>
  );
};

const Noite: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  if (k < 38 || k > 45) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(20,30,90,0) 40%, rgba(15,20,70,0.55) 100%)" }} />
      {Array.from({ length: 18 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: `${(i * 37) % 100}%`, top: `${(i * 53) % 30}%`, fontSize: 26 + (i % 3) * 10,
          opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i)) }}>✨</div>
      ))}
    </AbsoluteFill>
  );
};

const BANNERS: Banner[] = [
  { t0: FIM(8) - 0.2, t1: S[9], txt: "🪦 ROTEADOR APOSENTADO", y: 120, tam: 84, cor: "#ffffff" },
  { t0: BARRA, t1: POMBO + 0.2, txt: "📶 1 BARRINHA!", y: 140, tam: 100, cor: "#5ad35a" },
  { t0: POMBO + 0.7, t1: S[13], txt: "🐦 LADRÃO DE SINAL", y: 140, tam: 90, cor: COR.vermelho },
  { t0: FIM(14), t1: S[16], txt: "🌻 BOM DIA DELIVERY", y: 140, tam: 90 },
  { t0: GRILO1, t1: S[19], txt: "🦗 cri... cri...", y: 140, tam: 90, cor: "#ffffff" },
  { t0: GRILO2, t1: S[20], txt: "🦗 cri... cri... cri...", y: 140, tam: 90, cor: "#ffffff" },
  { t0: S[23] + 1.4, t1: S[24], txt: "💨 SINAL DE FUMAÇA", y: 140, tam: 90, cor: "#ffffff" },
  { t0: TROVAO, t1: S[29], txt: "⚡ O JOGO DO BANCO", y: 140, tam: 100 },
  { t0: GRADE, t1: SOLTA, txt: "🚔 PRESO!", y: 140, tam: 110, cor: COR.vermelho },
  { t0: S[36] + 1.6, t1: S[37], txt: "😎 A VÓ NÃO SEGUE REGRA", y: 140, tam: 84 },
  { t0: VOLTA, t1: S[41] + 1.6, txt: "📶 A INTERNET VOLTOU… e ninguém ligou", y: 140, tam: 70, cor: "#5ad35a" },
  { t0: S[42] + 1.2, t1: S[43] + 0.5, txt: "🔌 ?!", y: 140, tam: 120, cor: "#ffffff" },
];

// palavra-chave gigante (padrão novo) — só em falas sem banner por cima, para não poluir
const CHAVES = chavesAuto(F).filter((c) => !BANNERS.some((b) => c.t >= b.t0 - 0.3 && c.t <= b.t1) && cenaDe(c.t) !== 4).map((c) => ({ ...c, dur: 1.6 }));

type Som = { t: number; s: string; v: number; r?: number };
const SONS: Som[] = [
  { t: S[0] + 0.5, s: "erro", v: 0.45 }, { t: CAIU, s: "grave", v: 0.5 }, { t: S[1], s: "plim", v: 0.3 },
  { t: S[3] + 0.3, s: "tecla", v: 0.3 }, { t: S[4], s: "whoosh", v: 0.5 },
  ...Array.from({ length: 10 }).map((_, i) => ({ t: TENT0 + i * ((TENT47 - TENT0) / 10), s: "tecla", v: 0.25 })),
  { t: FUMACA_R, s: "risco", v: 0.4 }, { t: W(8, "aposentei"), s: "pop", v: 0.35 },
  { t: S[10] + 0.2, s: "whoosh", v: 0.4 }, { t: BARRA, s: "plim", v: 0.55 }, { t: POMBO, s: "piu", v: 0.55 }, { t: POMBO + 0.6, s: "erro", v: 0.4 },
  { t: FIM(14), s: "whoosh", v: 0.35 }, ...[0, 1, 2, 3].map((i) => ({ t: S[15] + 0.3 + i * 1.2, s: "pop", v: 0.3 })),
  { t: S[16], s: "campainha", v: 0.45 }, { t: GRILO1, s: "grilo", v: 0.6 }, { t: GRILO2, s: "grilo", v: 0.6 },
  { t: S[22] + 0.8, s: "whoosh", v: 0.45 }, { t: S[23] + 0.4, s: "fogo", v: 0.3 }, { t: S[27] + 0.5, s: "aura", v: 0.4 },
  { t: TROVAO, s: "impacto", v: 0.55 }, { t: S[29], s: "contagem", v: 0.35 }, { t: DADO, s: "martelo", v: 0.4 },
  { t: GRADE, s: "martelo", v: 0.5 }, { t: SOLTA, s: "impacto", v: 0.5 }, { t: S[36] + 1.6, s: "aura", v: 0.4 },
  { t: VIRADA, s: "whoosh", v: 0.4 }, { t: VOLTA, s: "plim", v: 0.55 }, { t: S[42] + 1.2, s: "risco", v: 0.45 },
  { t: PUXA, s: "pop", v: 0.5 }, { t: S[N - 1] + 0.5, s: "erro", v: 0.45 },
];

export const LaEmCasaEp03: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  const v = useVertical();
  const e = estado(Math.min(t, EP03_DUR - 0.01));
  const fundo = e.local === "noite" ? "linear-gradient(180deg, #0d1240 0%, #2a2f7a 80%)" : e.local === "quintal" || e.local === "telhado" || e.local === "rua" ? VIVO.ceu : "#2a1f3d";
  return (
    <AbsoluteFill style={{ background: fundo }}>
      <ThreeCanvas width={v ? 1080 : 1920} height={v ? 1920 : 1080} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Noite />
      {k > 4 && <Selo />}
      <Relogio />
      <Vinheta />
      <Tentativas />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} {...(v ? { tam: Math.round(b.tam * 0.62), y: b.y + 260 } : {})} />)}
      <Chave3D chaves={CHAVES} y={v ? 1060 : 690} tam={v ? 140 : 120} />
      <Flash picos={[TROVAO, SOLTA, VOLTA]} />
      <Legenda169 fala={F} fim={EP03_DUR} quem={QUEM} />
      {C.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} /></Sequence>
      ))}
      <Sequence from={Math.round(S[5] * 30)} durationInFrames={Math.round((S[N - 1] - S[5]) * 30)} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.06} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} playbackRate={s.r ?? 1} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ── Shorts verticais ──────────────────────────────────────────────────────
const seg = (a: number, b: number): [number, number] => [a, b];
export const EP03_SHORTS: { id: string; titulo: string; trechos: [number, number][] }[] = [
  { id: "la-em-casa-ep03-short-1", titulo: "a internet caiu + 47 tentativas", trechos: [seg(S[0], S[4]), seg(S[5], S[9])] },
  { id: "la-em-casa-ep03-short-2", titulo: "telhado, pombo e bom dia delivery", trechos: [seg(S[9], S[16])] },
  { id: "la-em-casa-ep03-short-3", titulo: "tio sem internet + sinal de fumaça", trechos: [seg(S[16], S[26])] },
  { id: "la-em-casa-ep03-short-4", titulo: "o cabo no bolso da mãe (loop)", trechos: [seg(S[37], EP03_DUR)] },
];
export const LaEmCasaEp03Short: React.FC<{ trechos: [number, number][] }> = ({ trechos }) => <CorteVertical trechos={trechos} Ep={LaEmCasaEp03} />;
