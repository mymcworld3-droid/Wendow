import {fromStory} from './timing.js';
// Bilingual screenplay adapted from the supplied chapter, retaining the current plot boundary.
export const duration=244;
export const dialogue=[
 [4.35, 7.25, "lu", "Who said today was a good day to travel? I’m drenched!", "誰說今天宜出行的？我都濕透了！"],
 [8.4, 10.9, "lu", "Great. Now my shoes are stuck in the mud.", "連鞋子都陷進泥裡了，真倒楣。"],
 [12.3, 14.7, "lu", "Wow, what a horse! It’s got scales on its forehead!", "好神異的馬！額頭上竟有鱗片。"],
 [15.1, 19.8, "meng", "Out for a stroll in this weather? Hop in and get out of the rain.", "兄台雨中漫步，好雅興！\n不如上馬車避雨？"],
 [30.2, 32.9, "lu", "Thanks for picking me up. I’m Lu Yang.", "多謝兄台相助，在下陸陽。"],
 [33.4, 34.7, "meng", "Meng Jingzhou.", "在下孟景舟。"],
 [34.8, 36.8, "meng", "Heading to the Dao-Seeking Sect’s entrance exam too?", "陸兄也是要去問道宗參加選拔嗎？"],
 [37.1, 38.7, "lu", "Figured I’d try my luck.", "我只是去碰碰運氣。"],
 [39.1, 42.5, "meng", "Come on! Nobody braves a downpour just to try their luck.", "誠實些又何妨？若只是碰碰運氣，何必冒雨趕路？"],
 [44, 45.8, "lu", "Who wouldn’t want to join? I want to learn the Dao and live forever.", "誰不想拜入問道宗？我想求仙問道，修得長生。"],
 [45.9, 47.4, "narrator", "Lu Yang had come from another world. This was the only sect near his hometown.", "陸陽穿越到這個修仙世界，\n問道宗是他家附近唯一的宗門。"],
 [47.5, 52.5, "meng", "Of course! The Dao-Seeking Sect is one of the Five Great Immortal Sects. It’s packed with powerful cultivators.", "那是自然！問道宗位列五大仙門之一，\n宗內修仙大能不計其數。"],
 [53, 57.4, "meng", "Like most sects, they only take mortals younger than sixteen.", "問道宗和大多數宗門一樣，只收十六歲以下的凡人。"],
 [57.8, 64.9, "meng", "There are eight cultivation realms: Qi Refining, Foundation Establishment, Golden Core, Nascent Soul, Spirit Transformation, Void Refining, Integration, and Tribulation.", "修仙有八大境界：練氣、築基、金丹、元嬰、\n化神、煉虛、合體、渡劫。"],
 [65, 69.175, "meng", "Every breakthrough gets tougher. Hardly anyone makes it to the top.", "每往上一個境界，便越難突破，能走到頂峰的人寥寥無幾。"],
 [69.25, 71.55, "meng", "Every stage is a hurdle. Talent, luck, wit, and spiritual roots all matter.", "每個境界都是一道難關，天賦、運氣、智慧與靈根都很重要。"],
 [71.65, 74.4, "meng", "Speaking of spiritual roots, Lu Yang, do you know what yours is?", "說到靈根，陸兄，你知道自己的靈根嗎？"],
 [74.7, 76.9, "lu", "Never been tested. How about you?", "我還沒測過。孟兄，你呢？"],
 [77.2, 79.9, "meng", "My clan tested me once. The elders looked worried and wouldn’t tell me the results.", "我在族中測過靈根，族老卻面帶愁容，不肯告訴我結果。"],
 [80.0, 82.2, "meng", "They said I was exceptionally gifted and would find out once I joined a major sect.", "他們只說我天賦驚人，拜入五大仙門後自會知道。"],
 [82.5, 88, "meng", "I asked my parents in secret. They looked even more worried and wouldn’t say a word.", "我偷偷問過父母，他們更是憂愁，同樣不肯告訴我結果。"],
 [88.3, 91.9, "lu", "Maybe your spiritual root is so rare that it could put your entire family in danger.", "或許你的靈根太過驚世駭俗，容易給孟家招來災禍。"],
 [92.0, 94.6, "lu", "A sect as powerful as the Dao-Seeking Sect could keep you safe.", "只有問道宗這般大宗門才能保住你。"],
 [94.9, 97.0, "meng", "That’s exactly what I thought! We’re on the same wavelength.", "跟我猜的一樣！陸兄真是知己啊。"],
 [98.1, 99.4, "meng", "Wait, someone’s out there! Stop!", "有人冒雨趕路！停車。"],
 [100.3, 103.2, "meng", "Miss! Are you headed to the Dao-Seeking Sect too?", "這位姑娘也是要去問道宗嗎？"],
 [103.3, 106.8, "meng", "It’s pouring out here. Why don’t you ride with us?", "雨越下越大，不妨上車歇歇腳？"],
 [107.3, 109.6, "yun", "That’s very kind of you. Thank you.", "多謝公子好意，那便叨擾了。"],
 [116.4, 119, "yun", "I’m Yun Zhi. Thank you both for the ride.", "我叫雲芝，多謝二位讓我搭車。"],
 [119.4, 123.8, "lu", "Meng, look at her clothes. They’re completely dry. Could she be a demon?", "（小聲）孟兄，她明明走在雨中，衣服卻沒濕。\n該不會是妖怪吧？"],
 [124.1, 128.7, "meng", "She’s probably carrying a rain-repelling treasure. Pretty common in cultivation families.", "或許她有避雨的異寶，這在修仙世家很常見。"],
 [129.1, 131.9, "meng", "So, Yun Zhi, are you here for the entrance exam too?", "雲芝姑娘也是來參加問道宗考驗的嗎？"],
 [132.1, 133.1, "yun", "I am, indeed.", "正是為此而來。"],
 [133.4, 137.6, "meng", "Well, I paid a sect elder for the exam details. Want me to let you in on them?", "我花重金從問道宗長老那裡買來考驗內容。姑娘可想聽聽？"],
 [137.7, 139.05, "lu", "Wait, you knew? Why didn’t you tell me?", "你早就知道考驗內容了？怎麼沒跟我說！"],
 [139.3, 143.0, "yun", "Wouldn’t that be cheating? What if the sect finds out?", "事先得知考驗內容，豈不是作弊？萬一問道宗發現呢？"],
 [143.4, 148.5, "meng", "Relax! This carriage is a magical treasure. Even the strongest cultivators can’t see inside with spiritual sense.", "放心！這馬車乃是一件異寶，即便修仙大能也無法用神識探查。"],
 [148.8, 151, "yun", "Is that so? Then please, do tell.", "原來如此，那就請你說說考驗內容吧。"],
 [151.4, 155.8, "meng", "There are three trials. The first is a spiritual root test. No shortcuts there.", "考驗共有三關。第一關測靈根，是硬性要求，無法取巧。"],
 [156.1, 158.5, "meng", "The second tests your character. Imagine a runaway carriage hurtling toward five people.", "第二關考驗品行。假設一輛失控的馬車即將撞向五人。"],
 [158.6, 161.05, "meng", "Do nothing and all five die. Steer it away and one innocent person dies instead.", "放任不管，那五人必死；改變方向，又會撞死另一條路上的一人。"],
 [161.15, 163.2, "meng", "Would you save the five, or let it happen?", "你會改變方向救下五人，還是袖手旁觀？"],
 [163.5, 165, "lu", "I’d steer it away and save the five.", "我會改變方向，救下五人。"],
 [165.3, 168.4, "meng", "But that one person has done nothing wrong. You’d be the one who killed them. How is that fair?", "可那一人本是無辜的，你改變方向便會害了他，這公平嗎？"],
 [168.7, 171.0, "lu", "By the time you’ve weighed the options, all five will be dead.", "等你權衡完畢，那五人早就被撞死了。"],
 [171.1, 172.8, "lu", "In a fight between cultivators, a split second can mean life or death.", "修士鬥法，差之毫釐，便是生死。"],
 [172.9, 174.3, "lu", "They’re testing how fast you make a decision, not how many people you save.", "考驗的是能否果斷作出決定，而不是救一人或五人。"],
 [174.35, 174.95, "meng", "Oh! I get it!", "原來如此！"],
 [175, 177.1, "meng", "The third tests honesty. They have a magical mirror that can spot a lie.", "第三關考驗誠實，一面寶鏡能辨別真話與謊言。"],
 [177.15, 179.1, "meng", "Lie once, and you’re out.", "一旦被發現說謊，就會立即失去考驗資格。"],
 [179.3, 182, "lu", "Easy enough. Now that we know about the mirror, we’ll just tell the truth.", "那便簡單了。既然事先知道有寶鏡，只要回答真話便是。"],
 [182.1, 183.35, "yun", "Thank you for the advice, Lu Yang.", "多謝陸少俠相告。"],
 [184.0, 186.6, "lu", "Wait... did the rain stop?", "咦……雨停了？"],
 [187.1, 191.1, "narrator", "Behind them, the storm raged on. Ahead, the sun was shining.", "身後仍是瓢潑大雨，前方卻陽光明媚，宛如兩個世界。"],
 [192, 196.9, "narrator", "The sect’s protective formation held back the storm. Spirit beasts and flying treasures streamed toward the mountain gate.", "問道宗的護宗大陣擋住了風雨。\n奇珍異獸與仙家法寶紛紛飛向山門。"],
 [200.5, 204.5, "meng", "Whoa! This puts our family’s estate to shame!", "媽誒！這可比我們孟家的宅子霸氣多了！"],
 [205, 209.5, "lu", "We’ve got the last two trials figured out. But what if I can’t even pass the first one?", "第二、三關倒是有辦法了，可萬一我的靈根連第一關都過不了呢？"],
 [210, 214.5, "elder", "See those robes? Those are the core disciples. They train directly under the sect’s elders.", "看他們的道袍，是問道宗核心弟子，皆拜師在各大長老門下。"],
 [214.6, 218.4, "elder", "Don’t be nervous. They’re waiting for the examiner. Once they arrive, the trials will begin.", "不用緊張，他們正在等主持考驗的人。主持者一到，考驗便開始。"],
 [218.5, 220.4, "lu", "What are you doing…?", "雲芝姑娘，你……？"],
 [223.4, 227.3, "narrator", "With every step, a white lotus bloomed beneath her feet, lifting her into the air.", "朵朵白蓮在她腳下盛放，托著她凌空而起。"],
 [230.4, 233.7, "yun", "Thank you for your patience. I am the Dao-Seeking Sect’s senior disciple.", "讓大家久等了，我是問道宗大師姐。"],
 [233.9, 237.9, "yun", "I’m your examiner. Let the trials begin!", "本次考驗由我主持。我宣布，考驗正式開始！"],
 [239, 242.2, "narrator", "She was here for the trials, all right. As the examiner, not a candidate.", "她確實是來參加考驗的，只不過，她不是考生，而是考官。"]
];
export function cue(t){return dialogue.find(a=>t>=a[0]&&t<a[1])}
export const namesZh={lu:'陸陽',meng:'孟景舟',yun:'雲芝',narrator:'',elder:'家族長輩'};
export const names={lu:'LU YANG',meng:'MENG JINGZHOU',yun:'YUN ZHI',narrator:'',elder:'CLAN ELDER'};
export function formatTime(t){let m=Math.floor(t/60),s=Math.floor(t%60);return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
// Piecewise integrated travel with real-time acceleration, cruising and braking.
// Keep both boarding anchors stationary, then advance throughout each conversation.
// The carriage enters the story on a new wide shot, already walking far behind Lu.
export const carriageReveal=9.6;
export const carriageArrival=15.2;
export const approachShotEnd=13.6;
export function approachShot(t){
 let u=Math.max(0,Math.min(1,(t-carriageReveal)/(approachShotEnd-carriageReveal)));u=u*u*(3-2*u);
 return {position:[.85+.25*u,2.50+.12*u,7.50+.95*u],target:[.35-.25*u,1.55+.27*u,-2+.5*u],fov:43};
}
export const carriageVisible=t=>t>=carriageReveal;
const revealZ=-14.5,parkZ=-2.2,brake=2.0;
const revealReal=fromStory(carriageReveal),arrivalReal=fromStory(carriageArrival);
const approachSpeed=(parkZ-revealZ)/(arrivalReal-revealReal-brake/2);
function openingWagonZ(t){
 const real=fromStory(t),remaining=arrivalReal-real;
 if(remaining<=0)return parkZ;
 if(remaining<brake)return parkZ-approachSpeed*remaining*remaining/(2*brake);
 return revealZ+approachSpeed*(real-revealReal);
}
function trip(t,a,b,speed,ramp=1.1){
 const D=fromStory(b)-fromStory(a),u=Math.max(0,Math.min(D,fromStory(t)-fromStory(a)));
 if(u<ramp)return speed*u*u/(2*ramp);
 if(u>D-ramp){const rem=D-u;return speed*(D-ramp)-speed*rem*rem/(2*ramp);}
 return speed*(u-ramp/2);
}
export function wagonZ(t){
 if(t<carriageArrival)return openingWagonZ(t);
 return -2.2+trip(t,30.5,99.8,1.58)+trip(t,115.8,186,1.62);
}
