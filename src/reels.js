// Word-level presentation subtitles. Keep the supplied screenplay unchanged;
// the units are only a display segmentation, not a new translation.
import {dialogue} from './story.js';
import {fromStory} from './timing.js';
import {VERDICT_BEAT} from './aura.js';
const terms=[
 'Five Great Immortal Sects','Foundation Establishment','Spirit Transformation','Dao-Seeking Sect’s','Dao-Seeking Sect','Qi Refining','Golden Core','Nascent Soul','Void Refining','Lu Yang','Meng Jingzhou','Yun Zhi','Brother Lu','Brother Meng','Miss Yun','Master Lu','Great Sect','Meng family','spiritual roots','spiritual root','spiritual sense','cultivation realms','core disciples','senior disciple','entrance exam','entrance trials','magical treasure','magical mirror','protective formation','spirit beasts','flying treasures','runaway carriage','rain-repelling treasure','cultivation families','exam details','white lotuses','white lotus','life or death','split second'
].map(t=>t.toLowerCase().split(' ')).sort((a,b)=>b.length-a.length);
const normalize=word=>word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}’']+$/gu,'').replace(/'/g,'’');
export function captionUnits(text){
 const parts=text.trim().split(/\s+/),out=[];
 for(let i=0;i<parts.length;){
  const term=terms.find(t=>t.every((p,j)=>normalize(parts[i+j]||'')===p));
  const n=term?.length||1;
  out.push(parts.slice(i,i+n).join(' '));i+=n;
 }
 return out;
}
function weight(s){
 // Short function words receive enough screen time; names and punctuation
 // get slightly longer. Multi-word technical terms remain one unit.
 const letters=s.replace(/[^\p{L}\p{N}]/gu,'').length;
 const n=s.split(' ').length;
 return .77+.052*Math.min(letters,25)+.30*(n-1)+(/[.!?…]$/.test(s)?.30:/[,;:]$/.test(s)?.13:0);
}
export const reelCues=dialogue.map(c=>{
 const units=captionUnits(c[3]),weights=units.map(weight),a=fromStory(c[0]),b=fromStory(c[1]);
 // During the formal declaration, pause on the examiner introduction,
 // then hit "Let" exactly on the existing aura/zoom-out beat.
 const climax=c[0]===233.9?units.indexOf('Let'):-1;
 const split=climax>0?fromStory(VERDICT_BEAT):null;
 const spans=split===null?[[0,units.length,a,b]]:[[0,climax,a,split],[climax,units.length,split,b]];
 const timed=[];
 for(const [i,j,startTime,endTime] of spans){
  const partWeight=weights.slice(i,j).reduce((s,x)=>s+x,0);
  let pos=startTime;
  for(let k=i;k<j;k++){
   const start=pos;
   pos+=weights[k]/partWeight*(endTime-startTime);
   timed.push({text:units[k],start,end:k===j-1?endTime:pos});
  }
 }
 return {cue:c,start:a,end:b,units:timed};
});
const byCue=new Map(reelCues.map(r=>[r.cue,r]));
export function reelCaption(c,real){
 const r=byCue.get(c);if(!r)return {text:'',key:'',scale:1,size:9};
 const i=Math.max(0,r.units.findLastIndex(u=>real>=u.start)),u=r.units[i],age=Math.max(0,real-u.start);
 // A quick restrained pop on each new word, fully deterministic when seeking.
 const scale=age<.07?.88+.15*Math.sin(Math.PI*.5*age/.07):age<.17?1.03-.03*(age-.07)/.10:1;
 const size=Math.max(6.35,Math.min(10.2,58/Math.max(5,u.text.length/1.65)));
 return {text:u.text,key:c[0]+':'+i,scale,size};
}
