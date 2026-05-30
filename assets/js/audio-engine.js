/**
 * Procedural audio — battle themes & region ambience via Web Audio API
 */
window.RegionExplorer = window.RegionExplorer || {};

window.RegionExplorer.AudioEngine = (function () {
  let ctx = null;
  let masterGain = null;
  let currentNodes = [];
  let ambienceNodes = [];
  let analyser = null;

  function getContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.35;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);
    }
    return ctx;
  }

  async function ensureContext() {
    const c = getContext();
    if (c.state === 'suspended') await c.resume();
    return c;
  }

  function stopAll() {
    currentNodes.forEach((n) => {
      try {
        if (n.stop) n.stop();
        if (n.disconnect) n.disconnect();
      } catch (_) { /* already stopped */ }
    });
    currentNodes = [];
  }

  function stopAmbience() {
    ambienceNodes.forEach((n) => {
      try {
        if (n.stop) n.stop();
        if (n.disconnect) n.disconnect();
      } catch (_) { /* noop */ }
    });
    ambienceNodes = [];
  }

  async function playTone(freq, start, duration, type = 'sine', gain = 0.08) {
    const c = await ensureContext();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.1);
    currentNodes.push(osc, g);
    return osc;
  }

  const THEMES = {
    eon: { name: 'Eon Flute Melodies', bpm: 72, scale: [261.63, 293.66, 329.63, 392, 440, 523.25], mood: 'ethereal' },
    cynthia: { name: 'Cynthia Encounter', bpm: 96, scale: [146.83, 174.61, 196, 220, 261.63, 293.66], mood: 'dramatic' },
    ghetsis: { name: 'Ghetsis Theme', bpm: 88, scale: [110, 130.81, 146.83, 164.81, 196, 220], mood: 'dark' },
    red: { name: "Red's Theme", bpm: 100, scale: [196, 220, 246.94, 261.63, 293.66, 329.63], mood: 'heroic' },
  };

  async function playTheme(themeId) {
    stopAll();
    const theme = THEMES[themeId] || THEMES.eon;
    const c = await ensureContext();
    const now = c.currentTime;
    const beat = 60 / theme.bpm;
    const scale = theme.scale;
    let t = now;

    for (let bar = 0; bar < 16; bar++) {
      for (let i = 0; i < 4; i++) {
        const note = scale[(bar + i) % scale.length];
        const wave = theme.mood === 'dark' ? 'square' : theme.mood === 'ethereal' ? 'sine' : 'triangle';
        playTone(note, t, beat * 0.85, wave, theme.mood === 'dark' ? 0.05 : 0.07);
        if (i % 2 === 0) playTone(note / 2, t, beat * 0.9, 'sine', 0.04);
        t += beat;
      }
    }

    const loopOsc = c.createOscillator();
    const loopGain = c.createGain();
    loopOsc.type = 'sine';
    loopOsc.frequency.value = scale[0] / 2;
    loopGain.gain.value = 0.03;
    loopOsc.connect(loopGain);
    loopGain.connect(masterGain);
    loopOsc.start(now);
    currentNodes.push(loopOsc, loopGain);

    return theme;
  }

  const AMBIENCE = {
    forest: { filter: 800, noiseGain: 0.04, tone: 220 },
    ocean: { filter: 400, noiseGain: 0.06, tone: 180 },
    mountain: { filter: 1200, noiseGain: 0.03, tone: 140 },
    rain: { filter: 600, noiseGain: 0.07, tone: 200 },
  };

  async function playAmbience(type) {
    stopAmbience();
    const cfg = AMBIENCE[type] || AMBIENCE.forest;
    const c = await ensureContext();
    const bufferSize = 2 * c.sampleRate;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = c.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cfg.filter;
    const g = c.createGain();
    g.gain.value = cfg.noiseGain;
    noise.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    noise.start();

    const tone = c.createOscillator();
    const tg = c.createGain();
    tone.type = 'sine';
    tone.frequency.value = cfg.tone;
    tg.gain.value = 0.015;
    tone.connect(tg);
    tg.connect(masterGain);
    tone.start();

    ambienceNodes.push(noise, filter, g, tone, tg);
    return type;
  }

  function getAnalyser() {
    getContext();
    return analyser;
  }

  return {
    playTheme,
    playAmbience,
    playTone,
    stopAll,
    stopAmbience,
    getAnalyser,
    getContext,
    ensureContext,
    THEMES,
    AMBIENCE,
  };
})();
