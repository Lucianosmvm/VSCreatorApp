import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-24-10-segundos-de-celular-mx8vo62t/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Camera, Chinelo3D, type Expr, Mundo3D, Pia3D, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Celular3D, Explosao3D, Pizza3D, Poof3D, Relogio3D } from "./Objetos3D";
import { PilhaPratos3D } from "./EscolaInterior3D";
import { Quarto3D } from "../laemcasa/Kit";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #24: "E se a sua MÃE te desse só 10 SEGUNDOS de CELULAR?" — 1º no padrão novo (modelo Skylox, 04/12/2026):
// close no rosto no quadro 0, cara nova a cada ~0,7 s, paleta VIVO, palavra-chave gigante, contador na tela o vídeo todo,
// cada "segundo" uma conquista maior, mãe volta no "Quatro…", botão +10 s, preço = louça, "de novo não!" → loop.

const PASTA = "videos/imagina-so-24-10-segundos-de-celular-mx8vo62t/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; amassa?: V3; suor?: number; lagrimas?: number; bochecha?: number;
  camisaCor?: string; calcaCor?: string; boneCor?: string;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const CELULAR0 = W(0, "celular"), CAMA = W(0, "cama");
const ETERNIDADE = W(1, "eternidade");
const MSG = W(2, "respondeu"), TREZENTAS = W(2, "300");
const GATINHO = W(3, "videos"), QUARENTA = W(3, "47");
const ZEROU = W(4, "zerou"), CHEFAO = W(4, "chefao"), SOCO = W(4, "soco");
const PIZZA = W(5, "pizza"), VOANDO = W(5, "voando"), JANELA = W(5, "janela");
const FAMOSO = W(6, "famoso"), MILHAO = W(6, "milhao");
const VOLTOU = W(7, "voltou"), QUATRO = W(7, "quatro");
const TRES = W(8, "tres"), BOTAO = W(8, "botao");
const DOIS = W(9, "dois"), PULOU = W(9, "pulou");
const UM = W(10, "um"), APERTOU = W(10, "apertou"), COMPRADO = W(10, "comprado");
const PRECO = W(11, "preco"), LOUCA = W(11, "louca"), ANOS = W(11, "anos");
const GRITOU = W(12, "gritou"), NAO = W(12, "nao");
// depois do "não!", volta ao quadro da abertura (close da mãe, contador em 10) e corta: loop
const LOOP0 = NAO + 0.75;
export const CELULAR_DEZ_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const DE_PE = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "feliz", ...extra });

const FILHO: V3 = [0, 0, 0.6];
const MAE: V3 = [2.2, 0, 0.2];
const FIGURANTES = ["#ff8a3d", "#5ad35a", "#7b4bd6", "#ff5fa2", "#00b3b3", "#ffd23f", "#3f8cff", "#e0364f"];

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; fora?: boolean; ceu?: string };

const celularNaMao = <Celular3D pos={[0, 0, 0.15]} rot={[1.3, 0, 0]} esc={1.3} />;

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  if (k === 0) {
    // close da mãe na porta, cara nova a cada ~0,7 s; no "celular" abre para mostrar você; no "cama" volta ao close apontando
    const aberto = t >= CELULAR0 - 0.05 && t < CAMA - 0.1;
    const e = exprSeq(t, [[0, "furiosa"], [0.7, "desconfiada"], [1.4, "furiosa"], [CAMA - 0.1, "maniaca"]]);
    const cam = aberto
      ? { pos: [1.2, 3.0, 7.2] as V3, alvo: [1.1, 2.0, 0.2] as V3 }
      : closeRosto(MAE, { rotY: -0.35, dist: t < 0.7 ? 3.4 : 3.9 });
    return {
      cam,
      atores: [
        { tipo: "mae", a: DE_PE(MAE, -0.35, { coroa: true, expr: e, bracoE: [-1.2, -0.2],
          bracoD: t >= CAMA - 0.1 ? [-1.5, -0.6] : [-0.3, 0.2],
          seguraE: <group rotation={[1.2, 0, 0]}><Relogio3D h={10.0} esc={0.18} /></group> }) },
        { tipo: "filho", a: DE_PE(FILHO, 0.3, { expr: t >= CELULAR0 ? "apaixonada" : "choque", bracoD: [-1.3, 0.1], segura: celularNaMao }) },
      ],
    };
  }

  if (k === 1) {
    // você, confiante: "10 segundos? é uma eternidade" — estala os dedos e brilha
    const e = exprSeq(t, [[S[1], "orgulhosa"], [ETERNIDADE - 0.1, "maniaca"]]);
    const estala = t >= ETERNIDADE - 0.1;
    return {
      cam: closeRosto(FILHO, { rotY: 0, dist: lerp3([4.3, 0, 0], [3.7, 0, 0], prog(t, S[1], S[2]))[0] }),
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: e, bracoE: [-1.2, -0.1], seguraE: celularNaMao,
        bracoD: estala ? [-2.4, 0.3] : [-1.6, 0.5] }) }],
      objs: estala ? <Brilhos t={t} pos={[FILHO[0] + 0.9, 3.6, FILHO[2]]} raio={0.6} n={7} /> : null,
    };
  }

  if (k === 2) {
    // segundo 9: 300 mensagens do grupo da família — dedos turbo, celular soltando fumaça
    const turbo = t >= MSG ? Math.sin(t * 40) * 0.25 : 0;
    return {
      cam: { pos: lerp3([0.6, 3.2, 5.4], [0.4, 3.0, 4.6], prog(t, S[2], S[3])), alvo: [0, 2.2, 0.6] },
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: t >= MSG ? "maniaca" : "orgulhosa", suor: t >= TREZENTAS ? 0.7 : 0,
        bracoD: [-1.3 + turbo, 0.15], bracoE: [-1.3 - turbo, -0.15], segura: celularNaMao }) }],
      objs: (
        <>
          {[0, 1, 2, 3, 4].map((i) => <Poof3D key={i} t={t} t0={MSG + 0.2 + i * 0.45} pos={[FILHO[0], 2.0, FILHO[2] + 1.1]} />)}
        </>
      ),
    };
  }

  if (k === 3) {
    // segundo 8: 47 vídeos de gatinho — olho de coração
    return {
      cam: closeRosto(FILHO, { rotY: 0.25, dist: lerp3([4.0, 0, 0], [3.5, 0, 0], prog(t, S[3], S[4]))[0] }),
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: t >= GATINHO - 0.2 ? "apaixonada" : "maniaca", bochecha: rampa(t, GATINHO - 0.2, GATINHO + 0.3),
        bracoD: [-1.3, 0.15], segura: celularNaMao, cabeca: [0, Math.sin(t * 5) * 0.12] }) }],
    };
  }

  if (k === 4) {
    // segundo 7: dentro do jogo, chefão final cai com um soco só
    const voa = prog(t, SOCO, SOCO + 0.8);
    const chefe: V3 = lerp3([2.0, 0, -0.2], [9.0, 7.0, -8], voa);
    const soco = t >= SOCO - 0.15 && t < SOCO + 0.5;
    const plano: Plano = t < CHEFAO - 0.1
      ? { pos: [-0.4, 3.0, 9.5], alvo: [0.2, 2.9, 0] }
      : t < SOCO - 0.15 ? { pos: [-3.6, 1.6, 10.5], alvo: [0.2, 3.4, 0] } : { pos: [-4.5, 3.0, 8.5], alvo: [-0.5, 2.8, 0] };
    return {
      fora: true, ceu: VIVO.ceu,
      cam: plano,
      atores: [
        { tipo: "filho", a: DE_PE([-1.9, 0, 0.2], PI / 2 - 0.25, { expr: t >= SOCO ? "orgulhosa" : "furiosa", bracoD: soco ? [-1.55, 0] : [-0.9, 0.3], bracoE: [-0.9, -0.3] }) },
        { tipo: "filho", a: { pos: chefe, rotY: -PI / 2 + 0.35, esc: 2.4, rot: [voa * 4, 0, voa * 3], expr: t >= SOCO ? "tonta" : "furiosa", olhos: t >= SOCO ? 0 : 1,
          camisaCor: "#4a2a8a", calcaCor: "#241c46", boneCor: "#1b1530", bracoE: [-2.2, -0.5], bracoD: [-2.2, 0.5] } },
      ],
      objs: <Explosao3D t={t} t0={SOCO} pos={[0.2, 2.2, 0.1]} esc={1.4} />,
    };
  }

  if (k === 5) {
    // segundo 6: pediu pizza; ela chega voando pela janela e cai na sua mão
    const voo = prog(t, VOANDO - 0.1, JANELA + 0.3);
    const p = lerp3([-3.0, 3.8, -4.3], [FILHO[0] - 0.05, 2.25, FILHO[2] + 0.95], voo);
    return {
      cam: t < VOANDO - 0.15 ? closeRosto(FILHO, { rotY: -0.2, dist: 3.9 }) : { pos: [2.6, 3.6, 6.2], alvo: [-0.9, 2.5, -1.2] },
      atores: [{ tipo: "filho", a: DE_PE(FILHO, -0.25, { expr: t >= JANELA ? "choque" : t >= PIZZA ? "maniaca" : "orgulhosa",
        bracoD: t >= JANELA ? [-1.4, 0.2] : [-1.3, 0.15], bracoE: t >= JANELA ? [-1.4, -0.2] : [0, -0.12],
        segura: t < JANELA ? celularNaMao : undefined }) }],
      objs: t >= VOANDO - 0.1 ? <Pizza3D pos={p} rot={[0.3 + (1 - voo) * 6, (1 - voo) * 9, 0]} esc={1.0} /> : null,
    };
  }

  if (k === 6) {
    // segundo 5: famoso — 1 milhão de seguidores no quintal
    const n = t >= FAMOSO - 0.1 ? FIGURANTES.length * 2 : 0;
    return {
      fora: true, ceu: VIVO.ceu,
      cam: { pos: lerp3([0, 9.5, 10.5], [0, 8.5, 9.0], prog(t, S[6], S[7])), alvo: [0, 1.6, 0] },
      atores: [
        { tipo: "filho", a: DE_PE([0, 0, 0], 0, { expr: "orgulhosa", bracoE: [-2.7, -0.3], bracoD: [-2.7, 0.3], coroa: false }) },
        ...Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * PI * 2, r = 3.0 + (i % 2) * 1.4;
          const pula = Math.abs(Math.sin(t * 9 + i)) * 0.5;
          return { tipo: "filho" as Tipo, a: DE_PE([Math.sin(a) * r, pula, Math.cos(a) * r], a + PI, {
            expr: (i % 3 === 0 ? "apaixonada" : "maniaca") as Expr, camisaCor: FIGURANTES[i % FIGURANTES.length], boneCor: FIGURANTES[(i + 3) % FIGURANTES.length],
            bracoE: [-2.6, -0.3], bracoD: [-2.6, 0.3] }) };
        }),
      ],
      objs: t >= MILHAO - 0.2 ? <Brilhos t={t} pos={[0, 3.6, 0]} raio={1.2} n={10} /> : null,
    };
  }

  if (k === 7) {
    // a mãe voltou — corte seco para o close, chinelo dourado; "Quatro…" com olho vermelho
    const e = exprSeq(t, [[S[7], "desconfiada"], [VOLTOU, "furiosa"]]);
    return {
      cam: closeRosto(MAE, { rotY: -0.35, dist: t >= QUATRO ? 3.4 : 4.0 }),
      atores: [{ tipo: "mae", a: DE_PE(MAE, -0.35, { coroa: true, expr: e, olhos: t >= QUATRO ? 0.8 : 0,
        bracoD: [-2.3, 0.3], segura: <Chinelo3D rot={[2.3, 0, 0]} esc={1.1} brilho={0.6} />, bracoE: [-1.45, 0.95] }) }],
    };
  }

  if (k === 8) {
    // "Três…" — você em pânico, suando; acha o botão no celular (painel 2D)
    const e = exprSeq(t, [[S[8], "choque"], [TRES + 0.5, "estrabica"], [BOTAO, "maniaca"]]);
    return {
      cam: closeRosto(FILHO, { rotY: 0, dist: 3.7 }),
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: e, suor: 1, bracoD: [-1.3, 0.15], segura: celularNaMao,
        cabeca: [0, t < BOTAO ? Math.sin(t * 14) * 0.25 : 0] }) }],
    };
  }

  if (k === 9) {
    // "Dois…" — a mãe pula em câmera lenta
    const voo = rampa(t, PULOU - 0.1, S[10] + 0.1);
    const mae: V3 = lerp3([5.0, 1.8, 0.4], [1.6, 1.6, 0.4], voo);
    return {
      cam: { pos: [-0.6, 2.9, 9.4], alvo: [-0.6, 2.1, 0.4] },
      atores: [
        { tipo: "filho", a: DE_PE([-2.0, 0, 0.8], 0.7, { expr: "estrabica", suor: 1, bracoD: [-1.3, 0.15], segura: celularNaMao }) },
        { tipo: "mae", a: { pos: mae, rotY: -PI / 2, rot: [0, 0, PI / 2 - 0.15], expr: "furiosa", coroa: true,
          bracoE: [-2.9, -0.2], bracoD: [-2.9, 0.2], pernaE: 0.25, pernaD: -0.25, cabeca: [0.2, 0] } },
      ],
    };
  }

  if (k === 10) {
    // "Um…" — painel do celular em tela cheia (2D); ao fundo a mãe congelada no ar
    return {
      cam: { pos: [-0.6, 2.9, 9.4], alvo: [-0.6, 2.1, 0.4] },
      atores: [
        { tipo: "filho", a: DE_PE([-2.0, 0, 0.8], 0.7, { expr: t >= COMPRADO ? "orgulhosa" : "maniaca", bracoD: [-1.3, 0.15], segura: celularNaMao }) },
        { tipo: "mae", a: { pos: [1.6, 1.6, 0.4], rotY: -PI / 2, rot: [0, 0, PI / 2 - 0.15], expr: "choque", coroa: true,
          bracoE: [-2.9, -0.2], bracoD: [-2.9, 0.2] } },
      ],
    };
  }

  if (k === 11) {
    // o preço: lavar a louça por 10 anos — pratos até o teto, chorando
    const esfrega = Math.sin(t * 18) * 0.25;
    const sobe = rampa(t, LOUCA - 0.1, ANOS + 0.3);
    return {
      cam: t < ANOS - 0.1 ? closeRosto([-0.6, 0, 0.2], { rotY: 0, dist: 3.9 }) : { pos: [0.4, 4.4, 8.2], alvo: [-0.4, 3.4, -0.6] },
      atores: [{ tipo: "filho", a: DE_PE([-0.6, 0, 0.2], 0, { expr: t >= LOUCA ? "chorando" : "choque", lagrimas: rampa(t, LOUCA, LOUCA + 0.6),
        bracoD: [-1.1, 0.1 + esfrega], bracoE: [-1.1, -0.1 - esfrega] }) }],
      objs: (
        <>
          <group position={[-0.6, 0, -0.7]}><Pia3D t={t} pratos={16} /></group>
          {[-2.4, 1.4].map((x, i) => <PilhaPratos3D key={x} pos={[x, 0, -1.2 - i * 0.4]} quantidade={Math.round(6 + sobe * 40)} esc={1.1} />)}
        </>
      ),
    };
  }

  // 12: "E a sua mãe gritou: de novo não!" — ela caída no chão, você de novo no celular
  const grita = t >= GRITOU;
  return {
    cam: { pos: lerp3([0.8, 4.6, 6.2], [0.8, 4.2, 5.2], prog(t, S[12], LOOP0)), alvo: [0.8, 0.8, 0.5] },
    atores: [
      { tipo: "filho", a: DE_PE([-0.8, 0, 0.4], 0.4, { expr: "maniaca", bracoD: [-1.3, 0.15], segura: celularNaMao }) },
      { tipo: "mae", a: { pos: [1.6, 0.35, 0.8], rotY: -0.3, rot: [-PI / 2, 0, 0], expr: grita ? "furiosa" : "tonta", coroa: true,
        boca: grita && t < NAO + 0.4 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 16)) : 0, bracoE: [-2.6, -0.4], bracoD: [-2.6, 0.4] } },
    ],
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.amassa ?? [1, 1, 1]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} esc={a.esc} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} seguraE={a.seguraE} boca={a.boca} coroa={a.coroa}
      suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} camisaCor={a.camisaCor} calcaCor={a.calcaCor} boneCor={a.boneCor} />
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.35, 0.1], [SOCO, 0.4, 0.18], [QUATRO, 0.5, 0.14], [COMPRADO, 0.3, 0.1], [NAO, 0.4, 0.14]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <ambientLight intensity={VIVO.luz.ambiente} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {e.fora ? <Mundo3D t={t} /> : <Quarto3D />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Segundos que o contador mostra (cada cena = 1 segundo da mãe). */
const segundos = (t: number): number => {
  if (t >= LOOP0) return 10;
  if (t >= COMPRADO) return 11;
  const k = cenaDe(t);
  const mapa = [10, 10, 9, 8, 7, 6, 5, 5, 3, 2, 1, 1, 1];
  if (k === 7 && t >= QUATRO - 0.05) return 4;
  return mapa[k];
};

/** Contador no alto da tela, o vídeo todo. Vermelho e tremendo a partir do 4; verde no +10. */
const Contador: React.FC = () => {
  const { t, fps } = useT();
  const s = segundos(t);
  const verde = s === 11;
  const perigo = s <= 4;
  const troca = [S[2], S[3], S[4], S[5], S[6], QUATRO, S[8], S[9], S[10], COMPRADO].filter((x) => x <= t).pop() ?? 0;
  const pop = 1 + 0.25 * (1 - Math.min(1, mola(t, troca, fps, 9, 300)));
  const treme = perigo && !verde ? Math.sin(t * 50) * 4 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `translateX(${treme}px) scale(${pop})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 34px", fontSize: 92, background: verde ? "#5ad35a" : perigo ? "#ff4d5e" : "#ffffff",
        color: verde || perigo ? "#ffffff" : COR.linha, ...(verde || perigo ? contorno(10) : {}) }}>⏱ 0:{String(s).padStart(2, "0")}</span>
    </div>
  );
};

/** Cartão grande "SEGUNDO N" a cada troca. */
const MARCOS: [number, number][] = [[S[1] + 0.15, 10], [S[2], 9], [S[3], 8], [S[4], 7], [S[5], 6], [S[6], 5]];
const CartaoSegundo: React.FC = () => {
  const { t, fps } = useT();
  const m = MARCOS.filter(([t0]) => t >= t0 && t < t0 + 1.1).pop();
  if (!m) return null;
  const s = mola(t, m[0], fps, 9, 260);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", transform: `scale(${0.3 + 0.7 * s}) rotate(-4deg)` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "10px 40px", fontSize: 64, background: "#5ad35a", color: "#ffffff", ...contorno(10) }}>
        SEGUNDO <span style={{ fontSize: 120, color: COR.amarelo }}>{m[1]}</span>
      </span>
    </div>
  );
};

/** Balões de mensagem subindo (segundo 9) e contador de vídeos de gatinho (segundo 8). */
const Mensagens: React.FC = () => {
  const { t } = useT();
  if (t < MSG || t >= S[3]) return null;
  const n = Math.round(rampa(t, MSG, TREZENTAS + 0.3, 0, 300));
  return (
    <AbsoluteFill>
      {Array.from({ length: 14 }).map((_, i) => {
        const d = (t - MSG) * 1.6 - i * 0.18;
        if (d < 0 || d > 1.2) return null;
        return <div key={i} style={{ position: "absolute", left: 120 + ((i * 197) % 760), top: 1250 - d * 900, fontSize: 90, opacity: d > 1 ? (1.2 - d) * 5 : 1 }}>💬</div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 310, textAlign: "center" }}>
        <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 80 }}>💬 {n}</span>
      </div>
    </AbsoluteFill>
  );
};
const Gatinhos: React.FC = () => {
  const { t } = useT();
  if (t < QUARENTA - 0.2 || t >= S[4]) return null;
  const n = Math.round(rampa(t, QUARENTA - 0.2, GATINHO + 0.5, 1, 47));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 310, textAlign: "center" }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 80 }}>🐱 × {n}</span>
    </div>
  );
};
const Seguidores: React.FC = () => {
  const { t } = useT();
  if (t < FAMOSO || t >= S[7]) return null;
  const n = Math.round(rampa(t, FAMOSO, MILHAO + 0.6, 0, 1000000));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 310, textAlign: "center" }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 72 }}>👥 {n.toLocaleString("pt-BR")}</span>
    </div>
  );
};

/** Tela do celular em close (2D): botão "+10 SEGUNDOS" → dedo aperta → "COMPRADO ✓". */
const TelaBotao: React.FC = () => {
  const { t, fps } = useT();
  const ativo = (t >= BOTAO - 0.1 && t < S[9]) || (t >= S[10] && t < S[11]);
  if (!ativo) return null;
  const entra = mola(t, t < S[9] ? BOTAO - 0.1 : S[10], fps, 10, 220);
  const comprado = t >= COMPRADO;
  const aperta = t >= APERTOU && t < APERTOU + 0.25;
  const brilho = 0.6 + 0.4 * Math.abs(Math.sin(t * 8));
  return (
    <div style={{ position: "absolute", left: 190, top: 430, width: 700, height: 980, transform: `translateY(${(1 - entra) * 1200}px) rotate(-3deg)`,
      background: "#222230", border: `12px solid ${COR.linha}`, borderRadius: 70, boxShadow: "0 20px 0 rgba(0,0,0,.3)" }}>
      <div style={{ position: "absolute", inset: 26, borderRadius: 46, background: VIVO.ceuRoxo, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 60, color: "#ffffff", ...contorno(8) }}>⏱ ACABANDO!</div>
        <div style={{ ...cartao, padding: "28px 40px", fontSize: comprado ? 74 : 80, textAlign: "center", lineHeight: 1.05,
          background: comprado ? "#5ad35a" : COR.amarelo, color: comprado ? "#ffffff" : COR.linha, transform: `scale(${aperta ? 0.9 : 1})`,
          boxShadow: comprado ? "0 12px 0 rgba(0,0,0,.25)" : `0 0 ${60 * brilho}px #fff3a0, 0 12px 0 rgba(0,0,0,.25)`, ...(comprado ? contorno(8) : {}) }}>
          {comprado ? "COMPRADO ✓" : "+10\nSEGUNDOS".split("\n").map((l, i) => <div key={i}>{l}</div>)}
        </div>
        {!comprado && t >= S[10] && <div style={{ fontSize: 150, transform: `translate(${(1 - prog(t, S[10], APERTOU)) * 160}px, ${(1 - prog(t, S[10], APERTOU)) * 260 - 60}px)` }}>👆</div>}
      </div>
    </div>
  );
};

/** Faixas de câmera lenta na mãe voando + "K.O." no chefão + preço da louça. */
const Extras: React.FC = () => {
  const { t } = useT();
  return (
    <>
      {t >= PULOU && t < S[10] && (
        <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,.0) 0 90px, rgba(255,255,255,.18) 90px 100px)" }} />
      )}
      {t >= PULOU && t < S[10] && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 70, color: "#ffffff", ...contorno(12) }}>
          🐢 CÂMERA LENTA
        </div>
      )}
    </>
  );
};

const BANNERS: Banner[] = [
  { t0: SOCO, t1: S[5], txt: "K.O.!", y: 470, tam: 170, cor: COR.vermelho },
  { t0: CHEFAO - 0.1, t1: SOCO, txt: "👾 CHEFÃO FINAL", y: 470, tam: 80 },
  { t0: ANOS, t1: S[12], txt: "🍽 10 ANOS", y: 470, tam: 120, cor: "#7fd3ff" },
];

// legenda: palavra-chave gigante + legenda de leitura menor embaixo
const CHAVES = chavesAuto(F);

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "whoosh", v: 0.45 }, { t: 0.05, s: "impacto", v: 0.35 }, { t: CAMA, s: "pop", v: 0.4 },
  { t: ETERNIDADE, s: "plim", v: 0.45 }, { t: S[2], s: "contagem", v: 0.3 },
  ...Array.from({ length: 16 }).map((_, i) => ({ t: MSG + i * 0.15, s: "tecla", v: 0.25 })), { t: TREZENTAS, s: "pop", v: 0.4 },
  { t: S[3], s: "contagem", v: 0.3 }, { t: GATINHO, s: "piu", v: 0.4 }, { t: QUARENTA, s: "plim", v: 0.35 },
  { t: S[4], s: "contagem", v: 0.3 }, { t: CHEFAO - 0.1, s: "grave", v: 0.45 }, { t: SOCO, s: "impacto", v: 0.6 }, { t: SOCO + 0.05, s: "whoosh", v: 0.4 },
  { t: S[5], s: "contagem", v: 0.3 }, { t: VOANDO - 0.1, s: "whoosh", v: 0.5 }, { t: JANELA + 0.3, s: "pop", v: 0.45 },
  { t: S[6], s: "contagem", v: 0.3 }, { t: FAMOSO, s: "aura", v: 0.4 }, { t: MILHAO, s: "plim", v: 0.45 },
  { t: S[7], s: "risco", v: 0.55 }, { t: VOLTOU, s: "grave", v: 0.5 }, { t: QUATRO, s: "alarme", v: 0.35 }, { t: QUATRO, s: "contagem", v: 0.4 },
  { t: TRES, s: "contagem", v: 0.4 }, { t: BOTAO, s: "plim", v: 0.4 },
  { t: DOIS, s: "contagem", v: 0.4 }, { t: PULOU, s: "whoosh", v: 0.5 },
  { t: UM, s: "contagem", v: 0.4 }, { t: APERTOU, s: "tecla", v: 0.5 }, { t: COMPRADO, s: "plim", v: 0.6 }, { t: COMPRADO, s: "campainha", v: 0.35 },
  { t: LOUCA, s: "risco", v: 0.4 }, { t: ANOS, s: "erro", v: 0.45 },
  { t: GRITOU, s: "impacto", v: 0.4 }, { t: NAO, s: "grave", v: 0.4 }, { t: LOOP0, s: "whoosh", v: 0.45 },
];

export const ImaginaSoCelularDez3D: React.FC = () => {
  const { t } = useT();
  const tr = TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp * 100)).reduce((x, y) => soma(x, y), [0, 0, 0] as V3);
  const e = estado(t);
  const loop = t >= LOOP0;
  return (
    <AbsoluteFill style={{ background: e.ceu ?? VIVO.ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <AbsoluteFill style={{ transform: `translate(${tr[0]}px, ${tr[1]}px)` }}>
        <Extras />
        <Marca3D />
        <Contador />
        <CartaoSegundo />
        {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
        <Mensagens />
        <Gatinhos />
        <Seguidores />
        <TelaBotao />
        {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
        {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      </AbsoluteFill>
      <Flash picos={[SOCO, COMPRADO]} />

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
