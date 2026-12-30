import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {dialogue,wagonZ,carriageVisible} from '../src/story.js';
import {fromStory} from '../src/timing.js';
import {roadShot,gateShot,applyShot,REELS_ASPECT,STORY_CUTS} from '../src/cinematography.js';
import {setupRig,animateLu,animateMeng,animateYun,lotusPath} from '../src/motion.js';
import {createAttention} from '../src/attention.js';
import {createFace} from '../src/faces.js';
import {createHorseMotion,horseAlarm} from '../src/horse.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
globalThis.document={createElement:()=>({getContext:()=>({scale(){}})})};
const load=async name=>{const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));return(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;};
const [lu,meng,yun,wagon]=await Promise.all(['lu_yang','meng_jingzhou','yun_zhi','carriage_horse'].map(load));
const actors={};
for(const [id,model] of Object.entries({lu,meng,yun})){
 const rig=setupRig(model),face=createFace(model,rig.b.Head.o,id==='meng',id==='yun');
 actors[id]={model,rig,face};
}
const attention=createAttention(actors),horse=createHorseMotion(wagon),cam=new T.PerspectiveCamera(48,REELS_ASPECT,.1,160);
wagon.getObjectByName('Carriage').scale.x=1.45;
const project=v=>v.clone().project(cam);
const activeRole=s=>s.kind==='lore-meng'?'meng':s.kind.startsWith('road-lu')||s.kind==='mud-detail'||s.kind==='gate-lu'||s.kind==='lu-question'?'lu':s.kind==='yun-accept'||s.kind==='identity'||s.kind==='declaration'?'yun':s.kind==='gate-meng'?'meng':s.kind;
function sample(t){
 const wz=wagonZ(t),real=fromStory(t);
 const p=animateLu(actors.lu.rig,t,wz,real);
 animateMeng(actors.meng.rig,t,wz,real);
 animateYun(actors.yun.rig,t>=107.4&&t<=109.65?107.39:t,wz,real);
 wagon.position.set(-.72,0,wz);wagon.visible=carriageVisible(t);meng.visible=wagon.visible;
 horse(t,wz,0);wagon.updateMatrixWorld(true);
 for(const x of Object.values(actors))x.model.updateMatrixWorld(true);
 attention.apply(t,real);
 const s=roadShot(t,{wagz:wz,lux:p.x,luz:p.z,yunX:yun.position.x,yunZ:yun.position.z,vision:t>=47.5&&t<53||t>=57.8&&t<74.4});
 applyShot(cam,s);cam.updateMatrixWorld(true);return s;
}
import {toStory} from '../src/timing.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const corners=box=>[box.min.x,box.max.x].flatMap(x=>[box.min.y,box.max.y].flatMap(y=>[box.min.z,box.max.z].map(z=>V(x,y,z))));
let minYun=Infinity,n=0,maxX=0;
for(let t=98.101;t<100.3;t+=.025){
 const s=sample(t);assert.equal(s.kind,'yun-horse-carriage');
 const subjects=[wagon.getObjectByName('Carriage'),wagon.getObjectByName('Horse'),yun];
 const boxes=subjects.map(o=>new T.Box3().setFromObject(o,true));
 const projections=boxes.map(b=>corners(b).map(project));
 for(const points of projections)for(const p of points){
  maxX=Math.max(maxX,Math.abs(p.x));
  assert.ok(Math.abs(p.x)<.97&&Math.abs(p.y)<.90&&p.z<1,'framing clipped '+t+' '+p.toArray());
 }
 const ys=projections[2].map(p=>p.y);minYun=Math.min(minYun,Math.max(...ys)-Math.min(...ys));
 const yface=actors.yun.face.face.localToWorld(V(0,0,.36)),head=wagon.getObjectByName('HorseHeadPivot').getWorldPosition(V(0,0,0));
 const a=project(yface),b=project(head);
 assert.ok(Math.abs(a.x-b.x)>.4,'horse and Yun overlap '+t);
 const blocked=(p,o,margin=.08)=>{const d=p.clone().sub(cam.position);return new T.Raycaster(cam.position,d.clone().normalize(),.02,d.length()-margin).intersectObject(o,true).length};
 assert.equal(blocked(yface,wagon),0,'Yun obscured '+t);
 assert.equal(blocked(head,subjects[0]),0,'horse obscured '+t);
 assert.equal(blocked(head,yun),0,'horse obscured by Yun '+t);
 // Roof remains visible independently of the horse.
 const top=boxes[0].getCenter(V(0,0,0));top.y=boxes[0].max.y-.18;
 assert.equal(blocked(top,subjects[1]),0,'carriage hidden by horse '+t);
 n++;
}
assert.ok(minYun>.30,'Yun too small for portrait');
assert.equal(sample(toStory(110)).kind,'yun-horse-carriage');
assert.equal(sample(98.099).kind,'yun-in-rain');
assert.equal(sample(100.301).kind,'meng');
console.log('PASS: 01:50 wide composition, '+n+' model samples; max horizontal extent '+maxX.toFixed(3)+', minimum Yun screen height '+(minYun/2*100).toFixed(1)+'%; horse and carriage individually visible');
