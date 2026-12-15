// render.js — turns scene data into two panel pictures.
// Panel A: backdrop + props as listed. Panel B: the same, with the active
// differences applied as prop overrides (remove / add / recolor / move /
// scale / mirror / count / swap). Both panels are prerendered once per
// scene to offscreen canvases; the game loop only composites them with
// markers and effects, so a frame is cheap and the pictures never shimmer.
// The backdrop rng is reseeded before each panel: filler is identical and
// only declared differences can diverge — validateScene proves it in pixels.
'use strict';

function cloneProp(prop) {
  var copy = {};
  for (var k in prop) copy[k] = prop[k];
  return copy;
}

// The prop list panel B should draw, given how many diffs are active.
function propsForPanelB(scene, activeCount) {
  var byId = {};
  var list = scene.props.map(function (prop) {
    var copy = cloneProp(prop);
    byId[copy.id] = copy;
    return copy;
  });
  for (var i = 0; i < activeCount && i < scene.diffs.length; i++) {
    var diff = scene.diffs[i];
    var target = diff.propId ? byId[diff.propId] : null;
    if (diff.op === 'remove' && target) {
      list.splice(list.indexOf(target), 1);
      delete byId[diff.propId];
    } else if (diff.op === 'add' && diff.params.prop) {
      var added = cloneProp(diff.params.prop);
      list.push(added); byId[added.id] = added;
    } else if (diff.op === 'count' && diff.params.extra) {
      var extra = cloneProp(diff.params.extra);
      list.push(extra); byId[extra.id] = extra;
    } else if (target && diff.op === 'recolor') {
      target.color = diff.params.color;
    } else if (target && diff.op === 'move') {
      target.x += diff.params.dx; target.y += diff.params.dy;
    } else if (target && diff.op === 'scale') {
      target.scale *= diff.params.factor;
    } else if (target && diff.op === 'mirror') {
      target.mirror = !target.mirror;
    } else if (target && diff.op === 'swap') {
      var other = byId[diff.params.otherId];
      if (other) {
        var held = target.color;
        target.color = other.color;
        other.color = held;
      }
    }
  }
  return list;
}

function drawPanel(canvas, scene, props) {
  var c = canvas.getContext('2d');
  c.clearRect(0, 0, scene.w, scene.h);
  drawBackdrop(c, scene, makeRng(scene.seed));
  var ordered = props.slice().sort(function (a, b) { return (a.layer || 2) - (b.layer || 2); });
  for (var i = 0; i < ordered.length; i++) paintProp(c, ordered[i]);
  // panel frame: a warm inner edge so the two pictures read as prints
  c.strokeStyle = 'rgba(246,231,200,0.5)'; c.lineWidth = 3;
  c.strokeRect(1.5, 1.5, scene.w - 3, scene.h - 3);
  c.strokeStyle = 'rgba(20,14,34,0.65)'; c.lineWidth = 6;
  c.strokeRect(3, 3, scene.w - 6, scene.h - 6);
}

function makePanelCanvas(scene) {
  var canvas = document.createElement('canvas');
  canvas.width = scene.w; canvas.height = scene.h;
  return canvas;
}

// Prerender both panels for a scene at a difficulty tier (7, 8 or 10).
function prerenderScene(scene, tier) {
  var panelA = makePanelCanvas(scene);
  var panelB = makePanelCanvas(scene);
  drawPanel(panelA, scene, scene.props);
  drawPanel(panelB, scene, propsForPanelB(scene, tier));
  return { a: panelA, b: panelB, tier: tier };
}

// Pixel proof for one scene: with zero diffs the panels must be identical;
// with all diffs active, every changed pixel must lie inside one of the
// diff's declared hit circles (diff.hits — a swap declares one tight
// circle per recoloured prop), expanded by a fixed 16px margin that
// absorbs glow/antialiasing spill around the painted change. The 16px
// margin applies to this pixel proof only; click detection in game.js
// uses the declared radius exactly, with no margin. Every diff must also
// change at least 220 pixels (counted once per diff, however many of its
// circles a pixel falls in) so it is fair to hunt.
function validateScene(scene) {
  var zero = prerenderScene(scene, 0);
  var full = prerenderScene(scene, scene.diffs.length);
  var w = scene.w, h = scene.h;
  function pixels(canvas) {
    return canvas.getContext('2d').getImageData(0, 0, w, h).data;
  }
  var za = pixels(zero.a), zb = pixels(zero.b);
  var zeroDiffPixels = 0;
  for (var i = 0; i < za.length; i += 4) {
    if (za[i] !== zb[i] || za[i + 1] !== zb[i + 1] || za[i + 2] !== zb[i + 2]) zeroDiffPixels++;
  }
  var fa = pixels(full.a), fb = pixels(full.b);
  var perDiff = scene.diffs.map(function () { return 0; });
  var outsidePixels = 0, changedPixels = 0;
  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      var idx = (y * w + x) * 4;
      var delta = Math.abs(fa[idx] - fb[idx]) + Math.abs(fa[idx + 1] - fb[idx + 1]) + Math.abs(fa[idx + 2] - fb[idx + 2]);
      if (delta < 24) continue;
      changedPixels++;
      var inside = false;
      for (var d = 0; d < scene.diffs.length; d++) {
        var hits = scene.diffs[d].hits || [scene.diffs[d].hit];
        for (var k = 0; k < hits.length; k++) {
          var dx = x - hits[k].x, dy = y - hits[k].y, r = hits[k].r + 16; // 16px glow margin, proof only
          if (dx * dx + dy * dy <= r * r) { inside = true; perDiff[d]++; break; }
        }
      }
      if (!inside) outsidePixels++;
    }
  }
  var weakDiffs = [];
  scene.diffs.forEach(function (diff, d) {
    if (perDiff[d] < 220) weakDiffs.push(diff.id + ':' + perDiff[d]);
  });
  return {
    scene: scene.id,
    zeroDiffPixels: zeroDiffPixels,
    changedPixels: changedPixels,
    outsidePixels: outsidePixels,
    perDiff: perDiff,
    weakDiffs: weakDiffs,
    ok: zeroDiffPixels === 0 && outsidePixels === 0 && weakDiffs.length === 0
  };
}

function validateAllScenes() {
  return SCENES.map(validateScene);
}
