import {chromium} from 'playwright';import {pathToFileURL} from 'node:url';import {dialogue} from '../src/story.js';import {fromStory} from '../src/timing.js';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href);await p.waitForFunction(()=>window.cut?.ready);
for(const [a,z,who,en,zh] of dialogue){
 if(!zh)throw Error('Missing translation '+a);
 await p.evaluate(t=>window.cut.render(t),fromStory((a+z)/2));
 const v=await p.locator('#sub-zh').innerText();if(!v.includes(zh))throw Error('wrong subtitle at '+a);
}
await p.evaluate(()=>window.cut.render(85.2));await p.screenshot({path:'/tmp/v7-desktop.png'});
await p.selectOption('#language','zh');if(await p.locator('#sub-en').isVisible())throw Error('English still visible');
await p.selectOption('#language','en');if(await p.locator('#sub-zh').isVisible())throw Error('Chinese still visible');
await p.selectOption('#language','off');if(await p.locator('#sub').isVisible())throw Error('Subtitles still visible');
await p.selectOption('#language','both');await p.setViewportSize({width:390,height:844});await p.evaluate(()=>window.cut.render(85.2));await p.screenshot({path:'/tmp/v7-mobile.png'});
console.log('checked all',dialogue.length,'bilingual cues, all subtitle modes, desktop & mobile; errors',errors);await b.close();if(errors.length)process.exit(1);
