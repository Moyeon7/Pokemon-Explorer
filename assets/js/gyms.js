/**
 * Gym Leader Showcase — filters & leader detail modal
 */
(function () {
  'use strict';

  const LEADERS = {
    surge: { region: 'kanto', type: 'electric', team: ['Raichu', 'Magneton', 'Electabuzz'] },
    pryce: { region: 'johto', type: 'ice', team: ['Mamoswine', 'Piloswine', 'Dewgong'] },
    blaine: { region: 'kanto', type: 'fire', team: ['Arcanine', 'Rapidash', 'Magmar'] },
  };

  function initFilters() {
    const pills = document.querySelectorAll('button.rounded-full, .flex.flex-wrap button');
    const leaderCards = [];

    document.querySelectorAll('.glass-panel').forEach((card) => {
      const name = card.querySelector('h3, h2');
      if (name && (name.textContent.includes('Surge') || name.textContent.includes('Pryce') || name.textContent.includes('Blaine'))) {
        const key = name.textContent.toLowerCase().includes('surge') ? 'surge'
          : name.textContent.toLowerCase().includes('pryce') ? 'pryce' : 'blaine';
        card.classList.add('leader-card');
        card.dataset.leader = key;
        card.dataset.region = LEADERS[key].region;
        card.dataset.type = LEADERS[key].type;
        leaderCards.push(card);
      }
    });

    pills.forEach((pill) => {
      const text = (pill.textContent || '').trim().toLowerCase();
      if (!text.match(/kanto|johto|hoenn|electric|fire|ice|all/)) return;
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('ring-2', 'ring-primary'));
        pill.classList.add('ring-2', 'ring-primary');

        leaderCards.forEach((card) => {
          const r = card.dataset.region;
          const t = card.dataset.type;
          let show = true;
          if (text.includes('kanto') && r !== 'kanto') show = false;
          if (text.includes('johto') && r !== 'johto') show = false;
          if (text.includes('electric') && t !== 'electric') show = false;
          if (text.includes('fire') && t !== 'fire') show = false;
          if (text.includes('ice') && t !== 'ice') show = false;
          if (text.includes('all')) show = true;
          card.classList.toggle('filtered-out', !show);
        });
      });
    });

    leaderCards.forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.dataset.leader;
        const L = LEADERS[key];
        const name = card.querySelector('h3, h2')?.textContent || key;
        window.RegionExplorer.toast(`${name}'s team: ${L.team.join(', ')}`, 'success', 4000);
      });
    });
  }

  function initSearch() {
    const input = document.querySelector('input[placeholder*="Leader"], input[placeholder*="Find"]');
    if (!input) return;
    input.addEventListener('input', () => {
      const q = input.value.toLowerCase();
      document.querySelectorAll('.leader-card').forEach((card) => {
        const name = (card.querySelector('h3, h2')?.textContent || '').toLowerCase();
        card.classList.toggle('filtered-out', q && !name.includes(q));
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('gym_leader')) return;
    initFilters();
    initSearch();
  });
})();
