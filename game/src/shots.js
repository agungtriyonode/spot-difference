// shots.js — deterministic staging for screenshots and validation.
// ?shot=cover|hard|clues|win puts the game in a fixed, readable state
// (frozen clock, chosen finds, staged lens/ripple) so the maker's
// screenshots are real renders of the game's own code, identical on
// every run. ?validate=1 runs the pixel proof from render.js and shows
// the result. Normal play never touches this file's paths.
'use strict';

function stageFound(sceneIndex, tier, foundCount, frames, score, combo) {
  G.tier = tier;
  startScene(sceneIndex);
  G.frozen = true;
  G.frames = frames;
  G.score = score;
  G.combo = combo;
  G.bestCombo = Math.max(combo, 3);
  G.lastFindFrame = frames - 40;
  var diffs = SCENES[sceneIndex].diffs.slice(0, tier);
  for (var i = 0; i < foundCount; i++) {
    G.found.push(diffs[i]);
    G.markers.push({ diff: diffs[i], frame: frames - 90 });
  }
  if (foundCount > 0) G.toast = diffs[foundCount - 1].clue;
}

window.applyShotStaging = function () {
  var params = new URLSearchParams(window.location.search);

  if (params.get('validate') === '1') {
    var results = validateAllScenes();
    window.__validate = results;
    var lines = results.map(function (r) {
      return r.scene + ': zero=' + r.zeroDiffPixels + ' changed=' + r.changedPixels +
        ' outside=' + r.outsidePixels + ' weak=[' + r.weakDiffs.join(',') + '] ' +
        (r.ok ? 'OK' : 'FAIL');
    });
    document.title = 'VALIDATE ' + (results.every(function (r) { return r.ok; }) ? 'ALL OK' : 'FAIL');
    var pre = document.createElement('pre');
    pre.id = 'validate-output';
    pre.textContent = lines.join('\n');
    pre.style.cssText = 'position:fixed;left:12px;top:12px;z-index:9;background:#14101f;' +
      'color:#9fd8b4;font:16px monospace;padding:14px;border:2px solid #9fd8b4';
    document.body.appendChild(pre);
    console.log(lines.join('\n'));
    return;
  }

  var shot = params.get('shot');
  if (!shot) return;

  if (shot === 'cover') {
    // scene 1, gentle tier, three found, four remaining, combo live
    stageFound(0, 7, 3, 60 * 83, 640, 3);
  } else if (shot === 'hard') {
    // observatory, sharp-eyes tier, five found, Echo Lens ghosting panel B,
    // one wrong-click ripple still fading on panel A
    stageFound(2, 10, 5, 60 * 146, 1180, 2);
    G.lensOn = true;
    G.lensCharge = 62;
    G.mouse.x = PANEL_B.x + 168;
    G.mouse.y = PANEL_B.y + 438;
    G.ripples.push({ x: 150, y: 250, panel: 'A', frame: G.frames - 16 });
    G.toast = 'Echo Lens: the ghost of four minutes ago, inside the ring.';
  } else if (shot === 'clues') {
    G.progress.unlocked = 5;
    G.progress.stars = [3, 2, 2, 0, 0, 0];
    G.progress.clues = [];
    [0, 1, 2].forEach(function (sceneIdx) {
      SCENES[sceneIdx].diffs.slice(0, 4).forEach(function (d) {
        G.progress.clues.push(d.id);
      });
    });
    G.screen = 'clues';
    G.frozen = true;
  } else if (shot === 'win') {
    // final scene complete: win card with stars, score and secrets
    stageFound(5, 7, 7, 60 * 118, 1740, 4);
    G.progress.unlocked = 5;
    G.progress.stars = [3, 2, 3, 2, 3, 3];
    G.progress.clues = [];
    SCENES.forEach(function (scene) {
      scene.diffs.slice(0, 7).forEach(function (d) { G.progress.clues.push(d.id); });
    });
    G.lastStars = 3;
    G.bestCombo = 5;
    G.screen = 'win';
  } else if (shot === 'menu') {
    G.progress.unlocked = 5;
    G.progress.stars = [3, 2, 0, 0, 0, 0];
    G.screen = 'menu';
    G.frozen = true;
  }
};
