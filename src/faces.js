import * as T from 'three';
import {cue} from './story.js';
import {fromStory} from './timing.js';
import {expression} from './expressions.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const env=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
const blinkAt=(t,list)=>Math.max(0,...list.map(at=>Math.max(0,1-Math.abs(t-at)/.105)));
const talk=(t,a,b,seed)=>t<a||t>b?0:(.17+.83*Math.pow(Math.abs(Math.sin((t-a)*12.8+seed+Math.sin(t*6)*.57)),1.7))*ease((t-a)/.1)*ease((b-t)/.13);
export function createFace(model,head,rich=false,yun=false){
 const role=yun?'yun':rich?'meng':'lu';
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const c=canvas.getContext('2d');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2});
 // A transparent decal plane fixed to the Head bone; it follows all head motion.
 const face=new T.Mesh(new T.PlaneGeometry(.65,.57),mat);face.name='AnimatedFace';face.renderOrder=3;
 model.traverse(o=>{if(o.name.includes('FacePreview'))o.visible=false;});
 model.updateMatrixWorld(true);head.updateMatrixWorld(true);
 face.position.set(0,2.265,.357);model.add(face);head.attach(face);head.scale.multiplyScalar(.95);
 const ellipse=(x,y,rx,ry,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const line=(color,width,points)=>{c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.moveTo(points[0],points[1]);for(let j=2;j<points.length;j+=4)c.quadraticCurveTo(points[j],points[j+1],points[j+2],points[j+3]);c.stroke()};
 let lastExpression=null;
 function draw(t,real=t,gaze=null){
  c.clearRect(0,0,512,512);
  const e=expression(role,t),active=cue(t);
  const speaking=active?.[2]===role;
  const say=speaking?talk(real,fromStory(active[0]),fromStory(active[1]),rich?.7:yun?1.3:.2):0;
  // Deterministic independent blinks use presentation time; no slow-motion eyelids
  // during the cultivation montage, no cross-character synchronized blinks.
  const cycle=(real+(rich?1.7:yun?3.1:.3)+.50*Math.sin(real*.64+role.length)+.19*Math.sin(real*.29))%(yun?4.9:rich?3.8:4.3);
  const b=Math.max(0,1-Math.abs(cycle-2.9)/.13);
  const blink=Math.max(b,blinkAt(t,rich?[15.5,38.6,79.5,95.3,141.4,167.2]:yun?[107.32,116.1,140.0,148.4,182.15]:[4.8,9.35,11.65,30.55,37.1,75.6,119.25,138.25,163.55]));
  const emphasis=speaking?.075*Math.sin(real*5.9):0;
  const saccade=Math.sin(real*1.17+role.length)*1.6;
  const ink=yun?'#39282f':'#382a27';
  const gx=e.gx*36*(gaze?.weight ? .26 : 1)+saccade+(gaze?.x??0),gy=e.gy*25*(gaze?.weight ? .28 : 1)+(gaze?.y??0);
  for(const side of [-1,1]){
   const x=256+side*111,y=192;
   const w=(yun?57:rich?58:57)*e.width;
   const open=Math.max(.08,e.open+emphasis)*(1-Math.min(1,blink));
   const h=50*open;
   const lift=e.lid*(15+4*Math.max(0,e.smile));
   const tilt=-e.inner*17+(yun?3:0);
   const leftY=y+side*tilt,rightY=y-side*tilt;
   // Inner and outer brow ends move independently; asymmetric brow lift for
   // skepticism, central brow lift for concern, and downturned brows for anger.
   const by=110-e.brow*48-side*e.asym*44-emphasis*22;
   const bl=by-side*e.inner*30,br=by+side*e.inner*30;
   const arch=14+Math.max(0,e.brow)*14-Math.max(0,-e.inner)*10;
   c.fillStyle=ink;c.beginPath();c.moveTo(x-w-3,bl);
   c.quadraticCurveTo(x,by-arch,x+w+3,br);
   c.lineTo(x+w,br+9);c.quadraticCurveTo(x,by-arch+10,x-w,bl+10);c.closePath();c.fill();
   // Closed happy eyes have an upward crescent; neutral blinks close more flatly.
   const delighted=e.smile>.76&&e.lid>.55;
   if(blink>.91||delighted){
    line(ink,9,[x-w,leftY+3,x,y-(delighted?25:5),x+w,rightY+3]);
    if(delighted){line('rgba(143,75,63,.35)',4,[x-w+5,y+24,x,y+29,x+w-5,y+23]);}
    continue;
   }
   c.save();c.beginPath();c.moveTo(x-w,leftY+2);
   c.bezierCurveTo(x-w*.63,y-h*1.15+side*tilt*.35,x+w*.57,y-h*1.13-side*tilt*.35,x+w,rightY);
   c.bezierCurveTo(x+w*.55,y+h*.87-lift,x-w*.54,y+h*.86-lift,x-w,leftY+2);c.closePath();
   c.fillStyle='#fff6e8';c.fill();c.clip();
   const iris=c.createLinearGradient(x,y-h,x,y+h);
   iris.addColorStop(0,yun?'#383047':rich?'#3b2119':'#302b28');
   iris.addColorStop(.60,yun?'#77708c':rich?'#906344':'#5e5144');
   iris.addColorStop(1,yun?'#c1aac7':rich?'#c79a5e':'#a88e6c');
   const eyeRx=28*e.pupil,eyeRy=36*e.pupil;
   const ix=x+gx+side*.5,iy=y+3+gy;
   ellipse(ix,iy,eyeRx,eyeRy,ink);
   ellipse(ix,iy+1,eyeRx*.85,eyeRy*.91,iris);
   ellipse(ix,iy-2,eyeRx*.52,eyeRy*.71,'#201a22');
   ellipse(ix-eyeRx*.35,iy-eyeRy*.47,7.5*e.pupil,9.5*e.pupil,'#fff9ef');
   ellipse(ix+eyeRx*.43,iy+eyeRy*.29,3.7*e.pupil,4.5*e.pupil,'#fff3e3');
   c.restore();
   c.strokeStyle=ink;c.lineWidth=yun?10:9;c.lineCap='round';c.beginPath();c.moveTo(x-w,leftY+2);
   c.bezierCurveTo(x-w*.63,y-h*1.15+side*tilt*.35,x+w*.57,y-h*1.13-side*tilt*.35,x+w,rightY);c.stroke();
   c.strokeStyle='rgba(62,42,38,.70)';c.lineWidth=4;c.beginPath();c.moveTo(x-w,leftY+2);
   c.bezierCurveTo(x-w*.54,y+h*.86-lift,x+w*.55,y+h*.87-lift,x+w,rightY);c.stroke();
   if(yun){const xx=x+side*w;line(ink,6,[xx-side*4,y-3,xx+side*8,y-13,xx+side*13,y-19]);}
   if(e.smile>.35||e.name==='sheepish'){
    ellipse(x,y+57,27,8,e.name==='sheepish'?'rgba(196,96,86,.21)':'rgba(204,115,105,.11)');
   }
   if(e.tension>.65)line('rgba(91,58,47,.36)',3,[x+side*17,y+49,x+side*22,y+54,x+side*29,y+52]);
  }
  line('rgba(96,64,53,.25)',5,[260,237,269,254,270,260,262,265,249,263]);
  const smile=e.smile,mw=(yun?29:rich?39:34)+Math.max(0,smile)*18,lip=yun?'#85534e':'#49312c';
  const corner=321-13*smile,center=321+15*smile;
  if(e.shock>.67&&say<.15){
   ellipse(256,324,16+e.shock*10,18+e.shock*15,'#3d2627');
   ellipse(256,337,10,6,'#b96a65');
  }else if(say>.075){
   // Several mouth silhouettes during dialogue, blended with the emotional pose.
   const round=(.5+.5*Math.sin(real*8.7+.8))*say;
   const width=mw*(1-.33*round),h=5+say*(yun?23:30);
   c.beginPath();c.moveTo(256-width,corner);
   c.quadraticCurveTo(256,center-4,256+width,corner-2);
   c.quadraticCurveTo(256+width*.73,center+h*1.45,256,center+h);
   c.quadraticCurveTo(256-width*.73,center+h*.87,256-width,corner);c.closePath();c.fillStyle='#42262a';c.fill();
   if(h>10){c.save();c.clip();c.fillStyle='#fff0dc';c.fillRect(256-width,corner-3,width*2,10);ellipse(256,center+h*.7,width*.48,h*.25,'#bb7772');c.restore();}
  }else if(smile>.22){
   line(lip,7,[256-mw,corner,256,center+8,256+mw,corner-1]);
  }else if(smile<-.18){
   line(lip,7,[256-mw,corner,256,center-6,256+mw,corner]);
  }else{
   line(lip,6,[226,320,256,323+e.tension*6,286,320]);
  }
  lastExpression={...e,blink,voice:say,gazeX:gx,gazeY:gy};
  map.needsUpdate=true;
 }
 return {draw,face,get expression(){return lastExpression;}};
}
