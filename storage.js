/**
 * storage.js
 * Správa ukládání, načítání a mazání 3 slotů (4 pokoje v činžovním domě).
 */

const GameStorage = {
  STORAGE_KEY_PREFIX: 'lps_tenement_slot_',
  currentSlotId: null,
  state: null,

  createNewGameData(playerName = 'Kamarádka', houseName = 'Činžovní domeček snů') {
    return {
      playerName: playerName,
      houseName: houseName,
      coins: 120,
      selectedRoomId: 1,
      lastSaved: new Date().toISOString(),

      // 4 byty: 2 vlevo od schodů (1, 2) a 2 vpravo od schodů (3, 4)
      rooms: [
        {
          id: 1, // 1. patro vlevo
          locked: false,
          unlockCost: 0,
          pet: {
            id: 'lps_dog',
            name: 'Štěňátko Bella',
            species: 'dog',
            hunger: 85,
            fun: 80,
            energy: 90
          },
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 2, // 2. patro vlevo
          locked: false,
          unlockCost: 0,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 3, // 1. patro vpravo
          locked: true,
          unlockCost: 150,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 4, // 2. patro vpravo
          locked: true,
          unlockCost: 250,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        }
      ],

      // 5 úkolů propojených s minihrami a zařizováním
      quests: {
        'daily-care': { current: 0, target: 15, claimed: false },
        'feeding':    { current: 0, target: 15, claimed: false },
        'playtime':   { current: 0, target: 12, claimed: false },
        'decorate':   { current: 0, target: 7,  claimed: false },
        'special':    { current: 0, target: 15, claimed: false }
      }
    };
  },

  getSlotData(slotId) {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_PREFIX + slotId);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  startNewSlot(slotId, playerName, houseName) {
    this.currentSlotId = Number(slotId);
    this.state = this.createNewGameData(playerName, houseName);
    this.saveCurrentGame();
    return this.state;
  },

  loadSlot(slotId) {
    const data = this.getSlotData(slotId);
    if (!data) return null;
    this.currentSlotId = Number(slotId);
    this.state = data;
    return this.state;
  },

  saveCurrentGame() {
    if (!this.currentSlotId || !this.state) return false;
    this.state.lastSaved = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEY_PREFIX + this.currentSlotId, JSON.stringify(this.state));
    return true;
  },

  deleteSlot(slotId) {
    localStorage.removeItem(this.STORAGE_KEY_PREFIX + slotId);
    if (this.currentSlotId === Number(slotId)) {
      this.currentSlotId = null;
      this.state = null;
    }
  },

  countPets(data) {
    if (!data || !Array.isArray(data.rooms)) return 0;
    return data.rooms.filter(r => r.pet !== null).length;
  }
};
