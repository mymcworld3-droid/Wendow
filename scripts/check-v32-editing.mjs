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
let tested=0,worst=1,worstSample='';
for(const [a,b,role] of dialogue){
 if(role==='narrator')continue;
 for(const t of [a+.01,(a+b)/2,b-.01]){
  const s=t<186.8?sample(t):gateShot(t,{wz:-5.5,lotus:lotusPath(t)});
  const insert=s.kind==='yun-horse-carriage'||s.kind==='horse-study'||s.kind==='mud-detail'||s.kind==='yun-dry-silk'||s.kind==='disciple-robes';
  if(insert){
   assert.ok(s.kind==='yun-horse-carriage'&&role==='meng'&&a===98.1||s.kind==='horse-study'&&role==='lu'&&a===12.3||s.kind==='mud-detail'&&role==='lu'&&a===8.4||s.kind==='yun-dry-silk'&&role==='lu'&&a===119.4||s.kind==='disciple-robes'&&role==='elder'&&a===210,'unexpected insert '+t+' '+s.kind);
  }else assert.equal(activeRole(s),role,'speaker mismatch '+t+' '+s.kind);
  if(t<186.8&&!insert){
   const f=actors[role].face.face,center=f.localToWorld(new T.Vector3(0,0,.36)),v=project(center);
   const facing=new T.Vector3(0,0,1).applyQuaternion(f.getWorldQuaternion(new T.Quaternion())).dot(cam.position.clone().sub(center).normalize());
   if(facing<worst){worst=facing;worstSample=t+' '+role;}
   assert.ok(facing>.15,'speaker face turned fully away '+t+' '+role+' '+facing);
   assert.ok(Math.abs(v.x)<.68&&Math.abs(v.y)<.88&&v.z<1,'speaker head clipped '+t+' '+role+' '+v.toArray());
   if(wagon.visible){
    const dir=center.clone().sub(cam.position),ray=new T.Raycaster(cam.position,dir.clone().normalize(),.02,dir.length()-.045);
    const hits=ray.intersectObject(wagon,true).filter(h=>h.object.visible);
    // Central facial point must not be obscured by the carriage/horse.
    assert.equal(hits.length,0,'blocked speaker '+t+' '+role+' '+hits[0]?.object.name);
   }
   tested++;
  }
 }
}
for(const t of [97.2,97.9,99.5,99.8,100.15])assert.ok(horseAlarm(t).startled>0);
assert.equal(horseAlarm(90).startled,0);assert.equal(horseAlarm(109).wary,0);
const eyes=[],pupils=[],ears=[];
wagon.traverse(o=>{if(o.name.startsWith('glossy_eye'))eyes.push(o);if(o.name.startsWith('HorsePupil'))pupils.push(o);if(o.name==='ear'||o.name==='ear001')ears.push(o)});
horse(90,0,0);const baseline=eyes.map(o=>o.scale.y),basePupils=pupils.map(o=>o.scale.x),head=wagon.getObjectByName('HorseHeadPivot'),q=head.quaternion.clone();
const snap=()=>[...eyes.flatMap(o=>[...o.scale.toArray(),...o.position.toArray()]),...pupils.flatMap(o=>[...o.scale.toArray(),...o.position.toArray()]),...head.quaternion.toArray()];
horse(99.65,0,0);assert.ok(eyes.every((o,i)=>o.scale.y>1.6*baseline[i]));assert.ok(pupils.every((o,i)=>o.scale.x<.75*basePupils[i]));assert.ok(q.angleTo(head.quaternion)>.45);
const alarm=snap();horse(130,10,1);horse(99.65,0,0);assert.deepEqual(snap(),alarm);
for(const t of [99.41,99.65,100.29]){
 const s=sample(t);assert.equal(s.kind,'yun-horse-carriage');
 const nearest=eyes.reduce((a,b)=>a.getWorldPosition(new T.Vector3()).distanceTo(cam.position)<b.getWorldPosition(new T.Vector3()).distanceTo(cam.position)?a:b);
 const v=project(nearest.getWorldPosition(new T.Vector3()));assert.ok(Math.abs(v.x)<.83&&Math.abs(v.y)<.83&&v.z<1,'eye clipped '+v.toArray());
}
console.log('Worst face viewing cosine',worst,worstSample);
console.log('PASS: spoken cues follow the speaker or an intentional story detail, '+tested+' projected roadside/cabin samples, clear sightlines, startled eyes and deterministic horse reaction');
const inside=(v,x=.96,y=.96)=>Math.abs(v.x)<x&&Math.abs(v.y)<y&&v.z<1&&v.z>-1;
let detailSamples=0;
for(let t=8.41;t<10.9;t+=.05){
 const s=sample(t);assert.equal(s.kind,'mud-detail');
 for(const n of ['Foot_L','Foot_R']){
  const foot=actors.lu.rig.b[n].o.getWorldPosition(new T.Vector3());
  const v=project(foot);assert.ok(inside(v,.92,.97),'boot clipped '+t+' '+v.toArray());
 }
 detailSamples++;
}
const scales=[];wagon.traverse(o=>{if(o.name.startsWith('Mesh_jade_forehead_scale'))scales.push(o)});
assert.equal(scales.length,4);
let firstScaleHeight,lastScaleHeight;
for(let t=12.31;t<15.09;t+=.05){
 const s=sample(t);assert.equal(s.kind,'horse-study');
 const points=scales.map(o=>project(o.getWorldPosition(new T.Vector3())));
 assert.ok(points.every(v=>inside(v,.88,.94)),'forehead scales clipped '+t+' '+points.map(v=>v.toArray()));
 const h=Math.max(...points.map(v=>v.y))-Math.min(...points.map(v=>v.y));
 firstScaleHeight??=h;lastScaleHeight=h;
 // Forehead ornament cannot be hidden behind Lu or the carriage.
 const center=scales[0].getWorldPosition(new T.Vector3()),d=center.clone().sub(cam.position);
 const ray=new T.Raycaster(cam.position,d.clone().normalize(),.01,d.length()-.10);
 assert.equal(ray.intersectObject(wagon.getObjectByName('Carriage'),true).length,0);
 detailSamples++;
}
assert.ok(lastScaleHeight>firstScaleHeight*1.35,'no forehead emphasis');
for(let t=STORY_CUTS.dryClothes+.001;t<STORY_CUTS.suspicion;t+=.05){
 const s=sample(t);assert.equal(s.kind,'yun-dry-silk');
 const f=actors.yun.face.face,center=f.localToWorld(new T.Vector3(0,0,.36)),v=project(center);
 const torso=actors.yun.rig.b.Torso.o.getWorldPosition(new T.Vector3());
 assert.ok(inside(v,.80,.96),'Yun face clipped '+t+' '+v.toArray());
 assert.ok(inside(project(torso),.85,.97),'Yun costume clipped '+t);
 const d=center.clone().sub(cam.position);
 assert.equal(new T.Raycaster(cam.position,d.clone().normalize(),.02,d.length()-.045).intersectObject(wagon,true).length,0,'silk cutaway obstructed '+t);
 detailSamples++;
}
assert.equal(sample(STORY_CUTS.dryClothes-.001).kind,'lu');
assert.equal(sample(STORY_CUTS.suspicion+.001).kind,'lu');
const {discipleStation}=await import('../src/staging.js');
let visibleDisciples=0;
for(let t=STORY_CUTS.disciples+.001;t<214.6;t+=.05){
 const s=gateShot(t,{wz:-5.5,lotus:lotusPath(t)});assert.equal(s.kind,'disciple-robes');
 applyShot(cam,s);cam.updateMatrixWorld(true);
 const n=Array.from({length:10},(_,i)=>discipleStation(i)).filter(p=>inside(project(new T.Vector3(p.x,p.y+1.5,p.z)),.90,.90)).length;
 assert.ok(n>=2,'disciples not clearly in frame '+t+' '+n);visibleDisciples=Math.max(visibleDisciples,n);detailSamples++;
}
assert.equal(gateShot(STORY_CUTS.disciples-.001,{wz:-5.5,lotus:lotusPath(210)}).kind,'elder');
assert.equal(gateShot(214.6,{wz:-5.5,lotus:lotusPath(214.6)}).kind,'elder');
console.log('PASS: '+detailSamples+' insert samples, '+(lastScaleHeight/firstScaleHeight).toFixed(2)+'x scale detail push-in, '+visibleDisciples+' disciples in the robe insert; all 3 authored cuts correctly timed');
