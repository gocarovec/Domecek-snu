/**
 * main.js
 * Hlavní inicializace hry, přepínání obrazovek, modálních oken a Muzea 20 postaviček.
 */

const GameApp = {
  init() {
    this.bindMenuEvents();
    this.bindModalEvents();
    this.bindSlotEvents();
    this.bindGameHudEvents();

    if (window.GameRooms) GameRooms.init();
    if (window.GamePets) GamePets.init();
    if (window.GameQuests) GameQuests.init();

    this.showScreen('main-menu');
  },

  showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.toggle('hidden', screen.dataset.screen !== screenName);
    });
    if (screenName === 'save-slots') this.renderSaveSlots();
  },

  toggleModal(modalName, show) {
    const modal = document.querySelector(`.modal-overlay[data-modal="${modalName}"]`);
    if (modal) modal.classList.toggle('hidden', !show);
  },

  bindMenuEvents() {
    document.getElementById('btn-play')?.addEventListener('click', () => this.showScreen('save-slots'));
    document.getElementById('btn-about')?.addEventListener('click', () => this.toggleModal('about', true));
    document.getElementById('btn-back-menu-from-slots')?.addEventListener('click', () => this.showScreen('main-menu'));
  },

  bindModalEvents() {
    document.querySelectorAll('[data-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => this.toggleModal(btn.dataset.modalClose, false));
    });
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay && overlay.dataset.modal !== 'minigame') {
          overlay.classList.add('hidden');
        }
      });
    });
  },

  renderSaveSlots() {
    for (let slotId = 1; slotId <= 3; slotId++) {
      const slotEl = document.getElementById(`slot-${slotId}`);
      if (!slotEl) continue;

      const data = GameStorage.getSlotData(slotId);
      if (!data) {
        slotEl.dataset.state = 'empty';
      } else {
        slotEl.dataset.state = 'saved';
        const firstPet = data.rooms.find(r => r.pet !== null)?.pet;
        const avatarEl = slotEl.querySelector('[data-slot-avatar]');
        if (avatarEl && window.GamePets) {
          avatarEl.innerHTML = GamePets.getPetSVG(firstPet ? firstPet.species : 'dog');
        }
        slotEl.querySelector('[data-slot-player-name]').textContent = data.playerName;
        slotEl.querySelector('[data-slot-house-name]').textContent = data.houseName;
        slotEl.querySelector('[data-slot-pets-count]').textContent = GameStorage.countPets(data);
        slotEl.querySelector('[data-slot-coins]').textContent = data.coins;
      }
    }
  },

  bindSlotEvents() {
    document.querySelectorAll('.btn-slot-new').forEach(btn => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.slotId;
        const playerName = prompt('Zadej své jméno (nebo přezdívku):', 'Kamarádka') || 'Hráč';
        const houseName = prompt('Jak se bude jmenovat tvůj činžáček?', 'Činžovní domeček snů') || 'Domeček snů';
        GameStorage.startNewSlot(slotId, playerName.trim(), houseName.trim());
        this.enterGame();
      });
    });

    document.querySelectorAll('.btn-slot-load').forEach(btn => {
      btn.addEventListener('click', () => {
        if (GameStorage.loadSlot(btn.dataset.slotId)) this.enterGame();
      });
    });

    document.querySelectorAll('.btn-slot-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.slotId;
        if (confirm(`Opravdu chceš smazat uloženou pozici ve Slotu ${slotId}?`)) {
          GameStorage.deleteSlot(slotId);
          this.renderSaveSlots();
        }
      });
    });
  },

  bindGameHudEvents() {
    document.getElementById('btn-open-quests')?.addEventListener('click', () => {
      if (window.GameQuests) GameQuests.render();
      this.toggleModal('quests', true);
    });

    document.getElementById('btn-open-shop')?.addEventListener('click', () => {
      if (window.GameRooms) GameRooms.renderShop();
      this.toggleModal('shop', true);
    });

    document.getElementById('btn-open-museum')?.addEventListener('click', () => {
      if (window.GamePets) GamePets.renderMuseum();
      this.toggleModal('museum', true);
    });

    document.getElementById('btn-save-exit')?.addEventListener('click', () => {
      GameStorage.saveCurrentGame();
      this.showScreen('main-menu');
    });
  },

  enterGame() {
    this.showScreen('game');
    this.refreshAllUI();
  },

  refreshAllUI() {
    const state = GameStorage.state;
    if (!state) return;

    const currencyEl = document.getElementById('currency-amount');
    if (currencyEl) currencyEl.textContent = state.coins;

    const hudTitle = document.querySelector('.hud-title');
    if (hudTitle) hudTitle.textContent = `🏠 ${state.houseName}`;

    if (window.GameRooms) GameRooms.renderRooms();
    if (window.GamePets) {
      GamePets.renderPets();
      GamePets.renderMuseum();
    }
    if (window.GameQuests) GameQuests.render();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  GameApp.init();
});