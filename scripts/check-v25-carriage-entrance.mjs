import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {wagonZ,carriageVisible,carriageReveal,carriageArrival,approachShot,approachShotEnd,dialogue} from '../src/story.js';
import {toStory,fromStory,duration} from '../src/timing.js';
import {createHorseMotion} from '../src/horse.js';
globalThis.ProgressEvent ??= class ProgressEvent {constructor(type,init){this.type=type;Object.assign(this,init)}};
const raw=await readFile(new URL('../assets/carriage_horse.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const carriage=scene.getObjectByName('Carriage'),horse=scene.getObjectByName('Horse');
carriage.scale.x=1.45;
const animate=createHorseMotion(scene);
const r0=fromStory(carriageReveal),r1=fromStory(carriageArrival),z=r=>wagonZ(toStory(r)),vel=r=>(z(r+.001)-z(r-.001))/.002;
assert.ok(wagonZ(0)<-35);
for(let r=0;r<r0;r+=.025)assert.equal(carriageVisible(toStory(r)),false);
assert.equal(carriageVisible(carriageReveal),true);
for(let r=r0+.01;r<r1-.01;r+=.025){assert.ok(vel(r)>0&&vel(r)<3);assert.ok(z(r)<-2.2);}
assert.ok(Math.abs(z(r1)+2.2)<1e-8);
assert.ok(Math.abs(vel(r1))<.002);
for(let t=carriageArrival;t<30.5;t+=.05)assert.equal(wagonZ(t),-2.2);
const camera=new T.PerspectiveCamera(43,16/9,.1,160);
function projected(object){
 const box=new T.Box3().setFromObject(object),p=[];
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])p.push(new T.Vector3(x,y,z).project(camera));
 return {height:Math.max(...p.map(v=>v.y))-Math.min(...p.map(v=>v.y)),center:box.getCenter(new T.Vector3()).project(camera)};
}
let first,last;
for(let t=carriageReveal;t<approachShotEnd;t+=.05){
 const shot=approachShot(t);
 camera.position.set(...shot.position);camera.lookAt(...shot.target);camera.fov=shot.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const r=fromStory(t),wz=wagonZ(t);scene.position.set(-.72,0,wz);animate(t,wz,vel(r));scene.updateMatrixWorld(true);
 const h=projected(horse),c=projected(carriage);
 assert.ok([h,c].every(o=>Math.abs(o.center.x)<.85&&Math.abs(o.center.y)<.85&&o.center.z<1));
 first??=h.height;last=h.height;
}
assert.ok(last>first*1.45, 'horse must grow visibly as it approaches');
assert.equal(dialogue.length,64);
assert.equal(carriageVisible(toStory(duration)),true);
assert.equal(carriageVisible(toStory(0)),false);
console.log('PASS: solo opening, smooth rear approach, actual GLB projection grows',first.toFixed(2),'to',last.toFixed(2),', brakes to original boarding anchor, replay visibility and 64 cues');
