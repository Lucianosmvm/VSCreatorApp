import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";

// Canal "COMO FUNCIONA" — piloto: motor 4 tempos em raio-X (carcaça de vidro, peças de metal, mistura brilhando).
// Loop de 12 s = 1 ciclo completo (2 voltas do virabrequim). Sem narração: título fixo, tempo atual grande embaixo,
// etiquetas que seguem as peças (projetadas com a mesma câmera do 3D).

export const MOTOR4T_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

// ── geometria ────────────────────────────────────────────────────────────
const R = 0.9;      // raio do virabrequim
const L = 2.6;      // biela
const BORE = 1.0;   // raio do cilindro
const Y_CAB = 4.25; // teto da câmara
const P_ALT = 0.9;  // altura do pistão
const pinoY = (th: number) => R * Math.cos(th) + Math.sqrt(L * L - (R * Math.sin(th)) ** 2);
const topoPistao = (th: number) => pinoY(th) + P_ALT / 2;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const rnd = (i: number) => { const s = Math.sin(i * 91.17 + 3.3) * 43758.5453; return s - Math.floor(s); };

/** Tempo do ciclo: 0 admissão, 1 compressão, 2 explosão, 3 escape; `p` = progresso dentro do tempo. */
const fase = (th: number) => { const x = ((th % (4 * PI)) + 4 * PI) % (4 * PI); const k = Math.floor(x / PI); return { k, p: (x - k * PI) / PI }; };
const levante = (p: number) => Math.sin(clamp(p) * PI) * 0.32;

// ── câmera (mesma conta no 3D e no 2D) ───────────────────────────────────
const camDe = (t: number) => {
  const a = Math.sin((t / MOTOR4T_DUR) * 2 * PI) * 0.55 + 0.35;
  const d = 16.5 + Math.sin((t / MOTOR4T_DUR) * 4 * PI) * 0.7;
  return { pos: [Math.sin(a) * d, 4.2, Math.cos(a) * d] as V3, alvo: [0, 1.7, 0] as V3, fov: 44 };
};
const projetar = (t: number, p: V3) => {
  const c = camDe(t);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 200);
  cam.position.set(...c.pos); cam.lookAt(...c.alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
};

// ── materiais ────────────────────────────────────────────────────────────
const Metal: React.FC<{ cor?: string; rug?: number }> = ({ cor = "#b8c2cc", rug = 0.32 }) => <meshStandardMaterial color={cor} metalness={0.85} roughness={rug} />;
const Vidro: React.FC<{ cor?: string; op?: number }> = ({ cor = "#9fd8ff", op = 0.13 }) => (
  <meshPhysicalMaterial color={cor} transparent opacity={op} roughness={0.08} metalness={0.1} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
);
const Aresta: React.FC<{ geo: THREE.BufferGeometry; cor?: string; op?: number }> = ({ geo, cor = "#7fd3ff", op = 0.55 }) => {
  const e = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return <lineSegments geometry={e}><lineBasicMaterial color={cor} transparent opacity={op} /></lineSegments>;
};

// ── peças ────────────────────────────────────────────────────────────────
const Bloco: React.FC = () => {
  const cil = useMemo(() => new THREE.CylinderGeometry(BORE + 0.08, BORE + 0.08, Y_CAB - 0.9, 40, 1, true), []);
  const caixa = useMemo(() => new THREE.BoxGeometry(3.0, Y_CAB - 0.9 + 0.2, 2.6), []);
  const cab = useMemo(() => new THREE.BoxGeometry(3.4, 0.9, 2.8), []);
  const carter = useMemo(() => new THREE.BoxGeometry(3.6, 2.6, 2.8), []);
  const yc = (Y_CAB + 0.9) / 2;
  return (
    <group>
      <mesh geometry={cil} position={[0, yc, 0]}><Vidro cor="#c8ecff" op={0.1} /></mesh>
      <group position={[0, yc, 0]}><Aresta geo={cil} op={0.35} /></group>
      <mesh geometry={caixa} position={[0, yc, 0]}><Vidro op={0.07} /></mesh>
      <group position={[0, yc, 0]}><Aresta geo={caixa} /></group>
      <mesh geometry={cab} position={[0, Y_CAB + 0.45, 0]}><Vidro cor="#b0c8ff" op={0.12} /></mesh>
      <group position={[0, Y_CAB + 0.45, 0]}><Aresta geo={cab} /></group>
      <mesh geometry={carter} position={[0, -0.6, 0]}><Vidro cor="#a0b8d8" op={0.06} /></mesh>
      <group position={[0, -0.6, 0]}><Aresta geo={carter} op={0.35} /></group>
    </group>
  );
};

/** Duto (admissão à esquerda, escape à direita) saindo do cabeçote. */
const Duto: React.FC<{ lado: -1 | 1 }> = ({ lado }) => {
  const curva = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(lado * 0.45, Y_CAB + 0.15, 0), new THREE.Vector3(lado * 1.0, Y_CAB + 0.55, 0),
    new THREE.Vector3(lado * 1.9, Y_CAB + 0.75, 0), new THREE.Vector3(lado * 3.2, Y_CAB + 0.8, 0)]), [lado]);
  const geo = useMemo(() => new THREE.TubeGeometry(curva, 40, 0.32, 20, false), [curva]);
  return (
    <group>
      <mesh geometry={geo}><Vidro cor={lado < 0 ? "#9fffd0" : "#ffc9a0"} op={0.16} /></mesh>
      <Aresta geo={geo} cor={lado < 0 ? "#7fffc0" : "#ffb070"} op={0.25} />
    </group>
  );
};
const pontoDuto = (lado: -1 | 1, s: number): V3 => {
  // s 0 = boca da válvula, 1 = ponta do duto
  const pts: V3[] = [[lado * 0.45, Y_CAB + 0.15, 0], [lado * 1.0, Y_CAB + 0.55, 0], [lado * 1.9, Y_CAB + 0.75, 0], [lado * 3.2, Y_CAB + 0.8, 0]];
  const x = clamp(s) * 3, i = Math.min(2, Math.floor(x)), f = x - i;
  return pts[i].map((v, j) => v + (pts[i + 1][j] - v) * f) as V3;
};

const Valvula: React.FC<{ lado: -1 | 1; lev: number }> = ({ lado, lev }) => (
  <group position={[lado * 0.45, Y_CAB - lev, 0]} rotation={[0, 0, lado * 0.12]}>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.32, 0.22, 0.08, 28]} /><Metal cor={lado < 0 ? "#d0e8d8" : "#e8d0c0"} /></mesh>
    <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.05, 0.05, 1.45, 12]} /><Metal /></mesh>
    {/* mola */}
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[0, 0.95 + i * (0.11 + lev * 0.03 * (lado === lado ? 1 : 1)) * (1 - lev * 0.5), 0]} rotation={[PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.025, 6, 20]} /><Metal cor="#ffd23f" rug={0.4} />
      </mesh>
    ))}
  </group>
);

/** Comando de válvulas: dois cames girando à metade da velocidade do virabrequim. */
const Cames: React.FC<{ th: number }> = ({ th }) => (
  <group>
    {([-1, 1] as const).map((l) => (
      <group key={l} position={[l * 0.52, Y_CAB + 1.75, 0]} rotation={[0, 0, -th / 2 + (l < 0 ? 0.6 : -0.6)]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 0.4, 24]} /><Metal cor="#9aa8b8" /></mesh>
        <mesh position={[0, 0.22, 0]}><boxGeometry args={[0.26, 0.3, 0.4]} /><Metal cor="#9aa8b8" /></mesh>
      </group>
    ))}
    <mesh position={[0, Y_CAB + 1.75, 0]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 1.4, 10]} /><Metal /></mesh>
  </group>
);

const Vela: React.FC<{ faisca: number }> = ({ faisca }) => (
  <group position={[0, Y_CAB + 0.1, 0]}>
    <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.13, 0.13, 0.9, 16]} /><meshStandardMaterial color="#f4f4f4" roughness={0.3} /></mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.16, 0.16, 0.22, 6]} /><Metal /></mesh>
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.03, 0.03, 0.18, 8]} /><Metal cor="#888" /></mesh>
    {faisca > 0 && (
      <>
        <mesh position={[0, -0.18, 0]} scale={0.6 + faisca}><sphereGeometry args={[0.12, 12, 8]} /><meshBasicMaterial color="#e6f4ff" /></mesh>
        <pointLight position={[0, -0.25, 0]} intensity={faisca * 30} distance={4} color="#bfe0ff" />
      </>
    )}
  </group>
);

const Pistao: React.FC<{ th: number }> = ({ th }) => {
  const y = pinoY(th);
  const cx = R * Math.sin(th), cy = R * Math.cos(th);
  const ang = Math.atan2(cx, y - cy); // inclinação da biela
  const comp = Math.hypot(cx, y - cy);
  return (
    <group>
      {/* pistão */}
      <group position={[0, y, 0]}>
        <mesh><cylinderGeometry args={[BORE - 0.04, BORE - 0.04, P_ALT, 40]} /><Metal cor="#c9d1d9" rug={0.25} /></mesh>
        {[0.28, 0.16, 0.04].map((dy, i) => (
          <mesh key={i} position={[0, dy, 0]}><cylinderGeometry args={[BORE - 0.02, BORE - 0.02, 0.05, 40]} /><Metal cor="#3a3f48" rug={0.5} /></mesh>
        ))}
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 1.6, 16]} /><Metal cor="#e8e8e8" /></mesh>
      </group>
      {/* biela */}
      <group position={[(cx + 0) / 2, (y + cy) / 2, 0]} rotation={[0, 0, ang]}>
        <mesh><boxGeometry args={[0.28, comp, 0.22]} /><Metal cor="#8fa0b4" /></mesh>
      </group>
      {/* virabrequim */}
      <group rotation={[0, 0, -th]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 2.6, 20]} /><Metal cor="#7f8c9a" /></mesh>
        {[-0.55, 0.55].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh position={[0, R / 2, 0]}><boxGeometry args={[0.55, R + 0.45, 0.18]} /><Metal cor="#9aa6b4" /></mesh>
            <mesh position={[0, -0.45, 0]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.85, 0.85, 0.18, 32, 1, false, PI / 2 + 0.5, PI - 1]} /><Metal cor="#6d7886" /></mesh>
          </group>
        ))}
        <mesh position={[0, R, 0]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.18, 0.18, 1.0, 16]} /><Metal cor="#e0e0e0" /></mesh>
      </group>
    </group>
  );
};

// ── gás na câmara e nos dutos ────────────────────────────────────────────
const N = 110;
const PART = Array.from({ length: N }, (_, i) => ({ r: Math.sqrt(rnd(i)) * (BORE - 0.15), a: rnd(i + 200) * 2 * PI, h: rnd(i + 400), s: 0.05 + rnd(i + 600) * 0.05 }));
const corGas = (k: number, p: number) => {
  if (k === 0) return new THREE.Color("#4dffa8");
  if (k === 1) return new THREE.Color("#4dffa8").lerp(new THREE.Color("#c8ff4d"), p);
  if (k === 2) return new THREE.Color("#fff3a0").lerp(new THREE.Color("#ff5a1f"), suave(p * 1.4));
  return new THREE.Color("#ff7a3d").lerp(new THREE.Color("#8a8a96"), suave(p * 1.5));
};
const Gas: React.FC<{ th: number; t: number }> = ({ th, t }) => {
  const { k, p } = fase(th);
  const yP = topoPistao(th);
  // quantas partículas estão na câmara
  const cheio = k === 0 ? suave(p * 1.15) : k === 3 ? 1 - suave(p * 1.1) : 1;
  const nCam = Math.round(N * cheio);
  const cor = corGas(k, p);
  const brilho = k === 2 ? 2.6 * (1 - p) + 0.6 : k === 1 ? 0.8 + p * 0.8 : 0.7;
  const treme = k === 2 ? (1 - p) * 0.08 : k === 1 ? p * 0.03 : 0;
  const fluxo = (lado: -1 | 1, ativo: boolean, cor: string) => ativo && Array.from({ length: 26 }, (_, i) => {
    const s = (((lado < 0 ? -t : t) * 0.9 + i / 26) % 1 + 1) % 1;
    const q = pontoDuto(lado, lado < 0 ? 1 - s : s);
    const j = (rnd(i + (lado < 0 ? 0 : 50)) - 0.5) * 0.35;
    return <mesh key={`${lado}${i}`} position={[q[0], q[1] + j, j]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.9} /></mesh>;
  });
  return (
    <group>
      {PART.slice(0, nCam).map((q, i) => {
        const y = yP + 0.04 + q.h * Math.max(0.05, Y_CAB - yP - 0.08);
        const jx = Math.sin(t * 40 + i) * treme, jz = Math.cos(t * 37 + i) * treme;
        return (
          <mesh key={i} position={[Math.cos(q.a) * q.r + jx, y, Math.sin(q.a) * q.r + jz]} scale={k === 2 ? 1 + (1 - p) * 0.8 : 1}>
            <sphereGeometry args={[q.s, 8, 6]} />
            <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={brilho} transparent opacity={0.9} />
          </mesh>
        );
      })}
      {fluxo(-1, k === 0, "#4dffa8")}
      {fluxo(1, k === 3, "#9a9aa6")}
      {k === 2 && <pointLight position={[0, (yP + Y_CAB) / 2, 0]} intensity={30 * (1 - p) + 4} distance={9} color="#ff8a3d" />}
      {k === 2 && p < 0.35 && (
        <mesh position={[0, (yP + Y_CAB) / 2, 0]} scale={[1, Math.max(0.1, (Y_CAB - yP) / 2), 1]}>
          <sphereGeometry args={[0.95, 24, 16]} /><meshBasicMaterial color="#ffd27a" transparent opacity={0.4 * (1 - p / 0.35)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

const thDe = (t: number) => ((t % MOTOR4T_DUR) / MOTOR4T_DUR) * 4 * PI;

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const th = thDe(t);
  const { k, p } = fase(th);
  const c = camDe(t);
  const faisca = k === 2 && p < 0.08 ? 1 - p / 0.08 : k === 1 && p > 0.97 ? (p - 0.97) / 0.03 : 0;
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[6, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.6} color="#4fd8ff" />
      <directionalLight position={[8, 2, -6]} intensity={1.2} color="#ff5fa2" />
      <Bloco />
      <Duto lado={-1} />
      <Duto lado={1} />
      <Valvula lado={-1} lev={k === 0 ? levante(p) : 0} />
      <Valvula lado={1} lev={k === 3 ? levante(p) : 0} />
      <Cames th={th} />
      <Vela faisca={faisca} />
      <Pistao th={th} />
      <Gas th={th} t={t} />
      {/* chão de grade */}
      <gridHelper args={[30, 30, "#2a3a5a", "#1a2540"]} position={[0, -1.95, 0]} />
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const FONTE = "Poppins";
const TEMPOS = [
  { n: 1, nome: "ADMISSÃO", sub: "o pistão desce e puxa ar + combustível", cor: "#4dffa8" },
  { n: 2, nome: "COMPRESSÃO", sub: "o pistão sobe e esmaga a mistura", cor: "#c8ff4d" },
  { n: 3, nome: "EXPLOSÃO", sub: "a vela solta a faísca e empurra o pistão", cor: "#ff8a3d" },
  { n: 4, nome: "ESCAPE", sub: "o pistão sobe e expulsa a fumaça", cor: "#b0b0c0" },
];

const Etiqueta: React.FC<{ t: number; p: V3; txt: string; dx: number; dy: number; cor?: string; op: number }> = ({ t, p, txt, dx, dy, cor = "#ffffff", op }) => {
  if (op <= 0) return null;
  const a = projetar(t, p);
  const larg = txt.length * 25 + 40;
  const bx0 = a.x + dx, by = a.y + dy;
  const esq = dx < 0 ? bx0 - larg : bx0;
  const bx = dx < 0 ? Math.max(30 + larg, bx0) : Math.min(W - 30 - larg, bx0);
  void esq;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
        <line x1={a.x} y1={a.y} x2={bx} y2={by} stroke={cor} strokeWidth={4} />
        <circle cx={a.x} cy={a.y} r={10} fill={cor} />
      </svg>
      <div style={{ position: "absolute", left: bx, top: by, transform: `translate(${dx < 0 ? "-100%" : "0"}, -50%)`, opacity: op,
        fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: "#0b1020", background: cor, padding: "6px 18px", borderRadius: 14, whiteSpace: "nowrap" }}>{txt}</div>
    </>
  );
};

export const ComoFuncionaMotor4T: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const th = thDe(t);
  const { k, p } = fase(th);
  const tempo = TEMPOS[k];
  const entra = suave(p / 0.12);
  const yP = topoPistao(th);
  const fadeEt = (a: number, b: number) => suave((p - a) / 0.08) * (1 - suave((p - b) / 0.08));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 44, position: [0, 3.6, 11.5], near: 0.1, far: 200 }}>
        <Cena3D t={t} />
      </ThreeCanvas>

      {/* etiquetas por tempo */}
      <Etiqueta t={t} p={[-0.45, Y_CAB - 0.1, 0]} txt="VÁLVULA DE ADMISSÃO" dx={-120} dy={-210} cor="#4dffa8" op={k === 0 ? fadeEt(0.1, 0.9) : 0} />
      <Etiqueta t={t} p={[0, yP, 0]} txt="PISTÃO" dx={-260} dy={60} cor="#ffffff" op={k === 0 ? fadeEt(0.35, 0.95) : k === 1 ? fadeEt(0.1, 0.6) : 0} />
      <Etiqueta t={t} p={[0, (yP + Y_CAB) / 2, 0]} txt="MISTURA ESMAGADA" dx={260} dy={-120} cor="#c8ff4d" op={k === 1 ? fadeEt(0.45, 0.95) : 0} />
      <Etiqueta t={t} p={[0, Y_CAB + 0.6, 0]} txt="VELA ⚡" dx={240} dy={30} cor="#bfe0ff" op={k === 1 ? fadeEt(0.75, 1.2) : k === 2 ? fadeEt(-0.2, 0.5) : 0} />
      <Etiqueta t={t} p={[0, pinoY(th) - 1.2, 0]} txt="BIELA" dx={-230} dy={-40} cor="#ffffff" op={k === 2 ? fadeEt(0.4, 0.95) : 0} />
      <Etiqueta t={t} p={[R * Math.sin(th), R * Math.cos(th), 0]} txt="VIRABREQUIM" dx={230} dy={-60} cor="#ffd23f" op={k === 2 ? fadeEt(0.5, 1.2) : k === 3 ? fadeEt(-0.2, 0.3) : 0} />
      <Etiqueta t={t} p={[0.45, Y_CAB - 0.1, 0]} txt="VÁLVULA DE ESCAPE" dx={120} dy={-230} cor="#ffb070" op={k === 3 ? fadeEt(0.2, 0.95) : 0} />

      {/* título fixo */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 66, color: "#ffffff" }}>COMO FUNCIONA O</div>
        <div style={{ fontSize: 96, color: "#ffd23f" }}>MOTOR 4 TEMPOS</div>
        <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? ⚙️</div>
      </div>

      {/* tempo atual */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra }}>
          <span style={{ width: 120, height: 120, borderRadius: 60, background: tempo.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
            display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{tempo.n}</span>
          <span style={{ fontWeight: 900, fontSize: 104, color: tempo.cor, textShadow: `0 0 40px ${tempo.cor}88` }}>{tempo.nome}</span>
        </div>
        <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>{tempo.sub}</div>
        {/* progresso do ciclo */}
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 34 }}>
          {TEMPOS.map((x, i) => (
            <div key={i} style={{ width: 170, height: 16, borderRadius: 8, background: "#ffffff22", overflow: "hidden" }}>
              <div style={{ width: `${i < k ? 100 : i === k ? p * 100 : 0}%`, height: "100%", background: x.cor }} />
            </div>
          ))}
        </div>
      </div>

      {/* clarão da explosão */}
      {k === 2 && p < 0.25 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, rgba(255,190,90,${0.22 * (1 - p / 0.25)}) 0%, rgba(255,120,40,0) 55%)` }} />}

      <div style={{ position: "absolute", left: 36, top: 40, fontFamily: FONTE, fontWeight: 800, fontSize: 30, color: "#7fd3ff", letterSpacing: 2 }}>⚙️ COMO FUNCIONA</div>

      {/* sons: puxada, explosão, escape */}
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(MOTOR4T_DUR / 2 * fps)} layout="none"><Audio src={staticFile("sfx/impacto.wav")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(MOTOR4T_DUR / 2 * fps)} layout="none"><Audio src={staticFile("sfx/fogo.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(MOTOR4T_DUR * 0.75 * fps)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
