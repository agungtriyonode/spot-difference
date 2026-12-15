// audio.js — synthesized WebAudio only: a bright chime on a find, a low
// thud on a wrong click, a soft tick for the lens, and a thin night
// ambience (filtered noise like distant water). Nothing starts until the
// first user gesture, per browser rules; screenshot staging stays silent.
'use strict';

var Sound = {
  ctx: null,
  master: null,
  ensure: function () {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startAmbience();
  },
  tone: function (freq, dur, type, gain, slideTo) {
    if (!this.ctx) return;
    var t = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var env = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    env.gain.setValueAtTime(gain || 0.2, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env); env.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  },
  found: function (combo) {
    var base = 660 * Math.pow(1.059, Math.min(combo, 8));
    this.tone(base, 0.22, 'sine', 0.26);
    this.tone(base * 1.5, 0.3, 'sine', 0.18);
    this.tone(base * 2, 0.36, 'triangle', 0.1);
  },
  wrong: function () { this.tone(130, 0.2, 'sine', 0.3, 72); },
  hint: function () { this.tone(880, 0.14, 'triangle', 0.14, 1174); },
  lens: function () { this.tone(392, 0.3, 'sine', 0.1, 587); },
  win: function () {
    var notes = [523, 659, 784, 1046];
    for (var i = 0; i < notes.length; i++) {
      (function (self, freq, delay) {
        setTimeout(function () { self.tone(freq, 0.42, 'triangle', 0.2); }, delay);
      })(this, notes[i], i * 130);
    }
  },
  startAmbience: function () {
    // two seconds of looped brown-ish noise through a slow-breathing
    // lowpass: harbour water against a hull, kept very quiet.
    var len = this.ctx.sampleRate * 2;
    var buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    var noiseRng = makeRng(4242);
    for (var i = 0; i < len; i++) {
      var white = noiseRng.next() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    var source = this.ctx.createBufferSource();
    source.buffer = buffer; source.loop = true;
    var filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    var gain = this.ctx.createGain(); gain.gain.value = 0.045;
    var lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.09;
    var lfoGain = this.ctx.createGain(); lfoGain.gain.value = 130;
    lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
    source.connect(filter); filter.connect(gain); gain.connect(this.master);
    source.start(); lfo.start();
  }
};
