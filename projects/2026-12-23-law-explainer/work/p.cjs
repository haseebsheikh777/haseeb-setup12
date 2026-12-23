const fs=require('fs');let f='index.html',s=fs.readFileSync(f,'utf8');
const r=(a,b)=>{if(s.split(a).length!==2)throw Error('x'+(s.split(a).length-1)+' '+a);s=s.replace(a,()=>b)};
r('src="assets/voice.mp3" data-start="0" data-duration="29.46" data-track-index="2" data-volume="0.76"','src="assets/voice-enhanced.wav" data-start="0" data-duration="29.46" data-track-index="2" data-volume="1"');
r('data-volume="0.07"','data-volume="0.055"');
s=s.replace(/(id="whoosh[13]"[^>]*data-volume=")[\d.]+/g,(m,a)=>a+'0.38').replace(/(id="whoosh[24]"[^>]*data-volume=")[\d.]+/g,(m,a)=>a+'0.28');
fs.writeFileSync(f,s);
