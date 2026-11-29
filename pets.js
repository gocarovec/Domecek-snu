/**
 * pets.js
 * Správa mazlíčků, jejich potřeb (hlad, zábava, energie), interakcí a získávání nových postaviček.
 */

const GamePets = {
  // Katalog mazlíčků, které lze získat za úkoly
  PET_POOL: [
    { id: 'pet_bunny',   name: 'Králíček',  avatar: '🐰', rare: false },
    { id: 'pet_cat',     name: 'Kočička',   avatar: '🐱', rare: false },
    { id: 'pet_hamster', name: 'Křeček',    avatar: '🐹', rare: false },
    { id: 'pet_panda',   name: 'Panda',     avatar: '🐼', rare: false },
    { id: 'pet_fox',     name: 'Lištička',  avatar: '🦊', rare: true  }
  ],

  decayTimer: null,

  init() {
    this.bindPetEvents();
    this.startNeedsDecayLoop();
  },

  /**
   * Klikání na mazlíčky a na ukazatele potřeb v pokojích
   */
  bindPetEvents() {
    // Kliknutí přímo na mazlíčka = pohlazení / hraní + kompletní péče
    document.querySelectorAll('.pet-slot').forEach(petSlot => {
      petSlot.style.cursor = 'pointer';
      petSlot.title = 'Klikni pro pohlazení a péči o mazlíčka!';

      petSlot.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(petSlot.dataset.roomId);
        this.careForPet(roomId, 'all');
      });
    });

    // Kliknutí na konkrétní ukazatel potřeby (hlad / zábava / energie)
    document.querySelectorAll('.room .need').forEach(needEl => {
      needEl.style.cursor = 'pointer';
      needEl.title = 'Klikni pro doplnění této potřeby';

      needEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomEl = needEl.closest('.room');
        const roomId = Number(roomEl?.dataset.roomId);
        const needType = needEl.dataset.need; // 'hunger' | 'fun' | 'energy'
        this.careForPet(roomId, needType);
      });
    });
  },

  /**
   * Postará se o mazlíčka v daném pokoji
   * action: 'hunger' | 'fun' | 'energy' | 'all'
   */
  careForPet(roomId, action = 'all') {
    const state = GameStorage.state;
    if (!state) return;

    const room = state.rooms.find(r => r.id === roomId);
    if (!room || room.locked || !room.pet) return;

    const pet = room.pet;
    let didSomething = false;

    // Bonus za koupený nábytek v pokoji
    const bowlBonus = room.furniture.bowl ? 15 : 0;
    const toyBonus  = room.furniture.toy  ? 15 : 0;
    const bedBonus  = room.furniture.bed  ? 15 : 0;

    if ((action === 'hunger' || action === 'all') && pet.hunger < 100) {
      pet.hunger = Math.min(100, pet.hunger + 25 + bowlBonus);
      didSomething = true;
      if (window.GameQuests) GameQuests.addProgress('feeding', 1);
    }

    if ((action === 'fun' || action === 'all') && pet.fun < 100) {
      pet.fun = Math.min(100, pet.fun + 25 + toyBonus);
      didSomething = true;
      if (window.GameQuests) GameQuests.addProgress('playtime', 1);
    }

    if ((action === 'energy' || action === 'all') && pet.energy < 100) {
      pet.energy = Math.min(100, pet.energy + 25 + bedBonus);
      didSomething = true;
    }

    if (didSomething) {
      // Malá odměna v mincích za péči + započítání do denní péče
      state.coins += 5;
      if (window.GameQuests) GameQuests.addProgress('daily-care', 1);

      // Krátká animace radosti
      const avatarEl = document.querySelector(`.room[data-room-id="${roomId}"] [data-pet-avatar]`);
      if (avatarEl) {
        avatarEl.style.transform = 'scale(1.25)';
        setTimeout(() => { avatarEl.style.transform = ''; }, 200);
      }

      GameStorage.saveCurrentGame();
      GameApp.refreshAllUI();
    }
  },

  /**
   * Nastěhuje nového mazlíčka do prvního volného odemčeného pokoje
   */
  unlockNewPet(preferRare = false) {
    const state = GameStorage.state;
    if (!state) return null;

    // Najdeme volný odemčený pokoj (nebo automaticky odemkneme první zamčený, pokud jsou všechny plné)
    let freeRoom = state.rooms.find(r => !r.locked && r.pet === null);
    if (!freeRoom) {
      freeRoom = state.rooms.find(r => r.locked);
      if (freeRoom) {
        freeRoom.locked = false;
      } else {
        alert('Všechny pokoje v domečku už jsou plné mazlíčků! Získáváš bonus 200 🪙!');
        state.coins += 200;
        return null;
      }
    }

    // Vybereme mazlíčka, kterého hráč ještě nemá
    const ownedIds = state.rooms.filter(r => r.pet).map(r => r.pet.id);
    let candidate = null;

    if (preferRare) {
      candidate = this.PET_POOL.find(p => p.rare && !ownedIds.includes(p.id));
    }
    if (!candidate) {
      candidate = this.PET_POOL.find(p => !ownedIds.includes(p.id)) || this.PET_POOL[0];
    }

    freeRoom.pet = {
      id: candidate.id,
      name: candidate.name,
      avatar: candidate.avatar,
      hunger: 90,
      fun: 90,
      energy: 95
    };

    return freeRoom.pet;
  },

  /**
   * Pravidelné jemné klesání potřeb každých 12 sekund, když je hráč ve hře
   */
  startNeedsDecayLoop() {
    if (this.decayTimer) clearInterval(this.decayTimer);

    this.decayTimer = setInterval(() => {
      const state = GameStorage.state;
      const gameScreen = document.getElementById('screen-game');
      if (!state || !gameScreen || gameScreen.classList.contains('hidden')) return;

      let changed = false;
      state.rooms.forEach(room => {
        if (!room.locked && room.pet) {
          room.pet.hunger = Math.max(0, room.pet.hunger - 2);
          room.pet.fun    = Math.max(0, room.pet.fun - 2);
          room.pet.energy = Math.max(0, room.pet.energy - 1);
          changed = true;
        }
      });

      if (changed) {
        GameStorage.saveCurrentGame();
        this.renderPets();
      }
    }, 12000);
  },

  /**
   * Vykreslí mazlíčky a stav jejich potřeb ve všech pokojích
   */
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
        if (ownerEl) ownerEl.textContent = 'Zamčeno';
        if (avatarEl) avatarEl.textContent = '';
        if (nameEl) nameEl.textContent = 'Žádný mazlíček';
        this.updateNeedBars(roomEl, 0, 0, 0);
        return;
      }

      if (!room.pet) {
        if (ownerEl) ownerEl.textContent = 'Volný pokoj';
        if (avatarEl) avatarEl.textContent = '';
        if (nameEl) nameEl.textContent = 'Žádný mazlíček';
        this.updateNeedBars(roomEl, 0, 0, 0);
      } else {
        if (ownerEl) ownerEl.textContent = `${room.pet.avatar} ${room.pet.name}`;
        if (avatarEl) avatarEl.textContent = room.pet.avatar;
        if (nameEl) nameEl.textContent = room.pet.name;
        this.updateNeedBars(roomEl, room.pet.hunger, room.pet.fun, room.pet.energy);
      }
    });
  },

  updateNeedBars(roomEl, hunger, fun, energy) {
    const values = { hunger, fun, energy };
    Object.entries(values).forEach(([needKey, val]) => {
      const needWrap = roomEl.querySelector(`.need[data-need="${needKey}"]`);
      if (!needWrap) return;

      const bar = needWrap.querySelector('[data-need-bar]');
      const txt = needWrap.querySelector('[data-need-value]');
      if (bar) bar.style.width = `${val}%`;
      if (txt) txt.textContent = val;
    });
  }
};

window.GamePets = GamePets;