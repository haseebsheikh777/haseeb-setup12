const fs=require('fs'),os=require('os'),path=require('path');
let s=fs.readFileSync('lib/stage.js','utf8');const m='  window.addEventListener("hf-seek"';if(!s.includes(m))throw 1;
s=s.replace(m,()=>fs.readFileSync('work/story2/boards.js','utf8')+m);fs.writeFileSync('work/story2/stage.js',s);
const dir=path.join(os.homedir(),'.cache/hyperframes/fonts/outfit'),b64=fs.readFileSync(path.join(dir,fs.readdirSync(dir).find(f=>/woff2$/.test(f)))).toString('base64');
const I={A:['Card palat kar rang badalta hai',['Sab jawab safed, koi farq nahi','Card palatta hai, peeche ka rang alag hai','Sahi jawab teal, tick aur wajah ke saath','Ghalat jawab kaale ho jate hain, cross ke saath']],
B:['Sahi shape hi fit hoti hai',['Scenario mein ek khaali jagah, 4 jawab','Ek jawab laga kar dekha, shape alag hai','Sahi jawab bilkul fit ho jata hai','Baqi ki shape hi nahi milti, wajah saamne hai']],
C:['Jawab ki buniyaad',['4 jawab, sab ek jaise khambon par','Parda hat-ta hai, andar ki buniyaad dikhti hai','Sahi jawab law books par mazboot khara hai','Ghalat jawab khokhle thay, gir jate hain']],
D:['Magnifying glass',['Sawal aur 4 jawab, sab ek jaise','Lens jawab ke andar ki wajah dikhata hai','Sahi jawab lens mein teal, tick ke saath','Ghalat jawab kaale, cross ke saath']],
E:['Tarazu par jawab ka test',['Sawal aur 4 jawab','Ek jawab law books ke saamne tolte hain','Sahi jawab: tarazu barabar','Ghalat jawab: tarazu tehra reh jata hai']]};
const V=['"practise scenario-based questions"','"and understand why"','"each answer is right"','"or wrong."'];
const P=(y,z,t,x='')=>`<p style="top:${y}px;font-size:${z}px;${z>90?'letter-spacing:-.035em;':''}${x}">${t}</p>`,te='color:#12808B';
const txt=f=>`<div class="t">${f===0?P(366,64,'practise')+P(446,98,'scenario-based')+P(562,144,'questions',te):P(306,60,'and understand')+P(362,216,'why',te)+(f>1?P(612,60,'each answer is')+P(692,104,`<span style="${te}">right</span> <span style="${f<3?'visibility:hidden':''}">or wrong.</span>`):'')}</div>`;
for(const id in I)fs.writeFileSync(`work/story2/${id}.html`,`<!doctype html><meta charset=utf8><style>@font-face{font-family:Outfit;src:url(data:font/woff2;base64,${b64}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:2000px;height:1130px;background:#fff;font-family:Outfit;color:#0B2226;overflow:hidden}
h1{position:absolute;left:44px;top:34px;font-size:54px;font-weight:400;letter-spacing:-.02em}h1 b{font-weight:400;color:#12808B;margin-right:22px}
.f{position:absolute;top:128px;width:460px;height:818px;overflow:hidden;border-radius:18px}.f>div{position:absolute;width:1080px;height:1920px;transform:scale(.42593);transform-origin:0 0}.f img{position:absolute;width:1080px;height:1920px}
.t p{position:absolute;width:1080px;text-align:center;line-height:1;letter-spacing:-.015em;white-space:nowrap}
.c{position:absolute;top:966px;width:460px;font-size:30px;line-height:1.25}.c i{display:block;font-style:normal;color:#12808B;font-size:27px;margin-bottom:8px}
canvas{position:absolute;left:0;top:3000px}</style><h1><b>Idea ${id}</b>${I[id][0]}</h1>
${[0,1,2,3].map(f=>`<div class="f" style="left:${44+f*484}px"><div><img id="i${f}">${txt(f)}</div></div><div class="c" style="left:${44+f*484}px"><i>${V[f]}</i>${I[id][1][f]}</div>`).join('')}
<canvas id="stage" width="1080" height="1920"></canvas><script src="stage.js"></script><script>for(let f=0;f<4;f++)document.getElementById('i'+f).src=board('${id}',f)</script>`);
