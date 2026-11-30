import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import storyboard from './MaeProfessoraV4Storyboard.json';
import audio from '../../public/videos/imagina-so-14-mae-professora-mwyy61os/timeline.json';
import {Boneco3D,Camera,Brilhos,Coracao3D} from './Bloco3D';
import {Mesa3D,Caderno3D,Mochila3D} from './Objetos3D';
import {CadeiraEscolar3D,SalaAula3D} from './EscolaInterior3D';
import {montarFala,Legenda3D,Marca3D} from './Camada2D';
import {useT,rampa} from './Bloco';

// V4: texto fornecido pelo usuário, preservado integralmente, com ator/tom separados.
// Visual aprovado; falas reais da mesma voz da série, sem alterar o roteiro.
const tl={...audio,cenas:audio.cenas.map((c,i)=>({...c,ator:storyboard.cenas[i].ator,tom:storyboard.cenas[i].tom}))};
const F=montarFala(tl,{vel:1.05,inicio:.1}),{S,W}=F;
export const PROFESSORA_V4_PREVIA_DUR=F.fim+.2;
type V3=[number,number,number];
type Plano={pos:V3;alvo:V3;fov?:number};
type Ator=React.ComponentProps<typeof Boneco3D>&{inclina?:V3};
const cenaDe=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const suave=(t:number,a:number,b:number)=>{const q=rampa(t,a,b);return q*q*(3-2*q);};
const FILHO:V3=[1.1,.3,.55],MAE:V3=[-1.5,0,-.2],COLEGA:V3=[-3.9,.2,-2.7];
const ABERTO:Plano={pos:[4,4.2,13],alvo:[0,2.3,.1],fov:44};
const CLOSE_MAE:Plano={pos:[-2.7,3.5,8.6],alvo:[-1.35,2.35,-.2],fov:43};
const CLOSE_FILHO:Plano={pos:[3,3.5,8.9],alvo:[1.1,2.4,.55],fov:42};
const CLOSE_COLEGA:Plano={pos:[-5.3,3.25,6.2],alvo:[-3.9,2.4,-2.7],fov:42};
const MENTIRA=W(5,'Mentira'),PROVA=W(7,'prova'),NOTA=W(11,'nota'),SINAL=S[12]-.22;
const speak=(t:number,k:number,a:string)=>tl.cenas[k].ator===a&&t<S[k]+tl.cenas[k].dur/1.05-.12?.25+.6*Math.abs(Math.sin(t*19)):0;

function estado(t:number){
 const k=cenaDe(t),d=t-S[k],ator=tl.cenas[k].ator;
 let cam:Plano=ator==='mae'?CLOSE_MAE:ator==='colega'?CLOSE_COLEGA:ator==='filho'?CLOSE_FILHO:ABERTO;
 let filho:Ator={tipo:'filho',pos:FILHO,expr:'feliz',boca:speak(t,k,'filho'),pernaE:0,pernaD:0,bracoE:[-.1,-.12],bracoD:[-.1,.12],cabeca:[-.05,-.3]};
 let mae:Ator={tipo:'mae',pos:MAE,coroa:true,expr:'brava',boca:speak(t,k,'mae'),cabeca:[.05,.3],bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};
 let colega:Ator={tipo:'filho',pos:COLEGA,camisaCor:'#efae43',boneCor:'#8ac958',expr:'feliz',boca:speak(t,k,'colega'),pernaE:-Math.PI/2,pernaD:-Math.PI/2,cabeca:[0,.5],bracoE:[-.2,-.2],bracoD:[-.2,.2]};
 let angel=false,prova=false,brilho=false,mochila=false;
 if(k===0){
  cam=d<2.3?ABERTO:d<4.7?CLOSE_FILHO:ABERTO;
  filho={...filho,bracoE:[-1.2,-.7],bracoD:[-1.2,.7],cabeca:[-.15,.1]};brilho=true;
 }
 if(k===1){colega={...colega,bracoD:[-1.4,.65],cabeca:[-.1,.55]};}
 if(k===2){filho={...filho,bracoD:[-1.1,.65],bracoE:[-1,-.2],cabeca:[-.17,-.1]};}
 if(k===3){mae={...mae,bracoD:[-1.25,.5],cabeca:[.12,.3]};filho={...filho,expr:'medo'};}
 if(k===4){filho={...filho,bracoE:[-1.2,-.65],bracoD:[-1.2,.65],cabeca:[-.1,-.2],expr:'medo'};}
 if(k===5){
  mae={...mae,cabeca:[.2,.35],bracoD:[-1.3,.55]};
  filho={...filho,expr:'medo',cabeca:[.2,-.3],bracoE:[0,-.1],bracoD:[0,.1]};
  cam=d<1.05?CLOSE_MAE:CLOSE_FILHO;
 }
 if(k===6){cam=d<1.4?CLOSE_FILHO:ABERTO;filho={...filho,expr:'medo',cabeca:[.25,-.25]};colega={...colega,cabeca:[.1,.55]};}
 if(k===7){
  prova=true;mae={...mae,bracoD:[-1.2,.35],segura:<Caderno3D pos={[0,.05,.08]} rot={[Math.PI/2+1.2,0,0]} escrita={.8} esc={.8}/>};filho={...filho,expr:'medo',cabeca:[-.1,-.3]};
  cam=d<1.1?CLOSE_MAE:ABERTO;
 }
 if(k===8){
  angel=true;filho={...filho,expr:'feliz',bracoE:[-1.45,.95],bracoD:[-1.45,-.95],cabeca:[-.18,-.35]};
  cam=d<1.7?CLOSE_FILHO:CLOSE_MAE;
 }
 if(k===9){mae={...mae,bracoD:[-1.3,.55],cabeca:[.15,.3]};filho={...filho,cabeca:[-.1,-.25]};}
 if(k===10){filho={...filho,bracoE:[-1.2,-.55],bracoD:[-1.2,.55],cabeca:[-.13,-.2]};brilho=true;}
 if(k===11){
  mae={...mae,bracoE:[-1.45,.95],bracoD:[-1.45,-.95],cabeca:[.15,.3]};filho={...filho,expr:'medo',cabeca:[.25,-.3]};
  if(d>1.1)cam=CLOSE_FILHO;
 }
 if(k===12){
  mochila=true;filho={...filho,expr:'feliz',bracoD:[-2.4,.4],cabeca:[-.13,.25]};
  cam=d<1.5?ABERTO:{pos:[6.6,4.1,10.6],alvo:[2.2,2.3,.1],fov:45};
 }
 if(k>=13){
  mochila=true;
  const corre=k===13?suave(t,S[13],S[13]+1.2):1;
  const x=1.1+corre*2.3,z=.55-corre*.75,y=k===13?Math.sin(Math.PI*corre)*.5:0;
  filho={...filho,pos:[x,y,z],expr:'feliz',rotY:k===13?.6:0,cabeca:[-.05,-.2],bracoE:[-2.3,-.55],bracoD:[-2.3,.55],pernaE:k===13?Math.sin(t*18)*.55:0,pernaD:k===13?-Math.sin(t*18)*.55:0};
  mae={...mae,pos:[1.5,0,-.3],bracoD:[-1.3,.55]};
  cam={pos:[5.2,4.1,11.2],alvo:[2.5,2.3,-.1],fov:44};
  if(k===13){cam={pos:[7,4.4,8.8],alvo:[2.5,2.3,.1],fov:45};}
  if(k===14){filho={...filho,expr:'medo',bracoE:[-.1,-.1],bracoD:[-.1,.1],cabeca:[.1,-.55]};mae={...mae,expr:'feliz',cabeca:[0,.4]};}
  if(k===15){cam=CLOSE_COLEGA;colega={...colega,expr:'feliz',boca:.6+.3*Math.abs(Math.sin(t*20)),cabeca:[-.17,.6],bracoD:[-1.35,.65]};filho={...filho,expr:'medo',bracoE:[0,-.1],bracoD:[0,.1]};}
  if(k===16){
   cam={pos:[4.5,3.2,6.7],alvo:[3.4,2.45,-.2],fov:44};
   filho={...filho,expr:'medo',boca:1,bracoE:[-2.3,-.65],bracoD:[-2.3,.65],cabeca:[-.12,0],pos:[x+Math.sin(t*45)*.025,y,z]};
  }
  if(k===17){filho={...filho,expr:'medo',boca:0,bracoE:[-1.2,-.65],bracoD:[-1.2,.65],cabeca:[.12,0]};mae={...mae,expr:'feliz',bracoE:[-1.45,.95],bracoD:[-1.45,-.95]};}
 }
 return {k,cam,mae,filho,colega,angel,prova,brilho,mochila};
}
const Pessoa:React.FC<{a:Ator}>=({a})=>{const {inclina=[0,0,0],pos=[0,0,0],...p}=a;return <group position={pos} rotation={inclina}><Boneco3D {...p}/></group>;};
const Cena:React.FC=()=>{
 const {t}=useT(),e=estado(t),p=e.filho.pos??FILHO;
 return <><Camera {...e.cam}/><ambientLight intensity={.65}/><hemisphereLight args={['#e7f4ff','#dfc7a5',.65]}/>
  <directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/>
  <SalaAula3D/><Mesa3D pos={[-2,0,-2.5]}/><Caderno3D pos={[-2,1.35,-2.5]} escrita={.7}/>
  <Mesa3D pos={[1.1,0,1.65]} esc={.75}/><Caderno3D pos={[1.1,1.02,1.65]} esc={.65}/><CadeiraEscolar3D pos={[1.1,0,-.5]}/><CadeiraEscolar3D pos={[-3.9,0,-2.8]}/>
  <Pessoa a={e.mae}/><Pessoa a={e.filho}/><Pessoa a={e.colega}/>
  <Boneco3D tipo='filho' pos={[4,.2,-3.5]} esc={.8} camisaCor='#9c69cf' boneCor='#ffd23f' pernaE={-Math.PI/2} pernaD={-Math.PI/2} cabeca={[0,-.4]}/>
  {e.brilho&&<Brilhos t={t} pos={[p[0],p[1]+2.7,p[2]]} raio={.8} n={6}/>}
  {e.angel&&[-1,1].map(l=><Coracao3D key={l} pos={[p[0]+l*.8,p[1]+3.25+Math.sin(t*3+l)*.1,p[2]]} esc={.24}/>)}
  {e.mochila&&<Mochila3D pos={[p[0]+.15,p[1]+1.5,p[2]-.7]} esc={.95}/>}
 </>;
};
const Card:React.FC<{children:React.ReactNode;erro?:boolean}>=({children,erro=false})=><div style={{position:'absolute',left:110,right:110,top:450,border:'7px solid #1b1530',borderRadius:25,padding:'20px 25px',background:erro?'#ffd5db':'#d7ffda',fontFamily:'Poppins',fontSize:58,fontWeight:900,textAlign:'center',color:erro?'#a6223e':'#22723f'}}>{children}</div>;
const UI:React.FC=()=>{
 const {t}=useT(),k=cenaDe(t),a=tl.cenas[k].ator;
 return <><Marca3D/>
  <div style={{position:'absolute',left:80,right:80,top:184,fontFamily:'Poppins',fontSize:55,lineHeight:1.1,fontWeight:900,color:'#ffd23f',WebkitTextStroke:'10px #1b1530',paintOrder:'stroke fill',textAlign:'center'}}>E SE SUA MÃE FOSSE SUA PROFESSORA?</div>
  <div style={{position:'absolute',left:80,top:345,padding:'8px 22px',border:'5px solid #1b1530',borderRadius:17,fontFamily:'Poppins',fontSize:40,fontWeight:900,color:'white',background:a==='mae'?'#cf2d73':a==='colega'?'#996521':a==='narrador'?'#7351a2':'#276ad4'}}>{a==='mae'?'MÃE / PROFESSORA':a==='colega'?'COLEGA':a==='narrador'?'NARRADOR':'VOCÊ'}</div>
  {k===0&&t<S[0]+2.1&&<Card>CHEAT: MÃE 🎮</Card>}
  {k===6&&<Card erro>CHEAT FALHOU ✕</Card>}
  {k===7&&t>PROVA&&<Card erro>📄 PROVA SURPRESA</Card>}
  <Legenda3D fala={F} fim={PROFESSORA_V4_PREVIA_DUR} top={1290}/>
 </>;
};
const sons=[{t:S[0]+.15,s:'plim',v:.15},{t:MENTIRA,s:'risco',v:.2},{t:S[6],s:'erro',v:.16},{t:PROVA,s:'pop',v:.18},{t:NOTA,s:'piu',v:.18},{t:SINAL,s:'plim',v:.2},{t:SINAL+.25,s:'plim',v:.18},{t:SINAL+.5,s:'plim',v:.16},{t:S[14],s:'risco',v:.22},{t:S[16],s:'grave',v:.18}];
export const ImaginaSoProfessoraV4Previa:React.FC=()=>{
 const {fps}=useVideoConfig();return <AbsoluteFill style={{background:'#f4e7cf'}}>
  <ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[4,4,12],fov:44,near:.1,far:100}}><Cena/></ThreeCanvas><UI/>
  {tl.cenas.map((c,i)=><Sequence key={c.audio} from={Math.round(S[i]*fps)} layout='none'><Audio src={staticFile('videos/imagina-so-14-mae-professora-mwyy61os/'+c.audio)} playbackRate={F.vel}/></Sequence>)}
  <Audio src={staticFile('sfx/musica.wav')} volume={.035} loop/>
  {sons.map((s,i)=><Sequence key={i} from={Math.max(0,Math.round(s.t*fps))} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v}/></Sequence>)}
 </AbsoluteFill>;
};
