import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import tl from '../../public/videos/imagina-so-17-lag-na-vida-real-mwza4wli/timeline.json';
import {Boneco3D,Caixa,Camera,Poeira} from './Bloco3D';
import {Cama3D,Mesa3D,TV3D,BalancoParque3D,Respingo3D,Caderno3D} from './Objetos3D';
import {SalaAula3D,CadeiraEscolar3D,CopoEscola3D} from './EscolaInterior3D';
import {Escola3D} from './Cenarios3D';
import {montarFala,Legenda3D,Marca3D} from './Camada2D';
import {useT,rampa} from './Bloco';

// Teste do EP17: encerra na piada, sem CTA, vinheta ou cauda de despedida.
const F=montarFala(tl,{vel:1.05,inicio:0}),{S,W}=F;
export const LAG_DUR=Math.ceil(F.fim*30)/30;
const AGUA=W(1,'água'),PERNAS=W(2,'pernas'),PRESENTE=S[5],CLIQUE=W(8,'clicou'),APAGA=W(8,'apagou'),MUNDO=W(8,'mundo'),SEGUNDA=W(10,'Segunda-feira');
type V3=[number,number,number];
const cenaDe=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const suave=(t:number,a:number,b:number)=>{const q=rampa(t,a,b);return q*q*(3-2*q);};
const emenda=(k:number,d:number)=>k===0&&d<.32||k===10&&d>1.0;
const QuartoLag:React.FC<{pc?:boolean;apagado?:boolean}>=({pc=false,apagado=false})=><><Caixa p={[0,-.12,0]} s={[24,.2,24]} cor='#cbb497'/><Caixa p={[0,3.6,-3.5]} s={[20,7.2,.2]} cor='#bdd6ed'/><Caixa p={[4.7,3.6,0]} s={[.2,7.2,8]} cor='#a9c5e2'/><Cama3D pos={[-3,0,-.7]} esc={.85}/>{pc&&<><Mesa3D pos={[-1.6,0,-.1]}/><TV3D t={0} pos={[-1.6,1.3,-.2]} esc={.52} modo={apagado?'desligada':'computador'}/><CadeiraEscolar3D pos={[1,0,-.4]}/></>}</>;
const Patio:React.FC=()=> <><Caixa p={[0,-.14,0]} s={[40,.25,40]} cor='#b9d1cd'/><Escola3D pos={[0,0,-5.3]}/></>;
const Cena:React.FC=()=>{
 const {t}=useT(),k=cenaDe(t),d=t-S[k],loop=emenda(k,d);
 let cam:V3=[4.2,3.9,11.5],alvo:V3=[.9,2.1,0],fov=45;
 let fundo:React.ReactNode=<QuartoLag/>,atores:React.ReactNode=null,objs:React.ReactNode=null;
 const filho:React.ComponentProps<typeof Boneco3D>={tipo:'filho',expr:'feliz',cabeca:[-.06,0],bracoE:[-.2,-.15],bracoD:[-.2,.15]};
 if(k===0||loop){
  const travou=loop||d>1.3,x=travou?1.4:-1.2;
  atores=<group position={[x,0,0]} scale={travou?[1.3,.9,.6]:[1,1,1]}><Boneco3D {...filho} expr='medo' boca={.7} bracoE={[-1.4,-.3]} bracoD={[-1.4,.3]} cabeca={[.12,0]}/></group>;
  objs=travou?<Poeira t={.2} t0={0} pos={[1.4,1.4,0]}/>:null;
 }
 if(k===1){
  cam=[3.3,3.7,10.4];alvo=[.3,1.9,.4];
  const cai=suave(t,AGUA+.2,AGUA+1),chega=suave(d,1.9,2.6);
  atores=<Boneco3D {...filho} pos={[1.2,0,0]} expr={cai>.4?'medo':'feliz'} bracoE={[-.1-chega*1.4,-.25]} bracoD={[-.2,.2]} cabeca={[.2,-.35]}/>;
  objs=<><Mesa3D pos={[-1.1,0,1.0]} esc={.8}/><group position={[-.1,1.9-cai*1.75,1.1]} rotation={[0,0,cai*1.1]}><CopoEscola3D esc={1.5}/></group><Respingo3D t={t} t0={AGUA+.8} pos={[-.1,.25,1.1]} cor='#6cd5f4'/></>;
 }
 if(k===2){
  fundo=<Patio/>;cam=[3.8,3.7,12.8];alvo=[.3,1.9,0];
  const off=suave(t,PERNAS-.15,PERNAS+1.2)*3.4;
  atores=<Boneco3D {...filho} pos={[-1.2,0,.1]} expr='medo' bracoE={[-1.1,-.6]} bracoD={[-1.1,.6]} cabeca={[.2,.4]} pernasOffset={[off,0,0]} pernaE={Math.sin(t*18)*.6} pernaD={-Math.sin(t*18)*.6}/>;
 }
 if(k===3){
  fundo=<SalaAula3D/>;cam=d<1.4?[-2.5,3.7,10.4]:[2.4,3.7,9.8];alvo=d<1.4?[-1.8,2.3,-1]:[.2,2.3,0];
  atores=<><Boneco3D {...filho} pos={[.2,.2,.1]} expr='medo' pernaE={-Math.PI/2} pernaD={-Math.PI/2} bracoD={[-2.4,.3]} boca={d>1.4?.7:0}/><Boneco3D tipo='pai' social oculos pos={[-2.6,0,-1.8]} camisaCor='#eee2bc' calcaCor='#564d76' bracoD={[-1.3,.4]} segura={<Caderno3D pos={[0,.1,.1]} rot={[2.7,0,0]} esc={.85} escrita={.8}/>}/><Boneco3D tipo='filho' pos={[2.7,.2,-1.2]} pernaE={-Math.PI/2} pernaD={-Math.PI/2} camisaCor='#b382d9' boneCor='#ed7da3' bracoD={[-2.4,.3]}/></>;
  objs=<><Mesa3D pos={[.2,0,1.5]} esc={.7}/><CadeiraEscolar3D pos={[.2,0,-.8]}/><Caderno3D pos={[.2,.94,1.5]} esc={.65}/></>;
 }
 if(k===4||k===5){
  fundo=<Patio/>;cam=[2.8,4.1,13];alvo=[0,2.1,0];
  const ang=Math.sin((t-S[4])*2)*.08;
  atores=<><group position={[0,4.2,0]} rotation={[ang,0,0]}><Boneco3D {...filho} pos={[0,-4,0]} expr={k===5?'medo':'feliz'} boca={k===5&&d<.7?.9:0} pernaE={-Math.PI/2} pernaD={-Math.PI/2} bracoE={[-1.2,-.25]} bracoD={[-1.2,.25]}/></group>{[-1,1].map((l,i)=><Boneco3D key={l} tipo='filho' pos={[l*2.6,0,-2]} esc={.8} camisaCor={i?'#efad43':'#b382d9'} boneCor={i?'#8ac958':'#ed7da3'} cabeca={[0,k===5?-l*.55:0]} expr={k===5?'medo':'feliz'}/>)}</>;
  objs=<BalancoParque3D angulo={ang}/>;
  if(k===5&&d>.9){cam=[1.9,3.5,9.2];alvo=[0,2.25,0];}
 }
 if(k>=6&&k<=8){
  const apagado=k===8&&t>=APAGA;
  fundo=<QuartoLag pc apagado={apagado}/>;cam=[3.3,3.9,11.2];alvo=[-.2,2.3,0];
  atores=<Boneco3D {...filho} pos={[1,.2,.1]} pernaE={-Math.PI/2} pernaD={-Math.PI/2} expr={k===6?'brava':k===8?'medo':'feliz'} bracoE={[-1.35,-.55]} bracoD={[-1.15,.3]} cabeca={[.1,-.55]}/>;
  if(k===7){cam=[1.8,3.5,9.8];alvo=[-.8,2.4,0];}
 }
 if((k===9||k===10)&&!loop){
  const senta=suave(d,0,.5);
  atores=<Boneco3D {...filho} pos={[-2.9,.25,0]} expr={k===10||d>1?'medo':'sono'} bracoE={[-1.3,-.3]} bracoD={[-1.3,.3]} cabeca={[.1,.55]} pernaE={-Math.PI/2} pernaD={-Math.PI/2} boca={k===10?.9:0}/>;
  cam=[.4,3.8,12.2];alvo=[-1.8,2.1,-.3];
  void senta;
 }
 return <><Camera pos={cam} alvo={alvo} fov={fov}/><ambientLight intensity={.65}/><hemisphereLight args={['#e6f2ff','#cfad88',.65]}/><directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16}/>{fundo}{atores}{objs}</>;
};
const UI:React.FC=()=>{
 const {t,fps}=useT(),k=cenaDe(t),d=t-S[k],loop=emenda(k,d),apaga=k===8?suave(t,MUNDO-.25,MUNDO+.25):0;
 const seam=Math.round(t*fps)===0||Math.round(t*fps)>=Math.ceil(LAG_DUR*fps)-1;
 return <><Marca3D/><div style={{position:'absolute',left:80,right:80,top:190,fontFamily:'Poppins',fontWeight:900,fontSize:67,lineHeight:1.06,color:'#ffd23f',WebkitTextStroke:'11px #1b1530',paintOrder:'stroke fill',textAlign:'center'}}>VIDA REAL<br/>COM LAG!</div><div style={{position:'absolute',left:255,right:255,top:365,padding:'10px 15px',background:'#ffd5de',border:'6px solid #1b1530',borderRadius:18,fontFamily:'Poppins',fontWeight:900,fontSize:42,color:'#a52646',textAlign:'center'}}>PING: 999 ms</div>
 {(k===3||k===4)&&<div style={{position:'absolute',left:190,right:190,top:520,padding:18,background:'white',border:'6px solid #1b1530',borderRadius:25,fontFamily:'Poppins',fontWeight:900,fontSize:43,color:'#535c7b',textAlign:'center'}}>{k===3?'VOZ: …':'VOZ PENDENTE ▰▰▰▱'}</div>}
 {k===4&&<div style={{position:'absolute',top:450,left:335,right:335,textAlign:'center',fontFamily:'Poppins',fontSize:40,fontWeight:900,color:'#1b1530'}}>RECREIO</div>}
 {(k===6||k===7||k===8&&!apaga)&&<div style={{position:'absolute',top:490,left:125,right:125,padding:20,background:'#fff6de',border:'7px solid #1b1530',borderRadius:22,fontFamily:'Poppins',fontWeight:900,fontSize:43,textAlign:'center',color:'#1b1530'}}>{k===6?'COMO TIRAR O LAG?':k===7?'SOLUÇÃO: REINICIAR':'REINICIANDO…'}</div>}
 {(k===9||k===10)&&!loop&&<div style={{position:'absolute',top:500,left:600,right:70,border:'7px solid #1b1530',borderRadius:20,background:'white',fontFamily:'Poppins',textAlign:'center',fontWeight:900,color:'#1b1530',overflow:'hidden'}}><div style={{background:'#df4765',padding:12,fontSize:39,color:'white'}}>CALENDÁRIO</div><div style={{padding:'20px 8px',fontSize:54}}>SEGUNDA<br/>FEIRA</div></div>}
 {apaga>0&&<AbsoluteFill style={{background:'#0d1020',opacity:apaga}}/>}
 {!seam&&<Legenda3D fala={F} fim={LAG_DUR}/>}
 </>;
};
const sons=[{t:0,s:'impacto',v:.18},{t:S[0]+1.3,s:'whoosh',v:.16},{t:AGUA+.8,s:'pop',v:.17},{t:PERNAS,s:'piu',v:.17},{t:S[3]+1.5,s:'erro',v:.12},{t:PRESENTE,s:'plim',v:.14},{t:CLIQUE,s:'tecla',v:.2},{t:APAGA,s:'grave',v:.15},{t:S[9],s:'plim',v:.15},{t:SEGUNDA,s:'risco',v:.18}];
export const ImaginaSoLag3D:React.FC=()=>{const {fps}=useVideoConfig();return <AbsoluteFill style={{background:'#c7e7ff'}}><ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[3,4,12],fov:45,near:.1,far:120}}><Cena/></ThreeCanvas><UI/>{tl.cenas.map((c,i)=><Sequence key={c.audio} from={Math.round(S[i]*fps)} layout='none'><Audio src={staticFile('videos/imagina-so-17-lag-na-vida-real-mwza4wli/'+c.audio)} playbackRate={F.vel}/></Sequence>)}<Audio src={staticFile('sfx/musica.wav')} loop volume={.035}/>{sons.map((s,i)=><Sequence key={i} from={Math.max(0,Math.round(s.t*fps))} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v}/></Sequence>)}</AbsoluteFill>;};
