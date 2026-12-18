// Quatro cortes curtos de Ilhéria (9:16, 9,6 s). Entrada própria: não passa pelo Root.tsx.
// Todas as imagens são gravações do jogo no celular; aqui só há corte, tremor e texto.
import React from "react";
import { AbsoluteFill, Audio, Composition, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Jersey10";

const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const FPS = 60, BATIDA = 24, FIM = 8;
const CREME = "#ffebbf", OURO = "#ffc94d", MARROM = "#4a2a18";
const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Cena = { arq: string; tomada: string; b: number; titulo: string; sub: string };
type Props = { nome: string; cenas: Cena[] };

const contorno = (n: number) => [...Array.from({ length: 20 }, (_, i) => `${(Math.cos((i / 10) * Math.PI) * n).toFixed(1)}px ${(Math.sin((i / 10) * Math.PI) * n).toFixed(1)}px 0 ${MARROM}`),
  `0 ${n * 1.9}px 0 ${MARROM}`, `0 ${n * 2.5}px ${n * 2.5}px rgba(0,0,0,.45)`].join(",");
const Texto: React.FC<{ topo: number; tam: number; cor?: string; atraso?: number; giro?: number; children: React.ReactNode }> = ({ topo, tam, cor = "#fff", atraso = 0, giro = 0, children }) => {
  const f = useCurrentFrame() - atraso;
  const p = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 320, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", top: topo, width: 1080, fontFamily, fontSize: tam, lineHeight: 0.88, color: cor, textAlign: "center", textShadow: contorno(Math.max(5, tam / 14)), transform: `scale(${1.5 - 0.5 * p}) rotate(${giro * (1 - p) - giro * 0.25}deg)`, opacity: f < 0 ? 0 : Math.min(1, (f + 1) / 3) }}>{children}</div>
  );
};

const Plano: React.FC<{ c: Cena; i: number }> = ({ c, i }) => {
  const f = useCurrentFrame(), dur = c.b * BATIDA;
  const luta = c.tomada.startsWith("l-"), numero = /^\d+$/.test(c.titulo);
  const forca = Math.exp(-(f % BATIDA) / 5) * (luta ? 1 : f < BATIDA ? 0.45 : 0.2);
  const linhas = c.titulo.split("|"), maior = Math.max(...linhas.map((l) => l.length));
  const tam = numero ? 300 : maior > 10 ? 185 : 215;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transformOrigin: "50% 52%", transform: `translate(${Math.sin(f * 2.3 + i) * 13 * forca}px, ${Math.cos(f * 2.9 + i) * 11 * forca}px) scale(${interpolate(f, [0, dur], [1.02, 1.09], preso) + 0.06 * forca})` }}>
        <OffthreadVideo muted src={staticFile(c.arq)} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <Texto topo={240} tam={tam} cor={numero ? OURO : "#fff"} atraso={i ? 0 : -30} giro={i % 2 ? 5 : -5}>{linhas.map((l, k) => <div key={k}>{l}</div>)}</Texto>
      {c.sub ? <Texto topo={numero ? 1400 : 250 + linhas.length * tam * 0.9} tam={numero ? (c.sub.length > 14 ? 125 : 150) : 125} cor={numero ? CREME : OURO} atraso={numero ? 0 : i ? 12 : BATIDA}>{c.sub}</Texto> : null}
    </AbsoluteFill>
  );
};

const Convite: React.FC = () => {
  const f = useCurrentFrame(), pulso = 1 + 0.04 * Math.exp(-(f % BATIDA) / 6);
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile("fim.mp4")} style={{ width: 1080, height: 1920, transform: `translateY(190px) scale(${interpolate(f, [0, FIM * BATIDA], [1.34, 1.26], preso)})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(6,18,26,.5), rgba(6,18,26,.3) 55%, rgba(6,18,26,.55))" }} />
      <AbsoluteFill style={{ transform: `scale(${pulso})` }}><Texto topo={250} tam={330} cor={CREME}>ILHÉRIA</Texto></AbsoluteFill>
      <Texto topo={610} tam={120} atraso={14}>Procuro</Texto>
      <Texto topo={705} tam={205} cor={OURO} atraso={20} giro={-6}>TESTADORES</Texto>
      <Texto topo={1180} tam={92} atraso={BATIDA * 1.5}>Tem Android?</Texto>
      <Texto topo={1280} tam={150} atraso={BATIDA * 2}>Comente<br /><span style={{ color: OURO }}>EU TESTO</span></Texto>
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(f, [0, 12], [0.8, 0], preso) }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [FIM * BATIDA - 14, FIM * BATIDA - 1], [0, 1], preso) }} />
    </AbsoluteFill>
  );
};

const Corte: React.FC<Props> = ({ nome, cenas }) => {
  let de = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {cenas.map((c, i) => { const ini = de; de += c.b * BATIDA; return <Sequence key={c.arq} from={ini} durationInFrames={c.b * BATIDA}><Plano c={c} i={i} /></Sequence>; })}
      <Sequence from={16 * BATIDA} durationInFrames={FIM * BATIDA}><Convite /></Sequence>
      {nome ? <Audio src={staticFile(`${nome}.wav`)} /> : null}
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="ilheria-corte" component={Corte} width={1080} height={1920} fps={FPS} durationInFrames={(16 + FIM) * BATIDA} defaultProps={{ nome: "", cenas: [] as Cena[] }} />);
