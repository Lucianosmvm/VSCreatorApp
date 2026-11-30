import React from 'react';
import {Caixa,C3} from './Bloco3D';
import {Mesa3D} from './Objetos3D';
type V3=[number,number,number];

/** Móveis reutilizáveis da escola do Imagina Só. Frente dos atores para +z. */
export const CadeiraEscolar3D:React.FC<{pos?:V3;rotY?:number}>=({pos=[0,0,0],rotY=0})=><group position={pos} rotation={[0,rotY,0]}>
 <Caixa p={[0,.42,0]} s={[1.15,.14,1]} cor={C3.azul}/>
 <Caixa p={[0,1.02,-.43]} s={[1.15,1.1,.12]} cor={C3.azul}/>
 {[-1,1].flatMap(x=>[-1,1].map(z=><Caixa key={`${x}${z}`} p={[x*.43,.19,z*.35]} s={[.1,.4,.1]} cor='#54677d' contorno={.018}/>))}
</group>;
export const CarteiraEscolar3D:React.FC<{pos?:V3;rotY?:number}>=({pos=[0,0,0],rotY=0})=><group position={pos} rotation={[0,rotY,0]}><Mesa3D esc={.64}/></group>;

export const Carimbo3D:React.FC<{pos?:V3;rot?:V3;esc?:number}>=({pos=[0,0,0],rot=[0,0,0],esc=1})=><group position={pos} rotation={rot} scale={esc}>
 <Caixa s={[1.5,.2,.8]} cor='#b23458'/><Caixa p={[0,-.13,0]} s={[1.4,.08,.74]} cor='#de4356' contorno={.025}/>
 <Caixa p={[0,.3,0]} s={[.25,.5,.25]} cor='#b67c4d'/><Caixa p={[0,.62,0]} s={[.7,.25,.4]} cor='#8b5839'/>
</group>;

export const ZeroNota3D:React.FC<{pos?:V3;esc?:number;rotY?:number}>=({pos=[0,0,0],esc=1,rotY=0})=><group position={pos} rotation={[0,rotY,0]} scale={esc}>
 {[-1,1].map(l=><React.Fragment key={l}><Caixa p={[l*.55,0,0]} s={[.35,1.6,.3]} cor={C3.vermelho}/><Caixa p={[0,l*.67,0]} s={[1.12,.32,.3]} cor={C3.vermelho}/></React.Fragment>)}
</group>;

export const CopoEscola3D:React.FC<{pos?:V3;rot?:V3;esc?:number;corLiquido?:string}>=({pos=[0,0,0],rot=[0,0,0],esc=1,corLiquido='#3f8cff'})=><group position={pos} rotation={rot} scale={esc}>
 <Caixa p={[0,.03,0]} s={[.38,.06,.38]} cor='#7fd7f4' contorno={.015}/>
 {[-1,1].map(l=><React.Fragment key={l}><Caixa p={[l*.18,.28,0]} s={[.04,.5,.38]} cor='#bdefff' contorno={.008}/><Caixa p={[0,.28,l*.18]} s={[.36,.5,.04]} cor='#bdefff' contorno={.008}/></React.Fragment>)}
 <Caixa p={[0,.3,0]} s={[.3,.02,.3]} cor={corLiquido} contorno={0}/>
</group>;

export const PilhaPratos3D:React.FC<{pos?:V3;quantidade?:number;esc?:number}>=({pos=[0,0,0],quantidade=12,esc=1})=><group position={pos} scale={esc}>
 {Array.from({length:quantidade},(_,i)=><Caixa key={i} p={[Math.sin(i*2)*.05,i*.11,0]} s={[1.1,.075,1.1]} cor={i%2?'#ffffff':'#9ed5ed'} contorno={.018}/>)}
</group>;

export const HistoricoJogo3D:React.FC<{pos?:V3;abertura:number}>=({pos=[0,0,0],abertura})=><group position={pos}>
 <Caixa p={[0,-abertura*1.4,0]} s={[1.8,Math.max(.01,abertura*2.8),.05]} cor='#fff6de' contorno={.025}/>
 {Array.from({length:10},(_,i)=>abertura>(i+1)/12&&<group key={i} position={[0,-.16-i*.23,.04]}><Caixa p={[-.52,0,0]} s={[.2,.12,.01]} cor={C3.azul} contorno={0}/><Caixa p={[.1,0,0]} s={[.8,.08,.01]} cor={i%3===0?C3.vermelho:'#67718b'} contorno={0}/></group>)}
 <Caixa s={[2,.16,.2]} cor='#ffd23f' contorno={.025}/>
</group>;

export const SalaAula3D:React.FC<{reuniao?:number}>=({reuniao=0})=><group>
 <Caixa p={[0,-.12,0]} s={[24,.2,24]} cor='#ece3ce'/>
 {Array.from({length:13},(_,i)=><React.Fragment key={i}><Caixa p={[i*1.5-9,.001,0]} s={[.025,.012,20]} cor='#cfc6b4' contorno={0}/><Caixa p={[0,.002,i*1.5-9]} s={[20,.012,.025]} cor='#cfc6b4' contorno={0}/></React.Fragment>)}
 <Caixa p={[0,3,-5.6]} s={[20,6,.25]} cor={reuniao>.5?'#ffd9bf':'#ffe6af'}/>
 <Caixa p={[0,2.9,-5.4]} s={[7.2,2.8,.14]} cor='#a97945'/><Caixa p={[0,2.9,-5.29]} s={[6.8,2.4,.08]} cor={reuniao>.5?'#b97671':'#306c59'}/>
 {[-1,1].map(l=><group key={l} position={[l*6.3,3.2,-5.3]}><Caixa s={[2.6,2.8,.2]} cor='#fff5df'/><Caixa p={[0,0,.12]} s={[2.25,2.4,.05]} cor='#93ddff'/><Caixa p={[0,0,.17]} s={[.1,2.4,.04]} cor='#fff5df'/><Caixa p={[0,0,.17]} s={[2.3,.1,.04]} cor='#fff5df'/></group>)}
 <Caixa p={[5,1.8,-1]} s={[2.8,3.6,.16]} cor='#9b6847'/><Caixa p={[5,1.8,-.9]} s={[2.35,3.1,.04]} cor='#b2e2f7'/><Caixa p={[5.9,1.5,-.8]} s={[.12,.12,.12]} cor={C3.amarelo}/>
 {[-4,4].flatMap(x=>[-3.5,-.5].map(z=><group key={`${x}${z}`}><CarteiraEscolar3D pos={[x,0,z]}/><CadeiraEscolar3D pos={[x,0,z-.95]}/></group>))}
</group>;
