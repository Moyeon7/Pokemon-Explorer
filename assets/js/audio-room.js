/**
 * Audio Experience Room — procedural themes, PokéAPI cries, ambience, floating player
 */
(function () {
  'use strict';

  const Engine = window.RegionExplorer.AudioEngine;
  const API = window.RegionExplorer.PokeAPI;
  const toast = window.RegionExplorer.toast;

  const CRY_MAP = {
    'pikachu-cry.mp3': 'pikachu',
    'mew-cry.mp3': 'mew',
    'charizard-cry.mp3': 'charizard',
    'darkrai-cry.mp3': 'darkrai',
  };

  const THEME_MAP = {
    'eon-flute-melodies.mp3': 'eon',
    'cynthia-encounter.mp3': 'cynthia',
    'ghetsis-theme.mp3': 'ghetsis',
    'reds-theme.mp3': 'red',
  };

  const AMBIENCE_MAP = ['forest', 'ocean', 'mountain', 'rain'];

  let isPlaying = false;
  let useProcedural = true;
  let mainAudio = null;
  let playlist = [];

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function setPlayingUI(playing) {
    isPlaying = playing;
    const icon = document.querySelector('#mainPlayBtn .material-symbols-outlined');
    const floatIcon = document.querySelector('.fixed.bottom-8 .material-symbols-outlined[style*="FILL"]');
    if (icon) icon.textContent = playing ? 'pause' : 'play_arrow';
    if (floatIcon) floatIcon.textContent = playing ? 'pause' : 'play_arrow';

    const eq = document.querySelector('.flex.items-end.gap-1.h-12');
    if (eq) eq.classList.toggle('equalizer-active', playing);

    const disc = document.querySelector('.animate-spin-slow');
    if (disc) disc.classList.toggle('is-paused', !playing);
  }

  function updateProgress(current, total) {
    document.querySelectorAll('.fixed.bottom-8 .font-label-caps span').forEach((el, i) => {
      if (i === 0 && current != null) el.textContent = formatTime(current);
      if (i === 1 && total != null) el.textContent = formatTime(total);
    });
    const bar = document.querySelector('.fixed.bottom-8 .h-1 .h-full, .fixed.bottom-8 .h-1 > div');
    const progressEl = document.querySelector('.fixed.bottom-8 .h-1 > div');
    if (progressEl && total > 0) {
      progressEl.style.width = `${(current / total) * 100}%`;
    }
  }

  async function playCry(fileOrName) {
    const name = CRY_MAP[fileOrName] || fileOrName.replace('.mp3', '').replace('-cry', '');
    try {
      const url = await API.getCryUrl(name);
      if (url) {
        const a = new Audio(url);
        await a.play();
        toast(`${name} cry loaded from PokéAPI`, 'success', 2000);
        return;
      }
    } catch (_) { /* fallback */ }

    const local = `../assets/audio/${fileOrName}`;
    const a = new Audio(local);
    try {
      await a.play();
    } catch {
      toast(`Playing synthesized tone for ${name}`, 'success', 2000);
      Engine.playTone(440, Engine.getContext().currentTime, 0.3, 'square', 0.15);
    }
  }

  function playTheme(themeId, title) {
    Engine.stopAmbience();
    if (mainAudio) {
      mainAudio.pause();
      mainAudio = null;
    }
    const theme = Engine.playTheme(themeId);
    setPlayingUI(true);
    updateFloatingMeta(title || theme.name, 'SYNTH ENGINE • LIVE');
    toast(`Generating: ${theme.name}`, 'success', 2500);
    animateProgressFake(48);
  }

  function animateProgressFake(durationSec) {
    let t = 0;
    const iv = setInterval(() => {
      if (!isPlaying) { clearInterval(iv); return; }
      t += 0.5;
      updateProgress(t, durationSec);
      if (t >= durationSec) clearInterval(iv);
    }, 500);
  }

  function updateFloatingMeta(title, sub) {
    const titles = document.querySelectorAll('.fixed.bottom-8 .font-bold.text-white, .fixed.bottom-8 p.font-bold');
    titles.forEach((el) => { if (el.textContent.length < 40) el.textContent = title; });
    const subs = document.querySelectorAll('.fixed.bottom-8 .text-\\[10px\\]');
    subs.forEach((el) => {
      if (el.textContent.includes('HOENN') || el.textContent.includes('RADIO') || el.classList.contains('truncate')) {
        el.textContent = sub;
      }
    });
  }

  async function tryLocalAudio(src) {
    return new Promise((resolve) => {
      const a = new Audio(src);
      a.addEventListener('canplaythrough', () => resolve(a), { once: true });
      a.addEventListener('error', () => resolve(null), { once: true });
      a.load();
    });
  }

  async function initMainPlayer() {
    mainAudio = document.getElementById('mainAudio');
    const mainPlayBtn = document.getElementById('mainPlayBtn');
    if (!mainPlayBtn) return;

    const local = await tryLocalAudio('../assets/audio/eon-flute-melodies.mp3');
    useProcedural = !local;

    mainPlayBtn.addEventListener('click', async () => {
      if (isPlaying) {
        if (mainAudio) mainAudio.pause();
        Engine.stopAll();
        setPlayingUI(false);
        return;
      }

      if (local && mainAudio) {
        try {
          await mainAudio.play();
          setPlayingUI(true);
          mainAudio.ontimeupdate = () => updateProgress(mainAudio.currentTime, mainAudio.duration || 252);
          return;
        } catch (_) { /* procedural */ }
      }
      playTheme('eon', 'Eon Flute Melodies');
    });

    if (mainAudio) {
      mainAudio.addEventListener('ended', () => setPlayingUI(false));
    }
  }

  function initPlaylist() {
    const items = document.querySelectorAll('[data-audio]');
    items.forEach((item) => {
      const file = item.getAttribute('data-audio');
      const themeId = THEME_MAP[file] || 'cynthia';
      const title = item.querySelector('p.font-bold')?.textContent || 'Track';
      playlist.push({ themeId, title, el: item });
      item.addEventListener('click', () => {
        document.querySelectorAll('[data-audio]').forEach((i) => i.classList.remove('ring-2', 'ring-primary/50'));
        item.classList.add('ring-2', 'ring-primary/50');
        playTheme(themeId, title);
      });
    });
  }

  function initCries() {
    document.querySelectorAll('[data-cry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const file = btn.getAttribute('data-cry');
        playCry(file);
      });
    });
  }

  function initAmbience() {
    const cards = document.querySelectorAll('.flex.gap-6.overflow-x-auto .group.cursor-pointer');
    cards.forEach((card, i) => {
      const type = AMBIENCE_MAP[i] || 'forest';
      card.dataset.ambience = type;
      card.addEventListener('click', () => {
        document.querySelectorAll('[data-ambience]').forEach((c) => c.classList.remove('ambience-playing'));
        card.classList.add('ambience-playing');
        Engine.playAmbience(type);
        const name = card.querySelector('p.font-bold')?.textContent || type;
        toast(`Ambience: ${name}`, 'success', 2000);
        updateFloatingMeta(name, 'AMBIENCE • ACTIVE');
      });
    });
  }

  function initFloatingPlayer() {
    const float = document.querySelector('.fixed.bottom-8');
    if (!float) return;
    const playBtn = float.querySelector('button.rounded-full');
    const prev = float.querySelector('[class*="skip_previous"]')?.closest('button');
    const next = float.querySelector('[class*="skip_next"]')?.closest('button');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        document.getElementById('mainPlayBtn')?.click();
      });
    }
    let idx = 0;
    if (prev) {
      prev.addEventListener('click', () => {
        idx = (idx - 1 + playlist.length) % playlist.length;
        const p = playlist[idx];
        if (p) playTheme(p.themeId, p.title);
      });
    }
    if (next) {
      next.addEventListener('click', () => {
        idx = (idx + 1) % playlist.length;
        const p = playlist[idx];
        if (p) playTheme(p.themeId, p.title);
      });
    }
  }

  function initShuffleRepeat() {
    let shuffle = false;
    document.querySelectorAll('.glass-effect button.material-symbols-outlined').forEach((btn) => {
      const t = btn.textContent.trim();
      if (t === 'shuffle') {
        btn.addEventListener('click', () => {
          shuffle = !shuffle;
          btn.style.color = shuffle ? '#00bfff' : '';
          toast(shuffle ? 'Shuffle on' : 'Shuffle off', 'success', 1500);
        });
      }
      if (t === 'repeat') {
        btn.addEventListener('click', () => toast('Repeat mode enabled', 'success', 1500));
      }
      if (t === 'equalizer') {
        btn.addEventListener('click', () => {
          const eq = document.querySelector('.flex.items-end.gap-1.h-12');
          if (eq) eq.classList.toggle('equalizer-active');
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('mainAudio') && !document.getElementById('mainPlayBtn')) return;
    initMainPlayer();
    initPlaylist();
    initCries();
    initAmbience();
    initFloatingPlayer();
    initShuffleRepeat();
  });
})();
