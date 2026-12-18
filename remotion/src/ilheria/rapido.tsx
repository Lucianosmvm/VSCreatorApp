// Trailer rápido de Ilhéria (9:16, 150 bpm, só música e textos). Entrada própria: não passa pelo Root.tsx.
// Todas as imagens são gravações do jogo no celular; aqui só há corte, tremor, clarão e texto.
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Jersey10";

const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const FPS = 60, BATIDA = 24;
const CREME = "#ffebbf", OURO = "#ffc94d", MARROM = "#4a2a18";
const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Cena = { id: string; tomada: string; b: number; grupo: string };
type Props = { cenas: Cena[] };

const LUGAR: Record<string, string> = {
  "m-Meadow": "Prado Florido", "m-Cherry": "Cerejeiras", "m-Desert": "Deserto", "m-Badlands": "Cânion", "m-Savanna": "Savana", "m-Jungle": "Selva",
  "m-Mushroom": "Cogumelos", "m-Birch": "Bétulas", "m-SnowTaiga": "Neve", "m-Glacier": "Geleira", "m-Rocky": "Serra", "m-Swamp": "Pântano", "m-mar": "Mar aberto",
};
const TITULO: Record<string, [string, string?]> = {
  ilha: ["EXPLORE"], cavalo: ["MONTE", "e cruze 20 biomas"], cabra: ["DE CABRA"], capivara: ["DE CAPIVARA"], barco: ["DE BARCO"], lobos: ["FUJA!"],
  obra: ["CONSTRUA"], noite: ["SOBREVIVA", "à noite"], lavoura: ["PLANTE"], luta: ["LUTE"], chefe: ["DERROTE", "o Dragão do Núcleo"],
};
const SECOS = new Set(["gancho", "luta", "chefe"]);

const contorno = (n: number) => {
  const s: string[] = [];
  for (let i = 0; i < 20; i++) s.push(`${(Math.cos((i / 10) * Math.PI) * n).toFixed(1)}px ${(Math.sin((i / 10) * Math.PI) * n).toFixed(1)}px 0 ${MARROM}`);
  return [...s, `0 ${n * 1.9}px 0 ${MARROM}`, `0 ${n * 2.5}px ${n * 2.5}px rgba(0,0,0,.45)`].join(",");
};
const Texto: React.FC<{ tam: number; cor?: string; atraso?: number; giro?: number; children: React.ReactNode }> = ({ tam, cor = "#fff", atraso = 0, giro = 0, children }) => {
  const f = useCurrentFrame() - atraso;
  const p = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 320, mass: 0.5 } });
  return <div style={{ fontFamily, fontSize: tam, lineHeight: 0.88, color: cor, textAlign: "center", textShadow: contorno(Math.max(5, tam / 14)), transform: `scale(${1.7 - 0.7 * p}) rotate(${giro * (1 - p) - giro * 0.25}deg)`, opacity: f < 0 ? 0 : Math.min(1, (f + 1) / 3) }}>{children}</div>;
};

const Plano: React.FC<{ c: Cena; i: number; entra: boolean; dur: number }> = ({ c, i, entra, dur }) => {
  const f = useCurrentFrame();
  const seco = SECOS.has(c.grupo), naBatida = f % BATIDA;
  const golpe = Math.exp(-naBatida / (seco ? 5 : 4)) * (seco ? 1 : f < BATIDA ? 0.55 : 0.3);
  const forca = c.tomada === "explosao" ? Math.max(golpe, Math.exp(-Math.abs(f - 20) / 14) * 1.8) : golpe;
  // Entrada de seção: o plano chega de lado e rápido; dentro da seção, corte seco na batida.
  const chegada = entra ? interpolate(f, [0, 9], [1, 0], { ...preso, easing: Easing.out(Easing.cubic) }) : 0;
  const lado = i % 2 ? 1 : -1;
  const empurra = interpolate(f, [0, dur], [1.0, seco ? 1.1 : 1.04], preso);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000", transform: `translateX(${lado * chegada * 1080}px)`, filter: chegada > 0.02 ? `blur(${chegada * 18}px)` : undefined }}>
      <AbsoluteFill style={{ transformOrigin: "50% 52%", transform: `translate(${Math.sin(f * 2.3 + i) * 15 * forca}px, ${Math.cos(f * 2.9 + i) * 13 * forca}px) scale(${empurra + 0.03 + 0.075 * forca})` }}>
        <OffthreadVideo muted src={staticFile(`${c.id}.mp4`)} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      {LUGAR[c.tomada] && c.grupo !== "gancho" ? (
        <div style={{ position: "absolute", top: 1430, width: 1080 }}><Texto tam={112} cor={CREME}>{LUGAR[c.tomada]}</Texto></div>
      ) : null}
    </AbsoluteFill>
  );
};

const Convite: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const pulso = 1 + 0.05 * Math.exp(-(f % BATIDA) / 6);
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile(`${id}.mp4`)} style={{ width: 1080, height: 1920, transform: `translateY(190px) scale(${interpolate(f, [0, 16 * BATIDA], [1.34, 1.22], preso)})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(6,18,26,.5), rgba(6,18,26,.3) 55%, rgba(6,18,26,.55))" }} />
      <div style={{ position: "absolute", top: 250, width: 1080, transform: `scale(${pulso})` }}><Texto tam={330} cor={CREME}>ILHÉRIA</Texto></div>
      <div style={{ position: "absolute", top: 610, width: 1080 }}><Texto tam={120} atraso={BATIDA * 2}>Procuro</Texto></div>
      <div style={{ position: "absolute", top: 705, width: 1080 }}><Texto tam={205} cor={OURO} atraso={BATIDA * 2.5} giro={-6}>TESTADORES</Texto></div>
      <div style={{ position: "absolute", top: 1180, width: 1080 }}><Texto tam={92} atraso={BATIDA * 4}>Tem Android?</Texto></div>
      <div style={{ position: "absolute", top: 1280, width: 1080, transform: `scale(${pulso})` }}>
        <Texto tam={150} atraso={BATIDA * 5}>Comente<br /><span style={{ color: OURO }}>EU TESTO</span></Texto>
      </div>
    </AbsoluteFill>
  );
};

const Rapido: React.FC<Props> = ({ cenas }) => {
  const f = useCurrentFrame();
  const inicios = cenas.map((_, i) => cenas.slice(0, i).reduce((s, c) => s + c.b, 0) * BATIDA);
  const grupos: { g: string; de: number; ate: number }[] = [];
  cenas.forEach((c, i) => {
    const ate = inicios[i] + c.b * BATIDA, u = grupos[grupos.length - 1];
    if (u && u.g === c.grupo) u.ate = ate; else grupos.push({ g: c.grupo, de: inicios[i], ate });
  });
  const viradas = grupos.filter((g) => ["ilha", "luta", "chefe", "fim"].includes(g.g)).map((g) => g.de);
  const claro = Math.max(0, ...viradas.map((q) => interpolate(f, [q - 2, q, q + 14], [0, 0.95, 0], preso)),
    ...cenas.map((c, i) => (c.grupo === "gancho" ? interpolate(f, [inicios[i] - 1, inicios[i], inicios[i] + 6], [0, i ? 0.5 : 0, 0], preso) : 0)));
  const fim = cenas.length - 1, total = inicios[fim] + cenas[fim].b * BATIDA;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {cenas.map((c, i) => {
        const seguinte = cenas[i + 1];
        const desliza = (x?: Cena, antes?: Cena) => !!x && !!antes && x.grupo !== antes.grupo && !viradas.includes(inicios[cenas.indexOf(x)]);
        // sobra de alguns quadros para o plano seguinte entrar por cima
        const dur = c.b * BATIDA + (desliza(seguinte, c) ? 7 : 0);
        return (
          <Sequence key={c.id} from={inicios[i]} durationInFrames={dur}>
            {i === fim ? <Convite id={c.id} /> : <Plano c={c} i={i} dur={dur} entra={desliza(c, cenas[i - 1])} />}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={4 * BATIDA}><div style={{ position: "absolute", top: 250, width: 1080 }}><Texto tam={190} atraso={-30}>Um mundo<br /><span style={{ color: OURO }}>te espera</span></Texto></div></Sequence>
      <Sequence from={4 * BATIDA} durationInFrames={4 * BATIDA}><div style={{ position: "absolute", top: 250, width: 1080 }}><Texto tam={190} giro={5}>E quer<br /><span style={{ color: "#ff7a52" }}>te matar</span></Texto></div></Sequence>
      {grupos.filter((g) => TITULO[g.g]).map((g, i) => (
        <Sequence key={g.g} from={g.de} durationInFrames={g.ate - g.de}>
          <div style={{ position: "absolute", top: 240, width: 1080 }}><Texto tam={TITULO[g.g][0].length > 9 ? 215 : 255} cor={g.g === "lobos" || g.g === "chefe" ? "#ff9a5c" : "#fff"} giro={i % 2 ? 6 : -6}>{TITULO[g.g][0]}</Texto></div>
          {TITULO[g.g][1] ? <div style={{ position: "absolute", top: 470, width: 1080 }}><Texto tam={118} cor={OURO} atraso={BATIDA}>{TITULO[g.g][1]}</Texto></div> : null}
        </Sequence>
      ))}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: claro }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [total - 24, total - 2], [0, 1], preso) }} />
      <Audio src={staticFile("trilha.wav")} />
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <Composition id="ilheria-rapido" component={Rapido} width={1080} height={1920} fps={FPS} durationInFrames={1920} defaultProps={{ cenas: [] as Cena[] }}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.cenas.reduce((s, c) => s + c.b, 0) * BATIDA) })} />
));
