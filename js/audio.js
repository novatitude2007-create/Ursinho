(function (global) {
  'use strict';

  var Ursinho = (global.UrsinhoGame = global.UrsinhoGame || {});

  function SoundEngine() {
    this.ctx = null;
    this.unlocked = false;
  }

  SoundEngine.prototype._ensureContext = function () {
    if (this.ctx) {
      return this.ctx;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    try {
      this.ctx = new AudioCtx();
    } catch (e) {
      this.ctx = null;
    }
    return this.ctx;
  };

  SoundEngine.prototype.unlock = function () {
    var ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    if (!this.unlocked && ctx.state === 'running') {
      this.unlocked = true;
    }
  };

  SoundEngine.prototype._playTone = function (freqStart, freqEnd, duration, type, volume, delay) {
    var ctx = this._ensureContext();
    if (!ctx || ctx.state === 'suspended') {
      return;
    }

    var startTime = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  };

  // Happy "Nhac!" bite + bright chime when the bear eats an apple
  SoundEngine.prototype.playEat = function () {
    this.unlock();
    // Soft playful "nhac" pop
    this._playTone(280, 520, 0.08, 'triangle', 0.22, 0);
    // Cheerful bell chime
    this._playTone(587.33, 587.33, 0.14, 'sine', 0.2, 0.05); // D5
    this._playTone(880.0, 880.0, 0.22, 'sine', 0.22, 0.11);  // A5
  };

  // Gentle soft "plop" when an apple lands on the grass (never harsh)
  SoundEngine.prototype.playPlop = function () {
    this.unlock();
    this._playTone(340, 145, 0.13, 'sine', 0.12, 0);
  };

  // Joyful melody when the honey pot fills up (every 10 apples)
  SoundEngine.prototype.playPotFull = function () {
    this.unlock();
    var notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    for (var i = 0; i < notes.length; i++) {
      this._playTone(notes[i], notes[i], 0.24, 'triangle', 0.22, i * 0.09);
    }
  };

  Ursinho.SoundEngine = SoundEngine;
})(window);
