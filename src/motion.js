import {YUN_START,YUN_STAGE} from './staging.js';
import {cue,wagonZ} from './story.js';
import * as T from 'three';
import {idleBeat} from './attention.js';
import {fromStory} from './timing.js';
import {auraState} from './aura.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Q=()=>new T.Quaternion();
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const UP=V(0,1,0);
const pos=o=>o.getWorldPosition(V());
const worldQ=o=>o.getWorldQuaternion(Q());
function setWorldQ(o,q){o.quaternion.copy(worldQ(o.parent).invert().multiply(q));o.updateMatrixWorld(true);}
export function setupRig(model) {
 model.updateMatrixWorld(true);
 const b={};
 model.traverse(o=>{if(o.isBone)b[o.name]={o,q:o.quaternion.clone(),p:o.position.clone(),w:worldQ(o)};});
 const chain={};
 for(const side of ['L','R'])for(const [a,c,d] of [['Leg','Shin','Foot'],['Arm','Forearm','Hand']]){
  const A=b[a+'_'+side].o,C=b[c+'_'+side].o,D=b[d+'_'+side].o;
  chain[a+'_'+side]={A,C,D,l1:pos(A).distanceTo(pos(C)),l2:pos(C).distanceTo(pos(D)),endBase:worldQ(D)};
 }
 const skirt=[];model.traverse(o=>{if(o.isSkinnedMesh&&o.name.includes('V19_')){o.geometry=o.geometry.clone();const attr=o.geometry.attributes.position;skirt.push({o,attr,rest:attr.array.slice()});}});
 return {model,b,chain,skirt,errors:{}};
}
function reset(r){for(const {o,q,p} of Object.values(r.b)){o.quaternion.copy(q);o.position.copy(p);}r.model.updateMatrixWorld(true);r.errors={};}
function fk(r,n,x=0,y=0,z=0){const b=r.b[n];if(!b)return;b.o.quaternion.copy(b.q).multiply(Q().setFromEuler(new T.Euler(x,y,z)));b.o.updateMatrixWorld(true);}
function aim(b,child,target){
 const h=pos(b),old=pos(child).sub(h).normalize(),dir=target.clone().sub(h).normalize();
 if(old.lengthSq()<.5||dir.lengthSq()<.5)return;
 setWorldQ(b,Q().setFromUnitVectors(old,dir).multiply(worldQ(b)));
}
function solve(r,key,target,pole,groundFoot=false,yaw=0,pitch=0){
 const {A,C,D,l1,l2,endBase}=r.chain[key],h=pos(A),dvec=target.clone().sub(h),distance=dvec.length(),dir=dvec.normalize();
 const d=clamp(distance,Math.abs(l1-l2)+.001,l1+l2-.002), X=(l1*l1+d*d-l2*l2)/(2*d),H=Math.sqrt(Math.max(0,l1*l1-X*X));
 let bend=pole.clone().addScaledVector(dir,-pole.dot(dir));
 if(bend.lengthSq()<.0001)bend=V(0,0,1).addScaledVector(dir,-dir.z);
 if(bend.lengthSq()<.0001)bend=V(1,0,0).addScaledVector(dir,-dir.x);
 bend.normalize();
 const midpoint=h.clone().addScaledVector(dir,X).addScaledVector(bend,H),reach=h.clone().addScaledVector(dir,d);
 aim(A,C,midpoint);aim(C,D,reach);
 if(groundFoot){const heading=Q().setFromAxisAngle(UP,yaw);const pitchQ=Q().setFromAxisAngle(V(1,0,0),pitch);setWorldQ(D,heading.multiply(pitchQ).multiply(endBase));}
 r.errors[key]=pos(D).distanceTo(target);
}
function dirYaw(yaw){return V(Math.sin(yaw),0,Math.cos(yaw));}
function rightYaw(yaw){return V(Math.cos(yaw),0,-Math.sin(yaw));}
function offset(x,y,z,yaw,lateral,forward,height){return V(x,y+height,z).addScaledVector(rightYaw(yaw),lateral).addScaledVector(dirYaw(yaw),forward);}
function root(r,x,y,z,yaw,lean=0,roll=0,twist=0,headTurn=0,headPitch=0){
 r.model.position.set(x,y,z);r.model.rotation.set(0,yaw,0);reset(r);
 fk(r,'Pelvis',0,0,roll*.25);fk(r,'Torso',lean,twist,roll);fk(r,'Head',headPitch,headTurn,-roll*.28);
 r.model.updateMatrixWorld(true);
}
function legs(r,lf,rf,yaw,pitchL=0,pitchR=0){
 const forward=dirYaw(yaw);
 solve(r,'Leg_L',lf,forward,true,yaw,pitchL);solve(r,'Leg_R',rf,forward,true,yaw,pitchR);
}
function arms(r,lt,rt,yaw){
 const f=dirYaw(yaw),right=rightYaw(yaw);
 solve(r,'Arm_L',lt,right.clone().multiplyScalar(.18).addScaledVector(f,-1));solve(r,'Arm_R',rt,right.clone().multiplyScalar(-.18).addScaledVector(f,-1));
}
function stepped(t,period,speed,origin,heading,lateral,phase){
 const q=t/period+phase,n=Math.floor(q),u=q-n,stance=.61,step=period*speed;
 const move=u<stance?0:smooth((u-stance)/(1-stance));
 const h=u<stance?0:Math.sin(Math.PI*(u-stance)/(1-stance))*.21;
 const advance=(n-phase+stance*.5+move)*step;
 return {p:origin.clone().addScaledVector(dirYaw(heading),advance).addScaledVector(rightYaw(heading),lateral).add(V(0,.08+h,0)),pitch:u<stance?0:-.16*Math.sin(Math.PI*(u-stance)/(1-stance))};
}
// Keyframed foot trajectories. Hold keys preserve the planted foot during weight transfer.
function track(t,keys,arc=0){
 if(t<=keys[0][0])return V(...keys[0].slice(1));
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){
  const a=keys[i-1],b=keys[i],u=clamp((t-a[0])/(b[0]-a[0])),v=smooth(u),p=V(...a.slice(1)).lerp(V(...b.slice(1)),v);
  if(arc&&V(...a.slice(1)).distanceTo(V(...b.slice(1)))>.015)p.y+=Math.sin(Math.PI*u)*arc;
  return p;
 }
 return V(...keys.at(-1).slice(1));
}
const floor=.08,low=.58,upper=1.03,deck=1.57;
const SZ=-1.62;
const widened=x=>x+.30*clamp((x+.12)/.82);
const BOARD_L=[
 [23.5,2.31,floor,SZ+.23],[24.1,1.58,low,SZ+.23],[24.60,1.58,low,SZ+.23],
 [25.04,.91,upper,SZ+.23],[25.63,.91,upper,SZ+.23],
 [26.15,.30,deck,SZ+.23],[26.80,.30,deck,SZ+.23],
 [27.43,-.28,deck,-1.44],[28.02,-.28,deck,-1.44],[28.75,-.35,deck,-.99],
 [29.5,-.35,deck,-1.47],[30.1,-.35,deck,-1.47]
];
const BOARD_R=[
 [23.5,2.31,floor,SZ-.23],[24.1,2.31,floor,SZ-.23],[24.62,1.58,low,SZ-.23],[25.04,1.58,low,SZ-.23],
 [25.64,.91,upper,SZ-.23],[26.15,.91,upper,SZ-.23],[26.82,.30,deck,SZ-.23],
 [27.43,.30,deck,SZ-.23],[28.02,.18,deck,-1.06],[28.75,.13,deck,-.99],
 [29.5,.13,deck,-1.47],[30.1,.13,deck,-1.47]
];
const ROOT_BOARD=[
 [23.5,2.31,-.075,SZ],[24.1,2.04,-.13,SZ],[24.62,1.65,.335,SZ],
 [25.04,1.43,.43,SZ],[25.64,.98,.76,SZ],[26.15,.80,.87,SZ],
 [26.82,.32,1.26,SZ],[27.43,-.03,1.28,-1.50],[28.02,-.10,1.26,-1.17],
 [28.75,-.11,1.24,-.93],[30.1,-.11,1.06,-.96]
];
export function animateLu(r,t,wagz=-2.2,real=fromStory(t)){
 let yaw=0,x=1.55,y=-.075,z=-5.0+Math.min(t,7.5)*.75;
 let lean=.08,roll=0,twist=0,headTurn=0,headPitch=0,lf,rf,lt,rt,lp=0,rp=0;
 if(t<7.7){
  const origin=V(1.55,0,-5),s=Math.min(t,7.5),phase=s/1.08,fade=1-smooth((t-7.12)/.58);
  const L=stepped(s,1.08,.75,origin,0,.245,0),R=stepped(s,1.08,.75,origin,0,-.245,.5);
  x+=.043*Math.sin(phase*2*Math.PI);y+=.015*Math.cos(phase*4*Math.PI)-.025;roll=.035*Math.sin(phase*2*Math.PI);twist=.07*Math.sin(phase*2*Math.PI);
  lf=L.p.lerp(V(1.55+.245,floor,.625+.10),1-fade);rf=R.p.lerp(V(1.55-.245,floor,.625-.14),1-fade);lp=L.pitch*fade;rp=R.pitch*fade;
  lt=offset(x,y,z,yaw,.65,Math.sin(phase*Math.PI*2)*.27,1.075+.05*Math.abs(Math.sin(phase*2*Math.PI)));rt=offset(x,y,z,yaw,-.65,-Math.sin(phase*Math.PI*2)*.27,1.075+.05*Math.abs(Math.sin(phase*2*Math.PI)));
 }else if(t<11){
  z=.625;let squat=smooth((t-7.7)/.52)*(1-smooth((t-10.15)/.85));let pull=smooth((t-8.9)/.62)*(1-smooth((t-9.7)/.7));
  y=-.075-.20*squat+.13*pull;lean=.12+.30*squat;roll=.05*Math.sin(t*7)*squat;headPitch=.16*squat;
  lf=V(x+.245,floor,.725);rf=V(x-.245,floor+pull*.37,.485+.35*pull);
  lt=offset(x,y,z,0,.80,.09,1.27+.12*pull);rt=offset(x,y,z,0,-.80,.25,1.18+.18*pull);
 }else if(t<20.1){
  z=.625;y=-.095+.006*Math.sin(t*2);yaw=-Math.PI*.5*smooth((t-11)/1.2);
  // Hear the horse behind him, turn over his shoulder, then settle toward the cabin.
  const behind=smooth((t-11)/1.2)*(1-smooth((t-12.5)/2.2));
  yaw-=.70*behind;
  headTurn=-.12*smooth((t-11.3)/.3)-.20*behind;headPitch=-.04;lean=.025;const s=rightYaw(yaw);
  lf=V(x,floor,z).addScaledVector(s,.245);rf=V(x,floor,z).addScaledVector(s,-.245);
 }else if(t<23.5){
  // Short approach: actual stepping along the path to the carriage stair.
  const u=(t-20.1)/3.4,from=V(1.55,0,.625),to=V(widened(2.31),0,SZ),delta=to.clone().sub(from),dist=delta.length(),pathYaw=Math.atan2(delta.x,delta.z);
  const f=smooth(u),p=from.clone().lerp(to,f);x=p.x;z=p.z;y=-.12+.015*Math.sin(u*Math.PI*10);
  // Foot targets follow a stepped path during translation. The extents are blended into the settled end pose.
  const walkT=f*3.4,fadeIn=smooth(u/.12),fadeOut=smooth((1-u)/.14),turnOut=smooth((u-.78)/.22);
  yaw=mix(-Math.PI/2,pathYaw-2*Math.PI,fadeIn);yaw=mix(yaw,-Math.PI/2,turnOut);
  const l=stepped(walkT,.90,dist/3.4,from,pathYaw,.245,0),rr=stepped(walkT,.90,dist/3.4,from,pathYaw,-.245,.5);
  lf=l.p.lerp(offset(x,0,z,yaw,.245,0,floor),1-fadeIn*fadeOut);rf=rr.p.lerp(offset(x,0,z,yaw,-.245,0,floor),1-fadeIn*fadeOut);
  lean=.075;roll=.025*Math.sin(walkT*7);lt=offset(x,y,z,yaw,.64,Math.sin(walkT*7)*.21,1.1);rt=offset(x,y,z,yaw,-.64,-Math.sin(walkT*7)*.21,1.1);
 }else{
  const p=track(t,ROOT_BOARD);x=widened(p.x);y=p.y;z=p.z;yaw=-Math.PI/2;
  yaw=mix(yaw,-Math.PI,smooth((t-27.4)/1.3));
  lf=track(t,BOARD_L,.11);rf=track(t,BOARD_R,.11);lf.x=widened(lf.x);rf.x=widened(rf.x);
  const climbing=smooth((t-23.5)/.5)*(1-smooth((t-26.5)/.8)),sitting=smooth((t-28.6)/1.5);
  lean=.22*climbing+.17*sitting-.13*smooth((t-30.1)/.5);headPitch=-.10*climbing+.06*sitting;
  const grip=smooth((t-24.75)/.45)*(1-smooth((t-26.30)/.50));
  // Front pillar is fixed to the carriage. The near hand grips its outer surface.
  const post=V(.755+.22,2.59,-.86);
  lt=offset(x,y,z,yaw,.68,.15,1.15).lerp(post,grip);
  rt=offset(x,y,z,yaw,-.67,.12,1.13).lerp(offset(x,y,z,yaw,-.74,.32,1.26),climbing*.60);
  if(t>28.6){const sit=smooth((t-28.6)/1.5);lt.lerp(offset(x,y,z,yaw,.34,.36,1.16),sit);rt.lerp(offset(x,y,z,yaw,-.34,.38,1.16),sit);}
  if(t>30.2){
   const say=cue(t),gesture=say?.[2]==='lu'?smooth((t-say[0])/.35)*smooth((say[1]-t)/.4):0;
   const b=idleBeat('lu',real),idle=1-gesture;
   lean+=.018*b.breath+.019*b.shift;roll+=.018*b.shift;twist+=.025*b.shift;
   headTurn=.04*b.shift;headPitch+=.018*b.breath;
   lt.add(V(.018*b.fingers,.025*b.breath,.023*b.shift));
   rt.lerp(offset(x,y,z,yaw,-.22,.40,1.55+.07*Math.sin(real*4)),gesture*.72);
   rt.add(V(.012*b.fingers,.020*b.shift*idle,.022*b.breath*idle));
   if(say?.[2]!=='lu'&&t>=156&&t<163.2){lean+=.045*b.glance;lt.y+=.06*b.glance;}
   if(t>=119&&t<124){headTurn=-.13;lean+=.09;}
  }
 }
 root(r,x,y,z,yaw,lean,roll,twist,headTurn,headPitch);
 legs(r,lf,rf,yaw,lp,rp);
 if(!lt)lt=offset(x,y,z,yaw,.65,.025,1.10);
 if(!rt)rt=offset(x,y,z,yaw,-.65,.025,1.10);
 arms(r,lt,rt,yaw);
 if(t>=30.1){r.model.position.z+=wagz+2.2;r.model.updateMatrixWorld(true);z+=wagz+2.2;}
 return {x,y,z,yaw};
}
export function animateMeng(r,t,wagz,real=fromStory(t)){
 const x=-.63,y=1.06,z=wagz-2.12,yaw=.10;
 const invitation=smooth((t-14.9)/.5)*(1-smooth((t-19.3)/.55)),inviteYun=smooth((t-100.1)/.45)*(1-smooth((t-106.6)/.5));
 const say=cue(t),speaking=say?.[2]==='meng'?smooth((t-say[0])/.35)*smooth((say[1]-t)/.4):0;
 const notice=smooth((t-97.65)/.38)*(1-smooth((t-99.4)/.46));
 const wave=Math.max(invitation,inviteYun);
 const b=idleBeat('meng',real),listening=1-speaking;
 root(r,x,y,z,yaw,.03+.031*b.breath+.028*b.shift,.024*b.shift,.11*wave+.12*notice+.035*b.shift,.58*wave+.64*notice+.05*b.shift,-.03+.055*notice+.024*b.breath);
 legs(r,offset(x,0,z,yaw,.245,.53,deck),offset(x,0,z,yaw,-.245,.52,deck),yaw);
 const lt=offset(x,y,z,yaw,.34,.37,1.14),rt=offset(x,y,z,yaw,-.34,.34,1.14);
 lt.lerp(V(x+.99,2.98+.055*Math.sin(t*7),z+.54+.04*Math.sin(t*6)),wave*.94);
 rt.lerp(offset(x,y,z,yaw,-.48,.43,1.43+.09*Math.sin(real*3.5)),speaking*.85);
 // Brief raised hand when Meng calls for the carriage to stop.
 lt.lerp(V(x+.88,2.99,z+.55),notice*.86);
 lt.add(V(.018*b.shift,.035*b.breath*listening,.027*b.fingers));rt.add(V(.018*b.fingers,.03*b.shift*listening,.023*b.breath));
 arms(r,lt,rt,yaw);
}
export function animateYun(r,t,wagz,real=fromStory(t)){
 r.model.visible=t>=97.15;
 if(t<97.15)return;
 const stopZ=wagonZ(100);
 let x=widened(2.31),y=-.10,z=stopZ+.58,yaw=-Math.PI/2,lean=.025,lf,rf,lt,rt;
 if(t<107.4){
  const u=smooth((t-97.15)/2.85),f=1-u;z-=f*1.25;yaw=mix(0,-Math.PI/2,smooth((t-99.8)/1.1));y+=.014*Math.sin(t*8)*f;
  lf=offset(x,0,z,yaw,.245,0,floor+Math.max(0,Math.sin(t*6))*f*.18);
  rf=offset(x,0,z,yaw,-.245,0,floor+Math.max(0,-Math.sin(t*6))*f*.18);
  root(r,x,y,z,yaw,.02,0,0,0,-.03);legs(r,lf,rf,yaw);
  let nod=smooth((t-107)/.35);
  arms(r,offset(x,y,z,yaw,.60,.10,1.13),offset(x,y,z,yaw,-.60,.10,1.13+.04*nod),yaw);return;
 }
 if(t<111.55){
  const mapped=23.5+(t-107.4)*.95;
  animateLu(r,mapped);r.model.position.z+=stopZ+2.2;r.model.updateMatrixWorld(true);return;
 }
 // Walk across the cabin and lower onto the third, side-facing cushion.
 const u=smooth((t-111.55)/3.7);
 x=mix(-.02,-1.79,u);z=stopZ+mix(.68,-.58,u);y=mix(1.28,1.06,smooth((t-113.4)/1.85));
 yaw=mix(-Math.PI/2,Math.PI/2,smooth((t-112.8)/2.45));
 if(t>=115.25){x=-1.79;z=wagz-.58;y=1.06;yaw=Math.PI/2;}
 const sitting=smooth((t-113.0)/2.25),stride=1-sitting;
 lf=offset(x,0,z,yaw,.245,.05+.46*sitting,deck+Math.max(0,Math.sin((t-111.55)*8))*stride*.14);
 rf=offset(x,0,z,yaw,-.245,.05+.46*sitting,deck+Math.max(0,-Math.sin((t-111.55)*8))*stride*.14);
 const say=cue(t),speaking=say?.[2]==='yun'?smooth((t-say[0])/.28)*smooth((say[1]-t)/.32):0;
 const b=idleBeat('yun',real),settled=smooth((t-115.25)/.65);
 let nod=speaking*.045*Math.sin(real*2.7);
 root(r,x,y,z,yaw,.035+.06*sitting+settled*(.012*b.breath+.014*b.shift),settled*.012*b.shift,settled*.018*b.shift,.04*b.shift,-.045+nod+.012*b.breath*settled);legs(r,lf,rf,yaw);
 lt=offset(x,y,z,yaw,.34,.37,1.14);rt=offset(x,y,z,yaw,-.34,.34,1.14);
 rt.lerp(offset(x,y,z,yaw,-.24,.40,1.37),speaking*.40);
 // Hands stay near the lap; tiny independent sleeve/hand shifts rather than a repeated wave.
 lt.add(V(.012*b.fingers,.016*b.breath,.025*b.shift).multiplyScalar(settled));rt.add(V(-.009*b.fingers,.018*b.shift,.017*b.breath).multiplyScalar(settled));arms(r,lt,rt,yaw);
}

// Grounded and airborne blocking for the mountain-gate sequence. Foot targets
// follow each supporting lotus; elbows, knees and head remain articulated.
export function finalePose(r,{x,y=0,z,yaw=0,time=0,kind='stand',look=0,pitch=0,gesture=0,speed=0,role='lu',real=fromStory(time)}){
 let phase=time*6.6,walk=kind==='walk'?1:0,fly=kind==='fly'?1:0;
 const b=idleBeat(role,real),still=1-walk;
 let bob=walk*(.025*Math.cos(phase*2))+.009*b.breath*still,lean=walk*.065+fly*.03+.017*b.breath*still;
 root(r,x,y-.075+bob,z,yaw,lean,.025*walk*Math.sin(phase)+.017*b.shift*still,.023*b.shift*still,look,pitch+.014*b.breath*still);
 const fL=offset(x,y,z,yaw,.245,.23*walk*Math.sin(phase),floor+.16*walk*Math.max(0,Math.cos(phase)));
 const fR=offset(x,y,z,yaw,-.245,-.23*walk*Math.sin(phase),floor+.16*walk*Math.max(0,-Math.cos(phase)));
 legs(r,fL,fR,yaw);
 const l=offset(x,y,z,yaw,.62,.06+.20*walk*Math.sin(phase),1.08);
 const rr=offset(x,y,z,yaw,-.62,.06-.20*walk*Math.sin(phase),1.08);
 rr.lerp(offset(x,y,z,yaw,-.44,.43,1.48),gesture);l.lerp(offset(x,y,z,yaw,.42,.30,1.24),gesture*.35);
 l.add(V(.022*b.fingers,.025*b.breath,.024*b.shift).multiplyScalar(still));rr.add(V(.018*b.shift,.023*b.fingers,.027*b.breath).multiplyScalar(still));
 arms(r,l,rr,yaw);
}

// Secondary motion driven by the same story clock; resetting from rest makes seeking deterministic.
export function animateAccessories(r,role,t,real=fromStory(t)){
 if(!r.model.visible)return;
 const travelling=role==='lu'&&t<20||role==='yun'&&t>=98&&t<115.25||role==='yun'&&t>=220.3&&t<229.1;
 const ascent=role==='yun'&&t>=220.3&&t<230.12;
 const ceremonial=role==='yun'?auraState(t).level:0;
 const a=(ascent?.095:travelling?.048:.018)+.052*ceremonial,phase=role==='yun'?2.3:role==='meng'?1.2:0;
 fk(r,'HairTail',a*Math.sin(real*(ascent?2.1:2.6)+phase)+(ascent?.075:0)+.036*ceremonial,a*.62*Math.cos(real*(ascent?1.5:1.7)+phase),a*.85*Math.sin(real*(ascent?1.8:2.1)+phase));
 if(role==='yun')updateSkirt(r,t,real);
 for(const [side,sign] of [['L',1],['R',-1]])fk(r,'Ornament_'+side,(.045+.032*ceremonial)*Math.sin(real*2.9+sign*.4),.018*Math.sin(real*1.5+phase),(.032+.024*ceremonial)*Math.cos(real*3.4+sign*.7));
}

// Yun Zhi's ceremonial lotus step is not a walk cycle. Her center glides
// on a continuous path while alternating toes meet the flowers at known times.
export const LOTUS_START=220.3, LOTUS_ARRIVE=228.8, LOTUS_COUNT=9;
const lotusInterval=(LOTUS_ARRIVE-LOTUS_START)/(LOTUS_COUNT-1);
export function lotusAnchor(j){
 const f=j/(LOTUS_COUNT-1);
 return {x:YUN_START.x+(j===0||j===LOTUS_COUNT-1?0:j%2?.19:-.19),y:YUN_STAGE.y*f,z:YUN_START.z+(YUN_STAGE.z-YUN_START.z)*f,t:LOTUS_START+j*lotusInterval,side:j%2?'L':'R'};
}
export function lotusPath(t){
 let u=clamp((t-LOTUS_START)/(LOTUS_ARRIVE-LOTUS_START));
 const edge=.075;if(u<edge){const q=u/edge;u=edge*q*q*(2-q);}else if(u>1-edge){const q=(1-u)/edge;u=1-edge*q*q*(2-q);}
 // Smooth endpoint easing, linear interior so each flower contact remains at
 // its authored cue. The little rise between flowers is deliberately restrained.
 const p=u*(LOTUS_COUNT-1),arc=Math.sin(Math.PI*(p-Math.floor(p)))**2;
 return {x:YUN_START.x,y:YUN_STAGE.y*u+.045*arc,z:YUN_START.z+(YUN_STAGE.z-YUN_START.z)*u,u,p};
}
export function poseLotusYun(r,t,real=fromStory(t)){
 const {x,y,z,u,p}=lotusPath(t),turn=smooth((t-228.82)/1.30),yaw=Math.PI*turn;
 const entry=smooth((t-LOTUS_START)/.42),exit=1-smooth((t-228.25)/.55),flow=entry*exit;
 const a=idleBeat('yun',real),phase=p*Math.PI;
 root(r,x,y-.075+.018*flow*Math.sin(phase*2),z,yaw,.012*flow+.009*a.breath,.012*flow*Math.sin(phase),.025*flow*Math.sin(phase),.06*flow*Math.sin(phase*.5),-.045*flow);
 const feet={}; const pitches={};
 for(const [side,sign] of [['L',1],['R',-1]]){
  const stride=sign*Math.cos(phase);
  const lift=.10*flow*(.5+.5*sign*Math.sin(phase));
  const foot=offset(x,y,z,yaw,sign*(.245-.055*flow),.20*flow*stride,.112+lift);
  let pitch=-.22*flow*(.5+.5*stride);
  // Near its contact, exactly pin the corresponding ankle to the lotus center.
  // A short smooth blend places and releases the foot without sliding.
  for(let j=1;j<LOTUS_COUNT-1;j++){
   const anchor=lotusAnchor(j);
   if(anchor.side!==side)continue;
   const dt=Math.abs(t-anchor.t);
   if(dt<.18){
    const w=1-smooth(dt/.18);
    foot.lerp(V(anchor.x,anchor.y+.145,anchor.z),w);
    pitch*=1-w;
   }
  }
  if(t>=LOTUS_ARRIVE){
   // both feet rest on the wide central flower during the unhurried turn.
   foot.copy(offset(x,y,z,yaw,sign*.245,0,.145));pitch=0;
  }
  feet[side]=foot;pitches[side]=pitch;
 }
 legs(r,feet.L,feet.R,yaw,pitches.L,pitches.R);
 // Downward, almost straight arms during the ceremonial ascent. The wrist
 // follows the opposite foot with a small, smooth pendulum motion; shoulder-
 // relative targets preserve reach even as the torso turns/breathes.
 const announce=smooth((t-230.4)/.65)*(1-smooth((t-237.4)/.7));
 const forward=dirYaw(yaw),right=rightYaw(yaw);
 const settle=smooth((t-229.9)/.55);
 const reachHand=(side,sign)=>{
  const chain=r.chain['Arm_'+side];
  const swing=-sign*.105*flow*Math.cos(phase);
  const dir=UP.clone().negate().addScaledVector(right,sign*.090)
    .addScaledVector(forward,.012+swing+.008*a.shift).normalize();
  // A few millimeters short of full extension prevents elbow locking.
  return pos(chain.A).addScaledVector(dir,chain.l1+chain.l2-.0035);
 };
 const l=reachHand('L',1),rr=reachHand('R',-1);
 // Seamlessly enter the ascent from the preceding relaxed ground pose.
 const groundL=offset(x,y,z,yaw,.62,.06,1.08).add(V(.022*a.fingers,.025*a.breath,.024*a.shift));
 const groundR=offset(x,y,z,yaw,-.62,.06,1.08).add(V(.018*a.shift,.023*a.fingers,.027*a.breath));
 l.lerp(groundL,1-entry);rr.lerp(groundR,1-entry);
 // Once the ascent and turn are finished, retain the original announcement.
 const speechL=offset(x,y,z,yaw,.49,.19,1.22+.02*a.breath);
 const speechR=offset(x,y,z,yaw,-.38,.29,1.25+.035*a.shift);
 speechR.lerp(offset(x,y,z,yaw,-.47,.43,1.55),announce*.70);
 const declaration=smooth((t-234.35)/.83)*(1-smooth((t-235.70)/1.05));
 speechR.lerp(offset(x,y,z,yaw,-.54,.56,1.64),declaration*.90);
 l.lerp(speechL,settle);rr.lerp(speechR,settle);
 arms(r,l,rr,yaw);
 return {x,y,z,u,p,feet,pitches};
}

// Small cloth secondary movement: the pleats and their colored borders
// share the same displacement, preserving lining clearance. The underlying
// armature still controls the drape through the legs and knees.
function updateSkirt(r,t,real){
 const airborne=smooth((t-LOTUS_START)/.65)*(1-smooth((t-LOTUS_ARRIVE)/1.05));
 const ceremonial=auraState(t).level;
 const seated=(t>=112&&t<199.8)?smooth((t-112)/3):0;
 const walk=t>=98&&t<107.4?1:0;
 for(const {o,attr,rest} of r.skirt||[]){
  for(let i=0;i<attr.count;i++){
   const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2],d=clamp((1.12-y)/1.0),ang=Math.atan2(z,x),hem=d*d;
   const wave=hem*((.010+.020*walk+.043*airborne+.026*ceremonial)*Math.sin(real*2.35+ang*2.6+d*1.8));
   // Backward drift while rising, very slight side sway; reduce wind seated.
   const shift=airborne*hem*(-.065+.028*Math.sin(real*1.9+ang))+ceremonial*hem*(-.035+.025*Math.sin(real*1.8+ang));
   attr.setXYZ(i,x+wave*Math.cos(ang)*(1-.7*seated),y+hem*(.010+.032*airborne)*Math.sin(real*2.05+ang),z+wave*Math.sin(ang)+shift);
  }
  attr.needsUpdate=true;o.geometry.computeVertexNormals();
 }
}
