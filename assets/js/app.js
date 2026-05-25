/**
 * Shared app utilities — navigation, toasts, global button wiring
 */
(function () {
  'use strict';

  const ROUTES = {
    home: '/home_pok_mon_region_explorer/',
    regions: '/region_explorer/',
    pokedex: '/pok_dex_dashboard/',
    arena: '/battle_arena_simulator/',
    gallery: '/multimedia_gallery/',
    studio: '/audio_experience_room/',
    gyms: '/gym_leader_showcase/',
    about: '/about_support_hub/',
  };

  function ensureToastHost() {
    let host = document.getElementById('live-toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'live-toast-host';
      document.body.appendChild(host);
    }
    return host;
  }

  window.RegionExplorer = window.RegionExplorer || {};
  window.RegionExplorer.toast = function (message, type = 'success', duration = 3200) {
    const host = ensureToastHost();
    const el = document.createElement('div');
    el.className = `live-toast ${type}`;
    el.textContent = message;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s';
      setTimeout(() => el.remove(), 300);
    }, duration);
  };

  window.RegionExplorer.navigate = function (path) {
    window.location.href = path;
  };

  function wireEnterBattle() {
    document.querySelectorAll('button, a').forEach((el) => {
      const text = (el.textContent || '').trim();
      if (text === 'Enter Battle' && el.tagName === 'BUTTON') {
        el.addEventListener('click', () => {
          window.RegionExplorer.navigate(ROUTES.arena);
        });
      }
    });
  }

  function wireNavTargets() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.getAttribute('data-nav');
        if (ROUTES[key]) window.RegionExplorer.navigate(ROUTES[key]);
      });
    });
  }

  function wireHomeHero() {
    document.querySelectorAll('button').forEach((btn) => {
      const t = (btn.textContent || '').trim();
      if (t.includes('Explore Regions')) {
        btn.setAttribute('data-nav', 'regions');
        btn.addEventListener('click', () => window.RegionExplorer.navigate(ROUTES.regions));
      }
      if (t.includes('Open Pokédex')) {
        btn.setAttribute('data-nav', 'pokedex');
        btn.addEventListener('click', () => window.RegionExplorer.navigate(ROUTES.pokedex));
      }
    });
    document.querySelectorAll('a[href="#"]').forEach((a) => {
      const t = (a.textContent || '').trim();
      if (t.includes('View All Maps')) {
        a.href = ROUTES.regions;
      }
    });
  }

  function highlightActiveNav() {
    const path = window.location.pathname;
    const map = [
      { match: '/home_pok_mon_region_explorer', href: ROUTES.home },
      { match: '/region_explorer', href: ROUTES.regions },
      { match: '/pok_dex_dashboard', href: ROUTES.pokedex },
      { match: '/battle_arena_simulator', href: ROUTES.arena },
      { match: '/multimedia_gallery', href: ROUTES.gallery },
      { match: '/audio_experience_room', href: ROUTES.studio },
      { match: '/gym_leader_showcase', href: ROUTES.gyms },
    ];
    document.querySelectorAll('aside nav a, header nav a').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const active = map.some((m) => path.includes(m.match.replace(/^\//, '')) && href.includes(m.match.split('/').filter(Boolean)[0]));
      if (active) {
        link.classList.add('bg-primary-container/20', 'text-primary-container', 'font-bold');
      }
    });
  }

  function wireNotifications() {
    document.querySelectorAll('button').forEach((btn) => {
      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon && icon.textContent.trim() === 'notifications') {
        btn.addEventListener('click', () => {
          window.RegionExplorer.toast('No new trainer alerts — you\'re all caught up!', 'success');
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireEnterBattle();
    wireNavTargets();
    wireHomeHero();
    highlightActiveNav();
    wireNotifications();
  });
})();
