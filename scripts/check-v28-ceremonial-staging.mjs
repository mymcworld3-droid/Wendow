import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createNPCFactory,CORE_PALETTES,APPLICANT_PALETTES,poseNPC} from '../src/npcs.js';
import {setupRig,poseLotusYun,animateAccessories,lotusPath,lotusAnchor,LOTUS_START,LOTUS_ARRIVE,LOTUS_COUNT} from '../src/motion.js';
import {YUN_START,YUN_STAGE,discipleStation} from '../src/staging.js';
import {ascentShot,revealShot,aftermathShot,VERDICT_BEAT,createRevealAura} from '../src/aura.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(type,init){Object.assign(this,init)}};
const loader=new GLTFLoader();
const load=async name=>{const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
const [lu,meng,yun]=await Promise.all(['lu_yang','meng_jingzhou','yun_zhi'].map(load)),world=new T.Scene();
const factory=createNPCFactory({lu,meng,yun},{faces:false}),rig=setupRig(yun);world.add(yun);
const disciples=Array.from({length:10},(_,i)=>factory.spawn(CORE_PALETTES[(i*2+Math.floor(i/4))%3],{parent:world,...discipleStation(i),kind:'disciple',seed:40+i}));
const aabb=o=>new T.Box3().setFromObject(o,true);
const y=lotusPath(LOTUS_ARRIVE);
assert.equal(y.z,YUN_STAGE.z);assert.equal(y.y,YUN_STAGE.y);
assert.equal(lotusAnchor(LOTUS_COUNT-1).z,YUN_STAGE.z);
let clashClearance=Infinity;
// Exact deformed mesh bounds during the landing, turn, salute and speech,
// not just character centers; check all 10 body meshes and all pairs.
for(let t=227.5;t<238.12;t+=.21){
 poseLotusYun(rig,t,fromStory(t));animateAccessories(rig,'yun',t,fromStory(t));
 const hero=aabb(yun);
 const xs=disciples.map(d=>{poseNPC(d,t,fromStory(t));return aabb(d.g)});
 for(const b of xs){
  assert.ok(!hero.intersectsBox(b),'Yun overlaps disciple at '+t);
  const gap=Math.max(b.min.x-hero.max.x,hero.min.x-b.max.x,b.min.z-hero.max.z,hero.min.z-b.max.z);
  clashClearance=Math.min(clashClearance,gap);
 }
 for(let i=0;i<xs.length;i++)for(let j=i+1;j<xs.length;j++)assert.ok(!xs[i].intersectsBox(xs[j]),'disciple overlap '+i+','+j+' at '+t);
}
assert.ok(clashClearance>.8);
const camera=new T.PerspectiveCamera(45,16/9,.1,160);
const view=(t,shot)=>{
 poseLotusYun(rig,t,fromStory(t));camera.position.set(...shot.position);camera.lookAt(...shot.target);camera.fov=shot.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const head=rig.b.Head.o.getWorldPosition(new T.Vector3()),project=head.clone().project(camera);
 assert.ok(Math.abs(project.x)<.22&&Math.abs(project.y)<.82&&project.z<1,'head projection '+t);
 // Conservative occupied boxes cover the fully rigged disciples and crowd.
 const ray=new T.Ray(camera.position.clone(),head.clone().sub(camera.position).normalize());
 const hit=new T.Vector3();
 for(const d of disciples){
  const pos=d.g.position;const box=new T.Box3(new T.Vector3(pos.x-1.15,pos.y-.2,pos.z-.85),new T.Vector3(pos.x+1.15,pos.y+3.6,pos.z+.85));
  assert.ok(!ray.intersectBox(box,hit)||hit.distanceTo(camera.position)>head.distanceTo(camera.position),'disciple occlusion '+t+' '+d.seed);
 }
 // Applicant positions occupy four columns on either side of the central aisle.
 for(const side of [-1,1])for(let j=0;j<13;j++){
  const x=side*(4.9+(j%4)*1.76),z=1.7+Math.floor(j/4)*3.12+.275;
  const box=new T.Box3(new T.Vector3(x-1.19,-.1,z-.9),new T.Vector3(x+1.19,3.3,z+.9));
  assert.ok(!ray.intersectBox(box,hit)||hit.distanceTo(camera.position)>head.distanceTo(camera.position),'applicant occlusion '+t+' '+x+' '+z);
 }
 return project;
};
for(let t=LOTUS_START;t<230.4;t+=.07)view(t,ascentShot(t,lotusPath(t)));
for(let t=230.4;t<238.1;t+=.04)view(t,revealShot(t));
for(let t=239.6;t<242.5;t+=.06)view(t,aftermathShot(t));
assert.equal(revealShot(VERDICT_BEAT-.001).kind,'declaration-close');
assert.equal(revealShot(VERDICT_BEAT).kind,'verdict-wide');
const start=revealShot(VERDICT_BEAT),end=revealShot(VERDICT_BEAT+2.82);
assert.ok(end.position[2]<start.position[2]-10&&end.position[1]>start.position[1]+4,'crane and pullback');
view(VERDICT_BEAT+2.82,end);
const visible=disciples.filter(d=>{const p=d.g.position.clone().add(new T.Vector3(0,1.5,0)).project(camera);return Math.abs(p.x)<.96&&Math.abs(p.y)<.92&&p.z<1}).length;
assert.ok(visible>=8,'formation visible '+visible);
const aura=createRevealAura(world);aura.update(VERDICT_BEAT+.45,lotusPath(VERDICT_BEAT+.45));assert.ok(aura.ripples.find(r=>r.beat===VERDICT_BEAT).g.scale.x>6);
console.log('PASS: clear deformed mesh bounds, '+clashClearance.toFixed(2)+'m minimum axis buffer; all head sightlines clear; '+visible+' disciples in wide shot; strong timed pullback and aura, verdict at '+fromStory(VERDICT_BEAT).toFixed(2)+'s');
