/**
 * rooms.js
 * Správa pokojů, odemykání nových pokojů a obchod se 7 druhy nábytku.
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

  init() {
    this.bindRoomEvents();
    this.bindShopEvents();
  },

  /**
   * Události na pokojích (výběr pokoje, kliknutí na slot nábytku, odemknutí pokoje)
   */
  bindRoomEvents() {
    // Tlačítka pro odemknutí zamčených pokojů (4, 5, 6)
    document.querySelectorAll('.btn-unlock-room').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(btn.dataset.roomId);
        this.unlockRoom(roomId);
      });
    });

    // Kliknutí na slot nábytku v pokoji -> vybere pokoj a otevře obchod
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

    // Kliknutí na pokoj ho nastaví jako aktivní pro obchod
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

  /**
   * Události v modálním okně obchodu
   */
  bindShopEvents() {
    document.querySelectorAll('#shop-grid .btn-buy').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.furnitureType;
        this.buyFurniture(type);
      });
    });
  },

  /**
   * Odemkne zamčený pokoj za mince
   */
  unlockRoom(roomId) {
    const state = GameStorage.state;
    if (!state) return;

    const room = state.rooms.find(r => r.id === roomId);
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

  /**
   * Koupí a umístí vybraný kus nábytku do aktivního pokoje
   */
  buyFurniture(type) {
    const state = GameStorage.state;
    if (!state) return;

    const room = state.rooms.find(r => r.id === state.selectedRoomId) || state.rooms[0];
    const item = this.FURNITURE_CATALOG[type];
    if (!room || !item || room.locked) return;

    if (room.furniture[type]) {
      alert('Tento kus nábytku už v tomto pokoji máš!');
      return;
    }

    if (state.coins < item.price) {
      alert(`Nemáš dostatek mincí! Potřebuješ ${item.price} 🪙.`);
      return;
    }

    // Odečtení peněz a umístění nábytku
    state.coins -= item.price;
    room.furniture[type] = true;

    // Započítání do úkolu 4 (Zařizování pokoje)
    if (window.GameQuests) {
      GameQuests.addProgress('decorate', 1);
    }

    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
    this.renderShop();
  },

  /**
   * Vykreslí stav všech 6 pokojů (zámky + nábytek)
   */
  renderRooms() {
    const state = GameStorage.state;
    if (!state) return;

    state.rooms.forEach(room => {
      const roomEl = document.querySelector(`.room[data-room-id="${room.id}"]`);
      if (!roomEl) return;

      // Stav zamčení
      roomEl.dataset.locked = String(room.locked);
      if (room.locked) {
        roomEl.classList.add('is-locked');
      } else {
        roomEl.classList.remove('is-locked');
      }

      // Vykreslení 7 slotů na nábytek
      Object.keys(this.FURNITURE_CATALOG).forEach(type => {
        const slotEl = roomEl.querySelector(`.furniture-slot[data-furniture-slot="${type}"]`);
        if (!slotEl) return;

        const iconEl = slotEl.querySelector('[data-furniture-icon]');
        const isOwned = Boolean(room.furniture[type]);

        if (isOwned) {
          slotEl.classList.add('is-filled');
          if (iconEl) iconEl.textContent = this.FURNITURE_CATALOG[type].icon;
        } else {
          slotEl.classList.remove('is-filled');
          if (iconEl) iconEl.textContent = '';
        }
      });
    });

    this.highlightSelectedRoom();
  },

  /**
   * Vizuálně zvýrazní aktuálně vybraný pokoj
   */
  highlightSelectedRoom() {
    const selectedId = GameStorage.state?.selectedRoomId || 1;
    document.querySelectorAll('.room').forEach(roomEl => {
      const id = Number(roomEl.dataset.roomId);
      roomEl.style.outline = (id === selectedId && !roomEl.classList.contains('is-locked'))
        ? '3px solid var(--c-pink-strong)'
        : 'none';
    });
  },

  /**
   * Aktualizuje obsah modálního okna Obchod podle vybraného pokoje
   */
  renderShop() {
    const state = GameStorage.state;
    if (!state) return;

    const room = state.rooms.find(r => r.id === state.selectedRoomId && !r.locked)
      || state.rooms.find(r => !r.locked);

    if (!room) return;
    state.selectedRoomId = room.id;

    // Hlavička obchodu - vybraný pokoj
    const targetWrap = document.getElementById('shop-target-room');
    const targetName = targetWrap?.querySelector('[data-shop-target-name]');
    if (targetWrap) targetWrap.dataset.roomId = room.id;
    if (targetName) {
      const petSuffix = room.pet ? ` (${room.pet.avatar} ${room.pet.name})` : ' (Volný pokoj)';
      targetName.textContent = `Pokoj ${room.id}${petSuffix}`;
    }

    // Jednotlivé položky nábytku
    document.querySelectorAll('#shop-grid .shop-item').forEach(itemEl => {
      const type = itemEl.dataset.furnitureType;
      const itemData = this.FURNITURE_CATALOG[type];
      const btn = itemEl.querySelector('.btn-buy');
      if (!itemData || !btn) return;

      const owned = Boolean(room.furniture[type]);
      itemEl.dataset.owned = String(owned);

      if (owned) {
        itemEl.classList.add('is-owned');
        btn.disabled = true;
        btn.textContent = 'Vybaveno ✔';
      } else {
        itemEl.classList.remove('is-owned');
        btn.disabled = state.coins < itemData.price;
        btn.textContent = 'Koupit';
      }
    });
  }
};

window.GameRooms = GameRooms;