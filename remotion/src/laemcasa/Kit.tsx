import React, { createContext, useContext } from "react";
import { Caixa, C3, Boneco3D, type Expr } from "../imaginaso/Bloco3D";
import { AbsoluteFill, Sequence } from "remotion";
import { COR, mola, useT } from "../imaginaso/Bloco";
import type { Fala } from "../imaginaso/Camada2D";

// Kit da série "LÁ EM CASA" (16:9, 1920x1080): personagens fixos, cenários-set de sitcom
// (sala, quarto, cozinha), mundo do jogo, jogadores figurantes, boca falando e legenda 16:9.

export type V3 = [number, number, number];
export type Pessoa = "davi" | "mae" | "pai" | "avo" | "tio";
export type Ator = {
  quem: Pessoa | `fig${number}`; pos: V3; rotY?: number; esc?: number; expr?: Expr;
  bracoE?: [number, number]; bracoD?: [number, number]; pernaE?: number; pernaD?: number; cabeca?: [number, number];
  segura?: React.ReactNode; seguraE?: React.ReactNode; coroa?: boolean; olhosBrilho?: number; gelo?: boolean;
  casaco?: boolean; avental?: boolean; boca?: number; pele?: string; rot?: V3;
  suor?: number; lagrimas?: number; bochecha?: number; // 0..1 (expressões novas do padrão Skylox)
  extra?: Record<string, unknown>; // props extras do Boneco3D (noel, gorro, disfarce, oculos...)
};

const TIPO: Record<Pessoa, { tipo: "mae" | "filho" | "pai" | "avo"; extra: Record<string, unknown> }> = {
  davi: { tipo: "filho", extra: {} },
  mae: { tipo: "mae", extra: {} },
  pai: { tipo: "pai", extra: { avental: true } },
  avo: { tipo: "avo", extra: {} },
  tio: { tipo: "pai", extra: { oculos: true, camisaCor: "#e0a020", calcaCor: "#5b6070" } },
};
const CORES_FIG = ["#ff8a3d", "#5ad35a", "#7b4bd6", "#ff5fa2", "#2bb3a3", "#e0364f", "#3f8cff", "#ffd23f", "#8a5a3c", "#00b8d4", "#9ccc65", "#f06292"];
export const figCor = (i: number) => ({
  camisaCor: CORES_FIG[i % CORES_FIG.length], boneCor: CORES_FIG[(i * 5 + 3) % CORES_FIG.length], calcaCor: ["#33384a", "#24408f", "#5b6070", "#3b5a8f"][i % 4],
});

export const falaBoca = (t: number) => 0.35 + 0.65 * Math.abs(Math.sin(t * 15) * Math.cos(t * 4.3));
export const SENT = { pernaE: -Math.PI / 2, pernaD: -Math.PI / 2 };
/** pernas balançando (andando/correndo) */
export const passo = (t: number, v = 12, a = 0.7) => ({ pernaE: Math.sin(t * v) * a, pernaD: -Math.sin(t * v) * a });

/** Desenha os atores; a boca de quem está falando mexe sozinha. */
export const Atores: React.FC<{ atores: Ator[]; t: number; falando: (q: string) => boolean }> = ({ atores, t, falando }) => (
  <>
    {atores.map((a) => {
      const fig = a.quem.startsWith("fig");
      const base = fig ? { tipo: "filho" as const, extra: figCor(Number(a.quem.slice(3))) } : TIPO[a.quem as Pessoa];
      const boca = falando(a.quem) ? falaBoca(t + a.quem.length) : a.boca;
      return (
        <group key={a.quem} position={a.pos} rotation={a.rot ?? [0, 0, 0]}>
          <Boneco3D tipo={base.tipo} {...base.extra} rotY={a.rotY ?? 0} esc={a.esc ?? (fig ? 0.72 : 1)} expr={a.expr ?? "feliz"}
            bracoE={a.bracoE} bracoD={a.bracoD} pernaE={a.pernaE} pernaD={a.pernaD} cabeca={a.cabeca} segura={a.segura} seguraE={a.seguraE}
            coroa={a.coroa} suor={a.suor} lagrimas={a.lagrimas} bochecha={a.bochecha} olhosBrilho={a.olhosBrilho} gelo={a.gelo} pele={a.pele} boca={boca} {...(a.extra ?? {})}
            {...(a.casaco !== undefined ? { casaco: a.casaco } : {})} {...(a.avental !== undefined ? { avental: a.avental } : {})} />
        </group>
      );
    })}
  </>
);

const Chao: React.FC<{ cor: string; w?: number; d?: number }> = ({ cor, w = 18, d = 14 }) => (
  <Caixa p={[0, -0.1, 0]} s={[w, 0.2, d]} cor={cor} contorno={0} />
);
const Janela: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Caixa s={[2.2, 1.8, 0.12]} cor={C3.janela} contorno={0.06} brilho="#bfe9ff" forca={0.25} />
    <Caixa p={[0, 0, 0.08]} s={[0.1, 1.8, 0.04]} cor="#ffffff" contorno={0} />
    <Caixa p={[0, 0, 0.08]} s={[2.2, 0.1, 0.04]} cor="#ffffff" contorno={0} />
  </group>
);
const Quadro: React.FC<{ p: V3; cor: string; rotY?: number }> = ({ p, cor, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Caixa s={[1.4, 1.1, 0.08]} cor="#8a5a3c" contorno={0.04} />
    <Caixa p={[0, 0, 0.05]} s={[1.15, 0.85, 0.02]} cor={cor} contorno={0} />
  </group>
);

/** Sala: sofá roxo (frente +z) em SOFA, TV de jogo à direita, cadeira da vó à esquerda. */
export const SOFA: V3 = [0, 0, -2.6];
export const TV_SALA: V3 = [5.2, 0, 0.6];
export const Sala3D: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Chao cor="#c99a6b" />
    <Caixa p={[0, 0.03, 0.4]} s={[7, 0.04, 4.6]} cor="#e7b6d6" contorno={0.03} />
    <Caixa p={[0, 4, -4.7]} s={[18, 8, 0.3]} cor="#ffe0b0" contorno={0.06} />
    <Caixa p={[-8.6, 4, 0]} s={[0.3, 8, 14]} cor="#ffd09a" contorno={0.06} />
    <Caixa p={[0, 0.25, -4.5]} s={[18, 0.5, 0.12]} cor="#a8703e" contorno={0.03} />
    <Janela p={[-4.2, 3.6, -4.5]} />
    <Quadro p={[3.4, 3.9, -4.52]} cor="#7fd3ff" />
    <Quadro p={[5.2, 3.5, -4.52]} cor="#ff9ec4" />
    {/* estante */}
    <Caixa p={[-7.6, 1.6, -2.5]} s={[1.4, 3.2, 2.2]} cor="#a8703e" contorno={0.05} />
    {[0.8, 1.8, 2.7].map((y) => <Caixa key={y} p={[-6.85, y, -2.5]} s={[0.1, 0.1, 2.0]} cor="#7a4a2a" contorno={0} />)}
    {children}
  </group>
);

/** Quarto do Davi: cama, escrivaninha com monitor (jogo), porta na parede da direita. */
export const MESA_Q: V3 = [1.6, 0, -3.3];
export const PORTA_Q: V3 = [7.6, 0, -0.6];
export const Quarto3D: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Chao cor="#b98a5a" />
    <Caixa p={[0, 0.03, 0.6]} s={[5, 0.04, 3.4]} cor="#7fd3ff" contorno={0.03} />
    <Caixa p={[0, 4, -4.7]} s={[18, 8, 0.3]} cor="#8fc4ff" contorno={0.06} />
    <Caixa p={[8.6, 4, 0]} s={[0.3, 8, 14]} cor="#a6d0ff" contorno={0.06} />
    <Caixa p={[8.4, 1.9, PORTA_Q[2]]} s={[0.2, 3.8, 1.9]} cor={C3.porta} contorno={0.05} />
    <Janela p={[-3.0, 3.8, -4.5]} />
    {/* pôster do jogo */}
    <group position={[4.6, 4.0, -4.52]}>
      <Caixa s={[1.6, 2.0, 0.06]} cor="#241c46" contorno={0.04} />
      <Caixa p={[0, -0.4, 0.05]} s={[1.3, 0.5, 0.02]} cor="#5ad35a" contorno={0} />
      <Caixa p={[0, 0.35, 0.05]} s={[0.4, 0.4, 0.02]} rot={[0, 0, Math.PI / 4]} cor={C3.amarelo} contorno={0} />
    </group>
    <group position={[-5.4, 0, -1.9]}><Cama /></group>
    {/* escrivaninha + cadeira */}
    <Caixa p={[MESA_Q[0], 1.15, MESA_Q[2]]} s={[3.2, 0.16, 1.5]} cor="#d49b61" contorno={0.04} />
    {[-1, 1].flatMap((x) => [-1, 1].map((z) => (
      <Caixa key={`${x}${z}`} p={[MESA_Q[0] + x * 1.45, 0.55, MESA_Q[2] + z * 0.6]} s={[0.14, 1.1, 0.14]} cor="#906039" contorno={0.025} />
    )))}
    <Caixa p={[MESA_Q[0] - 1.0, 1.28, MESA_Q[2] + 0.3]} s={[0.9, 0.08, 0.35]} cor="#33384a" contorno={0.02} />
    {children}
  </group>
);
const Cama: React.FC = () => (
  <group>
    <Caixa p={[0, 0.42, 0]} s={[2.8, 0.5, 4.4]} cor="#99683e" />
    <Caixa p={[0, 0.82, 0]} s={[2.7, 0.3, 4.1]} cor="#f8f0db" />
    <Caixa p={[0, 1.02, 0.65]} s={[2.75, 0.16, 2.6]} cor="#3f8cff" />
    <Caixa p={[0, 1.08, -1.35]} s={[2, 0.18, 1]} cor="#ffffff" />
    <Caixa p={[0, 1.3, -2.25]} s={[2.9, 1.3, 0.18]} cor="#99683e" />
  </group>
);

/** Monitor com a tela do jogo (frente +z). `cor` = cor da tela (azul normal, cinza travado). */
export const Monitor3D: React.FC<{ t: number; pos: V3; rotY?: number; travado?: boolean; gameOver?: boolean; esc?: number }> = ({ t, pos, rotY = 0, travado = false, gameOver = false, esc = 1 }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={esc}>
    <Caixa p={[0, 1.0, 0]} s={[2.4, 1.5, 0.2]} cor="#222230" contorno={0.05} />
    <Caixa p={[0, 1.0, 0.11]} s={[2.15, 1.25, 0.02]} cor={gameOver ? "#1a0a10" : travado ? "#9aa3ad" : "#7fd3ff"} contorno={0} brilho={gameOver ? "#ff2030" : "#7fd3ff"} forca={gameOver ? 0.15 : 0.35} sombra={false} />
    {!gameOver && [[-0.7, 0.62, 0.7], [0.1, 0.65, 0.8], [0.8, 0.6, 0.6]].map(([x, y, w], i) => <Caixa key={i} p={[x, y, 0.13]} s={[w, 0.32, 0.02]} cor={travado ? "#7d858e" : "#5ad35a"} contorno={0} sombra={false} />)}
    {!gameOver && <Caixa p={[0.5, 1.1 + (travado ? 0 : Math.sin(t * 5) * 0.06), 0.13]} s={[0.12, 0.12, 0.02]} rot={[0, 0, Math.PI / 4]} cor={C3.amarelo} contorno={0} sombra={false} />}
    {!gameOver && <Caixa p={[-0.3 + (travado ? 0 : Math.sin(t * 2) * 0.3), 0.92, 0.13]} s={[0.1, 0.2, 0.02]} cor="#ff5fa2" contorno={0} sombra={false} />}
    {gameOver && <Caixa p={[0, 1.0, 0.13]} s={[1.4, 0.3, 0.02]} cor="#ff2030" contorno={0} brilho="#ff2030" forca={0.8} sombra={false} />}
    <Caixa p={[0, 0.15, 0]} s={[0.25, 0.3, 0.25]} cor="#222230" contorno={0.03} />
    <Caixa p={[0, 0.02, 0]} s={[1.0, 0.05, 0.5]} cor="#222230" contorno={0.03} />
  </group>
);

/** Cozinha: azulejo, armários e duas pias lado a lado (a "fila da louça"). */
export const Cozinha3D: React.FC<{ t: number; children?: React.ReactNode; pratos?: number }> = ({ t, children, pratos = 6 }) => (
  <group>
    <Chao cor="#e9e2cf" />
    {Array.from({ length: 9 }).map((_, i) => <Caixa key={i} p={[-8 + i * 2, 0.01, 0]} s={[1.0, 0.02, 14]} cor="#d8cfb8" contorno={0} sombra={false} />)}
    <Caixa p={[0, 4, -4.7]} s={[18, 8, 0.3]} cor="#d6f5e0" contorno={0.06} />
    {Array.from({ length: 8 }).flatMap((_, i) => Array.from({ length: 3 }).map((__, j) => (
      <Caixa key={`${i}-${j}`} p={[-7 + i * 2, 1.8 + j * 0.9, -4.52]} s={[1.8, 0.8, 0.04]} cor="#bfe8cf" contorno={0.015} sombra={false} />
    )))}
    <Caixa p={[0, 5.6, -4.2]} s={[14, 1.6, 0.8]} cor="#ff8a3d" contorno={0.05} />
    {[-2.2, 2.2].map((x) => (
      <group key={x} position={[x, 0, -3.6]} rotation={[0, Math.PI / 2, 0]}>
        <Pia t={t} pratos={pratos} />
      </group>
    ))}
    {children}
  </group>
);
const Pia: React.FC<{ t: number; pratos: number }> = ({ t, pratos }) => (
  <group>
    <Caixa p={[0, 0.6, 0]} s={[1.2, 1.2, 3.6]} cor="#e9eef2" contorno={0.06} />
    <Caixa p={[0.05, 1.22, 0.4]} s={[0.9, 0.06, 1.4]} cor="#9fb3c2" contorno={0.03} />
    <Caixa p={[-0.45, 1.7, 0.4]} s={[0.12, 0.9, 0.12]} cor="#b8c4cc" contorno={0.03} />
    {Array.from({ length: pratos }).map((_, i) => (
      <Caixa key={i} p={[0.05, 1.3 + i * 0.09, -1.1]} s={[0.7, 0.06, 0.7]} cor={i % 2 ? "#ffffff" : "#d6f0ff"} contorno={0.02} />
    ))}
    {Array.from({ length: 8 }).map((_, i) => {
      const y = 1.3 + ((t * 0.9 + i * 0.23) % 2.0);
      return (
        <mesh key={i} position={[0.15 + Math.sin(i * 2.1 + t * 2) * 0.35, y, 0.4 + Math.cos(i * 1.7) * 0.5]}>
          <sphereGeometry args={[0.12 + (i % 3) * 0.05, 12, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * (1 - (y - 1.3) / 2.0)} />
        </mesh>
      );
    })}
  </group>
);

/** Mundo do jogo de blocos: grama viva (ou deserto), árvores de bloco e moedas girando. */
export const Jogo3D: React.FC<{ t: number; deserto?: boolean; parado?: boolean }> = ({ t, deserto = false, parado = false }) => {
  const tt = parado ? 0 : t;
  return (
    <group>
      <Caixa p={[0, -0.1, -10]} s={[90, 0.2, 60]} cor={deserto ? "#f2d27a" : "#6fdc5a"} contorno={0} />
      {Array.from({ length: 10 }).map((_, i) => (
        <Caixa key={i} p={[-30 + i * 7, 0.01, -10]} s={[3.4, 0.02, 60]} cor={deserto ? "#e8c56a" : "#62cc4e"} contorno={0} sombra={false} />
      ))}
      {[[-9, -6], [9.5, -5], [-12, -12], [12, -14], [-5, -16], [4, -18]].map(([x, z], i) => deserto ? (
        <group key={i} position={[x, 0, z]}>
          <Caixa p={[0, 1.4, 0]} s={[0.7, 2.8, 0.7]} cor="#3f9b4a" contorno={0.05} />
          <Caixa p={[0.6, 1.6, 0]} s={[0.5, 0.35, 0.4]} cor="#3f9b4a" contorno={0.04} />
          <Caixa p={[0.75, 2.0, 0]} s={[0.35, 0.8, 0.35]} cor="#3f9b4a" contorno={0.04} />
        </group>
      ) : (
        <group key={i} position={[x, 0, z]}>
          <Caixa p={[0, 1.0, 0]} s={[0.6, 2.0, 0.6]} cor={C3.tronco} contorno={0.05} />
          <Caixa p={[0, 2.8, 0]} s={[2.4, 2.0, 2.4]} cor={C3.folha} contorno={0.06} />
        </group>
      ))}
      {!deserto && [[-4, 3.5, -7], [4.5, 4.2, -8], [0.5, 5.2, -11]].map(([x, y, z], i) => (
        <group key={i} position={[x, y + Math.sin(tt * 2 + i) * 0.2, z]} rotation={[0, tt * 2 + i, 0]}>
          <Caixa s={[0.6, 0.6, 0.15]} cor={C3.amarelo} brilho="#ffb000" forca={0.4} contorno={0.04} />
        </group>
      ))}
      {deserto && (
        <group position={[10, 14, -30]}>
          <Caixa s={[5, 5, 0.5]} cor="#ffe14d" brilho="#ffb000" forca={1} contorno={0.12} sombra={false} />
        </group>
      )}
    </group>
  );
};

/** true = renderizando o corte vertical (Shorts 1080x1920): câmera recua e a camada 2D se ajusta. */
export const Vertical = createContext(false);
export const useVertical = () => useContext(Vertical);

// ── 2D ─────────────────────────────────────────────────────────────────────
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${COR.linha}`, paintOrder: "stroke fill" as const });
const COR_QUEM: Record<string, string> = { davi: "#7fc4ff", mae: "#ff9ec4", pai: "#8ee08e", avo: "#d1a6ff", tio: "#ffd27a", narrador: "#ffffff", todos: "#ffffff" };

/** Legenda 16:9: até 2 linhas embaixo, palavra falada em amarelo; a cor da borda lateral indica quem fala. */
export const Legenda169: React.FC<{ fala: Fala; fim: number; quem: string[]; top?: number }> = ({ fala, fim, quem, top = 900 }) => {
  const { t } = useT();
  const { palavras, blocos } = fala;
  let atual = -1;
  blocos.forEach((b, i) => { if (t >= palavras[b[0]].t - 0.05) atual = i; });
  if (atual < 0) return null;
  const b = blocos[atual];
  const ate = atual + 1 < blocos.length ? palavras[blocos[atual + 1][0]].t : fim;
  if (t > ate + 0.3 && atual + 1 < blocos.length) return null;
  if (t > palavras[b[b.length - 1]].t + 1.2) return null;
  const pop = mola(t, palavras[b[0]].t - 0.05, 30, 12, 260);
  const q = quem[palavras[b[0]].k];
  const v = useVertical();
  return (
    <div style={{ position: "absolute", left: v ? 50 : 160, right: v ? 50 : 160, top: v ? 1290 : top, textAlign: "center", transform: `scale(${0.9 + 0.1 * Math.min(1, pop)})`,
      fontFamily: "Poppins", fontWeight: 900, fontSize: v ? 84 : 68, lineHeight: 1.1, textTransform: "uppercase", wordSpacing: "0.1em", ...contorno(16) }}>
      {b.map((i) => (
        <React.Fragment key={i}>
          <span style={{ color: t >= palavras[i].t ? COR.amarelo : COR_QUEM[q] ?? "#ffffff" }}>{palavras[i].w.replace(/[.,:;!]/g, "")}</span>{" "}
        </React.Fragment>
      ))}
    </div>
  );
};

/** Selo da série no canto. */
export const Selo: React.FC = () => (
  <div style={{ position: "absolute", left: 36, top: 30, background: "#241c46", border: "6px solid #1b1530", borderRadius: 22, padding: "8px 22px",
    fontFamily: "Poppins", fontWeight: 900, fontSize: 32, color: COR.amarelo, boxShadow: "0 8px 0 rgba(0,0,0,.25)" }}>🏠 LÁ EM CASA</div>
);

export const cartao: React.CSSProperties = { background: "#ffffff", border: `8px solid ${COR.linha}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(0,0,0,.25)",
  fontFamily: "Poppins", fontWeight: 900, color: COR.linha };

/** Geladeira (frente +z) com porta que abre (`abre` 0..1, dobradiça à esquerda) e cadeado opcional. */
export const Geladeira3D: React.FC<{ pos: V3; rotY?: number; abre?: number; cadeado?: boolean; children?: React.ReactNode }> = ({ pos, rotY = 0, abre = 0, cadeado = false, children }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Caixa p={[0, 1.9, -0.05]} s={[2.0, 3.8, 1.5]} cor="#e9eef2" contorno={0.06} />
    <Caixa p={[0, 1.9, 0.62]} s={[1.8, 3.6, 0.1]} cor="#fdfdfd" contorno={0} />
    {[1.0, 2.0].map((y) => <Caixa key={y} p={[0, y, 0.1]} s={[1.75, 0.06, 1.2]} cor="#cfe3ef" contorno={0.015} />)}
    {children}
    <group position={[-1.0, 0, 0.72]} rotation={[0, -abre * 1.9, 0]}>
      <Caixa p={[1.0, 1.9, 0]} s={[2.0, 3.8, 0.16]} cor="#dfe7ee" contorno={0.05} />
      <Caixa p={[1.75, 2.3, 0.14]} s={[0.12, 1.0, 0.12]} cor="#9aa5b1" contorno={0.03} />
      <Caixa p={[0.6, 2.9, 0.1]} s={[0.4, 0.3, 0.03]} cor="#ff5fa2" contorno={0.015} />
      <Caixa p={[1.2, 3.0, 0.1]} s={[0.3, 0.3, 0.03]} cor="#ffd23f" contorno={0.015} />
      {cadeado && (
        <group position={[1.75, 1.8, 0.25]} scale={0.32}>
          <Caixa s={[1.6, 1.3, 0.6]} cor={C3.amarelo} contorno={0.07} brilho="#ffb000" forca={0.2} />
          {[-1, 1].map((l) => <Caixa key={l} p={[l * 0.5, 1.0, 0]} s={[0.2, 0.75, 0.25]} cor="#9aa5b1" contorno={0.04} />)}
          <Caixa p={[0, 1.42, 0]} s={[1.2, 0.2, 0.25]} cor="#9aa5b1" contorno={0.04} />
        </group>
      )}
    </group>
  </group>
);

/** Corte vertical (Shorts 1080x1920) de um episódio: cola os trechos [início, fim] (s) com o modo Vertical ligado. */
const quadrosDe = (tr: [number, number][]) => tr.map(([a, b]) => [Math.round(a * 30), Math.round(b * 30)] as const);
export const duracaoCorte = (tr: [number, number][]) => quadrosDe(tr).reduce((s, [a, b]) => s + b - a, 0);
export const CorteVertical: React.FC<{ trechos: [number, number][]; Ep: React.FC }> = ({ trechos, Ep }) => {
  let acc = 0;
  return (
    <Vertical.Provider value>
      <AbsoluteFill style={{ background: "#2a1f3d" }}>
        {quadrosDe(trechos).map(([a, b], i) => {
          const de = acc;
          acc += b - a;
          return (
            <Sequence key={i} from={de} durationInFrames={b - a}>
              <Sequence from={-a}><Ep /></Sequence>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </Vertical.Provider>
  );
};
