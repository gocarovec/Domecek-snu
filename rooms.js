/**
 * rooms.js
 * Vykreslí 7patrový činžovní dům se schodištěm a realistickým vektorovým nábytkem v pokojích i v obchodě.
 */

const GameRooms = {
  FURNITURE_CATALOG: {
    bed:    { name: 'Pohovka / Pelíšek',   price: 40 },
    bowl:   { name: 'Miska s dobrotami',   price: 20 },
    toy:    { name: 'Domeček na hraní',    price: 30 },
    rug:    { name: 'Měkký koberec',       price: 60 },
    window: { name: 'Okno se závěsy',      price: 50 },
    lamp:   { name: 'Stojatá lampa',       price: 35 },
    decor:  { name: 'Polička s rostlinou', price: 45 }
  },

  ROMAN_FLOORS: {
    1: 'I. PATRO', 2: 'II. PATRO', 3: 'III. PATRO', 4: 'IV. PATRO',
    5: 'V. PATRO', 6: 'VI. PATRO', 7: 'VII. PATRO'
  },

  /**
   * Vektorové ilustrace nábytku v architektonickém stylu podle tvé fotky
   */
  getFurnitureSVG(type) {
    const svgs = {
      bed: `
        <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="64" width="8" height="12" rx="2" fill="#8d5b3c"/>
          <rect x="98" y="64" width="8" height="12" rx="2" fill="#8d5b3c"/>
          <rect x="10" y="24" width="100" height="32" rx="10" fill="#74b9ff"/>
          <rect x="4" y="34" width="16" height="30" rx="6" fill="#5aa2e8"/>
          <rect x="100" y="34" width="16" height="30" rx="6" fill="#5aa2e8"/>
          <rect x="16" y="44" width="88" height="22" rx="6" fill="#a2d2ff"/>
          <rect x="24" y="28" width="24" height="16" rx="5" fill="#ffc8dd"/>
          <rect x="72" y="28" width="24" height="16" rx="5" fill="#fff3b0"/>
        </svg>`,
      bowl: `
        <svg viewBox="0 0 60 44" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="30" cy="18" rx="18" ry="8" fill="#d97b66"/>
          <circle cx="24" cy="15" r="4" fill="#8d5b3c"/>
          <circle cx="31" cy="14" r="4.5" fill="#a47148"/>
          <circle cx="36" cy="16" r="4" fill="#8d5b3c"/>
          <path d="M 8 20 L 52 20 L 46 38 L 14 38 Z" fill="#ff7eb9"/>
          <path d="M 12 27 L 48 27" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="4 3"/>
        </svg>`,
      toy: `
        <svg viewBox="0 0 90 105" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="92" width="70" height="10" rx="4" fill="#c99763"/>
          <rect x="22" y="48" width="12" height="44" fill="#e6ccb2"/>
          <rect x="56" y="32" width="12" height="60" fill="#e6ccb2"/>
          <rect x="16" y="42" width="38" height="32" rx="6" fill="#ffafcc"/>
          <circle cx="35" cy="58" r="10" fill="#7f4f24"/>
          <rect x="44" y="24" width="36" height="10" rx="4" fill="#cdb4db"/>
          <circle cx="52" cy="48" r="6" fill="#ffd166"/>
          <line x1="52" y1="34" x2="52" y2="42" stroke="#7f4f24" stroke-width="2"/>
        </svg>`,
      rug: `
        <svg viewBox="0 0 200 46" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="100" cy="24" rx="94" ry="18" fill="#ffc8dd"/>
          <ellipse cx="100" cy="24" rx="82" ry="13" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="6 4"/>
          <ellipse cx="100" cy="24" rx="64" ry="9" fill="#ffe5ec"/>
        </svg>`,
      window: `
        <svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="8" width="72" height="72" rx="4" fill="#bde0fe" stroke="#ffffff" stroke-width="5"/>
          <circle cx="64" cy="26" r="8" fill="#fff3b0"/>
          <path d="M 24 44 Q 36 36 48 44 Z" fill="#ffffff" opacity="0.8"/>
          <line x1="50" y1="8" x2="50" y2="80" stroke="#ffffff" stroke-width="4"/>
          <line x1="14" y1="44" x2="86" y2="44" stroke="#ffffff" stroke-width="4"/>
          <path d="M 10 6 L 30 6 Q 22 44 12 82 L 8 82 Z" fill="#ff8fab"/>
          <path d="M 90 6 L 70 6 Q 78 44 88 82 L 92 82 Z" fill="#ff8fab"/>
          <rect x="6" y="4" width="88" height="5" rx="2.5" fill="#8d5b3c"/>
        </svg>`,
      lamp: `
        <svg viewBox="0 0 54 130" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="27" cy="122" rx="16" ry="5" fill="#8d5b3c"/>
          <rect x="24" y="42" width="6" height="80" fill="#b08968"/>
          <polygon points="10,44 44,44 36,12 18,12" fill="#ffd166"/>
          <polygon points="10,44 44,44 50,70 4,70" fill="#fff3b0" opacity="0.45"/>
        </svg>`,
      decor: `
        <svg viewBox="0 0 110 72" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="48" width="90" height="7" rx="3" fill="#b08968"/>
          <rect x="22" y="55" width="6" height="8" fill="#7f5539"/>
          <rect x="82" y="55" width="6" height="8" fill="#7f5539"/>
          <polygon points="22,48 38,48 35,32 25,32" fill="#e07a5f"/>
          <circle cx="30" cy="24" r="9" fill="#5ac997"/>
          <circle cx="23" cy="28" r="6" fill="#80ed99"/>
          <circle cx="37" cy="28" r="6" fill="#80ed99"/>
          <rect x="52" y="12" width="22" height="28" rx="3" fill="#ffffff" stroke="#c8b6ff" stroke-width="3"/>
          <circle cx="63" cy="26" r="5" fill="#ff8fab"/>
          <rect x="80" y="26" width="8" height="22" rx="1" fill="#74b9ff"/>
          <rect x="89" y="29" width="7" height="19" rx="1" fill="#ffd166"/>
        </svg>`
    };
    return svgs[type] || '';
  },

  init() {
    this.buildTenementHTML();
    this.renderShopPreviews();
    this.bindShopEvents();
  },

  renderShopPreviews() {
    Object.keys(this.FURNITURE_CATALOG).forEach(type => {
      const previewEl = document.querySelector(`[data-shop-preview="${type}"]`);
      if (previewEl) {
        previewEl.innerHTML = this.getFurnitureSVG(type);
      }
    });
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
    const slots = ['rug', 'window', 'decor', 'bed', 'bowl', 'toy', 'lamp']
      .map(type => `
        <button class="furniture-slot" data-furniture-slot="${type}" data-room-id="${roomId}" type="button" title="${this.FURNITURE_CATALOG[type].name}">
          <span data-furniture-icon style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"></span>
          <span class="slot-empty-mark">+</span>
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
        if (iconEl) iconEl.innerHTML = owned ? this.getFurnitureSVG(type) : '';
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