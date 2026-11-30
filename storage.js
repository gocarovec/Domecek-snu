/**
 * storage.js
 * Správa ukládání, načítání a mazání 3 slotů + batůžek se zásobami (jídlo, hračky, energie) a tutoriál.
 */

const GameStorage = {
  STORAGE_KEY_PREFIX: 'lps_7floor_v3_slot_',
  currentSlotId: null,
  state: null,

  createNewGameData(playerName = 'Kamarádka', houseName = 'Sedmipatrový domeček snů') {
    const rooms = [];
    for (let floor = 1; floor <= 7; floor++) {
      const leftId = (floor - 1) * 2 + 1;
      const rightId = (floor - 1) * 2 + 2;

      const leftLocked = floor > 2;
      const rightLocked = floor > 1;

      rooms.push({
        id: leftId,
        floor: floor,
        side: 'left',
        label: `${floor}. patro vlevo`,
        locked: leftLocked,
        unlockCost: leftLocked ? floor * 120 : 0,
        wallColor: 'pink',
        pet: leftId === 1 ? {
          id: 'lps_dog',
          name: 'Štěňátko Bella',
          species: 'dog',
          hunger: 75,
          fun: 70,
          energy: 80
        } : null,
        furniture: {
          bed:    { level: 0, color: 'pastel' },
          bowl:   { level: 0, color: 'pastel' },
          toy:    { level: 0, color: 'pastel' },
          rug:    { level: 0, color: 'pastel' },
          window: { level: 0, color: 'pastel' },
          lamp:   { level: 0, color: 'pastel' },
          decor:  { level: 0, color: 'pastel' }
        }
      });

      rooms.push({
        id: rightId,
        floor: floor,
        side: 'right',
        label: `${floor}. patro vpravo`,
        locked: rightLocked,
        unlockCost: rightLocked ? floor * 150 : 0,
        wallColor: 'blue',
        pet: null,
        furniture: {
          bed:    { level: 0, color: 'pastel' },
          bowl:   { level: 0, color: 'pastel' },
          toy:    { level: 0, color: 'pastel' },
          rug:    { level: 0, color: 'pastel' },
          window: { level: 0, color: 'pastel' },
          lamp:   { level: 0, color: 'pastel' },
          decor:  { level: 0, color: 'pastel' }
        }
      });
    }

    return {
      playerName: playerName,
      houseName: houseName,
      coins: 180,
      selectedRoomId: 1,
      tutorialSeen: false,
      lastDailyRewardAt: 0,
      discoveredSpecies: ['dog'],
      // Startovní zásoby v batůžku, aby si hráč hned mohl zkusit nakrmit / pohrát / odpočinout
      careInventory: {
        food_kibble: 2,
        toy_ball: 2,
        energy_tea: 2
      },
      lastSaved: new Date().toISOString(),
      rooms: rooms,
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