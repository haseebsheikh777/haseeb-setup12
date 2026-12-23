  // ---------- transition demo ----------
  const co = document.getElementById("comp"), g2 = co.getContext("webgl2", { alpha: false, preserveDrawingBuffer: true });
  const sh = (k, s) => { const h = g2.createShader(k); g2.shaderSource(h, s); g2.compileShader(h); if (!g2.getShaderParameter(h, g2.COMPILE_STATUS)) throw new Error("comp: " + g2.getShaderInfoLog(h)); return h; };
  const P2 = g2.createProgram(); g2.attachShader(P2, sh(g2.VERTEX_SHADER, `#version 300 es
  out vec2 u; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); u=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`));
  g2.attachShader(P2, sh(g2.FRAGMENT_SHADER, `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform sampler2D A,B; uniform float p,m,dim,inv; const float H=1.77778;
  float io(float x){ return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.; }
  vec3 a(vec2 q){ return texture(A,clamp(q,0.,1.)).rgb; } vec3 b(vec2 q){ return texture(B,clamp(q,0.,1.)).rgb; }
  float n(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 c=a(u); float j=n(gl_FragCoord.xy);
    if(p>0.&&p<1.){
      if(m<1.5){ c=mix(a(u),b(u),p); }
      else if(m<2.5){ // page of a book
        vec2 q=vec2(u.x,u.y*H), d=normalize(vec2(1.,.34)); float R=.13, mx=dot(vec2(1.,H),d), s0=mix(mx,-R-.03,p<.5?2.*p*p:1.-pow(-2.*p+2.,2.)/2.), s=dot(q,d), k=s-s0;
        c=b(u)*(1.-.42*exp(-max(k-R,0.)*9.)*step(R,k)); float so=-1.; float lit=1.; bool back=false;
        if(k<R){ float th=k>0.?asin(k/R):0.; float sb=k>0.?s0+R*(3.14159-th):s0+3.14159*R-k; vec2 w=q+(sb-s)*d;
          if(w.x<=1.&&w.y<=H&&w.y>=0.&&w.x>=0.){ back=true; float line=smoothstep(.0035,.0015,abs(fract(w.y/.075)-.5)*.075)*step(.12,w.x)*step(w.x,.88)*step(.16,w.y)*step(w.y,1.62); lit=k>0.?mix(.98,.66,pow(k/R,2.)):mix(.98,.9,smoothstep(0.,-.3,k)); c=mix(vec3(.945,.97,.97),vec3(.66,.78,.8),line)*lit; }
          else { float sf=k>0.?s0+R*th:s; vec2 v=q+(sf-s)*d; c=a(vec2(v.x,v.y/H))*(k>0.?mix(1.,.6,k/R):1.); if(k<=0.){ vec2 e=q+(3.14159*R-2.*k)*d; float o1=max(max(e.x-1.,e.y-H),0.); c*=1.-.3*exp(-o1*14.); } } } }
      else if(m<3.5){ float e=io(p), v=(io(min(p+.03,1.))-io(max(p-.03,0.)))*1.5; c=vec3(0.); for(int i=0;i<28;i++){ float x=u.x+e+((float(i)+j)/28.-.5)*v*.8; c+=mix(a(vec2(x,u.y)),b(vec2(x-1.,u.y)),smoothstep(.62,1.38,x)); } c/=28.; }
      else if(m<4.5){ float e=io(p), v=sin(3.14159*p); vec2 f=vec2(.5,.63); vec3 x=vec3(0.),y=vec3(0.); for(int i=0;i<24;i++){ float r=(float(i)+j)/24.; x+=a(f+(u-f)/(1.+e*2.6)*(1.-r*v*.22)); y+=b(f+(u-f)/mix(.55,1.,e)*(1.-r*v*.22)); } c=mix(x,y,smoothstep(.38,.62,p))/24.; }
      else { vec2 f=vec2(.5,.62); float e=io(p), r=length((u-f)*vec2(1.,H)), R=inv>.5?mix(1.35,-.12,e):mix(-.12,1.35,e), w=.06; float k=smoothstep(R+w,R-w,r); c=inv>.5?mix(b(u),a(u),k):mix(a(u),b(u),k); c+=vec3(.12,.5,.54)*exp(-pow((r-R)/.05,2.))*.35; }
    } else if(p>=1.) c=b(u);
    o=vec4(c*dim,1.); }`)); g2.linkProgram(P2); g2.useProgram(P2);
  const loc = (k) => g2.getUniformLocation(P2, k), TX = [0, 1].map((i) => { const x = g2.createTexture(); g2.activeTexture(g2.TEXTURE0 + i); g2.bindTexture(g2.TEXTURE_2D, x); [[g2.TEXTURE_MIN_FILTER, g2.LINEAR], [g2.TEXTURE_WRAP_S, g2.CLAMP_TO_EDGE], [g2.TEXTURE_WRAP_T, g2.CLAMP_TO_EDGE]].forEach(([q, v]) => g2.texParameteri(g2.TEXTURE_2D, q, v)); g2.uniform1i(loc("AB"[i]), i); return x; });
  g2.pixelStorei(g2.UNPACK_FLIP_Y_WEBGL, false); g2.bindVertexArray(g2.createVertexArray());
  function fr(world, pal, slot) { wipe = [0, 0]; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pass(world, [[pal, 0]]); g2.activeTexture(g2.TEXTURE0 + slot); g2.texImage2D(g2.TEXTURE_2D, 0, g2.RGBA, g2.RGBA, g2.UNSIGNED_BYTE, canvas); }
  // one unbroken shot: the card sinks into the floor while the camera cranes up to the desk and the lights go down
  function shot(t) { const a = w2(t), b = w3(t), sh2 = T(-14.1, 0, 0), sk = E(t, 20.08, 0.5, inn) * 5, k = E(t, 20.1, 0.75, io), mv = (c) => ({ e: [c.e[0] - 14.1, c.e[1], c.e[2]], c: [c.c[0] - 14.1, c.c[1], c.c[2]], s: c.s });
    return { L: (sk < 5 ? a.L.map((d) => Object.assign({}, d, { M: M(T(0, -sk, 0), sh2, d.M) })) : []).concat(w3(t - 0.6).L), cam: camMix(mv(a.cam), b.cam, k) }; }
  const SEG = 4.1, DUR = { 1: 0.5, 2: 0.85, 3: 0.5, 4: 0.6, 5: 0.65 };
  function demo(T0) {
    const id = Math.min(5, Math.floor(T0 / SEG) + 1), q = T0 - (id - 1) * SEG; g2.uniform1f(loc("m"), id); g2.uniform1f(loc("inv"), 0);
    if (q < 0.8) { fr({ L: [], cam: orbit([0, 2, 0], 18, 0, 8, -0.3) }, 0, 0); g2.uniform1f(loc("p"), 0); g2.uniform1f(loc("dim"), 1); }
    else { const X = q < 2.6, t = X ? 19.45 + q - 0.8 : 10.05 + q - 2.6, t0 = X ? 20.12 : 10.72, p = cl((t - t0) / DUR[id]);
      g2.uniform1f(loc("dim"), Math.min(1, (q - 0.8) / 0.12, X ? (2.6 - q) / 0.12 : (q - 2.6) / 0.12 + 0.02, X ? 1 : (SEG - q) / 0.12 + 0.02));
      if (id === 1) { g2.uniform1f(loc("p"), 0); fr(X ? shot(t) : w2(Math.min(t, 11.42)), X ? 1 - E(t, 20.12, 0.5, io) : E(t, 10.74, 0.4, io), 0); }
      else { g2.uniform1f(loc("p"), p); g2.uniform1f(loc("inv"), X ? 1 : 0); const c = Math.min(t, 11.42); if (p < 1) fr(X ? w2(t) : w2(c), X ? 1 : 0, 0); if (p > 0) fr(X ? w3(t) : w2(c), X ? 0 : 1, 1); } }
    g2.viewport(0, 0, W, H); g2.drawArrays(g2.TRIANGLES, 0, 3);
  }
  window.addEventListener("hf-seek", (e) => demo(e.detail.time)); demo(0);
})();
