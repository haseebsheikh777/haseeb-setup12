const fs=require('fs'),os=require('os'),path=require('path');
let s=fs.readFileSync('lib/stage.js','utf8');const m='  window.addEventListener("hf-seek"';if(!s.includes(m))throw 1;
s=s.replace(m,()=>fs.readFileSync('work/story/boards.js','utf8')+m);fs.writeFileSync('work/story/stage.js',s);
const dir=path.join(os.homedir(),'.cache/hyperframes/fonts/outfit');
const face=fs.readdirSync(dir).filter(f=>/woff2$/.test(f)).map(f=>[f,fs.readFileSync(path.join(dir,f))]);
console.log(face.map(([f,b])=>f+' '+b.length).join('\n'));
const I={1:['Kitaab ki line case mein fit hoti hai',['Law book, abhi band hai','Kitaab khulti hai, ek rule chamakta hai','Client ki file aati hai, ek jagah khaali hai','Rule khaali jagah mein fit, masla hal']],
2:['Kitaabon ka pul',['Ball gap ke kinare ruk jati hai','Kitaabein dher hoti hain, gap wahin hai','Ball ab bhi paar nahi ja sakti','Wohi kitaabein pul banti hain, ball paar']],
3:['Insaaf ka tarazu',['Khaali tarazu','Kitaabein ek taraf, tarazu tehra','Doosri taraf client ki file aati hai','Kanoon aur case barabar, tarazu seedha']],
4:['Bhool bhulaiya aur naqsha',['Ball maze ke bahar, manzil door','Kitaab naqshe ki tarah khulti hai','Naqsha paas hai, ball wahin khari hai','Raasta ban jata hai, ball manzil par']],
5:['Chaabi aur taala',['Band taala, band kitaab','Kitaab se chaabi nikalti hai','Chaabi taale ki taraf jati hai','Chaabi ghoomti hai, taala khul jata hai']],
6:['Kitaab chhat ban jati hai',['Client mushkil (barish) mein khara hai','Kitaabein paas pari hain, phir bhi bheeg raha hai','Ek kitaab uth kar client ki taraf jati hai','Khuli kitaab chhat banti hai, client mehfooz']]};
const V=['"Because the exam isn\'t just about"','"knowing the law."','"It\'s about knowing how to"','"apply it."'];
const txt=f=>`<div class="t ${f===3?'l':'d'}"><p style="top:330px;font-size:60px">Because the exam</p><p style="top:404px;font-size:60px">isn't just about</p>${f>0?`<p style="top:486px;font-size:98px;letter-spacing:-.035em;opacity:${f>1?.62:1}">knowing the law.</p>`:''}${f>1?`<p style="top:610px;font-size:56px">It's about knowing how to</p>`:''}${f>2?`<p style="top:668px;font-size:142px;letter-spacing:-.035em;color:#12808B">apply it.</p>`:''}</div>`;
for(const id in I){fs.writeFileSync(`work/story/b${id}.html`,`<!doctype html><meta charset=utf8><style>${face.map(([f,b])=>`@font-face{font-family:Outfit;src:url(data:font/woff2;base64,${b.toString('base64')}) format('woff2');font-weight:100 900}`).join('')}
*{margin:0;box-sizing:border-box}body{width:2000px;height:1190px;background:#fff;font-family:Outfit;color:#0B2226;overflow:hidden}
h1{position:absolute;left:44px;top:34px;font-size:54px;font-weight:400;letter-spacing:-.02em}h1 b{font-weight:400;color:#12808B;margin-right:22px}
.f{position:absolute;top:128px;width:460px;height:818px;overflow:hidden;border-radius:18px}.f>div{position:absolute;width:1080px;height:1920px;transform:scale(.42593);transform-origin:0 0}.f img{position:absolute;width:1080px;height:1920px}
.t p{position:absolute;width:1080px;text-align:center;line-height:1;letter-spacing:-.015em;white-space:nowrap}.d{color:#F1FAFA}.l{color:#0B2226}
.c{position:absolute;top:966px;width:460px;font-size:30px;line-height:1.25}.c i{display:block;font-style:normal;color:#12808B;font-size:27px;margin-bottom:8px}
canvas{position:absolute;left:0;top:3000px}</style><h1><b>Idea ${id}</b>${I[id][0]}</h1>
${[0,1,2,3].map(f=>`<div class="f" style="left:${44+f*484}px"><div><img id="i${f}">${txt(f)}</div></div><div class="c" style="left:${44+f*484}px"><i>${V[f]}</i>${I[id][1][f]}</div>`).join('')}
<canvas id="stage" width="1080" height="1920"></canvas><script src="stage.js"></script><script>for(let f=0;f<4;f++)document.getElementById('i'+f).src=board(${id},f)</script>`)}
