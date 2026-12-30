// Conversation-directed gaze is deterministic in presentation time, including on seek.
// Gaze targets are scene positions, never the camera.
import * as T from 'three';
import {dialogue,cue} from './story.js';
import {fromStory} from './timing.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Q=()=>new T.Quaternion();
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const phase={lu:.21,meng:1.71,yun:3.19};
const responseNods={lu:[42.2,52.1,68.5,82.0,95.5,155.2,177.8],meng:[45.25,90.9,118.5,170.6,173.9,181.5],yun:[135.6,147.05,155.5,173.5,181.8]};
const nodTimes=Object.fromEntries(Object.entries(responseNods).map(([id,times])=>[id,times.map(fromStory)]));
const points=new Map(dialogue.map(a=>[a,fromStory(a[0])]));
// Natural short attention breaks, each actor has its own rhythm. The envelope
// avoids whiplash between eye contact, a thought, and returning to the speaker.
export function idleBeat(role,real){
 const s=phase[role]??0,u=real+s;
 return {breath:Math.sin(u*1.84+.7*Math.sin(u*.19)),
   shift:Math.sin(u*.54+.4*Math.sin(u*.33)),
   fingers:Math.sin(u*1.05)*Math.sin(u*.29),
   glance:ease((Math.sin(u*.84+.44*Math.sin(u*.38))-.46)/.44),
   nod:Math.pow(Math.max(0,Math.sin(u*1.18+.31*Math.sin(u*.39))),9)};
}
function addressee(a,role,t,hasYun){
 if(!a||a[2]==='narrator')return role==='yun'?'meng':role==='meng'?'lu':'thought';
 const who=a[2];
 if(who==='elder')return 'elder';
 if(who!==role){
  if(role==='yun'&&t>=119.4&&t<128.7)return 'thought'; // politely ignores the whispered suspicion
  return who;
 }
 if(role==='meng'){
  if(t>=98.1&&t<109.7)return 'yun';
  if(t>=124.1&&t<128.7)return 'lu';
  if(t>=129.1&&t<151.4)return 'yun';
  if(t>=151.4&&t<163.2)return hasYun?(t<156.1?'yun':'lu'):'lu';
  if(t>=175&&t<179.3)return 'lu';
  return 'lu';
 }
 if(role==='lu')return (t>=218.4?'yun':t>=184&&t<186.8?'outside':'meng');
 return t>=230?'crowd':t>=182.1?'lu':'meng';
}
export function createAttention(actors){
 const ids=Object.keys(actors);let snapshot={};
 function apply(t,real,{mode='carriage',elder}={}){
  const active=cue(t);let ix=dialogue.findLastIndex(a=>a[0]<=t);const line=dialogue[ix],prev=dialogue[ix-1];
  const hasYun=actors.yun.model.visible&&t>=97.15;
  const positions={};
  for(const id of ids)positions[id]=actors[id].face.face.getWorldPosition(V());
  const out={};snapshot={};
  for(const id of ids){
   const {model,rig,face}=actors[id];if(!model.visible)continue;
   let strength=1;
   if(mode==='carriage'){
    if(id==='lu')strength=t<30.2?0:ease((t-30.2)/.8);
    if(id==='meng')strength=t<30.2?0:ease((t-30.2)/.8);
    if(id==='yun')strength=t>=100.3&&t<109.66?.45:t<115.25?0:ease((t-115.25)/.85);
   }else if(mode==='arrival'){strength=.65;}
   else if(mode==='gate'&&id==='yun'&&t>=220.3&&t<229.1)strength=0;
   if(strength===0)continue;
   const p=positions[id],fq=face.face.getWorldQuaternion(Q()),forward=V(0,0,1).applyQuaternion(fq);
   const modelF=V(0,0,1).applyQuaternion(model.getWorldQuaternion(Q()));
   const beat=idleBeat(id,real);
   const speaking=active?.[2]===id;
   let targetKey=addressee(line,id,t,hasYun),oldKey=addressee(prev,id,prev?.[0]??t,hasYun);
   if(mode==='arrival')targetKey=oldKey='outside';
   if(mode==='gate'){
    if(t>=220.3&&id!=='yun')targetKey=oldKey='yun';
    if(t>=229.1&&id==='yun')targetKey=oldKey='crowd';
    if(t>=200&&t<205)targetKey=oldKey='mountain';
    if(t>=205&&t<210){targetKey=id==='lu'?'meng':id==='meng'?'lu':'lu';oldKey='mountain';}
    if(t>=210&&t<218.4)targetKey=oldKey='elder';
    if(t>=218.4&&t<220.3)targetKey=oldKey=id==='lu'?'yun':'lu';
   }
   const point=key=>{
    if(key==='thought')return p.clone().addScaledVector(modelF,1.2).add(V(0,-.95,0));
    if(key==='outside')return p.clone().add(V(.9,.1,2.3));
    if(key==='mountain')return V(0,18,31);
    if(key==='crowd')return V(0,2.0,6);
    if(key==='elder'&&elder)return elder.clone();
    if(key===id||!positions[key]||(key==='yun'&&!hasYun&&mode==='carriage'))return p.clone().addScaledVector(modelF,2).add(V(0,-.12,0));
    return positions[key].clone();
   };
   let target=point(oldKey).lerp(point(targetKey),ease((real-(points.get(line)??real)+.10)/.72));
   // In the carriage, thoughtful glances look toward lap/window, never into camera.
   // Yun is particularly restrained, and does not react as if the whispered comment was addressed to her.
   if(!speaking&&targetKey!=='thought'&&mode==='carriage'){
    const alt=id==='yun'&&hasYun?point('lu'):id==='lu'&&hasYun?point('yun'):point('thought');
    const down=point('thought');
    const glanceTarget=Math.sin(real*.34+phase[id])>0?alt:down;
    target.lerp(glanceTarget,beat.glance*(id==='yun'?.38:.32));
   }
   let dir=target.clone().sub(p).normalize();
   const fa=Math.atan2(forward.x,forward.z),ta=Math.atan2(dir.x,dir.z);
   const fp=Math.asin(clamp(forward.y,-1,1)),tp=Math.asin(clamp(dir.y,-1,1));
   const maxTurn=speaking?(id==='meng'?.40:.56):id==='yun'?.86:.78;
   const dyaw=clamp(wrap(ta-fa),-maxTurn,maxTurn)*strength;
   const deltaPitch=clamp(tp-fp,-.38,.43)*strength;
   const marked=Math.max(0,...nodTimes[id].map(at=>{const d=Math.abs(real-at)/.38;return d>=1?0:Math.cos(d*Math.PI/2)**2}));
   const nod=!speaking&&targetKey!=='thought'?Math.max(beat.nod*(id==='yun'?.037:id==='meng'?.075:.055),marked*(id==='yun'?.075:.11)):0;
   const yaw=fa+dyaw,pitch=clamp(fp+deltaPitch-nod+beat.breath*.012,-.5,.55);
   const desired=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
   const rotation=Q().setFromUnitVectors(forward,desired);
   const head=rig.b.Head.o, worldQ=head.getWorldQuaternion(Q());
   head.quaternion.copy(head.parent.getWorldQuaternion(Q()).invert().multiply(rotation.multiply(worldQ)));
   head.updateMatrixWorld(true);
   // Residual angle drives pupils separately, with a tiny eye-leading excursion.
   const local=dir.clone().applyQuaternion(face.face.getWorldQuaternion(Q()).invert());
   const x=clamp(Math.atan2(local.x,Math.max(.1,local.z))/.64,-1,1)*19;
   const y=clamp(-Math.atan2(local.y,Math.max(.1,local.z))/.45,-1,1)*12;
   out[id]={x,y,weight:strength};
   snapshot[id]={target:targetKey,headYaw:dyaw,headPitch:deltaPitch,pupilX:x,pupilY:y,glance:beat.glance};
  }
  return out;
 }
 return {apply,get snapshot(){return snapshot}};
}
