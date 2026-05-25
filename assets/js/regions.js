/**
 * Region Explorer — search & region card interactions
 */
(function () {
  'use strict';

  const REGION_DATA = {
    kanto: { pokemon: 151, gyms: 8, cities: 10 },
    johto: { pokemon: 100, gyms: 8, cities: 9 },
    hoenn: { pokemon: 135, gyms: 8, cities: 11 },
    sinnoh: { pokemon: 107, gyms: 8, cities: 12 },
    unova: { pokemon: 156, gyms: 8, cities: 14 },
    kalos: { pokemon: 72, gyms: 8, cities: 10 },
  };

  function initSearch() {
    const input = document.querySelector('input[placeholder*="Search"], input[placeholder*="Region"]');
    if (!input) return;

    const cards = document.querySelectorAll('[data-region], .glass-panel.rounded-3xl, article');
    const regionCards = [];
    document.querySelectorAll('h3.font-headline-md, h2.font-headline-md').forEach((h) => {
      const card = h.closest('.glass-panel, article, .group');
      if (card && h.textContent.match(/Kanto|Johto|Hoenn|Sinnoh|Unova|Kalos/i)) {
        regionCards.push({ el: card, name: h.textContent.toLowerCase() });
      }
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      regionCards.forEach(({ el, name }) => {
        const match = !q || name.includes(q);
        el.classList.toggle('filtered-out', !match);
      });
      if (q) {
        window.RegionExplorer.toast(`Filtering regions: "${q}"`, 'success', 1500);
      }
    });
  }

  function initRegionButtons() {
    document.querySelectorAll('button').forEach((btn) => {
      const t = (btn.textContent || '').trim();
      if (t.match(/Explore Route|Lumiose Tour|Visit|Discover/i)) {
        btn.addEventListener('click', () => {
          window.RegionExplorer.toast('Opening region route map…', 'success');
          setTimeout(() => window.RegionExplorer.navigate('/pok_dex_dashboard/'), 1200);
        });
      }
    });

    document.querySelectorAll('.glass-panel.rounded-3xl, [class*="col-span"]').forEach((card) => {
      const h = card.querySelector('h2, h3');
      if (!h) return;
      const name = h.textContent.toLowerCase();
      const key = Object.keys(REGION_DATA).find((k) => name.includes(k));
      if (!key) return;
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const d = REGION_DATA[key];
        window.RegionExplorer.toast(`${h.textContent}: ${d.pokemon} species · ${d.gyms} gyms`, 'success', 3000);
      });
    });
  }

  function fixMobileNav() {
    document.querySelectorAll('nav a[href="#"]').forEach((a) => {
      const icon = a.querySelector('.material-symbols-outlined');
      if (!icon) return;
      const map = { home: '/home_pok_mon_region_explorer/', map: '/region_explorer/', charging_station: '/pok_dex_dashboard/', swords: '/battle_arena_simulator/' };
      const t = icon.textContent.trim();
      Object.entries(map).forEach(([k, path]) => {
        if (t === k || (k === 'charging_station' && t === 'captive_portal')) a.href = path;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('region_explorer')) return;
    initSearch();
    initRegionButtons();
    fixMobileNav();
  });
})();
