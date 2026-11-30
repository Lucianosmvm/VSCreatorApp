import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import audio from '../../public/videos/imagina-so-16-dez-segundos-no-futuro-mwz8r8v9/timeline.json';
import {Boneco3D,Caixa,Camera,Brilhos,Poeira} from './Bloco3D';
import {Cama3D,Tenis3D,PecaBrinquedo3D,Bola3D,Respingo3D,Mesa3D,Caderno3D,Celular3D,Relogio3D} from './Objetos3D';
import {SalaAula3D,CadeiraEscolar3D,CopoEscola3D} from './EscolaInterior3D';
import {Escola3D} from './Cenarios3D';
import {montarFala,Legenda3D,Marca3D,Flash} from './Camada2D';
import {useT,rampa} from './Bloco';

// Pausa curta após a fala para a ligação e a reação encerrarem a piada.
const tl={...audio,cenas:audio.cenas.map((c,i)=>({...c,dur:c.dur+(i===10?.65*1.05:0)}))};
const F=montarFala(tl,{vel:1.05,inicio:.1}),{S,W}=F;
export const FUTURO_DUR=F.fim+.2;
const PECA=W(1,'pecinha'),SUCO=W(3,'suco'),FUGA=W(4,'Entrou'),PROVA=W(5,'prova'),RESPOSTAS=W(6,'respostas'),LIGANDO=W(8,'ligando'),PAI=W(9,'Pai'),ESPERA=W(10,'Espera'),TOQUE=S[10]+audio.cenas[10].dur/1.05+.03;
type V3=[number,number,number];
const cenaDe=(t:number)=>S.reduce((k,s,i)=>t>=s?i:k,0);
const suave=(t:number,a:number,b:number)=>{const q=rampa(t,a,b);return q*q*(3-2*q);};
const visao=(k:number,d:number)=>k===0?d<1:k===2?d<.65:k===4?d<.7:k===6?d>.8:k===7||k===8&&d>1.35;
const Patio:React.FC=()=> <><Caixa p={[0,-.14,0]} s={[45,.25,45]} cor='#b9d1cd'/><Escola3D pos={[0,0,-5.3]}/>{[-1,1].map(l=><Caixa key={l} p={[l*4,.01,1.4]} s={[.06,.025,9]} cor='#f4f5dc' contorno={0}/>)}<Caixa p={[0,.012,-1]} s={[8,.025,.06]} cor='#f4f5dc' contorno={0}/></>;
const Quarto:React.FC=()=> <><Caixa p={[0,-.12,0]} s={[22,.2,22]} cor='#e7c79b'/><Caixa p={[0,3.5,-4.6]} s={[18,7,.2]} cor='#d5c7f0'/>{[-3,-1,1,3,5].map(x=><Caixa key={x} p={[x,.001,0]} s={[.025,.01,16]} cor='#bd976c' contorno={0}/>)}<Cama3D pos={[-3.1,0,-1.1]} esc={.85}/><Caixa p={[3.4,3.5,-4.4]} s={[2.5,2.6,.15]} cor='#fff1d7'/><Caixa p={[3.4,3.5,-4.29]} s={[2.2,2.3,.04]} cor='#9bdeff'/><Relogio3D pos={[-.2,4,-4.3]} esc={.4} h={7.5}/></>;
const Mundo:React.FC=()=>{
 const {t}=useT(),k=cenaDe(t),d=t-S[k],futuro=visao(k,d);
 let cam:V3=[3.1,4.2,11.5],alvo:V3=[0,2,0],fov=45;
 let fundo:React.ReactNode=<Patio/>,atores:React.ReactNode=null,objs:React.ReactNode=null;
 const filho:React.ComponentProps<typeof Boneco3D>={tipo:'filho',expr:'feliz',cabeca:[-.08,0],bracoE:[-.2,-.17],bracoD:[-.2,.17]};
 if(k<=1){
  fundo=<Quarto/>;cam=[3.2,4.1,11.6];alvo=[-.2,1.6,0];
  const caiu=k===0&&futuro?suave(d,.12,.55):0,pisou=k===1?suave(t,PECA-.35,PECA+.05):0,salto=k===1?Math.sin(Math.PI*rampa(d,.1,1.3))*.8:0;
  const x=k===1?-.6+suave(d,.1,1.25)*1.8:0;
  atores=<group position={[x,salto+pisou*Math.abs(Math.sin(t*16))*.2,0]} scale={[1+caiu*.25,1-caiu*.5,1+caiu*.15]}><Boneco3D {...filho} expr={caiu>.2||pisou>.2?'medo':'feliz'} boca={pisou>.2||caiu>.2?.8:0} pernaE={pisou>.2?-1.3:0} bracoE={[-1.3,-.8]} bracoD={[-1.3,.8]} cabeca={[.15,0]}/></group>;
  objs=<><Tenis3D pos={[0,0,.9]} rotY={.7}/><PecaBrinquedo3D pos={[1.3,0,.25]} esc={1.4}/>{!futuro&&k===0&&<Brilhos t={t} pos={[0,3,0]} raio={.7}/>}<Poeira t={t} t0={k===0?S[0]+.4:PECA} pos={[x,.05,0]}/></>;
  if(k===1&&pisou>.3){cam=[3.7,3.3,9.6];alvo=[1,1.6,0];}
 }
 if(k===2||k===3){
  cam=d<1.2?[3.6,4.1,12.8]:[2.5,3.8,10.7];alvo=[.4,2,0];
  const duck=k===2&&!futuro?suave(d,.7,1.1):k===3?1:0;
  const hit=k===3?suave(t,SUCO-.05,SUCO+.2):0;
  const bx=k===2?(futuro?-4+suave(d,0,.6)*3.1:-4+suave(d,.75,2.7)*5.1):1.1+suave(t,S[3],SUCO)*1.15;
  atores=<><group position={[-.8,0,.3]} scale={[1+duck*.25,1-duck*.48,1]}><Boneco3D {...filho} expr={futuro?'medo':'feliz'} bracoE={[-1.1,-.6]} bracoD={[-1.1,.6]}/></group><Boneco3D tipo='filho' pos={[2.4,0,-.1]} camisaCor='#efad43' boneCor='#8ac958' expr={hit>.2?'brava':'feliz'} cabeca={[.1,-.5]} bracoE={[-1.4,-.3]} bracoD={[-.4,.25]} pernaE={hit>.8?Math.sin(t*15)*.4:0} pernaD={hit>.8?-Math.sin(t*15)*.4:0}/></>;
  objs=<><Bola3D pos={[bx,2.1-hit*1.1,.65]} rot={[t*4,t*3,0]}/><group position={[1.75,1.6-hit*1.2,.8]} rotation={[hit*1.2,0,hit*.8]}><CopoEscola3D esc={1.4} corLiquido='#ffae39'/></group><Respingo3D t={t} t0={SUCO} pos={[2,1.8,.7]}/>{hit>.2&&<Caixa p={[2.4,1.5,.25]} s={[.85,.65,.05]} cor='#ff7b29' contorno={.02}/>}</>;
  if(k===3&&hit>.2){cam=[3.7,3.5,8.9];alvo=[1.6,2.1,.1];}
 }
 if(k===4){
  const corre=suave(t,FUGA-.7,S[5]-.05),x=futuro?1.1:-corre*3.3;
  cam=[3.8,4.4,12];alvo=[-1,2,0];
  atores=<><Boneco3D {...filho} pos={[x,Math.abs(Math.sin(t*13))*.15,0]} expr='medo' rotY={-.5} bracoE={[-1.4,-.4]} bracoD={[-.4,.5]} pernaE={Math.sin(t*16)*.6} pernaD={-Math.sin(t*16)*.6}/><Boneco3D tipo='filho' pos={[2.3-corre*1.5,0,-1.1]} camisaCor='#efad43' boneCor='#8ac958' expr='brava' pernaE={Math.sin(t*16)*.6} pernaD={-Math.sin(t*16)*.6} bracoD={[-1.3,.5]}/></>;
  objs=<><Caixa p={[-3.9,1.9,-1.1]} s={[2.6,3.8,.14]} cor='#8b6545'/><Caixa p={[-3.9,1.9,-.98]} s={[2.1,3.5,.05]} cor='#9ad5e8'/></>;
 }
 if(k>=5&&k<=8){
  fundo=<SalaAula3D/>;cam=[3.5,4.2,11.5];alvo=[-.4,2,.1];
  const prof:React.ComponentProps<typeof Boneco3D>={tipo:'pai',pos:[-2.8,0,-1.7],social:true,oculos:true,camisaCor:'#eee2bc',calcaCor:'#564d76',expr:'brava',cabeca:[0,.4],bracoD:[-1.4,.45]};
  const sentado=k>=6,entrega=k===8&&!futuro;
  atores=<><Boneco3D {...filho} pos={[0,sentado?.2:0,.1]} expr={k===6?'feliz':'medo'} cabeca={[k===7?-.65:.1,k===7?Math.sin(t*2)*.1:0]} pernaE={sentado?-Math.PI/2:0} pernaD={sentado?-Math.PI/2:0} bracoE={[-1.2,-.4]} bracoD={[-1.2,.4]}/><Boneco3D {...prof} segura={k===5?<Caderno3D pos={[0,.1,.08]} rot={[2.8,0,0]} esc={1.2} escrita={.7}/>:k===8&&futuro?<Celular3D pos={[0,-.2,.1]} rot={[1.4,0,0]} esc={1.8}/>:undefined}/><Boneco3D tipo='filho' pos={[2.7,.2,-1.3]} camisaCor='#af82d8' boneCor='#ef7aa5' pernaE={-Math.PI/2} pernaD={-Math.PI/2} cabeca={[.2,-.4]} bracoD={[-1.4,.2]}/></>;
  objs=<><Mesa3D pos={[0,0,1.4]} esc={.74}/><Caderno3D pos={[entrega?-suave(d,.1,1)*1.4:0,1.0,1.4]} esc={.76} escrita={0}/><CadeiraEscolar3D pos={[0,0,-.8]}/><Mesa3D pos={[-2.8,0,-.2]} esc={.8}/><Relogio3D pos={[3.9,4.3,-5.15]} esc={.38} h={8+(k===7?10/3600:0)}/></>;
  if(k===5&&d<1.1){cam=[-3,3.7,8.5];alvo=[-2.2,2.35,-1];}
  if(k===6||k===7){cam=[1.8,3.4,8];alvo=[0,2.2,.1];}
  if(k===8&&futuro){cam=[-2.4,3.7,8];alvo=[-2.1,2.3,-.9];}
 }
 if(k>=9){
  cam=[3.2,4.2,11.3];alvo=[.2,2.1,.1];
  const toca=k===10&&t>TOQUE||k===11;
  atores=<><Boneco3D {...filho} pos={[-1.2,0,.2]} expr={toca?'medo':'feliz'} cabeca={[toca?.25:-.15,.4]} bracoE={[-1.45,.85]} bracoD={[-1.45,-.85]} boca={k===9&&t>PAI||k===10&&t>ESPERA&&t<S[10]+audio.cenas[10].dur/1.05?.25+.5*Math.abs(Math.sin(t*18)):0}/><Boneco3D tipo='pai' pos={[1.5,0,-.2]} expr={toca?'brava':'feliz'} cabeca={[.1,-.4]} bracoE={toca?[-1.4,-.5]:[-.2,-.1]} bracoD={[-.5,.2]} boca={k===10&&t<ESPERA?.3+.5*Math.abs(Math.sin(t*18)):0} segura={toca?<Celular3D pos={[0,-.4,.12]} rot={[.5,0,0]} esc={1.7}/>:undefined}/></>;
  if(k===9&&d<.9){cam=[3.9,4.3,13];}
  if(k===10){cam=t<ESPERA?[2.5,3.5,8.5]:t<TOQUE?[.5,3.5,8.8]:[3.2,3.5,9.8];alvo=t<ESPERA?[1.5,2.35,-.2]:t<TOQUE?[-1.2,2.3,.2]:[.2,2.2,0];}
  if(k===11){const q=suave(d,1.6,3.1);objs=<Bola3D pos={[0,1.2+q*2.2,-2+q*10]} rot={[t*4,t*2,0]} esc={1+q*.5}/>;}
 }
 return <><Camera pos={cam} alvo={alvo} fov={fov}/><ambientLight intensity={.65}/><hemisphereLight args={['#e7f4ff','#d9b486',.65]}/><directionalLight position={[5,12,8]} intensity={1.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16}/>{fundo}{atores}{objs}</>;
};
const UI:React.FC=()=>{const {t}=useT(),k=cenaDe(t),d=t-S[k],futuro=visao(k,d);return <><Marca3D/><div style={{position:'absolute',left:75,right:75,top:190,fontFamily:'Poppins',fontSize:65,fontWeight:900,lineHeight:1.06,textAlign:'center',color:'#ffd23f',WebkitTextStroke:'11px #1b1530',paintOrder:'stroke fill'}}>10 SEGUNDOS<br/>NO FUTURO!</div>
 <div style={{position:'absolute',left:135,right:135,top:365,padding:'12px 20px',border:'6px solid #1b1530',borderRadius:20,background:futuro?'#6cf3f3':'#fff0cf',fontFamily:'Poppins',fontWeight:900,fontSize:42,color:'#1b1530',textAlign:'center'}}>{futuro?'VISÃO · +10 SEGUNDOS':k===10&&t>TOQUE?'10 SEGUNDOS DEPOIS':'AGORA'}</div>
 {futuro&&<AbsoluteFill style={{border:'18px solid #6cf3f3',background:'rgba(43,207,246,.05)',pointerEvents:'none'}}/>}
 {k===7&&d>.6&&<div style={{position:'absolute',top:515,left:170,right:170,padding:16,border:'6px solid #1b1530',borderRadius:18,background:'#ffe2e7',fontFamily:'Poppins',fontWeight:900,fontSize:43,textAlign:'center',color:'#a62646'}}>RESPOSTAS: 0</div>}
 {k===10&&t>TOQUE&&<div style={{position:'absolute',right:110,top:550,padding:16,background:'#fff5d5',border:'6px solid #1b1530',borderRadius:25,fontFamily:'Poppins',fontSize:48,fontWeight:900,color:'#1b1530'}}>📞 ESCOLA</div>}
 <Legenda3D fala={F} fim={FUTURO_DUR}/></>;};
const sons=[{t:S[0]+.2,s:'impacto',v:.2},{t:S[0]+1,s:'whoosh',v:.15},{t:PECA,s:'piu',v:.18},{t:S[2]+.7,s:'whoosh',v:.2},{t:SUCO,s:'pop',v:.22},{t:FUGA,s:'freio',v:.18},{t:PROVA,s:'grave',v:.16},{t:RESPOSTAS,s:'aura',v:.13},{t:S[7]+.3,s:'erro',v:.14},{t:LIGANDO,s:'plim',v:.15},{t:TOQUE,s:'plim',v:.2},{t:TOQUE+.22,s:'plim',v:.18},{t:TOQUE+.44,s:'plim',v:.16},{t:S[11]+2.5,s:'whoosh',v:.2}];
export const ImaginaSoFuturo3D:React.FC=()=>{const {fps}=useVideoConfig();return <AbsoluteFill style={{background:'#c7eaff'}}><ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[3,4,12],fov:45,near:.1,far:120}}><Mundo/></ThreeCanvas><UI/><Flash picos={[1.1,S[2]+.65,S[4]+.7,FUTURO_DUR-.06]}/>{audio.cenas.map((c,i)=><Sequence key={c.audio} from={Math.round(S[i]*fps)} layout='none'><Audio src={staticFile('videos/imagina-so-16-dez-segundos-no-futuro-mwz8r8v9/'+c.audio)} playbackRate={F.vel}/></Sequence>)}<Audio src={staticFile('sfx/musica.wav')} loop volume={.035}/>{sons.map((s,i)=><Sequence key={i} from={Math.max(0,Math.round(s.t*fps))} layout='none'><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v}/></Sequence>)}</AbsoluteFill>;};
