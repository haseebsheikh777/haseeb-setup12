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
