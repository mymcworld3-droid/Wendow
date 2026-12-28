import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {fromStory,toStory,fromLegacy,fadeAt,duration} from '../src/timing.js';
import {dialogue} from '../src/story.js';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href);await p.waitForFunction(()=>window.cut?.ready);
for (const t of [34.5,60.0,120.5,125.2,133.8,144.5,145.6,146.7,147.8,149.5,157,163.9,169,181,205.9,212.5,219.5,231.8,238.7,144.5]){
 const data=await p.evaluate(r=>{window.cut.render(r);return {a:window.cut.attention.snapshot,expr:window.cut.yunFace.expression};},fromStory(t));
 await p.screenshot({path:'/tmp/v12-'+t+'.png'});
 if(t>=144&&t<=148)console.log(t,JSON.stringify(data.a.yun));
}
let prev=0;for(const [a,z,who,en,zh] of dialogue){if(a<prev)throw Error('overlap');prev=z;let r=fromStory((a+z)/2);if(Math.abs(toStory(r)-(a+z)/2)>.001)throw Error('cue mapping '+a);await p.evaluate(r=>window.cut.render(r),r);const shown=await p.locator('#sub-zh').innerText();if(!shown.includes(zh))throw Error('missing cue '+a);}
if(fadeAt(fromLegacy(24.475))<.98||fadeAt(fromLegacy(118.025))<.98)throw Error('transition');
await p.setViewportSize({width:390,height:844});await p.evaluate(r=>window.cut.render(r),fromStory(145.6));await p.screenshot({path:'/tmp/v12-mobile.png'});await p.selectOption('#language','zh');if(await p.locator('#sub-en').isVisible())throw Error('lang mode');
console.log('all',dialogue.length,'cues, duration',duration,'errors',errs);await b.close();if(errs.length)process.exit(1)
