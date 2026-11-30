import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import storyboard from './MaeProfessoraStoryboard.json';
import real from '../../public/videos/imagina-so-14-mae-professora-mwyy61os-v1/timeline.json';
import {useT,rampa,mola,COR} from './Bloco';
import {Boneco3D,Camera,Controle3D,Pia3D,Brilhos,Caixa,tremor} from './Bloco3D';
import {Caderno3D,Lapis3D,Mesa3D} from './Objetos3D';
import {Carimbo3D,ZeroNota3D,CarteiraEscolar3D,CadeiraEscolar3D,CopoEscola3D,PilhaPratos3D,HistoricoJogo3D,SalaAula3D} from './EscolaInterior3D';
import {montarFala,Legenda3D,Marca3D,Flash} from './Camada2D';

// EP14 final: áudio real, com pequenas reações para as gags concluírem.
// O storyboard aprovado preserva o ator de cada fala e a referência visual.
const PASTA='videos/imagina-so-14-mae-professora-mwyy61os-v1/';
const MIN_CENA=[3.5,2.35,2.8,1.25,2.25,2.7,3,1.25,2.6,3.9];
const tl={...real,cenas:real.cenas.map((c,i)=>({...c,ator:storyboard.cenas[i].ator,dur:Math.max(c.dur,MIN_CENA[i]*1.05)}))};
const F=montarFala(tl,{vel:1.05,inicio:.15});
const {S,W}=F;
export const PROFESSORA_DUR=F.fim+.3;
type V3=[number,number,number];
type Tipo='mae'|'filho'|'pai';
type Ator=React.ComponentProps<typeof Boneco3D>&{escala?:V3;rot?:V3};
type Estado={cam:{pos:V3;alvo:V3;fov?:number;roll?:number};mae:Ator;filho:Ator;pai?:Ator;objs?:React.ReactNode;carteira?:boolean;reuniao?:number;correndo?:boolean};
const cenaDe=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const soma=(a:V3,b:V3)=>a.map((v,i)=>v+b[i]) as V3;
const ease=(t:number,a:number,b:number)=>{const q=rampa(t,a,b);return 1-(1-q)**3;};
const IMPACTO=.58,BRONCA=W(0,'bronca'),HISTORICO=W(2,'jogar'),PIA=W(4,'lava'),SINAL=S[5]-.1,REUNIAO=W(6,'reunião'),PRATOS=W(8,'louça');
const ABERTO={pos:[4.2,4.2,12.8] as V3,alvo:[0,2.25,.2] as V3,fov:44};
const MAE:V3=[-1.55,0,.15],FILHO:V3=[1.3,0,.7];
const fala=(t:number,k:number,tipo:Tipo)=>tl.cenas[k].ator===tipo&&t<S[k]+real.cenas[k].dur/1.05-.1?.3+.7*Math.abs(Math.sin(t*21)):0;
const base=(t:number,k:number)=>({
 mae:{tipo:'mae' as const,pos:MAE,expr:'brava' as const,coroa:true,boca:fala(t,k,'mae'),bracoE:[-1.1,-.3] as [number,number],bracoD:[-.3,.25] as [number,number]},
 filho:{tipo:'filho' as const,pos:FILHO,expr:'medo' as const,boca:fala(t,k,'filho'),bracoE:[-.3,-.2] as [number,number],bracoD:[-.4,.3] as [number,number]},
});

function estado(t:number):Estado{
 const k=cenaDe(t),b=base(t,k),d=t-S[k];
 if(k===0){
  const voa=1-ease(t,0,IMPACTO),nota=mola(t,IMPACTO+.12,30,9,170);
  return {...b,cam:ABERTO,carteira:t<IMPACTO+.2,
   mae:{...b.mae,bracoD:[-2.2,.5]},filho:{...b.filho,escala:[1+.2*Math.exp(-Math.max(0,t-IMPACTO)*6),1-.2*Math.exp(-Math.max(0,t-IMPACTO)*6),1],bracoE:[-1.7,-.8],bracoD:[-1.7,.8]},
   objs:<><Carimbo3D pos={[1.3+voa*.5,.95+voa*3.8,.95+voa*2]} rot={[0,0,-voa*.4]} esc={1.15}/>
    {t>IMPACTO+.12&&<ZeroNota3D pos={[1.3,1.35,1.9]} esc={nota*1.05} rotY={.1}/>}
   </>};
 }
 if(k===1)return {...b,cam:d<1.4?{pos:[4.5,3.2,8],alvo:[1.1,2.35,.7],fov:42}:ABERTO,carteira:true,
  filho:{...b.filho,bracoE:[-1.35,-.8],bracoD:[.8,.4],cabeca:[-.12,-.12]},mae:{...b.mae,bracoE:[-1.45,.95],bracoD:[-1.45,-.95]},
  objs:<><Caderno3D pos={[1.3,.87,1.6]} esc={.8}/><Controle3D pos={[1.55,1.35,-.02]} esc={.65}/></>};
 if(k===2){
  const h=ease(t,HISTORICO,HISTORICO+1.1);
  return {...b,cam:d<1.5?{pos:[-3.2,4,12.5],alvo:[0,2.2,.5],fov:46}:ABERTO,carteira:true,
   mae:{...b.mae,bracoD:[-1.45,.4],cabeca:[.15,.3]},filho:{...b.filho,bracoE:[-1.1,-.7],bracoD:[-1.1,.7],cabeca:[.15,-.3]},
   objs:<><HistoricoJogo3D pos={[-.35,3.2,1.05]} abertura={h}/><Controle3D pos={[1.3,1.1,1.2]} esc={.6}/></>};
 }
 if(k===3)return {...b,cam:{pos:[3.8,3.5,8.2],alvo:[1,2.35,.75],fov:42},carteira:true,
  filho:{...b.filho,expr:'feliz',bracoD:[-2.5,.1],segura:<CopoEscola3D pos={[0,-.75,.08]} esc={1.1}/>},mae:{...b.mae,bracoE:[-1.45,.95],bracoD:[-1.45,-.95]}};
 if(k===4){
  const drop=1-ease(t,PIA-.05,PIA+.35);
  return {...b,cam:d<.8?{pos:[-4.3,3.8,9.5],alvo:[-.4,2.3,.5],fov:44}:ABERTO,
   mae:{...b.mae,bracoD:[-1.4,.7]},filho:{...b.filho,bracoE:[-1.4,-.55],bracoD:[-1.4,.55],cabeca:[.15,-.2]},
   carteira:t<PIA-.05,objs:t>PIA-.05?<group position={[1.3,drop*7,1.75]} rotation={[0,-Math.PI/2,0]}><Pia3D t={t} pratos={4}/><CopoEscola3D pos={[.1,1.4,.6]}/></group>:null};
 }
 if(k===5){
  const run=ease(t,S[5]+.7,S[5]+2.2),x=1.3+run*2.7;
  return {...b,cam:d<.8?ABERTO:{pos:[8.5,4.5,8],alvo:[3,2.1,.1],fov:45},correndo:true,
   filho:{...b.filho,pos:[x,Math.abs(Math.sin(t*20))*.13,.4-run*.3],rotY:Math.PI/2,expr:'feliz',bracoE:[Math.sin(t*16),-.2],bracoD:[-Math.sin(t*16),.2],pernaE:Math.sin(t*16)*.65,pernaD:-Math.sin(t*16)*.65},
   mae:{...b.mae,bracoD:[-1.45,.6]},objs:<Brilhos t={t} pos={[x,2.5,.4]} n={5} raio={.7}/>};
 }
 if(k===6){
  const q=ease(t,REUNIAO-.1,REUNIAO+.7);
  return {...b,cam:d<1.3?{pos:[-3,3.9,9.2],alvo:[-.8,2.25,.2],fov:44}:{pos:[4.7,4.6,14],alvo:[0,2.3,.5],fov:44},reuniao:q,
   filho:{...b.filho,pos:[2.4-q*1.1,0,.7],cabeca:[-.1,-.5]},mae:{...b.mae,bracoD:[-1.4,.65]},
   pai:q>.1?{tipo:'pai',pos:[-1.3,.18,-1.25],social:true,expr:'medo',pernaE:-Math.PI/2,pernaD:-Math.PI/2,esc:q,boca:0}:undefined,
   objs:<><group scale={[Math.max(.01,q),1,1]}><Mesa3D pos={[0,0,.2]}/><CadeiraEscolar3D pos={[-1.3,0,-1.4]}/><CadeiraEscolar3D pos={[1.3,0,-1.4]}/></group></>};
 }
 if(k===7)return {...b,cam:{pos:[-1.8,3.6,8.8],alvo:[-.8,2.05,-.8],fov:40},reuniao:1,
  mae:{...b.mae,pos:[-3,0,-.2],cabeca:[.05,.3]},filho:{...b.filho,pos:[1.3,.18,-1.2],pernaE:-Math.PI/2,pernaD:-Math.PI/2},
  pai:{tipo:'pai',pos:[-1.3,.18,-1.25],social:true,expr:'medo',pernaE:-Math.PI/2,pernaD:-Math.PI/2,boca:fala(t,k,'pai'),bracoD:[-1.45,.5]},
  objs:<><Mesa3D pos={[0,0,.2]}/><CadeiraEscolar3D pos={[-1.3,0,-1.4]}/><CadeiraEscolar3D pos={[1.3,0,-1.4]}/></>};
 if(k===8){
  const q=ease(t,PRATOS,PRATOS+.8),stamp=ease(t,S[8],S[8]+.45);
  return {...b,cam:d<1.2?{pos:[4.5,5.5,11.8],alvo:[0,2.1,.3],fov:46}:ABERTO,reuniao:1,
   mae:{...b.mae,pos:[-2.2,0,-.2],bracoD:[-1.9,.6]},filho:{...b.filho,pos:[1.3,0,.7],bracoE:[-1.8,-.65],bracoD:[-1.8,.65]},
   pai:{tipo:'pai',pos:[-.5,0,.6],social:true,expr:'medo',bracoE:[-1.3,-.6],bracoD:[-1.3,.6]},
   objs:<><group position={[.7,(1-stamp)*5,.9]}><Carimbo3D esc={1.4}/></group>
    {Array.from({length:5},(_,i)=><PilhaPratos3D key={i} pos={[-1.2+i*.9,1+(1-q)*(5+i*.6),1.5]} esc={.75} quantidade={3+Math.floor(q*(8+i%3))}/>)}</>};
 }
 const loop=ease(t,PROFESSORA_DUR-.65,PROFESSORA_DUR-.1);
 return {...b,cam:ABERTO,reuniao:1,
  mae:{...b.mae,pos:[-2.2,0,-.2],expr:'feliz',bracoE:[-1.45,.95],bracoD:[-1.45,-.95]},
  filho:{...b.filho,pos:[1.35,0,.7],expr:'medo',bracoD:[-1.4,.5]},
  pai:{tipo:'pai',pos:[-.5,0,.6],social:true,expr:'medo',bracoD:[-1.5,.2]},
  objs:<>{Array.from({length:5},(_,i)=><PilhaPratos3D key={i} pos={[-1.2+i*.9,1,1.5]} esc={.75} quantidade={11+i%3}/>)}
   {t>PROFESSORA_DUR-.65&&<Carimbo3D pos={[.3+loop*2,1.7+loop*1.5,2+loop*9]} esc={.6+loop*1.6} rot={[loop*.5,0,-loop*.35]}/>}
  </>};
}

const Pessoa:React.FC<{a:Ator}>=({a})=>{const {escala=[1,1,1],rot=[0,0,0],...p}=a;return <group scale={escala} rotation={rot}><Boneco3D {...p}/></group>;};
const Mundo:React.FC=()=>{
 const {t}=useT(),e=estado(t),tr=tremor(t,IMPACTO,.4,.13);
 return <><Camera pos={soma(e.cam.pos,tr)} alvo={e.cam.alvo} fov={e.cam.fov??44} roll={e.cam.roll??0}/>
  <ambientLight intensity={.65}/><hemisphereLight args={['#e7f4ff','#dfc7a5',.65]}/>
  <directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/>
  <SalaAula3D reuniao={e.reuniao}/>
  <Pessoa a={e.mae}/><Pessoa a={e.filho}/>{e.pai&&<Pessoa a={e.pai}/>}
  {e.carteira&&<CarteiraEscolar3D pos={[1.3,0,1.6]}/>}<CadeiraEscolar3D pos={[1.3,0,-.3]}/>
  {/* Dois colegas afastados: contexto escolar sem disputar com os protagonistas. */}
  {!e.reuniao&&[-4,4].map((x,i)=><Boneco3D key={x} tipo='filho' pos={[x,.14,-4.5]} esc={.78} camisaCor={i?'#9c69cf':'#efae43'} boneCor={i?'#efae43':'#8ac958'} pernaE={-Math.PI/2} pernaD={-Math.PI/2} expr='feliz'/>)}
  {e.objs}
 </>;
};
const contorno={WebkitTextStroke:'12px #1b1530',paintOrder:'stroke fill' as const};
const Placa:React.FC<{children:React.ReactNode;cor?:string;y?:number}>=({children,cor=COR.amarelo,y=290})=><div style={{position:'absolute',left:80,right:80,top:y,textAlign:'center',fontFamily:'Poppins',fontWeight:900,fontSize:76,lineHeight:1.1,color:cor,...contorno}}>{children}</div>;
const UI:React.FC=()=>{
 const {t}=useT(),k=cenaDe(t),ator=tl.cenas[k].ator;
 return <><Marca3D/>
  <div style={{position:'absolute',top:185,left:80,fontFamily:'Poppins',fontSize:34,fontWeight:800,color:'#40365a'}}>{k<6?'SALA DE AULA':'REUNIÃO DE FAMÍLIA'}</div>
  {k>0&&k<9&&<div style={{position:'absolute',top:250,left:80,background:ator==='mae'?'#cf2d73':ator==='pai'?'#22814c':'#276ad4',color:'white',fontFamily:'Poppins',fontWeight:900,fontSize:46,padding:'8px 24px',borderRadius:18,border:'5px solid #1b1530'}}>{ator==='mae'?'MÃE / PROFESSORA':ator==='pai'?'SEU PAI':'VOCÊ'}</div>}
  {k===0&&t>BRONCA&&<Placa>NOTA DA BRONCA: 0</Placa>}
  {k===2&&t>HISTORICO+.3&&<Placa y={380}>03:00 🌙 · 6H JOGANDO</Placa>}
  {k===5&&<Placa y={350}>🔔  FIM DA AULA!</Placa>}
  {k===8&&t>PRATOS+.2&&<Placa y={360} cor='#ff667e'>RECUPERAÇÃO</Placa>}
  {k===9&&<Placa y={300}>QUAL SERIA A REGRA?</Placa>}
  <Legenda3D fala={F} fim={PROFESSORA_DUR} top={1270}/>
 </>;
};
const sons=[{t:0,s:'whoosh',v:.2},{t:IMPACTO,s:'martelo',v:.28},{t:HISTORICO,s:'risco',v:.22},{t:HISTORICO+.65,s:'contagem',v:.15},{t:PIA+.3,s:'impacto',v:.25},{t:SINAL,s:'plim',v:.25},{t:REUNIAO,s:'risco',v:.22},{t:S[7],s:'piu',v:.18},{t:S[8]+.45,s:'martelo',v:.25},{t:PRATOS+.4,s:'impacto',v:.22},{t:PROFESSORA_DUR-.5,s:'whoosh',v:.25}];
export const ImaginaSoProfessora3D:React.FC=()=>{
 const {fps}=useVideoConfig();
 return <AbsoluteFill style={{background:'#f4e7cf'}}>
  <ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[4,4,12],fov:44,near:.1,far:100}}><Mundo/></ThreeCanvas>
  <UI/><Flash picos={[IMPACTO,PIA+.3,REUNIAO,PROFESSORA_DUR-.05]}/>
  {tl.cenas.map((c,i)=><Sequence key={c.audio} from={Math.round(S[i]*fps)} layout='none'><Audio src={staticFile(PASTA+c.audio)} playbackRate={F.vel}/></Sequence>)}
  <Audio src={staticFile('sfx/musica.wav')} volume={.08} loop/>
  {sons.map((s,i)=><Sequence key={i} from={Math.max(0,Math.round(s.t*fps))} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v}/></Sequence>)}
 </AbsoluteFill>;
};
