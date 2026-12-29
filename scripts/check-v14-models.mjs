import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HEAD_RINGS, facialDepth} from '../src/faces.js';
import {setupRig, animateLu, animateMeng, animateYun} from '../src/motion.js';
import {wagonZ,dialogue} from '../src/story.js';
import {fromStory} from '../src/timing.js';
import * as T from 'three';
globalThis.ProgressEvent ??= class ProgressEvent {constructor(type,init){this.type=type;Object.assign(this,init)}};
for(const [role,anim] of [['lu_yang',animateLu],['meng_jingzhou',animateMeng],['yun_zhi',animateYun]]){
 const bytes=await readFile(new URL('../assets/'+role+'.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 let head;scene.traverse(o=>{if(o.isMesh&&o.name==='Mesh_head')head=o;});
 assert.ok(head,role+' head mesh exists');
 assert.ok(head.geometry.attributes.position.count>=64*HEAD_RINGS.length,'round head topology');
 const rig=setupRig(scene);assert.ok(rig.b.Head&&rig.b.Forearm_L&&rig.b.Shin_R);
 for(const t of [0,5,11,32,60,105,120,140,180]){anim(rig,t,wagonZ(t),fromStory(t));for(const {o} of Object.values(rig.b))assert.ok(o.quaternion.toArray().every(Number.isFinite),role+' time '+t+' '+o.name+' '+o.quaternion.toArray());}
 console.log(role,head.geometry.attributes.position.count,'cylinder vertices; rig poses finite');
}
assert.ok(facialDepth(.3,2.265)<facialDepth(0,2.265));
assert.ok(facialDepth(0,2.265)<.37&&facialDepth(0,2.265)>.35);
console.log('PASS: curved decal, original motion rig,',dialogue.length,'dialogue cues');
