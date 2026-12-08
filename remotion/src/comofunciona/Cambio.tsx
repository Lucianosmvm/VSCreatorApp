import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Camera } from "../imaginaso/Bloco3D";
import tlCambio from "../../public/videos/como-funciona-03-cambio-do-carro-v2-mxem4ojf/timeline.json";

// Canal "COMO FUNCIONA" #03 — câmbio manual + embreagem por dentro, estilo raio-X do #01/#02.
// Loop de 12 s: 1 MOTOR (gira as engrenagens, que giram soltas: ponto morto, roda parada) → 2 EMBREAGEM (pedal separa o
// disco do volante, o câmbio para) → 3 LUVA (desliza e prende a engrenagem da 1ª no eixo) → 4 RODA (solta o pedal, a força
// passa pela 1ª até a roda) → luva volta ao meio e tudo recomeça.

export const CAMBIO_DUR = 12;
const W = 1080, H = 1920;
const PI = Math.PI;
type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;

// ── etapas ───────────────────────────────────────────────────────────────
const ETAPAS = [
  { n: 1, nome: "MOTOR", sub: "gira as engrenagens… mas a roda não", cor: "#ff9a3c" },
  { n: 2, nome: "EMBREAGEM", sub: "o pedal separa o disco e corta a força", cor: "#7fd3ff" },
  { n: 3, nome: "ENGATE", sub: "a luva desliza e prende a 1ª marcha", cor: "#ffd23f" },
  { n: 4, nome: "RODA", sub: "solta o pedal: a força chega na roda 🚗", cor: "#4dffa8" },
];
const etapa = (t: number) => { const k = Math.min(3, Math.floor(t / 3)); return { k, p: (t - k * 3) / 3 }; };

// ── geometria ────────────────────────────────────────────────────────────
const Y2 = 1.05;              // eixo de saída (vai pra roda)
const DIST = 1.62;            // distância entre eixos
const Y1 = Y2 + DIST;         // eixo de entrada (vem do motor)
const X_VOL = -3.3;           // volante do motor
const X_G1 = 0, X_G2 = 1.4;   // 1ª e 2ª marcha
const X_LUVA0 = 0.7, CURSO = 0.36;
const X_RODA = 3.75;
// engrenagens (módulo 0,09): 1ª = 10 x 26 dentes, 2ª = 16 x 20 dentes
const G1A = { n: 10, r: 0.45 }, G1B = { n: 26, r: 1.17 };
const G2A = { n: 16, r: 0.72 }, G2B = { n: 20, r: 0.9 };

// ── tempo: embreagem, luva e giros ───────────────────────────────────────
const W_MOTOR = (2 * PI * 8) / 12;     // 8 voltas em 12 s: o volante fecha o loop
const separa = (t: number) => suave(lin(t, 3.2, 3.8)) * (1 - suave(lin(t, 9.0, 9.6)));
const luva = (t: number) => suave(lin(t, 6.5, 7.9)) * (1 - suave(lin(t, 11.2, 11.9)));
const wEntrada = (t: number) => W_MOTOR * (1 - suave(lin(t, 3.4, 5.4)) * (1 - suave(lin(t, 9.3, 10.2))));
const trava = (t: number) => clamp((luva(t) - 0.6) / 0.4);
const wSaida = (t: number) => -wEntrada(t) * (G1A.n / G1B.n) * trava(t);

/** Integra a velocidade e corrige no último segundo para o ângulo final cair num múltiplo do período (loop sem pulo). */
const integrar = (w: (t: number) => number, periodo: number, corr0: number) => {
  const N = 12 * 240, dt = 12 / N, acc = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) acc[i + 1] = acc[i] + w((i + 0.5) * dt) * dt;
  const fim = acc[N], alvo = Math.round(fim / periodo) * periodo;
  return (t: number) => {
    const x = clamp(t / 12) * N, i = Math.floor(x), f = x - i;
    const a = acc[i] + (acc[Math.min(N, i + 1)] - acc[i]) * f;
    return a + (alvo - fim) * suave(lin(t, corr0, 12));
  };
};
const angEntrada = integrar(wEntrada, PI, 10.6);        // π serve para 10, 16 dentes e 6 pastilhas
const angSaida = integrar(wSaida, PI / 3, 11.0);         // roda e luva com 6 raios/dentes

// ── câmera com quadros-chave (o último volta ao primeiro: loop) ──────────
type Q = { t: number; pos: V3; alvo: V3 };
const LARGO: Q = { t: 0, pos: [10.6, 8.6, 12.6], alvo: [0.2, 1.7, 0] };
const QUADROS: Q[] = [
  LARGO, { ...LARGO, t: 0.8 },
  { t: 2.4, pos: [7.6, 5.8, 9.6], alvo: [1.3, 1.7, 0] },
  { t: 3.3, pos: [1.0, 4.2, 8.0], alvo: [-2.9, 1.8, 0.4] },
  { t: 5.7, pos: [0.7, 4.0, 7.6], alvo: [-3.0, 1.8, 0.4] },
  { t: 6.4, pos: [5.0, 5.0, 7.2], alvo: [0.4, 1.5, 0] },
  { t: 8.6, pos: [4.7, 4.7, 6.8], alvo: [0.4, 1.5, 0] },
  { t: 9.6, pos: [6.2, 5.2, 10.2], alvo: [1.6, 1.6, 0] },
  { t: 10.9, pos: [6.6, 5.6, 11.4], alvo: [1.2, 1.7, 0] },
  { ...LARGO, t: 12 },
];
const camDe = (t: number, QS: Q[] = QUADROS) => {
  const i = Math.max(0, QS.findIndex((q, j) => j < QS.length - 1 && t >= q.t && t < QS[j + 1].t));
  const a = QS[i], b = QS[Math.min(QS.length - 1, i + 1)];
  const k = suave(lin(t, a.t, b.t));
  return { pos: lerp3(a.pos, b.pos, k), alvo: lerp3(a.alvo, b.alvo, k), fov: 46 };
};
const projetar = (t: number, p: V3, QS: Q[] = QUADROS) => {
  const c = camDe(t, QS);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 200);
  cam.position.set(...c.pos); cam.lookAt(...c.alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, atras: v.z > 1 };
};

// ── materiais ────────────────────────────────────────────────────────────
const Metal: React.FC<{ cor?: string; rug?: number; em?: string; emi?: number }> = ({ cor = "#b8c2cc", rug = 0.32, em = "#000000", emi = 0 }) =>
  <meshStandardMaterial color={cor} metalness={0.85} roughness={rug} emissive={em} emissiveIntensity={emi} />;
const Vidro: React.FC<{ cor?: string; op?: number }> = ({ cor = "#9fd8ff", op = 0.1 }) => (
  <meshPhysicalMaterial color={cor} transparent opacity={op} roughness={0.08} metalness={0.1} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
);
const Aresta: React.FC<{ geo: THREE.BufferGeometry; cor?: string; op?: number }> = ({ geo, cor = "#7fd3ff", op = 0.5 }) => {
  const e = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return <lineSegments geometry={e}><lineBasicMaterial color={cor} transparent opacity={op} /></lineSegments>;
};
const Brilho: React.FC<{ cor: string; forca?: number; op?: number }> = ({ cor, forca = 1, op = 1 }) => (
  <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={forca} transparent={op < 1} opacity={op} />
);

/** Engrenagem de dentes retos com eixo em X. Dente 0 no ângulo 0 (rotation.x soma ao ângulo). */
const geoEngrenagem = (r: number, n: number, larg: number, furo = 0.14) => {
  const s = new THREE.Shape(), ext = 0.075;
  const pts: [number, number][] = [];
  for (let j = 0; j < n; j++) {
    for (const [f, rr] of [[-0.18, r + ext], [0.18, r + ext], [0.32, r - ext], [0.68, r - ext]] as [number, number][]) {
      const a = ((j + f) / n) * 2 * PI;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
  }
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, furo, 0, 2 * PI, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: larg, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -larg / 2);
  g.rotateY(PI / 2);
  return g;
};
const Engrenagem: React.FC<{ x: number; y: number; r: number; n: number; ang: number; cor: string; brilho?: number; larg?: number }> =
  ({ x, y, r, n, ang, cor, brilho = 0, larg = 0.4 }) => {
    const geo = useMemo(() => geoEngrenagem(r, n, larg), [r, n, larg]);
    return (
      <group position={[x, y, 0]} rotation={[ang, 0, 0]}>
        <mesh geometry={geo}><Metal cor={cor} rug={0.28} em={cor} emi={brilho * 0.5} /></mesh>
        {/* furos de alívio para ver o giro */}
        {r > 0.6 && Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * 2 * PI, rr = r * 0.55;
          return <mesh key={i} position={[0, Math.sin(a) * rr, -Math.cos(a) * rr]} rotation={[0, 0, PI / 2]}>
            <cylinderGeometry args={[r * 0.14, r * 0.14, larg + 0.02, 14]} /><meshStandardMaterial color="#0b1020" /></mesh>;
        })}
      </group>
    );
  };

const Eixo: React.FC<{ x0: number; x1: number; y: number; ang: number; cor?: string; r?: number }> = ({ x0, x1, y, ang, cor = "#c8d0da", r = 0.12 }) => (
  <group position={[(x0 + x1) / 2, y, 0]} rotation={[ang, 0, 0]}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[r, r, x1 - x0, 18]} /><Metal cor={cor} /></mesh>
    {/* risco no eixo para ver se gira */}
    <mesh position={[0, r, 0]}><boxGeometry args={[x1 - x0, 0.03, 0.05]} /><Brilho cor="#ff9a3c" forca={0.6} /></mesh>
  </group>
);

/** Volante do motor + platô + disco de embreagem. `sep` 0..1 = pedal apertado (disco solto). */
const Embreagem: React.FC<{ angM: number; angE: number; sep: number; brilho: number }> = ({ angM, angE, sep, brilho }) => {
  const geoVol = useMemo(() => geoEngrenagem(1.3, 48, 0.24, 0.2), []);
  const xDisco = X_VOL + 0.2 + 0.13 * sep, xPlato = X_VOL + 0.36 + 0.34 * sep;
  return (
    <group>
      {/* virabrequim saindo do motor */}
      <Eixo x0={X_VOL - 1.1} x1={X_VOL} y={Y1} ang={angM} cor="#9aa4b0" r={0.2} />
      <group position={[X_VOL, Y1, 0]} rotation={[angM, 0, 0]}>
        <mesh geometry={geoVol}><Metal cor="#7d8794" rug={0.35} em="#ff9a3c" emi={brilho * 0.25} /></mesh>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[1.18, 1.18, 0.24, 40]} /><Metal cor="#8d97a4" /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0.13, Math.sin(i * 2.1) * 0.75, -Math.cos(i * 2.1) * 0.75]}><boxGeometry args={[0.03, 0.28, 0.28]} /><Brilho cor="#ff9a3c" forca={0.8} /></mesh>)}
      </group>
      {/* disco: preso no eixo de entrada, com pastilhas de atrito */}
      <group position={[xDisco, Y1, 0]} rotation={[angE, 0, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[1.02, 1.02, 0.05, 40]} /><Metal cor="#a9b3bf" /></mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * 2 * PI;
          return <mesh key={i} position={[0, Math.sin(a) * 0.82, -Math.cos(a) * 0.82]} rotation={[a, 0, 0]}>
            <boxGeometry args={[0.12, 0.34, 0.5]} /><meshStandardMaterial color="#8a5a32" roughness={0.9} emissive="#ff7a2a" emissiveIntensity={brilho * 0.6} /></mesh>;
        })}
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.2, 20]} /><Metal cor="#d8dee6" /></mesh>
      </group>
      {/* platô: gira com o motor e aperta o disco contra o volante */}
      <group position={[xPlato, Y1, 0]} rotation={[angM, 0, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[1.12, 1.12, 0.14, 40, 1, false]} /><Metal cor="#c0c8d2" rug={0.22} /></mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * PI;
          return <mesh key={i} position={[0.12, Math.sin(a) * 0.5, -Math.cos(a) * 0.5]} rotation={[a, 0, 0]}><boxGeometry args={[0.04, 0.5, 0.12]} /><Metal cor="#e2e8ee" /></mesh>;
        })}
      </group>
      {/* rolamento que empurra o platô */}
      <mesh position={[xPlato + 0.28, Y1, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.32, 0.32, 0.18, 24]} /><Metal cor="#e8b84a" /></mesh>
    </group>
  );
};

/** Pedal da embreagem com haste até o garfo do rolamento. */
const Pedal: React.FC<{ sep: number }> = ({ sep }) => {
  const a = 0.38 * sep;
  return (
    <group position={[X_VOL + 0.9, Y1 - 0.4, 2.0]} rotation={[a, 0, 0]}>
      <mesh position={[0, -0.85, 0.2]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.1, 1.8, 0.1]} /><Metal cor="#9aa4b0" /></mesh>
      <mesh position={[0, -1.75, 0.45]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.6, 0.12, 0.42]} /><meshStandardMaterial color="#2a2a33" roughness={0.6} emissive="#7fd3ff" emissiveIntensity={sep * 0.5} /></mesh>
      <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.3, 12]} /><Metal cor="#d0d6de" /></mesh>
    </group>
  );
};

/** Luva de engate: gira com o eixo de saída e desliza até a 1ª. */
const Luva: React.FC<{ x: number; ang: number; brilho: number }> = ({ x, ang, brilho }) => (
  <group position={[x, Y2, 0]} rotation={[ang, 0, 0]}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.42, 0.42, 0.3, 32]} /><Metal cor="#ffd23f" rug={0.25} em="#ffd23f" emi={0.15 + brilho * 0.6} /></mesh>
    <mesh rotation={[0, PI / 2, 0]}><torusGeometry args={[0.42, 0.05, 8, 32]} /><Metal cor="#b89420" /></mesh>
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * 2 * PI;
      return <mesh key={i} position={[-0.2, Math.sin(a) * 0.3, -Math.cos(a) * 0.3]}><boxGeometry args={[0.12, 0.1, 0.1]} /><Metal cor="#ffd23f" /></mesh>;
    })}
  </group>
);
/** Dentes de engate na lateral da engrenagem da 1ª (onde a luva encaixa). */
const DentesEngate: React.FC<{ ang: number }> = ({ ang }) => (
  <group position={[X_G1 + 0.24, Y2, 0]} rotation={[ang, 0, 0]}>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.36, 0.36, 0.08, 24]} /><Metal cor="#d8b04a" /></mesh>
    {Array.from({ length: 6 }, (_, i) => {
      const a = ((i + 0.5) / 6) * 2 * PI;
      return <mesh key={i} position={[0.08, Math.sin(a) * 0.3, -Math.cos(a) * 0.3]}><boxGeometry args={[0.1, 0.1, 0.1]} /><Metal cor="#d8b04a" /></mesh>;
    })}
  </group>
);

/** Garfo + trilho + alavanca de câmbio: a alavanca gira no pivô e empurra a luva. */
const Alavanca: React.FC<{ xLuva: number }> = ({ xLuva }) => {
  const PIVO: V3 = [X_LUVA0, 4.05, -1.45];
  const baixo: V3 = [xLuva, Y2 + 0.2, -1.45];
  const dx = baixo[0] - PIVO[0], dy = PIVO[1] - baixo[1];
  const ang = Math.atan2(dx, dy);
  const topo: V3 = [PIVO[0] - Math.sin(ang) * 1.35, PIVO[1] + Math.cos(ang) * 1.35, PIVO[2]];
  const comp = Math.hypot(topo[0] - baixo[0], topo[1] - baixo[1]);
  const meio = lerp3(baixo, topo, 0.5);
  return (
    <group>
      {/* garfo abraçando a luva */}
      <mesh position={[xLuva, Y2, -0.96]}><boxGeometry args={[0.1, 0.16, 0.98]} /><Metal cor="#9aa4b0" /></mesh>
      <mesh position={[xLuva, Y2, -0.47]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.5, 0.05, 8, 24, PI]} /><Metal cor="#9aa4b0" /></mesh>
      {/* trilho */}
      <mesh position={[xLuva, Y2 + 0.2, -1.45]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.07, 0.07, 1.6, 12]} /><Metal cor="#c8d0da" /></mesh>
      {/* alavanca */}
      <mesh position={meio} rotation={[0, 0, -ang]}><cylinderGeometry args={[0.07, 0.07, comp, 12]} /><Metal cor="#2e333b" /></mesh>
      <mesh position={PIVO}><sphereGeometry args={[0.18, 16, 12]} /><Metal cor="#5a6270" /></mesh>
      <mesh position={topo}><sphereGeometry args={[0.32, 20, 14]} /><meshStandardMaterial color="#16161c" roughness={0.3} /></mesh>
    </group>
  );
};

const Roda: React.FC<{ ang: number; brilho: number }> = ({ ang, brilho }) => (
  <group position={[X_RODA, Y2, 0]} rotation={[ang, 0, 0]}>
    <mesh rotation={[0, PI / 2, 0]}><torusGeometry args={[0.78, 0.24, 16, 48]} /><meshStandardMaterial color="#1c1c22" roughness={0.85} /></mesh>
    <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.58, 0.58, 0.18, 36]} /><Metal cor="#c8d0da" em="#4dffa8" emi={brilho * 0.4} /></mesh>
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * 2 * PI;
      return <mesh key={i} position={[0.1, Math.sin(a) * 0.32, -Math.cos(a) * 0.32]} rotation={[a, 0, 0]}><boxGeometry args={[0.05, 0.42, 0.14]} /><Brilho cor="#4dffa8" forca={0.4 + brilho} /></mesh>;
    })}
  </group>
);

const Carcaca: React.FC = () => {
  const geoCx = useMemo(() => new THREE.BoxGeometry(2.9, 3.6, 3.3), []);
  const geoSino = useMemo(() => { const g = new THREE.CylinderGeometry(1.5, 1.75, 1.3, 32, 1, true); g.rotateZ(PI / 2); return g; }, []);
  return (
    <>
      <group position={[0.7, 2.0, -0.05]}>
        <mesh geometry={geoCx}><Vidro op={0.07} /></mesh>
        <Aresta geo={geoCx} />
      </group>
      <group position={[X_VOL + 0.55, Y1, 0]}>
        <mesh geometry={geoSino}><Vidro op={0.06} /></mesh>
        <Aresta geo={geoSino} op={0.3} />
      </group>
    </>
  );
};

/** Partículas de "força" correndo por uma trilha 3D. */
const naTrilha = (pts: V3[], s: number): V3 => {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1], b[2] - pts[i][2]));
  let d = clamp(s) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return lerp3(pts[i], pts[i + 1], clamp(d / seg[i])); d -= seg[i]; }
  return pts[pts.length - 1];
};
const Forca: React.FC<{ pts: V3[]; t: number; ativo: number; cor: string; vel?: number; n?: number }> = ({ pts, t, ativo, cor, vel = 0.45, n = 12 }) => {
  if (ativo <= 0) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = ((t * vel + i / n) % 1);
        return <mesh key={i} position={naTrilha(pts, s)}><sphereGeometry args={[0.08, 10, 8]} /><Brilho cor={cor} forca={2.4} op={ativo * Math.min(1, s * 8)} /></mesh>;
      })}
    </>
  );
};
const Z_F = 0.62; // partículas na frente dos eixos
const TRILHA_SOLTA: V3[] = [[X_VOL - 1.0, Y1, Z_F], [X_G1, Y1, Z_F], [X_G2, Y1, Z_F]];
const TRILHA_RODA: V3[] = [[X_VOL - 1.0, Y1, Z_F], [X_G1, Y1, Z_F], [X_G1, Y1 - G1A.r, Z_F + 0.7], [X_G1, Y2 + 0.4, Z_F + 0.7], [X_G1 + 0.4, Y2, Z_F], [X_RODA, Y2, Z_F]];

const Cena3D: React.FC<{ t: number; QS?: Q[]; tremor?: number }> = ({ t, QS = QUADROS, tremor = 0 }) => {
  const { k } = etapa(t);
  const c0 = camDe(t, QS);
  const c = tremor > 0 ? { ...c0, pos: c0.pos.map((v, i) => v + Math.sin(t * 900 + i * 2) * 0.12 * tremor) as V3 } : c0;
  const sep = separa(t);
  const aE = angEntrada(t), aS = angSaida(t), aM = W_MOTOR * t;
  const aG1B = -aE * (G1A.n / G1B.n) + PI / 2 - PI / G1B.n;
  const aG2B = -aE * (G2A.n / G2B.n) + PI / 2 - PI / G2B.n;
  const xL = X_LUVA0 - CURSO * luva(t);
  const engate = k === 2 ? suave(lin(t, 7.6, 8.0)) * (1 - lin(t, 8.0, 9.0)) : 0;
  const rodaBrilho = k === 3 ? trava(t) * suave(lin(t, 9.4, 10)) : 0;
  return (
    <>
      <Camera pos={c.pos} alvo={c.alvo} fov={c.fov} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe0ff", "#1a2030", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.4} />
      <directionalLight position={[-8, 4, -6]} intensity={1.4} color="#4fd8ff" />
      <directionalLight position={[8, 3, -6]} intensity={1.1} color="#ff5fa2" />
      <Carcaca />
      <Embreagem angM={aM} angE={aE} sep={sep} brilho={k === 0 || (k === 3 && t > 9.4) ? 1 - sep : 0} />
      <Pedal sep={sep} />
      {/* eixo de entrada com as engrenagens fixas */}
      <Eixo x0={X_VOL + 0.1} x1={X_G2 + 0.5} y={Y1} ang={aE} />
      <Engrenagem x={X_G1} y={Y1} r={G1A.r} n={G1A.n} ang={aE - PI / 2} cor="#ff9a3c" />
      <Engrenagem x={X_G2} y={Y1} r={G2A.r} n={G2A.n} ang={aE - PI / 2} cor="#9fb4c8" />
      {/* eixo de saída com as engrenagens soltas */}
      <Eixo x0={X_G1 - 0.45} x1={X_RODA} y={Y2} ang={aS} />
      <Engrenagem x={X_G1} y={Y2} r={G1B.r} n={G1B.n} ang={aG1B} cor="#ffb35c" brilho={engate + rodaBrilho * 0.6} />
      <DentesEngate ang={aG1B} />
      <Engrenagem x={X_G2} y={Y2} r={G2B.r} n={G2B.n} ang={aG2B} cor="#9fb4c8" />
      <Luva x={xL} ang={aS} brilho={engate} />
      <Alavanca xLuva={xL} />
      <Roda ang={aS} brilho={rodaBrilho} />
      <Forca pts={TRILHA_SOLTA} t={t} ativo={k === 0 ? 1 : k === 1 ? 1 - suave(lin(t, 3.3, 3.8)) : 0} cor="#ff9a3c" />
      <Forca pts={TRILHA_RODA} t={t} ativo={k === 3 && t > 9.5 ? (1 - suave(lin(t, 11.1, 11.6))) : 0} cor="#4dffa8" vel={0.4} n={16} />
      {engate > 0 && <pointLight position={[X_G1 + 0.35, Y2 + 0.4, 0.9]} intensity={engate * 10} distance={3} color="#ffd23f" />}
      {rodaBrilho > 0 && <pointLight position={[X_RODA, Y2 + 0.6, 1.2]} intensity={rodaBrilho * 6} distance={4} color="#4dffa8" />}
      <gridHelper args={[30, 30, "#2a3a5a", "#1a2540"]} position={[0, -0.2, 0]} />
    </>
  );
};

// ── camada 2D ────────────────────────────────────────────────────────────
const FONTE = "Poppins";
const Etiqueta: React.FC<{ t: number; p: V3; txt: string; dx: number; dy: number; cor?: string; op: number; QS?: Q[] }> = ({ t, p, txt, dx, dy, cor = "#ffffff", op, QS = QUADROS }) => {
  if (op <= 0) return null;
  const a = projetar(t, p, QS);
  if (a.atras) return null;
  const larg = txt.length * 25 + 40;
  const bx = dx < 0 ? Math.max(30 + larg, a.x + dx) : Math.min(W - 30 - larg, a.x + dx);
  const by = Math.min(1380, Math.max(380, a.y + dy));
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

/** Um quadro do vídeo no tempo de animação `t` (0..12). `fala` troca a frase da etapa pela legenda da narração. */
type Et = { p: V3; txt: string; dx: number; dy: number; cor: string; a: number; b: number };
const etiquetasPadrao = (xL: number, sep: number): Et[] => [
  { p: [X_VOL, Y1 + 1.3, 0], txt: "MOTOR", dx: -120, dy: -170, cor: "#ff9a3c", a: 0.4, b: 1.9 },
  { p: [X_G2, Y2 - 0.9, 0.3], txt: "GIRAM SOLTAS", dx: 140, dy: 190, cor: "#ffffff", a: 1.4, b: 2.9 },
  { p: [X_RODA, Y2 + 1.0, 0], txt: "RODA PARADA ✋", dx: -60, dy: -260, cor: "#ff6a6a", a: 1.8, b: 2.9 },
  { p: [X_VOL + 0.2 + 0.13 * sep, Y1 + 0.9, 0.3], txt: "DISCO", dx: 160, dy: -200, cor: "#7fd3ff", a: 3.6, b: 5.8 },
  { p: [X_VOL + 0.9, Y1 - 2.0, 2.4], txt: "PEDAL APERTADO 🦶", dx: 120, dy: 170, cor: "#7fd3ff", a: 3.9, b: 5.8 },
  { p: [xL, Y2 + 0.42, 0], txt: "LUVA DE ENGATE", dx: 150, dy: -230, cor: "#ffd23f", a: 6.5, b: 8.8 },
  { p: [X_G1, Y2 - 1.1, 0.3], txt: "1ª MARCHA", dx: -140, dy: 200, cor: "#ffb35c", a: 7.6, b: 8.8 },
  { p: [X_RODA, Y2 + 1.0, 0], txt: "RODA GIRANDO ✅", dx: -80, dy: -260, cor: "#4dffa8", a: 9.8, b: 11.2 },
];

const Quadro: React.FC<{ t: number; fala?: React.ReactNode; painel?: number; audio?: React.ReactNode; QS?: Q[]; tremor?: number;
  etiquetas?: (xL: number, sep: number) => Et[]; extra2D?: React.ReactNode }> =
  ({ t, fala, painel = 1, audio, QS = QUADROS, tremor = 0, etiquetas = etiquetasPadrao, extra2D }) => {
  const { k, p } = etapa(t);
  const e = ETAPAS[k];
  const entra = suave(p / 0.12);
  const janela = (a: number, b: number) => suave((t - a) / 0.25) * (1 - suave((t - b) / 0.25));
  const rapido = k === 3 && p > 0.5;
  const xL = X_LUVA0 - CURSO * luva(t);
  const sep = separa(t);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1c2a4a 0%, #0b1020 70%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 46, position: LARGO.pos, near: 0.1, far: 200 }}>
        <Cena3D t={t} QS={QS} tremor={tremor} />
      </ThreeCanvas>

      {etiquetas(xL, sep).map((e, i) => <Etiqueta key={i} t={t} QS={QS} p={e.p} txt={e.txt} dx={e.dx} dy={e.dy} cor={e.cor} op={janela(e.a, e.b)} />)}

      {/* título fixo */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 66, color: "#ffffff" }}>COMO FUNCIONA O</div>
        <div style={{ fontSize: 96, color: "#ffd23f" }}>CÂMBIO DO CARRO</div>
        <div style={{ fontSize: 66, color: "#ffffff" }}>POR DENTRO? ⚙️</div>
      </div>

      {/* etapa atual */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FONTE }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 22, transform: `scale(${0.8 + 0.2 * entra})`, opacity: entra * painel }}>
          <span style={{ width: 120, height: 120, borderRadius: 60, background: e.cor, color: "#0b1020", fontWeight: 900, fontSize: 80,
            display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{e.n}</span>
          <span style={{ fontWeight: 900, fontSize: e.nome.length > 9 ? 88 : 104, color: e.cor, textShadow: `0 0 40px ${e.cor}88` }}>{e.nome}</span>
        </div>
        <div style={{ marginTop: 18, fontWeight: 700, fontSize: 44, color: "#e6eeff", opacity: entra }}>
          {fala ?? (rapido ? "na 1ª marcha, a força fica até 3,5x maior 💪" : e.sub)}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 34, opacity: painel }}>
          {ETAPAS.map((x, i) => (
            <div key={i} style={{ width: 170, height: 16, borderRadius: 8, background: "#ffffff22", overflow: "hidden" }}>
              <div style={{ width: `${i < k ? 100 : i === k ? p * 100 : 0}%`, height: "100%", background: x.cor }} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: 36, top: 40, fontFamily: FONTE, fontWeight: 800, fontSize: 30, color: "#7fd3ff", letterSpacing: 2 }}>⚙️ COMO FUNCIONA</div>

      {extra2D}
      {audio}
    </AbsoluteFill>
  );
};

export const ComoFuncionaCambio: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Quadro t={f / fps} audio={<>
      <Audio src={staticFile("sfx/motor-cambio.wav")} volume={0.55} />
      <Sequence from={Math.round(3.2 * fps)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(7.75 * fps)} layout="none"><Audio src={staticFile("sfx/martelo.wav")} volume={0.45} /></Sequence>
      <Sequence from={Math.round(9.0 * fps)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} /></Sequence>
    </>} />
  );
};

// ── versão narrada (~47 s, voz do canal, ElevenLabs v4): a animação de 12 s estica para seguir as 9 falas ──────
const PASTA_N = "videos/como-funciona-03-cambio-do-carro-v2-mxem4ojf/";
const VEL = 1.1, INI = 0.25, CAUDA = 0.6;
type Fala = { inicio: number; dur: number; audio: string; palavras: { w: string; t: number }[] };
const FALAS = (tlCambio as unknown as { cenas: Fala[] }).cenas;
const SV = FALAS.map((c) => INI + c.inicio / VEL); // início de cada fala no vídeo
const ult = FALAS[FALAS.length - 1];
export const CAMBIO_NARRADO_DUR = INI + (ult.inicio + ult.dur) / VEL + CAUDA;
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
/** Momento (no vídeo) em que a palavra é dita na fala i. */
const em = (i: number, w: string) => SV[i] + (FALAS[i].palavras.find((p) => norm(p.w) === w)?.t ?? 0) / VEL;
// [tempo da animação, tempo do vídeo]: cada evento da máquina cai na palavra certa
const MAPA: [number, number][] = [
  [0, 0], [0.8, SV[1]], [1.4, SV[2]], [2.2, SV[3]], [3.0, SV[4]],
  [3.2, em(4, "pisa")], [3.8, em(4, "solta")], [6.0, SV[5]], [6.5, em(5, "empurra")], [7.9, em(5, "marcha")],
  [9.0, SV[6]], [9.6, em(6, "novo")], [10.2, em(6, "chega")], [10.4, SV[7]], [11.0, SV[8]], [12, CAMBIO_NARRADO_DUR],
];
const mapa = (x: number, de: number[], para: number[]) => {
  let i = 0;
  while (i < de.length - 2 && x >= de[i + 1]) i++;
  return para[i] + (para[i + 1] - para[i]) * clamp((x - de[i]) / (de[i + 1] - de[i]));
};
const MA = MAPA.map((m) => m[0]), MV = MAPA.map((m) => m[1]);
const animDe = (tv: number) => mapa(tv, MV, MA);
const videoDe = (ta: number) => mapa(ta, MA, MV);
const T_MORRE = em(8, "morre");

// câmera própria (no tempo da animação): 3 closes na etapa 1 e close na relação de engrenagens
const QUADROS_N: Q[] = [
  LARGO,
  { t: 0.78, pos: [9.4, 7.7, 11.2], alvo: [0.2, 1.8, 0] },
  { t: 1.0, pos: [1.6, 4.4, 6.4], alvo: [-3.1, 2.4, 0] },
  { t: 1.36, pos: [1.3, 4.2, 6.1], alvo: [-3.1, 2.4, 0] },
  { t: 1.6, pos: [7.6, 5.8, 9.6], alvo: [1.3, 1.7, 0] },
  { t: 2.15, pos: [7.3, 5.6, 9.2], alvo: [1.3, 1.7, 0] },
  { t: 2.4, pos: [5.8, 4.0, 7.6], alvo: [0.9, 1.3, 0] },
  { t: 2.95, pos: [5.5, 3.8, 7.2], alvo: [0.9, 1.3, 0] },
  { t: 3.3, pos: [1.0, 4.2, 8.0], alvo: [-2.9, 1.8, 0.4] },
  { t: 5.7, pos: [0.7, 4.0, 7.6], alvo: [-3.0, 1.8, 0.4] },
  { t: 6.4, pos: [5.0, 5.0, 7.2], alvo: [0.4, 1.5, 0] },
  { t: 8.6, pos: [4.7, 4.7, 6.8], alvo: [0.4, 1.5, 0] },
  { t: 9.5, pos: [6.2, 5.2, 10.2], alvo: [1.6, 1.6, 0] },
  { t: 10.35, pos: [6.6, 5.6, 11.0], alvo: [1.4, 1.7, 0] },
  { t: 10.55, pos: [4.4, 3.4, 7.6], alvo: [0.3, 1.35, 0] },
  { t: 10.98, pos: [4.1, 3.2, 7.2], alvo: [0.3, 1.35, 0] },
  { ...LARGO, t: 11.8 },
  { ...LARGO, t: 12 },
];
const etiquetasN = (xL: number, sep: number): Et[] => [
  { p: [X_VOL, Y1 + 1.3, 0], txt: "MOTOR", dx: 120, dy: -200, cor: "#ff9a3c", a: 0.9, b: 1.4 },
  { p: [X_G2, Y1 + 0.8, 0], txt: "ENGRENAGENS", dx: -140, dy: -200, cor: "#ff9a3c", a: 1.5, b: 2.2 },
  { p: [X_RODA, Y2 + 1.0, 0], txt: "RODA PARADA ✋", dx: -60, dy: -260, cor: "#ff6a6a", a: 1.9, b: 2.25 },
  { p: [X_G2, Y2 - 0.9, 0.3], txt: "GIRAM SOLTAS", dx: 120, dy: 190, cor: "#ffffff", a: 2.3, b: 2.98 },
  { p: [xL, Y2 + 0.42, 0], txt: "PONTO MORTO", dx: 140, dy: -230, cor: "#ffd23f", a: 2.78, b: 2.98 },
  { p: [X_VOL + 0.2 + 0.13 * sep, Y1 + 0.9, 0.3], txt: "DISCO", dx: 160, dy: -200, cor: "#7fd3ff", a: 3.5, b: 5.8 },
  { p: [X_VOL + 0.9, Y1 - 2.0, 2.4], txt: "PEDAL APERTADO 🦶", dx: 120, dy: 170, cor: "#7fd3ff", a: 3.25, b: 5.8 },
  { p: [xL, Y2 + 0.42, 0], txt: "LUVA DE ENGATE", dx: 150, dy: -230, cor: "#ffd23f", a: 6.35, b: 8.8 },
  { p: [X_G1, Y2 - 1.1, 0.3], txt: "1ª MARCHA", dx: -140, dy: 200, cor: "#ffb35c", a: 7.6, b: 8.8 },
  { p: [X_RODA, Y2 + 1.0, 0], txt: "RODA GIRANDO ✅", dx: -80, dy: -260, cor: "#4dffa8", a: 10.05, b: 10.4 },
  { p: [X_G1, Y1 + 0.5, 0.2], txt: "PEQUENA · 10 DENTES", dx: 120, dy: -190, cor: "#ff9a3c", a: 10.5, b: 11.0 },
  { p: [X_G1, Y2 - 1.2, 0.3], txt: "GRANDE · 26 DENTES", dx: 120, dy: 190, cor: "#ffb35c", a: 10.6, b: 11.0 },
];

/** Palavras da fala com o tempo no vídeo, em pedaços de até 7 palavras; "três vezes e meia" vira "3,5x". */
const PEDACOS = FALAS.map((c, i) => {
  const ws = c.palavras.map((p) => ({ w: p.w, t: SV[i] + p.t / VEL }));
  const out: { w: string; t: number }[] = [];
  for (let j = 0; j < ws.length; j++) {
    if (norm(ws[j].w) === "tres" && ws[j + 3] && norm(ws[j + 3].w) === "meia") { out.push({ w: "3,5x", t: ws[j].t }); j += 3; }
    else out.push(ws[j]);
  }
  const ped: { w: string; t: number }[][] = [[]];
  out.forEach((w) => {
    const cur = ped[ped.length - 1];
    cur.push(w);
    if (cur.length >= 7 || (cur.length >= 3 && /[.,:…?!]$/.test(w.w))) ped.push([]);
  });
  return ped.filter((x) => x.length);
});
const LegendaFala: React.FC<{ tv: number }> = ({ tv }) => {
  let i = 0;
  while (i < SV.length - 1 && tv >= SV[i + 1]) i++;
  const ps = PEDACOS[i];
  let k = 0;
  while (k < ps.length - 1 && tv >= ps[k + 1][0].t) k++;
  const ws = ps[k];
  let atual = -1;
  ws.forEach((w, j) => { if (tv >= w.t) atual = j; });
  return (
    <div style={{ maxWidth: 980, margin: "0 auto", fontSize: 54, fontWeight: 900, lineHeight: 1.18 }}>
      {ws.map((w, j) => {
        const morte = norm(w.w) === "morre" && j <= atual;
        const cor = morte ? "#ff4a4a" : j === atual ? "#ffd23f" : j < atual ? "#ffffff" : "#ffffff88";
        return <span key={j} style={{ color: cor, textShadow: j === atual ? `0 0 24px ${cor}88` : "none" }}>{w.w}{" "}</span>;
      })}
    </div>
  );
};

export const ComoFuncionaCambioNarrado: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tv = f / fps;
  const tremor = tv >= T_MORRE ? suave((tv - T_MORRE) / 0.08) * (1 - lin(tv, T_MORRE + 0.35, T_MORRE + 0.7)) : 0;
  const sfx = (tvSom: number) => Math.max(0, Math.round(tvSom * fps));
  return (
    <Quadro t={animDe(tv)} QS={QUADROS_N} etiquetas={etiquetasN} tremor={tremor}
      fala={<LegendaFala tv={tv} />} painel={suave((tv - SV[1] + 0.1) / 0.3)}
      extra2D={tremor > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 35%, #ff2a2a 100%)", opacity: 0.55 * tremor }} /> : null}
      audio={<>
        {FALAS.map((c, i) => (
          <Sequence key={i} from={Math.round(SV[i] * fps)} layout="none"><Audio src={staticFile(PASTA_N + c.audio)} playbackRate={VEL} /></Sequence>
        ))}
        <Audio src={staticFile("sfx/motor-cambio-narrado.wav")} volume={0.26} />
        <Sequence from={sfx(videoDe(3.2))} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
        <Sequence from={sfx(em(5, "clac"))} layout="none"><Audio src={staticFile("sfx/martelo.wav")} volume={0.45} /></Sequence>
        <Sequence from={sfx(videoDe(9.0))} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} /></Sequence>
        <Sequence from={sfx(T_MORRE)} layout="none"><Audio src={staticFile("sfx/impacto.wav")} volume={0.5} /></Sequence>
      </>} />
  );
};
