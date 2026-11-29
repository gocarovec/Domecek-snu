/**
 * pets.js
 * Vykresluje skutečné figurky ve stylu Littlest Pet Shop (velká hlava, třpytivé oči s odlesky)
 * a stará se o jejich potřeby a odemykání nových postaviček.
 */

const GamePets = {
  PET_POOL: [
    { id: 'lps_cat',   name: 'Kočička Lili',   species: 'cat',   rare: false },
    { id: 'lps_bunny', name: 'Králíček Rosie', species: 'bunny', rare: false },
    { id: 'lps_fox',   name: 'Lištička Zrzka', species: 'fox',   rare: true  }
  ],

  decayTimer: null,

  /**
   * Vygeneruje roztomilou figurku LPS v SVG s velkýma očima a odlesky
   */
  getPetSVG(species = 'dog') {
    const palettes = {
      dog:   { body: '#d8a47f', ear: '#8d5b3c', accent: '#fff4e6', eye: '#4cc9f0', nose: '#593725' },
      cat:   { body: '#c8b6ff', ear: '#9d81f7', accent: '#f3eeff', eye: '#72efdd', nose: '#ff8fab' },
      bunny: { body: '#ffc8dd', ear: '#ffafcc', accent: '#fff0f6', eye: '#a2d2ff', nose: '#ff758f' },
      fox:   { body: '#ff9e44', ear: '#d95d1e', accent: '#fff5eb', eye: '#80ed99', nose: '#3d251e' }
    };
    const p = palettes[species] || palettes.dog;

    // Uši podle druhu postavičky
    let earsSVG = '';
    if (species === 'dog') {
      earsSVG = `
        <ellipse cx="22" cy="48" rx="11" ry="22" transform="rotate(18 22 48)" fill="${p.ear}"/>
        <ellipse cx="78" cy="48" rx="11" ry="22" transform="rotate(-18 78 48)" fill="${p.ear}"/>
      `;
    } else if (species === 'cat' || species === 'fox') {
      earsSVG = `
        <polygon points="20,42 26,12 44,32" fill="${p.ear}"/>
        <polygon points="24,39 28,18 40,32" fill="#ffc8dd"/>
        <polygon points="80,42 74,12 56,32" fill="${p.ear}"/>
        <polygon points="76,39 72,18 60,32" fill="#ffc8dd"/>
      `;
    } else if (species === 'bunny') {
      earsSVG = `
        <ellipse cx="35" cy="20" rx="8" ry="22" transform="rotate(-10 35 20)" fill="${p.body}"/>
        <ellipse cx="35" cy="20" rx="4" ry="16" transform="rotate(-10 35 20)" fill="#ff8fab"/>
        <ellipse cx="65" cy="20" rx="8" ry="22" transform="rotate(10 65 20)" fill="${p.body}"/>
        <ellipse cx="65" cy="20" rx="4" ry="16" transform="rotate(10 65 20)" fill="#ff8fab"/>
      `;
    }

    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <!-- Ocásek -->
        <path d="M 66 84 Q 88 76 82 62" stroke="${p.ear}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <!-- Tělíčko figurky -->
        <ellipse cx="50" cy="82" rx="18" ry="15" fill="${p.body}"/>
        <ellipse cx="50" cy="83" rx="11" ry="10" fill="${p.accent}"/>
        <!-- Tlapky -->
        <circle cx="38" cy="92" r="6" fill="${p.accent}"/>
        <circle cx="62" cy="92" r="6" fill="${p.accent}"/>
        <!-- Obojek se srdíčkem -->
        <rect x="37" y="68" width="26" height="5" rx="2.5" fill="#ff7eb9"/>
        <circle cx="50" cy="72" r="3.5" fill="#ffd64d"/>

        <!-- Uši -->
        ${earsSVG}

        <!-- Velká LPS hlava -->
        <ellipse cx="50" cy="45" rx="31" ry="27" fill="${p.body}"/>
        <ellipse cx="50" cy="52" rx="22" ry="16" fill="${p.accent}"/>

        <!-- Velké LPS oči s třpytivými odlesky -->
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

        <!-- Tvářičky -->
        <ellipse cx="25" cy="52" rx="4" ry="2.5" fill="#ff8fab" opacity="0.6"/>
        <ellipse cx="75" cy="52" rx="4" ry="2.5" fill="#ff8fab" opacity="0.6"/>

        <!-- Čumáček a úsměv -->
        <ellipse cx="50" cy="53" rx="4" ry="2.8" fill="${p.nose}"/>
        <path d="M 45 57 Q 50 61 55 57" stroke="${p.nose}" stroke-width="2" stroke-linecap="round" fill="none"/>
      </svg>
    `;
  },

  init() {
    this.bindPetEvents();
    this.startNeedsDecayLoop();
  },

  bindPetEvents() {
    document.querySelectorAll('.pet-slot').forEach(petSlot => {
      petSlot.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(petSlot.dataset.roomId);
        this.careForPet(roomId, 'all');
      });
    });

    document.querySelectorAll('.room .need').forEach(needEl => {
      needEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(needEl.closest('.room')?.dataset.roomId);
        this.careForPet(roomId, needEl.dataset.need);
      });
    });
  },

  careForPet(roomId, action = 'all') {
    const state = GameStorage.state;
    const room = state?.rooms.find(r => r.id === roomId);
    if (!room || room.locked || !room.pet) return;

    const pet = room.pet;
    let didSomething = false;

    if ((action === 'hunger' || action === 'all') && pet.hunger < 100) {
      pet.hunger = Math.min(100, pet.hunger + (room.furniture.bowl ? 35 : 20));
      didSomething = true;
    }
    if ((action === 'fun' || action === 'all') && pet.fun < 100) {
      pet.fun = Math.min(100, pet.fun + (room.furniture.toy ? 35 : 20));
      didSomething = true;
    }
    if ((action === 'energy' || action === 'all') && pet.energy < 100) {
      pet.energy = Math.min(100, pet.energy + (room.furniture.bed ? 35 : 20));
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
        state.coins += 200;
        return null;
      }
    }

    const ownedIds = state.rooms.filter(r => r.pet).map(r => r.pet.id);
    let candidate = preferRare
      ? this.PET_POOL.find(p => p.rare && !ownedIds.includes(p.id))
      : this.PET_POOL.find(p => !ownedIds.includes(p.id));
    if (!candidate) candidate = this.PET_POOL[0];

    freeRoom.pet = {
      id: candidate.id,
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
    }, 14000);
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
