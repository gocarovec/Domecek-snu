/**
 * quests.js
 * Správa 5 typů úkolů (Denní péče, Krmení, Hraní si, Zařizování pokoje, Speciální výzva)
 * a vyzvedávání odměn (mince a noví mazlíčci).
 */

const GameQuests = {
  init() {
    this.bindEvents();
  },

  bindEvents() {
    document.querySelectorAll('#quests-list .btn-claim').forEach(btn => {
      btn.addEventListener('click', () => {
        const questId = btn.dataset.questId;
        this.claimReward(questId);
      });
    });
  },

  /**
   * Přičte postup ke konkrétnímu úkolu
   */
  addProgress(questId, amount = 1) {
    const state = GameStorage.state;
    if (!state || !state.quests || !state.quests[questId]) return;

    const q = state.quests[questId];
    if (q.claimed) return;

    q.current = Math.min(q.target, q.current + amount);
    this.render();
  },

  /**
   * Přepočítá postup speciální výzvy (počet splněných ostatních úkolů)
   */
  syncSpecialQuest() {
    const state = GameStorage.state;
    if (!state || !state.quests) return;

    const otherIds = ['daily-care', 'feeding', 'playtime', 'decorate'];
    const completedCount = otherIds.filter(id => state.quests[id]?.claimed).length;

    if (state.quests.special && !state.quests.special.claimed) {
      state.quests.special.current = completedCount;
    }
  },

  /**
   * Vyzvednutí odměny za splněný úkol
   */
  claimReward(questId) {
    const state = GameStorage.state;
    if (!state || !state.quests || !state.quests[questId]) return;

    const q = state.quests[questId];
    if (q.claimed || q.current < q.target) return;

    const cardEl = document.querySelector(`.quest-card[data-quest-id="${questId}"]`);
    const rewardEl = cardEl?.querySelector('[data-reward]');
    const rewardType = rewardEl?.dataset.rewardType || 'coins';
    const rewardAmount = Number(rewardEl?.dataset.rewardAmount || 50);

    q.claimed = true;

    if (rewardType === 'coins') {
      state.coins += rewardAmount;
      alert(`Skvělá práce! Získáváš ${rewardAmount} 🪙!`);
    } else if (rewardType === 'pet') {
      const isRare = questId === 'special';
      const newPet = window.GamePets ? GamePets.unlockNewPet(isRare) : null;
      if (newPet) {
        alert(`Gratulujeme! Do domečku se nastěhoval nový kamarád: ${newPet.avatar} ${newPet.name}!`);
      }
    }

    // Aktualizujeme speciální výzvu (5. úkol)
    this.syncSpecialQuest();

    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
  },

  /**
   * Vykreslí stav všech 5 karet úkolů v modálním okně
   */
  render() {
    const state = GameStorage.state;
    if (!state || !state.quests) return;

    this.syncSpecialQuest();

    Object.entries(state.quests).forEach(([questId, q]) => {
      const cardEl = document.querySelector(`.quest-card[data-quest-id="${questId}"]`);
      if (!cardEl) return;

      const fillEl = cardEl.querySelector('[data-progress-fill]');
      const textEl = cardEl.querySelector('[data-progress-text]');
      const btnEl  = cardEl.querySelector('.btn-claim');

      const percent = Math.min(100, Math.round((q.current / q.target) * 100));
      if (fillEl) fillEl.style.width = `${percent}%`;
      if (textEl) textEl.textContent = `${q.current} / ${q.target}`;

      if (q.claimed) {
        cardEl.classList.add('is-completed');
        if (btnEl) {
          btnEl.disabled = true;
          btnEl.textContent = 'Splněno ✔';
        }
      } else {
        cardEl.classList.remove('is-completed');
        if (btnEl) {
          btnEl.disabled = q.current < q.target;
          btnEl.textContent = 'Vyzvednout odměnu';
        }
      }
    });
  }
};

window.GameQuests = GameQuests;