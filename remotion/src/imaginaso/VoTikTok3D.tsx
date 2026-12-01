import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import tl from "../../public/videos/imagina-so-22-vo-dona-do-tiktok-mx4lgzlv/timeline.json";
import { COR, mola, useT } from "./Bloco";
import { Brilhos, Camera, Caixa, Coracao3D, tremor } from "./Bloco3D";
import { Celular3D, Marmita3D, Passaro3D, Relogio3D, Sofa3D, Trono3D } from "./Objetos3D";
import { Faixa3D, Flash, Legenda3D, Marca3D, montarFala, type Banner } from "./Camada2D";
import { Atores, type Ator, SENT, SOFA, Sala3D, cartao, type V3 } from "../laemcasa/Kit";

// Imagina Só #22: "E se a sua VÓ fosse dona do TikTok?" — formato B (alguém da família no controle de um
// universo conhecido, aqui a vó). ~35 s, sem CTA, loop: termina no "BOM DIA!" que abre o vídeo.
// A marca só aparece na fala/título; o app na tela é genérico.

const PASTA = "videos/imagina-so-22-vo-dona-do-tiktok-mx4lgzlv/";
const F = montarFala(tl, { vel: 1.0, inicio: 0.3 });
const { S, W } = F;
const PI = Math.PI;

const BOM0 = W(0, "BOM");
const GIRASSOL = W(1, "girassol,");
const BOLO = W(2, "bolo");
const HIDRO = W(3, "hidroginástica.");
const CINCO = W(4, "5"), BENCAO = W(4, "bênção!");
const AMEM = W(5, "Amém."), CRUSH = W(5, "crush.");
const COMENTA = W(6, "comenta:");
const MARMITA = W(7, "marmita"), CARA = W(7, "cara.");
const AUDIO = W(8, "áudio");
const TRAVA = W(9, "trava."), BOM9 = W(9, "BOM");
const LOOP0 = W(9, "DIA!") + 0.9;
export const VO_TIKTOK_DUR = LOOP0 + 0.05;

const ease = Easing.out(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const soma = (...vs: number[][]) => vs.reduce((a, b) => a.map((v, i) => v + b[i])) as V3;
const prog = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const cenaDe = (t: number) => S.reduce((k, s, i) => (t >= s - 0.04 ? i : k), 0);
type Plano = { pos: V3; alvo: V3; fov?: number };
const lerpPlano = (a: Plano, b: Plano, q: number): Plano => ({ pos: lerp3(a.pos, b.pos, q), alvo: lerp3(a.alvo, b.alvo, q), fov: (a.fov ?? 50) + ((b.fov ?? 50) - (a.fov ?? 50)) * q });

const TRONO: V3 = [-3.4, 0, -2.6];
const VO_TRONO: V3 = [-3.4, 0.55, -2.45];
const DAVI_SOFA: V3 = [0.6, 0.02, -2.2];
const TELA: V3 = [-3.4, 4.6, -4.35];
const bracosCima = { bracoE: [-2.9, -0.35] as [number, number], bracoD: [-2.9, 0.35] as [number, number] };
const celular = <Celular3D pos={[-0.2, 0.1, 0.25]} rot={[-0.5, 0, 0]} esc={1.5} />;
const fala = (t: number) => 0.35 + 0.65 * Math.abs(Math.sin(t * 15));

type Estado = { cam: Plano; atores: Ator[]; objs?: React.ReactNode; piscina?: boolean; noite?: number; gelo?: boolean };

const vo = (t: number, o: Partial<Ator> = {}): Ator => ({ quem: "avo", pos: VO_TRONO, rotY: 0.45, ...SENT, coroa: true, expr: "feliz", ...o });
const daviSofa = (t: number, o: Partial<Ator> = {}): Ator => ({ quem: "davi", pos: DAVI_SOFA, rotY: -0.25, ...SENT, segura: celular, bracoD: [-1.3, 0.3], ...o });

/** bolos de fubá caindo e empilhando em volta do sofá */
const bolos = (t: number, t0: number) => Array.from({ length: 16 }).map((_, i) => {
  const ti = t0 + i * 0.1;
  if (t < ti) return null;
  const x = -2.2 + (i % 5) * 1.1 + ((i * 7) % 3) * 0.1;
  const z = -0.8 + Math.floor(i / 5) * 0.6;
  const yAlvo = 0.3 + Math.floor(i / 5) * 0.55;
  const y = interpolate(t, [ti, ti + 0.45], [9, yAlvo], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  return (
    <group key={i} position={[x, y, z]} rotation={[0, i * 0.7, 0]}>
      <Caixa s={[0.9, 0.55, 0.9]} cor="#f2c84b" contorno={0.035} />
      <Caixa p={[0, 0.3, 0]} s={[0.92, 0.08, 0.92]} cor="#c98a2a" contorno={0.02} />
      <Caixa p={[0, 0.32, 0]} s={[0.22, 0.06, 0.22]} cor="#7a4a2a" contorno={0} />
    </group>
  );
});

const estado = (t: number): Estado => {
  if (t >= LOOP0) return estado(0.02);
  const k = cenaDe(t);

  if (k === 0) {
    // a coroa cai na cabeça da vó; BOM DIA na tela gigante
    const coroa = t >= 0.55;
    return {
      cam: lerpPlano({ pos: [-1.6, 4.0, 3.8], alvo: [-3.2, 2.8, -2.4], fov: 52 }, { pos: [-1.0, 4.6, 6.6], alvo: [-2.4, 3.2, -2.6], fov: 56 }, prog(t, BOM0 - 0.8, BOM0 + 0.2)),
      atores: [vo(t, { coroa, ...(coroa ? bracosCima : {}), boca: t >= BOM0 - 0.05 && t < S[1] ? fala(t) : 0 })],
      objs: <>
        {!coroa && <group position={[VO_TRONO[0], 3.4 + (0.55 - t) * 8, VO_TRONO[2]]}><Caixa s={[1.0, 0.3, 0.9]} cor={COR.amarelo} brilho="#ffb000" forca={0.5} contorno={0.04} /></group>}
        <Brilhos t={t} pos={[VO_TRONO[0], 3.8, VO_TRONO[2]]} raio={1.0} n={8} />
      </>,
    };
  }
  if (k === 1) {
    return {
      cam: lerpPlano({ pos: [2.4, 3.8, 3.6], alvo: [0.6, 2.2, -2.2], fov: 50 }, { pos: [1.8, 3.4, 2.6], alvo: [0.6, 2.4, -2.2], fov: 48 }, prog(t, S[1], S[2])),
      atores: [daviSofa(t, { expr: t >= GIRASSOL ? "sono" : "feliz" })],
    };
  }
  if (k === 2) {
    return {
      cam: { pos: [0.4, 6.2, 7.4], alvo: [0.2, 1.6, -1.6], fov: 54 },
      atores: [daviSofa(t, { expr: t >= BOLO ? "medo" : "sono", ...(t >= BOLO + 0.4 ? bracosCima : {}) })],
      objs: bolos(t, BOLO - 0.3),
    };
  }
  if (k === 3) {
    // hidroginástica na piscina no meio da sala
    const bob = (i: number) => Math.sin(t * 5 + i) * 0.12 - 0.7;
    const braco = (i: number): Partial<Ator> => (Math.sin(t * 5 + i) > 0 ? { bracoE: [-2.9, -0.4], bracoD: [-2.9, 0.4] } : { bracoE: [0, -1.4], bracoD: [0, 1.4] });
    const gente: [Ator["quem"], V3][] = [["avo", [0, 0, 1.0]], ["davi", [-1.8, 0, -0.4]], ["mae", [0, 0, -0.6]], ["pai", [1.8, 0, -0.4]]];
    return {
      piscina: true,
      cam: { pos: [0.4, 5.6, 8.0], alvo: [0, 1.6, 0], fov: 54 },
      atores: gente.map(([q, p], i) => ({ quem: q, pos: [p[0], bob(i), p[2]] as V3, rotY: 0, expr: q === "avo" ? "feliz" : "medo", coroa: q === "avo", ...braco(i) })),
      objs: gente.map(([q, p], i) => (
        <group key={q} position={[p[0], bob(i), p[2]]}>
          <Caixa p={[0, 1.4, 0]} s={[1.7, 0.3, 1.2]} cor={i % 2 ? "#ff8a3d" : "#ffd23f"} contorno={0.04} />
          {q !== "avo" && <Caixa p={[0, 3.12, 0]} s={[1.18, 0.26, 1.08]} cor="#ffffff" contorno={0.03} />}
        </group>
      )),
    };
  }
  if (k === 4) {
    // 5 da manhã: você é arrancado do sono para a live
    const arranca = prog(t, BENCAO - 0.1, BENCAO + 0.4);
    return {
      noite: t < BENCAO ? 0.55 : 0.15,
      cam: { pos: [0.6, 4.2, 6.6], alvo: [0.2, 2.2, -1.2], fov: 52 },
      atores: [
        { quem: "davi", pos: lerp3([-1.3, 1.45, -2.3], [0.4, 0.6, 1.6], arranca), rot: [0, 0, -(1 - arranca) * PI / 2], rotY: 0, expr: arranca > 0 ? "medo" : "sono",
          ...(arranca > 0 ? bracosCima : {}) },
        { quem: "avo", pos: [2.4, 0, 2.2], rotY: -0.9, coroa: true, expr: "feliz", segura: <Celular3D pos={[0, 0.3, 0.25]} rot={[-0.2, 0, 0]} esc={1.8} />, bracoD: [-2.0, 0.3],
          boca: t >= BENCAO - 0.15 && t < S[5] ? fala(t) : 0 },
      ],
      objs: <Relogio3D pos={[3.4, 4.6, -4.4]} esc={0.7} h={5} />,
    };
  }
  if (k === 5) {
    const murcha = t >= CRUSH ? Math.max(0.15, 1 - (t - CRUSH) * 1.2) : 1;
    return {
      cam: lerpPlano({ pos: [1.8, 3.8, 3.6], alvo: [0.6, 2.4, -2.2], fov: 50 }, { pos: [1.4, 3.6, 2.8], alvo: [0.6, 2.5, -2.2], fov: 48 }, prog(t, S[5], S[6])),
      atores: [daviSofa(t, { expr: t >= CRUSH ? "medo" : "sono" })],
      objs: <group position={[DAVI_SOFA[0], 4.1, DAVI_SOFA[2]]} scale={murcha}><Coracao3D esc={0.9} /></group>,
    };
  }
  if (k === 6) {
    // você posta uma dancinha
    return {
      cam: { pos: [0.8, 3.8, 5.6], alvo: [0.4, 2.2, -0.4], fov: 52 },
      atores: [{ quem: "davi", pos: [0.4, Math.abs(Math.sin(t * 6)) * 0.2, -0.4], rotY: 0, expr: t >= COMENTA ? "medo" : "feliz",
        bracoE: [-2.6 + Math.sin(t * 8) * 0.5, -0.6], bracoD: [-1.4, 0.3], segura: celular }],
    };
  }
  if (k === 7) {
    // a marmita sai voando da tela gigante e acerta sua cara
    const q = prog(t, MARMITA, CARA);
    const bateu = t >= CARA;
    const mPos = lerp3([TELA[0], TELA[1], TELA[2] + 0.4], [0.4, 2.6, 0.2], q);
    return {
      cam: bateu ? { pos: [1.6, 3.2, 3.4], alvo: [0.4, 2.2, -0.4], fov: 48 } : { pos: [1.6, 4.6, 6.2], alvo: [-1.4, 3.0, -2.0], fov: 54 },
      atores: [{ quem: "davi", pos: [0.4, 0, -0.4], rotY: -0.3, rot: [bateu ? -0.35 : 0, 0, 0], expr: "medo", ...(bateu ? bracosCima : {}) }],
      objs: <><Marmita3D pos={bateu ? [0.4, 2.45, 0.15] : mPos} rot={bateu ? [-1.3, 0, 0] : [t * 6, t * 4, 0]} esc={bateu ? 1.0 : 1.2} />{bateu && <Brilhos t={t} pos={[0.4, 2.6, 0.2]} raio={0.8} n={6} />}</>,
    };
  }
  if (k === 8) {
    return {
      cam: { pos: [0.2, 5.0, 8.4], alvo: [-0.6, 2.4, -1.6], fov: 56 },
      atores: [
        vo(t, { boca: fala(t), segura: <Celular3D pos={[0, 0.3, 0.25]} rot={[-0.2, 0, 0]} esc={1.8} />, bracoD: [-1.6, 0.3] }),
        daviSofa(t, { expr: "medo", ...(t >= AUDIO + 1.0 ? bracosCima : {}), segura: undefined }),
        { quem: "mae", pos: [2.8, 0, -0.6], rotY: -0.5, expr: "medo", ...bracosCima },
        { quem: "pai", pos: [3.6, 0, 0.8], rotY: -0.7, expr: "medo", bracoE: [-2.0, -0.4] },
      ],
    };
  }
  // 9: o app trava, o mundo para... e a vó: BOM DIA!
  const gritou = t >= BOM9 - 0.05;
  return {
    gelo: true,
    cam: gritou ? lerpPlano({ pos: [-1.6, 4.0, 3.8], alvo: [-3.2, 2.8, -2.4], fov: 52 }, { pos: [-2.0, 3.8, 2.8], alvo: [-3.3, 3.0, -2.4], fov: 48 }, prog(t, BOM9, LOOP0))
      : { pos: [0.6, 4.6, 7.6], alvo: [-0.4, 2.4, -1.2], fov: 56 },
    atores: [
      vo(t, { gelo: !gritou, ...(gritou ? bracosCima : {}), boca: gritou ? fala(t) : 0 }),
      { quem: "davi", pos: [0.8, 1.1, -0.2], rotY: -0.2, gelo: true, expr: "medo", ...bracosCima, pernaE: -0.6, pernaD: 0.4 },
      { quem: "mae", pos: [2.8, 0, -0.6], rotY: -0.5, gelo: true, expr: "medo", ...bracosCima },
      { quem: "pai", pos: [3.6, 0, 0.8], rotY: -0.7, gelo: true, expr: "medo", bracoE: [-2.0, -0.4] },
    ],
    objs: <Passaro3D t={0} pos={[1.6, 4.4, 0.6]} esc={1.2} rotY={-0.6} voando />,
  };
};

const Cena3D: React.FC = () => {
  const { t } = useT();
  const e = estado(t);
  const tr = soma(tremor(t, CARA, 0.35, 0.16), tremor(t, TRAVA, 0.3, 0.1), tremor(t, BOM9, 0.4, 0.14));
  return (
    <>
      <Camera pos={soma(e.cam.pos, tr)} alvo={e.cam.alvo} fov={e.cam.fov ?? 50} />
      <ambientLight intensity={e.gelo ? 0.65 : 0.55} color={e.gelo ? "#dff2ff" : "#fff0e0"} />
      <hemisphereLight args={["#cfefff", "#c99a6b", 0.6]} />
      <directionalLight position={[6, 12, 8]} intensity={1.3} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <Sala3D>
        {!e.piscina && <group position={SOFA}><Sofa3D esc={1.1} /></group>}
        <Trono3D pos={TRONO} rotY={0.45} esc={1.0} />
        {/* celular gigante na parede: a "tela" do app da vó */}
        <group position={TELA}>
          <Caixa s={[2.6, 4.2, 0.2]} cor="#222230" contorno={0.07} />
          <Caixa p={[0, 0, 0.11]} s={[2.3, 3.8, 0.02]} cor={e.gelo ? "#9aa3ad" : "#fff2a8"} contorno={0} brilho={e.gelo ? undefined : "#ffd23f"} forca={0.35} sombra={false} />
          {!e.gelo && [[-0.6, 1.0], [0.5, 0.2], [-0.3, -0.9], [0.6, -1.3]].map(([x, y], i) => (
            <group key={i} position={[x, y + Math.sin(t * 3 + i) * 0.08, 0.14]}>
              <Caixa s={[0.5, 0.5, 0.04]} rot={[0, 0, PI / 4]} cor="#ffcf2a" contorno={0.015} sombra={false} />
              <Caixa s={[0.22, 0.22, 0.06]} cor="#7a4a2a" contorno={0} sombra={false} />
            </group>
          ))}
        </group>
        {e.piscina && (
          <group>
            <Caixa p={[0, 0.55, 0.1]} s={[7.2, 1.1, 4.4]} cor="#4fb3ff" contorno={0.05} opacidade={0.75} />
            {[[-3.7, 0, 0.1, 0.3, 4.6], [3.7, 0, 0.1, 0.3, 4.6], [0, 0, -2.25, 7.6, 0.3], [0, 0, 2.45, 7.6, 0.3]].map(([x, , z, w, d], i) => (
              <Caixa key={i} p={[x, 0.65, z]} s={[w, 1.3, d]} cor="#ffffff" contorno={0.04} />
            ))}
          </group>
        )}
      </Sala3D>
      <Atores atores={e.atores} t={e.gelo && t < BOM9 ? TRAVA : t} falando={() => false} />
      {e.objs}
    </>
  );
};

// ── 2D ─────────────────────────────────────────────────────────────────────
const BomDia: React.FC<{ t0: number; t1: number }> = ({ t0, t1 }) => {
  const { t, fps } = useT();
  const tt = t >= LOOP0 ? 0.02 : t;
  if (tt < t0 || tt >= t1) return null;
  const s = mola(tt, t0, fps, 8, 220);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
      <div style={{ transform: `scale(${s}) rotate(-4deg)`, ...cartao, background: "#fff7c2", padding: "10px 34px", textAlign: "center" }}>
        <div style={{ fontSize: 118, color: "#ff8a1a", lineHeight: 1 }}>BOM DIA!!!</div>
        <div style={{ fontSize: 70 }}>🌻☕🌻</div>
      </div>
      {Array.from({ length: 12 }).map((_, i) => {
        const d = (tt - t0) * 420 + i * 160;
        return <div key={i} style={{ position: "absolute", left: (i * 97) % 1000, top: (d % 1900) - 140, fontSize: 80, transform: `rotate(${d * 0.4}deg)` }}>🌻</div>;
      })}
    </AbsoluteFill>
  );
};

/** feed com girassol, café e anjinho (cena 1) */
const Feed: React.FC = () => {
  const { t } = useT();
  if (t < GIRASSOL - 0.1 || t >= S[2]) return null;
  return (
    <AbsoluteFill>
      {["🌻", "☕", "👼", "🌻", "🙏", "☕", "🌻", "👼"].map((e, i) => {
        const d = (t - GIRASSOL) * 260 + i * 140;
        return <div key={i} style={{ position: "absolute", left: 80 + (i * 131) % 880, top: 1250 - (d % 1200), fontSize: 110, opacity: 0.95 }}>{e}</div>;
      })}
    </AbsoluteFill>
  );
};

/** comentários "Amém 🙏" subindo (cena 5) e o do crush */
const Amens: React.FC = () => {
  const { t, fps } = useT();
  if (t < AMEM - 0.1 || t >= S[6]) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: 9 }).map((_, i) => {
        const d = (t - AMEM) * 300 + i * 120;
        return <div key={i} style={{ position: "absolute", left: 60 + (i * 211) % 700, top: 1200 - (d % 1000), ...cartao, borderWidth: 5, padding: "6px 18px", fontSize: 40 }}>Amém 🙏</div>;
      })}
      {t >= CRUSH - 0.1 && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 300, transform: `scale(${mola(t, CRUSH - 0.1, fps, 10, 220)}) rotate(-2deg)`, ...cartao, padding: "14px 26px", fontSize: 52, textAlign: "center", background: "#ffe3ef" }}>
          💘 seu crush: <span style={{ color: COR.rosa }}>Amém 🙏</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Comentario: React.FC = () => {
  const { t, fps } = useT();
  if (t < COMENTA - 0.1 || t >= S[7]) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 280, transform: `scale(${mola(t, COMENTA - 0.1, fps, 9, 220)}) rotate(2deg)`, ...cartao, padding: "16px 26px", fontSize: 56 }}>
      <div style={{ fontSize: 34, color: "#8a7a5a" }}>👵 Vó Cida comentou:</div>
      tá magrinho, vem comer! 🍲❤️
    </div>
  );
};

const Audio4: React.FC = () => {
  const { t, fps } = useT();
  if (t < AUDIO - 0.1 || t >= S[9]) return null;
  const s = mola(t, AUDIO - 0.1, fps, 10, 220);
  const larg = Math.min(1, (t - AUDIO) / 1.6);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 300, transform: `scale(${s})`, ...cartao, background: "#e9fbe3", padding: "18px 26px", fontSize: 54, display: "flex", alignItems: "center", gap: 18 }}>
      <span>🎤▶</span>
      <div style={{ flex: 1, height: 18, background: "#cfe8c4", borderRadius: 9, overflow: "hidden" }}><div style={{ width: `${larg * 100}%`, height: "100%", background: COR.verde }} /></div>
      <span>4:00</span>
    </div>
  );
};

const Noite: React.FC = () => {
  const { t } = useT();
  if (cenaDe(t) !== 4) return null;
  const o = interpolate(t, [BENCAO - 0.1, BENCAO + 0.2], [0.55, 0.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#0b0820", opacity: o }} />;
};

const BANNERS: Banner[] = [
  { t0: BOLO + 0.4, t1: S[3], txt: "🍰 FUBÁ × 1000", y: 300, tam: 96 },
  { t0: HIDRO, t1: S[4], txt: "🏊 TREND DA SEMANA", y: 300, tam: 84, cor: "#ffffff" },
  { t0: CINCO - 0.1, t1: S[5], txt: "🔴 AO VIVO · 05:00", y: 300, tam: 90, cor: COR.vermelho },
  { t0: TRAVA, t1: BOM9 - 0.05, txt: "⏳ TRAVADO", y: 300, tam: 110, cor: "#bfe9ff" },
];

const SONS: { t: number; s: string; v: number }[] = [
  { t: 0.05, s: "whoosh", v: 0.4 }, { t: 0.55, s: "aura", v: 0.5 }, { t: BOM0 - 0.05, s: "plim", v: 0.5 },
  { t: GIRASSOL, s: "pop", v: 0.35 }, { t: GIRASSOL + 0.4, s: "pop", v: 0.3 },
  ...Array.from({ length: 8 }).map((_, i) => ({ t: BOLO - 0.1 + i * 0.2, s: "pop", v: 0.25 })),
  { t: HIDRO - 0.2, s: "piu", v: 0.3 }, { t: CINCO, s: "contagem", v: 0.3 }, { t: BENCAO - 0.1, s: "whoosh", v: 0.5 },
  { t: AMEM, s: "pop", v: 0.35 }, { t: CRUSH, s: "erro", v: 0.4 },
  { t: COMENTA, s: "plim", v: 0.45 }, { t: MARMITA, s: "whoosh", v: 0.5 }, { t: CARA, s: "impacto", v: 0.8 },
  { t: AUDIO, s: "grave", v: 0.4 }, { t: TRAVA, s: "risco", v: 0.5 }, { t: BOM9 - 0.05, s: "impacto", v: 0.5 },
];

export const ImaginaSoVoTikTok3D: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#2a1f3d" }}>
      <ThreeCanvas width={1080} height={1920} shadows flat camera={{ fov: 50, position: [0, 2.2, 8], near: 0.1, far: 200 }}>
        <Cena3D />
      </ThreeCanvas>
      <Noite />
      <Feed />
      <Amens />
      <Comentario />
      <Audio4 />
      <BomDia t0={BOM0 - 0.05} t1={S[1] + 0.2} />
      <BomDia t0={BOM9 - 0.05} t1={LOOP0 + 0.1} />
      <Marca3D />
      {BANNERS.map((b, i) => <Faixa3D key={i} {...b} />)}
      <Flash picos={[0.55, CARA, BOM9 - 0.05]} />
      <Legenda3D fala={F} fim={LOOP0} />
      {tl.cenas.map((c, i) => (
        <Sequence key={i} from={Math.round(S[i] * 30)} layout="none"><Audio src={staticFile(PASTA + c.audio)} playbackRate={F.vel} /></Sequence>
      ))}
      <Sequence from={10} durationInFrames={Math.round((LOOP0 - 0.4) * 30)} layout="none"><Audio src={staticFile("sfx/musica.wav")} volume={0.14} loop /></Sequence>
      {SONS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * 30))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
