import * as T from 'three';
import {LOTUS_COUNT,LOTUS_START,LOTUS_ARRIVE,lotusAnchor} from './motion.js';
import {auraState} from './aura.js';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const TAU=2*Math.PI;
function petalGeometry(){
 // Sculpted white petal: tapered pointed tip, cupped sides and folded central rib.
 const pos=[],col=[],idx=[],N=18,W=12;
 const ivory=new T.Color('#fff9ec'),blush=new T.Color('#e8afbe');
 for(let i=0;i<=N;i++)for(let j=0;j<=W;j++){
  const t=i/N,v=2*j/W-1,w=(.025+.31*Math.sin(Math.PI*t)**.78)*(1-.18*t);
  pos.push(w*v,.10*Math.sin(t*Math.PI)+.38*t*t+.16*(Math.abs(v)**1.6)*Math.sin(Math.PI*t),.90*t);
  const c=ivory.clone().lerp(blush,.31*(1-t)**2+.12*Math.abs(v)**3);
  col.push(c.r,c.g,c.b);
 }
 for(let i=0;i<N;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;idx.push(a,b,a+1,a+1,b,b+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function createLotusPath(world){
 const geo=petalGeometry(),flowers=[];
 const petalMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.47,metalness:.02});
 const centerMat=new T.MeshStandardMaterial({color:'#eacb81',roughness:.55});
 const haloGeo=new T.RingGeometry(.88,.91,64);haloGeo.rotateX(-Math.PI/2);
 const waveGeo=new T.RingGeometry(.97,1.01,96);waveGeo.rotateX(-Math.PI/2);
 const waveGlowGeo=new T.RingGeometry(.92,1.08,96);waveGlowGeo.rotateX(-Math.PI/2);
 for(let j=0;j<LOTUS_COUNT;j++){
  const g=new T.Group(),anchor=lotusAnchor(j),petals=[];
  g.name='Lotus_'+j;g.position.set(anchor.x,anchor.y-.12,anchor.z);world.add(g);
  for(let layer=0;layer<3;layer++){
   const n=[10,8,6][layer],rad=[.13,.105,.075][layer],size=[1.01,.74,.49][layer];
   for(let k=0;k<n;k++){
    const angle=k*TAU/n+layer*.25,base=new T.Group();base.rotation.y=angle;base.position.set(Math.sin(angle)*rad,.018+layer*.025,Math.cos(angle)*rad);g.add(base);
    const leaf=new T.Mesh(geo,petalMat);leaf.scale.set(size,size,size);base.add(leaf);
    petals.push({leaf,layer,k});
   }
  }
  const core=new T.Mesh(new T.SphereGeometry(.21,20,10),centerMat);core.scale.y=.34;core.position.y=.055;g.add(core);
  const haloMat=new T.MeshBasicMaterial({color:'#f9d897',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const halo=new T.Mesh(haloGeo,haloMat);halo.position.y=-.03;g.add(halo);
  // A footfall leaves a wave at its original world-space lotus anchor,
  // rather than dragging the wave along with Yun's moving skeleton.
  const wave=new T.Group();wave.name='StepPressure_'+j;wave.position.set(anchor.x,anchor.y-.105,anchor.z);wave.visible=false;world.add(wave);
  const waveCore=new T.Mesh(waveGeo,new T.MeshBasicMaterial({color:'#b9f9fc',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false}));wave.add(waveCore);
  const waveGlow=new T.Mesh(waveGlowGeo,new T.MeshBasicMaterial({color:'#b3efff',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false}));wave.add(waveGlow);
  flowers.push({g,petals,core,halo,anchor,wave,waveCore,waveGlow});
 }
 function update(t){
  for(let j=0;j<flowers.length;j++){
   const {g,petals,anchor,halo,core,wave,waveCore,waveGlow}=flowers[j];const begin=anchor.t-.58;
   const opened=smooth((t-begin)/.53),last=j===flowers.length-1;
   // Leave a brief chain behind her, then dissolve old blossoms in sequence.
   const gone=last?0:smooth((t-Math.max(anchor.t+3.35,225.8+j*.42))/1.25);
   g.visible=t>=LOTUS_START&&t>=begin&&gone<.999;
   const bloom=Math.max(.001,opened)*(1-gone);g.scale.setScalar(bloom*(last?1.30:1));
   core.scale.y=.34;
   for(const {leaf,layer,k} of petals){
    const q=smooth((t-begin-layer*.055-(k%3)*.025)/.44);
    leaf.rotation.x=-1.25*(1-q)-.22*layer+.035*Math.sin((t-anchor.t)*2+k)*q;
   }
   halo.scale.setScalar(1+.17*smooth((t-anchor.t+.22)/.8));halo.material.opacity=.47*opened*(1-gone);
   const u=(t-anchor.t)/1.35,q=clamp(u),pressure=auraState(t).level,fade=smooth(q/.10)*(1-q)**1.8;
   wave.visible=u>=0&&u<1&&t>=LOTUS_START;
   wave.scale.setScalar(.86+(1.65+.55*j/(LOTUS_COUNT-1))*(1-(1-q)**2));
   waveCore.material.opacity=(.42+.25*pressure)*fade;
   waveGlow.material.opacity=(.17+.14*pressure)*fade;
  }
 }
 return {flowers,update};
}
