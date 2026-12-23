const fs=require('fs');let f='work/trans/demo.js',s=fs.readFileSync(f,'utf8');
const r=(a,b)=>{if(s.split(a).length!==2)throw Error('x'+(s.split(a).length-1)+' '+a);s=s.replace(a,()=>b)};
r('c+=x<1.?a(vec2(x,u.y)):b(vec2(x-1.,u.y));','c+=mix(a(vec2(x,u.y)),b(vec2(x-1.,u.y)),smoothstep(.62,1.38,x));');
r('concat(b.L)','concat(w3(t - 0.6).L)');
fs.writeFileSync(f,s);
