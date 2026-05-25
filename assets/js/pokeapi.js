/**
 * PokéAPI helpers
 */
window.RegionExplorer = window.RegionExplorer || {};

const TYPE_COLORS = {
  normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
  grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
  ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
  rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
  steel: '#B8B8D0', fairy: '#EE99AC',
};

const TYPE_ICONS = {
  fire: 'local_fire_department', water: 'water_drop', electric: 'bolt',
  grass: 'eco', psychic: 'psychology', ground: 'landslide', normal: 'circle',
  flying: 'air', fighting: 'sports_martial_arts', poison: 'skull',
  rock: 'terrain', ghost: 'visibility_off', dragon: 'cruelty_free',
  dark: 'dark_mode', steel: 'shield', ice: 'ac_unit', bug: 'bug_report',
  fairy: 'auto_awesome',
};

window.RegionExplorer.PokeAPI = {
  BASE: 'https://pokeapi.co/api/v2',
  cache: new Map(),

  async fetchJson(url) {
    if (this.cache.has(url)) return this.cache.get(url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`PokéAPI ${res.status}`);
    const data = await res.json();
    this.cache.set(url, data);
    return data;
  },

  async getPokemonList(limit = 24, offset = 0) {
    const data = await this.fetchJson(`${this.BASE}/pokemon?limit=${limit}&offset=${offset}`);
    const details = await Promise.all(
      data.results.map((p) => this.fetchJson(p.url))
    );
    return details;
  },

  async getPokemon(nameOrId) {
    return this.fetchJson(`${this.BASE}/pokemon/${String(nameOrId).toLowerCase()}`);
  },

  async getCryUrl(nameOrId) {
    const p = await this.getPokemon(nameOrId);
    return p.cries?.latest || p.cries?.legacy || null;
  },

  spriteUrl(pokemon) {
    return pokemon.sprites?.other?.['official-artwork']?.front_default
      || pokemon.sprites?.front_default
      || '';
  },

  typeColor(type) {
    return TYPE_COLORS[type] || '#8fd6ff';
  },

  typeIcon(type) {
    return TYPE_ICONS[type] || 'category';
  },

  formatId(id) {
    return `#${String(id).padStart(4, '0')}`;
  },

  statTotal(pokemon) {
    return pokemon.stats.reduce((s, st) => s + st.base_stat, 0);
  },
};
