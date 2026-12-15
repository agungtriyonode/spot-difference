// game.js — state, input and the frame loop for SECOND LOOK.
// Screens: menu (ferry route) → play (two panels) → win card → next stop,
// plus clue board and dawn ending. Scoring rewards fast chained finds
// (combo), charges for hints and wrong clicks, and the Echo Lens ghosts
// the opposite panel inside a small circle while its charge lasts — it
// helps you compare, it never marks the difference for you.
'use strict';

var G = {
  screen: 'menu',
  sceneIndex: 0,
  tier: 7,
  panels: null,
  thumbs: null,
  found: [],            // diff objects found this scene
  score: 0,
  frames: 0,            // scene timer, in frames (deterministic clock)
  combo: 1,
  bestCombo: 1,
  lastFindFrame: -9999,
  wrongs: 0,
  hintsUsed: 0,
  toast: '',
  particles: [],
  ripples: [],          // wrong-click ripples {x,y,panel,frame}
  markers: [],          // find bursts {diff, frame}
  hintDiff: null,
  hintFrames: 0,
  lensOn: false,
  lensCharge: 100,
  mouse: { x: 0, y: 0, down: false },
  paused: false,
  frozen: false,        // screenshot staging freezes the clock
  buttons: [],
  lastStars: 0,
  progress: { unlocked: 0, stars: [0, 0, 0, 0, 0, 0], clues: [] }
};

function loadProgress() {
  try {
    var raw = localStorage.getItem('second-look-progress');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.stars) G.progress = parsed;
    }
  } catch (err) { /* private mode: play without saving */ }
}
function saveProgress() {
  try { localStorage.setItem('second-look-progress', JSON.stringify(G.progress)); }
  catch (err) { /* ignore */ }
}

function startScene(index) {
  G.sceneIndex = index;
  G.panels = prerenderScene(SCENES[index], G.tier);
  G.found = [];
  G.frames = 0;
  G.combo = 1; G.bestCombo = 1;
  G.lastFindFrame = -9999;
  G.wrongs = 0; G.hintsUsed = 0;
  G.particles = []; G.ripples = []; G.markers = [];
  G.hintDiff = null; G.hintFrames = 0;
  G.lensOn = false; G.lensCharge = 100;
  G.paused = false;
  G.toast = SCENES[index].subtitle + ' — ' + G.tier + ' things changed. Click what is different.';
  G.screen = 'play';
}

function activeDiffs() {
  return SCENES[G.sceneIndex].diffs.slice(0, G.tier);
}
function remainingDiffs() {
  return activeDiffs().filter(function (d) { return G.found.indexOf(d) === -1; });
}

function burstParticles(x, y, color) {
  var rng = makeRng((x * 31 + y * 17 + G.frames) >>> 0);
  for (var i = 0; i < 22; i++) {
    var a = rng.range(0, Math.PI * 2), speed = rng.range(0.8, 3.4);
    G.particles.push({
      x: x, y: y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 1.1,
      life: 0, maxLife: rng.int(26, 46), color: i % 3 ? color : '#f6e7c8', r: rng.range(2, 4.4)
    });
  }
}

function registerFind(diff, panelX, panelY) {
  G.found.push(diff);
  var chained = G.frames - G.lastFindFrame <= 360;
  G.combo = chained ? Math.min(G.combo + 1, 5) : 1;
  G.bestCombo = Math.max(G.bestCombo, G.combo);
  G.lastFindFrame = G.frames;
  G.score += 100 * G.combo;
  G.toast = diff.clue;
  G.markers.push({ diff: diff, frame: G.frames });
  burstParticles(panelX + diff.hit.x, panelY + diff.hit.y, '#9fd8b4');
  if (G.progress.clues.indexOf(diff.id) === -1) G.progress.clues.push(diff.id);
  Sound.found(G.combo);
  if (G.found.length >= G.tier) finishScene();
}

function finishScene() {
  var seconds = G.frames / 60;
  var timeBonus = Math.max(0, Math.round(600 - seconds * 2));
  G.score += timeBonus;
  var rating = G.wrongs + G.hintsUsed * 2;
  G.lastStars = rating <= 1 ? 3 : (rating <= 5 ? 2 : 1);
  var idx = G.sceneIndex;
  G.progress.stars[idx] = Math.max(G.progress.stars[idx] || 0, G.lastStars);
  G.progress.unlocked = Math.max(G.progress.unlocked, Math.min(idx + 1, SCENES.length - 1));
  saveProgress();
  G.screen = 'win';
  Sound.win();
}

function registerWrong(x, y, panel) {
  G.wrongs++;
  G.combo = 1;
  G.score = Math.max(0, G.score - 25);
  G.frames += 300; // five-second penalty, visible on the clock
  G.ripples.push({ x: x, y: y, panel: panel, frame: G.frames });
  G.toast = 'Nothing changed there. −25 pts, +5 seconds.';
  Sound.wrong();
}

function useHint() {
  var left = remainingDiffs();
  if (!left.length || G.screen !== 'play') return;
  G.hintDiff = left[0];
  G.hintFrames = 150;
  G.hintsUsed++;
  G.score = Math.max(0, G.score - 40);
  G.toast = 'Hint: look in the pulsing quarter of the picture.';
  Sound.hint();
}

function panelAt(mx, my) {
  if (mx >= PANEL_A.x && mx < PANEL_A.x + PANEL_W && my >= PANEL_A.y && my < PANEL_A.y + PANEL_H) {
    return { origin: PANEL_A, name: 'A', localX: mx - PANEL_A.x, localY: my - PANEL_A.y };
  }
  if (mx >= PANEL_B.x && mx < PANEL_B.x + PANEL_W && my >= PANEL_B.y && my < PANEL_B.y + PANEL_H) {
    return { origin: PANEL_B, name: 'B', localX: mx - PANEL_B.x, localY: my - PANEL_B.y };
  }
  return null;
}

// A click finds a diff only inside one of its declared hit circles, at
// the declared radius exactly (the validator's 16px glow margin is for
// the pixel proof, never for clicks). A swap declares one tight circle
// per recoloured prop, so the unchanged wall between them stays wrong.
function diffClicked(diff, localX, localY) {
  var hits = diff.hits || [diff.hit];
  for (var i = 0; i < hits.length; i++) {
    var dx = localX - hits[i].x, dy = localY - hits[i].y;
    if (dx * dx + dy * dy <= hits[i].r * hits[i].r) return true;
  }
  return false;
}

function clickPanel(mx, my) {
  var hit = panelAt(mx, my);
  if (!hit) return;
  var left = remainingDiffs();
  for (var i = 0; i < left.length; i++) {
    if (diffClicked(left[i], hit.localX, hit.localY)) {
      registerFind(left[i], hit.origin.x, hit.origin.y);
      return;
    }
  }
  // clicking an already-found difference is not a mistake
  for (var j = 0; j < G.found.length; j++) {
    if (diffClicked(G.found[j], hit.localX, hit.localY)) return;
  }
  registerWrong(hit.localX, hit.localY, hit.name);
}

function pressButton(id) {
  if (id.indexOf('scene-') === 0) {
    var idx = Number(id.slice(6));
    if (idx <= G.progress.unlocked) startScene(idx);
  } else if (id.indexOf('tier-') === 0) {
    G.tier = Number(id.slice(5));
  } else if (id === 'clues') G.screen = 'clues';
  else if (id === 'menu') { G.screen = 'menu'; G.paused = false; }
  else if (id === 'hint') useHint();
  else if (id === 'lens') toggleLens();
  else if (id === 'pause') G.paused = true;
  else if (id === 'resume') G.paused = false;
  else if (id === 'next') startScene(Math.min(G.sceneIndex + 1, SCENES.length - 1));
  else if (id === 'ending') G.screen = 'ending';
}

function toggleLens() {
  if (G.screen !== 'play') return;
  if (!G.lensOn && G.lensCharge <= 2) { G.toast = 'The Echo Lens is spent for this scene.'; return; }
  G.lensOn = !G.lensOn;
  if (G.lensOn) Sound.lens();
}

// ------------------------------------------------------------- frame drawing
function drawMarker(c, x, y, r, age) {
  var pop = age < 14 ? 0.6 + 0.4 * (age / 14) : 1;
  var wobble = 1 + Math.sin(age * 0.16) * 0.03;
  var radius = Math.min(r * 0.62, 56) * pop * wobble;
  c.strokeStyle = 'rgba(20,14,34,0.75)'; c.lineWidth = 7;
  circ(c, x, y, radius); c.stroke();
  c.strokeStyle = '#9fd8b4'; c.lineWidth = 4.5;
  circ(c, x, y, radius); c.stroke();
  // check tick at the top of the ring
  c.fillStyle = '#9fd8b4'; circ(c, x + radius * 0.72, y - radius * 0.72, 11); c.fill();
  seg(c, x + radius * 0.72 - 5, y - radius * 0.72, x + radius * 0.72 - 1, y - radius * 0.72 + 4.4, 3, '#241a33');
  seg(c, x + radius * 0.72 - 1, y - radius * 0.72 + 4.4, x + radius * 0.72 + 5.6, y - radius * 0.72 - 4.6, 3, '#241a33');
}

function drawPlay(G, c) {
  if (!G.panels) G.panels = prerenderScene(SCENES[G.sceneIndex], G.tier);
  // panel shadows, then the prerendered pictures
  [PANEL_A, PANEL_B].forEach(function (origin) {
    c.fillStyle = 'rgba(8,5,18,0.55)';
    rr(c, origin.x + 6, origin.y + 10, PANEL_W, PANEL_H, 8); c.fill();
  });
  c.drawImage(G.panels.a, PANEL_A.x, PANEL_A.y);
  c.drawImage(G.panels.b, PANEL_B.x, PANEL_B.y);

  // hint: pulse the quarter of each panel that holds the hinted diff
  if (G.hintFrames > 0 && G.hintDiff) {
    var hx = G.hintDiff.hit.x < PANEL_W / 2 ? 0 : PANEL_W / 2;
    var hy = G.hintDiff.hit.y < PANEL_H / 2 ? 0 : PANEL_H / 2;
    var alpha = 0.16 + 0.14 * Math.sin(G.frames * 0.22);
    [PANEL_A, PANEL_B].forEach(function (origin) {
      c.fillStyle = 'rgba(255,180,84,' + alpha.toFixed(3) + ')';
      c.fillRect(origin.x + hx, origin.y + hy, PANEL_W / 2, PANEL_H / 2);
      c.strokeStyle = 'rgba(255,180,84,0.85)'; c.lineWidth = 3;
      c.strokeRect(origin.x + hx + 2, origin.y + hy + 2, PANEL_W / 2 - 4, PANEL_H / 2 - 4);
    });
  }

  // Echo Lens: ghost of the opposite panel inside a circle at the cursor
  if (G.lensOn) {
    var spot = panelAt(G.mouse.x, G.mouse.y);
    if (spot) {
      var ghost = spot.name === 'A' ? G.panels.b : G.panels.a;
      var other = spot.name === 'A' ? PANEL_B : PANEL_A;
      c.save();
      circ(c, G.mouse.x, G.mouse.y, 96); c.clip();
      c.globalAlpha = 0.62;
      c.drawImage(ghost,
        spot.localX - 96, spot.localY - 96, 192, 192,
        G.mouse.x - 96, G.mouse.y - 96, 192, 192);
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(159,216,180,0.16)';
      c.fillRect(G.mouse.x - 96, G.mouse.y - 96, 192, 192);
      c.restore();
      c.strokeStyle = '#9fd8b4'; c.lineWidth = 3.5;
      circ(c, G.mouse.x, G.mouse.y, 96); c.stroke();
      c.strokeStyle = 'rgba(246,231,200,0.8)'; c.lineWidth = 2;
      circ(c, other.x + spot.localX, other.y + spot.localY, 96); c.stroke();
      uiText(c, 'ECHO', G.mouse.x, G.mouse.y - 112, 15, '#9fd8b4', 'center', '700');
    }
  }

  // found markers on both panels — one ring per declared hit circle,
  // so a found swap rings both recoloured props
  G.found.forEach(function (diff) {
    var marker = G.markers.filter(function (m) { return m.diff === diff; })[0];
    var age = marker ? G.frames - marker.frame : 999;
    (diff.hits || [diff.hit]).forEach(function (hit) {
      drawMarker(c, PANEL_A.x + hit.x, PANEL_A.y + hit.y, hit.r, age);
      drawMarker(c, PANEL_B.x + hit.x, PANEL_B.y + hit.y, hit.r, age);
    });
  });

  // wrong-click ripples
  G.ripples.forEach(function (ripple) {
    var age = G.frames - ripple.frame;
    if (age > 42) return;
    var origin = ripple.panel === 'A' ? PANEL_A : PANEL_B;
    var x = origin.x + ripple.x, y = origin.y + ripple.y;
    c.strokeStyle = 'rgba(232,93,117,' + (1 - age / 42).toFixed(3) + ')';
    c.lineWidth = 4;
    circ(c, x, y, 12 + age * 1.15); c.stroke();
    seg(c, x - 9, y - 9, x + 9, y + 9, 4, 'rgba(232,93,117,0.95)');
    seg(c, x + 9, y - 9, x - 9, y + 9, 4, 'rgba(232,93,117,0.95)');
  });

  // find particles
  G.particles.forEach(function (p) {
    c.globalAlpha = 1 - p.life / p.maxLife;
    c.fillStyle = p.color;
    circ(c, p.x, p.y, p.r); c.fill();
  });
  c.globalAlpha = 1;

  drawHeader(G, c);
  drawBottomBar(G, c);
}

function drawBackground(c) {
  var g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241d47'); g.addColorStop(0.6, '#33254e'); g.addColorStop(1, '#1b1530');
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
  var rng = makeRng(777);
  for (var i = 0; i < 130; i++) {
    c.fillStyle = 'rgba(255,243,214,' + rng.range(0.12, 0.6).toFixed(2) + ')';
    circ(c, rng.range(0, VIEW_W), rng.range(0, VIEW_H * 0.7), rng.range(0.7, 1.9)); c.fill();
  }
}

function drawFrame(c) {
  G.buttons = [];
  drawBackground(c);
  if (G.screen === 'menu') drawMenu(G, c);
  else if (G.screen === 'clues') drawClueBoard(G, c);
  else if (G.screen === 'ending') drawEnding(G, c);
  else {
    drawPlay(G, c);
    if (G.screen === 'win') drawWinCard(G, c);
    if (G.paused) drawPause(G, c);
  }
}

function stepGame() {
  if (G.frozen) return;
  if (G.screen === 'play' && !G.paused) {
    G.frames++;
    if (G.hintFrames > 0) G.hintFrames--;
    if (G.lensOn) {
      G.lensCharge = Math.max(0, G.lensCharge - 0.34);
      if (G.lensCharge <= 0) { G.lensOn = false; G.toast = 'The Echo Lens fades. Its charge is spent.'; }
    }
    if (G.frames - G.lastFindFrame > 360 && G.combo > 1) G.combo = 1;
  }
  G.particles = G.particles.filter(function (p) {
    p.life++; p.x += p.vx; p.y += p.vy; p.vy += 0.06;
    return p.life < p.maxLife;
  });
  G.ripples = G.ripples.filter(function (r) { return G.frames - r.frame <= 60; });
}

// --------------------------------------------------------------------- input
function initGame() {
  var canvas = document.getElementById('game-canvas');
  var c = canvas.getContext('2d');
  loadProgress();
  G.thumbs = SCENES.map(function (scene) {
    var thumb = makePanelCanvas(scene);
    drawPanel(thumb, scene, scene.props);
    return thumb;
  });

  function toGameCoords(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * VIEW_W / rect.width,
      y: (event.clientY - rect.top) * VIEW_H / rect.height
    };
  }
  canvas.addEventListener('mousemove', function (event) {
    var pos = toGameCoords(event);
    G.mouse.x = pos.x; G.mouse.y = pos.y;
  });
  canvas.addEventListener('mousedown', function (event) {
    Sound.ensure();
    var pos = toGameCoords(event);
    G.mouse.x = pos.x; G.mouse.y = pos.y; G.mouse.down = true;
    for (var i = G.buttons.length - 1; i >= 0; i--) {
      var b = G.buttons[i];
      if (pos.x >= b.x && pos.x < b.x + b.w && pos.y >= b.y && pos.y < b.y + b.h) {
        pressButton(b.id);
        return;
      }
    }
    if (G.screen === 'play' && !G.paused) clickPanel(pos.x, pos.y);
  });
  window.addEventListener('mouseup', function () { G.mouse.down = false; });
  window.addEventListener('keydown', function (event) {
    Sound.ensure();
    var key = event.key.toLowerCase();
    if (key === 'escape') {
      if (G.screen === 'play') G.paused = !G.paused;
      else G.screen = 'menu';
    } else if (key === 'h') useHint();
    else if (key === 'l' && !event.repeat) toggleLens();
    else if (G.screen === 'menu' && key >= '1' && key <= '6') {
      var idx = Number(key) - 1;
      if (idx <= G.progress.unlocked) startScene(idx);
    } else if (key === 'c' && G.screen === 'menu') G.screen = 'clues';
  });

  function loop() {
    stepGame();
    drawFrame(c);
    if (!window.__ready) window.__ready = true;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return { canvas: canvas, ctx: c };
}

var GameView = null;
document.addEventListener('DOMContentLoaded', function () {
  GameView = initGame();
  if (window.applyShotStaging) window.applyShotStaging();
});
