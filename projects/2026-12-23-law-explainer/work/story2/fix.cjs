const fs=require('fs');let f='work/story2/boards.js',s=fs.readFileSync(f,'utf8');
const r=(a,b,n=1)=>{if(s.split(a).length!==n+1)throw Error('x'+(s.split(a).length-1)+' '+a);s=s.split(a).join(b)};
r('-0.15, C.white, S(1.0)); q(m, 0, 0, 0, DARK); verdict(q, 0, i === 0 ? -0.03 : 0, 0.15, false, 0.6)','-0.15, C.aqua, S(1.08)); q(m, 0, 0, 0, DARK, S(0.86)); verdict(q, 0, i === 0 ? -0.03 : 0, 0.15, false, 0.6)');
r('hex("#E3EEEF")','hex("#A9CBD0")',2);
r('[-0.15, 0.62, 1.0]','[0.25, 0.55, 1.0]');
fs.writeFileSync(f,s);
