// Short de divulgação de Ilhéria (9:16). Entrada própria: não passa pelo Root.tsx.
// Todas as imagens são gravações do jogo no celular; aqui só há enquadramento, transição e texto.
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Jersey10";

const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });
const FPS = 60, BATIDA = 36, TOTAL = 39.6 * FPS, TR = 14;
const LARG = 1920 * 16 / 9;
const CREME = "#ffebbf", MARROM = "#4a2a18";
const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const curva = Easing.bezier(0.65, 0, 0.35, 1);

type Transicao = "corte" | "chicote" | "chicoteV" | "zoom" | "iris" | "clarao";
type Cena = { id: string; b: number; tr: Transicao; pan: [number, number][]; zoom?: [number, number]; y?: number; golpes?: number[] };
// pan: [segundos, centro horizontal do quadro na gravação 16:9 (0 a 1)], seguindo a ação
const CENAS: Cena[] = [
  { id: "gancho-chefe", b: 2, tr: "corte", pan: [[0, 0.5], [1.4, 0.49]], zoom: [1.12, 1.22], y: 0.62, golpes: [0.05] },
  { id: "gancho-luta", b: 2, tr: "corte", pan: [[0, 0.56], [1.4, 0.53]], zoom: [1.3, 1.4], y: 0.5, golpes: [0.08, 0.66] },
  { id: "ilha", b: 4, tr: "clarao", pan: [[0, 0.3], [2.6, 0.58]], zoom: [1.12, 1.0] },
  { id: "exploracao", b: 4, tr: "chicote", pan: [[0, 0.5], [2.6, 0.48]], zoom: [1.05, 1.12] },
  { id: "abrigo", b: 3, tr: "zoom", pan: [[0, 0.56], [2, 0.535]], zoom: [1.0, 1.1] },
  { id: "casa", b: 5, tr: "chicote", pan: [[0, 0.33], [0.5, 0.33], [2.5, 0.75], [3.2, 0.76]] },
  { id: "plantio", b: 4, tr: "chicoteV", pan: [[0, 0.48], [1.2, 0.54], [2.6, 0.61]], zoom: [1.08, 1.16] },
  { id: "pesca", b: 4, tr: "iris", pan: [[0, 0.56], [2.6, 0.49]], zoom: [1.0, 1.1] },
  { id: "barco", b: 4, tr: "chicote", pan: [[0, 0.36], [1.2, 0.45], [2.6, 0.565]], zoom: [1.02, 1.1] },
  { id: "ilherios", b: 4, tr: "chicote", pan: [[0, 0.44], [2.6, 0.5]], zoom: [1.06, 1.12] },
  { id: "cavernas", b: 4, tr: "iris", pan: [[0, 0.5], [2.6, 0.6]], zoom: [1.1, 1.18] },
  { id: "masmorra", b: 4, tr: "zoom", pan: [[0, 0.52], [2.6, 0.48]], zoom: [1.3, 1.4], y: 0.5, golpes: [0.06, 0.65, 1.24] },
  { id: "chefe", b: 8, tr: "clarao", pan: [[0, 0.54], [4.9, 0.485]], zoom: [1.0, 1.06], golpes: [0.7, 1.5, 2.4] },
];
const INICIOS = CENAS.map((_, i) => CENAS.slice(0, i).reduce((s, c) => s + c.b, 0) * BATIDA);
const FIM = CENAS.reduce((s, c) => s + c.b, 0) * BATIDA;

const Filmagem: React.FC<{ id: string; pan: [number, number][]; zoom?: [number, number]; y?: number; dur: number; golpes?: number[]; ritmo?: number }> = ({ id, pan, zoom = [1, 1], y = 0.5, dur, golpes = [], ritmo = 1 }) => {
  const f = useCurrentFrame(), t = f / FPS;
  const c = interpolate(t, pan.map((p) => p[0]), pan.map((p) => p[1]), preso);
  const z = interpolate(f, [0, dur], zoom, preso);
  const forca = golpes.reduce((s, g) => (t >= g ? s + Math.exp(-(t - g) * 11) : s), 0);
  const x = Math.min(0, Math.max(1080 - LARG, 540 - c * LARG));
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 2.1) * 13 * forca}px, ${Math.cos(f * 2.7) * 11 * forca}px) scale(${z + 0.05 * forca})`, transformOrigin: `50% ${y * 100}%` }}>
        <OffthreadVideo muted playbackRate={ritmo} src={staticFile(`${id}.mp4`)} style={{ position: "absolute", left: x, top: 0, width: LARG, height: 1920, maxWidth: "none" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// A transição fica centrada na batida: as duas cenas se sobrepõem por TR quadros.
const Passagem: React.FC<{ entra: Transicao; sai: Transicao; dur: number; children: React.ReactNode }> = ({ entra, sai, dur, children }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, TR], [0, 1], { ...preso, easing: curva });
  const s = interpolate(f, [dur - TR, dur], [0, 1], { ...preso, easing: curva });
  const e: React.CSSProperties = {}; const tf: string[] = []; let borrao = 0;
  const pico = (v: number) => Math.sin(Math.PI * v);
  if (entra === "chicote") { tf.push(`translateX(${(1 - a) * 1080}px)`); borrao = pico(a) * 16; }
  if (entra === "chicoteV") { tf.push(`translateY(${(1 - a) * 1920}px)`); borrao = pico(a) * 16; }
  if (entra === "zoom") { tf.push(`scale(${0.75 + 0.25 * a})`); e.opacity = a; }
  if (entra === "iris") e.clipPath = `circle(${a * 1120}px at 50% 50%)`;
  if (sai === "chicote" && s > 0) { tf.push(`translateX(${-s * 1080}px)`); borrao = pico(s) * 16; }
  if (sai === "chicoteV" && s > 0) { tf.push(`translateY(${-s * 1920}px)`); borrao = pico(s) * 16; }
  if (sai === "zoom" && s > 0) tf.push(`scale(${1 + 0.9 * s})`);
  if (tf.length) e.transform = tf.join(" ");
  if (borrao > 0.3) e.filter = `blur(${borrao}px)`;
  return <AbsoluteFill style={e}>{children}</AbsoluteFill>;
};

const contorno = (n: number) => {
  const s: string[] = [];
  for (let i = 0; i < 20; i++) s.push(`${(Math.cos((i / 10) * Math.PI) * n).toFixed(1)}px ${(Math.sin((i / 10) * Math.PI) * n).toFixed(1)}px 0 ${MARROM}`);
  return [...s, `0 ${n * 1.9}px 0 ${MARROM}`, `0 ${n * 2.5}px ${n * 2.5}px rgba(0,0,0,.45)`].join(",");
};
const Texto: React.FC<{ tam: number; cor?: string; atraso?: number; children: React.ReactNode }> = ({ tam, cor = "#fff", atraso = 0, children }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f - atraso, fps: FPS, config: { damping: 13, stiffness: 190, mass: 0.6 } });
  return <div style={{ fontFamily, fontWeight: 400, fontSize: tam, lineHeight: 0.9, color: cor, textAlign: "center", textShadow: contorno(Math.max(5, tam / 14)), transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, Math.max(0, (f - atraso) / 5)) }}>{children}</div>;
};

const FALAS: { de: number; ate: number; y: number; tam: number; txt: React.ReactNode }[] = [
  { de: 0, ate: 4, y: 1230, tam: 148, txt: <>Esta ilha guarda<br />um <span style={{ color: "#ffb347" }}>segredo</span></> },
  { de: 4, ate: 8, y: 250, tam: 170, txt: "Comece do zero" },
  { de: 8, ate: 12, y: 250, tam: 187, txt: "Explore" },
  { de: 12, ate: 20, y: 250, tam: 170, txt: "Construa seu lar" },
  { de: 20, ate: 24, y: 250, tam: 187, txt: "Plante" },
  { de: 24, ate: 28, y: 1250, tam: 187, txt: "Pesque" },
  { de: 28, ate: 32, y: 250, tam: 187, txt: "Navegue" },
  { de: 32, ate: 36, y: 250, tam: 148, txt: <>Conheça<br />os ilhérios</> },
  { de: 36, ate: 40, y: 250, tam: 159, txt: <>Desça<br />às cavernas</> },
  { de: 40, ate: 44, y: 250, tam: 187, txt: "Lute" },
  { de: 44, ate: 52, y: 1130, tam: 156, txt: <>Encare o Dragão<br />do Núcleo</> },
];

const Convite: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 1 + 0.035 * Math.max(0, Math.sin((f / BATIDA) * Math.PI)) ;
  return (
    <AbsoluteFill>
      <Filmagem id="fim" pan={[[0, 0.62], [8.4, 0.46]]} zoom={[1.15, 1.02]} dur={TOTAL - FIM} ritmo={0.6} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(6,18,26,.55), rgba(6,18,26,.42) 60%, rgba(6,18,26,.6))" }} />
      <div style={{ position: "absolute", top: 270, width: 1080 }}><Texto tam={310} cor={CREME}>ILHÉRIA</Texto></div>
      <div style={{ position: "absolute", top: 650, width: 1080 }}><Texto tam={119} atraso={BATIDA}>Procuro</Texto></div>
      <div style={{ position: "absolute", top: 745, width: 1080 }}><Texto tam={196} cor="#ffc94d" atraso={BATIDA * 1.25}>TESTADORES</Texto></div>
      <div style={{ position: "absolute", top: 930, width: 1080 }}><Texto tam={88} atraso={BATIDA * 2}>Teste fechado no Android</Texto></div>
      <div style={{ position: "absolute", top: 1240, width: 1080, transform: `scale(${pulso})` }}>
        <Texto tam={105} atraso={BATIDA * 4}>Quer jogar antes?<br />Comente <span style={{ color: "#ffc94d" }}>EU TESTO</span></Texto>
      </div>
    </AbsoluteFill>
  );
};

const Short: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const claroes = [INICIOS[2], INICIOS[12], FIM];
  const claro = Math.max(0, ...claroes.map((q) => interpolate(f, [q - 5, q, q + 20], [0, 1, 0], preso)));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {CENAS.map((c, i) => {
        const prox: Transicao = CENAS[i + 1]?.tr ?? "clarao";
        const antes = c.tr === "corte" || c.tr === "clarao" ? 0 : TR / 2;
        const depois = prox === "corte" || prox === "clarao" ? 0 : TR / 2;
        const dur = antes + c.b * BATIDA + depois;
        return (
          <Sequence key={c.id} from={INICIOS[i] - antes} durationInFrames={dur}>
            <Passagem entra={c.tr} sai={prox} dur={dur}><Filmagem {...c} dur={dur} /></Passagem>
          </Sequence>
        );
      })}
      <Sequence from={FIM}><Convite /></Sequence>
      {FALAS.map((l) => (
        <Sequence key={l.de} from={l.de * BATIDA} durationInFrames={(l.ate - l.de) * BATIDA}>
          <div style={{ position: "absolute", top: l.y, width: 1080 }}><Texto tam={l.tam} atraso={l.de ? 3 : -20}>{l.txt}</Texto></div>
        </Sequence>
      ))}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: claro }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [durationInFrames - 30, durationInFrames - 2], [0, 1], preso) }} />
      <Audio src={staticFile("audio-final.wav")} />
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="ilheria-short" component={Short} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />);
