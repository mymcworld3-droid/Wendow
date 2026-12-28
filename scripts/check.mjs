import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});page.on('pageerror',e=>console.error(e.message));await page.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href+'?capture');await page.waitForFunction(()=>window.cut?.ready,{timeout:30000});
for(const t of [1.7,6,9.3,13.4,17,21.5,25.2]){await page.evaluate(t=>window.cut.render(t),t);await page.screenshot({path:'shot-'+t+'.jpg',quality:90});}console.log('verified',await page.evaluate(()=>({duration:window.cut.duration,model:window.cut.lu.children.length})));await browser.close();
