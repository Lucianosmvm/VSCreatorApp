import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-34-10-segundos-pra-arrumar-o--mxdn2yv8/timeline.json";
import { COR, mola, rampa, useT } from "./Bloco";
import { Boneco3D, Brilhos, Caixa, Camera, type Expr, Mundo3D, VIVO, closeRosto, exprSeq, tremor } from "./Bloco3D";
import { Explosao3D, Holofote3D, Lampada3D, Poof3D } from "./Objetos3D";
import { CapaTitulo, ChuvaObjetos3D, Estouro2D, LuzVivo, QuartoVivo3D, Rastro3D, Velocidade2D } from "./KitVivo";
import { Chave3D, Faixa3D, Flash, Legenda3D, Marca3D, chavesAuto, montarFala, type Banner } from "./Camada2D";

// Imagina Só #34: "E se a sua MÃE te desse só 10 SEGUNDOS pra arrumar o QUARTO? ⏰" — mesma estrutura do #24 (o mais visto):
// contador na tela o vídeo todo, cada segundo uma faxina mais absurda (200 meias debaixo da cama, roupa pegando fogo,
// aspirou o gato, achou o controle, quarto que cega a vizinha), a maçaneta gira no "Quatro…", tudo vai pro armário,
// o armário treme e explode no "Um…", avalanche de meias engole a visita, "mais 10 segundos!" → contador volta a 0:10 (loop).

const PASTA = "videos/imagina-so-34-10-segundos-pra-arrumar-o--mxdn2yv8/";
const F = montarFala(tl, { vel: 1.1, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

type V3 = [number, number, number];
type Tipo = "mae" | "filho" | "pai" | "avo";
type Ator = {
  pos: V3; rotY?: number; esc?: number; expr?: Expr; bracoE?: [number, number]; bracoD?: [number, number];
  pernaE?: number; pernaD?: number; cabeca?: [number, number]; olhos?: number; segura?: React.ReactNode; seguraE?: React.ReactNode;
  boca?: number; rot?: V3; coroa?: boolean; suor?: number; lagrimas?: number; bochecha?: number;
  camisaCor?: string; calcaCor?: string; boneCor?: string; social?: boolean; extra?: React.ReactNode;
};
type Plano = { pos: V3; alvo: V3; fov?: number; roll?: number };
type Estado = { cam: Plano; atores: { a: Ator; tipo: Tipo }[]; objs?: React.ReactNode; fora?: boolean; ceu?: string;
  porta?: number; macaneta?: number; armario?: { abre?: number; treme?: number; estufa?: number; explode?: number };
  bagunca?: { meias?: boolean; roupas?: boolean; monte?: boolean; restos?: boolean; aspirador?: boolean }; brilho?: number };

// ── marcos ───────────────────────────────────────────────────────────────
const GRITOU0 = W(0, "gritou"), VOCE0 = W(0, "você"), QUARTO0 = W(0, "quarto");
const ROUPA1 = W(1, "roupa"), ANO2019 = W(1, "2019");
const ENFIOU = W(2, "enfiou"), MEIAS2 = W(2, "200"), CAMA = W(2, "cama");
const DOBROU = W(3, "dobrou"), RAPIDO = W(3, "rápido"), FOGO = W(3, "fogo");
const ASPIRADOR = W(4, "aspirador"), ASPIROU = W(4, "aspirou"), GATO = W(4, "gato");
const ACHOU = W(5, "achou"), CONTROLE = W(5, "controle"), ANOS = W(5, "anos");
const BRILHOU = W(6, "brilhou"), VIZINHA = W(6, "vizinha"), OCULOS = W(6, "óculos");
const MACANETA = W(7, "maçaneta"), GIROU = W(7, "girou"), QUATRO = W(7, "quatro");
const TRES = W(8, "três"), IDEIA = W(8, "ideia"), ENFIAR = W(8, "enfiar"), ARMARIO8 = W(8, "armário");
const DOIS = W(9, "dois"), TREMER = W(9, "tremer");
const UM = W(10, "um"), ABRIU = W(10, "abriu"), EXPLODIU = W(10, "explodiu");
const AVALANCHE = W(11, "avalanche"), SUMIU = W(11, "sumiu"), EMBAIXO = W(11, "embaixo");
const GRITOU12 = W(12, "gritou"), DEZ12 = W(12, "10");
// depois do "mais 10 segundos!", volta ao quadro da abertura (close da mãe na porta, contador em 10) e corta: loop
const LOOP0 = W(12, "segundos") + 0.75;
export const QUARTO_DEZ_DUR = LOOP0 + 0.7;

const ease = Easing.out(Easing.cubic);
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const prog = (t: number, a: number, b: number) => ease(lin(t, a, b));
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
const DE_PE = (pos: V3, rotY: number, extra: Partial<Ator> = {}): Ator => ({ pos, rotY, expr: "feliz", ...extra });
const rnd = (i: number) => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };

// ── posições do quarto (QuartoVivo3D: parede do fundo em z −4,7, cama em [−6,2, 0, −2,2], pufe em [4,6, 0, −1]) ──
const FILHO: V3 = [0, 0, 0.6];
const PORTA: V3 = [0.85, 0, -4.5];
const MAE_PORTA: V3 = [0.85, 0, -3.75];
const ARM: V3 = [-1.35, 0, -3.95];
const MONTE: V3 = [-3.0, 0, -0.6];
const DOBRA: V3 = [2.2, 0, 0.5];
const VISITA: V3 = [2.35, 0, -3.2];
const CORES = ["#ff8a3d", "#5ad35a", "#7b4bd6", "#ff5fa2", "#00b3b3", "#ffd23f", "#3f8cff", "#e0364f"];

// ── objetos próprios ─────────────────────────────────────────────────────
const Meia: React.FC<{ pos?: V3; rot?: V3; esc?: number; cor?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = "#d62d3a" }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa p={[0, 0.1, 0]} s={[0.4, 0.7, 0.22]} cor={cor} contorno={0.025} />
    <Caixa p={[0.16, -0.3, 0]} s={[0.72, 0.3, 0.22]} cor={cor} contorno={0.025} />
    <Caixa p={[0, 0.52, 0]} s={[0.5, 0.18, 0.26]} cor="#ffffff" contorno={0.02} />
  </group>
);
const Roupa: React.FC<{ pos?: V3; rot?: V3; esc?: number; cor: string; queimada?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor, queimada = 0 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[1.0, 0.18, 0.8]} cor={queimada > 0.5 ? "#3a2a24" : cor} contorno={0.03} />
    <Caixa p={[0, 0.1, -0.25]} s={[0.4, 0.04, 0.2]} cor="#ffffff" contorno={0} sombra={false} />
  </group>
);

/** Fogo que tremula (caixas laranja/amarelas com brilho). */
const Fogo3D: React.FC<{ t: number; pos: V3; esc?: number }> = ({ t, pos, esc = 1 }) => (
  <group position={pos} scale={esc}>
    {Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * PI * 2, r = 0.25 + (i % 3) * 0.12;
      const h = 0.5 + 0.35 * Math.abs(Math.sin(t * 11 + i * 1.7));
      const cor = i % 3 === 0 ? "#ffd23f" : i % 3 === 1 ? "#ff8a3d" : "#ff4d2e";
      return <Caixa key={i} p={[Math.sin(a) * r, h / 2, Math.cos(a) * r]} s={[0.22, h, 0.22]} cor={cor} contorno={0} brilho={cor} forca={1.4} sombra={false}
        rot={[0, a + t * 3, Math.sin(t * 9 + i) * 0.2]} />;
    })}
    <Caixa p={[0, 0.9 + 0.2 * Math.sin(t * 13), 0]} s={[0.3, 0.5, 0.3]} cor="#fff3a0" contorno={0} brilho="#ffd23f" forca={1.6} sombra={false} />
    <pointLight position={[0, 1, 0]} intensity={6} distance={6} color="#ff8a3d" />
  </group>
);

/** Gato de bloco laranja. `estica` alonga para a frente (sendo aspirado). */
const Gato3D: React.FC<{ t: number; pos: V3; rotY?: number; esc?: number; estica?: number; susto?: boolean }> = ({ t, pos, rotY = 0, esc = 1, estica = 0, susto = false }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={[esc, esc, esc * (1 + estica * 2.2)]}>
    {[[-0.18, -0.3], [0.18, -0.3], [-0.18, 0.3], [0.18, 0.3]].map(([x, z], i) => <Caixa key={i} p={[x, 0.15, z]} s={[0.14, 0.3, 0.14]} cor="#ff9a3d" contorno={0.02} />)}
    <Caixa p={[0, 0.45, 0]} s={[0.55, 0.38, 0.9]} cor="#ff9a3d" contorno={0.035} />
    <Caixa p={[0, 0.47, 0.05]} s={[0.56, 0.08, 0.6]} cor="#e0702a" contorno={0} sombra={false} />
    <group position={[0, 0.8, 0.5]}>
      <Caixa s={[0.6, 0.5, 0.48]} cor="#ff9a3d" contorno={0.035} />
      {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.2, 0.33, 0]} s={[0.14, 0.2, 0.1]} cor="#ff9a3d" contorno={0.02} rot={[0, 0, l * -0.3]} />)}
      {[-1, 1].map((l) => <Caixa key={`o${l}`} p={[l * 0.14, 0.05, 0.25]} s={[0.08, susto ? 0.16 : 0.1, 0.02]} cor="#1b1b22" contorno={0} sombra={false} />)}
      <Caixa p={[0, -0.08, 0.25]} s={[0.08, 0.06, 0.02]} cor="#ff8fb0" contorno={0} sombra={false} />
    </group>
    <Caixa p={[0, 0.75 + Math.sin(t * 6) * 0.08, -0.55]} s={[0.1, 0.55, 0.1]} cor="#ff9a3d" contorno={0.02} rot={[-0.5, 0, Math.sin(t * 5) * 0.4]} />
  </group>
);

/** Aspirador em pé (saco grande, cabo até a mão, bocal no chão). `cheio` = saco com o gato dentro (estufa e mexe). */
const Aspirador3D: React.FC<{ t: number; pos: V3; rotY?: number; cheio?: number; liga?: boolean }> = ({ t, pos, rotY = 0, cheio = 0, liga = false }) => {
  const vib = liga ? Math.sin(t * 60) * 0.02 : 0;
  const mexe = cheio > 0 ? Math.sin(t * 9) * 0.12 * cheio : 0;
  return (
    <group position={[pos[0] + vib, pos[1], pos[2]]} rotation={[0, rotY, 0]}>
      <Caixa p={[0, 0.12, 0.25]} s={[0.9, 0.22, 0.45]} cor="#33384a" contorno={0.03} />
      <Caixa p={[0, 0.06, 0.48]} s={[0.85, 0.08, 0.06]} cor="#ffd23f" contorno={0} sombra={false} />
      <group position={[mexe, 0.75, 0]} scale={[1 + cheio * 0.35, 1 + cheio * 0.15, 1 + cheio * 0.35]}>
        <Caixa s={[0.6, 0.9, 0.5]} cor="#e0364f" contorno={0.04} />
        {cheio > 0.5 && [-1, 1].map((l) => <Caixa key={l} p={[l * 0.16, 0.5, 0]} s={[0.12, 0.16, 0.1]} cor="#e0364f" contorno={0.02} />)}
      </group>
      <Caixa p={[0, 1.55, -0.05]} s={[0.1, 1.0, 0.1]} cor="#9aa5b1" contorno={0.02} />
      <Caixa p={[0, 2.05, -0.05]} s={[0.4, 0.1, 0.12]} cor="#33384a" contorno={0.02} />
    </group>
  );
};

/** Controle remoto de TV. */
const ControleTV3D: React.FC<{ pos?: V3; rot?: V3; esc?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <Caixa s={[0.3, 0.12, 0.9]} cor="#26262e" contorno={0.025} brilho="#ffd23f" forca={0.25} />
    <Caixa p={[0, 0.07, -0.32]} s={[0.12, 0.03, 0.12]} cor="#e0364f" contorno={0} sombra={false} />
    {[0, 1, 2].map((i) => <Caixa key={i} p={[0, 0.07, -0.05 + i * 0.17]} s={[0.18, 0.03, 0.08]} cor={["#5ad35a", "#3f8cff", "#ffd23f"][i]} contorno={0} sombra={false} />)}
  </group>
);

/** Porta do quarto (na parede do fundo), dobradiça à esquerda; `abre` 0..1; `gira` gira a maçaneta. */
const Porta3D: React.FC<{ abre: number; gira: number }> = ({ abre, gira }) => (
  <group position={[PORTA[0], 0, PORTA[2] + 0.02]}>
    <Caixa p={[0, 1.72, -0.02]} s={[1.75, 3.5, 0.1]} cor="#3a2a5a" contorno={0} sombra={false} />
    <Caixa p={[-0.85, 1.75, 0]} s={[0.12, 3.6, 0.16]} cor="#ffffff" contorno={0.03} />
    <Caixa p={[0.85, 1.75, 0]} s={[0.12, 3.6, 0.16]} cor="#ffffff" contorno={0.03} />
    <Caixa p={[0, 3.55, 0]} s={[1.82, 0.14, 0.16]} cor="#ffffff" contorno={0.03} />
    <group position={[-0.78, 0, 0.04]} rotation={[0, -abre * 1.75, 0]}>
      <Caixa p={[0.78, 1.72, 0]} s={[1.56, 3.42, 0.1]} cor="#c9894f" contorno={0.04} />
      <Caixa p={[0.78, 2.55, 0.06]} s={[1.1, 1.1, 0.03]} cor="#b5773f" contorno={0.015} sombra={false} />
      <Caixa p={[0.78, 0.95, 0.06]} s={[1.1, 1.1, 0.03]} cor="#b5773f" contorno={0.015} sombra={false} />
      <group position={[1.38, 1.6, 0.12]} rotation={[0, 0, -gira * 1.0]}>
        <Caixa s={[0.16, 0.16, 0.12]} cor="#ffd23f" contorno={0.02} brilho="#ffd23f" forca={0.3} />
        <Caixa p={[-0.15, 0, 0.05]} s={[0.32, 0.08, 0.08]} cor="#ffd23f" contorno={0.02} brilho="#ffd23f" forca={0.3} />
      </group>
    </group>
  </group>
);

/** Guarda-roupa de duas portas. `treme` sacode, `estufa` empurra as portas, `explode` 0..1 manda as portas voando. */
const Armario3D: React.FC<{ t: number; abre?: number; treme?: number; estufa?: number; explode?: number }> = ({ t, abre = 0, treme = 0, estufa = 0, explode = 0 }) => {
  const sx = Math.sin(t * 47) * 0.06 * treme, rz = Math.sin(t * 31) * 0.035 * treme;
  const pula = Math.abs(Math.sin(t * 23)) * 0.12 * treme;
  return (
    <group position={[ARM[0] + sx, pula, ARM[2]]} rotation={[0, 0, rz]}>
      <Caixa p={[0, 1.75, 0]} s={[2.3, 3.5, 1.0]} cor="#8d5ee8" contorno={0.05} />
      <Caixa p={[0, 3.6, 0]} s={[2.5, 0.2, 1.1]} cor="#6a3fc4" contorno={0.04} />
      <Caixa p={[0, 1.75, 0.45]} s={[2.1, 3.2, 0.1]} cor="#2a1a4a" contorno={0} sombra={false} />
      {[-1, 1].map((l) => {
        const voa = explode;
        const ang = l * (abre * 1.9 + estufa * 0.18 * (0.6 + 0.4 * Math.sin(t * 17 + l)));
        return (
          <group key={l} position={[l * 1.08 + l * voa * 4, voa * 2.5, 0.52 + voa * 5]} rotation={[voa * 3 * l, 0, voa * 2 * l]}>
            <group rotation={[0, ang, 0]}>
              <Caixa p={[-l * 0.53, 1.75, 0]} s={[1.04, 3.2, 0.1]} cor="#b48bff" contorno={0.035} />
              <Caixa p={[-l * 0.9, 1.75, 0.07]} s={[0.08, 0.5, 0.06]} cor="#ffd23f" contorno={0.015} />
            </group>
          </group>
        );
      })}
      {estufa > 0.3 && explode === 0 && [0, 1, 2, 3].map((i) => (
        <Meia key={i} pos={[-0.95 + i * 0.6, 0.6 + i * 0.75, 0.62]} rot={[0.3, 0, PI / 2 + Math.sin(t * 9 + i) * 0.3]} esc={0.7} cor={CORES[i]} />
      ))}
    </group>
  );
};

/** Bagunça do quarto: roupas e meias no chão, monte de roupa suja de 2019 (com moscas). */
const ROUPAS_CHAO: { p: V3; r: number; c: string }[] = Array.from({ length: 11 }, (_, i) => ({
  p: [-5 + rnd(i) * 10, 0.1, -2.6 + rnd(i + 30) * 4.8] as V3, r: rnd(i + 60) * PI, c: CORES[i % CORES.length] }));
const MEIAS_CHAO: { p: V3; r: number; c: string }[] = Array.from({ length: 14 }, (_, i) => ({
  p: [-5.2 + rnd(i + 90) * 10.4, 0.13, -2.4 + rnd(i + 120) * 4.6] as V3, r: rnd(i + 150) * PI * 2, c: CORES[(i + 3) % CORES.length] }));
const MonteRoupa: React.FC<{ t: number; pos: V3; esc?: number; queimada?: number }> = ({ t, pos, esc = 1, queimada = 0 }) => (
  <group position={pos} scale={esc}>
    {Array.from({ length: 12 }, (_, i) => {
      const nivel = Math.floor(i / 4), a = i * 1.9;
      return <Roupa key={i} pos={[Math.sin(a) * (0.7 - nivel * 0.25), 0.12 + nivel * 0.32, Math.cos(a) * (0.6 - nivel * 0.2)]} rot={[0.15 * Math.sin(i), a, 0.2 * Math.cos(i)]}
        cor={CORES[i % CORES.length]} esc={1.1} queimada={queimada} />;
    })}
    {queimada === 0 && [0, 1, 2].map((i) => (
      <Caixa key={i} p={[Math.sin(t * 5 + i * 2.1) * 0.9, 1.6 + Math.sin(t * 7 + i) * 0.3, Math.cos(t * 5 + i * 2.1) * 0.9]} s={[0.12, 0.12, 0.12]} cor="#1b1b22" contorno={0} sombra={false} />
    ))}
  </group>
);

/** Óculos escuros (no rosto: coordenadas do boneco). */
const OculosEscuros: React.FC<{ y?: number }> = ({ y = 2.55 }) => (
  <group position={[0, y, 0.56]}>
    {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.23, 0, 0]} s={[0.38, 0.24, 0.05]} cor="#14141a" contorno={0.02} brilho="#3f3f55" forca={0.2} />)}
    <Caixa p={[0, 0.06, 0]} s={[0.16, 0.05, 0.05]} cor="#14141a" contorno={0} />
  </group>
);
/** Meia caída na cabeça (coordenadas do boneco). */
const MeiaNaCabeca = <Meia pos={[0.1, 3.18, 0.05]} rot={[0, 0.4, PI / 2]} esc={0.9} cor="#5ad35a" />;

/** Monte de meias (avalanche) que cresce até `h`. */
const MonteMeias: React.FC<{ t: number; pos: V3; h: number }> = ({ t, pos, h }) => {
  if (h <= 0) return null;
  const n = Math.round(10 + h * 70);
  return (
    <group position={pos}>
      {Array.from({ length: n }, (_, i) => {
        const a = i * 2.399, f = i / n;
        const y = f * h * 3.2, r = (1 - f) * (1.2 + h * 2.4) * Math.sqrt(rnd(i + 7) * 0.6 + 0.4);
        return <Meia key={i} pos={[Math.sin(a) * r, y + 0.15, Math.cos(a) * r]} rot={[rnd(i) * 6, a, rnd(i + 3) * 6 + Math.sin(t * 3 + i) * 0.05]} esc={0.75} cor={CORES[i % CORES.length]} />;
      })}
    </group>
  );
};

// ── estado da cena ───────────────────────────────────────────────────────
const MAE_CLOSE = (t: number) => closeRosto(MAE_PORTA, { rotY: 0, dist: t < 0.7 ? 4.0 : 4.4, alto: -0.2 });
const aspiradorNaMao = (t: number, cheio: number, liga: boolean) => <Aspirador3D t={t} pos={[0.55, 0, 0.95]} rotY={0} cheio={cheio} liga={liga} />;

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.05);
  const k = cenaDe(t);
  const tudo = { meias: true, roupas: true, monte: true };

  if (k === 0) {
    // close da mãe na porta, cara nova a cada ~0,7 s; no "você" corta pra você em choque; no "quarto" abre e mostra a bagunça
    const e = exprSeq(t, [[0, "furiosa"], [0.7, "desconfiada"], [1.4, "furiosa"], [GRITOU0 - 0.05, "maniaca"]]);
    const mae = { tipo: "mae" as Tipo, a: DE_PE(MAE_PORTA, 0, { coroa: true, expr: e, bracoE: [-0.2, -0.3], bracoD: t >= GRITOU0 ? [-2.6, 0.2] : [-0.6, 0.3],
      boca: t >= GRITOU0 && t < VOCE0 ? 0.5 + 0.4 * Math.abs(Math.sin(t * 16)) : 0 }) };
    const filho = { tipo: "filho" as Tipo, a: DE_PE(FILHO, 0.15, { expr: t >= QUARTO0 ? "estrabica" : "choque", suor: t >= VOCE0 ? 0.8 : 0, bracoE: [-0.4, -0.5], bracoD: [-0.4, 0.5] }) };
    const cam: Plano = t < VOCE0 - 0.05 ? MAE_CLOSE(t)
      : t < QUARTO0 - 0.1 ? closeRosto(FILHO, { rotY: 0.15, dist: 3.6 })
      : { pos: lerp3([0.4, 5.2, 9.8], [0.3, 4.8, 9.0], prog(t, QUARTO0, S[1])), alvo: [-0.6, 1.4, -1.4] };
    return { cam, porta: 1, atores: [mae, filho], bagunca: tudo };
  }

  if (k === 1) {
    // "10 segundos?" você ri de nervoso; câmera vai pro monte de roupa suja de 2019 (com moscas)
    const cam: Plano = t < ROUPA1 - 0.1 ? closeRosto(FILHO, { rotY: -0.2, dist: lerp3([3.9, 0, 0], [3.5, 0, 0], prog(t, S[1], ROUPA1))[0] })
      : { pos: lerp3([-1.2, 2.8, 3.8], [-1.6, 2.4, 3.0], prog(t, ROUPA1, S[2])), alvo: [MONTE[0], 0.9, MONTE[2]] };
    return {
      cam, porta: 0, bagunca: tudo,
      atores: [{ tipo: "filho", a: DE_PE(FILHO, -0.2, { expr: exprSeq(t, [[S[1], "estrabica"], [S[1] + 0.8, "desconfiada"], [ANO2019 - 0.1, "choque"]]), suor: 0.6,
        bracoD: [-1.2, 0.5], cabeca: [0, Math.sin(t * 6) * 0.08] }) }],
      objs: t >= ANO2019 ? <Poof3D t={t} t0={ANO2019} pos={[MONTE[0], 1.2, MONTE[2]]} /> : null,
    };
  }

  if (k === 2) {
    // segundo 9: 200 meias voando pra debaixo da cama, você em turbo
    const p = prog(t, ENFIOU - 0.15, CAMA + 0.2);
    const turbo = Math.sin(t * 40) * 0.5;
    return {
      cam: { pos: lerp3([-2.0, 4.8, 8.0], [-2.4, 4.4, 7.2], prog(t, S[2], S[3])), alvo: [-4.6, 0.8, -1.4] },
      porta: 0, bagunca: { roupas: true, monte: true },
      atores: [{ tipo: "filho", a: DE_PE([-3.1, 0, 0.3], -0.9, { expr: t >= ENFIOU ? "maniaca" : "orgulhosa", suor: 0.5,
        bracoD: [-1.4 + turbo, 0.2], bracoE: [-1.4 - turbo, -0.2], pernaE: turbo * 0.4, pernaD: -turbo * 0.4 }) }],
      objs: (
        <>
          {MEIAS_CHAO.map((m, i) => {
            const ki = Math.min(1, Math.max(0, p * 1.6 - (i / MEIAS_CHAO.length) * 0.6));
            if (ki >= 1) return null;
            const alvo: V3 = [-6.2 + (rnd(i) - 0.5) * 2, 0.15, -1.6 + rnd(i + 2) * 1.2];
            const pos = lerp3(m.p, alvo, ki);
            pos[1] += Math.sin(ki * PI) * 1.6;
            return <Meia key={i} pos={pos} rot={[PI / 2, m.r + ki * 12, 0]} esc={0.8} cor={m.c} />;
          })}
          {t >= CAMA && Array.from({ length: 7 }, (_, i) => <Meia key={`b${i}`} pos={[-4.85, 0.12, -3.6 + i * 0.45]} rot={[PI / 2, 0, PI / 2 + rnd(i) * 0.6]} esc={0.6} cor={CORES[i]} />)}
        </>
      ),
    };
  }

  if (k === 3) {
    // segundo 8: dobra a roupa tão rápido que pega fogo
    const turbo = t >= DOBROU ? Math.sin(t * 45) * 0.55 : 0;
    const pega = t >= FOGO - 0.1;
    const nDobra = Math.round(rampa(t, DOBROU, FOGO, 1, 9));
    return {
      cam: pega ? { pos: [1.6, 2.6, 4.6], alvo: [DOBRA[0] - 0.3, 1.3, DOBRA[2]] } : { pos: lerp3([0.2, 3.2, 5.6], [0.6, 2.9, 5.0], prog(t, S[3], FOGO)), alvo: [1.0, 1.5, 0.4] },
      porta: 0, bagunca: { monte: true },
      atores: [{ tipo: "filho", a: DE_PE([0.6, 0, 0.6], 0.6, { expr: pega ? "choque" : t >= RAPIDO ? "maniaca" : "orgulhosa", suor: pega ? 1 : 0.3,
        bracoD: pega ? [-2.6, 0.5] : [-1.2 + turbo, 0.3], bracoE: pega ? [-2.6, -0.5] : [-1.2 - turbo, -0.3] }) }],
      objs: (
        <>
          {Array.from({ length: nDobra }, (_, i) => <Roupa key={i} pos={[DOBRA[0], 0.1 + i * 0.2, DOBRA[2]]} rot={[0, Math.sin(i * 3) * 0.15, 0]} cor={CORES[i % CORES.length]} queimada={pega ? 1 : 0} />)}
          {pega && <Fogo3D t={t} pos={[DOBRA[0], 0.1 + nDobra * 0.2, DOBRA[2]]} esc={1.3} />}
        </>
      ),
    };
  }

  if (k === 4) {
    // segundo 7: aspirador ligado… e o gato vai junto
    const suga = prog(t, ASPIROU - 0.1, GATO + 0.35);
    const gatoPos = lerp3([2.4, 0, 2.4], [0.6, 0.15, 1.35], suga);
    return {
      cam: t < ASPIROU - 0.15 ? { pos: [3.4, 3.6, 8.4], alvo: [0.8, 1.9, 0.8] } : { pos: lerp3([4.2, 3.2, 7.8], [3.8, 2.9, 7.0], suga), alvo: [1.1, 1.6, 1.2] },
      porta: 0, bagunca: { monte: true, restos: true },
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0.2, { expr: t >= GATO ? "choque" : "orgulhosa", suor: t >= GATO ? 0.9 : 0,
        bracoD: [-0.9, 0.1], bracoE: t >= GATO ? [-2.4, -0.4] : [0, -0.15] }) }],
      objs: (
        <>
          {aspiradorNaMao(t, rampa(t, GATO + 0.25, GATO + 0.6), t >= ASPIRADOR - 0.1)}
          {suga < 0.98 && <Gato3D t={t} pos={gatoPos} rotY={-PI * 0.75} esc={1 - suga * 0.75} estica={Math.sin(suga * PI) * 0.8} susto={t >= ASPIROU} />}
        </>
      ),
    };
  }

  if (k === 5) {
    // segundo 6: acha o controle que sumiu faz 3 anos — luz do céu, você chora de emoção
    const acha = t >= ACHOU - 0.05;
    return {
      cam: closeRosto(FILHO, { rotY: 0.1, dist: lerp3([5.8, 0, 0], [5.2, 0, 0], prog(t, S[5], S[6]))[0], alto: 0.5 }),
      porta: 0, bagunca: { monte: true, restos: true, aspirador: true },
      atores: [{ tipo: "filho", a: DE_PE(FILHO, 0.1, { expr: !acha ? "desconfiada" : t >= ANOS - 0.2 ? "chorando" : "apaixonada", lagrimas: rampa(t, ANOS - 0.2, ANOS + 0.4),
        bracoD: acha ? [-1.45, 0.25] : [-0.5, 0.2], }) }],
      objs: acha ? <><Holofote3D pos={[FILHO[0], 0, FILHO[2]]} altura={9} raio={1.5} op={0.3} /><ControleTV3D pos={[FILHO[0] + 0.75, 1.55, FILHO[2] + 1.3]} rot={[-0.5, 0.3, 0.4]} esc={1.1} /><Brilhos t={t} pos={[FILHO[0] + 0.35, 2.2, FILHO[2] + 0.9]} raio={1.1} n={8} /></> : null,
    };
  }

  if (k === 6) {
    // segundo 5: o quarto brilha tanto… que a vizinha bota óculos escuros
    if (t < VIZINHA - 0.15) {
      return {
        cam: { pos: lerp3([0.3, 4.4, 8.6], [0.3, 4.0, 7.6], prog(t, S[6], VIZINHA)), alvo: [-0.4, 1.5, -1.4] },
        porta: 0, brilho: rampa(t, BRILHOU - 0.2, BRILHOU + 0.4), bagunca: { restos: true, aspirador: true },
        atores: [{ tipo: "filho", a: DE_PE(FILHO, 0, { expr: "orgulhosa", bracoE: [-2.7, -0.4], bracoD: [-2.7, 0.4] }) }],
        objs: t >= BRILHOU - 0.2 ? <><Brilhos t={t} pos={[-2.5, 2.5, -2]} raio={2.5} n={14} /><Brilhos t={t + 0.3} pos={[2.5, 2.5, -1]} raio={2.5} n={14} /></> : null,
      };
    }
    const poe = t >= OCULOS - 0.15;
    return {
      fora: true, ceu: VIVO.ceu,
      cam: closeRosto([0, 0, 0], { rotY: 0, dist: lerp3([4.2, 0, 0], [3.7, 0, 0], prog(t, VIZINHA, S[7]))[0] }),
      atores: [{ tipo: "mae", a: DE_PE([0, 0, 0], 0, { expr: poe ? "orgulhosa" : "estrabica", camisaCor: "#00b3b3", calcaCor: "#1f6f6f",
        bracoE: [-0.3, -0.2], bracoD: poe ? [-2.9, 0.5] : [-2.2, 0.9], cabeca: [poe ? 0 : -0.15, poe ? 0 : 0.3], extra: poe ? <OculosEscuros /> : null }) }],
    };
  }

  if (k === 7) {
    // "Aí, a maçaneta girou." — close na maçaneta; "Quatro…" vermelho
    const gira = prog(t, GIROU - 0.1, GIROU + 0.4);
    const perto = t >= QUATRO - 0.05;
    return {
      cam: { pos: perto ? [1.95, 1.7, -2.4] : lerp3([1.4, 2.0, -0.4], [1.8, 1.8, -1.6], prog(t, S[7], QUATRO)), alvo: [PORTA[0] + 0.6, 1.6, PORTA[2]] },
      porta: 0, macaneta: gira * (1 + Math.sin(t * 30) * 0.15 * (perto ? 1 : 0)), bagunca: { restos: true, aspirador: true },
      atores: [],
    };
  }

  if (k === 8) {
    // "Três…" pânico; lâmpada da ideia; tudo voa pra dentro do armário
    const voa = prog(t, ENFIAR - 0.1, ARMARIO8 + 0.35);
    const ideia = t >= IDEIA - 0.1;
    const largo = t >= ENFIAR - 0.15;
    const alvoArm: V3 = [ARM[0], 1.8, ARM[2] + 0.3];
    return {
      cam: largo ? { pos: [1.2, 3.6, 6.6], alvo: [-1.0, 1.7, -2.2] } : closeRosto(FILHO, { rotY: 0, dist: 4.6, alto: -0.5 }),
      porta: 0, macaneta: 1, armario: { abre: largo ? 1 - prog(t, ARMARIO8 + 0.3, ARMARIO8 + 0.55) : 0 },
      atores: [{ tipo: "filho", a: DE_PE(largo ? lerp3(FILHO, [-0.6, 0, -1.6], voa) : FILHO, largo ? -0.5 : 0, {
        expr: largo ? "maniaca" : ideia ? "maniaca" : "choque", suor: 1, cabeca: [0, !ideia ? Math.sin(t * 14) * 0.25 : 0],
        bracoD: largo ? [-1.6 + Math.sin(t * 40) * 0.6, 0.3] : ideia ? [-2.8, 0.3] : [-0.4, 0.5], bracoE: largo ? [-1.6 - Math.sin(t * 40) * 0.6, -0.3] : [-0.4, -0.5] }) }],
      objs: (
        <>
          {ideia && !largo && <Lampada3D pos={[FILHO[0], 3.55, FILHO[2]]} esc={0.9} acesa />}
          {largo && voa < 1 && (
            <>
              <group position={lerp3(MONTE, alvoArm, voa)} scale={1 - voa * 0.6}><MonteRoupa t={t} pos={[0, 0, 0]} /></group>
              <group position={lerp3([2.65, 0, 0.45], soma(alvoArm, [-0.55, -0.9, -0.95]), voa)} scale={1 - voa * 0.5}>{aspiradorNaMao(t, 1, false)}</group>
              {Array.from({ length: 5 }, (_, i) => <Roupa key={i} pos={lerp3(soma(DOBRA, [0, 0.1 + i * 0.2, 0]), alvoArm, voa)} rot={[voa * 8, voa * 5, 0]} cor={CORES[i]} queimada={1} />)}
              {Array.from({ length: 10 }, (_, i) => <Meia key={`m${i}`} pos={lerp3([-5.4, 0.2, -2.6 + i * 0.4], alvoArm, Math.min(1, voa * 1.3))} rot={[voa * 9 + i, i, 0]} esc={0.8} cor={CORES[i % CORES.length]} />)}
            </>
          )}
        </>
      ),
    };
  }

  if (k === 9) {
    // "Dois…" — você segurando o armário que treme e estufa
    const treme = 0.4 + rampa(t, TREMER - 0.2, S[10], 0, 0.8);
    return {
      cam: { pos: lerp3([1.4, 3.0, 4.8], [1.0, 2.8, 4.0], prog(t, S[9], S[10])), alvo: [ARM[0] + 0.3, 1.9, ARM[2]] },
      porta: 0, macaneta: 1, armario: { treme, estufa: rampa(t, S[9], S[10]) },
      atores: [{ tipo: "filho", a: DE_PE([ARM[0] + Math.sin(t * 47) * 0.05 * treme, 0, ARM[2] + 0.95], 0, { expr: "estrabica", suor: 1,
        bracoE: [-1.6, -1.1], bracoD: [-1.6, 1.1], cabeca: [0, Math.sin(t * 30) * 0.1] }) }],
    };
  }

  if (k === 10) {
    // "Um…" — a porta abre (mãe + visita); "E o armário explodiu"
    const abre = prog(t, ABRIU - 0.15, ABRIU + 0.35);
    const boom = t >= EXPLODIU - 0.05;
    const voo = prog(t, EXPLODIU - 0.05, EXPLODIU + 0.6);
    const filhoPos: V3 = boom ? lerp3([ARM[0], 0, ARM[2] + 0.95], [0.4, 1.2, 1.6], voo) : [ARM[0], 0, ARM[2] + 0.95];
    filhoPos[1] = boom ? Math.sin(voo * PI) * 2.2 : 0;
    return {
      cam: { pos: boom ? [0.6, 3.6, 7.4] : lerp3([0.8, 3.0, 5.4], [0.6, 3.1, 6.0], prog(t, S[10], EXPLODIU)), alvo: [-0.2, 1.7, -2.6] },
      porta: abre, macaneta: 1, armario: boom ? { explode: voo } : { treme: 1.2, estufa: 1 },
      atores: [
        { tipo: "filho", a: DE_PE(filhoPos, 0, { expr: boom ? "tonta" : "estrabica", suor: 1, rot: boom ? [-voo * 1.2, 0, voo * 0.6] : undefined,
          bracoE: boom ? [-2.8, -0.6] : [-1.6, -1.1], bracoD: boom ? [-2.8, 0.6] : [-1.6, 1.1] }) },
        ...(abre > 0.2 ? [
          { tipo: "mae" as Tipo, a: DE_PE(MAE_PORTA, -0.15, { coroa: true, expr: boom ? "choque" : "desconfiada", bracoE: [-0.3, -0.3], bracoD: [-0.3, 0.3] }) },
          { tipo: "pai" as Tipo, a: DE_PE(VISITA, -0.35, { expr: boom ? "choque" : "feliz", social: true, camisaCor: "#ffd23f", calcaCor: "#33384a",
            bracoD: boom ? [-2.6, 0.4] : [-1.4, 0.4] }) },
        ] : []),
      ],
      objs: (
        <>
          <Explosao3D t={t} t0={EXPLODIU} pos={[ARM[0], 1.8, ARM[2] + 0.6]} esc={1.8} />
          {boom && <ChuvaObjetos3D t={t} t0={EXPLODIU} n={22} area={[8, 5]} centro={[-0.5, 0, -1.5]} item={(i) => <Meia esc={0.8} cor={CORES[i % CORES.length]} />} />}
        </>
      ),
    };
  }

  if (k === 11) {
    // avalanche de meias: o monte cresce e engole a visita (só a mão pra fora); o gato em cima
    const h = rampa(t, S[11], SUMIU + 0.2, 0.35, 1);
    const afunda = prog(t, SUMIU - 0.2, EMBAIXO);
    return {
      cam: { pos: lerp3([1.4, 4.0, 6.8], [1.6, 4.6, 7.6], prog(t, S[11], S[12])), alvo: [0.8, 1.8, -2.2] },
      porta: 1, macaneta: 1, armario: { explode: 1 },
      atores: [
        { tipo: "mae", a: DE_PE([MAE_PORTA[0] - 0.4, 0, MAE_PORTA[2] + 0.3], 0.2, { coroa: true, expr: "choque", extra: MeiaNaCabeca, bracoE: [-0.4, -0.4], bracoD: [-0.4, 0.4] }) },
        { tipo: "pai", a: DE_PE([VISITA[0] - 0.1, -afunda * 1.9, VISITA[2] + 0.4], -0.3, { expr: "choque", social: true, camisaCor: "#ffd23f", calcaCor: "#33384a",
          bracoD: [-3.0, 0.2 + Math.sin(t * 12) * 0.2], bracoE: [-2.6, -0.4] }) },
      ],
      objs: (
        <>
          <MonteMeias t={t} pos={[0.4, 0, -1.6]} h={h} />
          <ChuvaObjetos3D t={t} t0={S[11] - 0.5} n={18} area={[9, 5]} centro={[0.4, 0, -1.6]} item={(i) => <Meia esc={0.8} cor={CORES[(i + 2) % CORES.length]} />} />
          <Gato3D t={t} pos={[0.4, 0.1 + h * 3.2, -1.6]} rotY={0.4} esc={0.9} susto />
        </>
      ),
    };
  }

  // 12: "E a sua mãe gritou: mais 10 segundos!" — close da mãe, meia na cabeça, olho vermelho
  const grita = t >= GRITOU12;
  return {
    cam: closeRosto(MAE_PORTA, { rotY: 0, dist: t >= DEZ12 ? 4.0 : 4.5, alto: -0.2 }),
    porta: 1, macaneta: 1, armario: { explode: 1 },
    atores: [{ tipo: "mae", a: DE_PE(MAE_PORTA, 0, { coroa: true, expr: grita ? "maniaca" : "furiosa", olhos: t >= DEZ12 ? 0.8 : 0, extra: MeiaNaCabeca,
      boca: grita ? 0.55 + 0.45 * Math.abs(Math.sin(t * 16)) : 0, bracoE: [-0.2, -0.3], bracoD: t >= DEZ12 ? [-2.8, 0.2] : [-0.6, 0.3] }) }],
  };
};

const Personagem: React.FC<{ a: Ator; tipo: Tipo }> = ({ a, tipo }) => (
  <group position={a.pos} rotation={a.rot ?? [0, 0, 0]} scale={a.esc ?? 1}>
    <Boneco3D tipo={tipo} rotY={a.rotY} expr={a.expr} bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD}
      cabeca={a.cabeca} olhosBrilho={a.olhos ?? 0} segura={a.segura} seguraE={a.seguraE} boca={a.boca} coroa={a.coroa} social={a.social}
      suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} camisaCor={a.camisaCor} calcaCor={a.calcaCor} boneCor={a.boneCor} />
    {a.extra && <group rotation={[0, a.rotY ?? 0, 0]}>{a.extra}</group>}
  </group>
);

const TREMORES: [number, number, number][] = [[0.05, 0.35, 0.1], [GRITOU0, 0.3, 0.08], [ANO2019, 0.3, 0.08], [FOGO, 0.35, 0.1], [GATO, 0.3, 0.08],
  [QUATRO, 0.45, 0.12], [TRES, 0.25, 0.06], [DOIS, 0.3, 0.08], [TREMER, 0.9, 0.06], [UM, 0.3, 0.08], [EXPLODIU, 0.6, 0.25], [AVALANCHE, 0.8, 0.08], [DEZ12, 0.4, 0.12]];

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const k = t >= LOOP0 ? 0 : cenaDe(t);
  const tr = soma([0, 0, 0], ...TREMORES.map(([a, d, amp]) => tremor(t, a, d, amp)));
  const b = e.bagunca ?? {};
  const rastro = (x: number) => { const a = estado(x).atores[0]; return a ? <Personagem a={a.a} tipo={a.tipo} /> : null; };
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} roll={e.cam.roll ?? 0} />
      <LuzVivo forca={1 + (e.brilho ?? 0) * 0.6} />
      {e.fora ? <Mundo3D t={t} /> : (
        <>
          <QuartoVivo3D t={t} />
          <Porta3D abre={e.porta ?? 0} gira={e.macaneta ?? 0} />
          <Armario3D t={t} {...(e.armario ?? {})} />
          {b.roupas && ROUPAS_CHAO.map((r, i) => <Roupa key={i} pos={r.p} rot={[0, r.r, 0]} cor={r.c} />)}
          {b.meias && MEIAS_CHAO.map((m, i) => <Meia key={`m${i}`} pos={m.p} rot={[PI / 2, 0, m.r]} esc={0.8} cor={m.c} />)}
          {b.monte && <MonteRoupa t={t} pos={MONTE} />}
          {b.restos && Array.from({ length: 5 }, (_, i) => <Roupa key={`r${i}`} pos={[DOBRA[0], 0.1 + i * 0.2, DOBRA[2]]} cor="#000" queimada={1} />)}
          {b.aspirador && <Aspirador3D t={t} pos={[3.2, 0, 1.4]} rotY={-0.5} cheio={1} />}
          {(e.brilho ?? 0) > 0 && <Caixa p={[0, 0.02, 0]} s={[19, 0.02, 15]} cor="#ffffff" contorno={0} brilho="#fff6c2" forca={e.brilho! * 0.9} opacidade={0.35 * e.brilho!} sombra={false} />}
        </>
      )}
      {e.atores.map((x, i) => <Personagem key={i} a={x.a} tipo={x.tipo} />)}
      {e.objs}
      {k === 2 && t >= ENFIOU - 0.1 && <Rastro3D t={t} quadro={rastro} n={3} passo={0.06} />}
      {k === 8 && t >= ENFIAR - 0.1 && t < ARMARIO8 + 0.4 && <Rastro3D t={t} quadro={rastro} n={3} passo={0.06} />}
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
  const k = cenaDe(t);
  if (k === 12) return t >= DEZ12 - 0.05 ? 10 : 0;
  if (k === 10 && t >= EXPLODIU - 0.05) return 0;
  if (k === 7 && t >= QUATRO - 0.05) return 4;
  return [10, 10, 9, 8, 7, 6, 5, 5, 3, 2, 1, 0][k];
};

/** Contador no alto da tela, o vídeo todo. Vermelho e tremendo a partir do 4; pop gigante quando volta pro 10. */
const Contador: React.FC = () => {
  const { t, fps } = useT();
  const s = segundos(t);
  const perigo = s <= 4;
  const troca = [S[2], S[3], S[4], S[5], S[6], QUATRO, S[8], S[9], S[10], EXPLODIU, DEZ12].filter((x) => x <= t).pop() ?? 0;
  const reset = t >= DEZ12 - 0.05 && t < LOOP0;
  const pop = 1 + (reset ? 0.6 : 0.25) * (1 - Math.min(1, mola(t, troca, fps, 9, 300)));
  const treme = perigo ? Math.sin(t * 50) * 4 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `translateX(${treme}px) scale(${pop})` }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 34px", fontSize: 92, background: perigo ? "#ff4d5e" : "#ffffff",
        color: perigo ? "#ffffff" : COR.linha, ...(perigo ? contorno(10) : {}) }}>⏱ 0:{String(s).padStart(2, "0")}</span>
    </div>
  );
};

/** Cartão grande "SEGUNDO N" a cada troca. */
const MARCOS: [number, number][] = [[S[2], 9], [S[3], 8], [S[4], 7], [S[5], 6], [S[6], 5]];
const CartaoSegundo: React.FC = () => {
  const { t, fps } = useT();
  const m = MARCOS.filter(([t0]) => t >= t0 && t < t0 + 1.0).pop();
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

/** Contadorzinho de meias (segundo 9). */
const ContaMeias: React.FC = () => {
  const { t } = useT();
  if (t < ENFIOU || t >= S[3]) return null;
  const n = Math.round(rampa(t, ENFIOU, CAMA + 0.3, 0, 200));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
      <span style={{ ...cartao, display: "inline-block", padding: "6px 30px", fontSize: 80 }}>🧦 × {n}</span>
    </div>
  );
};

/** Brilho que cega (segundo 5) + vinheta vermelha da contagem final. */
const Extras: React.FC = () => {
  const { t } = useT();
  const k = cenaDe(t);
  const brilho = k === 6 ? Math.min(rampa(t, BRILHOU - 0.2, BRILHOU + 0.3), 1 - rampa(t, OCULOS - 0.1, OCULOS + 0.2)) : 0;
  const vermelho = t >= QUATRO && t < EXPLODIU ? 0.55 : 0;
  return (
    <>
      {brilho > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at ${t < VIZINHA - 0.15 ? 50 : 15}% 40%, rgba(255,255,240,${0.95 * brilho}) 0%, rgba(255,250,200,${0.55 * brilho}) 35%, rgba(255,255,255,0) 75%)` }} />}
      {vermelho > 0 && t < LOOP0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(255,0,40,0) 45%, rgba(220,0,40,${vermelho}) 100%)` }} />}
    </>
  );
};

type Est = { t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; tam?: number };
const EST: Est[] = [
  { t0: ANO2019, t1: S[2] - 0.05, txt: "2019", sub: "roupa suja", cor: "#8a6a3a", tam: 230 },
  { t0: FOGO, t1: S[4] - 0.05, txt: "🔥 FOGO!", cor: "#ff8a3d", tam: 170 },
  { t0: GATO, t1: S[5] - 0.05, txt: "MIAU?!", cor: "#ff9a3d", corTxt: "#ffffff", tam: 190 },
  { t0: ANOS, t1: S[6] - 0.05, txt: "3 ANOS", sub: "desaparecido", cor: "#3f8cff", tam: 200 },
  { t0: QUATRO - 0.05, t1: QUATRO + 0.75, txt: "4", tam: 300, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: TRES - 0.05, t1: TRES + 0.7, txt: "3", tam: 300, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: DOIS - 0.05, t1: DOIS + 0.7, txt: "2", tam: 300, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: UM - 0.05, t1: UM + 0.7, txt: "1", tam: 300, cor: COR.vermelho, corTxt: "#ffffff" },
  { t0: EXPLODIU, t1: S[11] - 0.05, txt: "BUUUM!", cor: "#ff8a3d", tam: 200 },
];
const BANNERS: Banner[] = [
  { t0: AVALANCHE, t1: S[12], txt: "🧦 AVALANCHE!", y: 470, tam: 100, cor: "#7fd3ff" },
];
const emEst = (x: number) => EST.some((b) => x >= b.t0 - 0.2 && x < b.t1);
const CHAVES = chavesAuto(F).filter((c) => c.txt.length > 1 && !emEst(c.t)).map((c) => ({ ...c, dur: 1.3 }));

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "whoosh", v: 0.45 }, { t: 0.05, s: "impacto", v: 0.35 }, { t: GRITOU0, s: "grave", v: 0.4 }, { t: VOCE0, s: "risco", v: 0.35 }, { t: QUARTO0, s: "erro", v: 0.35 },
  { t: ROUPA1, s: "whoosh", v: 0.35 }, { t: ANO2019, s: "pop", v: 0.45 }, { t: ANO2019 + 0.2, s: "grilo", v: 0.3 },
  { t: S[2], s: "contagem", v: 0.3 }, ...Array.from({ length: 10 }).map((_, i) => ({ t: ENFIOU + i * 0.16, s: "whoosh", v: 0.18 })), { t: CAMA, s: "pop", v: 0.45 },
  { t: S[3], s: "contagem", v: 0.3 }, ...Array.from({ length: 8 }).map((_, i) => ({ t: DOBROU + i * 0.17, s: "tecla", v: 0.3 })), { t: FOGO - 0.1, s: "fogo", v: 0.6 },
  { t: S[4], s: "contagem", v: 0.3 }, { t: ASPIRADOR - 0.1, s: "aura", v: 0.4 }, { t: ASPIROU, s: "whoosh", v: 0.55 }, { t: GATO, s: "piu", v: 0.5 },
  { t: S[5], s: "contagem", v: 0.3 }, { t: ACHOU, s: "plim", v: 0.55 }, { t: ANOS, s: "aura", v: 0.35 },
  { t: S[6], s: "contagem", v: 0.3 }, { t: BRILHOU, s: "plim", v: 0.5 }, { t: OCULOS, s: "pop", v: 0.45 },
  { t: S[7], s: "grave", v: 0.45 }, { t: MACANETA, s: "risco", v: 0.4 }, { t: GIROU, s: "martelo", v: 0.35 }, { t: QUATRO, s: "alarme", v: 0.35 }, { t: QUATRO, s: "contagem", v: 0.45 },
  { t: TRES, s: "contagem", v: 0.45 }, { t: IDEIA, s: "plim", v: 0.45 }, { t: ENFIAR, s: "whoosh", v: 0.5 }, { t: ARMARIO8 + 0.35, s: "impacto", v: 0.4 },
  { t: DOIS, s: "contagem", v: 0.45 }, { t: TREMER - 0.2, s: "martelo", v: 0.35 }, { t: TREMER + 0.2, s: "martelo", v: 0.35 },
  { t: UM, s: "contagem", v: 0.5 }, { t: ABRIU, s: "risco", v: 0.4 }, { t: EXPLODIU, s: "impacto", v: 0.7 }, { t: EXPLODIU + 0.05, s: "whoosh", v: 0.5 },
  { t: AVALANCHE, s: "whoosh", v: 0.45 }, { t: SUMIU, s: "pop", v: 0.4 }, { t: EMBAIXO, s: "erro", v: 0.35 },
  { t: GRITOU12, s: "grave", v: 0.45 }, { t: DEZ12, s: "alarme", v: 0.4 }, { t: DEZ12, s: "impacto", v: 0.4 }, { t: LOOP0, s: "whoosh", v: 0.45 },
];

const CAPA_T1 = 2.6;
export const ImaginaSoQuartoDez3D: React.FC = () => {
  const { t } = useT();
  const loop = t >= LOOP0;
  const e = estado(t);
  const capa = t < CAPA_T1 || loop;
  return (
    <AbsoluteFill style={{ background: e.ceu ?? "linear-gradient(180deg, #7b4bd6 0%, #c3a6ff 75%)" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Extras />
      {!loop && <>
        <Velocidade2D t0={ENFIOU - 0.1} t1={S[3] - 0.1} cx={30} cy={45} />
        <Velocidade2D t0={DOBROU} t1={FOGO - 0.1} cx={60} cy={45} />
        <Velocidade2D t0={ENFIAR - 0.1} t1={ARMARIO8 + 0.4} cx={35} cy={40} />
      </>}
      <Marca3D />
      <Contador />
      {!capa && <CartaoSegundo />}
      <ContaMeias />
      {capa && <CapaTitulo t1={CAPA_T1} loop0={LOOP0} top={300} linhas={[{ txt: "10 SEGUNDOS", tam: 130, cor: COR.amarelo }, { txt: "PRA ARRUMAR", tam: 96 }, { txt: "O QUARTO! ⏰", tam: 118, cor: COR.amarelo }]} />}
      {!loop && EST.map((b, i) => <Estouro2D key={i} t0={b.t0} t1={b.t1} txt={b.txt} sub={b.sub} cor={b.cor} corTxt={b.corTxt} tam={b.tam} y={330} />)}
      {!loop && BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      {!loop && <Chave3D chaves={CHAVES} y={1180} tam={150} />}
      {!loop && <Legenda3D fala={F} fim={LOOP0} top={1480} escala={0.72} />}
      <Flash picos={[ANO2019, FOGO, BRILHOU, EXPLODIU, DEZ12]} />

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
