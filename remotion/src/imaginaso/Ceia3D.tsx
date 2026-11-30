import React from "react";
import { Bolo3D, Mesa3D, Panetone3D, ArvoreNatal3D } from "./Objetos3D";
import { Caixa } from "./Bloco3D";

// Cenário compartilhado dos vídeos de Natal (#20 e #21): mesa da ceia no pátio com árvore ao fundo.
// Lugares (frente para a mesa, que fica em z = 0): use LUGARES para posicionar a família em volta.
type V3 = [number, number, number];

export const LUGARES: Record<string, { pos: V3; rotY: number }> = {
  voce: { pos: [0, 0, 1.9], rotY: Math.PI },
  mae: { pos: [-2.2, 0, 0.9], rotY: Math.PI / 2 + 0.4 },
  pai: { pos: [2.2, 0, 0.9], rotY: -Math.PI / 2 - 0.4 },
  avo: { pos: [-2.2, 0, -0.9], rotY: Math.PI / 2 - 0.4 },
  tio: { pos: [2.2, 0, -0.9], rotY: -Math.PI / 2 + 0.4 },
  primo: { pos: [0, 0, -1.9], rotY: 0 },
};

/** Mesa da ceia com comida, pratos e árvore ao fundo. `vazia` tira a comida. */
export const MesaCeia3D: React.FC<{ t: number; vazia?: boolean; arvore?: boolean }> = ({ t, vazia = false, arvore = true }) => (
  <group>
    <Mesa3D pos={[0, 0, 0]} esc={1.15} />
    <Caixa p={[0, 1.42, 0]} s={[3.1, 0.03, 2.1]} cor="#c0392b" contorno={0.02} />
    {!vazia && (
      <>
        <Bolo3D pos={[-0.7, 1.45, 0.2]} esc={0.5} />
        <Panetone3D pos={[0.6, 1.45, -0.2]} esc={0.5} />
        <Caixa p={[0.1, 1.62, 0.5]} s={[0.9, 0.35, 0.6]} cor="#c97a2a" contorno={0.03} />
        <Caixa p={[0.1, 1.82, 0.5]} s={[0.25, 0.12, 0.25]} cor="#ffffff" contorno={0.01} />
      </>
    )}
    {[[-1.0, 0.75], [1.0, 0.75], [-1.0, -0.75], [1.0, -0.75], [0, 0.85], [0, -0.85]].map(([x, z], i) => (
      <Caixa key={i} p={[x, 1.46, z]} s={[0.42, 0.04, 0.42]} cor="#ffffff" contorno={0.012} />
    ))}
    {arvore && <ArvoreNatal3D t={t} pos={[3.6, 0, -3.4]} esc={0.9} />}
  </group>
);
