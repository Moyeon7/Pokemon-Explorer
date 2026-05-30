/**
 * Audio Experience Room — local tracks, PokéAPI cries, ambience, floating player
 */
(function () {
  'use strict';

  const Engine = window.RegionExplorer.AudioEngine;
  const API = window.RegionExplorer.PokeAPI;
  const toast = window.RegionExplorer.toast;

  const AUDIOS_PATH = 'audios/';

  const CRY_MAP = {
    'pikachu-cry.mp3': 'pikachu',
    'mew-cry.mp3': 'mew',
    'charizard-cry.mp3': 'charizard',
    'darkrai-cry.mp3': 'darkrai',
  };

  const AMBIENCE_MAP = ['forest', 'ocean', 'mountain', 'rain'];
  const SEEK_STEP = 10;
  const FAVORITES_KEY = 'region-explorer-audio-favorites';

  let isPlaying = false;
  let mainAudio = null;
  let playlist = [];
  let currentTrackIndex = 0;

  function formatTime(s) {
    if (!s || !Number.isFinite(s)) return '00:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function audioSrc(file) {
    return file.startsWith('audios/') ? file : `${AUDIOS_PATH}${file}`;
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
    const currentEl = document.getElementById('audioTimeCurrent');
    const totalEl = document.getElementById('audioTimeTotal');
    const progressFill = document.getElementById('audioProgressFill');
    const progressBar = document.getElementById('audioProgressBar');

    if (currentEl && current != null) currentEl.textContent = formatTime(current);
    if (totalEl && total != null) totalEl.textContent = formatTime(total);
    if (progressFill && total > 0) {
      const pct = (current / total) * 100;
      progressFill.style.width = `${pct}%`;
      if (progressBar) progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
  }

  function seekRelative(seconds) {
    if (!mainAudio || !Number.isFinite(mainAudio.duration)) return;
    mainAudio.currentTime = Math.max(0, Math.min(mainAudio.duration, mainAudio.currentTime + seconds));
    updateProgress(mainAudio.currentTime, mainAudio.duration);
  }

  function seekToRatio(ratio) {
    if (!mainAudio || !Number.isFinite(mainAudio.duration)) return;
    mainAudio.currentTime = Math.max(0, Math.min(mainAudio.duration, ratio * mainAudio.duration));
    updateProgress(mainAudio.currentTime, mainAudio.duration);
    if (mainAudio.paused && isPlaying) {
      mainAudio.play().catch(() => {});
    }
  }

  function updateFloatingMeta(title, sub) {
    const titles = document.querySelectorAll('.fixed.bottom-8 .font-bold.text-white, .fixed.bottom-8 p.font-bold');
    titles.forEach((el) => { if (el.textContent.length < 40) el.textContent = title; });
    const subs = document.querySelectorAll('.fixed.bottom-8 .text-\\[10px\\]');
    subs.forEach((el) => {
      if (el.classList.contains('truncate') || el.classList.contains('font-label-caps')) {
        el.textContent = sub;
      }
    });
  }

  function bindProgressHandlers() {
    if (!mainAudio) return;
    mainAudio.ontimeupdate = () => {
      updateProgress(mainAudio.currentTime, mainAudio.duration || 0);
    };
    mainAudio.onloadedmetadata = () => {
      updateProgress(mainAudio.currentTime, mainAudio.duration || 0);
    };
  }

  function syncTrackIndex(file) {
    const name = file.split('/').pop();
    const idx = playlist.findIndex((p) => p.file === name || p.file === file);
    if (idx >= 0) currentTrackIndex = idx;
  }

  function highlightPlaylistItem(index) {
    document.querySelectorAll('[data-audio]').forEach((i) => i.classList.remove('ring-2', 'ring-primary/50'));
    playlist[index]?.el?.classList.add('ring-2', 'ring-primary/50');
  }

  async function skipTrack(delta) {
    if (!playlist.length) return;
    currentTrackIndex = (currentTrackIndex + delta + playlist.length) % playlist.length;
    const p = playlist[currentTrackIndex];
    highlightPlaylistItem(currentTrackIndex);
    await playTrack(p.file, p.title, p.subtitle);
  }

  async function playTrack(file, title, subtitle) {
    syncTrackIndex(file);
    Engine.stopAmbience();
    Engine.stopAll();
    if (!mainAudio) mainAudio = document.getElementById('mainAudio');

    mainAudio.pause();
    mainAudio.src = audioSrc(file);

    try {
      await mainAudio.play();
      setPlayingUI(true);
      updateFloatingMeta(title, subtitle || 'NOW PLAYING');
      bindProgressHandlers();
      toast(`Now playing: ${title}`, 'success', 2000);
    } catch (_) {
      setPlayingUI(false);
      toast('Could not play audio — tap Play to start', 'error');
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

    const local = audioSrc(fileOrName);
    const a = new Audio(local);
    try {
      await a.play();
    } catch {
      toast(`Playing synthesized tone for ${name}`, 'success', 2000);
      const c = await Engine.ensureContext();
      await Engine.playTone(440, c.currentTime, 0.3, 'square', 0.15);
    }
  }

  async function toggleMainPlayback() {
    if (isPlaying) {
      if (mainAudio) mainAudio.pause();
      Engine.stopAll();
      setPlayingUI(false);
      return;
    }

    const file = mainAudio?.dataset?.src || `${AUDIOS_PATH}Pokemon-Theme-Song.mp3`;
    const title = mainAudio?.dataset?.title || 'Pokémon Theme Song';
    const subtitle = mainAudio?.dataset?.subtitle || 'NOW PLAYING';

    if (mainAudio?.src && mainAudio.src.endsWith(file.split('/').pop())) {
      try {
        await mainAudio.play();
        setPlayingUI(true);
        bindProgressHandlers();
        return;
      } catch (_) { /* load fresh below */ }
    }

    await playTrack(file.replace(/^audios\//, ''), title, subtitle);
  }

  function initMainPlayer() {
    mainAudio = document.getElementById('mainAudio');
    const mainPlayBtn = document.getElementById('mainPlayBtn');
    if (!mainPlayBtn) return;

    mainPlayBtn.addEventListener('click', () => {
      toggleMainPlayback();
    });

    if (mainAudio) {
      mainAudio.addEventListener('ended', () => setPlayingUI(false));
      const src = mainAudio.dataset.src;
      if (src) mainAudio.src = audioSrc(src);
      bindProgressHandlers();
    }
  }

  function getFavorites() {
    try {
      return new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]'));
    } catch {
      return new Set();
    }
  }

  function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  }

  function setFavoriteIcon(btn, active) {
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('aria-label', active ? 'Remove from favorites' : 'Add to favorites');
    btn.classList.toggle('text-primary', active);
    btn.classList.toggle('text-on-surface-variant', !active);
    btn.style.fontVariationSettings = active ? "'FILL' 1" : "'FILL' 0";
  }

  function initFavorites() {
    const favorites = getFavorites();
    document.querySelectorAll('[data-audio]').forEach((item) => {
      const file = item.getAttribute('data-audio');
      const btn = item.querySelector('.favorite-btn');
      if (!btn) return;

      setFavoriteIcon(btn, favorites.has(file));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const favs = getFavorites();
        const nowFav = !favs.has(file);
        if (nowFav) favs.add(file);
        else favs.delete(file);
        saveFavorites(favs);
        setFavoriteIcon(btn, nowFav);
        const title = item.querySelector('p.font-bold')?.textContent || 'Track';
        toast(
          nowFav ? `Added "${title}" to favorites` : `Removed "${title}" from favorites`,
          'success',
          2000
        );
      });
    });
  }

  function initPlaylist() {
    playlist = [];
    const items = document.querySelectorAll('[data-audio]');
    items.forEach((item, index) => {
      const file = item.getAttribute('data-audio');
      const title = item.querySelector('p.font-bold')?.textContent || 'Track';
      const subtitle = item.querySelector('p.text-sm')?.textContent?.toUpperCase() || 'NOW PLAYING';
      playlist.push({ file, title, subtitle, el: item });
      item.addEventListener('click', async (e) => {
        if (e.target.closest('.favorite-btn')) return;
        document.querySelectorAll('[data-audio]').forEach((i) => i.classList.remove('ring-2', 'ring-primary/50'));
        item.classList.add('ring-2', 'ring-primary/50');
        currentTrackIndex = index;
        await playTrack(file, title, subtitle);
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
      card.addEventListener('click', async () => {
        if (mainAudio) mainAudio.pause();
        setPlayingUI(false);
        document.querySelectorAll('[data-ambience]').forEach((c) => c.classList.remove('ambience-playing'));
        card.classList.add('ambience-playing');
        await Engine.playAmbience(type);
        const name = card.querySelector('p.font-bold')?.textContent || type;
        toast(`Ambience: ${name}`, 'success', 2000);
        updateFloatingMeta(name, 'AMBIENCE • ACTIVE');
      });
    });
  }

  function initProgressSeek() {
    const bar = document.getElementById('audioProgressBar');
    if (!bar) return;

    const seekFromClientX = (clientX) => {
      const rect = bar.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = (clientX - rect.left) / rect.width;
      seekToRatio(Math.max(0, Math.min(1, ratio)));
    };

    bar.addEventListener('click', (e) => seekFromClientX(e.clientX));

    bar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); seekRelative(SEEK_STEP); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); seekRelative(-SEEK_STEP); }
    });

    let dragging = false;
    const onMove = (clientX) => { if (dragging) seekFromClientX(clientX); };

    bar.addEventListener('mousedown', (e) => {
      dragging = true;
      seekFromClientX(e.clientX);
    });
    document.addEventListener('mousemove', (e) => onMove(e.clientX));
    document.addEventListener('mouseup', () => { dragging = false; });

    bar.addEventListener('touchstart', (e) => {
      dragging = true;
      seekFromClientX(e.touches[0].clientX);
    }, { passive: true });
    bar.addEventListener('touchmove', (e) => {
      if (dragging) seekFromClientX(e.touches[0].clientX);
    }, { passive: true });
    bar.addEventListener('touchend', () => { dragging = false; });
  }

  function initFloatingPlayer() {
    const playBtn = document.querySelector('.fixed.bottom-8 button.rounded-full');
    const prev = document.getElementById('skipPrevBtn');
    const next = document.getElementById('skipNextBtn');
    const seekBack = document.getElementById('seekBackBtn');
    const seekForward = document.getElementById('seekForwardBtn');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        document.getElementById('mainPlayBtn')?.click();
      });
    }
    if (prev) prev.addEventListener('click', () => skipTrack(-1));
    if (next) next.addEventListener('click', () => skipTrack(1));
    if (seekBack) seekBack.addEventListener('click', () => seekRelative(-SEEK_STEP));
    if (seekForward) seekForward.addEventListener('click', () => seekRelative(SEEK_STEP));

    initProgressSeek();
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
    initFavorites();
    initCries();
    initAmbience();
    initFloatingPlayer();
    initShuffleRepeat();
  });
})();
