// Portrait compositions and edit decisions are functions of story time.
// The visual subject follows dramatic intent, not every subtitle change.
// All moving shots and motivated sentence/phrase cuts are deterministic on seek.
import {dialogue,carriageReveal,approachShot} from './story.js';
import {ascentShot,revealShot,aftermathShot,VERDICT_BEAT} from './aura.js';
import {YUN_STAGE} from './staging.js';
import {reelCues} from './reels.js';
import {toStory} from './timing.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u;
const shot=(kind,position,target,fov)=>({kind,position,target,fov});
const blend=(a,b,u,kind=a.kind)=>shot(kind,a.position.map((x,i)=>mix(x,b.position[i],u)),a.target.map((x,i)=>mix(x,b.target[i],u)),mix(a.fov,b.fov,u));
export const REELS_ASPECT=9/16;
// Cuts are anchored to a semantic phrase/sentence boundary in the actual
// presentation timeline, so bilingual timing changes cannot desync the edit.
function wordBeat(start,text){
 const unit=reelCues.find(r=>r.cue[0]===start)?.units.find(u=>u.text===text);
 if(!unit)throw new Error('Missing editorial beat: '+start+' '+text);
 return toStory(unit.start);
}
export const STORY_CUTS=Object.freeze({
 dryClothes:wordBeat(119.4,'her'),
 suspicion:wordBeat(119.4,'Could'),
 disciples:wordBeat(210,'Those')
});
export function heldSpeaker(t,fallback='lu'){
 // Hold the last line's camera through silence, even if the next line is
 // only a few frames away. Consecutive lines by one actor share one shot.
 const line=dialogue.findLast(c=>c[0]<=t+1e-8);
 // Lu's backstory belongs to Lu, not the last conversational speaker.
 if(line?.[2]==='narrator'&&line[0]===45.9)return 'lu';
 return line?.[2]??fallback;
}
function cabin(t,wagz,role,vision){
 const glide=.06*Math.sin(t*.35);
 if(vision)return shot('lore-meng',[2.10+glide,3.29,wagz+.38],[-.63,2.55,wagz-2.12],48);
 if(role==='yun')return shot('yun',[.84+glide,3.23,wagz-.35],[-1.79,3.16,wagz-.58],50);
 if(role==='lu'&&t>=184)return shot('lu',[1.60+glide,3.23,wagz-1.45],[-.05,2.95,wagz+1.19],50);
 if(role==='lu')return shot('lu',[1.82+glide,3.20,wagz-.65],[-.05,2.95,wagz+1.19],48);
 // A narrator cue inside the carriage remains on the storytelling face.
 return shot('meng',[2.05+glide,3.30,wagz+.12],[-.63,2.95,wagz-2.12],48);
}
// Establish a speaker when helpful; let their dialogue continue across a motivated
// detail/reaction shot when the audience needs to SEE what is being described.
export function roadShot(t,{wagz,lux,luz,yunX=0,yunZ=0,vision=false}){
 const glide=.06*Math.sin(t*.35);
 if(t<4.35)return shot('opening',[lux+mix(3.0,2.15,ease(t/4.35)),2.45,luz+mix(5.4,4.6,ease(t/4.35))],[lux,1.55,luz],49);
 if(t<8.4)return shot('road-lu',[lux+1.48,2.15,luz+3.2],[lux,1.82,luz],43);
 if(t<10.9){
  // Complaining about the mud: follow the action from his hunched torso to the
  // boot he is pulling free. A tilt/dolly, not a cut for each word.
  const u=ease((t-8.4)/1.75);
  return shot('mud-detail',[lux+mix(1.58,1.28,u),mix(2.03,1.00,u),luz+mix(3.4,2.35,u)],[lux,mix(1.43,.54,u),luz+.06],mix(54,49,u));
 }
 if(t<12.3){
  const wide=approachShot(t);
  return shot('approach',[wide.position[0],3.03,wide.position[2]],[.40,1.52,-1.2],52);
 }
 if(t<15.1){
  // Lu speaks off-camera. Start on the noble animal and gently reveal the
  // forehead scales, finishing on its aloof expression before Meng speaks.
  const u=ease((t-12.3)/2.35);
  return shot('horse-study',[mix(3.35,1.75,u),mix(3.05,3.20,u),wagz+mix(9.70,8.04,u)],[-.72,mix(2.05,3.05,u),wagz+mix(4.55,5.40,u)],mix(53,43,u));
 }
 if(t<20.1)return cabin(t,wagz,'meng',false);
 if(t<27.3)return shot('boarding',[5.3,3.0,wagz+4.5],[1.12,1.95,wagz+.61],54);
 if(t<30.2)return shot('settling',[2.3,3.28,wagz-.55],[-.08,2.78,wagz+1.12],52);
 if(t<97.15)return cabin(t,wagz,heldSpeaker(t),vision);
 // A short silent reveal precedes Meng's call. The horse senses Yun first.
 if(t<98.1)return shot('yun-in-rain',[yunX-2.55,2.65,yunZ+3.55],[yunX,1.62,yunZ],50);
 // 01:50: reveal the relationship between the approaching carriage, Yun
 // beside the road, and the alarmed white horse in one portrait-wide take.
 if(t<100.3){
  const u=ease((t-98.1)/2.2);
  return shot('yun-horse-carriage',[mix(2.8,3.1,u),mix(7.5,7.1,u),wagz+mix(18.6,18.0,u)],[.4,1.65,wagz+1.15],53);
 }
 // Both consecutive invitations use the same take: the scene cannot cut away
 // just because the English kinetic word/Chinese subtitle changes.
 if(t<107.3)return shot('meng',[2.12+glide,3.39,wagz+.13],[-.63,3.12,wagz-2.12],49);
 if(t<109.66)return shot('yun-accept',[yunX-1.78,2.44,yunZ+2.60],[yunX,2.08,yunZ],47);
 if(t<111.55)return shot('boarding-yun',[5.2,3.27,wagz+4.25],[1.13,2.02,wagz+.66],52);
 if(t<115.75)return shot('yun-settling',[3.7,3.18,wagz+.20],[-1.25,2.67,wagz-.45],52);
 if(t<116.4)return cabin(t,wagz,'yun',false);
 // Lu's whispered observation: stay on him for the address, insert an
 // unobtrusive look at Yun's spotless silk while he describes it, then
 // return to his suspicious expression on the next full sentence.
 if(t>=119&&t<119.4)return cabin(t,wagz,'lu',false);
 if(t>=STORY_CUTS.dryClothes&&t<STORY_CUTS.suspicion){
  const u=ease((t-STORY_CUTS.dryClothes)/(STORY_CUTS.suspicion-STORY_CUTS.dryClothes));
  return shot('yun-dry-silk',[mix(1.30,1.18,u)+glide,3.18,wagz-.12],[-1.79,mix(2.92,2.83,u),wagz-.58],52);
 }
 return cabin(t,wagz,heldSpeaker(t),false);
}
function stage(kind,p,q,fov){const {x,y,z}=YUN_STAGE;return shot(kind,[x+p[0],y+p[1],z+p[2]],[x+q[0],y+q[1],z+q[2]],fov);}
export function portraitDeclaration(t){
 // One continuous take through the entire spoken declaration. Push in,
 // then pull back strongly exactly when the sentence reaches its climax.
 const v=ease((t-233.9)/(VERDICT_BEAT-233.9));
 const push=stage('declaration', [mix(-.93,-.31,v),mix(1.62,1.55,v),-mix(5.2,4.1,v)],[0,mix(1.96,2.09,v),0],mix(47,43,v));
 const wide=stage('declaration',[0,7.4,-29],[0,2.0,2.0],69);
 return blend(push,wide,ease((t-VERDICT_BEAT)/2.72),'declaration');
}
export function gateShot(t,{wz,lotus}){
 if(t<192){
  const u=ease((t-186.8)/5.2);
  return shot('rain-boundary',[mix(8,4,u),mix(4.5,6.3,u),wz-mix(6,8,u)],[-1.2,mix(3.4,8.0,u),mix(wz+1.5,15,u)],61);
 }
 if(t<196.9){const u=ease((t-192)/4.9);return shot('mountain',[6-6*u,5.5+5.5*u,-18+5*u],[0,15+7*u,38],63);}
 if(t<199.8)return shot('arrival',[5.5,3.6,wz+8],[-1,2.15,wz+3],59);
 if(t<205)return shot('gate-meng',[.0,2.52,3.2],[-2.7,1.68,-1],47);
 if(t<210)return shot('gate-lu',[.2,2.18,2.5],[-.85,1.67,-.9],44);
 // First introduce the elder, then cut on the full stop after "robes." to
 // the disciples he is pointing out. Keep the next explanation on the elder.
 if(t<STORY_CUTS.disciples)return shot('elder',[2.05,2.65,3.05],[3.4,1.85,-1.1],45);
 if(t<214.6){
  const u=ease((t-STORY_CUTS.disciples)/(214.6-STORY_CUTS.disciples));
  return shot('disciple-robes',[mix(4.0,4.75,u),mix(7.05,6.76,u),mix(7.4,8.1,u)],[mix(4.85,5.25,u),6.64,15.45],57);
 }
 if(t<218.5)return shot('elder',[2.05,2.65,3.05],[3.4,1.85,-1.1],45);
 if(t<220.4)return shot('lu-question',[.4,2.15,2.6],[-.85,1.85,-.9],46);
 if(t<230.4){const s=ascentShot(t,lotus);return {...s,fov:s.fov+5};}
 if(t<233.9){const s=revealShot(t);return {...s,fov:s.fov+5};}
 if(t<238.1)return portraitDeclaration(t);
 if(t<239.0)return shot('reaction',[.0,2.2,3.0],[-1.8,1.75,-.95],58);
 if(t<242.5){const s=aftermathShot(t);return {...s,fov:s.fov+5};}
 return shot('end',[10.0,6.0,-6.0],[0,15,25],64);
}
export function applyShot(camera,s){
 camera.position.set(...s.position);camera.lookAt(...s.target);camera.fov=s.fov;camera.filmOffset=0;camera.updateProjectionMatrix();
}
