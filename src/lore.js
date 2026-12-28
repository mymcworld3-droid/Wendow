// Entirely flat, hand-painted-style animated illustration compositor.
// These are original symbolic illustrations, not additional 3D scenes.
const stages=[
 ['Qi Refining','Gather spiritual energy','氣','0'],
 ['Foundation Establishment','Build the foundation','基','1'],
 ['Golden Core','Condense spiritual power','丹','2'],
 ['Nascent Soul','A new spirit emerges','嬰','3'],
 ['Spirit Transformation','Transcend the spirit','神','4'],
 ['Void Refining','Reach beyond ordinary space','虛','5'],
 ['Integration','Unify body and spirit','合','6'],
 ['Tribulation','Face the trials of heaven','劫','7']
];
const TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function random(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}}
function path(c,fill,stroke,w,fn){c.beginPath();fn(c);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke();}}
function ellipse(c,x,y,rx,ry,fill,stroke,w=1){path(c,fill,stroke,w,p=>p.ellipse(x,y,rx,ry,0,0,TAU));}
const palette=['#428b83','#527d91','#be873d','#697cb0','#627a9a','#795a98','#b38a45','#5f718f'];
export function createLore(){
 const wrap=document.getElementById('lore'),canvas=document.getElementById('lore-art'),c=canvas.getContext('2d');
 const W=960,H=640;canvas.width=W;canvas.height=H;
 const paper=document.createElement('canvas');paper.width=W;paper.height=H;const p=paper.getContext('2d');
 const r=random(909);
 let gr=p.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#f9efd9');gr.addColorStop(.55,'#ead9b8');gr.addColorStop(1,'#f5e7cd');p.fillStyle=gr;p.fillRect(0,0,W,H);
 for(let i=0;i<21000;i++){let x=r()*W,y=r()*H,a=r()*.09;p.fillStyle='rgba(90,67,42,'+a+')';p.fillRect(x,y,1+r()*3,1+r()*1.3);}
 // Rice-paper washes: soft irregular lakes of ink, no photorealistic layers.
 for(let i=0;i<32;i++){let x=r()*W,y=r()*H,rr=30+r()*150;let g=p.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(156,117,65,.07)');g.addColorStop(1,'rgba(156,117,65,0)');p.fillStyle=g;p.fillRect(x-rr,y-rr,rr*2,rr*2);}
 function mountains(c,time){
  const rr=random(157);
  for(let j=0;j<4;j++){
   const base=392+j*36, dark=['#b6bca6','#99a99f','#71827b','#405d58'][j];
   c.globalAlpha=[.30,.34,.32,.30][j];
   for(let k=0;k<4;k++){
    const x=-100+k*285+(j%2)*65,h=90+rr()*160+j*17,b=150+rr()*130;
    let g=c.createLinearGradient(0,base-h,0,base+30);g.addColorStop(0,dark);g.addColorStop(1,'rgba(238,224,193,.05)');
    path(c,g,null,1,q=>{q.moveTo(x-b,base+65);q.lineTo(x-b*.7,base-h*.25);q.lineTo(x-b*.38,base-h*.48);q.lineTo(x-b*.22,base-h*.74);q.lineTo(x,base-h);q.lineTo(x+b*.13,base-h*.70);q.lineTo(x+b*.27,base-h*.61);q.lineTo(x+b*.39,base-h*.28);q.lineTo(x+b,base+65);q.closePath();});
    for(let t=0;t<8;t++){const a=rr()-.5;path(c,null,dark,1+rr()*2,q=>{q.moveTo(x+a*b*.7,base-h*.65);q.quadraticCurveTo(x+a*b,base-h*.38,x+a*b*2,base+4);});}
   }
  }
  c.globalAlpha=1;
  for(let j=0;j<5;j++){let yy=360+j*28,x=180+j*110+Math.sin(time*.27+j)*13;let g=c.createRadialGradient(x,yy,5,x,yy,270);g.addColorStop(0,'rgba(250,239,216,.50)');g.addColorStop(1,'rgba(250,239,216,0)');c.fillStyle=g;c.save();c.translate(x,yy);c.scale(1,.12);c.translate(-x,-yy);c.fillRect(x-280,yy-280,560,560);c.restore();}
 }
 function temple(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  const ink='#45594f',gold='#ab8255';
  c.fillStyle='#8d8c75';c.fillRect(-118,63,236,13);c.fillRect(-132,76,264,7);
  c.fillStyle='#a17c5f';c.fillRect(-84,-6,168,68);
  for(let i=-3;i<=3;i++){c.fillStyle=ink;c.fillRect(i*26-3,-6,6,69);}
  c.fillStyle='#4d5149';c.fillRect(-22,10,44,52);
  path(c,ink,null,1,q=>{q.moveTo(-135,-2);q.quadraticCurveTo(-62,-15,-11,-53);q.quadraticCurveTo(0,-62,11,-53);q.quadraticCurveTo(62,-15,135,-2);q.quadraticCurveTo(55,9,0,6);q.quadraticCurveTo(-55,9,-135,-2);q.closePath()});
  path(c,null,gold,3,q=>{q.moveTo(-135,-4);q.quadraticCurveTo(-63,-14,-11,-54);q.lineTo(0,-61);q.lineTo(11,-54);q.quadraticCurveTo(63,-14,135,-4)});
  c.restore();
 }
 function robe(x,y,s,inks,kind,alpha=1){
  c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=alpha;
  const ink=inks[0],light=inks[1],edge=inks[2];
  // Brush-shaped long sleeves and robe hem. A deliberately 2D graphic silhouette.
  path(c,'rgba(48,56,50,.12)',null,1,q=>q.ellipse(0,182,97,12,0,0,TAU));
  const reach=kind>3?1:0;
  path(c,ink,edge,2,q=>{q.moveTo(-20,-65);q.bezierCurveTo(-63,-42,-58,-14,-89-reach*27,35-reach*25);q.lineTo(-68,65);q.quadraticCurveTo(-37,53,-24,17);q.lineTo(-35,70);q.quadraticCurveTo(-49,126,-68,178);q.quadraticCurveTo(0,203,65,177);q.quadraticCurveTo(42,116,34,70);q.lineTo(23,17);q.quadraticCurveTo(40,54,68,65);q.lineTo(89+reach*27,35-reach*25);q.quadraticCurveTo(58,-14,20,-65);q.closePath();});
  path(c,light,null,1,q=>{q.moveTo(-20,-64);q.lineTo(21,-62);q.lineTo(-1,11);q.lineTo(-38,-31);q.closePath()});
  path(c,null,edge,4,q=>{q.moveTo(-33,-47);q.lineTo(5,4);q.lineTo(39,-46);q.moveTo(-37,67);q.quadraticCurveTo(0,83,37,67)});
  for(let k=-2;k<=2;k++)path(c,null,edge,1.6,q=>{q.moveTo(k*11,77);q.quadraticCurveTo(k*17,136,k*22,175);});
  path(c,edge,null,1,q=>{q.moveTo(-24,178);q.lineTo(-17,190);q.lineTo(-2,190);q.lineTo(0,181);q.lineTo(3,190);q.lineTo(23,190);q.lineTo(26,178);q.closePath()});
  ellipse(c,0,-92,26,31,light,edge,1.8);path(c,edge,null,1,q=>{q.moveTo(-25,-81);q.quadraticCurveTo(-39,-122,0,-126);q.quadraticCurveTo(38,-121,27,-83);q.quadraticCurveTo(10,-102,-13,-100);q.lineTo(-25,-81);q.closePath()});
  ellipse(c,4,-135,14,13,edge);
  path(c,edge,null,1,q=>{q.moveTo(24,-106);q.quadraticCurveTo(48,-75,33,8);q.quadraticCurveTo(15,-12,16,-99);q.closePath();});
  if(kind>=0){path(c,null,edge,3,q=>{q.moveTo(-14,-90);q.lineTo(-6,-92);q.moveTo(5,-92);q.lineTo(13,-90);});}
  c.restore();
 }
 function energy(i,time,x,y,col){
  c.save();c.translate(x,y);
  const pulse=.5+.5*Math.sin(time*2.7);
  if(i===1||i===4||i===6||i===7){
   c.save();c.translate(0,143);
   for(let r of [86,115,132])ellipse(c,0,0,r,r*.27,null,col,r===132?2:3);
   for(let k=0;k<12;k++){let a=k*TAU/12+time*.18;let xx=Math.cos(a)*125,yy=Math.sin(a)*31;path(c,null,col,2,q=>{q.moveTo(xx-5,yy);q.lineTo(xx,yy-6);q.lineTo(xx+5,yy);q.lineTo(xx,yy+6);q.closePath()})}
   c.restore();
  }
  if(i===2){
   let g=c.createRadialGradient(0,22,0,0,22,86);g.addColorStop(0,'rgba(255,244,178,.96)');g.addColorStop(.2,'rgba(223,167,59,.63)');g.addColorStop(1,'rgba(208,154,57,0)');c.fillStyle=g;c.fillRect(-92,-60,184,184);
   ellipse(c,0,22,23+pulse*3,23+pulse*3,'#edc36b',col,3);ellipse(c,-5,16,8,8,'#fff3c4');
  }
  if(i===5||i===6){for(let k=0;k<3;k++){c.save();c.rotate((k-1)*.66+Math.sin(time*.8)*.08);ellipse(c,0,10,112+k*16,139-k*6,null,col,2.5);c.restore()}}
  if(i===7){
   for(let k=0;k<5;k++){const rr=random(57+k),sx=(k-2)*67;path(c,null,'rgba(254,247,217,.85)',10,q=>{q.moveTo(sx,-235);for(let j=1;j<8;j++)q.lineTo(sx+(rr()-.5)*88,-235+j*25);});const r2=random(57+k);path(c,null,col,3,q=>{q.moveTo(sx,-235);for(let j=1;j<8;j++)q.lineTo(sx+(r2()-.5)*88,-235+j*25);});}
  }
  for(let k=0;k<44;k++){const a=k*2.399+time*(.31+k%3*.11),rad=55+(k%12)*7,yy=-125+((k*27+time*(16+i*2))%255);c.globalAlpha=.25+.35*Math.sin(k+time)*Math.sin(k+time);ellipse(c,Math.cos(a)*rad,yy,1.7+k%3,1.3+k%2,col);}
  c.globalAlpha=.8;
  for(let k=0;k<3;k++){const off=time*1.2+k*TAU/3;path(c,null,col,2.5,q=>{q.moveTo(Math.cos(off)*105,111);q.bezierCurveTo(Math.sin(off)*150,44,-Math.cos(off)*134,-35,Math.cos(off+1.2)*75,-115);});}
  c.restore();
 }
 function roots(time){
  const cols=['#c3974a','#478771','#5b8cab','#bd7055','#937450'];
  robe(510,307,.83,['#3d514a','#dcd0af','#293d38'],0);
  for(let j=0;j<5;j++){let a=j*TAU/5-Math.PI/2+time*.10,x=515+Math.cos(a)*191,y=322+Math.sin(a)*145;path(c,null,cols[j],1.5,q=>{q.moveTo(515,320);q.quadraticCurveTo(515+Math.cos(a+.5)*93,320+Math.sin(a+.5)*75,x,y)});ellipse(c,x,y,31,31,'rgba(250,239,215,.8)',cols[j],3);ellipse(c,x,y,19,19,cols[j]);ellipse(c,x-7,y-7,6,6,'rgba(255,247,227,.76)');}
 }
 function draw(real,t){
  const pan=t>=47.5&&t<53,stage=real>=57.8&&real<71.8,root=real>=71.8&&real<80.4;
  if(!pan&&!stage&&!root){wrap.hidden=true;return false;}
  wrap.hidden=false;wrap.classList.toggle('pyramid',stage);
  const start=pan?47.5:57.8,end=pan?53:80.4, fade=ease((real-start)/.30)*ease((end-real)/.35);
  wrap.style.opacity=String(fade);
  c.drawImage(paper,0,0);
  mountains(c,real);
  // ornamental fine rule and faded print margins
  c.strokeStyle='#97805b';c.lineWidth=1.3;c.strokeRect(20,20,W-40,H-40);c.strokeStyle='rgba(117,99,65,.5)';c.strokeRect(28,28,W-56,H-56);
  let section='',title='',desc='';
  if(pan){
   temple(500,307,1.55);temple(280,386,.7);temple(720,386,.7);
   for(let k=0;k<5;k++){let x=220+k*112,y=266+Math.sin(k*4)*35;path(c,null,'#8d7750',1.3,q=>{q.moveTo(x-22,y);q.quadraticCurveTo(x,y-19,x+22,y);});}
   section='THE CENTRAL CONTINENT';title='Five Great Immortal Sects';desc='The Dao-Seeking Sect is one of the five.';
  }else if(stage){
   // All eight realms stay visible together: a single ascending ink-paper diagram.
   const zh=['練氣','築基','金丹','元嬰','化神','煉虛','合體','渡劫'];
   const top=174,row=47,center=500;
   const inks=['#416d61','#507977','#5c8582','#668e8c','#777e98','#827594','#a38467','#a66e49'];
   for(let k=0;k<8;k++){
    const i=7-k,y=top+k*row,w1=220+k*79,w2=w1+79;
    let highlight=.5+.5*Math.sin(real*1.2-k*.45);
    path(c,inks[i], '#f4e7cc',2,q=>{q.moveTo(center-w1/2,y);q.lineTo(center+w1/2,y);q.lineTo(center+w2/2,y+row-2);q.lineTo(center-w2/2,y+row-2);q.closePath()});
    c.fillStyle='#fff8e6';c.textAlign='center';c.font='bold 29px Georgia';
    c.fillText(stages[i][0],center,y+24,w1-14);
    c.font='600 20px "Noto Sans CJK TC", sans-serif';c.fillText(zh[i],center,y+43);
   }
   c.textAlign='left';path(c,null,'#96703e',2,q=>{q.moveTo(79,527);q.lineTo(79,202);q.lineTo(70,215);q.moveTo(79,202);q.lineTo(88,215)});
   c.save();c.translate(59,370);c.rotate(-Math.PI/2);c.fillStyle='#766446';c.font='20px Georgia';c.fillText('Increasing difficulty',0,0);c.restore();
   section='THE PATH OF CULTIVATION';title='Eight Cultivation Realms';desc='';
  }else{roots(real);section='SPIRITUAL ROOTS';title='Affinity & Potential';desc='One factor shaping a cultivator’s potential.';}
  // Header and caption are printed directly into the illustrated paper, with a soft backing.
  const bg=c.createLinearGradient(0,0,0,175);bg.addColorStop(0,'#f3e6ca');bg.addColorStop(.72,'rgba(243,230,202,.95)');bg.addColorStop(1,'rgba(243,230,202,0)');c.fillStyle=bg;c.fillRect(32,32,W-64,160);
  c.fillStyle='#69563d';c.font='600 19px Arial';c.fillText(section,62,72);
  c.fillStyle='#293d38';c.font='bold 45px Georgia';c.fillText(title,62,126,860);
  if(!stage){let foot=c.createLinearGradient(0,500,0,610);foot.addColorStop(0,'rgba(243,230,202,0)');foot.addColorStop(.5,'#f3e6ca');foot.addColorStop(1,'#f3e6ca');c.fillStyle=foot;c.fillRect(32,492,W-64,72);
  c.fillStyle='#4c4b3b';c.font='28px Georgia';c.fillText(desc,62,548,856);}
  // Tiny vermilion mark recalls an ink-scroll seal.
  c.fillStyle='#a75a45';c.fillRect(866,54,30,30);c.strokeStyle='#f4dfbc';c.strokeRect(873,61,16,16);
  return true;
 }
 return {draw};
}
