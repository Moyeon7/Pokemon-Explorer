/**
 * Live Pokédex — PokéAPI data, search, type filters, detail modal
 */
(function () {
  'use strict';

  const API = window.RegionExplorer.PokeAPI;
  const toast = window.RegionExplorer.toast;

  const TYPE_MAP = {
    Fire: 'fire', Water: 'water', Electric: 'electric',
    Grass: 'grass', Psychic: 'psychic', Ground: 'ground',
  };

  let allPokemon = [];
  let activeType = null;
  let searchQuery = '';

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function renderCard(pokemon) {
    const types = pokemon.types.map((t) => t.type.name);
    const hp = pokemon.stats.find((s) => s.stat.name === 'hp')?.base_stat || 0;
    const total = API.statTotal(pokemon);
    const xpPct = Math.min(95, Math.round((total / 600) * 100));

    const article = el('article', 'perspective-1000 group pokedex-card');
    article.dataset.types = types.join(',');
    article.dataset.name = pokemon.name;

    const typeBadges = types.map((t) => {
      const color = API.typeColor(t);
      return `<span class="px-3 py-1 rounded-md font-label-caps text-[10px] border" style="background:${color}22;color:${color};border-color:${color}44">${t.toUpperCase()}</span>`;
    }).join('');

    article.innerHTML = `
      <div class="glass-panel p-6 rounded-2xl relative transition-all duration-500 group-hover:scale-[1.03] neon-glow-primary overflow-hidden border-t border-primary/20 cursor-pointer">
        <div class="absolute top-0 right-0 p-4 font-label-caps text-label-caps text-on-surface-variant opacity-40">${API.formatId(pokemon.id)}</div>
        <div class="mb-6 relative h-48 flex items-center justify-center">
          <div class="absolute inset-0 bg-primary/10 rounded-full blur-3xl"></div>
          <img alt="${pokemon.name}" class="relative z-10 h-40 object-contain drop-shadow-lg" src="${API.spriteUrl(pokemon)}"/>
        </div>
        <div class="mb-4">
          <h3 class="font-headline-md text-headline-md text-on-surface mb-1 capitalize">${pokemon.name}</h3>
          <div class="flex gap-2 flex-wrap">${typeBadges}</div>
        </div>
        <div class="space-y-4 mb-6">
          <div>
            <div class="flex justify-between font-label-caps text-[10px] text-on-surface-variant mb-1"><span>HP</span><span>${hp}/${hp}</span></div>
            <div class="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
              <div class="h-full bg-primary" style="width:100%"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between font-label-caps text-[10px] text-on-surface-variant mb-1"><span>Base Total</span><span>${total}</span></div>
            <div class="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
              <div class="h-full bg-secondary-container" style="width:${xpPct}%"></div>
            </div>
          </div>
        </div>
        <div class="flex items-center justify-between border-t border-white/5 pt-4">
          <button type="button" class="cry-btn text-primary font-label-caps text-[10px] hover:underline" data-cry-name="${pokemon.name}">▶ Play Cry</button>
          <span class="font-label-caps text-label-caps text-on-surface-variant">${pokemon.height / 10}m · ${pokemon.weight / 10}kg</span>
        </div>
      </div>`;

    article.querySelector('.glass-panel').addEventListener('click', (ev) => {
      if (ev.target.closest('.cry-btn')) return;
      showDetail(pokemon);
    });
    article.querySelector('.cry-btn').addEventListener('click', (ev) => {
      ev.stopPropagation();
      playCry(pokemon.name);
    });
    return article;
  }

  async function playCry(name) {
    try {
      const url = await API.getCryUrl(name);
      if (!url) throw new Error('No cry');
      const a = new Audio(url);
      await a.play();
      toast(`Playing ${name} cry`, 'success', 2000);
    } catch {
      toast('Could not load cry from PokéAPI', 'error');
    }
  }

  function showDetail(pokemon) {
    let modal = document.getElementById('pokemon-detail-modal');
    if (!modal) {
      modal = el('div', 'pokemon-detail-modal hidden-live');
      modal.id = 'pokemon-detail-modal';
      document.body.appendChild(modal);
    }
    const stats = pokemon.stats.map((s) =>
      `<div class="flex justify-between text-sm"><span class="uppercase text-on-surface-variant">${s.stat.name}</span><span class="text-primary font-stats-num">${s.base_stat}</span></div>`
    ).join('');

    modal.innerHTML = `
      <div class="glass-panel max-w-lg w-full p-8 rounded-3xl border border-primary/30 relative">
        <button type="button" class="absolute top-4 right-4 text-on-surface-variant hover:text-primary" id="modal-close"><span class="material-symbols-outlined">close</span></button>
        <img src="${API.spriteUrl(pokemon)}" class="h-48 mx-auto object-contain mb-4" alt="${pokemon.name}"/>
        <h2 class="font-display-lg text-headline-md text-primary capitalize text-center mb-2">${pokemon.name}</h2>
        <p class="text-center text-on-surface-variant mb-6">${API.formatId(pokemon.id)} · ${API.statTotal(pokemon)} base stat total</p>
        <div class="space-y-2 mb-6">${stats}</div>
        <button type="button" id="modal-cry" class="w-full py-3 bg-primary-container text-on-primary-container rounded-xl font-bold">Play Battle Cry</button>
      </div>`;
    modal.classList.remove('hidden-live');
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden-live'); });
    document.getElementById('modal-close').onclick = () => modal.classList.add('hidden-live');
    document.getElementById('modal-cry').onclick = () => playCry(pokemon.name);
  }

  function applyFilters() {
    const grid = document.getElementById('pokedex-grid');
    const empty = document.getElementById('pokedex-empty');
    if (!grid) return;

    let visible = 0;
    grid.querySelectorAll('.pokedex-card').forEach((card) => {
      const types = (card.dataset.types || '').split(',');
      const name = card.dataset.name || '';
      const matchType = !activeType || types.includes(activeType);
      const matchSearch = !searchQuery || name.includes(searchQuery);
      const show = matchType && matchSearch;
      card.classList.toggle('hidden-live', !show);
      if (show) visible++;
    });

    if (empty) {
      empty.classList.toggle('hidden-live', visible > 0);
    }
  }

  async function loadPokemon() {
    const grid = document.getElementById('pokedex-grid');
    if (!grid) return;

    grid.innerHTML = '<div class="col-span-full text-center py-12 text-primary animate-pulse font-label-caps">Syncing with PokéAPI...</div>';

    try {
      allPokemon = await API.getPokemonList(80, 0);
      grid.innerHTML = '';
      allPokemon.forEach((p) => grid.appendChild(renderCard(p)));
      applyFilters();
      toast(`Loaded ${allPokemon.length} species from PokéAPI`, 'success');
    } catch (err) {
      grid.innerHTML = '<p class="col-span-full text-error text-center">Failed to sync. Check your connection.</p>';
      toast('PokéAPI sync failed', 'error');
    }
  }

  function initFilters() {
    const filterSection = document.querySelector('section .grid.grid-cols-2');
    if (!filterSection) return;

    filterSection.querySelectorAll('.glass-panel').forEach((chip, i) => {
      const labels = Object.keys(TYPE_MAP);
      const label = labels[i];
      if (!label) return;
      chip.dataset.typeFilter = TYPE_MAP[label];
      chip.addEventListener('click', () => {
        const t = chip.dataset.typeFilter;
        if (activeType === t) {
          activeType = null;
          chip.classList.remove('ring-2', 'ring-primary');
        } else {
          filterSection.querySelectorAll('.glass-panel').forEach((c) => c.classList.remove('ring-2', 'ring-primary'));
          activeType = t;
          chip.classList.add('ring-2', 'ring-primary');
        }
        applyFilters();
      });
    });
  }

  function initSearch() {
    const inputs = document.querySelectorAll('input[placeholder*="Search"]');
    inputs.forEach((input) => {
      input.addEventListener('input', () => {
        searchQuery = input.value.trim().toLowerCase();
        applyFilters();
      });
    });
  }

  function initSyncButton() {
    document.querySelectorAll('button').forEach((btn) => {
      if ((btn.textContent || '').includes('Sync Local')) {
        btn.addEventListener('click', loadPokemon);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('pokedex-grid')) return;
    const empty = document.getElementById('pokedex-empty');
    if (empty) empty.classList.add('hidden-live');
    initFilters();
    initSearch();
    initSyncButton();
    loadPokemon();
  });
})();
