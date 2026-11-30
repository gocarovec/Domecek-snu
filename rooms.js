/**
 * rooms.js
 * Vykreslí 7patrový činžovní dům se schodištěm, 5 barev stěn, 5 barev nábytku a 3 úrovně vylepšení.
 */

const GameRooms = {
  FURNITURE_CATALOG: {
    bed:    { name: 'Pohovka / Pelíšek',   basePrice: 40 },
    bowl:   { name: 'Miska s dobrotami',   basePrice: 20 },
    toy:    { name: 'Domeček na hraní',    basePrice: 30 },
    rug:    { name: 'Měkký koberec',       basePrice: 60 },
    window: { name: 'Okno se závěsy',      basePrice: 50 },
    lamp:   { name: 'Stojatá lampa',       basePrice: 35 },
    decor:  { name: 'Polička s rostlinou', basePrice: 45 }
  },

  FURNITURE_COLORS: {
    pastel: { label: 'Růžová',   main: '#ff8fab', light: '#ffc8dd', dark: '#fb6f92', hex: '#ff8fab' },
    blue:   { label: 'Modrá',    main: '#62aef7', light: '#bde0fe', dark: '#3a86ff', hex: '#62aef7' },
    mint:   { label: 'Mátová',   main: '#5ac997', light: '#c4f5e1', dark: '#2d9d6c', hex: '#5ac997' },
    lilac:  { label: 'Fialová',  main: '#9b7bf7', light: '#e0cfff', dark: '#724cf9', hex: '#9b7bf7' },
    gold:   { label: 'Sluneční', main: '#f6ad55', light: '#fff3b0', dark: '#dd6b20', hex: '#f6ad55' }
  },

  ROMAN_FLOORS: {
    1: 'I. PATRO', 2: 'II. PATRO', 3: 'III. PATRO', 4: 'IV. PATRO',
    5: 'V. PATRO', 6: 'VI. PATRO', 7: 'VII. PATRO'
  },

  getFurnitureSVG(type, level = 1, colorKey = 'pastel') {
    const c = this.FURNITURE_COLORS[colorKey] || this.FURNITURE_COLORS.pastel;
    const trim = level === 3 ? '#ffd64d' : (level === 2 ? '#ffffff' : 'none');
    const stars = level >= 2
      ? `<circle cx="105" cy="14" r="6" fill="#ffd64d"/><text x="105" y="17" font-size="9" text-anchor="middle" fill="#4a3f5c" font-weight="bold">${level}</text>`
      : '';

    const svgs = {
      bed: `
        <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="64" width="8" height="12" rx="2" fill="#8d5b3c"/>
          <rect x="98" y="64" width="8" height="12" rx="2" fill="#8d5b3c"/>
          <rect x="10" y="24" width="100" height="32" rx="10" fill="${c.main}" stroke="${trim}" stroke-width="2.5"/>
          <rect x="4" y="34" width="16" height="30" rx="6" fill="${c.dark}"/>
          <rect x="100" y="34" width="16" height="30" rx="6" fill="${c.dark}"/>
          <rect x="16" y="44" width="88" height="22" rx="6" fill="${c.light}"/>
          <rect x="24" y="28" width="24" height="16" rx="5" fill="#ffffff"/>
          ${level >= 2 ? '<rect x="72" y="28" width="24" height="16" rx="5" fill="#fff3b0"/>' : ''}
          ${level === 3 ? '<circle cx="60" cy="36" r="7" fill="#ffd64d"/>' : ''}
          ${stars}
        </svg>`,
      bowl: `
        <svg viewBox="0 0 60 44" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="30" cy="18" rx="18" ry="8" fill="#d97b66"/>
          <circle cx="24" cy="15" r="4" fill="#8d5b3c"/>
          <circle cx="31" cy="14" r="4.5" fill="#a47148"/>
          ${level >= 2 ? '<circle cx="36" cy="15" r="4.5" fill="#ffd64d"/>' : ''}
          <path d="M 8 20 L 52 20 L 46 38 L 14 38 Z" fill="${c.main}" stroke="${trim}" stroke-width="2"/>
          <path d="M 12 27 L 48 27" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="4 3"/>
        </svg>`,
      toy: `
        <svg viewBox="0 0 90 105" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="92" width="70" height="10" rx="4" fill="#c99763"/>
          <rect x="22" y="48" width="12" height="44" fill="#e6ccb2"/>
          <rect x="56" y="32" width="12" height="60" fill="#e6ccb2"/>
          <rect x="16" y="42" width="38" height="32" rx="6" fill="${c.main}" stroke="${trim}" stroke-width="2"/>
          <circle cx="35" cy="58" r="10" fill="#7f4f24"/>
          ${level >= 2 ? `<rect x="44" y="24" width="36" height="10" rx="4" fill="${c.light}"/>` : ''}
          ${level === 3 ? '<circle cx="52" cy="48" r="7" fill="#ffd64d"/>' : ''}
        </svg>`,
      rug: `
        <svg viewBox="0 0 200 46" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="100" cy="24" rx="94" ry="18" fill="${c.light}" stroke="${trim}" stroke-width="2.5"/>
          <ellipse cx="100" cy="24" rx="82" ry="13" fill="none" stroke="${c.main}" stroke-width="2.5" stroke-dasharray="6 4"/>
          ${level >= 2 ? `<ellipse cx="100" cy="24" rx="58" ry="8" fill="${c.main}" opacity="0.35"/>` : ''}
        </svg>`,
      window: `
        <svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="8" width="72" height="72" rx="4" fill="#bde0fe" stroke="#ffffff" stroke-width="5"/>
          <circle cx="64" cy="26" r="8" fill="#fff3b0"/>
          <line x1="50" y1="8" x2="50" y2="80" stroke="#ffffff" stroke-width="4"/>
          <line x1="14" y1="44" x2="86" y2="44" stroke="#ffffff" stroke-width="4"/>
          <path d="M 10 6 L 30 6 Q 22 44 12 82 L 8 82 Z" fill="${c.main}"/>
          <path d="M 90 6 L 70 6 Q 78 44 88 82 L 92 82 Z" fill="${c.main}"/>
          <rect x="6" y="4" width="88" height="5" rx="2.5" fill="${level === 3 ? '#ffd64d' : '#8d5b3c'}"/>
        </svg>`,
      lamp: `
        <svg viewBox="0 0 54 130" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="27" cy="122" rx="16" ry="5" fill="#8d5b3c"/>
          <rect x="24" y="42" width="6" height="80" fill="${level === 3 ? '#ffd64d' : '#b08968'}"/>
          <polygon points="10,44 44,44 36,12 18,12" fill="${c.main}" stroke="${trim}" stroke-width="2"/>
          ${level >= 2 ? '<polygon points="10,44 44,44 50,72 4,72" fill="#fff3b0" opacity="0.5"/>' : ''}
        </svg>`,
      decor: `
        <svg viewBox="0 0 110 72" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="48" width="90" height="7" rx="3" fill="${level === 3 ? '#ffd64d' : '#b08968'}"/>
          <polygon points="22,48 38,48 35,32 25,32" fill="${c.main}"/>
          <circle cx="30" cy="24" r="9" fill="#5ac997"/>
          <circle cx="23" cy="28" r="6" fill="#80ed99"/>
          <circle cx="37" cy="28" r="6" fill="#80ed99"/>
          ${level >= 2 ? `<rect x="52" y="12" width="22" height="28" rx="3" fill="#ffffff" stroke="${c.main}" stroke-width="3"/><circle cx="63" cy="26" r="5" fill="${c.dark}"/>` : ''}
          ${level === 3 ? '<rect x="80" y="24" width="12" height="24" rx="2" fill="#ffd64d"/>' : ''}
        </svg>`
    };
    return svgs[type] || '';
  },

  init() {
    this.buildTenementHTML();
    this.bindWallColorEvents();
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
              <div class="real-stairs-flight"><div class="stairs-steps"></div></div>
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
      <article class="room" data-room-id="${roomId}" data-wall-color="pink" data-locked="false">
        <header class="room-header">
          <h3 class="room-name">${title}</h3>
          <span class="room-owner" data-room-owner>Volný byt</span>
        </header>
        <div class="room-stage">
          <div class="furniture-slots">${slots}</div>
          <div class="pet-slot" data-pet-slot data-room-id="${roomId}" title="Klikni pro péči, krmení nebo hraní">
            <div class="pet-avatar" data-pet-avatar></div>
            <span class="pet-name" data-pet-name>Volný pokoj</span>
          </div>
        </div>
        <div class="needs">
          <div class="need" data-need="hunger" title="Klikni pro nákup a podání jídla"><span>🍖</span><div class="progress"><div class="progress-fill" data-need-bar></div></div><span class="need-value" data-need-value>0</span></div>
          <div class="need" data-need="fun" title="Klikni pro nákup a použití hračky"><span>🎈</span><div class="progress"><div class="progress-fill" data-need-bar></div></div><span class="need-value" data-need-value>0</span></div>
          <div class="need" data-need="energy" title="Klikni pro doplnění energie"><span>✨</span><div class="progress"><div class="progress-fill" data-need-bar></div></div><span class="need-value" data-need-value>0</span></div>
        </div>
        <div class="lock-overlay">
          <span style="font-size:2.1rem">🔒</span>
          <strong>Byt je zamčený</strong>
          <button class="btn btn-secondary btn-unlock-room" data-room-id="${roomId}" type="button">Odemknout</button>
        </div>
      </article>
    `;
  },

  bindWallColorEvents() {
    document.querySelectorAll('#wall-color-dots .color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const state = GameStorage.state;
        const room = state?.rooms.find(r => r.id === state.selectedRoomId);
        if (!room || room.locked) return;
        room.wallColor = dot.dataset.wallColor;
        GameStorage.saveCurrentGame();
        this.renderRooms();
        this.renderShop();
      });
    });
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

    // Kliknutí na postavičku otevře obchod s jídlem, hračkami a energií pro tento byt
    document.querySelectorAll('.pet-slot').forEach(petSlot => {
      petSlot.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(petSlot.dataset.roomId);
        if (window.GamePets) GamePets.openCareForRoom(roomId);
      });
    });

    // Kliknutí na konkrétní ukazatel potřeby otevře příslušnou záložku (jídlo / hračky / energie)
    document.querySelectorAll('.room .need').forEach(needEl => {
      needEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const roomId = Number(needEl.closest('.room')?.dataset.roomId);
        if (window.GamePets) GamePets.openCareForRoom(roomId, needEl.dataset.need);
      });
    });
  },

  unlockRoom(roomId) {
    const state = GameStorage.state;
    const room = state?.rooms.find(r => r.id === roomId);
    if (!room || !room.locked || state.coins < room.unlockCost) return;

    state.coins -= room.unlockCost;
    room.locked = false;
    state.selectedRoomId = roomId;
    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
  },

  normalizeFurniture(fData) {
    if (typeof fData === 'boolean') return { level: fData ? 1 : 0, color: 'pastel' };
    return fData || { level: 0, color: 'pastel' };
  },

  buyOrUpgradeFurniture(type) {
    const state = GameStorage.state;
    const room = state?.rooms.find(r => r.id === state.selectedRoomId) || state?.rooms[0];
    const catalog = this.FURNITURE_CATALOG[type];
    if (!room || !catalog || room.locked) return;

    room.furniture[type] = this.normalizeFurniture(room.furniture[type]);
    const current = room.furniture[type];
    if (current.level >= 3) return;

    const price = catalog.basePrice * (current.level + 1);
    if (state.coins < price) return;

    state.coins -= price;
    current.level += 1;
    if (current.level === 1 && window.GameQuests) {
      GameQuests.addProgress('decorate', 1);
    }

    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
    this.renderShop();
  },

  changeFurnitureColor(type, colorKey) {
    const state = GameStorage.state;
    const room = state?.rooms.find(r => r.id === state.selectedRoomId) || state?.rooms[0];
    if (!room || room.locked) return;

    room.furniture[type] = this.normalizeFurniture(room.furniture[type]);
    room.furniture[type].color = colorKey;
    GameStorage.saveCurrentGame();
    this.renderRooms();
    this.renderShop();
  },

  renderRooms() {
    const state = GameStorage.state;
    if (!state) return;

    state.rooms.forEach(room => {
      const roomEl = document.querySelector(`.room[data-room-id="${room.id}"]`);
      if (!roomEl) return;

      roomEl.dataset.locked = String(room.locked);
      roomEl.dataset.wallColor = room.wallColor || 'pink';
      roomEl.classList.toggle('is-locked', room.locked);

      const unlockBtn = roomEl.querySelector('.btn-unlock-room');
      if (unlockBtn) unlockBtn.textContent = `Odemknout za 🪙 ${room.unlockCost}`;

      Object.keys(this.FURNITURE_CATALOG).forEach(type => {
        const slotEl = roomEl.querySelector(`.furniture-slot[data-furniture-slot="${type}"]`);
        if (!slotEl) return;
        const iconEl = slotEl.querySelector('[data-furniture-icon]');
        const fData = this.normalizeFurniture(room.furniture[type]);

        slotEl.classList.toggle('is-filled', fData.level > 0);
        if (iconEl) {
          iconEl.innerHTML = fData.level > 0 ? this.getFurnitureSVG(type, fData.level, fData.color) : '';
        }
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

    const activeWall = room.wallColor || 'pink';
    document.querySelectorAll('#wall-color-dots .color-dot').forEach(dot => {
      dot.classList.toggle('is-active', dot.dataset.wallColor === activeWall);
    });

    const grid = document.getElementById('shop-grid');
    if (!grid) return;

    grid.innerHTML = Object.entries(this.FURNITURE_CATALOG).map(([type, itemData]) => {
      const fData = this.normalizeFurniture(room.furniture[type]);
      const lvl = fData.level;
      const isMax = lvl >= 3;
      const nextPrice = itemData.basePrice * (lvl + 1);

      const colorDotsHTML = Object.entries(this.FURNITURE_COLORS).map(([cKey, cVal]) => `
        <button class="color-dot ${fData.color === cKey ? 'is-active' : ''}"
          data-f-type="${type}" data-f-color="${cKey}"
          style="background:${cVal.hex}; width:18px; height:18px;"
          title="${cVal.label}" type="button"></button>
      `).join('');

      const btnLabel = lvl === 0
        ? `Koupit (🪙 ${nextPrice})`
        : (isMax ? 'Max. úroveň 3 ⭐' : `Vylepšit na úr. ${lvl + 1} (🪙 ${nextPrice})`);

      return `
        <article class="shop-item ${lvl > 0 ? 'is-owned' : ''}">
          <span class="shop-level-badge">Úroveň ${lvl} / 3</span>
          <div class="shop-item-preview">${this.getFurnitureSVG(type, Math.max(1, lvl), fData.color)}</div>
          <span class="shop-item-name">${itemData.name}</span>
          <div class="color-dots">${colorDotsHTML}</div>
          <button class="btn btn-primary btn-buy-upgrade" data-f-type="${type}" type="button" ${isMax || state.coins < nextPrice ? 'disabled' : ''}>
            ${btnLabel}
          </button>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.btn-buy-upgrade').forEach(btn => {
      btn.addEventListener('click', () => this.buyOrUpgradeFurniture(btn.dataset.fType));
    });

    grid.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', () => this.changeFurnitureColor(dot.dataset.fType, dot.dataset.fColor));
    });
  }
};

window.GameRooms = GameRooms;