/**
 * main.js
 * Hlavní inicializace hry, přepínání obrazovek, obchod Péče & Dobroty, Muzeum 20 LPS a Tutoriál.
 */

const GameApp = {
  tutorialStep: 0,
  dailyTimer: null,
  DAILY_COOLDOWN_MS: 24 * 60 * 60 * 1000, // 24 hodin v milisekundách
  DAILY_REWARD_AMOUNT: 500,
  TUTORIAL_STEPS: [
    {
      emoji: '🏠',
      title: 'Vítej ve svém sedmipatrovém činžáčku!',
      desc: 'Dům má 7 pater a 14 bytů spojených schodištěm. Kliknutím na libovolný odemčený byt ho vybereš jako aktivní (zvýrazní se růžovým rámečkem).'
    },
    {
      emoji: '🍎',
      title: 'Krmení, hraní a doplňování energie',
      desc: 'Tvé postavičky mají tři potřeby: Hlad (🍖), Zábavu (🎈) a Energii (✨). Klikni na postavičku, na ukazatel potřeby nebo na tlačítko „Péče & Dobroty“, kup v obchodě jídlo, hračky či čajík a klikni na „Použít“.'
    },
    {
      emoji: '🎮',
      title: 'Vydělávej peníze v minihrách',
      desc: 'Potřebuješ víc mincí 🪙 nebo nové postavičky? Otevři „Úkoly & Minihry“, zahraj si Bublinkovou koupel, Padající dobroty, Pinkání s míčkem nebo Skákání do oblak a vyzvedni si odměny!'
    },
    {
      emoji: '🛋️',
      title: 'Zařizování bytů a 3 úrovně nábytku',
      desc: 'Klikni na symbol „+“ v pokoji nebo na tlačítko „Nábytek“. Můžeš měnit 5 barev stěn, 5 barev nábytku a každý kus vylepšit až na 3. úroveň, která dává postavičkám bonus při péči!'
    },
    {
      emoji: '🏛️',
      title: 'Muzeum 20 postaviček Littlest Pet Shop',
      desc: 'V horní liště najdeš „Muzeum (20)“. Uvidíš tam všechny postavičky, které už bydlí ve tvém domě, i černé siluety těch, které na objevení teprve čekají.'
    },
    {
      emoji: '💾',
      title: 'Ukládání a 3 herní pozice',
      desc: 'Hra se ukládá automaticky při každé změně, nebo klikni na „Uložit a odejít“. Na úvodní obrazovce máš 3 samostatné sloty, takže si svůj domeček mohou založit i kamarádky!'
    }
  ],

  init() {
    this.bindMenuEvents();
    this.bindModalEvents();
    this.bindSlotEvents();
    this.bindGameHudEvents();
    this.bindTutorialEvents();

    if (window.GameRooms) GameRooms.init();
    if (window.GamePets) GamePets.init();
    if (window.GameQuests) GameQuests.init();

    this.startDailyRewardTimer();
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

  bindTutorialEvents() {
    document.getElementById('btn-tutorial-prev')?.addEventListener('click', () => {
      if (this.tutorialStep > 0) {
        this.tutorialStep--;
        this.renderTutorial();
      }
    });

    document.getElementById('btn-tutorial-next')?.addEventListener('click', () => {
      if (this.tutorialStep < this.TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.renderTutorial();
      } else {
        if (GameStorage.state) {
          GameStorage.state.tutorialSeen = true;
          GameStorage.saveCurrentGame();
        }
        this.toggleModal('tutorial', false);
      }
    });
  },

  openTutorial(startAtZero = true) {
    if (startAtZero) this.tutorialStep = 0;
    this.renderTutorial();
    this.toggleModal('tutorial', true);
  },

  renderTutorial() {
    const step = this.TUTORIAL_STEPS[this.tutorialStep];
    if (!step) return;

    document.getElementById('tutorial-step-badge').textContent = `Krok ${this.tutorialStep + 1} / ${this.TUTORIAL_STEPS.length}`;
    document.getElementById('tutorial-emoji').textContent = step.emoji;
    document.getElementById('tutorial-heading').textContent = step.title;
    document.getElementById('tutorial-desc').textContent = step.desc;

    const prevBtn = document.getElementById('btn-tutorial-prev');
    const nextBtn = document.getElementById('btn-tutorial-next');
    if (prevBtn) prevBtn.disabled = this.tutorialStep === 0;
    if (nextBtn) {
      nextBtn.textContent = this.tutorialStep === this.TUTORIAL_STEPS.length - 1 ? 'Začít hrát! 🎉' : 'Další ➡️';
    }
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
    document.getElementById('btn-daily-reward')?.addEventListener('click', () => {
      this.claimDailyReward();
    });

    document.getElementById('btn-open-care')?.addEventListener('click', () => {
      if (window.GamePets) GamePets.renderCareShop();
      this.toggleModal('care', true);
    });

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

    document.getElementById('btn-open-tutorial')?.addEventListener('click', () => {
      this.openTutorial(true);
    });

    document.getElementById('btn-save-exit')?.addEventListener('click', () => {
      GameStorage.saveCurrentGame();
      this.showScreen('main-menu');
    });
  },

  claimDailyReward() {
    const state = GameStorage.state;
    if (!state) return;

    const now = Date.now();
    const lastClaim = state.lastDailyRewardAt || 0;
    const elapsed = now - lastClaim;

    if (elapsed < this.DAILY_COOLDOWN_MS) return;

    state.coins += this.DAILY_REWARD_AMOUNT;
    state.lastDailyRewardAt = now;
    GameStorage.saveCurrentGame();
    this.refreshAllUI();
  },

  updateDailyRewardButton() {
    const btn = document.getElementById('btn-daily-reward');
    const state = GameStorage.state;
    if (!btn || !state) return;

    const now = Date.now();
    const lastClaim = state.lastDailyRewardAt || 0;
    const remaining = this.DAILY_COOLDOWN_MS - (now - lastClaim);

    if (remaining <= 0) {
      btn.disabled = false;
      btn.classList.add('is-ready');
      btn.textContent = `🎁 Denní odměna (${this.DAILY_REWARD_AMOUNT} 🪙)`;
    } else {
      btn.disabled = true;
      btn.classList.remove('is-ready');
      const hrs = Math.floor(remaining / (1000 * 60 * 60));
      const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((remaining % (1000 * 60)) / 1000);
      const pad = (n) => String(n).padStart(2, '0');
      btn.textContent = `⏳ Další odměna za ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
  },

  startDailyRewardTimer() {
    if (this.dailyTimer) clearInterval(this.dailyTimer);
    this.dailyTimer = setInterval(() => {
      this.updateDailyRewardButton();
    }, 1000);
  },

  enterGame() {
    this.showScreen('game');
    this.refreshAllUI();

    // Novému hráči se automaticky spustí průvodce
    if (GameStorage.state && !GameStorage.state.tutorialSeen) {
      this.openTutorial(true);
    }
  },

  refreshAllUI() {
    const state = GameStorage.state;
    if (!state) return;

    const currencyEl = document.getElementById('currency-amount');
    if (currencyEl) currencyEl.textContent = state.coins;

    const hudTitle = document.querySelector('.hud-title');
    if (hudTitle) hudTitle.textContent = `🏠 ${state.houseName}`;

    this.updateDailyRewardButton();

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