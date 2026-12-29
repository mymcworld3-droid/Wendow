import {fromStory} from './timing.js';
// Bilingual screenplay adapted from the supplied chapter, retaining the current plot boundary.
export const duration=244;
export const dialogue=[
 [4.35, 7.25, "lu", "Who said today was a good day to travel? I’m soaked!", "誰說今天宜出行的？我都濕透了！"],
 [8.4, 10.9, "lu", "Even my shoes are stuck in the mud.", "連鞋子都陷進泥裡了，真倒楣。"],
 [12.3, 14.7, "lu", "What an extraordinary horse! It has scales on its brow.", "好神異的馬！額頭上竟有鱗片。"],
 [15.1, 19.8, "meng", "Taking a stroll in the rain, my friend? Come and shelter in my carriage.", "兄台雨中漫步，好雅興！\n不如上馬車避雨？"],
 [30.2, 32.9, "lu", "Thank you for the ride. My name is Lu Yang.", "多謝兄台相助，在下陸陽。"],
 [33.4, 34.7, "meng", "I’m Meng Jingzhou.", "在下孟景舟。"],
 [34.8, 36.8, "meng", "Brother Lu, are you also taking the Dao-Seeking Sect’s entrance exam?", "陸兄也是要去問道宗參加選拔嗎？"],
 [37.1, 38.7, "lu", "I thought I would try my luck.", "我只是去碰碰運氣。"],
 [39.1, 42.5, "meng", "Be honest! If you only wanted to try your luck, why brave this rain?", "誠實些又何妨？若只是碰碰運氣，何必冒雨趕路？"],
 [44, 45.8, "lu", "Who wouldn’t? I want to seek the Dao and attain immortality.", "誰不想拜入問道宗？我想求仙問道，修得長生。"],
 [45.9, 47.4, "narrator", "Lu Yang came from another world. The Dao-Seeking Sect was the only sect near his home.", "陸陽穿越到這個修仙世界，\n問道宗是他家附近唯一的宗門。"],
 [47.5, 52.5, "meng", "Indeed. The Dao-Seeking Sect is one of the Five Great Immortal Sects, home to countless powerful cultivators.", "那是自然！問道宗位列五大仙門之一，\n宗內修仙大能不計其數。"],
 [53, 57.4, "meng", "Like most sects, it accepts only mortals under sixteen.", "問道宗和大多數宗門一樣，只收十六歲以下的凡人。"],
 [57.8, 64.9, "meng", "The eight cultivation realms are Qi Refining, Foundation Establishment, Golden Core, Nascent Soul, Spirit Transformation, Void Refining, Integration, and Tribulation.", "修仙有八大境界：練氣、築基、金丹、元嬰、\n化神、煉虛、合體、渡劫。"],
 [65, 69.175, "meng", "Each breakthrough is harder than the last. Few cultivators ever reach the summit.", "每往上一個境界，便越難突破，能走到頂峰的人寥寥無幾。"],
 [69.25, 71.55, "meng", "Each stage is a barrier. Talent, luck, wisdom and spiritual roots all matter.", "每個境界都是一道難關，天賦、運氣、智慧與靈根都很重要。"],
 [71.65, 74.4, "meng", "Speaking of spiritual roots, Brother Lu, do you know yours?", "說到靈根，陸兄，你知道自己的靈根嗎？"],
 [74.7, 76.9, "lu", "I’ve never been tested. What about you, Brother Meng?", "我還沒測過。孟兄，你呢？"],
 [77.2, 79.9, "meng", "My clan tested me. The elders looked troubled, but hid the result.", "我在族中測過靈根，族老卻面帶愁容，不肯告訴我結果。"],
 [80.0, 82.2, "meng", "They said my talent was extraordinary. I’d learn my root at a Great Sect.", "他們只說我天賦驚人，拜入五大仙門後自會知道。"],
 [82.5, 88, "meng", "Even my parents looked worried and refused to tell me the result.", "我偷偷問過父母，他們更是憂愁，同樣不肯告訴我結果。"],
 [88.3, 91.9, "lu", "Perhaps your rare spiritual root could bring disaster to the Meng family.", "或許你的靈根太過驚世駭俗，容易給孟家招來災禍。"],
 [92.0, 94.6, "lu", "Only a great sect like the Dao-Seeking Sect could protect you.", "只有問道宗這般大宗門才能保住你。"],
 [94.9, 97.0, "meng", "Exactly what I thought! We really do think alike.", "跟我猜的一樣！陸兄真是知己啊。"],
 [98.1, 99.4, "meng", "Someone’s walking in the rain! Stop the carriage.", "有人冒雨趕路！停車。"],
 [100.3, 103.2, "meng", "Miss, are you headed to the Dao-Seeking Sect?", "這位姑娘也是要去問道宗嗎？"],
 [103.3, 106.8, "meng", "The rain is getting heavier. Why not ride with us?", "雨越下越大，不妨上車歇歇腳？"],
 [107.3, 109.6, "yun", "Thank you. I’ll accept your kind offer.", "多謝公子好意，那便叨擾了。"],
 [116.4, 119, "yun", "I’m Yun Zhi. Thank you both for the ride.", "我叫雲芝，多謝二位讓我搭車。"],
 [119.4, 123.8, "lu", "[Whispering] Brother Meng, her clothes are dry despite the rain. Could she be a demon?", "（小聲）孟兄，她明明走在雨中，衣服卻沒濕。\n該不會是妖怪吧？"],
 [124.1, 128.7, "meng", "Perhaps she has a rain-repelling treasure. They’re common in cultivation families.", "或許她有避雨的異寶，這在修仙世家很常見。"],
 [129.1, 131.9, "meng", "Miss Yun, are you also taking the sect’s entrance exam?", "雲芝姑娘也是來參加問道宗考驗的嗎？"],
 [132.1, 133.1, "yun", "Yes, that’s why I’m here.", "正是為此而來。"],
 [133.4, 137.6, "meng", "I bought the exam details from a sect elder. Would you like to hear them?", "我花重金從問道宗長老那裡買來考驗內容。姑娘可想聽聽？"],
 [137.7, 139.05, "lu", "You knew the exam details? Why didn’t you tell me?", "你早就知道考驗內容了？怎麼沒跟我說！"],
 [139.3, 143.0, "yun", "Isn’t knowing the questions in advance cheating? What if the sect finds out?", "事先得知考驗內容，豈不是作弊？萬一問道宗發現呢？"],
 [143.4, 148.5, "meng", "Relax! This carriage is a magical treasure. Even powerful cultivators cannot spy on us with spiritual sense.", "放心！這馬車乃是一件異寶，即便修仙大能也無法用神識探查。"],
 [148.8, 151, "yun", "I see. Please tell us about the trials.", "原來如此，那就請你說說考驗內容吧。"],
 [151.4, 155.8, "meng", "There are three trials. First, they test your spiritual root. There is no shortcut.", "考驗共有三關。第一關測靈根，是硬性要求，無法取巧。"],
 [156.1, 158.5, "meng", "The second tests character. A runaway carriage is headed toward five people.", "第二關考驗品行。假設一輛失控的馬車即將撞向五人。"],
 [158.6, 161.05, "meng", "Leave it alone, and five die. Divert it, and one person on the other road dies.", "放任不管，那五人必死；改變方向，又會撞死另一條路上的一人。"],
 [161.15, 163.2, "meng", "Would you intervene to save the five, or stand aside?", "你會改變方向救下五人，還是袖手旁觀？"],
 [163.5, 165, "lu", "I’d divert it and save the five.", "我會改變方向，救下五人。"],
 [165.3, 168.4, "meng", "But that person is innocent. You would be responsible for their death. Is that fair?", "可那一人本是無辜的，你改變方向便會害了他，這公平嗎？"],
 [168.7, 171.0, "lu", "By the time you decide, the five people would already be dead.", "等你權衡完畢，那五人早就被撞死了。"],
 [171.1, 172.8, "lu", "In a duel, a moment can decide life or death.", "修士鬥法，差之毫釐，便是生死。"],
 [172.9, 174.3, "lu", "The test is about decisiveness, not how many you save.", "考驗的是能否果斷作出決定，而不是救一人或五人。"],
 [174.35, 174.95, "meng", "Ah, I understand!", "原來如此！"],
 [175, 177.1, "meng", "The third trial tests honesty. A magical mirror can detect lies.", "第三關考驗誠實，一面寶鏡能辨別真話與謊言。"],
 [177.15, 179.1, "meng", "Anyone caught lying is disqualified.", "一旦被發現說謊，就會立即失去考驗資格。"],
 [179.3, 182, "lu", "That’s simple. Now we know about the mirror, we just need to answer honestly.", "那便簡單了。既然事先知道有寶鏡，只要回答真話便是。"],
 [182.1, 183.35, "yun", "Thank you for the advice, Master Lu.", "多謝陸少俠相告。"],
 [184.0, 186.6, "lu", "Wait… has the rain stopped?", "咦……雨停了？"],
 [187.1, 191.1, "narrator", "Behind them, the rain poured down. Ahead lay a world of brilliant sunshine.", "身後仍是瓢潑大雨，前方卻陽光明媚，宛如兩個世界。"],
 [192, 196.9, "narrator", "The mountain's protective formation held back the storm. Flying treasures and spirit beasts converged on the Dao-Seeking Sect.", "問道宗的護宗大陣擋住了風雨。\n奇珍異獸與仙家法寶紛紛飛向山門。"],
 [200.5, 204.5, "meng", "Heavens! This is far more impressive than our Meng family estate!", "媽誒！這可比我們孟家的宅子霸氣多了！"],
 [205, 209.5, "lu", "I know the last two trials now, but what if my spiritual root fails the first?", "第二、三關倒是有辦法了，可萬一我的靈根連第一關都過不了呢？"],
 [210, 214.5, "elder", "Look at their robes. Those are the sect's core disciples, trained personally by the elders.", "看他們的道袍，是問道宗核心弟子，皆拜師在各大長老門下。"],
 [214.6, 218.4, "elder", "Don't be nervous. They're waiting for the examiner. The trials will begin when she arrives.", "不用緊張，他們正在等主持考驗的人。主持者一到，考驗便開始。"],
 [218.5, 220.4, "lu", "Miss Yun, are you…?", "雲芝姑娘，你……？"],
 [223.4, 227.3, "narrator", "White lotuses blossomed beneath her feet, carrying her into the sky.", "朵朵白蓮在她腳下盛放，托著她凌空而起。"],
 [230.4, 233.7, "yun", "Thank you all for waiting. I am the senior disciple of the Dao-Seeking Sect.", "讓大家久等了，我是問道宗大師姐。"],
 [233.9, 237.9, "yun", "As the examiner, I hereby declare the entrance trials open!", "本次考驗由我主持。我宣布，考驗正式開始！"],
 [239, 242.2, "narrator", "She had indeed come for the trials. But she was the examiner, not a candidate.", "她確實是來參加考驗的，只不過，她不是考生，而是考官。"]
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
