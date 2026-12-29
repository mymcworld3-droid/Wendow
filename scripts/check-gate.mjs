import * as T from 'three';
import {sanctuary} from '../src/sanctuary.js';
import assert from 'node:assert/strict';
const world=new T.Scene(),update=sanctuary(world);
for(const t of [187,196,213,225,230,242]){update(t);world.updateMatrixWorld(true);world.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))}
const m=world.children.find(o=>o.isInstancedMesh);assert(m.count>1500);
for(let i=0;i<m.count;i++){const mat=new T.Matrix4();m.getMatrixAt(i,mat);assert(mat.elements.every(Number.isFinite))}
console.log(m.count,'architecture instances checked')
