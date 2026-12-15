// ui.js — everything around the two pictures: header with the remaining
// counter, bottom bar with clue toast and buttons, the ferry-route menu,
// the clue board, scene-win card and the dawn ending. Drawing only; the
// game state and input live in game.js. Buttons register themselves in
// G.buttons each frame so clicks resolve against what is actually drawn.
'use strict';

var VIEW_W = 1280, VIEW_H = 800;
var PANEL_A = { x: 28, y: 124 };
var PANEL_B = { x: 672, y: 124 };
var PANEL_W = 580, PANEL_H = 550;

function uiFont(size, weight) {
  return (weight || '600') + ' ' + size + 'px Georgia, "Times New Roman", serif';
}
function uiText(c, text, x, y, size, color, align, weight) {
  c.font = uiFont(size, weight);
  c.fillStyle = color;
  c.textAlign = align || 'left';
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
function drawButton(G, c, id, x, y, w, h, label, sub, active) {
  G.buttons.push({ id: id, x: x, y: y, w: w, h: h });
  c.fillStyle = active ? '#e85d75' : 'rgba(246,231,200,0.12)';
  rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = active ? '#ffb454' : 'rgba(246,231,200,0.45)';
  c.lineWidth = 2; rr(c, x, y, w, h, 12); c.stroke();
  uiText(c, label, x + w / 2, y + h / 2 - (sub ? 9 : 0), 19, '#f6e7c8', 'center', '700');
  if (sub) uiText(c, sub, x + w / 2, y + h / 2 + 14, 13, 'rgba(246,231,200,0.75)', 'center', '400');
}
function drawPill(c, x, y, w, h, fill) {
  c.fillStyle = fill; rr(c, x, y, w, h, h / 2); c.fill();
}

function formatTime(frames) {
  var total = Math.floor(frames / 60);
  var m = Math.floor(total / 60), s = total % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// Header: game name, scene title, the big REMAINING counter the hunt is
// judged by, timer, combo multiplier and score.
function drawHeader(G, c) {
  var scene = SCENES[G.sceneIndex];
  uiText(c, 'SECOND LOOK', 30, 34, 30, '#f6e7c8', 'left', '700');
  uiText(c, 'every difference hides a secret', 32, 62, 16, 'rgba(246,231,200,0.7)', 'left', '400');
  uiText(c, (G.sceneIndex + 1) + ' · ' + scene.title, 32, 96, 21, '#ffb454', 'left', '700');

  var remaining = G.tier - G.found.length;
  drawPill(c, VIEW_W / 2 - 150, 18, 300, 64, '#e85d75');
  c.strokeStyle = '#ffb454'; c.lineWidth = 3; rr(c, VIEW_W / 2 - 150, 18, 300, 64, 32); c.stroke();
  uiText(c, remaining + ' REMAINING', VIEW_W / 2, 51, 36, '#fff7e6', 'center', '700');
  // found pips under the counter
  for (var i = 0; i < G.tier; i++) {
    circ(c, VIEW_W / 2 - (G.tier - 1) * 13 + i * 26, 100, 7);
    c.fillStyle = i < G.found.length ? '#9fd8b4' : 'rgba(246,231,200,0.28)';
    c.fill();
  }

  uiText(c, 'TIME ' + formatTime(G.frames), VIEW_W - 30, 34, 24, '#f6e7c8', 'right', '700');
  uiText(c, 'SCORE ' + G.score, VIEW_W - 30, 64, 20, '#ffb454', 'right', '700');
  if (G.combo > 1) {
    drawPill(c, VIEW_W - 168, 82, 138, 34, '#ffb454');
    uiText(c, 'COMBO ×' + G.combo, VIEW_W - 99, 100, 20, '#241a33', 'center', '700');
  } else {
    uiText(c, 'finds in a row build combo', VIEW_W - 30, 98, 14, 'rgba(246,231,200,0.55)', 'right', '400');
  }

  // panel captions: the same place, minutes apart
  drawPill(c, PANEL_A.x + 14, PANEL_A.y + 12, 190, 30, 'rgba(36,26,51,0.82)');
  uiText(c, 'FOUR MINUTES AGO', PANEL_A.x + 109, PANEL_A.y + 28, 15, '#7fb2d9', 'center', '700');
  drawPill(c, PANEL_B.x + PANEL_W - 204, PANEL_B.y + 12, 190, 30, 'rgba(36,26,51,0.82)');
  uiText(c, 'NOW — WHAT CHANGED?', PANEL_B.x + PANEL_W - 109, PANEL_B.y + 28, 15, '#ffb454', 'center', '700');
}

// Bottom bar: the latest clue toast on the left, Hint / Echo Lens / Pause
// buttons on the right, lens charge as pips.
function drawBottomBar(G, c) {
  var y = PANEL_A.y + PANEL_H + 16;
  c.fillStyle = 'rgba(20,14,34,0.72)';
  rr(c, 28, y, 742, 86, 14); c.fill();
  c.strokeStyle = 'rgba(255,180,84,0.5)'; c.lineWidth = 2; rr(c, 28, y, 742, 86, 14); c.stroke();
  uiText(c, 'CLUE', 52, y + 22, 14, '#ffb454', 'left', '700');
  var toast = G.toast || 'Click anything that changed between the two pictures.';
  wrapText(c, toast, 52, y + 50, 700, 20, '#f6e7c8');

  drawButton(G, c, 'hint', 788, y, 140, 86, 'HINT', 'H · −40 pts', G.hintFrames > 0);
  drawButton(G, c, 'lens', 942, y, 196, 86, 'ECHO LENS', 'hold L · ghost view', G.lensOn);
  // lens charge pips inside the button's lower edge
  for (var i = 0; i < 5; i++) {
    circ(c, 978 + i * 26, y + 74, 6);
    c.fillStyle = G.lensCharge > i * 20 ? '#9fd8b4' : 'rgba(246,231,200,0.25)';
    c.fill();
  }
  drawButton(G, c, 'pause', 1152, y, 100, 86, 'II', 'Esc', G.paused);
}

function wrapText(c, text, x, y, maxWidth, size, color) {
  c.font = uiFont(size, '400');
  var words = text.split(' '), line = '', lines = [];
  for (var i = 0; i < words.length; i++) {
    var trial = line ? line + ' ' + words[i] : words[i];
    if (c.measureText(trial).width > maxWidth && line) { lines.push(line); line = words[i]; }
    else line = trial;
  }
  if (line) lines.push(line);
  for (var j = 0; j < Math.min(lines.length, 2); j++) {
    uiText(c, lines[j], x, y + j * (size + 5), size, color, 'left', '400');
  }
  return Math.min(lines.length, 2);
}

// Menu: the ferry route. Six stops as picture cards along a dashed route,
// difficulty tier picker, clue board entry.
function drawMenu(G, c) {
  uiText(c, 'SECOND LOOK', VIEW_W / 2, 84, 64, '#f6e7c8', 'center', '700');
  uiText(c, 'Every difference hides a secret. Wren crossed ahead of you —', VIEW_W / 2, 132, 22, 'rgba(246,231,200,0.85)', 'center', '400');
  uiText(c, 'find what she touched at every stop of the night ferry.', VIEW_W / 2, 162, 22, 'rgba(246,231,200,0.85)', 'center', '400');

  // dashed route line behind the cards
  c.strokeStyle = 'rgba(255,180,84,0.55)'; c.lineWidth = 3; c.setLineDash([10, 9]);
  c.beginPath();
  for (var i = 0; i < 6; i++) {
    var cx = 140 + i * 200, cy = 330 + (i % 2 ? 66 : -6);
    if (i === 0) c.moveTo(cx, cy); else c.quadraticCurveTo(cx - 100, cy + (i % 2 ? -70 : 70), cx, cy);
  }
  c.stroke(); c.setLineDash([]);

  for (var s = 0; s < SCENES.length; s++) {
    var cardX = 140 + s * 200 - 88, cardY = 330 + (s % 2 ? 66 : -6) - 104;
    var unlocked = s <= G.progress.unlocked;
    G.buttons.push({ id: 'scene-' + s, x: cardX, y: cardY, w: 176, h: 208 });
    c.fillStyle = 'rgba(20,14,34,0.85)'; rr(c, cardX, cardY, 176, 208, 14); c.fill();
    c.strokeStyle = unlocked ? '#ffb454' : 'rgba(246,231,200,0.3)';
    c.lineWidth = 2.5; rr(c, cardX, cardY, 176, 208, 14); c.stroke();
    if (G.thumbs && G.thumbs[s]) {
      c.save(); rr(c, cardX + 8, cardY + 8, 160, 118, 9); c.clip();
      c.drawImage(G.thumbs[s], cardX + 8, cardY + 8, 160, 118);
      if (!unlocked) { c.fillStyle = 'rgba(20,14,34,0.72)'; c.fillRect(cardX + 8, cardY + 8, 160, 118); }
      c.restore();
    }
    uiText(c, (s + 1) + '. ' + ['Lantern Pier', 'Ferry Deck', 'Observatory', 'Sleeper Train', 'Lighthouse', 'Greenhouse'][s], cardX + 88, cardY + 146, 16, unlocked ? '#f6e7c8' : 'rgba(246,231,200,0.5)', 'center', '700');
    var stars = G.progress.stars[s] || 0;
    var starText = '';
    for (var st = 0; st < 3; st++) starText += st < stars ? '★' : '☆';
    uiText(c, unlocked ? starText : 'locked', cardX + 88, cardY + 172, 19, '#ffb454', 'center', '700');
    uiText(c, SCENES[s].subtitle, cardX + 88, cardY + 194, 12.5, 'rgba(246,231,200,0.6)', 'center', '400');
  }

  uiText(c, 'DIFFERENCES PER SCENE', VIEW_W / 2 - 300, 636, 16, 'rgba(246,231,200,0.75)', 'center', '700');
  [7, 8, 10].forEach(function (tier, idx) {
    drawButton(G, c, 'tier-' + tier, VIEW_W / 2 - 430 + idx * 96, 656, 84, 56,
      String(tier), tier === 7 ? 'gentle' : (tier === 8 ? 'keen' : 'sharp eyes'), G.tier === tier);
  });
  drawButton(G, c, 'clues', VIEW_W / 2 + 60, 656, 230, 56, 'CLUE BOARD', G.progress.clues.length + ' secrets found', false);
  uiText(c, 'Click a stop to play · H hint · hold L for the Echo Lens · Esc pause', VIEW_W / 2, 756, 16, 'rgba(246,231,200,0.6)', 'center', '400');
}

// Clue board: one card per stop, secrets collected so far written in.
function drawClueBoard(G, c) {
  uiText(c, 'THE CLUE BOARD', VIEW_W / 2, 70, 44, '#f6e7c8', 'center', '700');
  uiText(c, 'what Wren changed, stop by stop', VIEW_W / 2, 112, 20, 'rgba(246,231,200,0.75)', 'center', '400');
  for (var s = 0; s < SCENES.length; s++) {
    var x = 70 + (s % 3) * 395, y = 150 + Math.floor(s / 3) * 252;
    c.fillStyle = 'rgba(20,14,34,0.85)'; rr(c, x, y, 375, 232, 14); c.fill();
    c.strokeStyle = 'rgba(255,180,84,0.55)'; c.lineWidth = 2; rr(c, x, y, 375, 232, 14); c.stroke();
    if (G.thumbs && G.thumbs[s]) {
      c.save(); rr(c, x + 12, y + 12, 120, 88, 8); c.clip();
      c.drawImage(G.thumbs[s], x + 12, y + 12, 120, 88); c.restore();
    }
    uiText(c, (s + 1) + '. ' + SCENES[s].title, x + 146, y + 34, 18, '#ffb454', 'left', '700');
    var foundHere = G.progress.clues.filter(function (id) {
      return SCENES[s].diffs.some(function (d) { return d.id === id; });
    });
    uiText(c, foundHere.length + ' / ' + SCENES[s].diffs.length + ' secrets', x + 146, y + 62, 15, 'rgba(246,231,200,0.7)', 'left', '400');
    var lines = foundHere.slice(0, 3).map(function (id) {
      return SCENES[s].diffs.filter(function (d) { return d.id === id; })[0].clue;
    });
    if (!lines.length) lines = ['Nothing found here yet. Take a second look.'];
    var ly = y + 122;
    lines.forEach(function (line) {
      var used = wrapText(c, '· ' + line, x + 18, ly, 340, 15.5, '#f6e7c8');
      ly += used > 1 ? 44 : 26;
    });
  }
  drawButton(G, c, 'menu', VIEW_W / 2 - 110, 682, 220, 60, 'BACK TO ROUTE', '', false);
}

function drawStars(c, cx, cy, count, size) {
  for (var i = 0; i < 3; i++) {
    var x = cx + (i - 1) * (size * 2.3);
    c.save(); c.translate(x, cy);
    c.beginPath();
    for (var p = 0; p < 10; p++) {
      var r = p % 2 ? size * 0.46 : size;
      var a = -Math.PI / 2 + p * Math.PI / 5;
      if (p === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = i < count ? '#ffb454' : 'rgba(246,231,200,0.22)';
    c.fill();
    c.strokeStyle = 'rgba(20,14,34,0.5)'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
}

// Scene win card over the dimmed panels.
function drawWinCard(G, c) {
  c.fillStyle = 'rgba(16,11,30,0.68)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
  var x = VIEW_W / 2 - 320, y = 150;
  c.fillStyle = '#2b2145'; rr(c, x, y, 640, 500, 20); c.fill();
  c.strokeStyle = '#ffb454'; c.lineWidth = 3; rr(c, x, y, 640, 500, 20); c.stroke();
  uiText(c, 'EVERY SECRET FOUND', VIEW_W / 2, y + 52, 36, '#f6e7c8', 'center', '700');
  uiText(c, SCENES[G.sceneIndex].title, VIEW_W / 2, y + 92, 21, '#ffb454', 'center', '400');
  drawStars(c, VIEW_W / 2, y + 152, G.lastStars, 34);
  uiText(c, 'Score ' + G.score + '   ·   Time ' + formatTime(G.frames) + '   ·   Best combo ×' + G.bestCombo,
    VIEW_W / 2, y + 208, 21, '#f6e7c8', 'center', '600');
  var ly = y + 252;
  G.found.slice(0, 4).forEach(function (diff) {
    wrapText(c, '· ' + diff.clue, x + 48, ly, 545, 17, 'rgba(246,231,200,0.92)');
    ly += 44;
  });
  var isLast = G.sceneIndex === SCENES.length - 1;
  drawButton(G, c, isLast ? 'ending' : 'next', VIEW_W / 2 - 250, y + 424, 240, 58,
    isLast ? 'DAWN →' : 'NEXT STOP →', '', true);
  drawButton(G, c, 'menu', VIEW_W / 2 + 10, y + 424, 240, 58, 'ROUTE MAP', '', false);
}

function drawEnding(G, c) {
  // dawn gradient over the greenhouse thumb, story lines, total score
  var g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#3a2a63'); g.addColorStop(0.55, '#c96a5e'); g.addColorStop(1, '#ffb454');
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
  glowDot(c, VIEW_W / 2, 560, 60, 'rgba(255,220,150,0.9)');
  c.fillStyle = '#fff3d6'; circ(c, VIEW_W / 2, 560, 52); c.fill();
  uiText(c, 'DAWN', VIEW_W / 2, 108, 58, '#fff7e6', 'center', '700');
  var y = 190;
  STORY_ENDING.forEach(function (line) {
    uiText(c, line, VIEW_W / 2, y, 24, '#fff7e6', 'center', '400');
    y += 42;
  });
  var totalStars = G.progress.stars.reduce(function (a, b) { return a + b; }, 0);
  uiText(c, 'Secrets found ' + G.progress.clues.length + ' / 60   ·   Stars ' + totalStars + ' / 18   ·   Score ' + G.score,
    VIEW_W / 2, 452, 22, '#fff7e6', 'center', '700');
  drawButton(G, c, 'menu', VIEW_W / 2 - 130, 640, 260, 62, 'ROUTE MAP', 'play again, sharper', true);
}

function drawPause(G, c) {
  c.fillStyle = 'rgba(16,11,30,0.66)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
  uiText(c, 'PAUSED', VIEW_W / 2, 320, 52, '#f6e7c8', 'center', '700');
  uiText(c, 'the ferry waits for no one — except you, briefly', VIEW_W / 2, 372, 20, 'rgba(246,231,200,0.8)', 'center', '400');
  drawButton(G, c, 'resume', VIEW_W / 2 - 250, 420, 240, 60, 'RESUME', '', true);
  drawButton(G, c, 'menu', VIEW_W / 2 + 10, 420, 240, 60, 'ROUTE MAP', '', false);
}
