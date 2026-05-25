/**
 * Battle Arena — turn-based simulator with live HP bars & battle log
 */
(function () {
  'use strict';

  const toast = window.RegionExplorer.toast;

  const MOVES = {
    charizard: [
      { name: 'Flamethrower', power: 90, type: 'fire' },
      { name: 'Air Slash', power: 75, type: 'flying' },
      { name: 'Dragon Claw', power: 80, type: 'dragon' },
    ],
    blastoise: [
      { name: 'Hydro Pump', power: 110, type: 'water' },
      { name: 'Ice Beam', power: 90, type: 'ice' },
      { name: 'Flash Cannon', power: 80, type: 'steel' },
    ],
  };

  const EFFECTIVENESS = {
    fire: { grass: 2, water: 0.5, fire: 0.5 },
    water: { fire: 2, grass: 0.5, water: 0.5 },
    grass: { water: 2, fire: 0.5, grass: 0.5 },
    electric: { water: 2, ground: 0 },
    flying: { grass: 2 },
    dragon: { dragon: 2 },
    ice: { grass: 2, dragon: 2, fire: 0.5 },
    steel: { ice: 2, rock: 2, fire: 0.5 },
  };

  const state = {
    player: { name: 'Charizard', hp: 100, maxHp: 100, types: ['fire', 'flying'] },
    foe: { name: 'Blastoise', hp: 100, maxHp: 100, types: ['water'] },
    turn: 'player',
    over: false,
  };

  function effectiveness(moveType, defenderTypes) {
    let mult = 1;
    const chart = EFFECTIVENESS[moveType] || {};
    defenderTypes.forEach((dt) => {
      if (chart[dt] !== undefined) mult *= chart[dt];
    });
    return mult;
  }

  function damage(attacker, defender, move) {
    const mult = effectiveness(move.type, defender.types);
    const stab = attacker.types.includes(move.type) ? 1.5 : 1;
    const raw = Math.floor((move.power / 4) * stab * mult * (0.85 + Math.random() * 0.15));
    return { dmg: Math.max(1, raw), mult };
  }

  function updateBars() {
    const pPct = (state.player.hp / state.player.maxHp) * 100;
    const fPct = (state.foe.hp / state.foe.maxHp) * 100;
    const pBar = document.getElementById('battle-hp-player');
    const fBar = document.getElementById('battle-hp-foe');
    if (pBar) pBar.style.width = `${pPct}%`;
    if (fBar) fBar.style.width = `${fPct}%`;
    const pLabel = document.getElementById('battle-hp-player-label');
    const fLabel = document.getElementById('battle-hp-foe-label');
    if (pLabel) pLabel.textContent = `${state.player.hp}/${state.player.maxHp}`;
    if (fLabel) fLabel.textContent = `${state.foe.hp}/${state.foe.maxHp}`;
    const status = document.getElementById('battle-status');
    if (status) {
      status.textContent = state.over
        ? (state.player.hp > 0 ? 'VICTORY' : 'DEFEAT')
        : state.turn === 'player' ? 'YOUR TURN' : 'FOE TURN';
    }
  }

  function log(msg, cls = '') {
    const box = document.getElementById('battle-log');
    if (!box) return;
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = msg;
    box.appendChild(p);
    box.scrollTop = box.scrollHeight;
  }

  function foeTurn() {
    if (state.over) return;
    const moves = MOVES.blastoise;
    const move = moves[Math.floor(Math.random() * moves.length)];
    const { dmg, mult } = damage(state.foe, state.player, move);
    state.player.hp = Math.max(0, state.player.hp - dmg);
    const eff = mult >= 2 ? 'super' : mult <= 0.5 && mult > 0 ? 'damage' : '';
    log(`Blastoise used ${move.name}! −${dmg} HP${mult >= 2 ? ' — Super effective!' : ''}`, eff);
    updateBars();
    if (state.player.hp <= 0) {
      state.over = true;
      log('Charizard fainted! Battle over.', 'damage');
      toast('You were defeated — try again!', 'error');
      return;
    }
    state.turn = 'player';
    updateBars();
  }

  function playerMove(move) {
    if (state.over || state.turn !== 'player') return;
    const { dmg, mult } = damage(state.player, state.foe, move);
    state.foe.hp = Math.max(0, state.foe.hp - dmg);
    log(`Charizard used ${move.name}! −${dmg} HP${mult >= 2 ? ' — Super effective!' : ''}`, mult >= 2 ? 'super' : 'damage');
    updateBars();
    if (state.foe.hp <= 0) {
      state.over = true;
      log('Blastoise fainted! You win!', 'heal');
      toast('Victory! Charizard wins the battle.', 'success');
      return;
    }
    state.turn = 'foe';
    setTimeout(foeTurn, 900);
  }

  function resetBattle() {
    state.player.hp = state.player.maxHp;
    state.foe.hp = state.foe.maxHp;
    state.turn = 'player';
    state.over = false;
    const box = document.getElementById('battle-log');
    if (box) box.innerHTML = '';
    log('Battle started! Charizard vs Blastoise');
    updateBars();
  }

  function injectBattleUI() {
    const statsCard = document.querySelector('.xl\\:col-span-8') || document.querySelector('[class*="xl:col-span-8"]');
    if (!statsCard || document.getElementById('battle-controls')) return;

    const panel = document.createElement('div');
    panel.id = 'battle-controls';
    panel.className = 'mt-8 pt-8 border-t border-white/10';
    panel.innerHTML = `
      <div class="flex justify-between items-center mb-4">
        <h4 class="font-headline-md text-white">Battle Simulator</h4>
        <span id="battle-status" class="font-label-caps text-primary text-label-caps">YOUR TURN</span>
      </div>
      <div class="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div class="flex justify-between text-[10px] font-label-caps text-on-surface-variant mb-1"><span>CHARIZARD HP</span><span id="battle-hp-player-label">100/100</span></div>
          <div class="h-3 bg-surface-container rounded-full overflow-hidden"><div id="battle-hp-player" class="h-full bg-primary transition-all duration-300" style="width:100%"></div></div>
        </div>
        <div>
          <div class="flex justify-between text-[10px] font-label-caps text-on-surface-variant mb-1"><span>BLASTOISE HP</span><span id="battle-hp-foe-label">100/100</span></div>
          <div class="h-3 bg-surface-container rounded-full overflow-hidden"><div id="battle-hp-foe" class="h-full bg-error transition-all duration-300" style="width:100%"></div></div>
        </div>
      </div>
      <div id="battle-log" class="battle-log bg-black/30 rounded-xl p-4 mb-4 border border-white/5"></div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3" id="move-buttons"></div>
      <button type="button" id="battle-reset" class="mt-4 w-full py-3 border border-primary/30 rounded-xl font-label-caps text-primary hover:bg-primary/10">Reset Battle</button>`;
    statsCard.appendChild(panel);

    const moves = MOVES.charizard;
    const container = document.getElementById('move-buttons');
    moves.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'py-3 px-4 rounded-xl bg-primary/20 text-primary font-bold hover:bg-primary/40 transition-all text-sm';
      btn.textContent = m.name;
      btn.addEventListener('click', () => playerMove(m));
      container.appendChild(btn);
    });

    document.getElementById('battle-reset').addEventListener('click', resetBattle);

    resetBattle();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.location.pathname.includes('battle_arena')) return;
    injectBattleUI();
    document.querySelectorAll('.glass-panel.cursor-pointer').forEach((card) => {
      card.addEventListener('click', () => {
        toast('Spectating live matchup feed…', 'success', 2000);
      });
    });
  });
})();
