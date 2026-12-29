import * as T from 'three';
import {cue} from './story.js';
import {fromStory} from './timing.js';
import {expression} from './expressions.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const env=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
const blinkAt=(t,list)=>Math.max(0,...list.map(at=>Math.max(0,1-Math.abs(t-at)/.105)));
const talk=(t,a,b,seed)=>t<a||t>b?0:(.17+.83*Math.pow(Math.abs(Math.sin((t-a)*12.8+seed+Math.sin(t*6)*.57)),1.7))*ease((t-a)/.1)*ease((b-t)/.13);
// Same rounded-cylinder surface as scripts/models.py. Each UV follows the real
// face curvature so eyes and mouth stay attached when viewed from the side.
export const HEAD_RINGS=[[1.910,.18],[1.935,.70],[1.960,.86],[1.990,.94],[2.035,.985],[2.090,1],[2.22,1],[2.42,1],[2.50,.99],[2.56,.945],[2.605,.84],[2.635,.62],[2.650,.18]];
export function facialDepth(x,y){
 let scale=1;
 for(let i=1;i<HEAD_RINGS.length;i++){const [a,r]=HEAD_RINGS[i-1],[b,q]=HEAD_RINGS[i];if(y>=a&&y<=b){scale=r+(q-r)*(y-a)/(b-a);break;}}
 return .355*scale*Math.pow(Math.max(.002,1-Math.pow(Math.abs(x)/(.425*scale),2.45)),1/2.45)+.006;
}
function facialGeometry(){
 const g=new T.PlaneGeometry(.72,.57,48,32),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,facialDepth(p.getX(i),2.265+p.getY(i)));
 g.computeVertexNormals();return g;
}
export function createFace(model,head,rich=false,yun=false,npc=null){
 const role=yun?'yun':rich?'meng':'lu',senior=yun&&!npc;
 const canvas=document.createElement('canvas');canvas.width=npc?.resolution||1024;canvas.height=canvas.width;const c=canvas.getContext('2d');c.scale(canvas.width/512,canvas.width/512);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2});
 // A transparent decal plane fixed to the Head bone; it follows all head motion.
 const face=new T.Mesh(facialGeometry(),mat);face.name='AnimatedFace';face.renderOrder=3;
 model.traverse(o=>{if(o.name.includes('FacePreview'))o.visible=false;});
 model.updateMatrixWorld(true);head.updateMatrixWorld(true);
 face.position.set(0,2.265,0);model.add(face);head.attach(face); // Never rescale the head bone to fit the decal.
 const npcIris=npc?new T.Color(npc.iris):null;
 const npcInk=npc?.elder?'#6a6058':'#2b292f';
 const irisDark=npcIris?.clone().multiplyScalar(.38).getStyle();
 const irisLight=npcIris?.clone().lerp(new T.Color('#f0e5d1'),.55).getStyle();
 const ellipse=(x,y,rx,ry,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const line=(color,width,points)=>{c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.moveTo(points[0],points[1]);for(let j=2;j<points.length;j+=4)c.quadraticCurveTo(points[j],points[j+1],points[j+2],points[j+3]);c.stroke()};
 // V21: a tapered, hand-inked upper lid and partial lower lid, instead
 // of a uniform oval border. In side-local coordinates the outer tip is +w.
 const comic={yun:{w:73,h:54,tilt:9,lash:12,iris:['#577da8','#9ccbeb','#d9f1ff'],r:30,ry:39},
  lu:{w:69,h:45,tilt:9,lash:9,iris:['#4b2d26','#945d37','#d5a575'],r:27,ry:33},
  meng:{w:71,h:50,tilt:5,lash:10,iris:['#244575','#397fc8','#91c6f3'],r:29,ry:37}}[role];
 function comicEye(side,x,y,e,blink,emphasis,gx,gy,ink){
  const a=comic,w=a.w*Math.max(.96,Math.min(1.045,e.width)),h=a.h*Math.max(.24,Math.min(1.13,e.open+emphasis+(rich&&!npc?side*e.asym*.10:0)))*(1-Math.min(1,blink));
  const tilt=a.tilt-e.inner*15,iy=y+tilt*.64,oy=y-tilt;
  const lift=e.lid*9,by=111-e.brow*40-side*e.asym*36-emphasis*18;
  const M=(u,v)=>c.moveTo(x+side*u,v),L=(u,v)=>c.lineTo(x+side*u,v),
   B=(u,v,q,r,k,z)=>c.bezierCurveTo(x+side*u,v,x+side*q,r,x+side*k,z),
   Q=(u,v,q,r)=>c.quadraticCurveTo(x+side*u,v,x+side*q,r);
  const start=()=>c.beginPath(),fill=col=>{c.fillStyle=col;c.closePath();c.fill()},
   stroke=(col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke()};
  // Brows: thicker near the nose and fading to a fine lifted point.
  const bi=by+e.inner*30,bo=by-e.inner*24-2;
  start();M(-w-1,bi+4);B(-w*.55,bi-20,w*.28,by-20,w+5,bo);
  B(w*.31,by-8,-w*.53,bi-7,-w-1,bi+12);fill(ink);
  const delighted=e.smile>.76&&e.lid>.55;
  if(blink>.83||delighted){start();M(-w,iy);Q(0,y-(delighted?25:5),w,oy);stroke(ink,7);return;}
  const top=()=>B(-w*.56,y-h*.78,w*.38,y-h*1.04-lift*.17,w,oy);
  start();M(-w,iy);top();B(w*.58,y+h*.68-lift,-w*.44,y+h*.77-lift,-w,iy);c.closePath();
  c.fillStyle='#fffaf5';c.fill();c.save();c.clip();
  const iris=c.createLinearGradient(x,y-h,x,y+h);
  iris.addColorStop(0,a.iris[0]);iris.addColorStop(.55,a.iris[1]);iris.addColorStop(1,a.iris[2]);
  const rx=a.r*Math.max(.82,Math.min(1.08,e.pupil)),ry=a.ry*Math.max(.82,Math.min(1.08,e.pupil)),ix=x+Math.max(-w*.35,Math.min(w*.35,gx)),cy=y+Math.max(-9,Math.min(9,gy))-3;
  ellipse(ix,cy,rx,ry,ink);ellipse(ix,cy+1,rx*.87,ry*.94,iris);
  ellipse(ix,cy-2,rx*.44,ry*.64,'#202436');
  const shadow=c.createLinearGradient(x,y-h,x,y+h*.38);
  shadow.addColorStop(0,'rgba(41,35,60,.43)');shadow.addColorStop(1,'rgba(41,35,60,0)');
  c.fillStyle=shadow;c.fillRect(x-w,y-h-10,w*2,h*1.6+10);
  ellipse(ix-rx*.34,cy-ry*.39,6.5*e.pupil,8.1*e.pupil,'#ffffff');
  ellipse(ix+rx*.39,cy+ry*.37,3.0*e.pupil,3.8*e.pupil,'#eef1fb');
  c.restore();
  // The upper line has a sharp wing, not a constant-width ring.
  start();M(-w,iy);top();L(w+(senior?15:9),oy-(senior?12:6));
  B(w*.48,y-h*1.06-a.lash,-w*.46,y-h*.90-a.lash,-w,iy);fill(ink);
  start();M(-w+3,iy+3);Q(-w*.73,y+h*.41,-w*.49,y+h*.48-lift);stroke('rgba(48,37,51,.64)',2.3);
  start();M(w*.21,y+h*.51-lift);Q(w*.73,y+h*.39-lift,w,oy);stroke(ink,2.8);
  // Only the outer upper lashes are pronounced; Yun's are longer and finer.
  for(let j=0;j<(senior?3:1);j++){
   const u=w*(.69+j*.13),z=y-h*(.58-j*.19);
   start();M(u-5,z+3);Q(u+6,z-4,u+(senior?16:10),z-(senior?14:7));Q(u+6,z+4,u-5,z+5);fill(ink);
  }
  if(senior){start();M(w*.57,y+h*.42-lift);Q(w*.67,y+h*.54-lift,w*.75,y+h*.47-lift);stroke(ink,1.8);}
  start();M(-w*.79,iy-13);B(-w*.32,y-h*.88-17,w*.45,y-h*1.01-15,w*.87,oy-12);stroke('rgba(111,73,76,.52)',2.7);
 }
 let lastExpression=null;
 function draw(t,real=t,gaze=null){
  c.clearRect(0,0,512,512);
  const active=cue(t),seed=npc?.seed??0;
  const smoothNotice=npc?ease((t-220.4-(seed%5)*.13)/1.7):0;
  const e=npc?{
    name:'npc',open:(npc.elder?.74:.90)+(seed%4-1.5)*.035+smoothNotice*(npc.kind==='applicant'?.19:.04),
    width:(npc.elder?1.04:.95)+(seed%3)*.035,lid:npc.elder?.13:.015,
    brow:(npc.elder?.06:.015)+smoothNotice*.14,inner:(npc.elder?.04:-.035)+(seed%3)*.025,
    asym:.07*Math.sin(real*.56+seed),smile:npc.elder?.24:npc.kind==='disciple'?.09:.15+(seed%5)*.035,
    tension:npc.elder?.12:.07,shock:0,gx:0,gy:0,pupil:npc.elder?.86:.96+(seed%4)*.023
  }:expression(role,t);
  const speaking=active?.[2]===(npc?.elder?'elder':npc?'npc':role);
  const say=speaking?talk(real,fromStory(active[0]),fromStory(active[1]),rich?.7:yun?1.3:.2):0;
  // Deterministic independent blinks use presentation time; no slow-motion eyelids
  // during the cultivation montage, no cross-character synchronized blinks.
  const cycle=(real+(npc?seed*1.137:rich?1.7:yun?3.1:.3)+.50*Math.sin(real*.64+role.length)+.19*Math.sin(real*.29))%(npc?3.7+(seed%7)*.21:yun?4.9:rich?3.8:4.3);
  const b=Math.max(0,1-Math.abs(cycle-2.9)/.13);
  const blink=npc?b:Math.max(b,blinkAt(t,rich?[15.5,38.6,79.5,95.3,141.4,167.2]:yun?[107.32,116.1,140.0,148.4,182.15]:[4.8,9.35,11.65,30.55,37.1,75.6,119.25,138.25,163.55]));
  // Meng has gentle phrase accents, not a constant talking-eye oscillation.
  const phase=speaking?Math.max(0,Math.min(1,(real-fromStory(active[0]))/Math.max(.1,fromStory(active[1])-fromStory(active[0])))):0;
  const phrase=rich&&!npc&&speaking?Math.sin(Math.PI*phase)*(.55+.45*Math.sin(real*2.6)):0;
  if(rich&&!npc){
   e.brow=Math.max(-.24,Math.min(.39,e.brow+.075*phrase));
   e.asym=Math.max(-.28,Math.min(.30,e.asym+.055*phrase*Math.sin(real*.93)));
   e.smile=Math.max(-.52,Math.min(.76,e.smile+.045*phrase));
  }
  const emphasis=(rich&&!npc)? .035*phrase:speaking?.075*Math.sin(real*5.9):0;
  const saccade=Math.sin(real*1.17+role.length)*1.6;
  const ink=npc?npcInk:yun?'#22283a':rich?'#273041':'#252935';
  const gx=e.gx*36*(gaze?.weight ? .26 : 1)+saccade+(gaze?.x??0),gy=e.gy*25*(gaze?.weight ? .28 : 1)+(gaze?.y??0);
  for(const side of [-1,1]){
   const x=256+side*(npc?104:99),y=191;
   if(!npc){
    comicEye(side,x,y,e,blink,emphasis,gx,gy,ink);
    if(e.name==='sheepish')ellipse(x,y+57,25,7,'rgba(196,96,86,.15)');
    continue;
   }
   const w=(senior?68:yun?64:rich?63:62)*e.width;
   const open=Math.max(.08,e.open+emphasis)*(1-Math.min(1,blink));
   const h=(senior?39:yun?43:rich?41:44)*open;
   const lift=e.lid*(15+4*Math.max(0,e.smile));
   const tilt=-e.inner*15+(senior?9:yun?5:rich?3:5);
   const leftY=y+side*tilt,rightY=y-side*tilt;
   // Inner and outer brow ends move independently; asymmetric brow lift for
   // skepticism, central brow lift for concern, and downturned brows for anger.
   const by=111-e.brow*40-side*e.asym*36-emphasis*18;
   const bl=by-side*e.inner*30,br=by+side*e.inner*30;
   const arch=11+Math.max(0,e.brow)*10-Math.max(0,-e.inner)*7;
   c.fillStyle=npc?.elder?'#a39d91':ink;c.beginPath();c.moveTo(x-w-3,bl);
   c.quadraticCurveTo(x,by-arch,x+w+3,br+1);
   c.lineTo(x+w,br+3);c.quadraticCurveTo(x,by-arch+8,x-w,bl+7);c.closePath();c.fill();
   // Closed happy eyes have an upward crescent; neutral blinks close more flatly.
   const delighted=e.smile>.76&&e.lid>.55;
   if(blink>.91||delighted){
    line(ink,9,[x-w,leftY+3,x,y-(delighted?25:5),x+w,rightY+3]);
    if(delighted){line('rgba(143,75,63,.35)',4,[x-w+5,y+24,x,y+29,x+w-5,y+23]);}
    continue;
   }
   c.save();c.beginPath();c.moveTo(x-w,leftY+2);
   c.bezierCurveTo(x-w*.63,y-h*1.12+side*tilt*.35,x+w*.57,y-h*1.16-side*tilt*.35,x+w,rightY);
   c.bezierCurveTo(x+w*.55,y+h*.93-lift,x-w*.54,y+h*.92-lift,x-w,leftY+2);c.closePath();
   c.fillStyle='#fffdf7';c.fill();c.clip();
   const iris=c.createLinearGradient(x,y-h,x,y+h);
   iris.addColorStop(0,npc?irisDark:yun?'#384967':rich?'#243b57':'#313543');
   iris.addColorStop(.60,npc?npcIris.getStyle():yun?'#8496bc':rich?'#5684aa':'#656e89');
   iris.addColorStop(1,npc?irisLight:yun?'#d9e3f7':rich?'#abcde1':'#b9c0ce');
   const eyeRx=(senior?25:yun?27:25)*e.pupil,eyeRy=(senior?34:36)*e.pupil;
   const ix=x+gx+side*.5,iy=y+3+gy;
   ellipse(ix,iy,eyeRx,eyeRy,ink);
   ellipse(ix,iy+1,eyeRx*.85,eyeRy*.91,iris);
   ellipse(ix,iy-2,eyeRx*(senior?.43:.49),eyeRy*(senior?.63:.69),'#1c2028');
   ellipse(ix-eyeRx*.35,iy-eyeRy*.47,7.5*e.pupil,9.5*e.pupil,'#fff9ef');
   ellipse(ix+eyeRx*.43,iy+eyeRy*.29,3.7*e.pupil,4.5*e.pupil,'#fff3e3');
   c.restore();
   c.strokeStyle=ink;c.lineWidth=yun?12:10;c.lineCap='round';c.beginPath();c.moveTo(x-w,leftY+2);
   c.bezierCurveTo(x-w*.63,y-h*1.12+side*tilt*.35,x+w*.57,y-h*1.16-side*tilt*.35,x+w,rightY);c.stroke();
   c.strokeStyle='rgba(62,42,38,.70)';c.lineWidth=3.0;c.beginPath();c.moveTo(x-w,leftY+2);
   c.bezierCurveTo(x-w*.54,y+h*.92-lift,x+w*.55,y+h*.93-lift,x+w,rightY);c.stroke();
   if(yun){const xx=x+side*w,outerY=side===1?rightY:leftY;line(ink,6,[xx-side*4,outerY,xx+side*8,outerY-7,xx+side*13,outerY-13]);if(senior)line(ink,3.8,[xx-side*12,outerY-5,xx+side*1,outerY-15,xx+side*5,outerY-20]);}
   if(e.smile>.35||e.name==='sheepish'){
    ellipse(x,y+57,27,8,e.name==='sheepish'?'rgba(196,96,86,.21)':'rgba(204,115,105,.11)');
   }
   if(npc?.elder){
    line('rgba(97,71,57,.35)',3,[x-w-9,y+14,x-w-20,y+21,x-w-19,y+27]);
    line('rgba(97,71,57,.28)',3,[x+w+8,y+12,x+w+16,y+19,x+w+20,y+22]);
    line('rgba(114,76,59,.26)',3,[x-w*.65,y+48,x,y+57,x+w*.63,y+45]);
   }
   if(e.tension>.65)line('rgba(91,58,47,.36)',3,[x+side*17,y+49,x+side*22,y+54,x+side*29,y+52]);
  }
  // Only Yun Zhi has the original vertical forehead seal; NPCs retain their own faces.
  if(senior){c.beginPath();c.moveTo(256,42);c.quadraticCurveTo(251,59,252,92);c.quadraticCurveTo(252,116,256,128);c.quadraticCurveTo(260,116,260,92);c.quadraticCurveTo(261,59,256,42);c.closePath();c.fillStyle='#405c77';c.fill();line('#91abc7',2,[255,59,254,89,256,116]);}
  const noseShift=npc?0:10;
  line('rgba(96,64,53,.22)',4,[260,246+noseShift,267,259+noseShift,262,263+noseShift,259,265+noseShift,255,264+noseShift]);ellipse(260,264+noseShift,3.3,2.3,'rgba(112,66,51,.28)');
  const smile=e.smile,mw=(yun?24:rich?34:29)+Math.max(0,smile)*(npc?18:10),lip=yun?'#85534e':'#49312c';
  const mouthY=npc?321:365, corner=mouthY-(npc?13:8)*smile,center=mouthY+(npc?15:9)*smile;
  if(e.shock>.67&&say<.15){
   ellipse(256,mouthY+3,16+e.shock*10,18+e.shock*15,'#3d2627');
   ellipse(256,mouthY+16,10,6,'#b96a65');
  }else if(say>.075){
   // Several mouth silhouettes during dialogue, blended with the emotional pose.
   const round=(.5+.5*Math.sin(real*8.7+.8))*say;
   const width=mw*(1-.33*round),h=5+say*(yun?20:25);
   c.beginPath();c.moveTo(256-width,corner);
   c.quadraticCurveTo(256,center-4,256+width,corner-2);
   c.quadraticCurveTo(256+width*.73,center+h*1.45,256,center+h);
   c.quadraticCurveTo(256-width*.73,center+h*.87,256-width,corner);c.closePath();c.fillStyle='#42262a';c.fill();
   if(h>10){c.save();c.clip();c.fillStyle='#fff0dc';c.fillRect(256-width,corner-3,width*2,10);ellipse(256,center+h*.7,width*.48,h*.25,'#bb7772');c.restore();}
  }else if(smile>.22){
   line(lip,7,[256-mw,corner+(rich&&!npc?e.asym*6:0),256,center+8,256+mw,corner-1-(rich&&!npc?e.asym*6:0)]);
  }else if(smile<-.18){
   line(lip,7,[256-mw,corner,256,center-6,256+mw,corner]);
  }else{
   line(lip,5,[231,mouthY-1,256,mouthY+2+e.tension*5,281,mouthY-1]);
  }
  lastExpression={...e,blink,voice:say,gazeX:gx,gazeY:gy};
  map.needsUpdate=true;
 }
 return {draw,face,get expression(){return lastExpression;}};
}
