// art.js — every picture in SECOND LOOK is drawn here, procedurally, on
// canvas 2D. One warm dusk palette carries all six scenes. A prop painter
// draws around its own origin at scale 1 (roughly 40–110 px across); the
// renderer applies position, scale, rotation and mirroring. Painters use
// only their prop's fields and a hash of its id, never ambient randomness,
// so the same prop renders identically on panel A and panel B.
'use strict';

var PALETTE = {
  ink: '#241a33', cream: '#f6e7c8', amber: '#ffb454', coral: '#ff7a5c',
  rose: '#e85d75', teal: '#2e8f86', mint: '#9fd8b4', sky: '#7fb2d9',
  violet: '#7a5fa8', wood: '#8a5a3b', woodDark: '#5f3d27', brass: '#d9a441'
};

function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function tri(c, x1, y1, x2, y2, x3, y3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
}
function seg(c, x1, y1, x2, y2, w, color) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function glowDot(c, x, y, r, color) {
  var g = c.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,180,84,0)');
  c.fillStyle = g; circ(c, x, y, r * 3.2); c.fill();
  c.fillStyle = '#fff3d6'; circ(c, x, y, r); c.fill();
}

// ---------------------------------------------------------------- backdrops
// drawBackdrop paints the fixed stage of a scene (sky, sea, walls, floor)
// plus seeded filler. The renderer reseeds the rng before each panel, so
// both panels receive the identical backdrop.
function drawBackdrop(c, scene, rng) {
  var W = scene.w, H = scene.h, p = scene.palette;
  var sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, p.top); sky.addColorStop(0.55, p.mid); sky.addColorStop(1, p.bottom);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);

  if (scene.backdrop === 'harbor' || scene.backdrop === 'ferry' || scene.backdrop === 'observatory') {
    for (var i = 0; i < 90; i++) {
      var sx = rng.range(0, W), sy = rng.range(0, H * 0.5), sr = rng.range(0.7, 2.1);
      c.fillStyle = 'rgba(255,243,214,' + rng.range(0.25, 0.9).toFixed(2) + ')';
      circ(c, sx, sy, sr); c.fill();
    }
    // low moon, same place both panels (filler rng already consumed equally)
    glowDot(c, W - 78, 66, 17, 'rgba(246,231,200,0.55)');
    c.fillStyle = '#f6e7c8'; circ(c, W - 78, 66, 17); c.fill();
    c.fillStyle = p.top; circ(c, W - 88, 58, 14); c.fill();
  }

  if (scene.backdrop === 'harbor') {
    // distant rooftops and a far lighthouse silhouette
    c.fillStyle = 'rgba(30,22,52,0.85)';
    var x = -10;
    while (x < W) { var bw = rng.range(46, 92), bh = rng.range(46, 110); c.fillRect(x, 300 - bh, bw, bh); tri(c, x - 4, 300 - bh, x + bw / 2, 300 - bh - 26, x + bw + 4, 300 - bh); c.fill(); x += bw + rng.range(2, 14); }
    for (var wnd = 0; wnd < 42; wnd++) {
      c.fillStyle = rng.next() < 0.75 ? 'rgba(255,180,84,0.9)' : 'rgba(127,178,217,0.7)';
      c.fillRect(rng.range(4, W - 10), rng.range(215, 292), 5, 7);
    }
    // water with lamp reflections
    var sea = c.createLinearGradient(0, 300, 0, H);
    sea.addColorStop(0, '#274b63'); sea.addColorStop(1, '#16283d');
    c.fillStyle = sea; c.fillRect(0, 300, W, H - 300);
    for (var rfl = 0; rfl < 70; rfl++) {
      c.fillStyle = 'rgba(255,' + rng.int(150, 200) + ',90,' + rng.range(0.12, 0.5).toFixed(2) + ')';
      c.fillRect(rng.range(0, W - 26), rng.range(308, H - 8), rng.range(8, 30), 2.4);
    }
    // pier planks in the foreground
    c.fillStyle = '#4a3220'; c.fillRect(0, 468, W, H - 468);
    for (var pl = 0; pl < 9; pl++) { c.fillStyle = pl % 2 ? '#553a24' : '#4a3220'; c.fillRect(0, 468 + pl * 10, W, 9); }
    for (var post = 0; post < 7; post++) { c.fillStyle = '#38261a'; c.fillRect(18 + post * 88, 452, 12, 62); }
    stringLights(c, rng, W, 96, 0.16);
  }

  if (scene.backdrop === 'ferry') {
    // sea, far shore lights, then the deck
    var sea2 = c.createLinearGradient(0, 250, 0, 420);
    sea2.addColorStop(0, '#2b5670'); sea2.addColorStop(1, '#1a3448');
    c.fillStyle = sea2; c.fillRect(0, 250, W, 170);
    for (var sl = 0; sl < 60; sl++) {
      c.fillStyle = 'rgba(159,216,180,' + rng.range(0.1, 0.42).toFixed(2) + ')';
      c.fillRect(rng.range(0, W - 22), rng.range(258, 412), rng.range(7, 24), 2.2);
    }
    for (var shore = 0; shore < 26; shore++) glowDot(c, rng.range(6, W - 6), rng.range(238, 250), 1.8, 'rgba(255,180,84,0.8)');
    // cabin wall with warm windows band
    c.fillStyle = '#3d2b4a'; c.fillRect(0, 96, W, 158);
    c.fillStyle = '#2e2038'; c.fillRect(0, 96, W, 14);
    // deck boards
    c.fillStyle = '#5a4030'; c.fillRect(0, 420, W, H - 420);
    for (var db = 0; db < 13; db++) { c.fillStyle = db % 2 ? '#644733' : '#5a4030'; c.fillRect(0, 420 + db * 11, W, 10); }
    for (var seam = 0; seam < 8; seam++) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(seam * 84 + 20, 420, 3, H - 420); }
    stringLights(c, rng, W, 74, 0.13);
  }

  if (scene.backdrop === 'observatory') {
    // dome interior: ribs over a star field, wooden floor
    c.fillStyle = 'rgba(24,18,44,0.55)';
    for (var rib = 0; rib < 7; rib++) {
      c.strokeStyle = 'rgba(122,95,168,0.5)'; c.lineWidth = 7;
      c.beginPath(); c.arc(W / 2, 470, 300 + rib * 4, Math.PI * (1.08 + rib * 0.005), Math.PI * (1.92 - rib * 0.005)); c.stroke();
      break;
    }
    for (var rib2 = -3; rib2 <= 3; rib2++) {
      seg(c, W / 2 + rib2 * 26, 34, W / 2 + rib2 * 118, 452, 6, 'rgba(90,70,130,0.55)');
    }
    c.fillStyle = '#33254a'; c.fillRect(0, 440, W, 26);
    c.fillStyle = '#46301f'; c.fillRect(0, 466, W, H - 466);
    for (var fb = 0; fb < 9; fb++) { c.fillStyle = fb % 2 ? '#513822' : '#46301f'; c.fillRect(0, 466 + fb * 10, W, 9); }
    // rug
    ell(c, W / 2, 512, 190, 30); c.fillStyle = '#6e3450'; c.fill();
    ell(c, W / 2, 512, 150, 21); c.fillStyle = '#83405e'; c.fill();
  }

  if (scene.backdrop === 'sleeper' || scene.backdrop === 'lighthouse' || scene.backdrop === 'greenhouse') {
    // interior wall panels + floor; each room tints its own palette
    c.fillStyle = p.wall; c.fillRect(0, 0, W, 452);
    for (var panel = 0; panel < 6; panel++) {
      c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 3;
      c.strokeRect(14 + panel * 96, 26, 82, 400);
    }
    c.fillStyle = p.floor; c.fillRect(0, 452, W, H - 452);
    for (var fl = 0; fl < 10; fl++) { c.fillStyle = fl % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.10)'; c.fillRect(0, 452 + fl * 11, W, 10); }
    if (scene.backdrop === 'greenhouse') {
      // glass roof arcs and hanging vines (seeded filler)
      for (var arc = 0; arc < 5; arc++) {
        c.strokeStyle = 'rgba(190,230,205,0.4)'; c.lineWidth = 5;
        c.beginPath(); c.arc(W / 2, 560, 330 - arc * 62, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
      }
      for (var vine = 0; vine < 26; vine++) {
        var vx = rng.range(10, W - 10), vl = rng.range(30, 120);
        seg(c, vx, 0, vx + rng.range(-14, 14), vl, 2.4, 'rgba(70,140,90,0.75)');
        for (var leaf = 0; leaf < 4; leaf++) {
          ell(c, vx + rng.range(-12, 12), rng.range(8, vl), 7, 4);
          c.fillStyle = 'rgba(110,190,120,0.8)'; c.fill();
        }
      }
    }
    if (scene.backdrop === 'sleeper') {
      // passing night hills through the long window band
      c.fillStyle = '#1d2c4e'; rr(c, 36, 44, W - 72, 150, 18); c.fill();
      for (var st = 0; st < 46; st++) { c.fillStyle = 'rgba(255,243,214,' + rng.range(0.3, 0.95).toFixed(2) + ')'; circ(c, rng.range(48, W - 48), rng.range(56, 150), rng.range(0.7, 1.9)); c.fill(); }
      c.fillStyle = '#2c4a63';
      c.beginPath(); c.moveTo(36, 194);
      for (var hill = 0; hill <= 8; hill++) c.lineTo(36 + hill * (W - 72) / 8, 168 - Math.abs(Math.sin(hill * 1.7)) * 42);
      c.lineTo(W - 36, 194); c.closePath(); c.fill();
      c.strokeStyle = '#8a5a3b'; c.lineWidth = 9; rr(c, 36, 44, W - 72, 150, 18); c.stroke();
      seg(c, W / 2, 44, W / 2, 194, 7, '#8a5a3b');
    }
    if (scene.backdrop === 'lighthouse') {
      // round window onto the sea, stone courses
      for (var course = 0; course < 8; course++) {
        c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 3;
        seg(c, 0, 60 + course * 52, W, 60 + course * 52, 3, 'rgba(0,0,0,0.16)');
      }
      circ(c, W / 2, 138, 86); c.fillStyle = '#274b63'; c.fill();
      for (var wst = 0; wst < 30; wst++) { c.fillStyle = 'rgba(255,243,214,0.85)'; circ(c, W / 2 + rng.range(-70, 70), 138 + rng.range(-72, 10), rng.range(0.7, 1.8)); c.fill(); }
      for (var wave = 0; wave < 22; wave++) { c.fillStyle = 'rgba(159,216,180,0.35)'; c.fillRect(W / 2 + rng.range(-74, 50), 138 + rng.range(18, 72), rng.range(8, 22), 2.2); }
      c.strokeStyle = '#d9a441'; c.lineWidth = 11; circ(c, W / 2, 138, 86); c.stroke();
      seg(c, W / 2 - 86, 138, W / 2 + 86, 138, 6, '#d9a441');
      seg(c, W / 2, 52, W / 2, 224, 6, '#d9a441');
    }
  }

  // soft vignette so props sit in one dusk light
  var vg = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(12,8,24,0.38)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

function stringLights(c, rng, W, topY, sag) {
  for (var strand = 0; strand < 2; strand++) {
    var y0 = topY + strand * 44;
    c.strokeStyle = 'rgba(20,14,34,0.8)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(W / 2, y0 + W * sag, W + 6, y0 - 8); c.stroke();
    for (var i = 0; i <= 12; i++) {
      var t = i / 12;
      var bx = -6 + t * (W + 12);
      var by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + W * sag) + t * t * (y0 - 8);
      var hue = [PALETTE.amber, PALETTE.coral, PALETTE.mint, PALETTE.rose][Math.floor(rng.next() * 4)];
      glowDot(c, bx, by + 9, 4.6, hue);
    }
  }
}

// ------------------------------------------------------------------- props
// Each painter: (ctx, prop). prop.color is the hero colour a recolor
// difference swaps; prop.alt is a secondary tone.
var PROP_PAINTERS = {
  lantern: function (c, p) {
    glowDot(c, 0, 2, 13, 'rgba(255,180,84,0.85)');
    seg(c, 0, -34, 0, -18, 3, PALETTE.ink);
    c.fillStyle = PALETTE.ink; tri(c, -15, -16, 15, -16, 0, -30); c.fill();
    c.fillStyle = p.color; rr(c, -14, -16, 28, 36, 7); c.fill();
    c.fillStyle = 'rgba(255,243,214,0.92)'; rr(c, -8, -10, 16, 24, 5); c.fill();
    c.fillStyle = PALETTE.ink; c.fillRect(-15, 20, 30, 5);
  },
  crate: function (c, p) {
    c.fillStyle = p.color; rr(c, -30, -24, 60, 48, 4); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 4; c.strokeRect(-30, -24, 60, 48);
    seg(c, -30, -24, 30, 24, 5, 'rgba(0,0,0,0.28)');
    seg(c, 30, -24, -30, 24, 5, 'rgba(0,0,0,0.28)');
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(-30, -24, 60, 8);
  },
  barrel: function (c, p) {
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-22, -30); c.quadraticCurveTo(-30, 0, -22, 30);
    c.lineTo(22, 30); c.quadraticCurveTo(30, 0, 22, -30); c.closePath(); c.fill();
    ell(c, 0, -30, 22, 6); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
    seg(c, -27, -12, 27, -12, 5, PALETTE.ink); seg(c, -27, 14, 27, 14, 5, PALETTE.ink);
  },
  stall: function (c, p) {
    seg(c, -46, 44, -46, -26, 7, PALETTE.woodDark); seg(c, 46, 44, 46, -26, 7, PALETTE.woodDark);
    c.fillStyle = PALETTE.wood; c.fillRect(-52, 12, 104, 34);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-52, 12, 104, 7);
    // striped canopy with a scalloped valance
    for (var i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? PALETTE.cream : p.color;
      c.beginPath();
      c.moveTo(-58 + i * 20, -24); c.lineTo(-38 + i * 20, -24);
      c.lineTo(-44 + i * 20, -54); c.lineTo(-52 + i * 20, -54);
      c.closePath(); c.fill();
      circ(c, -48 + i * 20, -22, 10); c.fill();
    }
    c.fillStyle = PALETTE.woodDark; c.fillRect(-60, -58, 120, 6);
    // goods on the counter
    var rng = makeRng(hashString(p.id));
    for (var g = 0; g < 7; g++) {
      c.fillStyle = [PALETTE.amber, PALETTE.coral, PALETTE.mint, PALETTE.rose][g % 4];
      circ(c, -40 + g * 13 + rng.range(-2, 2), 4 - (g % 2) * 7, 7); c.fill();
    }
  },
  boat: function (c, p) {
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-58, 6); c.lineTo(58, 6); c.lineTo(40, 34); c.lineTo(-38, 34); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(-58, 6, 116, 7);
    seg(c, 0, 6, 0, -62, 5, PALETTE.woodDark);
    c.fillStyle = PALETTE.cream; tri(c, 3, -60, 3, 0, 40, 0); c.fill();
    c.fillStyle = p.alt || PALETTE.coral; tri(c, -3, -52, -3, 0, -30, 0); c.fill();
    glowDot(c, 48, -2, 5, 'rgba(255,180,84,0.9)');
  },
  sign: function (c, p) {
    seg(c, 0, 40, 0, -6, 7, PALETTE.woodDark);
    c.fillStyle = p.color; rr(c, -50, -38, 100, 34, 6); c.fill();
    c.strokeStyle = PALETTE.cream; c.lineWidth = 3; rr(c, -45, -33, 90, 24, 4); c.stroke();
    c.fillStyle = PALETTE.cream;
    c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(p.text || 'FERRY', 0, -20);
  },
  buoy: function (c, p) {
    ell(c, 0, 22, 30, 7); c.fillStyle = 'rgba(159,216,180,0.35)'; c.fill();
    c.fillStyle = p.color; tri(c, -20, 20, 20, 20, 8, -26); c.fill();
    c.fillStyle = PALETTE.cream; c.fillRect(-13, -2, 26, 9);
    glowDot(c, 8, -30, 5, 'rgba(255,122,92,0.95)');
  },
  flag: function (c, p) {
    seg(c, -4, 42, -4, -44, 5, PALETTE.woodDark);
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-4, -44);
    c.quadraticCurveTo(22, -52, 46, -40);
    c.quadraticCurveTo(22, -30, -4, -20); c.closePath(); c.fill();
    c.fillStyle = PALETTE.cream; circ(c, 14, -36, 6); c.fill();
  },
  ropeCoil: function (c, p) {
    for (var i = 3; i >= 1; i--) {
      c.strokeStyle = i % 2 ? p.color : PALETTE.wood; c.lineWidth = 7;
      circ(c, 0, 0, i * 10); c.stroke();
    }
    seg(c, 24, 12, 44, 26, 6, p.color);
  },
  sack: function (c, p) {
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-24, 30); c.quadraticCurveTo(-32, -6, -12, -22);
    c.lineTo(12, -22); c.quadraticCurveTo(32, -6, 24, 30); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-13, -26, 26, 8);
    c.fillStyle = 'rgba(255,255,255,0.18)'; ell(c, -8, 6, 9, 16); c.fill();
  },
  bottle: function (c, p) {
    c.fillStyle = p.color; rr(c, -11, -8, 22, 40, 6); c.fill();
    c.fillRect(-5, -30, 10, 24);
    c.fillStyle = PALETTE.brass; c.fillRect(-6, -36, 12, 8);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-7, -4, 5, 30);
    c.fillStyle = PALETTE.cream; rr(c, -8, 8, 16, 14, 2); c.fill();
  },
  telescope: function (c, p) {
    seg(c, 0, 6, -30, 48, 6, PALETTE.woodDark);
    seg(c, 0, 6, 30, 48, 6, PALETTE.woodDark);
    seg(c, 0, 6, 2, 50, 6, PALETTE.woodDark);
    c.save(); c.rotate(-0.62);
    c.fillStyle = p.color; rr(c, -58, -11, 96, 22, 9); c.fill();
    c.fillStyle = PALETTE.brass; c.fillRect(28, -13, 12, 26); c.fillRect(-58, -13, 9, 26);
    c.fillStyle = '#bfe3ff'; ell(c, 41, 0, 4, 10); c.fill();
    c.restore();
  },
  picture: function (c, p) {
    c.fillStyle = PALETTE.brass; rr(c, -36, -30, 72, 60, 4); c.fill();
    c.fillStyle = p.color; c.fillRect(-29, -23, 58, 46);
    var rng = makeRng(hashString(p.id));
    for (var i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,243,214,0.9)'; circ(c, rng.range(-25, 25), rng.range(-19, 8), 1.6); c.fill(); }
    c.fillStyle = PALETTE.cream; circ(c, 14, -10, 7); c.fill();
    c.fillStyle = 'rgba(20,26,48,0.9)';
    c.beginPath(); c.moveTo(-29, 23); c.lineTo(-8, 2); c.lineTo(8, 14); c.lineTo(20, 4); c.lineTo(29, 12); c.lineTo(29, 23); c.closePath(); c.fill();
  },
  globe: function (c, p) {
    seg(c, 0, 22, 0, 42, 7, PALETTE.woodDark);
    ell(c, 0, 44, 26, 6); c.fillStyle = PALETTE.wood; c.fill();
    c.save(); c.rotate(0.4);
    circ(c, 0, -6, 30); c.fillStyle = p.color; c.fill();
    c.fillStyle = PALETTE.mint;
    ell(c, -11, -16, 13, 9); c.fill(); ell(c, 13, 4, 11, 13); c.fill(); ell(c, -4, 14, 8, 6); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2;
    ell(c, 0, -6, 30, 11); c.stroke(); ell(c, 0, -6, 11, 30); c.stroke();
    c.restore();
    c.strokeStyle = PALETTE.brass; c.lineWidth = 4;
    c.beginPath(); c.arc(0, -6, 35, Math.PI * 0.6, Math.PI * 1.75); c.stroke();
  },
  bookStack: function (c, p) {
    var cols = [p.color, PALETTE.teal, PALETTE.rose, PALETTE.violet];
    for (var i = 0; i < 4; i++) {
      var w = 58 - i * 6, y = 26 - i * 15;
      c.fillStyle = cols[i % 4]; rr(c, -w / 2 + (i % 2) * 4 - 2, y - 13, w, 14, 3); c.fill();
      c.fillStyle = 'rgba(246,231,200,0.85)'; c.fillRect(-w / 2 + (i % 2) * 4 + 4, y - 10, w - 12, 3);
    }
  },
  candle: function (c, p) {
    glowDot(c, 0, -26, 8, 'rgba(255,180,84,0.9)');
    c.fillStyle = PALETTE.amber; ell(c, 0, -26, 5, 10); c.fill();
    c.fillStyle = '#fff3d6'; ell(c, 0, -22, 2.6, 5); c.fill();
    c.fillStyle = p.color; rr(c, -10, -16, 20, 44, 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-10, -16, 6, 44);
    ell(c, 0, 30, 20, 5); c.fillStyle = PALETTE.brass; c.fill();
  },
  clock: function (c, p) {
    circ(c, 0, 0, 32); c.fillStyle = p.color; c.fill();
    circ(c, 0, 0, 26); c.fillStyle = PALETTE.cream; c.fill();
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      seg(c, Math.sin(a) * 21, -Math.cos(a) * 21, Math.sin(a) * 24, -Math.cos(a) * 24, 2.4, PALETTE.ink);
    }
    seg(c, 0, 0, 0, -17, 4, PALETTE.ink);
    seg(c, 0, 0, 13, 7, 4, PALETTE.coral);
    circ(c, 0, 0, 3.4); c.fillStyle = PALETTE.ink; c.fill();
  },
  porthole: function (c, p) {
    circ(c, 0, 0, 34); c.fillStyle = PALETTE.brass; c.fill();
    circ(c, 0, 0, 27); c.fillStyle = p.color; c.fill();
    var rng = makeRng(hashString(p.id));
    for (var i = 0; i < 10; i++) { c.fillStyle = 'rgba(255,243,214,0.9)'; circ(c, rng.range(-20, 20), rng.range(-22, 2), 1.5); c.fill(); }
    c.fillStyle = 'rgba(159,216,180,0.5)';
    c.beginPath(); c.moveTo(-27, 12); c.quadraticCurveTo(0, 2, 27, 12); c.lineTo(27, 27); c.lineTo(-27, 27); c.closePath(); c.fill();
    for (var b = 0; b < 8; b++) {
      var a = b * Math.PI / 4;
      circ(c, Math.cos(a) * 30.5, Math.sin(a) * 30.5, 2.6); c.fillStyle = PALETTE.ink; c.fill();
    }
  },
  bunk: function (c, p) {
    seg(c, -62, 44, -62, -52, 8, PALETTE.woodDark);
    seg(c, 62, 44, 62, -52, 8, PALETTE.woodDark);
    [ -34, 22 ].forEach(function (y, idx) {
      c.fillStyle = PALETTE.wood; c.fillRect(-62, y + 16, 124, 9);
      c.fillStyle = idx ? p.color : (p.alt || PALETTE.teal); rr(c, -58, y, 116, 18, 6); c.fill();
      c.fillStyle = PALETTE.cream; rr(c, -54, y - 8, 34, 15, 6); c.fill();
    });
    seg(c, 44, 44, 44, -34, 5, PALETTE.wood);
    seg(c, 44, -6, 62, -6, 5, PALETTE.wood); seg(c, 44, 16, 62, 16, 5, PALETTE.wood);
  },
  suitcase: function (c, p) {
    c.fillStyle = p.color; rr(c, -42, -24, 84, 52, 9); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 4; rr(c, -42, -24, 84, 52, 9); c.stroke();
    seg(c, -24, -24, -24, 28, 7, PALETTE.woodDark);
    seg(c, 24, -24, 24, 28, 7, PALETTE.woodDark);
    c.strokeStyle = PALETTE.woodDark; c.lineWidth = 6;
    c.beginPath(); c.arc(0, -24, 15, Math.PI, 0); c.stroke();
    c.fillStyle = PALETTE.cream; rr(c, 8, -6, 20, 14, 2); c.fill();
    c.fillStyle = PALETTE.coral; circ(c, 18, 1, 4.5); c.fill();
  },
  hat: function (c, p) {
    ell(c, 0, 12, 40, 10); c.fillStyle = p.color; c.fill();
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-24, 12); c.quadraticCurveTo(-22, -24, 0, -26);
    c.quadraticCurveTo(22, -24, 24, 12); c.closePath(); c.fill();
    c.fillStyle = p.alt || PALETTE.coral; c.fillRect(-24, 2, 48, 9);
  },
  lamp: function (c, p) {
    glowDot(c, 0, -18, 12, 'rgba(255,180,84,0.8)');
    seg(c, 0, 38, 0, -4, 6, PALETTE.ink);
    ell(c, 0, 40, 22, 6); c.fillStyle = PALETTE.ink; c.fill();
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-30, -4); c.lineTo(30, -4); c.lineTo(17, -38); c.lineTo(-17, -38); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,243,214,0.9)'; ell(c, 0, -4, 30, 5); c.fill();
  },
  table: function (c, p) {
    c.fillStyle = p.color; rr(c, -56, -16, 112, 13, 5); c.fill();
    seg(c, -46, -4, -50, 42, 8, PALETTE.woodDark);
    seg(c, 46, -4, 50, 42, 8, PALETTE.woodDark);
    c.fillStyle = 'rgba(255,255,255,0.13)'; c.fillRect(-56, -16, 112, 5);
  },
  chair: function (c, p) {
    c.fillStyle = p.color; rr(c, -26, -44, 13, 58, 5); c.fill();
    c.fillRect(-26, 8, 56, 11);
    seg(c, -20, 18, -22, 46, 7, PALETTE.woodDark);
    seg(c, 24, 18, 26, 46, 7, PALETTE.woodDark);
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(-23, -40, 5, 48);
  },
  kettle: function (c, p) {
    c.fillStyle = p.color;
    c.beginPath(); c.moveTo(-30, 28); c.quadraticCurveTo(-36, -14, -12, -24);
    c.lineTo(16, -24); c.quadraticCurveTo(36, -12, 30, 28); c.closePath(); c.fill();
    tri(c, 28, -8, 52, -26, 34, 8); c.fill();
    c.strokeStyle = PALETTE.ink; c.lineWidth = 6;
    c.beginPath(); c.arc(0, -24, 20, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.fillStyle = PALETTE.ink; circ(c, 2, -30, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; ell(c, -14, 2, 8, 18); c.fill();
  },
  pot: function (c, p) {
    c.fillStyle = p.color; rr(c, -34, -16, 68, 44, 7); c.fill();
    ell(c, 0, -16, 34, 8); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill();
    c.strokeStyle = PALETTE.ink; c.lineWidth = 5;
    c.beginPath(); c.arc(-36, 2, 10, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(36, 2, 10, Math.PI * 1.5, Math.PI * 0.5); c.stroke();
    circ(c, 0, -24, 6); c.fillStyle = PALETTE.ink; c.fill();
    // steam curls
    c.strokeStyle = 'rgba(246,231,200,0.75)'; c.lineWidth = 3.4;
    [-14, 4].forEach(function (sx) {
      c.beginPath(); c.moveTo(sx, -30);
      c.quadraticCurveTo(sx + 8, -42, sx, -52);
      c.quadraticCurveTo(sx - 8, -62, sx + 2, -70); c.stroke();
    });
  },
  mug: function (c, p) {
    c.fillStyle = p.color; rr(c, -17, -20, 34, 40, 6); c.fill();
    c.strokeStyle = p.color; c.lineWidth = 7;
    c.beginPath(); c.arc(20, 0, 12, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
    ell(c, 0, -20, 17, 5); c.fillStyle = '#4a2c1a'; c.fill();
    c.fillStyle = PALETTE.cream; circ(c, 0, 2, 7); c.fill();
  },
  plant: function (c, p) {
    c.fillStyle = p.alt || PALETTE.coral;
    c.beginPath(); c.moveTo(-20, 6); c.lineTo(20, 6); c.lineTo(14, 36); c.lineTo(-14, 36); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(-20, 6, 40, 7);
    var rng = makeRng(hashString(p.id));
    for (var i = 0; i < 9; i++) {
      var a = -Math.PI / 2 + (i - 4) * 0.34, len = rng.range(30, 52);
      var tx = Math.cos(a) * len, ty = 4 + Math.sin(a) * len;
      seg(c, 0, 6, tx, ty, 3.4, '#3f7d4e');
      c.save(); c.translate(tx, ty); c.rotate(a + 0.5);
      ell(c, 9, 0, 13, 6); c.fillStyle = i % 2 ? p.color : '#57a86b'; c.fill();
      c.restore();
    }
  },
  flowerPot: function (c, p) {
    c.fillStyle = PALETTE.wood;
    c.beginPath(); c.moveTo(-19, 8); c.lineTo(19, 8); c.lineTo(13, 36); c.lineTo(-13, 36); c.closePath(); c.fill();
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 + (i - 3) * 0.42;
      var tx = Math.cos(a) * 40, ty = 6 + Math.sin(a) * 40;
      seg(c, 0, 8, tx, ty, 3, '#3f7d4e');
      for (var petal = 0; petal < 5; petal++) {
        var pa = petal * Math.PI * 2 / 5;
        ell(c, tx + Math.cos(pa) * 8, ty + Math.sin(pa) * 8, 8, 5.4);
        c.fillStyle = p.color; c.fill();
      }
      circ(c, tx, ty, 5); c.fillStyle = PALETTE.amber; c.fill();
    }
  },
  wateringCan: function (c, p) {
    c.fillStyle = p.color; rr(c, -26, -14, 52, 42, 8); c.fill();
    seg(c, -24, 8, -52, -22, 9, p.color);
    ell(c, -54, -25, 10, 6); c.fillStyle = PALETTE.brass; c.fill();
    c.strokeStyle = p.color; c.lineWidth = 7;
    c.beginPath(); c.arc(4, -14, 22, Math.PI, 0); c.stroke();
    seg(c, 26, -6, 44, 14, 8, p.color);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-20, -10, 8, 34);
  },
  butterfly: function (c, p) {
    ell(c, -19, -11, 20, 14); c.fillStyle = p.color; c.fill();
    ell(c, 15, -7, 15, 10); c.fill();
    ell(c, -14, 11, 14, 10); c.fillStyle = p.alt || PALETTE.violet; c.fill();
    ell(c, 14, 11, 14, 10); c.fill();
    c.fillStyle = PALETTE.cream;
    circ(c, -22, -14, 4.6); c.fill(); circ(c, -13, -6, 3.2); c.fill();
    circ(c, 16, -8, 3.4); c.fill();
    ell(c, 0, 0, 4.6, 17); c.fillStyle = PALETTE.ink; c.fill();
    seg(c, 0, -15, -11, -28, 2.4, PALETTE.ink);
    seg(c, 0, -15, 11, -28, 2.4, PALETTE.ink);
  },
  bird: function (c, p) {
    ell(c, 0, 4, 26, 17); c.fillStyle = p.color; c.fill();
    circ(c, 20, -10, 12); c.fill();
    tri(c, 30, -12, 44, -7, 30, -3); c.fillStyle = PALETTE.amber; c.fill();
    circ(c, 23, -13, 2.8); c.fillStyle = PALETTE.ink; c.fill();
    ell(c, -4, 2, 16, 9); c.fillStyle = p.alt || PALETTE.teal; c.fill();
    tri(c, -24, 0, -46, -10, -42, 10); c.fillStyle = p.color; c.fill();
    seg(c, -2, 20, -2, 32, 3, PALETTE.amber); seg(c, 9, 20, 9, 32, 3, PALETTE.amber);
  },
  cat: function (c, p) {
    ell(c, 0, 14, 30, 19); c.fillStyle = p.color; c.fill();
    circ(c, 24, -8, 16); c.fill();
    tri(c, 12, -18, 16, -34, 24, -20); c.fill();
    tri(c, 26, -21, 36, -33, 38, -15); c.fill();
    c.strokeStyle = p.color; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-28, 16); c.quadraticCurveTo(-48, 2, -40, -22); c.stroke();
    circ(c, 29, -10, 2.6); c.fillStyle = PALETTE.ink; c.fill();
    c.fillStyle = PALETTE.rose; tri(c, 37, -5, 42, -3, 37, -1); c.fill();
    ell(c, 6, 20, 16, 9); c.fillStyle = 'rgba(246,231,200,0.85)'; c.fill();
    seg(c, 34, -2, 48, -5, 1.8, 'rgba(246,231,200,0.8)');
    seg(c, 34, 1, 48, 3, 1.8, 'rgba(246,231,200,0.8)');
  },
  anchor: function (c, p) {
    c.strokeStyle = p.color; c.lineWidth = 8; c.lineCap = 'round';
    circ(c, 0, -34, 10); c.stroke();
    seg(c, 0, -24, 0, 34, 8, p.color);
    seg(c, -24, -10, 24, -10, 7, p.color);
    c.beginPath(); c.arc(0, 6, 32, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    tri(c, -34, 16, -20, 22, -30, 34); c.fillStyle = p.color; c.fill();
    tri(c, 34, 16, 20, 22, 30, 34); c.fill();
  },
  wheel: function (c, p) {
    c.strokeStyle = p.color; c.lineWidth = 9;
    circ(c, 0, 0, 34); c.stroke();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      seg(c, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 46, Math.sin(a) * 46, 6, p.color);
      circ(c, Math.cos(a) * 48, Math.sin(a) * 48, 5); c.fillStyle = PALETTE.brass; c.fill();
    }
    circ(c, 0, 0, 11); c.fillStyle = PALETTE.brass; c.fill();
  },
  lifeRing: function (c, p) {
    // thick stroked ring: the hole stays transparent to the backdrop
    c.strokeStyle = PALETTE.cream; c.lineWidth = 17;
    circ(c, 0, 0, 27); c.stroke();
    c.strokeStyle = p.color; c.lineWidth = 17;
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI / 2 + 0.4;
      c.beginPath(); c.arc(0, 0, 27, a - 0.42, a + 0.42); c.stroke();
    }
    c.strokeStyle = 'rgba(20,14,34,0.45)'; c.lineWidth = 2.4;
    circ(c, 0, 0, 35.5); c.stroke();
    circ(c, 0, 0, 18.5); c.stroke();
  },
  curtain: function (c, p) {
    seg(c, -44, -46, 44, -46, 6, PALETTE.brass);
    for (var side = -1; side <= 1; side += 2) {
      c.fillStyle = p.color;
      c.beginPath();
      c.moveTo(side * 42, -44);
      c.quadraticCurveTo(side * 16, -6, side * 30, side < 0 ? 44 : 22);
      c.lineTo(side * 8, side < 0 ? 44 : 22);
      c.quadraticCurveTo(side * 2, -6, side * 10, -44);
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.beginPath();
      c.moveTo(side * 26, -44);
      c.quadraticCurveTo(side * 12, -6, side * 20, 44);
      c.lineTo(side * 14, 44);
      c.quadraticCurveTo(side * 6, -6, side * 16, -44);
      c.closePath(); c.fill();
    }
  },
  shelfJars: function (c, p) {
    c.fillStyle = PALETTE.wood; c.fillRect(-54, 22, 108, 9);
    var cols = [p.color, PALETTE.amber, PALETTE.teal, PALETTE.rose];
    for (var i = 0; i < 4; i++) {
      var x = -40 + i * 27, h = 34 + (i % 2) * 12;
      c.fillStyle = cols[i]; rr(c, x - 11, 22 - h, 22, h, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.32)'; c.fillRect(x - 8, 22 - h + 4, 5, h - 9);
      c.fillStyle = PALETTE.woodDark; c.fillRect(x - 12, 18 - h, 24, 6);
    }
  },
  plate: function (c, p) {
    ell(c, 0, 6, 40, 13); c.fillStyle = PALETTE.cream; c.fill();
    ell(c, 0, 3, 31, 9); c.fillStyle = p.color; c.fill();
    circ(c, -9, -4, 10); c.fillStyle = PALETTE.amber; c.fill();
    circ(c, 10, -6, 8); c.fillStyle = PALETTE.coral; c.fill();
    ell(c, 2, -12, 12, 6); c.fillStyle = PALETTE.mint; c.fill();
  },
  key: function (c, p) {
    c.strokeStyle = p.color; c.lineWidth = 7;
    circ(c, -20, 0, 15); c.stroke();
    seg(c, -6, 0, 38, 0, 7, p.color);
    seg(c, 26, 0, 26, 14, 6, p.color);
    seg(c, 38, 0, 38, 18, 6, p.color);
    circ(c, -20, 0, 5); c.fillStyle = PALETTE.rose; c.fill();
  },
  letter: function (c, p) {
    c.fillStyle = p.color; rr(c, -36, -24, 72, 48, 4); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-36, -24); c.lineTo(0, 6); c.lineTo(36, -24); c.stroke();
    circ(c, 0, 8, 9); c.fillStyle = PALETTE.rose; c.fill();
    c.fillStyle = PALETTE.cream; c.font = 'bold 11px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S', 0, 8);
  },
  umbrella: function (c, p) {
    c.fillStyle = p.color;
    c.beginPath(); c.arc(0, 4, 48, Math.PI, 0);
    for (var i = 0; i < 4; i++) c.arc(36 - i * 24, 4, 12, 0, Math.PI, false);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.beginPath(); c.arc(0, 4, 48, Math.PI, Math.PI * 1.5); c.lineTo(0, 4); c.closePath(); c.fill();
    seg(c, 0, -44, 0, 34, 5, PALETTE.ink);
    c.strokeStyle = PALETTE.ink; c.lineWidth = 5;
    c.beginPath(); c.arc(9, 34, 9, Math.PI, 0, true); c.stroke();
  },
  boot: function (c, p) {
    c.fillStyle = p.color;
    c.beginPath();
    c.moveTo(-16, -36); c.lineTo(12, -36); c.lineTo(12, 8);
    c.quadraticCurveTo(34, 14, 38, 26); c.lineTo(38, 34); c.lineTo(-16, 34);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(-18, 30, 58, 8);
    c.fillStyle = PALETTE.cream; c.fillRect(-16, -36, 28, 8);
  },
  compass: function (c, p) {
    circ(c, 0, 0, 30); c.fillStyle = p.color; c.fill();
    circ(c, 0, 0, 24); c.fillStyle = PALETTE.cream; c.fill();
    tri(c, 0, -20, 6, 0, -6, 0); c.fillStyle = PALETTE.coral; c.fill();
    tri(c, 0, 20, 6, 0, -6, 0); c.fillStyle = PALETTE.teal; c.fill();
    circ(c, 0, 0, 4); c.fillStyle = PALETTE.ink; c.fill();
    c.fillStyle = PALETTE.ink; c.font = 'bold 11px Georgia, serif';
    c.textAlign = 'center'; c.fillText('N', 0, -26 + 4);
  },
  scarf: function (c, p) {
    c.strokeStyle = p.color; c.lineWidth = 15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-30, -30); c.quadraticCurveTo(6, -44, 26, -18);
    c.quadraticCurveTo(38, 6, 18, 30); c.stroke();
    seg(c, 18, 30, 10, 46, 13, p.color);
    c.strokeStyle = PALETTE.cream; c.lineWidth = 4;
    seg(c, -22, -36, -14, -24, 4, PALETTE.cream);
    seg(c, 24, -24, 30, -12, 4, PALETTE.cream);
  },
  mushroom: function (c, p) {
    c.fillStyle = PALETTE.cream; rr(c, -10, -2, 20, 34, 7); c.fill();
    c.fillStyle = p.color;
    c.beginPath(); c.arc(0, -2, 34, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = PALETTE.cream;
    circ(c, -16, -18, 6); c.fill(); circ(c, 8, -26, 7); c.fill(); circ(c, 20, -10, 4.6); c.fill();
  },
  snail: function (c, p) {
    ell(c, 2, 16, 36, 12); c.fillStyle = PALETTE.mint; c.fill();
    circ(c, -8, -6, 24); c.fillStyle = p.color; c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 4;
    c.beginPath(); c.arc(-8, -6, 15, 0.4, Math.PI * 1.7); c.stroke();
    c.beginPath(); c.arc(-8, -6, 7, 0.4, Math.PI * 1.8); c.stroke();
    seg(c, 30, 6, 40, -16, 4, PALETTE.mint);
    seg(c, 22, 4, 26, -18, 4, PALETTE.mint);
    circ(c, 41, -18, 4.4); c.fillStyle = PALETTE.ink; c.fill();
    circ(c, 27, -20, 4.4); c.fill();
  },
  teapot: function (c, p) {
    ell(c, 0, 8, 36, 27); c.fillStyle = p.color; c.fill();
    tri(c, -32, -2, -56, -22, -30, 16); c.fill();
    c.strokeStyle = p.color; c.lineWidth = 8;
    c.beginPath(); c.arc(38, 4, 16, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
    ell(c, 0, -18, 18, 7); c.fillStyle = 'rgba(0,0,0,0.22)'; c.fill();
    circ(c, 0, -26, 6); c.fillStyle = PALETTE.brass; c.fill();
    c.fillStyle = PALETTE.cream; circ(c, -8, 8, 6); c.fill(); circ(c, 12, 14, 5); c.fill();
  },
  violin: function (c, p) {
    c.save(); c.rotate(0.7);
    ell(c, 0, 22, 26, 24); c.fillStyle = p.color; c.fill();
    ell(c, 0, -8, 19, 18); c.fill();
    seg(c, 0, -18, 0, -64, 7, PALETTE.woodDark);
    c.fillStyle = PALETTE.ink; rr(c, -6, -72, 12, 14, 4); c.fill();
    seg(c, -3, -58, -3, 34, 1.8, 'rgba(246,231,200,0.85)');
    seg(c, 3, -58, 3, 34, 1.8, 'rgba(246,231,200,0.85)');
    c.restore();
  }
};

function paintProp(c, prop) {
  var painter = PROP_PAINTERS[prop.painter];
  if (!painter) return;
  c.save();
  c.translate(prop.x, prop.y);
  c.rotate(prop.rot || 0);
  c.scale((prop.scale || 1) * (prop.mirror ? -1 : 1), prop.scale || 1);
  // soft contact shadow under grounded props
  if (prop.shadow) {
    ell(c, 0, 40, 42, 9);
    c.fillStyle = 'rgba(10,6,20,0.30)'; c.fill();
  }
  painter(c, prop);
  c.restore();
}
