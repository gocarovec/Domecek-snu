/**
 * storage.js
 * Správa ukládání, načítání a mazání 3 slotů (7patrový dům = 14 bytů).
 */

const GameStorage = {
  STORAGE_KEY_PREFIX: 'lps_7floor_slot_',
  currentSlotId: null,
  state: null,

  createNewGameData(playerName = 'Kamarádka', houseName = 'Sedmipatrový domeček snů') {
    const rooms = [];
    // Vytvoříme 14 bytů (7 pater × 2 byty: lichá ID vlevo, sudá ID vpravo)
    for (let floor = 1; floor <= 7; floor++) {
      const leftId = (floor - 1) * 2 + 1;
      const rightId = (floor - 1) * 2 + 2;

      // 1. a 2. patro má odemčené první byty do začátku, vyšší patra se odemykají za mince
      const leftLocked = floor > 2;
      const rightLocked = floor > 1;

      rooms.push({
        id: leftId,
        floor: floor,
        side: 'left',
        label: `${floor}. patro vlevo`,
        locked: leftLocked,
        unlockCost: leftLocked ? floor * 120 : 0,
        pet: leftId === 1 ? {
          id: 'lps_dog',
          name: 'Štěňátko Bella',
          species: 'dog',
          hunger: 85,
          fun: 80,
          energy: 90
        } : null,
        furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
      });

      rooms.push({
        id: rightId,
        floor: floor,
        side: 'right',
        label: `${floor}. patro vpravo`,
        locked: rightLocked,
        unlockCost: rightLocked ? floor * 150 : 0,
        pet: null,
        furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
      });
    }

    return {
      playerName: playerName,
      houseName: houseName,
      coins: 150,
      selectedRoomId: 1,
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