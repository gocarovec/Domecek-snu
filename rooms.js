/**
 * rooms.js
 * Automaticky vykreslí 7patrový činžovní dům (od 7. patra dolů po 1. patro)
 * s reálným centrálním schodištěm uprostřed a stará se o 7 druhů nábytku.
 */

const GameRooms = {
  FURNITURE_CATALOG: {
    bed:    { name: 'Pelíšek',          icon: '🛏️', price: 40 },
    bowl:   { name: 'Miska na jídlo',   icon: '🥣', price: 20 },
    toy:    { name: 'Hračka',           icon: '🧸', price: 30 },
    rug:    { name: 'Tapeta / koberec', icon: '🎨', price: 60 },
    window: { name: 'Okno',             icon: '🪟', price: 50 },
    lamp:   { name: 'Lampička',         icon: '💡', price: 35 },
    decor:  { name: 'Dekorace',         icon: '🪴', price: 45 }
  },

  ROMAN_FLOORS: {
    1: 'I. PATRO',
    2: 'II. PATRO',
    3: 'III. PATRO',
    4: 'IV. PATRO',
    5: 'V. PATRO',
    6: 'VI. PATRO',
    7: 'VII. PATRO'
  },

  init() {
    this.buildTenementHTML();
    this.bindShopEvents();
  },

  buildTenementHTML() {
    const container = document.getElementById('tenement-building');
    if (!container) return;

    let html = '';
    for (let floor = 7; floor >= 1; floor--) {
      const leftId = (floor - 1) * 2 + 1;
      const rightId = (floor - 1) * 2 + 2;

      html += `
        <div class="tenement-story" data-floor="${floor}">
          ${this.createRoomCardHTML(leftId, `${floor}. patro vlevo`)}

          <div class="stairwell-cell" aria-hidden="true">
            <span class="floor-sign">${this.ROMAN_FLOORS[floor]}</span>
            <div class="staircase-interior">
              <div class="apt-door left"></div>
              <div class="real-stairs-flight">
                <div class="stairs-steps"></div>
              </div>
              <div class="apt-door right"></div>
            </div>
          </div>

          ${this.createRoomCardHTML(rightId, `${floor}. patro vpravo`)}
        </div>
      `;
    }

    container.innerHTML = html;
    this.bindRoomEvents();
  },

  createRoomCardHTML(roomId, title) {
    const slots = ['bed', 'bowl', 'toy', 'rug', 'window', 'lamp', 'decor']
      .map(type => `
        <button class="furniture-slot" data-furniture-slot="${type}" data-room-id="${roomId}" type="button">
          <span data-furniture-icon></span><span class="slot-empty-mark">+</span>
        </button>
      `).join('');

    return `
      <article class="room" data-room-id="${roomId}" data-locked="false">
        <header class="room-header">
          <h3 class="room-name">${title}</h3>
          <span class="room-owner" data-room-owner>Volný byt</span>
        </header>
        <div class="room-stage">
          <div class="furniture-slots">${slots}</div>
          <div class="pet-slot" data-pet-slot data-room-id="${roomId}">
            <div class="pet-avatar" data-pet-avatar></div>
            <span class="pet-name" data-pet-name>Volný pokoj</span>
          </div>
        </div>
        <div class="needs">
          <div class="need" data-need="hunger"><span>🍖</span><div class="progress"><div class="progress-fill" data-need-bar></div></div><span class="need-value" data-need-value>0</span></div>
          <div class="need" data-need="fun"><span>🎈</span><div class="progress"><div class="progress-fill" data-need-bar></div></div><span class="need-value" data-need-value>0</span></div>
          <div class="need" data-need="energy"><span>✨</span><div class="progress"><div class="progress-fill" data-need-bar></div></div><span class="need-value" data-need-value>0</span></div>
        </div>
        <div class="lock-overlay">
          <span style="font-size:2.1rem">🔒</span>
          <strong>Byt je zamčený</strong>
          <button class="btn btn-secondary btn-unlock-room" data-room-id="${roomId}" type="button">Odemknout</button>
        </div>
      </article>
    `;
  },

  bindRoomEvents() {
    document.querySelectorAll('.btn-unlock-room').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.unlockRoom(Number(btn.dataset.roomId));
      });
    });

    document.querySelectorAll('.furniture-slot').forEach(slot => {
      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(slot.dataset.roomId);
        const state = GameStorage.state;
        const room = state?.rooms.find(r => r.id === roomId);
        if (!room || room.locked) return;

        state.selectedRoomId = roomId;
        this.renderShop();
        GameApp.toggleModal('shop', true);
      });
    });

    document.querySelectorAll('.room').forEach(roomEl => {
      roomEl.addEventListener('click', () => {
        const roomId = Number(roomEl.dataset.roomId);
        const state = GameStorage.state;
        const room = state?.rooms.find(r => r.id === roomId);
        if (room && !room.locked) {
          state.selectedRoomId = roomId;
          this.highlightSelectedRoom();
        }
      });
    });

    document.querySelectorAll('.pet-slot').forEach(petSlot => {
      petSlot.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.GamePets) GamePets.careForPet(Number(petSlot.dataset.roomId), 'all');
      });
    });

    document.querySelectorAll('.room .need').forEach(needEl => {
      needEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(needEl.closest('.room')?.dataset.roomId);
        if (window.GamePets) GamePets.careForPet(roomId, needEl.dataset.need);
      });
    });
  },

  bindShopEvents() {
    document.querySelectorAll('#shop-grid .btn-buy').forEach(btn => {
      btn.addEventListener('click', () => {
        this.buyFurniture(btn.dataset.furnitureType);
      });
    });
  },

  unlockRoom(roomId) {
    const state = GameStorage.state;
    const room = state?.rooms.find(r => r.id === roomId);
    if (!room || !room.locked) return;

    if (state.coins < room.unlockCost) {
      this.showNotice(`Nemáš dostatek peněz! Potřebuješ ${room.unlockCost} 🪙.`);
      return;
    }

    state.coins -= room.unlockCost;
    room.locked = false;
    state.selectedRoomId = roomId;
    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
  },

  buyFurniture(type) {
    const state = GameStorage.state;
    if (!state) return;

    const room = state.rooms.find(r => r.id === state.selectedRoomId) || state.rooms[0];
    const item = this.FURNITURE_CATALOG[type];
    if (!room || !item || room.locked || room.furniture[type]) return;

    if (state.coins < item.price) {
      this.showNotice(`Nemáš dostatek mincí! Potřebuješ ${item.price} 🪙.`);
      return;
    }

    state.coins -= item.price;
    room.furniture[type] = true;
    if (window.GameQuests) GameQuests.addProgress('decorate', 1);

    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
    this.renderShop();
  },

  showNotice(text) {
    const targetName = document.querySelector('#shop-target-room [data-shop-target-name]');
    if (targetName) {
      const prev = targetName.textContent;
      targetName.textContent = text;
      setTimeout(() => { this.renderShop(); }, 2000);
    }
  },

  renderRooms() {
    const state = GameStorage.state;
    if (!state) return;

    state.rooms.forEach(room => {
      const roomEl = document.querySelector(`.room[data-room-id="${room.id}"]`);
      if (!roomEl) return;

      roomEl.dataset.locked = String(room.locked);
      roomEl.classList.toggle('is-locked', room.locked);

      const unlockBtn = roomEl.querySelector('.btn-unlock-room');
      if (unlockBtn) {
        unlockBtn.textContent = `Odemknout za 🪙 ${room.unlockCost}`;
      }

      Object.keys(this.FURNITURE_CATALOG).forEach(type => {
        const slotEl = roomEl.querySelector(`.furniture-slot[data-furniture-slot="${type}"]`);
        if (!slotEl) return;
        const iconEl = slotEl.querySelector('[data-furniture-icon]');
        const owned = Boolean(room.furniture[type]);

        slotEl.classList.toggle('is-filled', owned);
        if (iconEl) iconEl.textContent = owned ? this.FURNITURE_CATALOG[type].icon : '';
      });
    });

    this.highlightSelectedRoom();
  },

  highlightSelectedRoom() {
    const selectedId = GameStorage.state?.selectedRoomId || 1;
    document.querySelectorAll('.room').forEach(roomEl => {
      const id = Number(roomEl.dataset.roomId);
      roomEl.style.boxShadow = (id === selectedId && !roomEl.classList.contains('is-locked'))
        ? 'inset 0 0 0 4px var(--c-pink-strong)'
        : 'none';
    });
  },

  renderShop() {
    const state = GameStorage.state;
    if (!state) return;

    const room = state.rooms.find(r => r.id === state.selectedRoomId && !r.locked)
      || state.rooms.find(r => !r.locked);
    if (!room) return;
    state.selectedRoomId = room.id;

    const targetName = document.querySelector('#shop-target-room [data-shop-target-name]');
    if (targetName) {
      const petSuffix = room.pet ? ` (${room.pet.name})` : ' (Volný byt)';
      targetName.textContent = `${room.label}${petSuffix}`;
    }

    document.querySelectorAll('#shop-grid .shop-item').forEach(itemEl => {
      const type = itemEl.dataset.furnitureType;
      const itemData = this.FURNITURE_CATALOG[type];
      const btn = itemEl.querySelector('.btn-buy');
      const owned = Boolean(room.furniture[type]);

      itemEl.classList.toggle('is-owned', owned);
      btn.disabled = owned || state.coins < itemData.price;
      btn.textContent = owned ? 'Vybaveno ✔' : 'Koupit';
    });
  }
};

window.GameRooms = GameRooms;