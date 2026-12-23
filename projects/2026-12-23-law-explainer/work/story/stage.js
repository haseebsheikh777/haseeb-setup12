// 3D stage for the whole film. Every frame is a pure function of time (seconds).
(function () {
  const canvas = document.getElementById("stage");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return;
  const W = 1080, H = 1920;
  // ---------- math ----------
  const cl = (x) => Math.max(0, Math.min(1, x));
  const mix = (a, b, k) => a + (b - a) * k;
  const mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  const out = (x) => 1 - Math.pow(1 - x, 4), io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), inn = (x) => x * x;
  const E = (t, a, d, f) => (f || out)(cl((t - a) / d));
  const back = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const D = Math.PI / 180;
  const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const M = (...m) => m.reduce(mul);
  const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
  const S = (x, y, z) => [x, 0, 0, 0, 0, y === undefined ? x : y, 0, 0, 0, 0, z === undefined ? x : z, 0, 0, 0, 0, 1];
  const RX = (a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const RY = (a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  const RZ = (a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const nrm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const look = (e, c, u) => { const z = nrm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = nrm(crs(u, z)), y = crs(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]; };
  const FOV = 29, TF = Math.tan((FOV * D) / 2);
  const persp = (shift) => { const n = 1, f = 80, g = 1 / TF; return [g / (W / H), 0, 0, 0, 0, g, 0, 0, 0, -shift, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };
  const ortho = (r) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -1 / 20, 0, 0, 0, 0, 1];
  const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));
  // ---------- geometry: bevelled extrusions ----------
  function rr(w, h, r) { const p = [], n = 7; [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sy, a]) => { for (let i = 0; i <= n; i++) { const g = (a + (90 * i) / n) * D; p.push([sx * (w / 2 - r) + r * Math.cos(g), sy * (h / 2 - r) + r * Math.sin(g)]); } }); return p; }
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  function ears(p) {
    const ix = p.map((_, i) => i), t = [], c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    let guard = 0;
    while (ix.length > 3 && guard++ < 5000) for (let i = 0; i < ix.length; i++) {
      const a = ix[(i + ix.length - 1) % ix.length], b = ix[i], d = ix[(i + 1) % ix.length];
      if (c(p[a], p[b], p[d]) <= 1e-9) continue;
      if (ix.some((k) => k !== a && k !== b && k !== d && c(p[a], p[b], p[k]) >= 0 && c(p[b], p[d], p[k]) >= 0 && c(p[d], p[a], p[k]) >= 0)) continue;
      t.push(a, b, d); ix.splice(i, 1); break;
    }
    t.push(ix[0], ix[1], ix[2]); return t;
  }
  function mesh(v, extra) {
    const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    return Object.assign({ vao, n: v.length / 6 }, extra);
  }
  function ext(poly, depth, bev) {
    let p = poly.slice(); if (area(p) < 0) p.reverse();
    const n = p.length, z = depth / 2, v = [];
    const en = p.map((a, i) => { const b = p[(i + 1) % n]; return nrm([b[1] - a[1], a[0] - b[0], 0]); });
    const ins = p.map((a, i) => { const n0 = en[(i + n - 1) % n], n1 = en[i], k = bev / Math.max(0.3, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [a[0] - (n0[0] + n1[0]) * k, a[1] - (n0[1] + n1[1]) * k]; });
    const vn = (e, j) => { const o = j === e ? (e + n - 1) % n : (e + 1) % n; return dt(en[e], en[o]) > 0.75 ? nrm([en[e][0] + en[o][0], en[e][1] + en[o][1], 0]) : en[e]; };
    const rings = [[ins, -z, -1], [p, -z + bev, -0.35], [p, z - bev, 0.35], [ins, z, 1]];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = vn(i, i), b = vn(i, j);
      for (let r = 0; r < 3; r++) { const [q0, z0, s0] = rings[r], [q1, z1, s1] = rings[r + 1], f0 = r === 1 ? 0 : s0, f1 = r === 1 ? 0 : s1;
        const P = [[q0[i], z0, a, f0], [q0[j], z0, b, f0], [q1[j], z1, b, f1], [q0[i], z0, a, f0], [q1[j], z1, b, f1], [q1[i], z1, a, f1]];
        P.forEach(([q, zz, nn, f]) => v.push(q[0], q[1], zz, ...nrm([nn[0], nn[1], f]))); } }
    const tr = ears(ins);
    for (let i = 0; i < tr.length; i += 3) { [0, 1, 2].forEach((k) => v.push(...ins[tr[i + k]], z, 0, 0, 1)); [0, 2, 1].forEach((k) => v.push(...ins[tr[i + k]], -z, 0, 0, -1)); }
    return mesh(v);
  }
  const pill = (w, h, d) => ext(rr(w, h, h / 2 - 0.001), d, 0.008);
  const U = 3.05 / 311.24; // logo units -> world units
  const half = [[804.38, 410.15], [804.38, 247.62], [1066.92, 247.62], [1066.92, 339.38], [994.43, 411.87], [960, 377.43], [1018.22, 319.21], [1018.22, 296.32], [853.08, 296.32], [853.08, 410.15]].map(([x, y]) => [(x - 960) * U, (377.43 - y) * U]);
  const G = {
    half: ext(half, 0.5, 0.035),
    cover: ext(rr(3.3, 2.3, 0.07), 0.055, 0.015), pages: ext(rr(3.16, 2.12, 0.02), 0.37, 0.006), spine: ext(rr(3.3, 0.47, 0.09), 0.08, 0.03), rib: ext(rr(0.085, 0.49, 0.03), 0.06, 0.015), plate: ext(rr(0.95, 0.1, 0.045), 0.03, 0.008), fx: ext(rr(2.8, 0.03, 0.012), 0.02, 0.005), fy: ext(rr(0.03, 1.8, 0.012), 0.02, 0.005),
    card: ext(rr(3.35, 3.6, 0.2), 0.14, 0.03), row: ext(rr(2.95, 0.48, 0.13), 0.12, 0.025), disc: ext(rr(0.28, 0.28, 0.139), 0.05, 0.012), big: ext(rr(0.56, 0.56, 0.279), 0.06, 0.015),
    head: ext(rr(0.18, 0.18, 0.089), 0.03, 0.008), body: ext(rr(0.32, 0.15, 0.07), 0.03, 0.008),
    l3: pill(1.9, 0.085, 0.03), l2: pill(1.45, 0.085, 0.03), l1: pill(1.0, 0.085, 0.03),
    tick: ext([[-0.085, 0.005], [-0.03, -0.055], [0.09, 0.07], [0.065, 0.095], [-0.03, 0.0], [-0.06, 0.03]], 0.03, 0.004),
    bar: ext(rr(0.19, 0.038, 0.01), 0.03, 0.004),
    cliff: ext(rr(3.7, 2.0, 0.07), 2.7, 0.04), pole: ext(rr(0.05, 1.24, 0.02), 0.05, 0.01), flag: ext([[-0.29, 0.2], [0.29, 0.2], [0.14, 0], [0.29, -0.2], [-0.29, -0.2]], 0.04, 0.01),
    sheet: ext(rr(2.0, 2.7, 0.03), 0.016, 0.003), leafStack: ext(rr(1.72, 2.4, 0.03), 0.16, 0.01), nb: ext(rr(3.66, 2.6, 0.09), 0.08, 0.02),
    steps: [0.5, 0.95, 1.4, 1.85].map((h) => ext(rr(1.12, h, 0.06), 2.0, 0.03)), lid: ext(rr(2.06, 2.76, 0.05), 0.07, 0.02),
  };
  { const v = [], n = 40; for (let i = 0; i < n; i++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([a, b]) => v.push((i + a) / n, 0, b - 0.5, 0, 1, 0)); G.leaf = mesh(v, { leaf: 1 }); }
  { const v = [], a = 40, b = 24, P = (i, j) => { const u = (i / a) * 2 * Math.PI, w = (j / b) * Math.PI, q = [Math.sin(w) * Math.cos(u), Math.cos(w), Math.sin(w) * Math.sin(u)]; v.push(...q, ...q); }; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([p, q]) => P(i + p, j + q)); G.ball = mesh(v); }
  G.ground = mesh([[-60, -60], [60, -60], [60, 60], [-60, -60], [60, 60], [-60, 60]].flatMap(([x, z]) => [x, 0, z, 0, 1, 0]));
  G.quad = mesh([[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].flatMap(([x, y]) => [x, y, 0, 0, 0, 1]));
  // ---------- shaders ----------
  const VS = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat4 uM,uVP; uniform vec3 uLeaf; out vec3 vP,vN,vL;
  void main(){ vec3 q=p,m=n; if(uLeaf.z>0.){ float b=uLeaf.y; if(abs(b)<.001) b=.001; float a=uLeaf.x,s=p.x,f=a+b*s; q=vec3((sin(f)-sin(a))/b*1.72,-(cos(f)-cos(a))/b*1.72,p.z*2.4); m=vec3(-sin(f),cos(f),0.); vL=vec3((p.x-.5)*1.72,-p.z*2.4,1.);} else vL=p;
  vec4 w=uM*vec4(q,1.); vP=w.xyz; vN=mat3(uM)*m; gl_Position=uVP*w; }`;
  const COMMON = `
  uniform vec2 uWipe; uniform float uClip; uniform float uPal;
  float edge(){ vec2 f=vec2(gl_FragCoord.x,1920.-gl_FragCoord.y); return (f.x+f.y)*.70710678-uWipe.x; }
  vec3 bg(float pal){ vec2 f=vec2(gl_FragCoord.x/1080.,1.-gl_FragCoord.y/1920.); float r=length((f-vec2(.5,.52))*vec2(.95,1.05)); float k=smoothstep(.0,.85,r);
    vec3 d=mix(vec3(.0125,.056,.064),vec3(.0022,.0095,.0115),k), l=mix(vec3(1.22,1.27,1.27),vec3(.80,.90,.91),k); return mix(d,l,pal); }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  vec4 fin(vec3 c){ c=mix(c,1.-exp(-(c-.75)*1.6)*.25,step(.75,c)); c=pow(max(c,0.),vec3(1./2.2)); return vec4(c+(hash(gl_FragCoord.xy)-.5)/200.,1.); }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow; in vec3 vP,vN,vL; out vec4 o;
  uniform vec3 uCol,uEye; uniform float uMat,uTeal,uGloss,uInk; uniform mat4 uS0,uS1; uniform sampler2DShadow uD0,uD1;${COMMON}
  float pcf(sampler2DShadow s,vec4 q,float rad,float bias){ vec3 c=q.xyz*.5+.5; if(any(lessThan(c.xy,vec2(.01)))||any(greaterThan(c.xy,vec2(.99)))) return 1.; float a=0.,w=0.; for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){ float g=exp(-float(i*i+j*j)*.13); a+=g*texture(s,vec3(c.xy+vec2(i,j)*rad,c.z-bias)); w+=g; } return a/w; }
  float box(vec3 r,vec3 d,vec3 u,vec2 s){ vec3 v=normalize(cross(u,d)); u=cross(d,v); float z=dot(r,d); if(z<=0.) return 0.; vec2 p=abs(vec2(dot(r,v),dot(r,u))/z); return smoothstep(s.x+.18,s.x-.08,p.x)*smoothstep(s.y+.18,s.y-.08,p.y); }
  void main(){ if(uClip*edge()<0.) discard;
    vec3 N=normalize(vN),V=normalize(uEye-vP); if(dot(N,V)<0.&&uMat>.5&&uMat<1.5) N=-N;
    vec3 L=normalize(vec3(-.5,.9,.62)); float nl=dot(N,L);
    float s0=pcf(uD0,uS0*vec4(vP+N*.02,1.),.0021,.0016), s1=pcf(uD1,uS1*vec4(vP+N*.02,1.),.0085,.0045);
    if(uMat>8.5){ float sh=(1.-s0)*.55+(1.-s1)*.5; vec3 b=bg(uPal); vec3 tint=mix(vec3(.12,.14,.15),vec3(.34,.50,.53),uPal); o=fin(b*mix(vec3(1.),tint,clamp(sh,0.,1.))); return; }
    vec3 alb=uCol;
    if(uMat>.5&&uMat<1.5){ vec2 q=vL.xy; float rowf=(1.0-q.y)/.2, id=floor(rowf), f=abs(fract(rowf)-.5)*.2; float w=mix(.95,1.5,hash(vec2(id,3.7))); float on=step(-.5,id)*step(id,9.5)*step(-.74,q.x)*step(q.x,-.74+w)*smoothstep(.034,.026,f)*step(.5,abs(vL.z)>.0?1.:0.); alb=mix(alb,id<.5?vec3(.05,.33,.38):vec3(.42,.53,.55),on*uInk); }
    if(uMat>1.5&&uMat<2.5){ float g=clamp(dot(vL.xy-vec2(0.,.2),normalize(vec2(-.6446,.7645)))/1.85,0.,1.); vec3 c=g<.54?mix(vec3(.0232,.397,.462),vec3(.0513,.565,.622),g/.54):mix(vec3(.0513,.565,.622),vec3(.0785,.695,.745),(g-.54)/.46); alb=mix(alb,c,uTeal); }
    float nv=max(dot(N,V),0.); vec3 R=reflect(-V,N);
    vec3 sky=mix(vec3(.15,.23,.25),vec3(.80,.85,.86),uPal), gr=mix(vec3(.02,.06,.07),vec3(.42,.50,.51),uPal);
    float ao=mix(.5,1.,s1);
    vec3 c=alb*(mix(gr,sky,N.y*.5+.5)*ao+max(nl,0.)*s0*mix(vec3(.98,1.,.99),vec3(.80,.78,.76),uPal));
    float F=.04+.96*pow(1.-nv,5.);
    float e=box(R,normalize(vec3(-.7,.75,.45)),vec3(0,1,0),vec2(.45,.7))*1.5+box(R,normalize(vec3(.95,.3,.25)),vec3(0,1,0),vec2(.16,.95))*1.1+max(R.y,0.)*.25;
    c+=e*(F+.05)*uGloss*mix(.75,1.,uPal);
    float rim=pow(1.-nv,3.)*smoothstep(-.1,.6,-N.z+.5)*(1.-uPal); c+=vec3(.05,.34,.38)*rim*.7;
    o=fin(c); }`;
  const FQ = `#version 300 es
  precision highp float; out vec4 o; uniform float uBand;${COMMON}
  void main(){ float e=edge(); if(uBand>.5){ float w=uWipe.y; float a=smoothstep(-w-1.,-w+1.,e)*smoothstep(1.,-1.,e-w); if(a<.003) discard; float f=(gl_FragCoord.y/1920.); vec3 c=mix(vec3(.0232,.397,.462),vec3(.0785,.695,.745),smoothstep(.1,.9,f)*.8+.2*step(0.,e)); o=vec4(pow(c,vec3(1./2.2)),a); return; } if(uClip*e<0.) discard; o=fin(bg(uPal)); }`;
  const FD = `#version 300 es
  precision highp float; void main(){}`;
  const VQ = `#version 300 es
  layout(location=0) in vec3 p; void main(){ gl_Position=vec4(p.xy,.999,1.); }`;
  function prog(v, f) { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error("stage shader: " + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; }
  const PM = prog(VS, FS), PQ = prog(VQ, FQ), PD = prog(VS, FD), SM = 1024, SL = 256;
  function smap(SM) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f }; }
  const M0 = smap(SM), M1 = smap(SL);
  // ---------- colours ----------
  const C = { cream: hex("#EEF4F2"), white: hex("#FBFDFD"), petrol: hex("#1C5C66"), ink: hex("#17363C"), teal: hex("#2AA9B5"), aqua: hex("#A8E0E4"), grey: hex("#C4D3D5"), ball: hex("#7BEBF0"), rock: hex("#1B4650"), line: hex("#B4C6C9"), mid: hex("#7E979B") };
  const flat = RX(-90);
  // ---------- props ----------
  function book(L, A, col, trim, frame) {
    const p = (m, X, c, g) => L.push({ m, M: M(A, X), c, g: g === undefined ? 0.8 : g });
    p(G.cover, M(T(0, 0.207, 0), flat), col); p(G.cover, M(T(0, -0.207, 0), flat), col); p(G.pages, M(T(0, 0, -0.04), flat), C.cream, 0.2); p(G.spine, T(0, 0, 1.13), col);
    p(G.rib, T(-1.2, 0, 1.15), trim); p(G.rib, T(1.2, 0, 1.15), trim); p(G.plate, T(-0.45, 0, 1.17), trim);
    if (frame) { L.forEach((q) => { q.g = 0.3; }); [[0, 0.9], [0, -0.9]].forEach(([x, z]) => p(G.fx, M(T(x, 0.238, z), flat), trim)); [-1.4, 1.4].forEach((x) => p(G.fy, M(T(x, 0.238, 0), flat), trim)); }
  }
  const BK = [["ink", "aqua"], ["cream", "teal"], ["teal", "cream"], ["petrol", "aqua"], ["aqua", "ink"], ["cream", "petrol"], ["teal", "cream"]];
  const YAW = [3, -5, 4, -3, 6, -6, 5], LAND = [-1, -1, 0.44, 0.95, 1.32, 1.68, 2.1];
  const END = [null, [0.12, 0, 7, 0], [0.3, 0, -9, 0], [3.0, 0.1, 78, -180], [-1.95, 3.1, 10, 180], [2.05, 3.2, -16, -180], [-3.05, 0.1, -76, 180]];
  // world 1: the stack that cannot hold
  function w1(t) {
    const L = [], h = 0.47;
    for (let i = 0; i < 7; i++) {
      const y0 = h / 2 + i * h, fall = cl((t - (LAND[i] - 0.34)) / 0.34), up = (1 - fall * fall * fall) * 0.75, side = (1 - out(fall)) * (i % 2 ? 5.6 : -5.6), b = t > LAND[i] ? Math.exp(-(t - LAND[i]) * 16) * Math.sin((t - LAND[i]) * 38) * 0.05 : 0;
      if (fall <= 0) continue;
      const lean = E(t, 3.2, 0.75, inn) * i * i * 0.026, wob = Math.sin((t - 3.2) * 13) * 0.02 * i * E(t, 3.2, 0.3) * (1 - E(t, 3.8, 0.3));
      let x = lean + wob + side, y = y0 + up + b, z = 0, yaw = YAW[i] + (1 - fall) * 14, roll = -lean * 3 + (1 - fall) * 5;
      if (END[i]) { const e = END[i], big = i > 2, s = 3.76 + (6 - i) * 0.09, k = cl((t - s) / (big ? 0.62 : 0.5)), q = big ? k : out(k), yE = big ? h / 2 : y0;
        x = mix(x, e[0], q); z = mix(0, e[1], q); yaw = mix(yaw, e[2], q); roll = mix(roll, big ? 0 : roll, k) + (big ? Math.sin(Math.PI * k) * (e[3] / 180) * (e[1] > 1 ? 14 : 34) : 0); y = big ? mix(y, yE, k * k) + Math.sin(Math.PI * k) * 0.12 : y; }
      book(L, M(T(x, y, z), RY(yaw), RZ(roll)), C[BK[i][0]], C[BK[i][1]]);
    }
    const p = E(t, 0, 5.9, (x) => x);
    return { L, cam: orbit([0, mix(1.35, 1.5, E(t, 0, 2.4, io)), 0], mix(20.5, 19, E(t, 0, 2.2)) - E(t, 4.4, 1.2, io) * 0.4, mix(24, 4, p), mix(15, 19, p), -0.27) };
  }
  function orbit(tg, d, yaw, pitch, shift) { const y = yaw * D, p = pitch * D; return { e: [tg[0] + d * Math.sin(y) * Math.cos(p), tg[1] + d * Math.sin(p), tg[2] + d * Math.cos(y) * Math.cos(p)], c: tg, s: shift }; }
  const camMix = (a, b, k) => ({ e: mix3(a.e, b.e, k), c: mix3(a.c, b.c, k), s: mix(a.s, b.s, k) });
  function mark(L, A, k1, k2, teal, o1, o2) { // k = 0 away, 1 locked
    if (k1 > 0) L.push({ m: G.half, M: M(A, T(o1[0] * (1 - k1), o1[1] * (1 - k1), o1[2] * (1 - k1)), RY(90 * (1 - k1)), RZ(180)), c: C.white, mat: 2, teal, g: 1.25 });
    if (k2 > 0) L.push({ m: G.half, M: M(A, T(o2[0] * (1 - k2), o2[1] * (1 - k2), o2[2] * (1 - k2)), RY(-90 * (1 - k2))), c: C.white, mat: 2, teal, g: 1.25 });
  }
  // "knowing the law" piles books under the ball; "apply it" lays the same books across the gap
  const TOP = 2.0, BH = 0.236, IN = [8.2, 8.4, 8.6, 8.8], GO = [[-0.825, -0.59], [0.825, -0.59], [-0.825, 0.59], [0.825, 0.59]];
  function bridge(L, t) {
    [-1, 1].forEach((q) => L.push({ m: G.cliff, M: T(q * 3.35, TOP / 2, 0), c: C.rock, g: 0.35 }));
    L.push({ m: G.pole, M: T(2.3, TOP + 0.62, -0.75), c: C.cream, g: 0.5 }, { m: G.flag, M: T(2.59, TOP + 1.03, -0.75), c: C.teal, g: 0.8 });
    let lift = 0;
    for (let i = 0; i < 4; i++) {
      const k = E(t, IN[i], 0.36), g0 = 10.68 - i * 0.06, g = E(t, g0, 0.38, io), end = g0 + 0.38;
      if (t < IN[i]) continue;
      lift += E(t, IN[i] + 0.06, 0.2, io) * BH;
      const bump = t > end ? -Math.exp(-(t - end) * 12) * Math.sin((t - end) * 30) * 0.05 : 0;
      const x = mix(-2.22 - (1 - k) * 4 + [0.05, -0.05, 0.03, -0.02][i], GO[i][0], g), y = mix(TOP + BH / 2 + i * BH, TOP + BH / 2, g) + Math.sin(Math.PI * g) * 0.25 + bump;
      book(L, M(T(x, y, GO[i][1] * g), RY([4, -5, 3, -3][i] * (1 - g)), S(0.5)), C[["cream", "teal", "aqua", "cream"][i]], C[["teal", "cream", "ink", "petrol"][i]]);
    }
    const R = 0.25;
    let x = mix(-3.5, -1.72, E(t, 5.9, 1.05, io)); x = mix(x, -2.25, E(t, 7.3, 0.45, io)); x = mix(x, -1.62, E(t, 9.3, 0.5, io)); x = mix(x, -2.15, E(t, 10.12, 0.32, io));
    x += (Math.sin((t - 6.9) * 18) * 0.03) * E(t, 6.9, 0.1) * (1 - E(t, 7.2, 0.15)) + Math.sin((t - 9.75) * 18) * 0.03 * E(t, 9.75, 0.1) * (1 - E(t, 10.05, 0.1));
    const hop = cl((t - 10.5) / 0.52), roll = E(t, 11.0, 0.46, io); x = mix(mix(x, -0.7, hop), 2.1, roll);
    let y = TOP + R + mix(lift, BH, hop * hop) + Math.sin(Math.PI * hop) * 0.5; y -= BH * cl((x - 1.62) / 0.28);
    const sq = t > 11.02 ? Math.exp(-(t - 11.02) * 12) * 0.16 : E(t, 10.36, 0.14) * (1 - E(t, 10.5, 0.08)) * 0.18;
    L.push({ m: G.ball, M: M(T(x, y - R * sq, 0), S(R * (1 + sq * 0.5), R * (1 - sq), R * (1 + sq * 0.5))), c: C.ball, g: 1.1 });
  }
  // world 2: the gap, notebook, question card, on one long table
  function w2(t) {
    const L = [], X1 = 7.5, X2 = 14.1;
    if (t < 12.4) bridge(L, t);
    if (t > 11.1 && t < 14.9) { // notes: the same pages, over and over
      const A = M(T(X1, 1.35, 0), RX(38), RY(0));
      L.push({ m: G.nb, M: M(A, T(0, -0.12, 0), flat), c: C.petrol, g: 0.7 });
      [-1, 1].forEach((s) => L.push({ m: G.leafStack, M: M(A, T(s * 0.875, 0, 0), flat), c: C.white, mat: 1, ink: 1, g: 0.15 }));
      for (let i = 0; i < 8; i++) { const k = cl((t - (11.75 + i * 0.27)) / 0.6); if (k <= 0 || k >= 1) continue; const a = io(k) * Math.PI, bend = -Math.sin(a) * 1.15; L.push({ m: G.leaf, M: M(A, T(0, 0.092, 0)), c: C.white, mat: 1, ink: 1, g: 0.15, leaf: [a - bend * 0.35, bend, 1] }); }
    }
    if (t > 13.7) { // question card
      const inn2 = E(t, 13.85, 0.75), A = M(T(X2, 2.0 + (1 - inn2) * -0.8, 0), RY(mix(38, mix(-13, -4, E(t, 14.6, 5.6, (x) => x)), inn2)), RX(-3));
      const p = (m, Q, c, x) => L.push(Object.assign({ m, M: M(A, Q), c, g: 0.5 }, x));
      p(G.card, T(0, 0, 0), C.white);
      p(G.big, T(-1.2, 1.3, 0.09), C.petrol); p(G.head, T(-1.2, 1.37, 0.125), C.aqua); p(G.body, T(-1.2, 1.185, 0.125), C.aqua); p(G.l3, T(0.36, 1.45, 0.09), C.mid); p(G.l2, T(0.135, 1.29, 0.09), C.line); p(G.l1, T(-0.09, 1.13, 0.09), C.line);
      const right = E(t, 18.93, 0.42), wrong = E(t, 19.8, 0.4);
      for (let i = 0; i < 4; i++) {
        const k = E(t, 14.72 + i * 0.27, 0.45), f = E(t, 17.78 + i * 0.2, 0.5, io), ok = i === 1; if (k <= 0) continue;
        const lift = Math.sin(Math.PI * cl((t - (17.78 + i * 0.2)) / 0.5)) * 0.42, z = 0.14 + (1 - k) * 1.6 + lift + (ok ? right * 0.5 : -wrong * 0.03), sc = ok ? 1 + right * 0.07 : 1 - wrong * 0.03;
        const B = M(T(0, 0.62 - i * 0.63, z), S(sc), RX(-180 * f)), col = ok ? mix3(hex("#E3F1F2"), C.teal, right) : mix3(hex("#E3F1F2"), hex("#D3DEE0"), wrong);
        p(G.row, B, col, { g: ok ? 0.5 + right * 0.6 : 0.5 });
        p(G.disc, M(B, T(-1.2, 0, 0.065)), C.white); p([G.l2, G.l3, G.l1, G.l2][i], M(B, T([-0.17, 0.05, -0.4, -0.17][i], 0, 0.07)), C.mid);
        const K = M(B, RX(180)); // the reverse: why
        p(G.disc, M(K, T(-1.2, 0, 0.065)), ok ? mix3(C.white, C.white, right) : mix3(C.white, C.mid, wrong));
        p(G.l3, M(K, T(0.05, 0.085, 0.07)), ok ? mix3(C.mid, C.white, right) : C.mid); p(i % 2 ? G.l2 : G.l1, M(K, T(i % 2 ? -0.175 : -0.4, -0.085, 0.07)), ok ? mix3(C.line, C.aqua, right) : C.line);
        if (ok && right > 0) p(G.tick, M(K, T(-1.2, -0.01, 0.1), S(back(cl((t - 18.98) / 0.35)) * 1.05 + 0.001)), C.petrol);
        if (!ok && wrong > 0) [45, -45].forEach((r) => p(G.bar, M(K, T(-1.2, 0, 0.1), RZ(r), S(wrong + 0.001, 1, 1)), C.white));
      }
    }
    const a = orbit([0.12 * E(t, 10.8, 0.6, io), 1.6, 0], 23.4 - E(t, 10.6, 0.7, io) * 1, mix(-9, 9, cl((t - 5.6) / 5.8)), 15, -0.3);
    const b = orbit([X1, 1.3, 0], 17.6, mix(10, -4, cl((t - 11.5) / 2.6)), 17, -0.26);
    const c = orbit([X2, 2.0, 0], mix(18.4, 17.2, E(t, 16.7, 1.4, io)), mix(6, -3, cl((t - 14) / 6)), 6, -0.315);
    return { L, cam: camMix(camMix(a, b, E(t, 11.42, 0.6, io)), c, E(t, 13.86, 0.62, io)) };
  }
  // the end camera has no tilt, so the 3D mark can sit exactly on the flat logo
  const EC = { e: [0, 3.4, 19], c: [0, 3.4, 0], s: 0.08 }, ZM = 1.0;
  window.STAGE_LOGO = { scale: 0.6, x: 540, y: 300 }; // logo art: 1033 x 585 units starting at 443.6, 247.6
  function markAt() { const d = EC.e[2] - ZM - 0.25, hh = d * TF, px = 540 + (960 - 959.99) * 0.6, py = 300 + (377.43 - 247.62) * 0.6; const nx = (px / W) * 2 - 1, ny = 1 - (py / H) * 2; const wx = (nx * hh * W) / H, wy = (ny - EC.s) * hh + 3.4, unit = (0.6 / H) * 2 * hh; return { x: wx, y: wy, s: unit / U }; }
  const MA = markAt();
  // world 3: loose paper, then order, then steps and the mark
  function w3(t) {
    const L = [], n = 30, sink = E(t, 25.62, 0.5, inn);
    if (sink < 1) for (let i = 0; i < n; i++) {
      const s = i < 6 ? 19.6 : 20.45 + (2.6 * (i - 6)) / (n - 6), f = cl((t - s) / 0.75); if (f <= 0) continue;
      const a = E(t, 23.62 + (n - i) * 0.012, 0.75, io), q = out(f), sw = Math.sin(f * 7 + i) * (1 - f);
      const x = mix((rnd(i) - 0.5) * 2.7 + sw * 0.5, 0, a) + (1 - q) * (i % 2 ? 5.2 : -5.2), z = mix((rnd(i + 50) - 0.5) * 2.0, 0, a), yaw = mix((rnd(i + 90) - 0.5) * 150, 0, a), y = mix(0.03 + i * 0.066, 0.02 + i * 0.022, a) + (1 - q) * 0.9;
      L.push({ m: G.sheet, M: M(T(x, y - sink * 1.2, z), RY(yaw), RZ(mix((rnd(i + 20) - 0.5) * 9 + sw * 26, 0, a)), RX(mix((rnd(i + 31) - 0.5) * 9 + sw * 18, 0, a)), flat), c: i % 5 === 3 ? hex("#DCEDEF") : C.white, mat: 1, ink: 1, g: 0.15 });
    }
    const lid = E(t, 24.62, 0.5); if (lid > 0 && sink < 1) L.push({ m: G.lid, M: M(T((1 - lid) * 4.6, 0.72 + (1 - lid) * 0.5 - sink * 1.4, 0), flat), c: C.teal, g: 1 });
    if (t > 25.6) { const h = [0.5, 0.95, 1.4, 1.85], on = [27.32, 27.6, 27.92, 28.5];
      h.forEach((v, i) => { const k = E(t, 25.75 + i * 0.13, 0.75), c = E(t, on[i], 0.35, io); L.push({ m: G.steps[i], M: T(-1.74 + i * 1.16, v / 2 - (1 - k) * (v + 0.4), -0.2), c: mix3(hex("#DCE9EB"), mix3(C.aqua, C.teal, i / 3), c), g: 0.6 + c * 0.4 }); });
      const k = E(t, 25.86, 0.62); const dz = 1 - E(t, 26.95, 0.4, io) * 0.97; mark(L, M(T(MA.x, MA.y, ZM + 0.25 * MA.s * (1 - dz)), S(MA.s, MA.s, MA.s * dz)), k, k, 1, [-3.2, -2.6, 1.5], [3.2, 2.6, 1.5]); }
    const a = orbit([0, mix(0.8, 0.55, E(t, 23.7, 0.8, io)), 0], mix(19.5, 17.2, E(t, 23.6, 1.6, io)), mix(-20, 14, cl((t - 20.2) / 5.4)), mix(30, 27, cl((t - 20.2) / 5)), -0.27);
    return { L, cam: camMix(a, EC, E(t, 25.4, 0.7, io)) };
  }
  // ---------- drawing ----------
  function depth(L, map, VP, SM) { gl.bindFramebuffer(gl.FRAMEBUFFER, map.f); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PD.p); gl.uniformMatrix4fv(PD.u.uVP, false, VP); L.forEach((d) => { gl.uniformMatrix4fv(PD.u.uM, false, d.M); gl.uniform3fv(PD.u.uLeaf, d.leaf || [0, 0, 0]); gl.bindVertexArray(d.m.vao); gl.drawArrays(gl.TRIANGLES, 0, d.m.n); }); }
  function pass(world, pals) { // pals: [[palette, clip side], ...]
    const { L, cam } = world, c = cam.c, VP = mul(persp(cam.s), look(cam.e, c, [0, 1, 0])), k = nrm([-0.5, 0.9, 0.62]);
    const S0 = mul(ortho(6.5), look([c[0] + k[0] * 9, 1 + k[1] * 9, c[2] + k[2] * 9], [c[0], 1, c[2]], [0, 1, 0])), S1 = mul(ortho(6.5), look([c[0], 12, c[2]], [c[0], 1, c[2]], [0, 0, -1]));
    depth(L, M0, S0, SM); depth(L, M1, S1, SL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    pals.forEach(([pal, side]) => {
      const set = (P) => { gl.useProgram(P.p); gl.uniform2fv(P.u.uWipe, wipe); gl.uniform1f(P.u.uClip, side); gl.uniform1f(P.u.uPal, pal); };
      set(PQ); gl.uniform1f(PQ.u.uBand, 0); gl.depthMask(false); gl.bindVertexArray(G.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true);
      set(PM); gl.uniformMatrix4fv(PM.u.uVP, false, VP); gl.uniform3fv(PM.u.uEye, cam.e); gl.uniformMatrix4fv(PM.u.uS0, false, S0); gl.uniformMatrix4fv(PM.u.uS1, false, S1);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M0.t); gl.uniform1i(PM.u.uD0, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M1.t); gl.uniform1i(PM.u.uD1, 1);
      [{ m: G.ground, M: T(c[0], 0, 0), c: [0, 0, 0], mat: 9 }].concat(L).forEach((d) => { gl.uniformMatrix4fv(PM.u.uM, false, d.M); gl.uniform3fv(PM.u.uLeaf, d.leaf || [0, 0, 0]); gl.uniform3fv(PM.u.uCol, d.c); gl.uniform1f(PM.u.uMat, d.mat || 0); gl.uniform1f(PM.u.uTeal, d.teal || 0); gl.uniform1f(PM.u.uInk, d.ink || 0); gl.uniform1f(PM.u.uGloss, d.g === undefined ? 0.6 : d.g); gl.bindVertexArray(d.m.vao); gl.drawArrays(gl.TRIANGLES, 0, d.m.n); });
    });
  }
  let wipe = [0, 0];
  // [start, length, world before, palette before, world after, palette after]
  const CUTS = [[5.55, 0.45, w1, 0, w2, 0], [10.74, 0.42, w2, 0, w2, 1], [20.2, 0.45, w2, 1, w3, 0], [24.66, 0.42, w3, 0, w3, 1]];
  function draw(t) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const cut = CUTS.find((c) => t >= c[0] && t < c[0] + c[1]);
    if (cut) {
      const k = cl((t - cut[0]) / cut[1]), e = io(k); wipe = [mix(-80, 2200, e), 34 * Math.sin(Math.PI * k) + 4];
      if (cut[2] === cut[4]) pass(cut[2](t), [[cut[3], 1], [cut[5], -1]]);
      else { pass(cut[2](t), [[cut[3], 1]]); gl.clear(gl.DEPTH_BUFFER_BIT); pass(cut[4](t), [[cut[5], -1]]); }
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(PQ.p); gl.uniform1f(PQ.u.uBand, 1); gl.uniform2fv(PQ.u.uWipe, wipe); gl.bindVertexArray(G.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else { wipe = [0, 0]; const past = CUTS.filter((c) => t >= c[0] + c[1]).pop(); pass((past ? past[4] : w1)(t), [[past ? past[5] : 0, 0]]); }
  }
  // ---------- storyboard ----------
  { const tube = (R, r, a0, a1) => { const v = [], n = 48, m = 14, P = (i, j) => { const a = (a0 + ((a1 - a0) * i) / n) * D, b = (j / m) * 2 * Math.PI, nx = Math.cos(b) * Math.cos(a), ny = Math.cos(b) * Math.sin(a), nz = Math.sin(b); v.push((R + r * Math.cos(b)) * Math.cos(a), (R + r * Math.cos(b)) * Math.sin(a), r * nz, nx, ny, nz); }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([p, q]) => P(i + p, j + q)); return mesh(v); };
    G.ring = tube(0.3, 0.075, 0, 360); G.arc = tube(0.55, 0.13, 0, 180); }
  const circ = (r) => Array.from({ length: 48 }, (_, i) => [r * Math.cos((i / 24) * Math.PI), r * Math.sin((i / 24) * Math.PI)]);
  Object.assign(G, { bx: ext(rr(1, 1, 0.02), 1, 0.015), file: ext(rr(3.3, 2.75, 0.16), 0.14, 0.03), slot: ext(rr(2.3, 0.4, 0.1), 0.03, 0.01), piece: ext(rr(2.12, 0.26, 0.08), 0.12, 0.03), fl: pill(2.3, 0.085, 0.03), fs: pill(1.5, 0.085, 0.03), lock: ext(rr(1.7, 1.45, 0.22), 0.6, 0.07), pan: ext(circ(0.95), 0.1, 0.03), leg: ext(rr(0.26, 0.9, 0.12), 0.26, 0.05), cov: ext(rr(1.9, 2.4, 0.06), 0.09, 0.02), pag: ext(rr(1.78, 2.26, 0.03), 0.12, 0.01), drop: ext(rr(0.035, 0.42, 0.017), 0.035, 0.004), base: ext(circ(0.9), 0.16, 0.04), tile: ext(rr(1, 1, 0.12), 0.06, 0.015) });
  const bar = (L, a, b, w, c, g) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); L.push({ m: G.bx, M: M(T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] || 0), RZ((Math.atan2(d[1], d[0]) * 180) / Math.PI), S(l, w, w)), c, g: g || 0.6 }); };
  function openBook(L, A, ink) { L.push({ m: G.nb, M: M(A, T(0, -0.12, 0), flat), c: C.petrol, g: 0.7 }); [-1, 1].forEach((s) => L.push({ m: G.leafStack, M: M(A, T(s * 0.875, 0, 0), flat), c: C.white, mat: 1, ink: 1, g: 0.15 })); }
  function client(L, x, y, z, k, col) { L.push({ m: G.ball, M: M(T(x, y + 0.55 * k, z), S(0.42 * k, 0.62 * k, 0.34 * k)), c: col, g: 0.8 }, { m: G.ball, M: M(T(x, y + 1.42 * k, z), S(0.3 * k)), c: col, g: 1 }); }
  const std = (y, d, yaw, p, s) => orbit([0, y, 0], d, yaw, p, s === undefined ? -0.3 : s);
  const B = {
    1(f) { const L = [], lit = f === 3; // case file
      if (f === 0) { book(L, M(T(0, 1.6, 0), RY(-14), RX(58)), C.petrol, C.aqua, true); return { L, cam: std(1.5, 19, 0, 12) }; }
      const K = M(T(0, 0.55, 1.5), RX(24), S(f === 1 ? 1.1 : 0.86)); openBook(L, M(f === 1 ? T(0, 0.75, -1.4) : T(0, 0, 0), K));
      if (f > 1) { const A = M(T(0, 2.2, -1.1), RY(-6), RX(-3), S(0.94)), p = (m, Q, c, g) => L.push({ m, M: M(A, Q), c, g: g || 0.5 });
        p(G.file, T(0, 0, 0), C.white); p(G.big, T(-1.2, 0.93, 0.09), C.petrol); p(G.head, T(-1.2, 1.0, 0.125), C.aqua); p(G.body, T(-1.2, 0.815, 0.125), C.aqua); p(G.l3, T(0.3, 1.03, 0.09), C.mid); p(G.l2, T(0.075, 0.85, 0.09), C.line);
        p(G.fl, T(-0.28, 0.38, 0.09), C.line); p(G.slot, T(0, -0.08, 0.08), lit ? C.aqua : C.ink); p(G.fl, T(-0.28, -0.53, 0.09), C.line); p(G.fs, T(-0.68, -0.73, 0.09), C.line);
        if (lit) { p(G.piece, T(0, -0.08, 0.15), C.teal, 1); L.push({ m: G.big, M: M(A, T(1.35, -1.05, 0.16), S(1.35)), c: C.teal, g: 1 }, { m: G.tick, M: M(A, T(1.35, -1.06, 0.24), S(2.6)), c: C.white }); }
        else L.push({ m: G.piece, M: M(T(0.35, 1.55, 1.3), RZ(6), RX(-18), S(0.95)), c: C.ball, g: 1.2 }); }
      else L.push({ m: G.piece, M: M(T(0.98, 1.55, 0.1), RX(-50), S(0.78)), c: C.ball, g: 1.2 });
      return { L, cam: std(1.75, 20, f === 1 ? -6 : 3, 15) }; },
    2(f) { const t = [7.0, 9.2, 9.85, 11.3][f], L = []; bridge(L, t); return { L, cam: std(1.6, 22.8, [-6, -2, 2, 6][f], 15) }; },
    3(f) { const L = [], a = [0, 15, 15, 0][f], lit = f === 3, c = lit ? C.teal : C.aqua, py = 3.55, ar = 1.62; // scales
      L.push({ m: G.base, M: M(T(0, 0.1, 0), flat), c: C.petrol }); bar(L, [0, 0.1], [0, py], 0.13, c, 1); L.push({ m: G.ball, M: M(T(0, py + 0.05, 0), S(0.17)), c, g: 1 });
      [-1, 1].forEach((s) => { const ex = s * ar * Math.cos(a * D), ey = py + s * ar * Math.sin(a * D); bar(L, [0, py], [ex, ey], 0.1, c, 1); const by = ey - 1.75; bar(L, [ex, ey], [ex - 0.72, by], 0.028, C.cream); bar(L, [ex, ey], [ex + 0.72, by], 0.028, C.cream); L.push({ m: G.pan, M: M(T(ex, by, 0), S(0.86), flat), c, g: 0.9 });
        if (s < 0 && f > 0) [0, 1].forEach((i) => book(L, M(T(ex, by + 0.17 + i * 0.2, 0), RY(i ? -6 : 7), S(0.42)), [C.cream, C.teal][i], [C.teal, C.cream][i]));
        if (s > 0 && f > 1) { const A = M(T(ex + (f === 2 ? 0.15 : 0), by + (f === 2 ? 1.0 : 0.62), 0.1), RY(-8), S(0.4)); [[G.file, 0, 0, 0, C.white], [G.big, -1.1, 0.85, 0.09, C.petrol], [G.head, -1.1, 0.92, 0.125, C.aqua], [G.body, -1.1, 0.735, 0.125, C.aqua], [G.l3, 0.4, 0.85, 0.09, C.mid], [G.fl, 0, 0.2, 0.09, C.line], [G.fl, 0, -0.15, 0.09, C.line], [G.fs, -0.4, -0.5, 0.09, C.line]].forEach(([m, x, y, z, k]) => L.push({ m, M: M(A, T(x, y, z)), c: k, g: 0.5 })); } });
      return { L, cam: std(1.95, 20.5, -6 + f * 4, 10, -0.29) }; },
    4(f) { const L = [], n = 6, q = 0.62, lit = f === 3, O = (n * q) / 2; // maze
      const seen = {}, open = {}, st = [[0, n - 1]]; let r = 5; seen["0," + (n - 1)] = 1; const par = {};
      while (st.length) { const [x, y] = st[st.length - 1], o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen[a + "," + b]); if (!o.length) { st.pop(); continue; } const w = o[Math.floor(rnd(r++) * o.length)]; seen[w] = 1; par[w] = [x, y]; open[x + "," + y + ">" + w] = open[w + ">" + x + "," + y] = 1; st.push(w); }
      const X = (x) => x * q - O + q / 2, H0 = 0.42, wall = (x, z, w, d) => L.push({ m: G.bx, M: M(T(x, H0 / 2 + 0.1, z), S(w, H0, d)), c: lit ? C.white : C.petrol, g: 0.5 });
      L.push({ m: G.bx, M: M(T(0, 0.05, 0), S(n * q + 0.5, 0.1, n * q + 0.5)), c: lit ? hex("#DCE9EB") : C.ink, g: 0.4 });
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { if (x < n - 1 && !open[x + "," + y + ">" + (x + 1) + "," + y]) wall(X(x) + q / 2, X(y), 0.09, q + 0.09); if (y < n - 1 && !open[x + "," + y + ">" + x + "," + (y + 1)]) wall(X(x), X(y) + q / 2, q + 0.09, 0.09); if (x === 0) wall(-O, X(y), 0.09, q + 0.09); if (x === n - 1) wall(O, X(y), 0.09, q + 0.09); if (y === 0 && x !== n - 1) wall(X(x), -O, q + 0.09, 0.09); if (y === n - 1 && x !== 0) wall(X(x), O, q + 0.09, 0.09); }
      const path = [[n - 1, -1], [n - 1, 0]]; let c = par[n - 1 + ",0"]; while (c) { path.push(c); c = par[c[0] + "," + c[1]]; } path.push([0, n]);
      if (lit) for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; L.push({ m: G.bx, M: M(T((X(a[0]) + X(b[0])) / 2, 0.12, (X(a[1]) + X(b[1])) / 2), S(a[0] === b[0] ? 0.2 : q + 0.2, 0.06, a[0] === b[0] ? q + 0.2 : 0.2)), c: C.teal, g: 1 }); }
      L.push({ m: G.pole, M: T(X(n - 1) + 0.25, 0.7, -O - 0.45), c: lit ? C.mid : C.cream }, { m: G.flag, M: T(X(n - 1) + 0.54, 1.12, -O - 0.45), c: C.teal, g: 0.8 });
      L.push({ m: G.ball, M: M(lit ? T(X(n - 1) - 0.12, 0.27, -O - 0.3) : T(X(0), 0.27, O + 0.42), S(0.25)), c: C.ball, g: 1.1 });
      if (f === 1 || f === 2) openBook(L, M(T(0.95, 0.75, O + 0.75), RX(30), S(0.62)));
      return { L, cam: orbit([0, 0.4, 0.2], 21.5, -8 + f * 4, 47, -0.33) }; },
    5(f) { const L = [], lit = f === 3, A = M(T(0.5, 1.05, -0.6), RY(-14), S(0.9)); // key and lock
      L.push({ m: G.lock, M: M(A, T(0, 0, 0)), c: lit ? C.teal : C.petrol, g: 1 }); const up = lit ? 0.4 : 0; L.push({ m: G.leg, M: M(A, T(-0.55, 0.95 + up / 2, 0), S(1, 1 + up / 0.9, 1)), c: C.cream, g: 1.1 }, { m: G.leg, M: M(A, T(0.55, 0.95 + up, 0)), c: C.cream, g: 1.1 }, { m: G.arc, M: M(A, T(0, 1.32 + up, 0)), c: C.cream, g: 1.1 });
      L.push({ m: G.big, M: M(A, T(0, 0.12, 0.3), S(0.75)), c: C.ink }, { m: G.bx, M: M(A, T(0, -0.16, 0.31), S(0.14, 0.42, 0.06)), c: C.ink });
      const key = (Q) => { L.push({ m: G.ring, M: Q, c: C.ball, g: 1.2 }); [[0.85, 0, 1.0, 0.13], [1.12, -0.15, 0.11, 0.24], [1.3, -0.13, 0.11, 0.2]].forEach(([x, y, w, h]) => L.push({ m: G.bx, M: M(Q, T(x, y, 0), S(w, h, 0.12)), c: C.ball, g: 1.2 })); };
      if (f === 0) book(L, M(T(-0.95, 0.24, 1.5), RY(16), S(0.72)), C.cream, C.teal, false); else openBook(L, M(T(-0.75, 0.42, 1.6), RX(20), S(0.72)));
      if (f === 1) key(M(T(-1.25, 1.55, 1.6), RZ(8), S(0.85))); if (f === 2) key(M(T(-1.3, 1.62, 0.75), RY(-28), RZ(-6), S(0.9))); if (lit) key(M(A, T(0, 0.12, 1.15), RZ(90), RY(90), S(0.85)));
      return { L, cam: std(1.45, 19, -4 + f * 3, 14) }; },
    6(f) { const L = [], lit = f === 3; client(L, 0.1, 0, 0, 1.15, lit ? C.teal : C.ball); // shelter
      for (let i = 0; i < 90; i++) { const x = (rnd(i) - 0.5) * 6.4, y = rnd(i + 200) * 5.6, z = (rnd(i + 400) - 0.5) * 3.4; if (lit && Math.abs(x - 0.1) < 2.15 && y < 3.45) continue; if (y > (lit ? 3.55 : 3.9)) continue; L.push({ m: G.drop, M: M(T(x, y, z), RZ(-10)), c: lit ? C.mid : C.aqua, g: 0.4 }); }
      const roof = (Q) => [-1, 1].forEach((s) => { const W = M(Q, RZ(-s * 27), T(s * 0.95, 0, 0)); L.push({ m: G.cov, M: M(W, flat), c: C.petrol, g: 0.8 }, { m: G.pag, M: M(W, T(0, -0.1, 0), flat), c: C.cream, g: 0.2 }); });
      if (f === 1 || f === 2) [0, 1].forEach((i) => book(L, M(T(-1.75, 0.18 + i * 0.33, 0.9), RY(i ? 12 : 20), S(0.6)), [C.teal, C.cream][i], [C.cream, C.teal][i])); if (f === 1) book(L, M(T(-1.75, 0.84, 0.9), RY(8), S(0.6)), C.petrol, C.aqua);
      if (f === 2) book(L, M(T(-1.15, 2.5, 0.5), RZ(24), RY(10), S(0.72)), C.petrol, C.aqua); if (lit) roof(T(0.1, 3.05, 0));
      return { L, cam: std(1.6, 19.5, -8 + f * 5, 11) }; },
  };
  window.board = (id, f) => { wipe = [0, 0]; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pass(B[id](f), [[f === 3 ? 1 : 0, 0]]); return canvas.toDataURL("image/jpeg", 0.93); };
  window.addEventListener("hf-seek", (e) => draw(e.detail.time));
  window.stageDraw = draw;
  draw(0);
})();
