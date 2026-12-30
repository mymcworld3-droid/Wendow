import assert from 'node:assert/strict';
import {dialogue} from '../src/story.js';
import {reelCues} from '../src/reels.js';
import {fromStory} from '../src/timing.js';
import {VERDICT_BEAT} from '../src/aura.js';
import {STORY_CUTS} from '../src/cinematography.js';
const find=t=>reelCues.find(r=>r.cue[0]===t);
assert.equal(dialogue.length,64);
assert.equal(find(218.5).cue[3],'What are you doing…?');
assert.equal(find(218.5).cue[4],'雲芝姑娘，你……？');
assert.ok(Math.abs(find(233.9).units.find(u=>u.text==='Let').start-fromStory(VERDICT_BEAT))<1e-8);
for(const [time,key,word] of [[119.4,'dryClothes','her'],[119.4,'suspicion','Could'],[210,'disciples','Those']])
 assert.ok(Math.abs(find(time).units.find(u=>u.text===word).start-fromStory(STORY_CUTS[key]))<1e-8);
let min=Infinity;
for(const r of reelCues){
 assert.ok(r.cue[4].length>0);
 for(const u of r.units) min=Math.min(min,u.end-u.start);
}
assert.ok(min>=.17,'too-fast caption: '+min);
console.log('PASS: 64 bilingual cues, explicit translated question, synchronized story inserts and aura hit, minimum caption hold '+min.toFixed(3)+' s');
