/*!
 * HeroGlobe — dependency-free animated 3D "network earth" for hero sections.
 * Usage:
 *   <canvas id="globe"></canvas>
 *   Include this file, then call:
 *   HeroGlobe(document.getElementById('globe'));
 * The canvas fills its parent element (give the parent a height).
 */
(function (global) {
  'use strict';

  // ---- Rough continent outlines [lon, lat] -------------------------------
  var LAND = [
    // North America
    [[-168,66],[-162,70],[-140,70],[-120,72],[-95,72],[-80,73],[-65,62],[-60,55],[-55,50],[-66,45],[-70,42],[-76,35],[-81,30],[-80,25],[-82,28],[-90,30],[-97,27],[-97,21],[-92,18],[-87,21],[-88,15],[-83,10],[-78,8],[-80,7],[-86,12],[-92,14],[-105,20],[-110,24],[-112,30],[-117,32],[-124,40],[-124,48],[-133,56],[-150,60],[-165,60]],
    // Greenland
    [[-55,60],[-45,60],[-20,70],[-20,82],[-60,82],[-73,77],[-55,68]],
    // South America
    [[-80,8],[-72,12],[-60,10],[-50,0],[-35,-5],[-38,-15],[-48,-25],[-58,-35],[-65,-42],[-68,-55],[-74,-50],[-72,-30],[-71,-18],[-77,-10],[-81,-3]],
    // Europe
    [[-10,36],[-9,43],[-2,44],[-5,48],[0,50],[5,53],[8,57],[5,62],[15,69],[25,71],[40,68],[60,70],[60,45],[40,45],[30,40],[26,40],[20,40],[15,45],[18,40],[12,38],[8,44],[3,43],[-2,37]],
    // Asia
    [[60,70],[80,73],[110,77],[140,72],[180,68],[178,62],[160,58],[155,50],[142,46],[135,43],[128,38],[122,40],[121,30],[118,24],[108,21],[106,10],[100,13],[103,1],[98,8],[94,17],[90,22],[80,15],[77,8],[73,20],[67,25],[57,25],[50,30],[56,25],[52,17],[43,12],[35,28],[34,32],[36,36],[30,40],[40,45],[60,45]],
    // Africa
    [[-17,15],[-17,21],[-10,30],[-6,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,11],[40,-3],[40,-15],[33,-26],[20,-35],[17,-30],[12,-17],[13,-5],[9,4],[-8,4],[-13,8]],
    // Australia
    [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-25],[150,-37],[140,-38],[131,-31],[115,-34]],
    // Islands
    [[109,1],[117,7],[119,1],[116,-4],[110,-3]],            // Borneo
    [[95,5],[106,-6],[104,-5],[98,1]],                      // Sumatra
    [[106,-6],[115,-8],[114,-9],[105,-7]],                  // Java
    [[131,-1],[150,-6],[145,-9],[138,-8]],                  // New Guinea
    [[130,31],[141,36],[142,45],[140,41],[132,34]],         // Japan
    [[-6,50],[1,51],[-2,58],[-6,57]],                       // Britain
    [[44,-25],[50,-15],[48,-25]],                           // Madagascar
    [[166,-46],[174,-41],[178,-38],[172,-34],[168,-46]],    // New Zealand
    [[79.7,6],[81.9,7],[80.2,9.8]],                         // Sri Lanka
    [[-24,64],[-14,64],[-15,66],[-22,66]],                  // Iceland
    [[120,22],[122,25],[121,22]],                           // Taiwan
    [[120,18],[122,18],[126,7],[124,7],[120,14]]            // Philippines
  ];

  // Hub cities [lon, lat]
  var CITIES = [
    [79.86,6.93],[-74,40.7],[-0.1,51.5],[139.7,35.7],[103.8,1.35],[55.3,25.2],
    [-122.4,37.8],[151.2,-33.9],[-46.6,-23.5],[2.35,48.85],[77.2,28.6],[121.5,31.2],
    [28,-26.2],[-99.1,19.4],[37.6,55.75],[-79.4,43.7],[18.4,-33.9],[126.98,37.57],
    [-58.4,-34.6],[31.2,30]
  ];

  function inPoly(lon, lat, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function isLand(lon, lat) {
    if (lat < -72) return true; // Antarctica
    for (var k = 0; k < LAND.length; k++) if (inPoly(lon, lat, LAND[k])) return true;
    return false;
  }
  function toVec(lon, lat) {
    var la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
    return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  }
  function slerp(a, b, t) {
    var d = Math.acos(Math.max(-1, Math.min(1, a[0]*b[0] + a[1]*b[1] + a[2]*b[2])));
    if (d < 1e-6) return a.slice();
    var s = Math.sin(d), wa = Math.sin((1 - t) * d) / s, wb = Math.sin(t * d) / s;
    return [a[0]*wa + b[0]*wb, a[1]*wa + b[1]*wb, a[2]*wa + b[2]*wb];
  }

  function HeroGlobe(canvas, opts) {
    opts = opts || {};
    var cfg = {
      dots: opts.dots || 14000,          // sphere samples (land dots ≈ 30%)
      speed: opts.speed != null ? opts.speed : 0.08, // rad / sec
      tilt: opts.tilt != null ? opts.tilt : 0.32,
      color: opts.color || [80, 200, 255],   // primary cyan
      accent: opts.accent || [120, 140, 255],// secondary blue/violet
      stars: opts.stars !== false,
      base: opts.base !== false,
      rings: opts.rings !== false,
      startLon: opts.startLon != null ? opts.startLon : 80, // face Sri Lanka first
      // performance options (added for phones)
      maxDpr: opts.maxDpr || 2,   // cap canvas resolution
      fps: opts.fps || 0,         // 0 = every frame; e.g. 30 halves the work
      arcs: opts.arcs != null ? opts.arcs : 99 // max number of network arcs
    };
    var C = cfg.color, A = cfg.accent;
    function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

    var ctx = canvas.getContext('2d');
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Build geometry -------------------------------------------------
    var land = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < cfg.dots; i++) {
      var y = 1 - (i / (cfg.dots - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      var x = Math.cos(th) * r, z = Math.sin(th) * r;
      var lat = Math.asin(y) * 180 / Math.PI, lon = Math.atan2(x, z) * 180 / Math.PI;
      if (isLand(lon, lat)) land.push({ v: [x, y, z], city: Math.random() < 0.07, ph: Math.random() * 6.28 });
    }
    var nodes = CITIES.map(function (c) { return { v: toVec(c[0], c[1]), ph: Math.random() * 6.28 }; });
    var arcs = [];
    var pairs = [[0,4],[0,5],[0,10],[0,7],[0,2],[1,2],[1,6],[1,8],[2,9],[2,14],[3,11],[3,6],[3,17],[4,7],[4,11],[5,2],[5,12],[6,13],[8,18],[9,19],[10,11],[12,16],[13,15],[15,1],[19,5],[14,10],[17,11],[16,8],[7,3]];
    pairs.slice(0, cfg.arcs).forEach(function (p, idx) {
      var a = nodes[p[0]].v, b = nodes[p[1]].v;
      var dist = Math.acos(a[0]*b[0] + a[1]*b[1] + a[2]*b[2]);
      var pts = [], n = 48;
      for (var k = 0; k <= n; k++) {
        var t = k / n, s = slerp(a, b, t), h = 1 + Math.sin(Math.PI * t) * (0.08 + dist * 0.12);
        pts.push([s[0]*h, s[1]*h, s[2]*h]);
      }
      arcs.push({ pts: pts, off: Math.random(), spd: 0.18 + Math.random() * 0.22, col: idx % 3 === 0 ? A : C });
    });
    var rings = !cfg.rings ? [] : [
      { r: 1.32, tx: 1.25, tz: 0.35, spd: 0.25, sats: 2, dash: false },
      { r: 1.5, tx: 1.38, tz: -0.5, spd: -0.16, sats: 1, dash: true },
      { r: 1.18, tx: 1.05, tz: 1.1, spd: 0.4, sats: 1, dash: false }
    ];
    var stars = [];
    for (var s2 = 0; s2 < 220; s2++) stars.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.2, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 2 });
    var motes = [];
    for (var m = 0; m < 40; m++) motes.push({ x: (Math.random() - 0.5), y: Math.random(), s: 0.15 + Math.random() * 0.35 });

    // ---- State ------------------------------------------------------------
    var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0;
    var rot = cfg.startLon * Math.PI / 180 * -1, tilt = cfg.tilt;
    var vel = cfg.speed, drag = null, hoverX = 0, hoverY = 0, tiltTarget = cfg.tilt;
    var running = true, last = performance.now(), time = 0, raf = 0;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(global.devicePixelRatio || 1, cfg.maxDpr);
      W = Math.max(1, rect.width); H = Math.max(1, rect.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      R = cfg.base || cfg.rings ? Math.min(W * 0.33, H * 0.31) : Math.min(W, H) * 0.34; // leaves room for glow + rings inside the canvas
      cx = W / 2; cy = H * (cfg.base ? 0.44 : 0.5);
    }

    // rotate (Y spin, then X tilt) and project
    var cr, sr, ct, st;
    function proj(v, out) {
      var x = v[0] * cr + v[2] * sr, z0 = -v[0] * sr + v[2] * cr;
      var y = v[1] * ct - z0 * st, z = v[1] * st + z0 * ct;
      out[0] = cx + x * R; out[1] = cy - y * R; out[2] = z; out[3] = x; out[4] = y;
      return out;
    }
    // light direction (view space), top-left-front
    var L = [-0.55, 0.6, 0.58];
    function hidden(p) { return p[2] < 0 && (p[3]*p[3] + p[4]*p[4]) < 1; }

    var P = [0,0,0,0,0], Q = [0,0,0,0,0];

    function drawRing(rg, front) {
      var n = 160, cxr = Math.cos(rg.tx), sxr = Math.sin(rg.tx), czr = Math.cos(rg.tz), szr = Math.sin(rg.tz);
      var spin = time * rg.spd;
      function ringPt(a, out) {
        var x = Math.cos(a) * rg.r, y = 0, z = Math.sin(a) * rg.r;
        var y1 = y * cxr - z * sxr, z1 = y * sxr + z * cxr;          // tilt X
        var x2 = x * czr - y1 * szr, y2 = x * szr + y1 * czr;        // tilt Z
        // ring orientation is in view space (not spinning with earth)
        out[0] = cx + x2 * R; out[1] = cy - y2 * R; out[2] = z1; out[3] = x2; out[4] = y2; return out;
      }
      ctx.lineWidth = 1.1;
      if (rg.dash) { ctx.setLineDash([2, 7]); ctx.lineDashOffset = -time * 20; } else ctx.setLineDash([]);
      for (var k = 0; k < n; k++) {
        var a0 = k / n * 6.2832, a1 = (k + 1) / n * 6.2832;
        ringPt(a0, P); ringPt(a1, Q);
        var isFront = P[2] >= 0;
        if (isFront !== front) continue;
        if (!front && hidden(P)) continue;
        var alpha = front ? 0.45 : 0.16;
        ctx.strokeStyle = rgba(C, alpha);
        ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
      }
      ctx.setLineDash([]);
      for (var j = 0; j < rg.sats; j++) {
        ringPt(spin + j * Math.PI, P);
        if ((P[2] >= 0) !== front || (!front && hidden(P))) continue;
        glowDot(P[0], P[1], front ? 3.2 : 2, C, front ? 1 : 0.4);
      }
    }

    function glowDot(x, y, r, col, a) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
      g.addColorStop(0, rgba([255, 255, 255], a));
      g.addColorStop(0.25, rgba(col, a * 0.8));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.2832); ctx.fill();
    }

    var lastDraw = 0;
    function frame(now) {
      raf = 0;
      if (cfg.fps && now - lastDraw < 1000 / cfg.fps - 2) { if (running) raf = requestAnimationFrame(frame); return; }
      lastDraw = now;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!reduced) time += dt;
      if (!drag) { vel += (cfg.speed - vel) * Math.min(1, dt * 1.5); if (!reduced) rot += vel * dt; }
      tilt += (tiltTarget + hoverY * 0.12 - tilt) * Math.min(1, dt * 3);
      cr = Math.cos(rot); sr = Math.sin(rot); ct = Math.cos(tilt); st = Math.sin(tilt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';

      // stars
      if (cfg.stars) {
        for (var i = 0; i < stars.length; i++) {
          var s = stars[i], a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(time * s.sp + s.ph));
          ctx.fillStyle = 'rgba(190,220,255,' + a.toFixed(3) + ')';
          ctx.fillRect(s.x * W - hoverX * 6, s.y * H - hoverY * 6, s.r, s.r);
        }
      }

      // outer atmosphere
      var g = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45);
      g.addColorStop(0, rgba(C, 0.28)); g.addColorStop(0.35, rgba(A, 0.1)); g.addColorStop(1, rgba(A, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, 6.2832); ctx.fill();

      // base platform + beam (behind globe)
      if (cfg.base) drawBase();

      // back halves of rings
      rings.forEach(function (rg) { drawRing(rg, false); });

      // globe body
      var bg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
      bg.addColorStop(0, '#16336b'); bg.addColorStop(0.55, '#0a1838'); bg.addColorStop(1, '#030816');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();

      ctx.globalCompositeOperation = 'lighter';

      // graticule
      ctx.lineWidth = 0.6;
      for (var latL = -60; latL <= 60; latL += 30) drawLatLine(latL);
      for (var lonL = 0; lonL < 360; lonL += 30) drawLonLine(lonL);

      // land dots
      var ds = Math.max(1, R / 210);
      for (var j = 0; j < land.length; j++) {
        var d = land[j]; proj(d.v, P);
        if (P[2] < -0.05) continue;
        var lit = Math.max(0, P[3] * L[0] + P[4] * L[1] + P[2] * L[2]);
        var edge = Math.min(1, P[2] * 3 + 0.15);
        var b = (0.25 + 0.75 * lit) * edge;
        if (d.city) {
          var tw = 0.6 + 0.4 * Math.sin(time * 3 + d.ph);
          ctx.fillStyle = 'rgba(220,240,255,' + (b * tw).toFixed(3) + ')';
          ctx.fillRect(P[0] - ds, P[1] - ds, ds * 2, ds * 2);
        } else {
          ctx.fillStyle = rgba(C, (b * 0.75).toFixed(3));
          ctx.fillRect(P[0] - ds * 0.6, P[1] - ds * 0.6, ds * 1.2, ds * 1.2);
        }
      }

      // arcs + pulses
      for (var k = 0; k < arcs.length; k++) drawArc(arcs[k]);

      // city nodes
      for (var n = 0; n < nodes.length; n++) {
        proj(nodes[n].v, P);
        if (P[2] < 0.05) continue;
        var pa = Math.min(1, P[2] * 2.5);
        glowDot(P[0], P[1], 2.2, C, pa);
        var pr = ((time * 0.6 + nodes[n].ph) % 1);
        ctx.strokeStyle = rgba(C, (1 - pr) * 0.6 * pa); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(P[0], P[1], 3 + pr * 14, (3 + pr * 14) * Math.max(0.3, P[2]), 0, 0, 6.2832); ctx.stroke();
      }

      // rim light + sun flare (top-left limb)
      ctx.globalCompositeOperation = 'lighter';
      var rim = ctx.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.04);
      rim.addColorStop(0, rgba(C, 0)); rim.addColorStop(0.75, rgba(C, 0.18)); rim.addColorStop(0.92, rgba([170, 230, 255], 0.55)); rim.addColorStop(1, rgba(C, 0));
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, 6.2832); ctx.clip();
      ctx.fillStyle = rim; ctx.fillRect(cx - R * 1.1, cy - R * 1.1, R * 2.2, R * 2.2);
      ctx.restore();
      // darken lower-right limb for volume
      ctx.globalCompositeOperation = 'source-over';
      var sh = ctx.createLinearGradient(cx - R * 0.6, cy - R * 0.6, cx + R, cy + R);
      sh.addColorStop(0, 'rgba(2,6,20,0)'); sh.addColorStop(0.6, 'rgba(2,6,20,0.15)'); sh.addColorStop(1, 'rgba(2,6,20,0.65)');
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(cx, cy, R * 1.005, 0, 6.2832); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      var fx = cx + Math.cos(-2.2) * R * 0.97, fy = cy + Math.sin(-2.2) * R * 0.97;
      var pulse = 0.85 + 0.15 * Math.sin(time * 1.3);
      var fl = ctx.createRadialGradient(fx, fy, 0, fx, fy, R * 0.5);
      fl.addColorStop(0, 'rgba(255,255,255,' + (0.95 * pulse) + ')'); fl.addColorStop(0.08, rgba([150, 220, 255], 0.6 * pulse)); fl.addColorStop(1, rgba(C, 0));
      ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(fx, fy, R * 0.5, 0, 6.2832); ctx.fill();
      var streak = ctx.createLinearGradient(fx - R * 0.9, fy, fx + R * 0.9, fy);
      streak.addColorStop(0, rgba(C, 0)); streak.addColorStop(0.5, 'rgba(220,245,255,' + (0.55 * pulse) + ')'); streak.addColorStop(1, rgba(C, 0));
      ctx.fillStyle = streak; ctx.fillRect(fx - R * 0.9, fy - 1, R * 1.8, 2);

      // front halves of rings
      ctx.globalCompositeOperation = 'lighter';
      rings.forEach(function (rg) { drawRing(rg, true); });
      ctx.globalCompositeOperation = 'source-over';

      if (running) raf = requestAnimationFrame(frame);
    }

    function drawLatLine(latDeg) {
      var la = latDeg * Math.PI / 180, n = 90;
      ctx.beginPath(); var pen = false;
      for (var k = 0; k <= n; k++) {
        var lo = k / n * 6.2832;
        proj([Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], P);
        if (P[2] < 0) { pen = false; continue; }
        if (!pen) { ctx.moveTo(P[0], P[1]); pen = true; } else ctx.lineTo(P[0], P[1]);
      }
      ctx.strokeStyle = rgba(A, 0.1); ctx.stroke();
    }
    function drawLonLine(lonDeg) {
      var lo = lonDeg * Math.PI / 180, n = 60;
      ctx.beginPath(); var pen = false;
      for (var k = 0; k <= n; k++) {
        var la = -Math.PI / 2 + k / n * Math.PI;
        proj([Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], P);
        if (P[2] < 0) { pen = false; continue; }
        if (!pen) { ctx.moveTo(P[0], P[1]); pen = true; } else ctx.lineTo(P[0], P[1]);
      }
      ctx.strokeStyle = rgba(A, 0.08); ctx.stroke();
    }

    function drawArc(arc) {
      var pts = arc.pts, n = pts.length - 1;
      ctx.lineWidth = 1;
      for (var k = 0; k < n; k++) {
        proj(pts[k], P); proj(pts[k + 1], Q);
        if (hidden(P) || hidden(Q)) continue;
        var a = P[2] < 0 ? 0.08 : 0.32;
        ctx.strokeStyle = rgba(arc.col, a);
        ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
      }
      // travelling pulse with trail
      var t = (time * arc.spd + arc.off) % 1, head = Math.floor(t * n);
      ctx.lineWidth = 2;
      for (var j = Math.max(0, head - 8); j < head; j++) {
        proj(pts[j], P); proj(pts[j + 1], Q);
        if (hidden(P) || hidden(Q)) continue;
        var fa = (1 - (head - j) / 8) * (P[2] < 0 ? 0.3 : 1);
        ctx.strokeStyle = rgba([200, 240, 255], fa.toFixed(3));
        ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
      }
      proj(pts[head], P);
      if (!hidden(P)) glowDot(P[0], P[1], 1.8, arc.col, P[2] < 0 ? 0.3 : 1);
    }

    function drawBase() {
      ctx.globalCompositeOperation = 'lighter';
      var by = cy + R * 1.42, bw = R * 1.15, ratio = 0.2;
      // beam
      var beamW = R * 0.12;
      var bm = ctx.createLinearGradient(0, by, 0, cy + R * 0.2);
      bm.addColorStop(0, rgba(C, 0.55)); bm.addColorStop(1, rgba(C, 0));
      ctx.fillStyle = bm;
      ctx.beginPath(); ctx.moveTo(cx - beamW, by); ctx.lineTo(cx - beamW * 0.25, cy + R * 0.2); ctx.lineTo(cx + beamW * 0.25, cy + R * 0.2); ctx.lineTo(cx + beamW, by); ctx.closePath(); ctx.fill();
      var core = ctx.createLinearGradient(0, by, 0, cy + R * 0.6);
      core.addColorStop(0, 'rgba(230,250,255,0.9)'); core.addColorStop(1, 'rgba(230,250,255,0)');
      ctx.fillStyle = core; ctx.fillRect(cx - 1.2, cy + R * 0.6, 2.4, by - cy - R * 0.6);
      // rising motes
      for (var i = 0; i < motes.length; i++) {
        var mo = motes[i], yy = (mo.y - time * mo.s * 0.25) % 1; if (yy < 0) yy += 1;
        var px = cx + mo.x * beamW * 1.6 * yy, py = by - (1 - yy) * (by - cy - R * 0.3);
        ctx.fillStyle = rgba([200, 240, 255], (yy * 0.8).toFixed(3));
        ctx.fillRect(px, py, 1.5, 1.5);
      }
      // glow pool
      var pool = ctx.createRadialGradient(cx, by, 0, cx, by, bw);
      pool.addColorStop(0, rgba(C, 0.5)); pool.addColorStop(0.3, rgba(C, 0.12)); pool.addColorStop(1, rgba(C, 0));
      ctx.save(); ctx.translate(cx, by); ctx.scale(1, ratio); ctx.translate(-cx, -by);
      ctx.fillStyle = pool; ctx.beginPath(); ctx.arc(cx, by, bw, 0, 6.2832); ctx.fill();
      // concentric rings
      for (var k = 1; k <= 7; k++) {
        var rr = bw * k / 7;
        ctx.lineWidth = (k % 3 === 0 ? 2 : 1) / ratio * 0.6;
        ctx.strokeStyle = rgba(C, 0.55 - k * 0.055);
        if (k % 2 === 0) { ctx.setLineDash([rr * 0.25, rr * 0.12]); ctx.lineDashOffset = (k % 4 ? 1 : -1) * time * rr * 0.3; }
        else ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(cx, by, rr, 0, 6.2832); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
    }

    // ---- Interaction --------------------------------------------------------
    function onDown(e) { drag = { x: e.clientX, r: rot, t: performance.now() }; vel = 0; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); }
    function onMove(e) {
      var rect = canvas.getBoundingClientRect();
      hoverX = (e.clientX - rect.left) / rect.width - 0.5; hoverY = (e.clientY - rect.top) / rect.height - 0.5;
      if (!drag) return;
      var now = performance.now(), dx = e.clientX - drag.x;
      var nr = drag.r + dx / R * 0.9;
      vel = (nr - rot) / Math.max(0.016, (now - drag.t) / 1000);
      rot = nr; drag.t = now; drag.x = e.clientX; drag.r = rot;
    }
    function onUp() { drag = null; vel = Math.max(-3, Math.min(3, vel)); }
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onDown);
    global.addEventListener('pointermove', onMove);
    global.addEventListener('pointerup', onUp);

    var ro = global.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas.parentElement); else global.addEventListener('resize', resize);
    resize();

    // pause when off-screen or tab hidden
    function start() { if (!running) { running = true; last = performance.now(); } if (!raf) raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if (global.IntersectionObserver) new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(canvas);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();

    return { start: start, stop: stop, resize: resize };
  }

  global.HeroGlobe = HeroGlobe;
})(window);
