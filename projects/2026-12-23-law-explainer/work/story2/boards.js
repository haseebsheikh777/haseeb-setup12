  // ---------- storyboard: question scene ----------
  { const ngon = (n, q, a) => Array.from({ length: n }, (_, i) => [q * Math.cos((i / n) * 2 * Math.PI + a), q * Math.sin((i / n) * 2 * Math.PI + a)]);
    const tube = (R, r) => { const v = [], n = 64, m = 14, P = (i, j) => { const a = (i / n) * 2 * Math.PI, b = (j / m) * 2 * Math.PI, nx = Math.cos(b) * Math.cos(a), ny = Math.cos(b) * Math.sin(a), nz = Math.sin(b); v.push((R + r * Math.cos(b)) * Math.cos(a), (R + r * Math.cos(b)) * Math.sin(a), r * nz, nx, ny, nz); }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([p, q]) => P(i + p, j + q)); return mesh(v); };
    Object.assign(G, { hexa: ext(ngon(6, 0.5, 0), 0.24, 0.04), hexs: ext(ngon(6, 0.56, 0), 0.03, 0.01), tri: ext(ngon(3, 0.55, Math.PI / 2), 0.24, 0.04), sq: ext(rr(0.78, 0.78, 0.06), 0.24, 0.04), cir: ext(circ(0.45), 0.24, 0.04), wide: ext(rr(3.5, 1.95, 0.18), 0.14, 0.03), top: ext(rr(3.5, 1.15, 0.16), 0.14, 0.03), tile: ext(rr(0.92, 0.74, 0.1), 0.12, 0.025), t1: pill(0.56, 0.06, 0.03), t2: pill(0.36, 0.06, 0.03), col: ext(rr(0.84, 1.62, 0.05), 0.7, 0.03), half: G.half, cover: G.cover, blk: ext(rr(0.6, 0.3, 0.04), 0.5, 0.03), slab: ext(rr(2.95, 0.48, 0.13), 0.06, 0.02), lens: tube(0.86, 0.075), glass: ext(circ(0.84), 0.06, 0.01), ans: ext(rr(1.3, 0.95, 0.1), 0.1, 0.025) }); }
  const PALE = hex("#D5E9EB"), DARK = C.ink, add = (L, A) => (m, x, y, z, c, Q, g) => L.push({ m, M: Q ? M(A, T(x, y, z), Q) : M(A, T(x, y, z)), c, g: g || 0.5 });
  function verdict(p, x, y, z, ok, s, on) { p(G.big, x, y, z, ok ? on || C.white : C.aqua, S(s)); if (ok) p(G.tick, x, y - 0.01 * s, z + 0.06, on ? C.white : C.petrol, S(2.5 * s, 2.5 * s, 1.5)); else [45, -45].forEach((r) => p(G.bar, x, y, z + 0.05, DARK, M(RZ(r), S(1.9 * s, 1.6 * s, 1.2)))); }
  function head(p, x, y) { p(G.big, x, y, 0.09, C.petrol); p(G.head, x, y + 0.07, 0.125, C.aqua); p(G.body, x, y - 0.115, 0.125, C.aqua); p(G.l3, x + 1.56, y + 0.15, 0.09, C.mid); p(G.l2, x + 1.335, y - 0.01, 0.09, C.line); p(G.l1, x + 1.11, y - 0.17, 0.09, C.line); }
  // rows: state per answer: 0 plain, 1 right, 2 wrong; ang = turn; pop = lift
  function qcard(L, A, st, ang, pop) { const p = add(L, A); p(G.card, 0, 0, 0, C.white); head(p, -1.2, 1.3);
    for (let i = 0; i < 4; i++) { const s = st[i], a = ang ? ang[i] : 0, up = pop ? pop[i] : 0, B = M(A, T(0, 0.62 - i * 0.63, 0.15 + up), S(s === 1 ? 1.07 : 1), RX(-a)), q = add(L, B), bk = i === 1 ? C.teal : DARK;
      if (a) { q(G.slab, 0, 0, 0.032, PALE); q(G.slab, 0, 0, -0.032, bk, null, 1); q(G.disc, -1.2, 0, 0.07, C.white); q([G.l2, G.l3, G.l1, G.l2][i], [-0.17, 0.05, -0.4, -0.17][i], 0, 0.075, C.mid); const k = add(L, M(B, RX(180))); k(G.l3, 0.05, 0.085, 0.075, i === 1 ? C.white : C.mid); k(i % 2 ? G.l2 : G.l1, i % 2 ? -0.175 : -0.4, -0.085, 0.075, i === 1 ? C.aqua : C.petrol); continue; }
      q(G.row, 0, 0, 0, s === 1 ? C.teal : s === 2 ? DARK : PALE, null, s === 1 ? 1 : 0.5);
      if (!s) { q(G.disc, -1.2, 0, 0.065, C.white); q([G.l2, G.l3, G.l1, G.l2][i], [-0.17, 0.05, -0.4, -0.17][i], 0, 0.07, C.mid); }
      else { verdict(q, -1.18, 0, 0.08, s === 1, 0.66); q(G.l3, 0.15, 0.085, 0.07, s === 1 ? C.white : C.grey); q(i % 2 ? G.l2 : G.l1, i % 2 ? -0.075 : -0.3, -0.085, 0.07, s === 1 ? C.aqua : C.mid); } } }
  const cam0 = (yaw, d, p) => orbit([0, 2.0, 0], d || 17.4, yaw, p || 6, -0.315);
  const B = {
    A(f) { const L = [], A = M(T(0, 1.98, 0), RY(-7), RX(-3)); qcard(L, A, [[0, 0, 0, 0], [0, 0, 0, 0], [0, 1, 0, 0], [2, 1, 2, 2]][f], f === 1 ? [24, 128, 0.01, 0.01] : null, [[0, 0, 0, 0], [0.25, 0.5, 0, 0], [0, 0.45, 0, 0], [0.02, 0.45, 0.02, 0.02]][f]); return { L, cam: cam0(3) }; },
    B(f) { const L = [], A = M(T(0, 2.86, -0.2), RY(-5), RX(-3)), p = add(L, A), ok = f > 1; p(G.wide, 0, 0, 0, C.white); head(p, -1.3, 0.55);
      [0.02, -0.26, -0.54].forEach((y, i) => p(i === 1 ? G.l2 : i ? G.l1 : G.l2, i === 2 ? -1.08 : -0.855, y, 0.09, C.line)); p(G.hexs, 0.98, -0.22, 0.075, ok ? C.aqua : f === 1 ? C.teal : DARK, S(f === 1 ? 1.12 : 1)); if (f === 1) p(G.hexs, 0.98, -0.22, 0.09, DARK);
      if (ok) { p(G.hexa, 0.98, -0.22, 0.14, C.teal, null, 1); p(G.tick, 0.98, -0.24, 0.3, C.white, S(3.6, 3.6, 1.5)); }
      [G.tri, G.hexa, G.sq, G.cir].forEach((m, i) => { const x = -1.68 + i * 1.12; if (i === 1 && ok) return; if (f === 1 && i === 0) { L.push({ m, M: M(T(0.75, 2.42, 0.75), RY(-14), RZ(-12)), c: C.aqua, g: 0.9 }); return; }
        const q = add(L, M(T(x, f === 3 ? 0.78 : 0.62, 0.7), RY(-6))); if (f === 3) { q(G.hexs, 0, i === 0 ? 0.02 : 0, -0.15, C.aqua, S(1.08)); q(m, 0, 0, 0, DARK, S(0.86)); verdict(q, 0, i === 0 ? -0.03 : 0, 0.15, false, 0.6); } else q(m, 0, i === 0 ? -0.1 : 0, 0, C.aqua, null, 0.9); });
      return { L, cam: cam0(2) }; },
    C(f) { const L = [], p = add(L, M(T(0, 3.28, -1.5), RX(-3))); p(G.top, 0, 0, 0, C.white); head(p, -1.3, 0.12);
      for (let i = 0; i < 4; i++) { const x = -1.68 + i * 1.12, ok = i === 1, down = f === 3 && !ok, h = 1.62 + (ok && f > 1 ? 0.12 : 0), at = add(L, T(x, 0, 0));
        if (f === 0) at(G.col, 0, 0.81, 0, hex("#A9CBD0")); else {
          if (ok) for (let k = 0; k < 6; k++) book(L, M(T(x, 0.14 + k * (h / 6), 0), RY(k % 2 ? 3 : -3), S(0.255, h / 6 / 0.47, 0.27)), C[["teal", "cream", "aqua", "petrol", "cream", "teal"][k]], C[["cream", "teal", "ink", "aqua", "petrol", "cream"][k]]);
          else if (!down) { [[0, 0.16, 5], [0.04, 0.47, -7]].forEach(([dx, y, r]) => at(G.blk, dx, y, 0, C.grey, RY(r))); L.push({ m: G.cyl, M: M(T(x + 0.02, 1.12, 0), RZ(i % 2 ? 4 : -4), RX(-90), S(0.07, 0.07, 1.0)), c: C.mid }); }
          else { [[-0.12, 0.16, 12], [0.2, 0.17, -24]].forEach(([dx, y, r], k) => at(G.blk, dx, y, k ? 0.25 : -0.3, C.grey, RY(r))); }
          if (f === 1) at(G.col, 0, 0.3, 0.42, hex("#A9CBD0"), S(1, 0.42, 0.12)); }
        const q = add(L, down ? M(T(x, 0.66, 0.55), RZ([14, 0, -12, 17][i]), RX(-14)) : M(T(x, h + 0.42, 0), RY(-4))), s = f > 1 && ok ? 1 : down ? 2 : 0;
        q(G.tile, 0, 0, 0, s === 1 ? C.teal : s === 2 ? DARK : C.white, null, s === 1 ? 1 : 0.5); if (s) verdict(q, 0, 0, 0.08, s === 1, 0.9); else { q(G.t1, -0.03, 0.12, 0.07, C.mid); q(G.t2, -0.13, -0.1, 0.07, C.line); } }
      return { L, cam: orbit([0, 1.95, 0], 18.2, [-8, -4, 0, 4][f], 9, -0.315) }; },
    D(f) { const L = [], A = M(T(0, 1.98, 0), RY(-7), RX(-3)); qcard(L, A, [[0, 0, 0, 0], [0, 0, 0, 0], [0, 1, 0, 0], [2, 1, 2, 2]][f]);
      const at = [[1.9, 0.35, 1.3], [0.25, 0.55, 1.0], [0.25, -0.01, 1.0], [0.1, -1.05, 1.0]][f], Q = M(A, T(...at), S(f ? 1 : 0.8)), p = add(L, Q); 
      if (f === 0) return { L, cam: cam0(3) };
      p(G.lens, 0, 0, 0, C.petrol, null, 1.1); L.push({ m: G.cyl, M: M(Q, RZ(-48), T(1.42, 0, 0), RY(90), S(0.19, 0.19, 1.0)), c: DARK, g: 1 });
      p(G.glass, 0, 0, -0.02, [0, C.white, C.teal, DARK][f], null, 0.9); if (f === 1) { p(G.l1, 0, 0.32, 0.03, C.mid); p(G.l1, 0, 0.08, 0.03, C.teal); p(G.l1, 0, -0.16, 0.03, C.line); p(G.t1, -0.22, -0.4, 0.03, C.line); } else { verdict(p, 0, 0.32, 0.03, f === 2, 1.1); p(G.l1, 0, -0.2, 0.03, f === 2 ? C.white : C.grey); p(G.t1, 0, -0.42, 0.03, f === 2 ? C.aqua : C.mid); }
      return { L, cam: cam0(3) }; },
    E(f) { const L = [], Z = 0.82; if (f === 0) { qcard(L, M(T(0, 1.98, 0), RY(-7), RX(-3)), [0, 0, 0, 0]); return { L, cam: cam0(3) }; }
      const a = [0, 15, 0, 15][f], met = f === 3 ? C.petrol : C.teal, K = S(1), H0 = 3.3, AR = 1.5, DR = 1.6; L.push({ m: G.base, M: M(T(0, 0.09, 0), flat), c: C.petrol, g: 0.8 }, { m: G.foot, M: M(T(0, 0.22, 0), flat), c: met, g: 0.9 }); rod(L, K, [0, 0.2], [0, H0], 0.13, met, 1); const J = M(T(0, H0, 0), RZ(a)); rod(L, J, [-AR, 0], [AR, 0], 0.1, met, 1); L.push({ m: G.ball, M: M(J, S(0.18)), c: met, g: 1 });
      [-1, 1].forEach((s) => { const A = T(s * AR * Math.cos(a * D), H0 + s * AR * Math.sin(a * D), 0); L.push({ m: G.ball, M: M(A, S(0.085)), c: met, g: 1 }); [-0.76, 0.76].forEach((x) => rod(L, A, [0, 0], [x, -DR], 0.026, C.mid, 0.5)); L.push({ m: G.pan, M: M(A, T(0, -DR, 0), S(0.94), flat), c: met, g: 0.9 });
        if (s < 0) [["cream", "teal", 4], ["teal", "cream", -4]].forEach(([c, d, y], i) => book(L, M(A, T(0, -DR + 0.13 + i * 0.165, 0), RY(y), S(0.35)), C[c], C[d]));
        else { const q = add(L, M(A, T(0, -DR + 0.53 + (f === 1 ? 0.45 : 0), 0.14), RY(-8), RZ(f === 3 ? -7 : 0))); q(G.ans, 0, 0, 0, [0, C.white, C.teal, DARK][f], null, f === 2 ? 1 : 0.5); if (f === 1) { q(G.t1, -0.2, 0.2, 0.06, C.mid); q(G.l1, 0, 0, 0.06, C.line); q(G.t1, -0.2, -0.2, 0.06, C.line); } else { verdict(q, 0, 0.12, 0.06, f === 2, 0.95); q(G.t1, 0, -0.32, 0.06, f === 2 ? C.white : C.mid); } } });
      return { L, cam: orbit([0, 1.9, 0], 19.6, 0, 9, -0.31) }; },
  };
  window.board = (id, f) => { wipe = [0, 0]; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pass(B[id](f), [[1, 0]]); return canvas.toDataURL("image/jpeg", 0.93); };
