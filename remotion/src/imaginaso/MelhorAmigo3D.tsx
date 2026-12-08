import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-26-melhor-amigo-se-mudou-mx9ahl7d/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, Controle3D, Coracao3D, type Expr, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Passaro3D } from "./Objetos3D";
import { Rua3D } from "./Cenarios3D";
import { Quarto3D } from "../laemcasa/Kit";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #26: "E se o seu MELHOR AMIGO se mudasse pra longe? 💔" — padrão novo (modelo Skylox; versão nossa do
// "Best friend quit", 1,7 mi). Episódio de coração: contador de distância fixo na tela, tentativas absurdas
// (aviãozinho, telefone de lata, pombo), fundo do poço no dia 10, virada "E aí…" com o tablet da mãe, final quente
// e loop: o caminhão de mudança para na casa do lado → "o seu melhor amigo se mudou…".

const PASTA = "videos/imagina-so-26-melhor-amigo-se-mudou-mx9ahl7d/";
const F = montarFala(tl, { vel: 1.05, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number;
  cabeca?: [number, number]; segura?: React.ReactNode; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
  camisaCor?: string; boneCor?: string; calcaCor?: string; esc?: number;
};
type Plano = { pos: V3; alvo: V3; fov?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const MUDOU = W(0, "mudou"), KM0 = W(0, "500");
const JANELA = W(1, "janela"), LEO1 = W(1, "Léo");
const AVIAO = W(2, "aviãozinho"), CAIU = W(2, "Caiu"), VIZINHO = W(2, "vizinho");
const LATA = W(3, "lata"), BARBANTE = W(3, "barbante");
const ESTICAR = W(4, "esticar"), ESQUINA = W(4, "esquina");
const CARTA = W(5, "carta"), VOLTOU = W(5, "voltou"), FOME = W(5, "fome");
const DECIMO = W(6, "décimo"), CONTROLE = W(6, "controle");
const MAE7 = W(7, "mãe"), TABLET = W(7, "tablet");
const LEO8 = W(8, "Léo"), LATA8 = W(8, "lata");
const JUNTOS = W(9, "juntos"), CASA9 = W(9, "casa");
const CAMINHAO = W(10, "caminhão"), PAROU = W(10, "parou"), LADO10 = W(10, "lado");
const LOOP0 = LADO10 + 1.0;
export const MELHOR_AMIGO_DUR = LOOP0 + 0.8;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);

// ── distância até o Léo (recurso fixo de tela) ─────────────────────────────
/** texto e cor do contador no instante t */
const distancia = (t: number): { txt: string; cor: string; ico: string } => {
  if (t >= LOOP0 || t < KM0) return { txt: "500 km", cor: "#ffffff", ico: "📍" };
  const k = cenaDe(t);
  if (k === 2 && t >= CAIU) return { txt: "499,99 km", cor: "#ffffff", ico: "📍" };
  if (k === 4 && t >= ESQUINA) return { txt: "499,8 km", cor: "#ffffff", ico: "📍" };
  if (k === 6) return { txt: "500 km", cor: "#ff4d5e", ico: "💔" };
  if ((k === 8 && t >= LEO8 - 0.1) || k === 9) return { txt: "0 km", cor: "#ff9ec4", ico: "❤️" };
  if (k === 10 && t >= CAMINHAO) {
    const m = Math.round(rampa(t, CAMINHAO, PAROU + 0.2, 500000, 10));
    return { txt: m >= 1000 ? `${Math.round(m / 1000)} km` : `${m} m`, cor: m <= 10 ? "#5ad35a" : "#ffffff", ico: "📍" };
  }
  return { txt: "500 km", cor: "#ffffff", ico: "📍" };
};

// ── posições ──────────────────────────────────────────────────────────────
const DAVI: V3 = [0, 0, 0.6];
const CALCADA: V3 = [0, 0, -2.8];
const NO_CHAO = -0.68;
const SENT = { pernaE: -PI / 2, pernaD: -PI / 2 };
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const rosto = (p: V3, rotY = 0, dist = 3.6): Plano => closeRosto(p, { rotY, dist });
const LEO_ROUPA = { camisaCor: "#5ad35a", boneCor: "#ff8a3d", calcaCor: "#33384a" };

// ── objetos ───────────────────────────────────────────────────────────────
/** barbante: cilindro fino entre dois pontos */
const Fio: React.FC<{ a: V3; b: V3; cor?: string }> = ({ a, b, cor = "#f4e3b5" }) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const meio: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const rotZ = -Math.atan2(d[0], d[1]);
  const rotX = Math.atan2(d[2], Math.hypot(d[0], d[1]));
  return (
    <group position={meio} rotation={[rotX, 0, rotZ]}>
      <mesh><cylinderGeometry args={[0.03, 0.03, L, 6]} /><meshToonMaterial color={cor} /></mesh>
    </group>
  );
};
const Lata: React.FC<{ pos?: V3; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[0.3, 0.38, 0.3]} cor="#b8c0cc" contorno={0.025} />
    <Caixa p={[0, 0, 0]} s={[0.32, 0.16, 0.32]} cor="#ff5fa2" contorno={0} />
  </group>
);
const Rolo: React.FC<{ pos: V3; esc?: number; giro?: number }> = ({ pos, esc = 1, giro = 0 }) => (
  <group position={pos} scale={esc} rotation={[0, giro, 0]}>
    <Caixa s={[1.2, 1.2, 1.2]} cor="#f4e3b5" contorno={0.05} />
    {[-0.35, 0, 0.35].map((y) => <Caixa key={y} p={[0, y, 0]} s={[1.24, 0.06, 1.24]} cor="#d9b97a" contorno={0} />)}
  </group>
);
const AviaoPapel: React.FC<{ pos: V3; rot?: V3; esc?: number }> = ({ pos, rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[0.12, 0.1, 0.8]} cor="#ffffff" contorno={0.02} />
    <Caixa p={[-0.22, 0.05, 0.05]} s={[0.36, 0.02, 0.6]} rot={[0, 0, 0.25]} cor="#ffffff" contorno={0.02} />
    <Caixa p={[0.22, 0.05, 0.05]} s={[0.36, 0.02, 0.6]} rot={[0, 0, -0.25]} cor="#ffffff" contorno={0.02} />
  </group>
);
const Carta: React.FC<{ pos: V3; esc?: number }> = ({ pos, esc = 1 }) => (
  <group position={pos} scale={esc}>
    <Caixa s={[0.5, 0.34, 0.04]} cor="#fff6e0" contorno={0.02} />
    <Caixa p={[0, 0, 0.03]} s={[0.12, 0.12, 0.02]} cor="#e0364f" contorno={0} />
  </group>
);
/** placa da esquina */
const Placa: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Caixa p={[0, 1.6, 0]} s={[0.16, 3.2, 0.16]} cor="#5b6070" contorno={0.03} />
    <Caixa p={[0, 3.2, 0]} s={[1.6, 0.5, 0.08]} cor="#2e9e4f" contorno={0.03} />
  </group>
);
/** caminhão de mudança (frente para +x… anda de +x para -x, então rotY = PI) */
export const Caminhao: React.FC<{ pos: V3; rodas?: number }> = ({ pos, rodas = 0 }) => (
  <group position={pos}>
    <Caixa p={[1.2, 1.9, 0]} s={[4.4, 3.0, 2.4]} cor="#ffd23f" contorno={0.07} />
    <Caixa p={[1.2, 1.9, 1.22]} s={[3.6, 0.6, 0.04]} cor="#ff8a3d" contorno={0} />
    <Caixa p={[-2.0, 1.35, 0]} s={[1.8, 1.9, 2.3]} cor="#3f8cff" contorno={0.06} />
    <Caixa p={[-2.6, 1.8, 0]} s={[0.7, 0.8, 2.34]} cor="#bfe9ff" contorno={0.03} />
    {[-2.0, 0.2, 2.4].flatMap((x) => [-1.15, 1.15].map((z) => (
      <Caixa key={`${x}${z}`} p={[x, 0.42, z]} s={[0.84, 0.84, 0.3]} rot={[0, 0, rodas]} cor="#2a2a36" contorno={0.03} />
    )))}
  </group>
);
/** tablet em pé; com `leo`, o Léo aparece "dentro" da tela (boneco atrás da moldura vazada) */
const Tablet: React.FC<{ pos: V3; rotY?: number; esc?: number; leo?: boolean; leoExpr?: Expr; leoSegura?: React.ReactNode; acesa?: boolean }> =
  ({ pos, rotY = 0, esc = 1, leo = false, leoExpr = "feliz", leoSegura, acesa = true }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
    {/* moldura vazada */}
    <Caixa p={[0, 0.82, 0]} s={[2.5, 0.16, 0.14]} cor="#241c46" contorno={0.03} />
    <Caixa p={[0, -0.92, 0]} s={[2.5, 0.36, 0.14]} cor="#241c46" contorno={0.03} />
    <Caixa p={[-1.17, 0, 0]} s={[0.16, 1.8, 0.14]} cor="#241c46" contorno={0.03} />
    <Caixa p={[1.17, 0, 0]} s={[0.16, 1.8, 0.14]} cor="#241c46" contorno={0.03} />
    {/* fundo da tela (o quarto do Léo) */}
    <Caixa p={[0, 0, -0.9]} s={[2.4, 1.7, 0.04]} cor={acesa ? "#ffe59a" : "#1c1c28"} contorno={0} sombra={false} />
    {acesa && !leo && <Caixa p={[0, 0, -0.05]} s={[2.2, 1.5, 0.02]} cor="#bfe9ff" contorno={0} sombra={false} />}
    {leo && (
      <group position={[0, -1.0, -0.55]} scale={0.55}>
        <Boneco3D tipo="filho" expr={leoExpr} {...LEO_ROUPA} bracoD={leoSegura ? [-1.6, 0.2] : [0, 0.12]} segura={leoSegura} />
      </group>
    )}
    {/* pezinho */}
    <Caixa p={[0, -0.95, -0.4]} s={[0.4, 0.1, 0.8]} cor="#241c46" contorno={0.02} />
  </group>
);

type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; luz?: number };
const davi = (o: Partial<Ator> = {}): { a: Ator; tipo: Tipo } => ({ tipo: "filho", a: { pos: DAVI, rotY: 0, expr: "feliz", ...o } });
const RUA = new Set([2, 4, 5, 10]);
const JANELA_P: V3 = [-3.0, 0, -3.3];
const TAB_CALL: V3 = [2.8, 1.5, 3.0];

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);

  // ABERTURA: close no rosto, notícia da mudança
  if (k === 0) {
    const e = exprSeq(t, [[0, "desconfiada"], [0.5, "choque"], [MUDOU, "chorando"], [KM0 + 0.3, "tonta"], [KM0 + 0.9, "chorando"]]);
    return { cam: rosto(DAVI, 0, t < MUDOU ? 3.1 : 3.7), atores: [davi({ expr: e, lagrimas: t >= MUDOU ? 1 : 0 })] };
  }
  // DIA 1: na janela esperando o Léo
  if (k === 1) {
    const olha = t >= JANELA - 0.1 ? Math.sin((t - JANELA) * 2.2) * 0.5 : 0;
    return {
      cam: rosto(JANELA_P, 0, rampa(t, S[1], S[2], 4.6, 3.8)),
      atores: [davi({ pos: JANELA_P, expr: exprSeq(t, [[S[1], "chorando"], [LEO1, "desconfiada"], [LEO1 + 0.5, "chorando"]]), lagrimas: 0.6, cabeca: [0.05, olha],
        bracoE: [-1.2, -0.2], bracoD: [-1.2, 0.2] })],
      luz: 0.85,
    };
  }
  // DIA 2: aviãozinho de papel cai no quintal do vizinho
  if (k === 2) {
    const v = prog(t, AVIAO, CAIU + 0.4);
    const voo: V3 = [0.6 + v * 8.4, 2.2 + Math.sin(v * PI) * 2.6 - v * 2.1, CALCADA[2] - v * 2.4];
    const longe = t >= AVIAO - 0.1;
    return {
      cam: !longe ? rosto(CALCADA, 0.4, 3.4) : { pos: [2.6, 3.6, 8.0], alvo: [2.8, 2.0, -3.0], fov: 54 },
      atores: [davi({ pos: CALCADA, rotY: 0.6, expr: exprSeq(t, [[S[2], "desconfiada"], [AVIAO - 0.2, "orgulhosa"], [CAIU, "choque"], [VIZINHO, "chorando"]]),
        bracoD: t < AVIAO + 0.2 ? [-2.6, 0.3] : [-0.6, 0.3] })],
      objs: <AviaoPapel pos={t < AVIAO ? [0.6, 2.9, CALCADA[2] + 0.3] : voo} rot={[0.3 * v, PI / 2 + 0.2, -0.2 + v * 0.6]} esc={2.0} />,
    };
  }
  // telefone de lata com 500 km de barbante
  if (k === 3) {
    const cresce = prog(t, BARBANTE - 0.6, BARBANTE + 0.4);
    return {
      cam: t < BARBANTE - 0.6 ? rosto(DAVI, 0, 3.4) : { pos: [1.2, 3.8, 7.6], alvo: [1.0, 1.9, 0.4], fov: 50 },
      atores: [davi({ expr: exprSeq(t, [[S[3], "desconfiada"], [LATA, "maniaca"], [BARBANTE, "orgulhosa"]]), bracoD: [-1.7, 0.2],
        segura: <Lata esc={1.1} /> })],
      objs: t >= LATA - 0.1 ? <><Rolo pos={[2.4, 0.6 + cresce * 0.6, 0.8]} esc={0.4 + cresce * 1.4} giro={t * 0.6} />{cresce > 0.5 && <Brilhos t={t} pos={[2.4, 2.4, 0.8]} raio={1.2} n={8} />}</> : undefined,
    };
  }
  // o pai estica… até a esquina
  if (k === 4) {
    const x = rampa(t, S[4], ESQUINA - 0.1, 1.6, 12.0);
    const parou = t >= ESQUINA - 0.1;
    const passo = parou ? 0 : Math.sin(t * 11) * 0.6;
    const mao: V3 = [x + 0.3, 1.6, CALCADA[2] + 0.5];
    return {
      cam: { pos: [x + 4.6, 3.2, 5.2], alvo: [x - 0.6, 1.8, -2.8], fov: 50 },
      atores: [
        { tipo: "pai", a: { pos: [x, 0, CALCADA[2]], rotY: parou ? 0.5 : PI / 2 - 0.3, expr: parou ? exprSeq(t, [[ESQUINA - 0.1, "choque"], [ESQUINA + 0.5, "tonta"]]) : "orgulhosa",
          pernaE: passo, pernaD: -passo, bracoD: [-1.4, 0.3], segura: <Lata /> } },
        davi({ pos: CALCADA, rotY: 0.9, expr: "maniaca", bracoD: [-1.7, 0.2], segura: <Lata /> }),
      ],
      objs: <><Fio a={[0.5, 1.7, CALCADA[2] + 0.5]} b={mao} /><Placa pos={[13.4, 0, -2.0]} /></>,
    };
  }
  // a vó e o pombo-correio
  if (k === 5) {
    const VO: V3 = [0, 0, -2.4];
    const ida = prog(t, CARTA + 0.2, VOLTOU - 0.3);
    const volta = prog(t, VOLTOU - 0.3, VOLTOU + 0.3);
    const pomboP: V3 = t < CARTA + 0.2 ? [0.7, 2.3, VO[2] + 0.2]
      : t < VOLTOU - 0.3 ? [0.7 + ida * 9, 2.3 + ida * 4, VO[2] - ida * 2]
      : lerp3([9.7, 6.3, VO[2] - 2], [0.7, 2.3, VO[2] + 0.2], volta);
    return {
      cam: t < CARTA + 0.2 ? rosto(VO, 0.3, 3.8) : { pos: [2.4, 3.6, 6.6], alvo: [2.0, 2.6, -2.4], fov: 52 },
      atores: [{ tipo: "avo", a: { pos: VO, rotY: 0.3, bracoD: [-1.6, 0.4],
        expr: exprSeq(t, [[S[5], "orgulhosa"], [VOLTOU - 0.2, "desconfiada"], [FOME, "tonta"]]) } }],
      objs: <>
        <Passaro3D t={t} pos={pomboP} rotY={t < VOLTOU - 0.3 ? PI / 2 : -PI / 2} esc={1.3} voando={t >= CARTA + 0.2 && t < VOLTOU + 0.3} />
        {t < VOLTOU - 0.3 && <Carta pos={[pomboP[0], pomboP[1] + 0.1, pomboP[2] + 0.35]} esc={0.8} />}
      </>,
    };
  }
  // DIA 10: o fundo do poço, controle parado
  if (k === 6) {
    const SENTADO: V3 = [0, NO_CHAO, 0.6];
    return {
      cam: t < CONTROLE - 0.1 ? rosto(SENTADO, 0, rampa(t, S[6], CONTROLE, 4.2, 3.4)) : { pos: [1.4, 1.2, 4.6], alvo: [0.5, 0.6, 1.6], fov: 48 },
      atores: [davi({ pos: SENTADO, ...SENT, expr: "chorando", lagrimas: 1, bracoE: [-0.5, 0.2], bracoD: [-0.5, -0.2], cabeca: [0.25, 0] })],
      objs: <Controle3D pos={[0.6, 0.08, 1.9]} rot={[0, 0.5, 0]} esc={0.9} />,
      luz: 0.5,
    };
  }
  // VIRADA: a mãe senta do lado com o tablet
  if (k === 7) {
    const SENTADO: V3 = [0, NO_CHAO, 0.6];
    const q = prog(t, S[7], S[7] + 1.6);
    const tab = mola(t, TABLET - 0.2, 30, 10, 200);
    return {
      cam: { pos: lerp3([0.2, 4.6, 7.4], [0.9, 3.0, 6.4], q), alvo: [0.8, 1.2, 0.4], fov: 48 },
      atores: [
        davi({ pos: SENTADO, ...SENT, expr: t < MAE7 ? "chorando" : "desconfiada", lagrimas: 0.6, bracoE: [-0.5, 0.2], bracoD: [-0.5, -0.2] }),
        { tipo: "mae", a: { pos: [1.7, NO_CHAO, 0.2], rotY: -0.5, ...SENT, coroa: true, expr: "orgulhosa", bracoE: [-1.3, -0.2], bracoD: [-1.3, 0.2] } },
      ],
      objs: <>{t >= TABLET - 0.2 && <Tablet pos={[1.0, 0.95, 1.5]} rotY={-0.25} esc={0.45 * tab} />}<Controle3D pos={[0.6, 0.08, 1.9]} rot={[0, 0.5, 0]} esc={0.9} /></>,
      luz: 0.9,
    };
  }
  // do outro lado da tela… o Léo!
  if (k === 8) {
    const SENTADO: V3 = [0, NO_CHAO, 0.6];
    const reacao = t >= LATA8 + 0.35;
    return {
      cam: reacao ? rosto(SENTADO, 0, 3.2) : { pos: [-1.0, 4.2, -2.6], alvo: [TAB_CALL[0], TAB_CALL[1], TAB_CALL[2]], fov: 46 },
      atores: [
        davi({ pos: SENTADO, ...SENT, expr: reacao ? "apaixonada" : "choque", lagrimas: reacao ? 0.5 : 0, bochecha: reacao ? 0.6 : 0,
          bracoE: reacao ? [-2.4, -0.4] : [-0.5, 0.2], bracoD: reacao ? [-2.4, 0.4] : [-0.5, -0.2] }),
        { tipo: "mae", a: { pos: reacao ? [1.7, NO_CHAO, 0.2] : [-1.6, NO_CHAO, 0.4], rotY: reacao ? -0.5 : 0.5, ...SENT, coroa: true, expr: "apaixonada" } },
      ],
      objs: <>
        <Tablet pos={TAB_CALL} rotY={PI} esc={1.2} leo leoExpr={t < LEO8 + 0.3 ? "choque" : "maniaca"} leoSegura={t >= LATA8 - 0.2 ? <Lata /> : undefined} />
        {t >= LEO8 && <Brilhos t={t} pos={[TAB_CALL[0], TAB_CALL[1] + 1.0, TAB_CALL[2]]} raio={1.4} n={10} cor="#ffb3d1" />}
      </>,
    };
  }
  // jogam juntos todo dia, cada um na sua casa
  if (k === 9) {
    const SENTADO: V3 = [-0.6, NO_CHAO, 0.6];
    return {
      cam: { pos: lerp3([0.5, 3.0, 8.0], [0.5, 2.6, 7.0], prog(t, S[9], S[10])), alvo: [0.5, 1.2, 0.6], fov: 48 },
      atores: [davi({ pos: SENTADO, rotY: 0.2, ...SENT, expr: exprSeq(t, [[S[9], "maniaca"], [JUNTOS, "feliz"], [CASA9, "apaixonada"]]), bochecha: 0.5,
        bracoD: [-1.5, 0.2], bracoE: [-1.5, -0.2], segura: <Controle3D esc={0.6} /> })],
      objs: <>
        <Tablet pos={[1.4, 0.95, 0.9]} rotY={-0.3} esc={0.8} leo leoExpr={t < CASA9 ? "maniaca" : "feliz"} leoSegura={<Controle3D esc={0.6} />} />
        <Coracao3D pos={[0.4, 2.5 + Math.sin(t * 3) * 0.15, 0.6]} esc={0.6} rotY={t * 1.5} />
      </>,
    };
  }
  // o caminhão de mudança para na casa do lado
  const x = rampa(t, CAMINHAO - 0.3, PAROU + 0.1, 26, 7.6);
  const leo = t >= LADO10 + 0.15;
  return {
    cam: { pos: [2.8, 3.6, 10.6], alvo: [3.0, 1.8, -2.4], fov: 54 },
    atores: [
      davi({ pos: CALCADA, rotY: 0.5, cabeca: [0, t >= CAMINHAO ? 0.4 : 0],
        expr: exprSeq(t, [[S[10], "desconfiada"], [PAROU, "choque"], [LADO10 + 0.3, "maniaca"]]), ...(leo ? bracosCima : {}) }),
      ...(leo ? [{ tipo: "filho" as Tipo, a: { pos: lerp3([6.2, 0, -0.4], [5.0, 0, -1.6], prog(t, LADO10 + 0.15, LADO10 + 0.7)), rotY: -0.6, expr: "maniaca" as Expr,
        ...LEO_ROUPA, ...bracosCima } }] : []),
    ],
    objs: <Caminhao pos={[x, 0, 0.5]} rodas={-x * 1.2} />,
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} segura={a.segura} coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha}
      camisaCor={a.camisaCor} boneCor={a.boneCor} calcaCor={a.calcaCor} />
  </group>
);

const TREMORES: [number, number, number][] = [[MUDOU, 0.3, 0.08], [CAIU + 0.4, 0.3, 0.08], [ESQUINA, 0.3, 0.1], [PAROU, 0.4, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const luz = e.luz ?? 1;
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  const quente = k >= 7 && k <= 9;
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={VIVO.luz.ambiente * luz} color={quente ? "#ffe0ef" : k === 6 ? "#c8d0e8" : "#ffffff"} />
      <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.55 * luz]} />
      <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * luz} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
      {RUA.has(k) ? <Rua3D desloc={0} /> : <Quarto3D />}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
    </>
  );
};

// ── camada 2D ─────────────────────────────────────────────────────────────
const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

/** Contador de distância até o Léo, no alto, o vídeo todo. */
const Distancia: React.FC = () => {
  const { t, fps } = useT();
  const d = distancia(t);
  const marcos = [KM0, CAIU, ESQUINA, S[6], LEO8 - 0.1, CAMINHAO, PAROU + 0.2, LOOP0];
  const ult = Math.max(0, ...marcos.filter((m) => t >= m));
  const pop = 1 + 0.2 * (1 - Math.min(1, mola(t, ult, fps, 9, 300)));
  const claro = d.cor === "#ffffff";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `scale(${pop})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 80, whiteSpace: "nowrap", background: d.cor,
        color: claro ? COR.linha : "#ffffff", ...(claro ? {} : contorno(9)) }}>{d.ico} LÉO: {d.txt}</span>
    </div>
  );
};

/** Cartão DIA 1 / DIA 2 / DIA 10 */
const Dia: React.FC = () => {
  const { t, fps } = useT();
  const k = t >= LOOP0 ? -1 : cenaDe(t);
  const n = k === 1 ? 1 : k === 2 ? 2 : k === 6 ? 10 : 0;
  if (!n) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center" }}>
      <span style={{ ...cartao, display: "inline-block", padding: "4px 26px", fontSize: 58, transform: `scale(${mola(t, S[k], fps, 10, 240)}) rotate(-4deg)`,
        background: n === 10 ? "#5b6070" : "#ffffff", color: n === 10 ? "#ffffff" : COR.linha }}>📅 DIA {n}</span>
    </div>
  );
};

const BANNERS: Banner[] = [
  { t0: VIZINHO, t1: S[3], txt: "🏡 QUINTAL DO VIZINHO", y: 420, tam: 80, cor: "#ffffff" },
  { t0: LATA, t1: BARBANTE - 0.2, txt: "🥫 TELEFONE DE LATA", y: 330, tam: 88 },
  { t0: ESQUINA, t1: S[5], txt: "🏁 SÓ ATÉ A ESQUINA", y: 330, tam: 88, cor: "#ffffff" },
  { t0: FOME, t1: S[6], txt: "🐦 VOLTOU COM FOME", y: 330, tam: 88 },
  { t0: CONTROLE, t1: S[7], txt: "🎮 PARADO", y: 420, tam: 96, cor: "#c8d0e8" },
  { t0: LEO8, t1: LATA8 - 0.2, txt: "📱 É O LÉO!", y: 330, tam: 100, cor: "#ff9ec4" },
  { t0: PAROU + 0.2, t1: LOOP0, txt: "🚚 MUDANÇA AO LADO", y: 330, tam: 84 },
];
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !BANNERS.some((b) => c.t >= b.t0 - 0.3 && c.t <= b.t1)).map((c) => ({ ...c, dur: 1.4 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: MUDOU, s: "grave", v: 0.45 }, { t: KM0, s: "erro", v: 0.35 },
  { t: AVIAO, s: "whoosh", v: 0.4 }, { t: CAIU + 0.4, s: "impacto", v: 0.35 },
  { t: LATA, s: "pop", v: 0.4 }, { t: BARBANTE, s: "aura", v: 0.35 },
  { t: ESTICAR, s: "whoosh", v: 0.3 }, { t: ESQUINA, s: "risco", v: 0.4 },
  { t: CARTA + 0.2, s: "piu", v: 0.4 }, { t: VOLTOU, s: "piu", v: 0.4 }, { t: FOME, s: "erro", v: 0.35 },
  { t: DECIMO, s: "grave", v: 0.4 },
  { t: S[7], s: "aura", v: 0.35 }, { t: TABLET, s: "plim", v: 0.45 },
  { t: LEO8, s: "plim", v: 0.55 }, { t: LATA8, s: "pop", v: 0.35 },
  { t: JUNTOS, s: "tecla", v: 0.35 }, { t: CAMINHAO, s: "whoosh", v: 0.4 }, { t: PAROU, s: "impacto", v: 0.45 },
  { t: LADO10 + 0.3, s: "plim", v: 0.55 }, { t: LOOP0, s: "whoosh", v: 0.4 },
];

export const ImaginaSoMelhorAmigo3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const k = loop ? 0 : cenaDe(t);
  const quente = k >= 7 && k <= 9;
  const ceu = quente ? VIVO.ceuRosa : k === 6 ? "#9aa6c2" : VIVO.ceu;
  return (
    <AbsoluteFill style={{ background: ceu }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      {quente && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,160,200,0) 50%, rgba(255,120,180,0.35) 100%)" }} />}
      {k === 6 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(40,50,80,0) 40%, rgba(40,50,80,0.45) 100%)" }} />}
      <Marca3D />
      <Distancia />
      <Dia />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1200} tam={160} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[LEO8, LADO10 + 0.3]} />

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
