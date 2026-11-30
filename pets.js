/**
 * pets.js
 * Katalog 20 unikátních postaviček Littlest Pet Shop, Muzeum se siluetami a bonusy za úrovně nábytku.
 */

const GamePets = {
  MUSEUM_CATALOG: [
    { id: 'lps_dog',        name: 'Štěňátko Bella',     species: 'dog',        rare: false },
    { id: 'lps_cat',        name: 'Kočička Lili',       species: 'cat',        rare: false },
    { id: 'lps_bunny',      name: 'Králíček Rosie',     species: 'bunny',      rare: false },
    { id: 'lps_panda',      name: 'Panda Pípa',         species: 'panda',      rare: false },
    { id: 'lps_parrot',     name: 'Papoušek Kiki',      species: 'parrot',     rare: false },
    { id: 'lps_deer',       name: 'Srnka Bambi',        species: 'deer',       rare: false },
    { id: 'lps_hamster',    name: 'Křeček Piškot',      species: 'hamster',    rare: false },
    { id: 'lps_owl',        name: 'Sovička Luna',       species: 'owl',        rare: false },
    { id: 'lps_koala',      name: 'Koala Míša',         species: 'koala',      rare: false },
    { id: 'lps_penguin',    name: 'Tučňák Pingu',       species: 'penguin',    rare: false },
    { id: 'lps_squirrel',   name: 'Veverka Zrzečka',    species: 'squirrel',   rare: false },
    { id: 'lps_piglet',     name: 'Prasátko Růženka',   species: 'piglet',     rare: false },
    { id: 'lps_bear',       name: 'Medvídek Brumla',    species: 'bear',       rare: false },
    { id: 'lps_mouse',      name: 'Myška Sýrka',        species: 'mouse',      rare: false },
    { id: 'lps_duckling',   name: 'Kachnička Žlutka',   species: 'duckling',   rare: false },
    { id: 'lps_seal',       name: 'Tuleník Bublinka',   species: 'seal',       rare: false },
    { id: 'lps_chinchilla', name: 'Činčila Chlupka',    species: 'chinchilla', rare: true  },
    { id: 'lps_fox',        name: 'Lištička Zrzka',     species: 'fox',        rare: true  },
    { id: 'lps_pegasus',    name: 'Pegas Nebíčko',      species: 'pegasus',    rare: true  },
    { id: 'lps_unicorn',    name: 'Jednorožec Hvězda',  species: 'unicorn',    rare: true  }
  ],

  decayTimer: null,

  getPetSVG(species = 'dog') {
    const palettes = {
      dog:        { body: '#d8a47f', ear: '#8d5b3c', accent: '#fff4e6', eye: '#4cc9f0', nose: '#593725' },
      cat:        { body: '#c8b6ff', ear: '#9d81f7', accent: '#f3eeff', eye: '#72efdd', nose: '#ff8fab' },
      bunny:      { body: '#ffc8dd', ear: '#ffafcc', accent: '#fff0f6', eye: '#a2d2ff', nose: '#ff758f' },
      fox:        { body: '#ff9e44', ear: '#d95d1e', accent: '#fff5eb', eye: '#80ed99', nose: '#3d251e' },
      panda:      { body: '#ffffff', ear: '#3a3248', accent: '#e8f4ff', eye: '#74b9ff', nose: '#3a3248' },
      parrot:     { body: '#7ae582', ear: '#ff7b00', accent: '#fff3b0', eye: '#ff5d8f', nose: '#ffb703' },
      deer:       { body: '#e6b89c', ear: '#b5838d', accent: '#fff1e6', eye: '#80ed99', nose: '#6d4c41' },
      hamster:    { body: '#ffd166', ear: '#f4a261', accent: '#fff8e7', eye: '#4cc9f0', nose: '#ff8fab' },
      owl:        { body: '#b8c0ff', ear: '#7b2cbf', accent: '#f8f7ff', eye: '#ffd166', nose: '#ff9f1c' },
      koala:      { body: '#adb5bd', ear: '#6c757d', accent: '#f8f9fa', eye: '#48cae4', nose: '#343a40' },
      penguin:    { body: '#3d405b', ear: '#f4a261', accent: '#ffffff', eye: '#90e0ef', nose: '#f77f00' },
      squirrel:   { body: '#e07a5f', ear: '#9e2a2b', accent: '#f4f1de', eye: '#81b29a', nose: '#540b0e' },
      piglet:     { body: '#ffb3c6', ear: '#fb6f92', accent: '#ffe5ec', eye: '#74c0fc', nose: '#ff4d6d' },
      bear:       { body: '#b08968', ear: '#7f5539', accent: '#ede0d4', eye: '#52b788', nose: '#432818' },
      mouse:      { body: '#ced4da', ear: '#ffafcc', accent: '#f8f9fa', eye: '#b5179e', nose: '#ff758f' },
      duckling:   { body: '#ffe169', ear: '#ff9f1c', accent: '#fff9db', eye: '#4ea8de', nose: '#ff7b00' },
      seal:       { body: '#caf0f8', ear: '#90e0ef', accent: '#ffffff', eye: '#0096c7', nose: '#023e8a' },
      chinchilla: { body: '#dee2e6', ear: '#adb5bd', accent: '#ffffff', eye: '#c77dff', nose: '#ff8fab' },
      pegasus:    { body: '#bde0fe', ear: '#a2d2ff', accent: '#ffffff', eye: '#ffafcc', nose: '#ff758f' },
      unicorn:    { body: '#fff0f6', ear: '#ffafcc', accent: '#e0cfff', eye: '#c77dff', nose: '#ff758f' }
    };
    const p = palettes[species] || palettes.dog;

    let earsSVG = '';
    if (species === 'dog' || species === 'deer' || species === 'seal') {
      earsSVG = `
        <ellipse cx="22" cy="48" rx="11" ry="22" transform="rotate(18 22 48)" fill="${p.ear}"/>
        <ellipse cx="78" cy="48" rx="11" ry="22" transform="rotate(-18 78 48)" fill="${p.ear}"/>
      `;
    } else if (species === 'bunny') {
      earsSVG = `
        <ellipse cx="35" cy="20" rx="8" ry="22" transform="rotate(-10 35 20)" fill="${p.body}"/>
        <ellipse cx="35" cy="20" rx="4" ry="16" transform="rotate(-10 35 20)" fill="#ff8fab"/>
        <ellipse cx="65" cy="20" rx="8" ry="22" transform="rotate(10 65 20)" fill="${p.body}"/>
        <ellipse cx="65" cy="20" rx="4" ry="16" transform="rotate(10 65 20)" fill="#ff8fab"/>
      `;
    } else if (['panda', 'hamster', 'koala', 'bear', 'mouse', 'chinchilla'].includes(species)) {
      earsSVG = `
        <circle cx="24" cy="24" r="12" fill="${p.ear}"/>
        <circle cx="24" cy="24" r="6" fill="${p.accent}"/>
        <circle cx="76" cy="24" r="12" fill="${p.ear}"/>
        <circle cx="76" cy="24" r="6" fill="${p.accent}"/>
      `;
    } else if (species === 'unicorn' || species === 'pegasus') {
      earsSVG = `
        <polygon points="20,42 26,12 44,32" fill="${p.ear}"/>
        <polygon points="80,42 74,12 56,32" fill="${p.ear}"/>
        ${species === 'unicorn' ? '<polygon points="45,22 50,2 55,22" fill="#ffd64d"/>' : '<path d="M 14 78 Q 2 62 24 68 Z" fill="#ffffff"/><path d="M 86 78 Q 98 62 76 68 Z" fill="#ffffff"/>'}
      `;
    } else {
      earsSVG = `
        <polygon points="20,42 26,12 44,32" fill="${p.ear}"/>
        <polygon points="24,39 28,18 40,32" fill="#ffc8dd"/>
        <polygon points="80,42 74,12 56,32" fill="${p.ear}"/>
        <polygon points="76,39 72,18 60,32" fill="#ffc8dd"/>
      `;
    }

    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path d="M 66 84 Q 88 76 82 62" stroke="${p.ear}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <ellipse cx="50" cy="82" rx="18" ry="15" fill="${p.body}"/>
        <ellipse cx="50" cy="83" rx="11" ry="10" fill="${p.accent}"/>
        <circle cx="38" cy="92" r="6" fill="${p.accent}"/>
        <circle cx="62" cy="92" r="6" fill="${p.accent}"/>
        <rect x="37" y="68" width="26" height="5" rx="2.5" fill="#ff7eb9"/>
        <circle cx="50" cy="72" r="3.5" fill="#ffd64d"/>
        ${earsSVG}
        <ellipse cx="50" cy="45" rx="31" ry="27" fill="${p.body}"/>
        <ellipse cx="50" cy="52" rx="22" ry="16" fill="${p.accent}"/>
        <circle cx="37" cy="44" r="10.5" fill="#ffffff"/>
        <circle cx="37" cy="44" r="8" fill="${p.eye}"/>
        <circle cx="37" cy="44" r="5" fill="#2b213a"/>
        <circle cx="34" cy="41" r="2.6" fill="#ffffff"/>
        <circle cx="40" cy="46" r="1.3" fill="#ffffff"/>
        <circle cx="63" cy="44" r="10.5" fill="#ffffff"/>
        <circle cx="63" cy="44" r="8" fill="${p.eye}"/>
        <circle cx="63" cy="44" r="5" fill="#2b213a"/>
        <circle cx="60" cy="41" r="2.6" fill="#ffffff"/>
        <circle cx="66" cy="46" r="1.3" fill="#ffffff"/>
        <ellipse cx="25" cy="52" rx="4" ry="2.5" fill="#ff8fab" opacity="0.6"/>
        <ellipse cx="75" cy="52" rx="4" ry="2.5" fill="#ff8fab" opacity="0.6"/>
        <ellipse cx="50" cy="53" rx="4" ry="2.8" fill="${p.nose}"/>
        <path d="M 45 57 Q 50 61 55 57" stroke="${p.nose}" stroke-width="2" stroke-linecap="round" fill="none"/>
      </svg>
    `;
  },

  init() {
    this.startNeedsDecayLoop();
  },

  getDiscoveredSpecies() {
    const state = GameStorage.state;
    if (!state) return ['dog'];
    if (!Array.isArray(state.discoveredSpecies)) {
      state.discoveredSpecies = ['dog'];
    }
    state.rooms.forEach(r => {
      if (r.pet && !state.discoveredSpecies.includes(r.pet.species)) {
        state.discoveredSpecies.push(r.pet.species);
      }
    });
    return state.discoveredSpecies;
  },

  renderMuseum() {
    const grid = document.getElementById('museum-grid');
    const summary = document.getElementById('museum-summary');
    if (!grid) return;

    const discovered = this.getDiscoveredSpecies();
    const unlockedCount = this.MUSEUM_CATALOG.filter(item => discovered.includes(item.species)).length;

    if (summary) {
      summary.textContent = `Objeveno v muzeu: ${unlockedCount} / ${this.MUSEUM_CATALOG.length} postaviček`;
    }

    grid.innerHTML = this.MUSEUM_CATALOG.map((item, index) => {
      const isUnlocked = discovered.includes(item.species);
      return `
        <article class="museum-card ${isUnlocked ? 'is-unlocked' : 'is-locked'}">
          <span class="museum-pet-num">#${index + 1}${item.rare ? ' ⭐' : ''}</span>
          <div class="museum-pet-art">${this.getPetSVG(item.species)}</div>
          <div class="museum-pet-name">${isUnlocked ? item.name : '???'}</div>
        </article>
      `;
    }).join('');
  },

  careForPet(roomId, action = 'all') {
    const state = GameStorage.state;
    const room = state?.rooms.find(r => r.id === roomId);
    if (!room || room.locked || !room.pet) return;

    const pet = room.pet;
    let didSomething = false;

    const bowlLvl = typeof room.furniture.bowl === 'object' ? (room.furniture.bowl.level || 0) : (room.furniture.bowl ? 1 : 0);
    const toyLvl  = typeof room.furniture.toy  === 'object' ? (room.furniture.toy.level  || 0) : (room.furniture.toy  ? 1 : 0);
    const bedLvl  = typeof room.furniture.bed  === 'object' ? (room.furniture.bed.level  || 0) : (room.furniture.bed  ? 1 : 0);

    if ((action === 'hunger' || action === 'all') && pet.hunger < 100) {
      pet.hunger = Math.min(100, pet.hunger + 20 + bowlLvl * 12);
      didSomething = true;
    }
    if ((action === 'fun' || action === 'all') && pet.fun < 100) {
      pet.fun = Math.min(100, pet.fun + 20 + toyLvl * 12);
      didSomething = true;
    }
    if ((action === 'energy' || action === 'all') && pet.energy < 100) {
      pet.energy = Math.min(100, pet.energy + 20 + bedLvl * 12);
      didSomething = true;
    }

    if (didSomething) {
      state.coins += 5;
      const avatarEl = document.querySelector(`.room[data-room-id="${roomId}"] [data-pet-avatar]`);
      if (avatarEl) {
        avatarEl.style.transform = 'scale(1.22)';
        setTimeout(() => { avatarEl.style.transform = ''; }, 220);
      }
      GameStorage.saveCurrentGame();
      GameApp.refreshAllUI();
    }
  },

  unlockNewPet(preferRare = false) {
    const state = GameStorage.state;
    if (!state) return null;

    let freeRoom = state.rooms.find(r => !r.locked && r.pet === null);
    if (!freeRoom) {
      freeRoom = state.rooms.find(r => r.locked);
      if (freeRoom) {
        freeRoom.locked = false;
      } else {
        state.coins += 250;
        return null;
      }
    }

    const discovered = this.getDiscoveredSpecies();
    let candidate = preferRare
      ? this.MUSEUM_CATALOG.find(p => p.rare && !discovered.includes(p.species))
      : this.MUSEUM_CATALOG.find(p => !discovered.includes(p.species));

    if (!candidate) {
      candidate = this.MUSEUM_CATALOG[Math.floor(Math.random() * this.MUSEUM_CATALOG.length)];
    }

    if (!discovered.includes(candidate.species)) {
      discovered.push(candidate.species);
    }

    freeRoom.pet = {
      id: candidate.id + '_' + Date.now(),
      name: candidate.name,
      species: candidate.species,
      hunger: 90,
      fun: 90,
      energy: 95
    };
    return freeRoom.pet;
  },

  startNeedsDecayLoop() {
    if (this.decayTimer) clearInterval(this.decayTimer);
    this.decayTimer = setInterval(() => {
      const state = GameStorage.state;
      const gameScreen = document.getElementById('screen-game');
      if (!state || !gameScreen || gameScreen.classList.contains('hidden')) return;

      state.rooms.forEach(room => {
        if (!room.locked && room.pet) {
          room.pet.hunger = Math.max(0, room.pet.hunger - 2);
          room.pet.fun    = Math.max(0, room.pet.fun - 2);
          room.pet.energy = Math.max(0, room.pet.energy - 1);
        }
      });
      GameStorage.saveCurrentGame();
      this.renderPets();
    }, 15000);
  },

  renderPets() {
    const state = GameStorage.state;
    if (!state) return;

    state.rooms.forEach(room => {
      const roomEl = document.querySelector(`.room[data-room-id="${room.id}"]`);
      if (!roomEl) return;

      const ownerEl  = roomEl.querySelector('[data-room-owner]');
      const avatarEl = roomEl.querySelector('[data-pet-avatar]');
      const nameEl   = roomEl.querySelector('[data-pet-name]');

      if (room.locked) {
        ownerEl.textContent = 'Zamčeno';
        avatarEl.innerHTML = '';
        nameEl.textContent = 'Zamčený byt';
        this.updateNeedBars(roomEl, 0, 0, 0);
      } else if (!room.pet) {
        ownerEl.textContent = 'Volný byt';
        avatarEl.innerHTML = '';
        nameEl.textContent = 'Volný pokoj';
        this.updateNeedBars(roomEl, 0, 0, 0);
      } else {
        ownerEl.textContent = room.pet.name;
        avatarEl.innerHTML = this.getPetSVG(room.pet.species);
        nameEl.textContent = room.pet.name;
        this.updateNeedBars(roomEl, room.pet.hunger, room.pet.fun, room.pet.energy);
      }
    });
  },

  updateNeedBars(roomEl, hunger, fun, energy) {
    const values = { hunger, fun, energy };
    Object.entries(values).forEach(([key, val]) => {
      const wrap = roomEl.querySelector(`.need[data-need="${key}"]`);
      if (!wrap) return;
      wrap.querySelector('[data-need-bar]').style.width = `${val}%`;
      wrap.querySelector('[data-need-value]').textContent = val;
    });
  }
};

window.GamePets = GamePets;