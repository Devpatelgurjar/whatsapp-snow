// Snow, snowmen and igloos on WhatsApp Web. Alt+S hides or shows.
(() => {
  const COL = 4, MAX = 24, BURST = 50, G = 900, STEP = 1 / 120, TAU = Math.PI * 2;
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647';
  document.body.appendChild(cv);
  const c = cv.getContext('2d');
  const balls = [], igloos = [], thrown = [], bits = [], bears = [], trees = [], heaps = [], splats = [], puddles = [];
  const soft = document.createElement('canvas');
  const DEER_EVERY = 300000;
  let deer = null, nextDeer = performance.now() + DEER_EVERY;
  let W, H, on = true, raf, last = 0, box, field, pile = [], held, aim, santa = 0, streak = 0, eatMenu = false, group = null, mx = 0, my = 0, right = {};

  function resize() {
    const d = devicePixelRatio || 1;
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  }
  const flake = y => {
    const z = .3 + Math.random() * .7;                 // depth: far flakes are small, slow, faint
    return { x: Math.random() * W, y, z, r: .8 + 3.4 * z * z, v: 16 + 58 * z, p: Math.random() * TAU };
  };
  resize();
  soft.width = soft.height = 32;
  const sg = soft.getContext('2d'), gr = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(215,235,255,.75)'); gr.addColorStop(1, 'rgba(215,235,255,0)');
  sg.fillStyle = gr; sg.fillRect(0, 0, 32, 32);
  const puff = (x, y, size, alpha) => { c.globalAlpha = alpha; c.drawImage(soft, x - size / 2, y - size / 2, size, size); c.globalAlpha = 1; };
  function drawFlake(i, x, f, now) {
    const size = f.r * 2.8, a = .3 + .7 * f.z;
    if (i >= 6) return puff(x, f.y, size, a);
    const t = now / 1400 + f.p;                        // a tumbling clump
    for (let k = 0; k < 3; k++) puff(x + Math.cos(t + k * 2.1) * 3, f.y + Math.sin(t + k * 2.1) * 3, 10, a);
  }
  const flakes = Array.from({ length: 90 }, () => flake(Math.random() * H));

  function findBox() {
    if (!field?.isConnected) field = document.querySelector('#main footer [contenteditable="true"]');
    let el = field;
    while (el && el.tagName !== 'FOOTER') {
      if (el.offsetHeight >= 40 && parseFloat(getComputedStyle(el).borderTopLeftRadius) >= 8) break;
      el = el.parentElement;
    }
    return el?.getBoundingClientRect();
  }

  const hh = b => b.r * (b.sq || 1);                  // half height (flattened after a fall)
  const fill = (color, path) => { c.fillStyle = color; c.beginPath(); path(); c.fill(); };
  const dot = (x, y, r, color) => fill(color, () => c.arc(x, y, r, 0, TAU));
  function burst(x, y, n) {
    for (let i = 0; i < n / 3; i++) bits.push({ x, y, vx: (Math.random() - .5) * 90, vy: -Math.random() * 60, r: 9, life: .7, soft: true });
    while (n--) bits.push({ x, y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, r: 1.5 + Math.random() * 3, life: .9 });
  }
  function remove(list) {
    list.forEach(b => {
      const i = balls.indexOf(b);
      if (i >= 0) { balls.splice(i, 1); burst(box.left + b.x, box.top + b.y, 14); }
    });
  }
  function breakIgloo(g) {
    igloos.splice(igloos.indexOf(g), 1);
    burst(box.left + g.x, box.top - g.r / 2, 60);
  }

  // Resting positions: in a column (snowman), in a gap (igloo) or on the box
  function settle(dt) {
    const done = [];
    let moving = false;
    [...balls].sort((a, b) => b.y - a.y).forEach(b => {
      if (b === held || group?.includes(b)) return;
      let gap = null;
      {
        for (const p of done) for (const q of done) {
          const span = q.x - p.x;
          if (p.row === q.row && span > 0 && span < (p.r + q.r) * 1.5 &&
              Math.abs(b.x - (p.x + q.x) / 2) < span * .3 && b.y < p.y && (!gap || p.row > gap[0].row)) gap = [p, q];
        }
      }
      const under = gap ? null : done.filter(o => Math.abs(o.x - b.x) < o.r * .45).sort((p, q) => p.y - q.y)[0];
      let target = -hh(b);
      b.row = 0; b.col = [b]; b.sup = gap || [];
      if (gap) {
        b.row = gap[0].row + 1;
        target = Math.min(gap[0].y, gap[1].y) - ((hh(gap[0]) + hh(gap[1])) / 2 + hh(b)) * .75;
      } else if (under) {
        b.row = under.row + 1; b.col = under.col; b.col.push(b);
        target = under.y - (hh(under) + hh(b)) * .85;
      } else {
        for (const o of done) {                          // floor balls sit side by side
          const min = (o.r + b.r) * .85, d = b.x - o.x;
          if (!o.row && Math.abs(d) < min) b.x = o.x + (d < 0 ? -min : min);
        }
      }
      let dome = null;
      if (b.from !== undefined && !under && !gap) {
        dome = igloos.find(g => Math.abs(b.x - g.x) < g.r + b.r * .5);
        if (dome) {
          const top = -Math.sqrt(Math.max(0, dome.r ** 2 - (b.x - dome.x) ** 2)) - hh(b);
          if (top - b.from > 100) target = top;
          else {
            let x = dome.x + (b.x < dome.x ? -1 : 1) * (dome.r + b.r);
            if (x < 0 || x > box.width) x = 2 * dome.x - x;
            b.x = x; dome = null;
          }
        }
      }
      if (b.y < target - .5) moving = true;
      b.vy = (b.vy || 0) + G * dt;
      b.y = Math.min(target, b.y + b.vy * dt);
      if (b.y >= target) b.vy = 0;
      if (b.from !== undefined && b.y >= target - .5) {
        const fall = target - b.from;
        delete b.from; b.trail = []; b.vy = 0;
        if (fall > 100 && land(b, dome, fall > 250 ? 2 : 1, fall > 250)) return;
      }
      done.push(b);
    });
    if (held || group || moving) return;
    balls.forEach(b => {                               // a third ball repairs a cracked pair
      if (b.col[0] !== b) return;
      if (b.col.length === 3 && b.size === 2) b.hits = 0;
      b.size = b.col.length;
    });
    const tall = balls.find(b => b.col.length > 3);
    if (tall) return remove([...tall.col]);
    findIgloo();
  }

  // A ball that fell more than 100px. Returns true if it shattered.
  const weight = b => b.r ** 3 * (b.packed ? 1.5 : 1);
  function hurtSnowman(col, ball, mult) {
    const base = col[0];
    base.hits = (base.hits || 0) + mult * 2 * weight(ball) / col.reduce((sum, o) => sum + weight(o), 0);
    if (base.hits < .999) { burst(box.left + base.x, box.top + base.y - base.r, 14); return false; }
    collapse(col); remove([...col]);
    return true;
  }
  function hurtIgloo(g, ball, mult) {
    freeBear(g);
    g.hits += mult * weight(ball) / (g.big ? 133000 : 80000);
    if (g.hits >= .999) breakIgloo(g); else burst(box.left + g.x, box.top - g.r, 14);
  }
  function land(b, dome, power, high) {
    const i = b.col.indexOf(b);
    const col = b.col.length > 2 || (b.col.length === 2 && i < 0) ? b.col : null;
    const snowman = i > 1 ? b.col.slice(0, i) : null;
    if (!dome && !snowman && !high) { b.sq = .72; b.y = Math.max(b.y, -hh(b)); return false; }
    if (i > 0) b.col.splice(i, 1);
    remove([b]);
    if (dome) hurtIgloo(dome, b, power);
    else if (snowman && hurtSnowman(snowman, b, power) && snowman.length === 2) {
      trees.push({ x: snowman[0].x, born: performance.now() });
    }
    return true;
  }

  // Rows of 3-2-1 or 4-3-2-1 turn into an igloo
  function findIgloo() {
    for (const top of balls.filter(b => b.sup.length)) {
      const set = new Set([top]);
      // the whole connected stack, so a 4-base is not mistaken for a 3-base early
      set.forEach(b => balls.forEach(o => {
        if (b.sup.includes(o) || o.sup.includes(b) ||
            (!b.row && !o.row && Math.abs(b.x - o.x) < b.r + o.r)) set.add(o);
      }));
      const rows = [];
      set.forEach(b => rows[b.row] = (rows[b.row] || 0) + 1);
      const n = rows[0];
      if ((n === 3 || n === 4) && rows.length === n && rows.every((v, i) => v === n - i)) {
        const xs = [...set].filter(b => !b.row);
        const l = Math.min(...xs.map(b => b.x - b.r)), r = Math.max(...xs.map(b => b.x + b.r));
        igloos.push({ x: (l + r) / 2, r: n === 3 ? 60 : 90, big: n === 4, hits: 0 });
        set.forEach(b => balls.splice(balls.indexOf(b), 1));
        return;
      }
    }
  }

  const sag = b => Math.max((b.col?.[0]?.hits || 0) >= .75 ? .7 : 0, Math.min(1, (((b.col?.length > 1 ? Math.min(...b.col.map(o => o.age || 0)) : b.age) || 0) - 600) / 120));
  function drawBall(b, x, y) {
    const r = b.r, h = hh(b), g = c.createRadialGradient(x - r * .35, y - h * .4, r * .1, x, y, r * 1.05);
    g.addColorStop(0, '#fff'); g.addColorStop(.65, b.packed ? '#d3e7fb' : '#e4f0fb'); g.addColorStop(1, b.packed ? '#86abd1' : '#a9c6e2');
    fill(g, () => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36 * TAU, k = 1 + Math.sin(i * 7.3) * .016;
        c.lineTo(x + Math.cos(t) * r * k, y + Math.sin(t) * h * k);
      }
    });
    for (let i = 0; i < Math.min(40, r * 1.6); i++) {
      const t = i * 2.4, q = .85 * Math.sqrt((i * .618) % 1);
      c.fillStyle = i % 2 ? 'rgba(115,155,200,.3)' : '#fff';
      c.fillRect(x + Math.cos(t) * q * r, y + Math.sin(t) * q * h, 1.3, 1.3);
    }
    if (b.age > 300) puff(x - r * .3, y - h * .4, r * .7, 1);   // wet gloss
  }
  // balls, snowmen and igloos left alone slowly melt
  function melt(dt) {
    for (const b of [...balls]) {
      if (b === held || group?.includes(b)) { b.age = 0; continue; }
      b.age = (b.age || 0) + dt;
      const age = b.col?.length > 1 ? Math.min(...b.col.map(o => o.age || 0)) : b.age;
      if (age < 300) continue;
      b.r -= b.r * .0007 * dt;
      if (Math.random() < dt * .4) bits.push({ x: box.left + b.x + (Math.random() - .5) * b.r, y: box.top + b.y + b.r * .6, vx: 0, vy: 0, r: 1.5, life: .6 });
      if (age >= 900) { puddles.push({ x: b.x, w: b.r * 1.6, t: 0 }); balls.splice(balls.indexOf(b), 1); }
    }
    for (const g of [...igloos]) {
      g.age = (g.age || 0) + dt;
      if (g.age > 300) g.r -= g.r * .0007 * dt;
      if (g.age >= 900) { puddles.push({ x: g.x, w: g.r, t: 0 }); igloos.splice(igloos.indexOf(g), 1); }
    }
    for (let i = puddles.length - 1; i >= 0; i--) {
      const p = puddles[i];
      p.t += dt;
      if (p.t >= 8) puddles.splice(i, 1);
      else fill(`rgba(130,190,235,${.8 * (1 - p.t / 8)})`, () => c.ellipse(box.left + p.x, box.top - 2, p.w, 4, 0, 0, TAU));
    }
  }
  // the pile is pressed down where something passes
  function press(x, half, keep) {
    for (let k = Math.max(0, Math.floor((x - half) / COL)); k <= Math.min(pile.length - 1, Math.floor((x + half) / COL)); k++) {
      pile[k] = Math.min(pile[k], keep);
    }
  }
  // zigzag cracks, points given as fractions of the radius
  function cracks(x, y, r, lines) {
    c.strokeStyle = '#4f7f9f'; c.lineWidth = 1.5; c.beginPath();
    for (const l of lines) l.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](x + px * r, y + py * r));
    c.stroke();
  }
  const BALL_CRACK = [[[-.2, -.95], [0, -.5], [-.3, -.15], [-.05, .3]], [[-.3, -.15], [-.75, .05]], [[.9, .2], [.55, .4], [.6, .75]]];
  const DOME_CRACKS = [[[-.55, -.8], [-.4, -.55], [-.6, -.35], [-.45, -.1]], [[.2, -.95], [.3, -.65], [.1, -.5]], [[-.4, -.55], [-.15, -.45]]];
  // missing part of the dome after 1, 2 and 3 hits
  const HOLES = [
    [[.45, -1.1], [.55, -.72], [.68, -.82], [.95, -.62], [1.1, -1.1]],
    [[-.3, -1.1], [-.2, -.72], [.05, -.82], [.2, -.55], [.45, -.68], [.75, -.5], [1.1, -1.1]],
    [[-.3, -1.1], [-.15, -.7], [.1, -.62], [-.02, -.42], [.3, -.3], [.4, -.05], [1.1, .05], [1.1, -1.1]]
  ];
  // one polar bear per igloo, on its first damage
  function freeBear(g) {
    if (g.bear) return;
    g.bear = true;
    bears.push({ x: g.x, start: performance.now() });
  }
  function drawBear(b, now) {
    const p = (now - b.start) / 6000, from = box.left + b.x;
    const x = from + (W + 60 - from) * p, y = box.top, step = Math.sin(now / 130) * 5;
    const part = (color, px, py, rx, ry) => fill(color, () => c.ellipse(x + px, y + py, rx, ry, 0, 0, TAU));
    for (const [px, s] of [[-18, -step], [10, step]]) part('#cfdbe4', px + s, -8, 5, 9);   // far legs
    part('#f7f3ea', -4, -23, 28, 16);                                   // body
    for (const [px, s] of [[-11, step], [17, -step]]) part('#f7f3ea', px + s, -8, 6, 9);   // near legs
    part('#f7f3ea', -32, -27, 4, 4);                                    // tail
    part('#f7f3ea', 22, -38, 5, 5);                                     // ear
    part('#f7f3ea', 27, -29, 13, 11);                                   // head
    part('#f7f3ea', 39, -26, 8, 6);                                     // snout
    part('#222', 46, -28, 3, 2.5); part('#222', 31, -32, 2, 2);         // nose, eye
  }
  // undecorated tree where a 2-ball snowman was dropped or rolled apart
  function drawTree(t) {
    const k = Math.min(1, .15 + (performance.now() - t.born) / 2400);
    c.save(); c.translate(box.left + t.x, box.top); c.scale(k, k);
    c.fillStyle = '#6d4c33'; c.fillRect(-6, -16, 12, 16);
    [['#24663f', 12, 25], ['#2e7d4f', 30, 20], ['#3a9461', 47, 15]].forEach(([color, base, w]) => {
      fill(color, () => { c.moveTo(-w, -base); c.lineTo(0, -base - 29); c.lineTo(w, -base); });
      c.strokeStyle = '#eef6fd'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath();
      for (const s of [-1, 1]) { c.moveTo(s * w * .9, -base - 2); c.quadraticCurveTo(s * w * .65, -base + 1, s * w * .42, -base - 3); }
      c.stroke();
    });
    dot(0, -75, 3, '#fff');
    c.restore();
  }
  const treeAt = (x, y) => trees.find(t => Math.abs(x - box.left - t.x) <= 22 && y >= box.top - 76 && y <= box.top + 2);
  // reindeer: visits every 5 minutes and turns round when the pointer touches it
  function walkDeer(now, dt) {
    if (!deer) {
      if (now < nextDeer) return;
      deer = { x: -30, dir: 1, touching: false };
      nextDeer = now + DEER_EVERY;
    }
    deer.x += deer.dir * (box.width / 8) * dt;
    const x = box.left + deer.x, y = box.top;
    const touching = Math.abs(mx - x) < 32 && my > y - 52 && my < y + 4;
    if (touching && !deer.touching) deer.dir *= -1;
    deer.touching = touching;
    if (Math.floor(deer.x / 14) % 2) press(deer.x, 3, 8);
    if (deer.x < -45 || deer.x > box.width + 45) { deer = null; return; }
    const step = Math.sin(now / 110) * 4;
    c.save(); c.translate(x, y); c.scale(deer.dir, 1);
    c.fillStyle = '#6d4228';
    for (const [px, s] of [[-17, -step], [-9, step], [8, step], [15, -step]]) c.fillRect(px + s, -16, 4, 16);
    fill('#8d5a3b', () => c.ellipse(-2, -21, 20, 11, 0, 0, TAU));
    fill('#8d5a3b', () => { c.moveTo(9, -26); c.lineTo(19, -41); c.lineTo(26, -36); c.lineTo(17, -20); });
    dot(24, -40, 8, '#8d5a3b'); dot(32, -38, 3, '#222'); dot(25, -43, 1.5, '#222'); dot(-22, -25, 4, '#f1e4d3');
    c.strokeStyle = '#d7a84b'; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(21, -47); c.lineTo(15, -61); c.moveTo(17, -54); c.lineTo(9, -57);
    c.moveTo(24, -47); c.lineTo(27, -62); c.moveTo(26, -55); c.lineTo(34, -60);
    c.stroke(); c.restore();
  }
  function stick(x, y, dx, len) {
    c.strokeStyle = '#8d5a3b'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath();
    c.moveTo(x, y); c.lineTo(x + dx * len, y - len * .55);
    c.moveTo(x + dx * len * .65, y - len * .36); c.lineTo(x + dx * len * .72, y - len * .75);
    c.stroke();
  }
  function drawFace(b) {
    const n = b.col?.length;
    if (b === held || n < 2 || n > 3 || b.col[n - 1] !== b) return;
    const d = sag(b), r = b.r, x = box.left + b.x + d * r * .3, y = box.top + b.y + d * r * .25, harm = b.col[0].hits || 0;
    if (n === 3 && b.col[1] !== held) {
      const m = b.col[1], cx = box.left + m.x, cy = box.top + m.y, slip = d * m.r * .7;
      stick(cx - m.r * .85, cy + slip, -1, m.r * 1.2);
      if (harm < .75) stick(cx + m.r * .85, cy + slip, 1, m.r * 1.2);
      for (let i = 0; i < (harm >= .5 ? 2 : 3); i++) dot(cx, cy - m.r * .4 + i * m.r * .4, m.r * .1, '#222');
    }
    for (const s of [-1, 1]) {
      if (s > 0 && harm >= .5) continue;     // damaged: one eye gone
      const ex = x + s * r * .35, ey = y - r * .2, a = Math.atan2(my - ey, mx - ex);
      dot(ex, ey, r * .22, '#dbe7f0');
      dot(ex + Math.cos(a) * r * .09, ey + Math.sin(a) * r * .09, r * .13, '#1b1b1b');
    }
    if (n < 3) return;
    const nose = (color, top) => fill(color, () => { c.moveTo(x, y + r * top); c.lineTo(x + r * .95, y + r * .2); c.lineTo(x, y + r * .32); });
    nose('#f57c00', 0); nose('#c75a00', .18);
    const neck = y + hh(b) * .72;
    c.fillStyle = '#b71c1c'; c.fillRect(x + r * .3, neck, r * .32, r * .95);
    c.fillStyle = '#d32f2f'; c.fillRect(x - r * .82, neck, r * 1.64, r * .32);
    c.save(); c.translate(d * r * .45, d * r * .2);
    c.fillStyle = '#37474f';
    c.fillRect(x - r * .9, y - hh(b), r * 1.8, r * .22);
    c.fillRect(x - r * .55, y - hh(b) - r * .8, r * 1.1, r * .85);
    c.fillStyle = '#d32f2f'; c.fillRect(x - r * .55, y - hh(b) - r * .2, r * 1.1, r * .2);
    c.restore();
  }
  // what is left of a destroyed snowman, fading away
  function drawHeap(h, p) {
    const x = box.left + h.x, y = box.top, r = h.r;
    c.globalAlpha = Math.min(1, 2 * (1 - p));
    fill('#e3effa', () => c.ellipse(x, y, r * 1.7, r * .75, 0, Math.PI, TAU));
    dot(x - r * .5, y - r * .3, r * .1, '#222'); dot(x + r * .5, y - r * .2, r * .1, '#222');
    if (h.full) {
      stick(x - r * 1.2, y - 3, -1, r); stick(x + r * 1.2, y - 3, 1, r);
      fill('#f57c00', () => { c.moveTo(x - r * .2, y - r * .5); c.lineTo(x + r * .6, y - r * .65); c.lineTo(x - r * .15, y - r * .25); });
      c.fillStyle = '#37474f'; c.fillRect(x + r * .1, y - r * .95, r * 1.1, r * .22); c.fillRect(x + r * .35, y - r * 1.45, r * .65, r * .55);
    }
    c.globalAlpha = 1;
  }
  const collapse = col => heaps.push({ x: col[0].x, r: col[0].r, full: col.length === 3, start: performance.now() });

  function drawIgloo(g) {
    const x = box.left + g.x, y = box.top, r = g.r, hole = HOLES[Math.min(3, Math.floor(g.hits * 4)) - 1];
    const trace = () => hole.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](x + px * r, y + py * r));
    c.save();
    if (hole) {
      c.beginPath(); c.rect(0, 0, W, H); trace(); c.closePath(); c.clip('evenodd');
    }
    c.strokeStyle = '#8fb3cf'; c.lineWidth = 1.5;
    fill('#f4f9ff', () => c.arc(x, y, r, Math.PI, TAU)); c.stroke();
    c.beginPath();
    for (let i = 1; i < 4; i++) {
      const h = r * i / 4, w = Math.sqrt(r * r - h * h);
      c.moveTo(x - w, y - h); c.lineTo(x + w, y - h);
    }
    for (let i = 0; i < 4; i++) {
      for (let px = -r + (i % 2 ? r / 8 : r / 4); px < r; px += r / 3) {
        if (Math.hypot(px, r * (i + 1) / 4) < r) { c.moveTo(x + px, y - r * i / 4); c.lineTo(x + px, y - r * (i + 1) / 4); }
      }
    }
    c.stroke();
    fill('#f4f9ff', () => c.arc(x, y, r * .38, Math.PI, TAU)); c.stroke();
    fill('#24485f', () => c.arc(x, y, r * .25, Math.PI, TAU));
    if (g.hits) cracks(x, y, r, DOME_CRACKS.slice(0, Math.ceil(g.hits * 4)));
    c.restore();
    if (hole) {                                           // broken edge
      c.save(); c.beginPath(); c.arc(x, y, r, Math.PI, TAU); c.clip();
      c.beginPath(); trace(); c.strokeStyle = '#6f9ab8'; c.lineWidth = 2.5; c.stroke();
      c.restore();
    }
  }

  const ballAt = (x, y, pad = 0) => [...balls].reverse().find(b => b !== held &&
    b !== aim && Math.hypot(x - box.left - b.x, (y - box.top - b.y) / (b.sq || 1)) <= b.r + pad);
  const iglooAt = (x, y, pad = 0) => igloos.find(g => y <= box.top + 2 &&
    Math.hypot(x - box.left - g.x, y - box.top) <= g.r + pad);

  const targetAt = t => iglooAt(t.x, t.y, t.r * .7) || ballAt(t.x, t.y, t.r * .7);
  function strike(t, hit) {
    if (igloos.includes(hit)) { streak = 0; return hurtIgloo(hit, t, 1); }
    const col = hit.col?.length ? hit.col : [hit], size = col.length;
    if (size === 1) { streak = 0; return remove([hit]); }
    if (!hurtSnowman(col, t, 1) || size !== 3) streak = 0;
    else if (++streak === 2) { streak = 0; santa = performance.now(); }
  }
  // Full-power 45 degree range: 1800px small, 1100px medium, 550px large
  function launch(b) {
    const x = box.left + b.x, y = box.top + b.y, dx = mx - x, dy = my - y, d = Math.hypot(dx, dy);
    if (d <= b.r + 4 || dy > 0) return null;
    const r = Math.max(15, b.r), range = r <= 35 ? 1800 - (r - 15) * 35 : 1100 - (r - 35) * 22;
    const v = Math.min(1, d / 300) * Math.sqrt(range * G);
    return { x, y, r: b.r, packed: b.packed, vx: dx / d * v, vy: dy / d * v, acc: 0 };
  }
  function step(t) { t.x += t.vx * STEP; t.y += t.vy * STEP + G * STEP * STEP / 2; t.vy += G * STEP; }
  const landed = t => t.x < -60 || t.x > W + 60 || (t.vy > 0 && t.y > box.top - t.r + 1);
  function drawArc() {
    const t = aim && launch(aim);
    if (!t) return;
    for (let i = 1; i < 900; i++) {
      step(t);
      if (i % 5 === 0) dot(t.x, t.y, 3, '#8fd8ff');
      if (targetAt(t) || landed(t)) break;
    }
    dot(t.x, t.y, 6, '#8fd8ff');
  }
  function drawSanta(now) {
    const p = (now - santa) / 3000;
    if (p >= 1) { santa = 0; return; }
    const x = -180 + (W + 360) * p, y = H * (1 - .2 - .45 * 4 * p * (1 - p));
    c.save(); c.translate(x, y); c.rotate(Math.atan(-H * 1.8 * (1 - 2 * p) / (W + 360)));
    const box2 = (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(a, b, w, h); };
    c.lineWidth = 3; c.strokeStyle = '#d7a84b';
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(120, -4); c.stroke();          // reins
    for (const dx of [50, 110]) {                                            // reindeer
      fill('#8d5a3b', () => c.ellipse(dx, 0, 22, 12, 0, 0, TAU));
      dot(dx + 24, -14, 9, '#8d5a3b'); dot(dx + 33, -13, 3, dx > 80 ? '#e53935' : '#222');
      for (const l of [-14, -4, 8, 16]) box2('#6d4228', dx + l, 8, 4, 16);
      c.beginPath(); c.moveTo(dx + 22, -22); c.lineTo(dx + 16, -38); c.moveTo(dx + 19, -30); c.lineTo(dx + 28, -36); c.stroke();
    }
    fill('#b71c1c', () => { c.moveTo(-88, -8); c.lineTo(-22, -4); c.lineTo(-28, 18); c.lineTo(-78, 18); });
    c.beginPath(); c.moveTo(-90, 28); c.lineTo(-22, 28); c.lineTo(-12, 16); c.stroke();
    dot(-78, -14, 14, '#6d4228');                                            // sack
    dot(-50, -14, 15, '#d32f2f'); dot(-48, -33, 9, '#ffccaa'); dot(-45, -27, 8, '#fff');
    fill('#d32f2f', () => { c.moveTo(-58, -38); c.lineTo(-40, -39); c.lineTo(-62, -54); });
    dot(-62, -54, 4, '#fff');
    c.restore();
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05) || 0;
    last = now;
    c.clearRect(0, 0, W, H);
    box = findBox();
    const cols = box ? Math.floor(box.width / COL) : 0;
    if (cols && cols !== pile.length) pile = Array.from({ length: cols }, (_, i) => pile[i] || 0);

    for (let i = 0; i < pile.length - 1; i++) {          // steep snow slides down
      const d = pile[i] - pile[i + 1];
      if (Math.abs(d) > 3) { const m = (d - 3 * Math.sign(d)) * .25; pile[i] -= m; pile[i + 1] += m; }
    }
    flakes.forEach((f, i) => {
      f.y += f.v * dt;
      f.x = (f.x + (Math.sin(now / 4100) * 16 + Math.sin(now / 1700 + f.p) * 7) * f.z * dt + W) % W;   // wind
      const x = f.x + Math.sin(now / 1000 + f.p) * 18, n = box ? Math.floor((x - box.left) / COL) : -1;
      if (n >= 0 && n < cols && f.y >= box.top - pile[n] && f.y < box.top + 6) {
        for (let d = -4; d <= 4; d++) {
          const k = n + d;
          if (k >= 0 && k < cols) pile[k] = Math.min(MAX * Math.min(1, (Math.min(k, cols - 1 - k) + 1) / 6) * (.72 + .18 * Math.sin(k * .21) + .1 * Math.sin(k * .57)), pile[k] + f.r * (1 - Math.abs(d) / 5));
        }
        flakes[i] = flake(-10);
      } else if (f.y > H + 10) flakes[i] = flake(-10);
      else drawFlake(i, x, f, now);
    });

    if (box) {
      for (const [color, top, base] of [['#b9d6ee', 1, -2], ['#f7fbff', .93, .3]]) {
        fill(color, () => {
          pile.forEach((p, i) => c.lineTo(box.left + i * COL + 2, box.top - p * top));
          for (let i = pile.length - 1; i >= 0; i--) c.lineTo(box.left + i * COL + 2, box.top - (base < 0 ? base : pile[i] * base));
        });
      }
      pile.forEach((p, i) => {                                       // grain and powdery edge
        if (p < 4) return;
        const x = box.left + i * COL, k = (i * .618) % 1;
        c.fillStyle = 'rgba(120,165,210,.45)'; c.fillRect(x + 1, box.top - p * k * .8, 1.3, 1.3);
        c.fillStyle = '#fff'; c.fillRect(x + 3 * k, box.top - p - 1.5 * ((i * .37) % 1), 2, 2);
      });
      for (const [x, i, side] of [[box.left, 2, -1], [box.right, pile.length - 3, 1]]) {
        if (pile[i] > 3) puff(x + side * 2, box.top + 1, 14, .9);    // overhang
        if (Math.random() < dt * .25 && pile[i] > 5) bits.push({ x, y: box.top, vx: side * 15, vy: 0, r: 2, life: 1 });
      }
      for (let i = 9; i < pile.length; i += 17) {                   // sparkles
        if (pile[i] > 6 && Math.sin(now / 420 + i) > .5) dot(box.left + i * COL, box.top - pile[i] * .65, 1.4, '#7fc4f5');
      }
      settle(dt);
      melt(dt);
      balls.forEach(b => {
        if (b !== held && !b.row && b.y > -hh(b) - 2) fill('rgba(60,100,140,.4)', () => c.ellipse(box.left + b.x, box.top - 1, b.r * 1.2, 4, 0, 0, TAU));
      });
      for (let i = heaps.length - 1; i >= 0; i--) {
        const p = (now - heaps[i].start) / 2500;
        if (p >= 1) heaps.splice(i, 1); else drawHeap(heaps[i], p);
      }
      trees.forEach(drawTree);
      igloos.forEach(drawIgloo);
      balls.forEach(b => {
        const x = box.left + b.x, y = box.top + b.y;
        if (group?.length === 3 && b.col?.length === 3 && near(b.col) < 60) { c.shadowColor = '#4fc3ff'; c.shadowBlur = 22; }
        const d = b.col?.length > 1 && b.col[b.col.length - 1] === b ? sag(b) : 0;
        drawBall(b, x + d * b.r * .3, y + d * b.r * .25);
        c.shadowBlur = 0;
        if (b.col?.[0]?.hits) cracks(x, y, b.r, b.col[0].hits < .25 ? BALL_CRACK.slice(0, 1) : BALL_CRACK);
      });
      balls.forEach(drawFace);
      drawArc();
      for (let i = thrown.length - 1; i >= 0; i--) {
        const t = thrown[i];
        let hit = null, end = false;
        for (t.acc += dt; t.acc >= STEP && !end; t.acc -= STEP) {
          step(t); hit = targetAt(t); end = !!hit || landed(t);
        }
        drawBall(t, t.x, t.y);
        if (end) {
          if (hit) strike(t, hit); else streak = 0;
          burst(t.x, t.y, 12); thrown.splice(i, 1);
          splats.push({ x: t.x, y: Math.min(t.y, box.top - 4), r: t.r, t: 0 });
        }
      }
    }
    for (let i = splats.length - 1; i >= 0; i--) {                // splats slide down and melt
      const p = splats[i];
      p.t += dt;
      if (p.t >= 3) { splats.splice(i, 1); continue; }
      for (let k = 0; k < 6; k++) puff(p.x + Math.cos(k * 2.4) * p.r * .6, p.y + Math.sin(k * 2.4) * p.r * .5 + p.t * (6 + k), p.r * (1.2 - p.t * .25), 1 - p.t / 3);
    }
    for (let i = bears.length - 1; i >= 0; i--) {
      if (now - bears[i].start >= 6000) bears.splice(i, 1);
      else if (box) {
        const b = bears[i], x = b.x + (W + 60 - box.left - b.x) * (now - b.start) / 6000;
        if (Math.floor(x / 16) % 2) press(x, 4, 7);
        drawBear(b, now);
      }
    }
    if (box) walkDeer(now, dt);
    if (santa) drawSanta(now);
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i];
      p.life -= dt; p.vy += (p.soft ? 40 : 600) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) bits.splice(i, 1); else if (p.soft) puff(p.x, p.y, p.r * (4 - 3 * p.life), p.life);
      else dot(p.x, p.y, p.r, '#e4f1fc');
    }
    raf = requestAnimationFrame(tick);
  }

  // A ball rolled into a snowman or igloo breaks. Single balls are safe. A lifted ball is safe.
  function crash(b, x0, y0, fast) {
    const steps = Math.ceil(Math.hypot(b.x - x0, b.y - y0) / 4) || 1;
    for (let i = 1; i <= steps; i++) {
      const x = x0 + (b.x - x0) * i / steps, y = y0 + (b.y - y0) * i / steps;
      const g = igloos.find(g => Math.hypot(x - g.x, y) < g.r + b.r);
      const o = !g && balls.find(o => o !== b && o.col?.length > 1 && !b.touch.has(o) && Math.hypot(x - o.x, y - o.y) < (o.r + b.r) * .84);
      b.touch.forEach(t => { if (Math.hypot(x - t.x, y - t.y) > t.r + b.r) b.touch.delete(t); });
      if (!g && !o) continue;
      if (o && !fast) { b.touch.add(o); continue; }       // a gentle touch is harmless
      b.x = x; b.y = y; held = null;
      remove([b]);
      if (o) {
        const col = o.col.filter(q => q !== b);
        if (hurtSnowman(col, b, 1) && col.length === 2) trees.push({ x: col[0].x, born: performance.now() });
      } else if (fast) hurtIgloo(g, b, 1);
      return;
    }
  }

  // Gap between a snowman and the dragged one (or the nearest other, for the dragged one)
  function near(col) {
    const others = col[0] === group[0]
      ? balls.filter(o => o.col?.length === 3 && o.col[0] !== group[0])
      : group;
    return Math.min(Infinity, ...col.flatMap(a => others.map(o => Math.hypot(a.x - o.x, a.y - o.y) - a.r - o.r)));
  }
  function dragGroup() {
    const base = group[0];
    const dx = Math.max(0, Math.min(box.width, mx - box.left - base.grab)) - base.x;
    if (!dx) return;
    const steps = Math.ceil(Math.abs(dx) / 4);
    for (let i = 0; i < steps; i++) {
      group.forEach(b => b.x += dx / steps);
      const other = group.length === 3 && balls.find(o => o.col?.length === 3 && o.col[0] !== base &&
        (o.col[0].x - base.x) * dx > 0 &&                 // only when moving towards it
        group.some(a => Math.hypot(a.x - o.x, a.y - o.y) < a.r + o.r));
      if (other) {
        remove([...group, ...other.col]);
        group = null; streak = 0; santa = performance.now();
        return;
      }
    }
  }

  const mac = /Mac/.test(navigator.platform);
  let ctrlRight = false;
  const swallow = e => { e.preventDefault(); e.stopPropagation(); };
  const listen = (type, fn) => addEventListener(type, fn, true);

  listen('mousedown', e => {
    if (!on || !box) return;
    const x = e.clientX, y = e.clientY;
    let b = ballAt(x, y);
    const n = Math.floor((x - box.left) / COL);
    const onPile = pile[n] > 4 && y >= box.top - pile[n] - 6 && y <= box.top + 2;
    eatMenu = false;
    ctrlRight = mac && e.button === 0 && e.ctrlKey;
    const button = ctrlRight ? 2 : e.button;
    if (button === 2) {
      const t = iglooAt(x, y) || b || treeAt(x, y);
      if (!t) return;
      swallow(e); eatMenu = true;
      if (right.t === t && e.timeStamp - right.at < 500) { right = {}; aim = null; smash(t); return; }
      right = { t, at: e.timeStamp };
      if (t === b && b.col.length < 2) aim = b;
      return;
    }
    if (button !== 0) return;
    if (!b) {
      if (iglooAt(x, y) || treeAt(x, y)) return swallow(e);
      if (!onPile) return;
      b = { x: x - box.left, y: y - box.top, r: 7, row: 0, col: [], sup: [], fresh: true, since: e.timeStamp };
      balls.push(b);
    }
    delete b.from;
    if (b.col.length >= 2 && b.col.length <= 3 && b.col[0] === b) {           // bottom ball moves the whole snowman
      group = [...b.col]; b.grab = x - box.left - b.x; mx = x; my = y;
      return swallow(e);
    }
    held = b; mx = x; my = y; b.gx = x; b.gy = y; b.dragged = false;
    b.low = y - box.top >= -b.r - 6;
    b.touch = new Set(b.fresh ? [] : balls.filter(o => o !== b && Math.hypot(b.x - o.x, b.y - o.y) < o.r + b.r));
    swallow(e);
  });

  listen('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (group && box) { dragGroup(); return swallow(e); }
    if (!held || !box) return;
    const b = held;
    if (b.fresh && b.since && Math.hypot(mx - b.gx, my - b.gy) > 4) {   // held still first: packed
      b.packed = e.timeStamp - b.since > 1000; b.since = 0;
    }
    if (b.fresh) {
      const n = Math.floor((mx - box.left) / COL);
      if (Math.abs(my - box.top) < MAX + 10) {
        for (let k = Math.max(0, n - 2); k <= Math.min(pile.length - 1, n + 2); k++) {
          const take = Math.min(pile[k], 5);
          pile[k] -= take; b.r += take * .07;
        }
      }
      if (b.r > BURST) { held = null; remove([b]); return; }
    }
    const x0 = b.x, y0 = b.y;
    b.x = Math.max(0, Math.min(box.width, mx - box.left));
    b.y = Math.min(-hh(b), my - box.top);
    b.dragged ||= Math.hypot(mx - b.gx, my - b.gy) > 6;
    const low = my - box.top >= -b.r - 6;
    // Only a sideways roll counts. Setting a ball down or lifting it is safe.
    b.trail = [...(b.trail || []).filter(p => e.timeStamp - p.t < 100), { x: mx, y: my, t: e.timeStamp }];
    if (low && !b.fresh) press(b.x, b.r * .5, 6);
    const speed = Math.abs(mx - b.trail[0].x) / Math.max(.05, (e.timeStamp - b.trail[0].t) / 1000);
    if (b.dragged && low && b.low && Math.abs(b.x - x0) > Math.abs(b.y - y0)) crash(b, x0, y0, speed > 250);
    b.low = low;
    swallow(e);
  });

  // a fast release of a lifted ball throws it; rolling along the box never does
  function flick(b, e) {
    const from = b.trail?.find(p => e.timeStamp - p.t < 90);
    if (!box || !from || b.y > -hh(b) - 12) return false;
    const dt = Math.max(.016, (e.timeStamp - from.t) / 1000);
    const vx = (e.clientX - from.x) / dt, vy = (e.clientY - from.y) / dt, v = Math.hypot(vx, vy);
    if (v < 700) return false;
    const r = Math.max(15, b.r), range = r <= 35 ? 1800 - (r - 15) * 35 : 1100 - (r - 35) * 22;
    const k = Math.min(v, Math.sqrt(range * G)) / v;
    balls.splice(balls.indexOf(b), 1);
    thrown.push({ x: e.clientX, y: e.clientY, r: b.r, packed: b.packed, vx: vx * k, vy: vy * k, acc: 0 });
    return true;
  }
  listen('mouseup', e => {
    if (e.button === 0) group = null;
    if (e.button === 0 && held) {
      const b = held;
      held = null; b.fresh = false;
      if (!flick(b, e)) b.from = b.y;
    }
    if ((e.button !== 2 && !ctrlRight) || !aim) return;
    mx = e.clientX; my = e.clientY;
    const b = aim, t = box && launch(b);
    aim = null;
    if (t && balls.includes(b)) { balls.splice(balls.indexOf(b), 1); thrown.push(t); right = {}; }
    swallow(e);
  });
  addEventListener('blur', () => { aim = held = group = null; });

  function destroy(e) {
    if (!on || !box) return null;
    const g = iglooAt(e.clientX, e.clientY), b = ballAt(e.clientX, e.clientY);
    const t = g || b || treeAt(e.clientX, e.clientY);
    if (t) swallow(e);
    return t;
  }
  const smash = t => trees.includes(t) ? trees.splice(trees.indexOf(t), 1) : igloos.includes(t) ? breakIgloo(t) : remove([...(t.col.length ? t.col : [t])]);
  listen('dblclick', e => { const t = destroy(e); if (t) smash(t); });
  listen('contextmenu', e => { if (on && eatMenu) { eatMenu = false; swallow(e); } });

  listen('keydown', e => {
    if (!e.altKey || e.code !== 'KeyS') return;
    e.preventDefault();
    on = !on; held = aim = group = null; santa = streak = bears.length = heaps.length = splats.length = 0; deer = null;
    if (on) raf = requestAnimationFrame(tick);
    else { cancelAnimationFrame(raf); c.clearRect(0, 0, W, H); }
  });
  addEventListener('resize', resize);
  raf = requestAnimationFrame(tick);
  //TEST
})();
