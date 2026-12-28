import {chromium} from 'playwright';import {pathToFileURL} from 'node:url';import {fromStory,toStory,fromLegacy,fadeAt,duration} from '../src/timing.js';import {dialogue} from '../src/story.js';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href);await p.waitForFunction(()=>window.cut?.ready);
for(const t of [60,67,185,188,194,198,201.9,207,212,219,222.6,225.7,229.5,232,236.2,238.8,240.5,243.4,60]){
 await p.evaluate(r=>window.cut.render(r),fromStory(t));await p.screenshot({path:'/tmp/v11-'+t+'.png'});
}
let prev=0;for(const [a,z,who,en,zh] of dialogue){if(a<prev)throw Error('overlap');prev=z;let r=fromStory((a+z)/2);if(Math.abs(toStory(r)-(a+z)/2)>.001)throw Error('cue mapping '+a);await p.evaluate(r=>window.cut.render(r),r);const shown=await p.locator('#sub-zh').innerText();if(!shown.includes(zh))throw Error('missing cue '+a);}
if(fadeAt(fromLegacy(24.475))<.98||fadeAt(fromLegacy(118.025))<.98)throw Error('transition');
await p.setViewportSize({width:390,height:844});await p.evaluate(r=>window.cut.render(r),fromStory(60));await p.screenshot({path:'/tmp/v11-mobile.png'});await p.selectOption('#language','zh');if(await p.locator('#sub-en').isVisible())throw Error('lang mode');
console.log('all',dialogue.length,'cues, duration',duration,'errors',errs);await b.close();if(errs.length)process.exit(1)
