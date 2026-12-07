import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { COR, mola, useT } from "./Bloco";
import { C3, Caixa, VIVO } from "./Bloco3D";
import { Trofeu3D } from "./Objetos3D";

// Kit VIVO 2 (07/12/2026, comparação com o canal Vida de Bloco): o que deixa o quadro mais vivo e detalhado.
// 2D: CapaTitulo (título no 1º quadro), Raios2D (fundo de raios girando nas falas de impacto), Estouro2D (estrela de
//     gibi com número/palavra gigante), Velocidade2D (linhas de velocidade), POV2D (mãos em 1ª pessoa, com ou sem celular),
//     StatusCelular e FaseHUD (interface de jogo dentro da cena).
// 3D: LuzVivo (luz-chave + contorno rosa/ciano por trás), Fantasma3D/Rastro3D (cópias transparentes do movimento),
//     QuartoVivo3D (quarto cheio e saturado), ChuvaObjetos3D (objetos caindo no caos).

type V3 = [number, number, number];
const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" });

// ── 2D ──────────────────────────────────────────────────────────────────────

/** Título escrito no topo nos primeiros segundos (e de novo no loop, para o último quadro bater com o 1º). */
export const CapaTitulo: React.FC<{ linhas: { txt: string; tam: number; cor?: string }[]; t1?: number; loop0?: number; top?: number }> = ({ linhas, t1 = 2.4, loop0, top = 120 }) => {
  const { t, fps } = useT();
  const noLoop = loop0 !== undefined && t >= loop0;
  if (t >= t1 && !noLoop) return null;
  const saida = noLoop ? 0 : Math.max(0, (t - (t1 - 0.25)) / 0.25);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top, textAlign: "center", fontFamily: "Poppins", fontWeight: 900, lineHeight: 1.02,
      opacity: 1 - saida, transform: `translateY(${-saida * 60}px)` }}>
      {linhas.map((l, i) => {
        const k = noLoop ? 1 : mola(t, i * 0.06, fps, 10, 260);
        return <div key={i} style={{ fontSize: l.tam, color: l.cor ?? "#ffffff", transform: `scale(${0.6 + 0.4 * k})`, ...contorno(Math.max(10, l.tam / 7)),
          textShadow: `0 ${Math.round(l.tam / 10)}px 0 ${COR.roxo}` }}>{l.txt}</div>;
      })}
    </div>
  );
};

/** Fundo de raios girando (vai atrás do ThreeCanvas: só aparece onde não tem cenário). */
export const Raios2D: React.FC<{ cor1?: string; cor2?: string; vel?: number; cx?: number; cy?: number }> = ({ cor1 = "#7b4bd6", cor2 = "#9b6bff", vel = 12, cx = 50, cy = 45 }) => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${t * vel}deg at ${cx}% ${cy}%, ${cor1} 0deg 10deg, ${cor2} 10deg 20deg)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${cx}% ${cy}%, rgba(255,255,255,.45) 0%, rgba(255,255,255,0) 30%, rgba(0,0,0,0) 60%, rgba(20,0,40,.45) 100%)` }} />
    </AbsoluteFill>
  );
};

/** Estrela de gibi com palavra/número gigante (+ legenda pequena embaixo). */
export const Estouro2D: React.FC<{ t0: number; t1: number; txt: string; sub?: string; cor?: string; corTxt?: string; y?: number; tam?: number }> = ({
  t0, t1, txt, sub, cor = COR.vermelho, corTxt = COR.amarelo, y = 360, tam = 220 }) => {
  const { t, fps } = useT();
  if (t < t0 || t > t1) return null;
  const k = mola(t, t0, fps, 8, 240);
  const n = 16, R = 300, r = 215;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 + 0.1;
    const rr = (i % 2 ? r : R) * (1 + 0.04 * Math.sin(i * 7.3 + t * 9));
    return `${350 + Math.cos(a) * rr},${300 + Math.sin(a) * rr * 0.82}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center",
      transform: `scale(${0.2 + 0.8 * k}) rotate(${(1 - k) * -20 - 4}deg)` }}>
      <div style={{ position: "relative", width: 700, height: 600 }}>
        <svg width={700} height={600} style={{ position: "absolute", inset: 0 }}>
          <polygon points={pts} fill={COR.linha} transform="translate(10 14)" />
          <polygon points={pts} fill={cor} stroke={COR.linha} strokeWidth={14} strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Poppins", fontWeight: 900,
          fontSize: tam, color: corTxt, lineHeight: 1, whiteSpace: "nowrap", ...contorno(20), textShadow: `0 14px 0 ${COR.linha}` }}>{txt}</div>
      </div>
      {sub && <div style={{ marginTop: -60, fontFamily: "Poppins", fontWeight: 900, fontSize: 90, color: "#ffffff", ...contorno(14) }}>{sub}</div>}
    </div>
  );
};

/** Linhas de velocidade convergindo para (cx, cy) em %. */
export const Velocidade2D: React.FC<{ t0: number; t1: number; cx?: number; cy?: number; cor?: string }> = ({ t0, t1, cx = 50, cy = 45, cor = "#ffffff" }) => {
  const { t, f } = useT();
  if (t < t0 || t > t1) return null;
  const op = Math.min(1, (t - t0) / 0.1, (t1 - t) / 0.15);
  const X = (cx / 100) * 1080, Y = (cy / 100) * 1920;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op }}>
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2 + ((f * 7 + i * 13) % 10) * 0.012;
        const r0 = 520 + ((i * 97 + f * 53) % 260), r1 = 1500;
        const w = 4 + ((i * 31 + f) % 4) * 4;
        return <line key={i} x1={X + Math.cos(a) * r0} y1={Y + Math.sin(a) * r0} x2={X + Math.cos(a) * r1} y2={Y + Math.sin(a) * r1}
          stroke={cor} strokeWidth={w} strokeLinecap="round" opacity={0.85} />;
      })}
    </svg>
  );
};

/** Mãos de bloco em 1ª pessoa (de baixo da tela). Com `tela`, seguram um celular e o conteúdo vai na tela. */
export const POV2D: React.FC<{ t0: number; t1: number; tela?: React.ReactNode; pele?: string; opacidade?: number; treme?: number }> = ({
  t0, t1, tela, pele = C3.pele, opacidade = 1, treme = 0 }) => {
  const { t, fps } = useT();
  if (t < t0 || t > t1) return null;
  const k = mola(t, t0, fps, 12, 200);
  const dx = Math.sin(t * 47) * 10 * treme, dy = Math.cos(t * 39) * 8 * treme;
  const mao = (lado: number): React.CSSProperties => ({
    position: "absolute", width: tela ? 300 : 380, height: tela ? 380 : 520, bottom: tela ? 120 : 330, [lado < 0 ? "left" : "right"]: tela ? 90 : 110,
    background: pele, border: `12px solid ${COR.linha}`, borderRadius: 34, transform: `rotate(${lado * (tela ? -14 : -8)}deg)`,
    boxShadow: "inset -28px -28px 0 rgba(0,0,0,.14)",
  });
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${(1 - k) * 900 + dy}px)`, opacity: opacidade }}>
      {tela && (
        <div style={{ position: "absolute", left: 210, right: 210, bottom: 300, height: 1080, background: "#1b1530", border: `14px solid ${COR.linha}`, borderRadius: 60, padding: 26 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", background: "#4fd8ff", position: "relative" }}>{tela}</div>
        </div>
      )}
      <div style={mao(-1)}><div style={{ position: "absolute", right: -40, top: 40, width: 110, height: 70, background: pele, border: `12px solid ${COR.linha}`, borderRadius: 22 }} /></div>
      <div style={mao(1)}><div style={{ position: "absolute", left: -40, top: 40, width: 110, height: 70, background: pele, border: `12px solid ${COR.linha}`, borderRadius: 22 }} /></div>
    </AbsoluteFill>
  );
};

/** Barra de status de celular no topo (interface dentro da cena). */
export const StatusCelular: React.FC<{ nome: string; hora: string; top?: number }> = ({ nome, hora, top = 40 }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top, display: "flex", justifyContent: "space-between", fontFamily: "Poppins", fontWeight: 900, fontSize: 44, color: "#ffffff", ...contorno(8) }}>
    <span>🟢 {nome}</span><span>🔋 {hora}</span>
  </div>
);

/** Cartão de fase de jogo: "FASE 74 / 100" + nível. */
export const FaseHUD: React.FC<{ fase: string; nivel?: string; top?: number; cor?: string }> = ({ fase, nivel, top = 300, cor = COR.vermelho }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ background: "#2a2350", border: `10px solid ${COR.linha}`, borderRadius: 50, padding: "8px 46px", fontFamily: "Poppins", fontWeight: 900, fontSize: 84, color: "#ffffff" }}>{fase}</div>
    {nivel && <div style={{ background: cor, border: `8px solid ${COR.linha}`, borderRadius: 18, padding: "2px 26px", fontFamily: "Poppins", fontWeight: 900, fontSize: 46, color: COR.amarelo, ...contorno(6) }}>{nivel}</div>}
  </div>
);

// ── 3D ──────────────────────────────────────────────────────────────────────

/** Luz do kit: chave + preenchimento + 2 luzes de contorno coloridas por trás (rosa à esquerda, ciano à direita). */
export const LuzVivo: React.FC<{ forca?: number; rosa?: string; ciano?: string }> = ({ forca = 1, rosa = "#ff5fa2", ciano = "#4fd8ff" }) => (
  <>
    <ambientLight intensity={VIVO.luz.ambiente * 0.85 * forca} />
    <hemisphereLight args={["#e6f6ff", "#ffd9ec", 0.5 * forca]} />
    <directionalLight position={[6, 12, 8]} intensity={VIVO.luz.sol * forca} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
    <directionalLight position={[-8, 6, -8]} intensity={1.5 * forca} color={rosa} />
    <directionalLight position={[8, 6, -8]} intensity={1.5 * forca} color={ciano} />
  </>
);

/** Deixa tudo que estiver dentro transparente (cópias de rastro, fantasma). */
export const Fantasma3D: React.FC<{ opacidade: number; children: React.ReactNode }> = ({ opacidade, children }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) { x.transparent = true; x.opacity = opacidade; x.depthWrite = false; }
      (o as THREE.Mesh).castShadow = false;
    });
  });
  return <group ref={ref}>{children}</group>;
};

/** Rastro: desenha `quadro(t - i*passo)` em cópias cada vez mais transparentes atrás do quadro atual. */
export const Rastro3D: React.FC<{ t: number; quadro: (t: number) => React.ReactNode; n?: number; passo?: number }> = ({ t, quadro, n = 3, passo = 0.06 }) => (
  <>{Array.from({ length: n }, (_, i) => <Fantasma3D key={i} opacidade={0.35 - i * 0.1}>{quadro(t - (i + 1) * passo)}</Fantasma3D>)}</>
);

/** Objetos caindo e girando (determinístico). `item(i)` desenha o objeto i. */
export const ChuvaObjetos3D: React.FC<{ t: number; t0: number; item: (i: number) => React.ReactNode; n?: number; area?: [number, number]; centro?: V3 }> = ({
  t, t0, item, n = 18, area = [9, 6], centro = [0, 0, 0] }) => {
  if (t < t0) return null;
  return (
    <>{Array.from({ length: n }, (_, i) => {
      const s = Math.sin(i * 12.9898) * 43758.5453, r = s - Math.floor(s);
      const x = centro[0] + (((i * 0.618) % 1) - 0.5) * area[0];
      const z = centro[2] + (r - 0.5) * area[1];
      const y = 9 - (((t - t0) * (3 + r * 2) + r * 9) % 10);
      return <group key={i} position={[x, y, z]} rotation={[t * (1 + r) * 2, t * (2 - r), i]}>{item(i)}</group>;
    })}</>
  );
};

/** Quarto cheio e saturado: parede roxa, LED, janela com nuvens, pôsteres, prateleira com troféu, cama, pufe e tapete. */
export const QuartoVivo3D: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Caixa p={[0, -0.1, 0]} s={[20, 0.2, 16]} cor="#c98a5b" contorno={0.04} />
    {Array.from({ length: 9 }, (_, i) => <Caixa key={i} p={[-8 + i * 2, 0.01, 0]} s={[0.05, 0.02, 16]} cor="#a86e45" contorno={0} sombra={false} />)}
    <Caixa p={[0, 0.03, 0.6]} s={[6.4, 0.05, 4.6]} cor="#5ad35a" contorno={0.03} />
    <Caixa p={[0, 0.06, 0.6]} s={[4.6, 0.02, 3.0]} cor="#8ff08f" contorno={0} sombra={false} />
    {/* paredes */}
    <Caixa p={[0, 4.5, -4.7]} s={[20, 9, 0.3]} cor="#7b4bd6" contorno={0.06} />
    <Caixa p={[-8.6, 4.5, 0]} s={[0.3, 9, 16]} cor="#8d5ee8" contorno={0.06} />
    <Caixa p={[0, 0.25, -4.5]} s={[20, 0.5, 0.12]} cor="#4b2a9a" contorno={0.03} />
    {/* LED no alto da parede */}
    <Caixa p={[0, 5.6, -4.5]} s={[18, 0.12, 0.08]} cor="#ff5fa2" contorno={0} brilho="#ff5fa2" forca={1.6} sombra={false} />
    {/* janela com céu e nuvens */}
    <group position={[-4.0, 3.4, -4.5]}>
      <Caixa s={[2.8, 2.2, 0.12]} cor="#ffffff" contorno={0.06} />
      <Caixa p={[0, 0, 0.07]} s={[2.5, 1.9, 0.02]} cor="#5fc8ff" contorno={0} brilho="#9fe0ff" forca={0.4} />
      {[[-0.6, 0.4], [0.5, -0.2]].map(([x, y], i) => <Caixa key={i} p={[x + Math.sin(t * 0.6 + i) * 0.15, y, 0.09]} s={[0.8, 0.3, 0.02]} cor="#ffffff" contorno={0} sombra={false} />)}
      <Caixa p={[0, 0, 0.1]} s={[0.1, 1.9, 0.03]} cor="#ffffff" contorno={0} />
      <Caixa p={[0, 0, 0.1]} s={[2.5, 0.1, 0.03]} cor="#ffffff" contorno={0} />
    </group>
    {/* pôsteres */}
    {([[2.0, 3.8, "#ffd23f", "#ff5fa2"], [3.9, 3.3, "#4fd8ff", "#5ad35a"]] as [number, number, string, string][]).map(([x, y, a, b], i) => (
      <group key={i} position={[x, y, -4.52]}>
        <Caixa s={[1.4, 1.8, 0.05]} cor={a} contorno={0.04} />
        <Caixa p={[0, 0.2, 0.04]} s={[0.7, 0.7, 0.02]} cor={b} contorno={0.02} rot={[0, 0, Math.PI / 4]} />
        <Caixa p={[0, -0.6, 0.04]} s={[1.0, 0.2, 0.02]} cor={COR.linha} contorno={0} />
      </group>
    ))}
    {/* prateleira com troféu e livros */}
    <Caixa p={[6.2, 2.6, -4.2]} s={[2.6, 0.14, 0.7]} cor="#ffffff" contorno={0.03} />
    <Trofeu3D pos={[5.6, 2.68, -4.2]} esc={0.6} />
    {["#ff5fa2", "#ffd23f", "#4fd8ff"].map((c, i) => <Caixa key={c} p={[6.6 + i * 0.25, 3.0, -4.2]} s={[0.2, 0.7, 0.5]} cor={c} contorno={0.02} />)}
    {/* cama */}
    <group position={[-6.2, 0, -2.2]}>
      <Caixa p={[0, 0.45, 0]} s={[2.6, 0.9, 3.6]} cor="#ffffff" contorno={0.04} />
      <Caixa p={[0, 0.95, 0.3]} s={[2.5, 0.2, 2.9]} cor="#3f8cff" contorno={0.03} />
      <Caixa p={[0, 1.05, -1.3]} s={[1.6, 0.35, 0.7]} cor="#fff1d6" contorno={0.03} />
    </group>
    {/* pufe */}
    <Caixa p={[4.6, 0.55, -1.0]} s={[1.6, 1.1, 1.6]} cor="#ff5fa2" contorno={0.05} />
    <Caixa p={[4.6, 1.12, -1.0]} s={[1.2, 0.1, 1.2]} cor="#ff86b8" contorno={0} sombra={false} />
  </group>
);

/** Fundo de céu de pôr do sol saturado (para cenas externas). */
export const CEU_POR_DO_SOL = "linear-gradient(180deg, #7b4bd6 0%, #ff5fa2 45%, #ffb347 80%, #ffe08a 100%)";
