import {YUN_STAGE} from './staging.js';
import * as T from 'three';
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,x)=>a+(b-a)*x;
export const AURA_BEGIN=220.3, HALO_BEGIN=228.82, REVEAL_BEAT=232.05, VERDICT_BEAT=235.18, AURA_END=242.5;
export function auraState(t){
 // The first lotus starts the pressure; each subsequent step deepens it.
 // The last part of the buildup is reserved for turning to face the applicants.
 const release=1-smooth((t-240.7)/1.8);
 const level=release*(.38*smooth((t-AURA_BEGIN)/.72)+.45*smooth((t-(AURA_BEGIN+.45))/8.05)+.17*smooth((t-228.6)/2.15));
 const darkness=release*(.31*smooth((t-AURA_BEGIN)/.85)+.45*smooth((t-(AURA_BEGIN+.55))/7.95)+.24*smooth((t-228.65)/1.7));
 const haloLevel=release*smooth((t-HALO_BEGIN)/1.35);
 const impact=(at,width)=>{const d=(t-at)/width;return Math.exp(-d*d);};
 const emphasis=.48*impact(REVEAL_BEAT,.45)+.34*impact(VERDICT_BEAT,.48);
 const power=Math.min(1,level*(.72+emphasis));
 return {level,power,darkness,haloLevel,emphasis:level*emphasis};
}
// A moving side-follow arc reveals the height and shifts to a low frontal
// vantage as Yun turns. Position depends on her actual path, not a fixed set.
export function ascentShot(t,p){
 const f=smooth((t-AURA_BEGIN)/8.5),angle=mix(.24,2.54,smooth((t-222.15)/6.35)),r=mix(6.5,7.65,f);
 if(t<HALO_BEGIN)return {
  kind:'orbit',position:[p.x+r*Math.sin(angle),p.y+mix(1.80,.86,f),p.z+r*Math.cos(angle)],
  target:[p.x,p.y+1.53,p.z+.06],fov:42+5*f
 };
 const q=smooth((t-HALO_BEGIN)/1.58);
 return {kind:'arrival',position:[p.x+mix(5.1,3.0,q),p.y+mix(1.12,1.32,q),p.z-mix(9.0,8.3,q)],
  target:[p.x,p.y+1.52,p.z+.4],fov:47-2*q};
}
// The declaration gets a deliberate editorial cut on the decisive beat:
// approach → close-up → rapid low-angle retreat to the sect-wide tableau.
// All timing is analytical, so pausing, replay and seeking are deterministic.
function stageShot(kind,px,py,pz,tx,ty,tz,fov){const {x,y,z}=YUN_STAGE;return {kind,position:[x+px,y+py,z+pz],target:[x+tx,y+ty,z+tz],fov};}
export function revealShot(t){
 if(t<233.9){
  const f=smooth((t-230.4)/3.5);
  return stageShot('identity',mix(1.95,.65,f),mix(.95,1.37,f),-mix(7.5,6.05,f),0,mix(1.67,1.85,f),.08,mix(43,41,f));
 }
 if(t<VERDICT_BEAT){
  const f=smooth((t-233.9)/(VERDICT_BEAT-233.9));
  return stageShot('declaration-close',mix(-1.12,-.32,f),mix(1.70,1.80,f),-mix(4.65,3.65,f),0,mix(2.00,2.19,f),0,mix(38,37,f));
 }
 // A hard cut on "the trials begin", then accelerate out and crane upward.
 // The shockwave grows across the foreground, revealing the two disciple wings.
 const f=smooth((t-VERDICT_BEAT)/2.82),age=t-VERDICT_BEAT;
 const shake=.045*Math.sin(age*34)*Math.exp(-age*10);
 return stageShot('verdict-wide',mix(.34,0,f)+shake,mix(.45,5.0,f)+shake*.6,-mix(7.4,18.0,f),0,mix(1.83,.55,f),mix(.18,1.65,f),mix(48,56,f));
}
export function aftermathShot(t){
 const f=smooth((t-239.6)/2.9);
 return stageShot('aftermath',mix(2.3,.8,f),mix(1.4,1.85,f),-mix(6.6,5.55,f),0,1.93,.1,40);
}
const basic=(color,add=false)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:add?T.AdditiveBlending:T.NormalBlending});
function mesh(parent,geo,material){const o=new T.Mesh(geo,material);parent.add(o);return o;}
function ring(parent,r,w,mat){
 return mesh(parent,new T.RingGeometry(r-w*.5,r+w*.5,128),mat);
}
function loopLines(parent,color){
 // Eight paired lotus-flame ornaments and small radial gold ticks. This is
 // custom geometry in the scene, not a texture laid over the character.
 const p=[];
 function segment(a,b){p.push(a[0],a[1],0,b[0],b[1],0);}
 for(let k=0;k<40;k++){
  const a=k*TAU/40,r=k%5===0?1.47:1.52;
  segment([Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*1.58,Math.sin(a)*1.58]);
 }
 for(let k=0;k<8;k++){
  const a=k*TAU/8;
  for(let side of [-1,1]){
   let prev;
   for(let j=0;j<=20;j++){
    const q=j/20,ang=a+side*.105*Math.sin(Math.PI*q),rad=1.64+.25*Math.sin(Math.PI*q*.5);
    const pt=[Math.cos(ang)*rad,Math.sin(ang)*rad];
    if(prev)segment(prev,pt);prev=pt;
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const m=new T.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
 const o=new T.LineSegments(g,m);parent.add(o);return o;
}
function petalGeometry(){
 // Small curved, tapered lotus petal, white with a pale pink base.
 const pts=[],cols=[],ids=[],a=new T.Color('#fffafd'),b=new T.Color('#f0c5d1');
 for(let i=0;i<=10;i++)for(let j=0;j<=6;j++){
  const t=i/10,v=j/3-1,w=(.015+.28*Math.sin(Math.PI*t))*(1-.22*t);
  pts.push(v*w,t-.5,.10*Math.sin(Math.PI*t)+.12*v*v*Math.sin(Math.PI*t));
  const c=a.clone().lerp(b,.55*(1-t));cols.push(c.r,c.g,c.b);
 }
 for(let i=0;i<10;i++)for(let j=0;j<6;j++){const k=i*7+j;ids.push(k,k+7,k+1,k+1,k+7,k+8);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ids);g.computeVertexNormals();return g;
}
function sparkTexture(){
 const n=32,b=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2));
  b[i]=b[i+1]=b[i+2]=255;b[i+3]=Math.round(255*(Math.max(0,1-r)**2));
 }
 const m=new T.DataTexture(b,n,n);m.needsUpdate=true;return m;
}
function makeRibbon(parent,color,offset){
 const N=76,g=new T.BufferGeometry(),p=new Float32Array((N+1)*6),uv=[],indices=[];
 for(let j=0;j<=N;j++){
  uv.push(j/N,0,j/N,1);
  if(j<N){const i=j*2;indices.push(i,i+2,i+1,i+1,i+2,i+3);}
 }
 g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
 const m=new T.ShaderMaterial({uniforms:{color:{value:new T.Color(color)},alpha:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec2 vUv; uniform vec3 color;uniform float alpha;void main(){float taper=pow(max(0.0,sin(vUv.x*3.14159265)),0.7);float edge=pow(max(0.0,1.0-abs(vUv.y*2.0-1.0)),2.3);gl_FragColor=vec4(color,alpha*taper*edge);}'});
 const o=mesh(parent,g,m);o.frustumCulled=false;
 return {o,m,offset,update(t,power){
  for(let j=0;j<=N;j++){
   const u=j/N;
   // Curves pass behind the head or around the lower sides, never across the eyes.
   const angle=-.72+u*4.58+offset*.29+.17*Math.sin(t*.64+offset);
   const radius=1.30+.38*Math.sin(Math.PI*u)+.14*Math.sin(u*TAU+offset);
   const x=radius*Math.cos(angle),z=.27+radius*Math.max(-.28,Math.sin(angle)),y=.22+2.46*u+.18*Math.sin(u*TAU+offset+t*.9);
   const width=.075+.032*Math.sin(u*Math.PI),i=j*6;
   p[i]=x;p[i+1]=y-width;p[i+2]=z;p[i+3]=x;p[i+4]=y+width;p[i+5]=z;
  }
  g.attributes.position.needsUpdate=true;m.uniforms.alpha.value=power*(offset===0?.83:.58);
 }};
}
export function createRevealAura(world){
 const root=new T.Group();root.name='Yun_Zhi_Reveal_Aura';root.visible=false;world.add(root);
 // World-space halo behind the actor's silhouette. The opaque character
 // naturally occludes it, and nothing is attached to the face or skeleton.
 const halo=new T.Group();halo.name='Lotus_Aureole';root.add(halo);halo.position.set(0,1.81,1.22);
 const outer=new T.Group(),inner=new T.Group();halo.add(outer,inner);
 const ice=basic('#bdfff8'),gold=basic('#f8ddb0'),glow=basic('#95eee9',true);
 ring(outer,1.60,.022,ice);ring(outer,1.60,.105,glow);ring(outer,1.42,.019,gold);
 ring(inner,1.29,.015,ice);ring(inner,1.29,.085,glow);
 const detail=loopLines(outer,'#f6deb3');
 const haze=mesh(halo,new T.PlaneGeometry(4.65,4.65),new T.ShaderMaterial({
  uniforms:{alpha:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec2 vUv;uniform float alpha;void main(){float r=length(vUv-vec2(.5))*2.0;float rim=exp(-pow((r-.69)/.14,2.));float soft=exp(-r*r*5.5)*.28;float fall=1.-smoothstep(.83,1.,r);gl_FragColor=vec4(.38,.78,.81,alpha*(rim*.65+soft)*fall);}'
 }));haze.position.z=.035;
 // Horizontal circles below the final lotus: thin inner line, wide soft outer
 // band and time-limited outward pressure ripples.
 const foot=new T.Group();foot.position.y=-.09;foot.rotation.x=-Math.PI/2;root.add(foot);
 const footRing=basic('#b6f9f0'),footGlow=basic('#a1fff3',true),footGold=basic('#f8ddb0');
 ring(foot,1.45,.024,footRing);ring(foot,1.45,.16,footGlow);ring(foot,1.73,.019,footGold);
 const ripples=[];
 for(const [beat,c] of [[REVEAL_BEAT,'#adf8f1'],[REVEAL_BEAT+.26,'#ffdfa9'],[VERDICT_BEAT,'#c5fff4'],[VERDICT_BEAT+.18,'#f9dfa7']]){
  const g=new T.Group();g.position.y=-.13;g.rotation.x=-Math.PI/2;root.add(g);
  const core=basic(c),soft=basic(c,true);
  ring(g,1,.013,core);ring(g,1,.065,soft);
  ripples.push({g,core,soft,beat});
 }
 const ribbons=[makeRibbon(root,'#b4fff5',0),makeRibbon(root,'#c4d9ff',2.4)];
 const geo=petalGeometry(),petals=[],petalMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,toneMapped:false});
 for(let i=0;i<25;i++){
  const o=mesh(root,geo,petalMat);petals.push({o,seed:(i*0.61803398875)%1,angle:i*2.399963});
 }
 const sparkCount=72,sp=new Float32Array(sparkCount*3),sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));
 const starMat=new T.PointsMaterial({color:'#eafff8',size:.105,map:sparkTexture(),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,sizeAttenuation:true});
 const stars=new T.Points(sg,starMat);stars.frustumCulled=false;root.add(stars);
 const rim=new T.PointLight('#a0e5ff',0,5.2,2);rim.position.set(0,2.25,1.05);root.add(rim);
 const lotusLight=new T.PointLight('#ffe2ac',0,3.7,2);lotusLight.position.set(0,.35,0);root.add(lotusLight);
 const update=(t,position)=>{
  const {level,power,darkness,haloLevel,emphasis}=auraState(t);root.visible=level>.0001;root.position.set(position.x,position.y,position.z);
  // The moving aura is active from the first step, but the vertical lotus
  // seal is reserved for her turn so it never passes in front of her face.
  halo.visible=haloLevel>.0001;
  // Reset every state from the story clock so replay and time scrubbing agree.
  const age=Math.max(0,t-AURA_BEGIN);
  halo.scale.setScalar(.81+.19*smooth((t-HALO_BEGIN)/1.35)+.035*emphasis);
  outer.rotation.z=.09*age;inner.rotation.z=-.05*age;
  ice.opacity=.82*power*haloLevel;gold.opacity=.75*power*haloLevel;glow.opacity=.19*power*haloLevel;detail.material.opacity=.76*power*haloLevel;
  haze.material.uniforms.alpha.value=.27*power*haloLevel;footRing.opacity=.75*power;footGlow.opacity=.26*power;footGold.opacity=.55*power;
  for(const r of ripples){const u=(t-r.beat)/1.25;r.g.visible=u>=0&&u<1&&root.visible;const q=clamp(u);r.g.scale.setScalar(1.5+(r.beat>=VERDICT_BEAT?8.8:4.25)*(1-(1-q)**2));const fade=smooth(q/.13)*(1-q)**1.65;r.core.opacity=.75*fade*level;r.soft.opacity=.24*fade*level;}
  for(const ribbon of ribbons)ribbon.update(t,power);
  petalMat.opacity=.86*level;
  for(const {o,seed,angle} of petals){
   const u=((seed+age*.115)%1+1)%1,a=angle+age*.24,rad=1.55+.85*seed+.42*u;
   o.position.set(Math.cos(a)*rad,.18+u*3.76,.34+Math.sin(a)*rad*.73);
   // Keep foreground petals low; upper petals circle the sides or back.
   if(o.position.y>1.8&&o.position.z<.0&&Math.abs(o.position.x)<1.02)o.position.x=(o.position.x<0?-1:1)*1.25;
   const s=(.095+.12*seed)*Math.sin(Math.PI*u)**.55;o.scale.set(s,s,s);
   o.rotation.set(.55+u*5+angle,.6*Math.sin(age*.8+angle),angle+age*.8);
  }
  for(let i=0;i<sparkCount;i++){
   const seed=(i*.754877666)%1,u=(seed+age*(.07+.018*(i%3)))%1,a=i*2.399963+age*.33,rad=1.02+1.2*((i*.56984)%1);
   sp[i*3]=Math.cos(a)*rad;sp[i*3+1]=.05+u*3.62;sp[i*3+2]=.30+Math.sin(a)*rad*.7;
   if(sp[i*3+1]>1.95&&sp[i*3+2]<0&&Math.abs(sp[i*3])<1.0)sp[i*3]=(sp[i*3]<0?-1:1)*1.18;
  }
  sg.attributes.position.needsUpdate=true;starMat.opacity=.73*power;rim.intensity=9.5*power;lotusLight.intensity=4.5*power;
  return {level,power,darkness,haloLevel,emphasis};
 };
 return {root,halo,foot,petals,stars,ripples,ribbons,update};
}
