/**
 * main.js
 * Hlavní inicializace hry, přepínání obrazovek, modálních oken a obsluha úložných slotů.
 */

const GameApp = {
  init() {
    this.bindMenuEvents();
    this.bindModalEvents();
    this.bindSlotEvents();
    this.bindGameHudEvents();

    // Inicializace herních modulů
    if (window.GameRooms) GameRooms.init();
    if (window.GamePets) GamePets.init();
    if (window.GameQuests) GameQuests.init();

    this.showScreen('main-menu');
  },

  /**
   * Přepne viditelnou obrazovku (main-menu | save-slots | game)
   */
  showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
      if (screen.dataset.screen === screenName) {
        screen.classList.remove('hidden');
      } else {
        screen.classList.add('hidden');
      }
    });

    if (screenName === 'save-slots') {
      this.renderSaveSlots();
    }
  },

  /**
   * Otevře nebo zavře modální okno (about | quests | shop)
   */
  toggleModal(modalName, show) {
    const modal = document.querySelector(`.modal-overlay[data-modal="${modalName}"]`);
    if (!modal) return;
    if (show) {
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
    }
  },

  /**
   * Události hlavního menu
   */
  bindMenuEvents() {
    document.getElementById('btn-play')?.addEventListener('click', () => {
      this.showScreen('save-slots');
    });

    document.getElementById('btn-about')?.addEventListener('click', () => {
      this.toggleModal('about', true);
    });

    document.getElementById('btn-back-menu-from-slots')?.addEventListener('click', () => {
      this.showScreen('main-menu');
    });
  },

  /**
   * Zavírání modálních oken křížkem nebo kliknutím mimo okno
   */
  bindModalEvents() {
    document.querySelectorAll('[data-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalName = btn.dataset.modalClose;
        this.toggleModal(modalName, false);
      });
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.add('hidden');
        }
      });
    });
  },

  /**
   * Vykreslí stav všech 3 úložných slotů podle localStorage
   */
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
        slotEl.querySelector('[data-slot-avatar]').textContent = firstPet ? firstPet.avatar : '🐾';
        slotEl.querySelector('[data-slot-player-name]').textContent = data.playerName;
        slotEl.querySelector('[data-slot-house-name]').textContent = data.houseName;
        slotEl.querySelector('[data-slot-pets-count]').textContent = GameStorage.countPets(data);
        slotEl.querySelector('[data-slot-coins]').textContent = data.coins;
      }
    }
  },

  /**
   * Tlačítka Nová hra, Hrát a Smazat na kartách slotů
   */
  bindSlotEvents() {
    // Nová hra
    document.querySelectorAll('.btn-slot-new').forEach(btn => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.slotId;
        const playerName = prompt('Zadej své jméno (nebo přezdívku):', 'Kamarádka') || 'Hráč';
        const houseName = prompt('Jak se bude jmenovat tvůj domeček?', 'Domeček snů') || 'Domeček snů';

        GameStorage.startNewSlot(slotId, playerName.trim(), houseName.trim());
        this.enterGame();
      });
    });

    // Načíst uloženou hru
    document.querySelectorAll('.btn-slot-load').forEach(btn => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.slotId;
        const loaded = GameStorage.loadSlot(slotId);
        if (loaded) {
          this.enterGame();
        }
      });
    });

    // Smazat slot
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

  /**
   * Horní lišta ve hře (HUD)
   */
  bindGameHudEvents() {
    document.getElementById('btn-open-quests')?.addEventListener('click', () => {
      if (window.GameQuests) GameQuests.render();
      this.toggleModal('quests', true);
    });

    document.getElementById('btn-open-shop')?.addEventListener('click', () => {
      if (window.GameRooms) GameRooms.renderShop();
      this.toggleModal('shop', true);
    });

    document.getElementById('btn-save-exit')?.addEventListener('click', () => {
      GameStorage.saveCurrentGame();
      this.showScreen('main-menu');
    });
  },

  /**
   * Spuštění herní obrazovky po načtení/vytvoření slotu
   */
  enterGame() {
    this.showScreen('game');
    this.refreshAllUI();
  },

  /**
   * Aktualizuje peníze, pokoje, mazlíčky i úkoly na obrazovce
   */
  refreshAllUI() {
    const state = GameStorage.state;
    if (!state) return;

    // Aktualizace měny v HUD
    const currencyEl = document.getElementById('currency-amount');
    if (currencyEl) currencyEl.textContent = state.coins;

    // Aktualizace názvu domečku v HUD
    const hudTitle = document.querySelector('.hud-title');
    if (hudTitle) hudTitle.textContent = `🏠 ${state.houseName}`;

    // Vykreslení všech modulů
    if (window.GameRooms) GameRooms.renderRooms();
    if (window.GamePets) GamePets.renderPets();
    if (window.GameQuests) GameQuests.render();
  }
};

// Spustíme aplikaci po načtení DOMu
document.addEventListener('DOMContentLoaded', () => {
  GameApp.init();
});