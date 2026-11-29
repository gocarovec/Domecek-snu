/**
 * rooms.js
 * Správa 4 bytů v činžovním domě (2 vlevo od schodů, 2 vpravo od schodů) a 7 druhů nábytku.
 */

const GameRooms = {
  ROOM_LABELS: {
    1: '1. patro vlevo',
    2: '2. patro vlevo',
    3: '1. patro vpravo',
    4: '2. patro vpravo'
  },

  FURNITURE_CATALOG: {
    bed:    { name: 'Pelíšek',          icon: '🛏️', price: 40 },
    bowl:   { name: 'Miska na jídlo',   icon: '🥣', price: 20 },
    toy:    { name: 'Hračka',           icon: '🧸', price: 30 },
    rug:    { name: 'Tapeta / koberec', icon: '🎨', price: 60 },
    window: { name: 'Okno',             icon: '🪟', price: 50 },
    lamp:   { name: 'Lampička',         icon: '💡', price: 35 },
    decor:  { name: 'Dekorace',         icon: '🪴', price: 45 }
  },

  init() {
    this.bindRoomEvents();
    this.bindShopEvents();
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
      alert(`Nemáš dostatek peněz! Potřebuješ ${room.unlockCost} 🪙.`);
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
    if (!room || !item || room.locked) return;

    if (room.furniture[type]) return;
    if (state.coins < item.price) {
      alert(`Nemáš dostatek mincí! Potřebuješ ${item.price} 🪙.`);
      return;
    }

    state.coins -= item.price;
    room.furniture[type] = true;
    if (window.GameQuests) GameQuests.addProgress('decorate', 1);

    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
    this.renderShop();
  },

  renderRooms() {
    const state = GameStorage.state;
    if (!state) return;

    state.rooms.forEach(room => {
      const roomEl = document.querySelector(`.room[data-room-id="${room.id}"]`);
      if (!roomEl) return;

      roomEl.dataset.locked = String(room.locked);
      roomEl.classList.toggle('is-locked', room.locked);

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
      const label = this.ROOM_LABELS[room.id] || `Pokoj ${room.id}`;
      const petSuffix = room.pet ? ` (${room.pet.name})` : ' (Volný byt)';
      targetName.textContent = `${label}${petSuffix}`;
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
