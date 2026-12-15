// rng.js — deterministic seeded randomness. The simulation never calls
// Math.random or Date.now: every scene reseeds from its own seed before a
// panel is drawn, so panel A and panel B get byte-identical filler
// (stars, planks, string lights) and only declared differences diverge.
'use strict';

function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next: function () {
      state ^= state << 13; state >>>= 0;
      state ^= state >> 17;
      state ^= state << 5; state >>>= 0;
      return state / 4294967296;
    },
    range: function (lo, hi) { return lo + this.next() * (hi - lo); },
    int: function (lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); },
    pick: function (list) { return list[Math.floor(this.next() * list.length)]; }
  };
}

// Small stable hash so a prop painter can vary itself by prop id alone,
// identically on both panels and across runs.
function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clamp(value, lo, hi) { return value < lo ? lo : (value > hi ? hi : value); }
function lerp(a, b, t) { return a + (b - a) * t; }
