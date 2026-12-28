import {extraHolds} from './dialogueTiming.js';
// Editorial cuts act on V7 presentation time. The original story time remains
// unchanged, preserving every cue, pose, facial reaction, and lore-stage timing.
export const cuts=[
 {start:20.0,end:28.95,transition:.64},
 {start:115.65,end:120.4,transition:.64}
];
const oldDuration=250;
const trim=c=>c.end-c.start-c.transition;
const baseDuration=oldDuration-cuts.reduce((s,c)=>s+trim(c),0);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function baseToLegacy(real){
 let offset=0;
 for(const c of cuts){
  const a=c.start-offset,b=a+c.transition;
  if(real<a)return real+offset;
  if(real<b){
   const p=(real-a)/c.transition;
   // Hold outgoing pose while darkening. Switch at full black.
   return p<.5?c.start:c.end;
  }
  offset+=trim(c);
 }
 return real+offset;
}
function baseFromLegacy(old){
 let offset=0;
 for(const c of cuts){
  if(old<c.start)return old-offset;
  if(old<c.end)return c.start-offset+(old-c.start)/(c.end-c.start)*c.transition;
  offset+=trim(c);
 }
 return old-offset;
}
function baseFadeAt(real){
 let offset=0;
 for(const c of cuts){
  const a=c.start-offset,b=a+c.transition;
  if(real>=a&&real<=b){
   const p=(real-a)/c.transition;
   return smooth(p/.39)*smooth((1-p)/.39);
  }
  offset+=trim(c);
 }
 return 0;
}
function baseFromStory(t){return baseFromLegacy(t<57.8?t:t<69.2?57.8+(t-57.8)*14/11.4:t<74.4?71.8+(t-69.2)*8.6/5.2:t+6);}
// Stretch only the spoken line where it otherwise passes too quickly.
// The two boarding cuts remain 0.64 seconds because neither overlaps a hold.
const holds=extraHolds.map(([a,b,pad])=>({a:baseFromStory(a),b:baseFromStory(b),pad}));
export const duration=baseDuration+holds.reduce((sum,h)=>sum+h.pad,0);
function toBase(real){
 let offset=0;for(const h of holds){
  const a=h.a+offset,b=h.b+offset+h.pad;
  if(real<a)return real-offset;
  if(real<b)return h.a+(real-a)*(h.b-h.a)/(b-a);
  offset+=h.pad;
 }
 return real-offset;
}
function fromBase(base){
 let offset=0;for(const h of holds){
  if(base<h.a)return base+offset;
  if(base<h.b)return h.a+offset+(base-h.a)*(h.b-h.a+h.pad)/(h.b-h.a);
  offset+=h.pad;
 }
 return base+offset;
}
export function toLegacy(real){return baseToLegacy(toBase(real));}
export function fromLegacy(old){return fromBase(baseFromLegacy(old));}
export function fadeAt(real){return baseFadeAt(toBase(real));}
export function toStory(real){const t=toLegacy(real);return t<57.8?t:t<71.8?57.8+(t-57.8)*11.4/14:t<80.4?69.2+(t-71.8)*5.2/8.6:t-6;}
export function fromStory(t){return fromBase(baseFromStory(t));}
