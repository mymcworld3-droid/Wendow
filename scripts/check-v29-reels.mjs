import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {dialogue,wagonZ,carriageVisible} from '../src/story.js';
import {fromStory,duration} from '../src/timing.js';
import {roadShot,gateShot,portraitDeclaration,applyShot,heldSpeaker,REELS_ASPECT,STORY_CUTS} from '../src/cinematography.js';
import {captionUnits,reelCues,reelCaption} from '../src/reels.js';
import {setupRig,animateLu,animateMeng,animateYun,poseLotusYun,lotusPath,finalePose} from '../src/motion.js';
import {VERDICT_BEAT} from '../src/aura.js';
import {discipleStation} from '../src/staging.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
assert.equal(reelCues.length,64);assert.equal(REELS_ASPECT,9/16);
assert.deepEqual(captionUnits('The Five Great Immortal Sects and Golden Core.'),['The','Five Great Immortal Sects','and','Golden Core.']);
assert.deepEqual(captionUnits('I’m Meng Jingzhou.'),['I’m','Meng Jingzhou.']);
let shortest=Infinity,wordCount=0;
for(const r of reelCues){
 assert.equal(r.units.map(u=>u.text).join(' '),r.cue[3]);assert.ok(r.end>r.start);
 for(let i=0;i<r.units.length;i++){
  const u=r.units[i];shortest=Math.min(shortest,u.end-u.start);wordCount++;
  assert.ok(u.end>u.start);
  if(i>0)assert.ok(Math.abs(u.start-r.units[i-1].end)<1e-9);
  const m=(u.start+u.end)/2;assert.equal(reelCaption(r.cue,m).text,u.text);assert.equal(reelCaption(r.cue,m).key,r.cue[0]+':'+i);
 }
 assert.equal(reelCaption(r.cue,r.start).text,r.units[0].text);
 assert.ok(Math.abs(r.units.at(-1).end-r.end)<1e-9);
}
assert.ok(shortest>.10);
for(const t of [32.91,33.00,33.39])assert.equal(heldSpeaker(t),'lu');
for(const t of [34.71,34.76,34.79])assert.equal(heldSpeaker(t),'meng');
const sources={};
async function model(name){const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));return(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}
const [lu,meng,yun]=await Promise.all(['lu_yang','meng_jingzhou','yun_zhi'].map(model));
const rigs={lu:setupRig(lu),meng:setupRig(meng),yun:setupRig(yun)},cam=new T.PerspectiveCamera(48,REELS_ASPECT,.1,160),V=(x,y,z)=>new T.Vector3(x,y,z);
function getRoad(t){
 const wz=wagonZ(t),pos=animateLu(rigs.lu,t,wz,fromStory(t));animateMeng(rigs.meng,t,wz,fromStory(t));animateYun(rigs.yun,t,wz,fromStory(t));
 const vision=(t>=47.5&&t<53)||(t>=57.8&&t<74.4);
 return roadShot(t,{wagz:wz,lux:pos.x,luz:pos.z,yunX:yun.position.x,yunZ:yun.position.z,vision});
}
const getGate=t=>{const x=Math.max(0,Math.min(1,(t-186.8)/12)),wz=-21+15.5*x*x*(3-2*x);return gateShot(t,{wz,lotus:lotusPath(t)});};
const get=t=>t<186.8?getRoad(t):getGate(t);
const dist=(a,b)=>V(...a).distanceTo(V(...b));
let worst=0;
for(const c of dialogue){
 for(let t=c[0]+.02;t<c[1]-.02;t+=.07){
  const a=get(t-.005),b=get(t+.005);
  if(Object.values(STORY_CUTS).some(k=>Math.abs(t-k)<=.0051))continue;
  const d=dist(a.position,b.position)+dist(a.target,b.target);
  worst=Math.max(worst,d);
  assert.ok(d<.40&&Math.abs(a.fov-b.fov)<1.5,'jump within cue '+c[0]+' at '+t+' '+d+' '+a.kind+' '+b.kind);
 }
}
let maxHeadX=0;
for(const c of dialogue.filter(c=>c[0]>=30.2&&c[1]<97.7||c[0]>=116.4&&c[1]<186.8)){
 const t=(c[0]+c[1])/2,s=getRoad(t);
 if(!['lu','meng','yun','lore-meng'].includes(s.kind))continue;
 applyShot(cam,s);cam.updateMatrixWorld(true);
 const who=s.kind==='lore-meng'?'meng':s.kind,p=rigs[who].b.Head.o.getWorldPosition(new T.Vector3()).project(cam);
 maxHeadX=Math.max(maxHeadX,Math.abs(p.x));
 assert.ok(Math.abs(p.x)<.75&&Math.abs(p.y)<.85&&p.z<1,'portrait conversation head '+t+' '+s.kind+' '+p.toArray());
 if(s.kind==='lore-meng')assert.ok(p.y>.25,'face is above illustration');
}
for(let t=220.4;t<238.1;t+=.06){
 poseLotusYun(rigs.yun,t,fromStory(t));applyShot(cam,getGate(t));cam.updateMatrixWorld(true);
 const p=rigs.yun.b.Head.o.getWorldPosition(new T.Vector3()).project(cam);
 assert.ok(Math.abs(p.x)<.60&&Math.abs(p.y)<.90&&p.z<1,'Yun portrait framing '+t+' '+p.toArray());
}
const a=portraitDeclaration(VERDICT_BEAT-.0001),b=portraitDeclaration(VERDICT_BEAT+.0001),end=portraitDeclaration(237.9);
assert.ok(dist(a.position,b.position)<.01&&Math.abs(a.fov-b.fov)<.01);assert.ok(dist(a.position,end.position)>20);
applyShot(cam,end);cam.updateMatrixWorld(true);
const visible=Array.from({length:10},(_,i)=>discipleStation(i)).filter(d=>{const p=V(d.x,d.y+1.5,d.z).project(cam);return Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&p.z<1;}).length;
assert.equal(visible,10);
console.log('PASS:',wordCount,'word/term units; min hold',shortest.toFixed(3),'s; 64 cues continuous except the 3 authored phrase cuts; max 10ms camera delta',worst.toFixed(3),'; dialogue portrait heads max X',maxHeadX.toFixed(3),'; declaration wide shows all',visible,'disciples; duration',duration);
