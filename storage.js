/**
 * storage.js
 * Správa ukládání, načítání a mazání herních pozic v localStorage (3 sloty).
 */

const GameStorage = {
  STORAGE_KEY_PREFIX: 'lps_dreamhouse_slot_',
  currentSlotId: null,
  state: null,

  /**
   * Vytvoří výchozí stav pro úplně novou hru
   */
  createNewGameData(playerName = 'Hráč', houseName = 'Domeček snů') {
    return {
      playerName: playerName,
      houseName: houseName,
      coins: 100, // Startovní peníze do začátku
      selectedRoomId: 1,
      lastSaved: new Date().toISOString(),

      // 6 pokojů v domě (první 3 odemčené, první obsazený pejskem)
      rooms: [
        {
          id: 1,
          locked: false,
          unlockCost: 0,
          pet: {
            id: 'pet_dog_1',
            name: 'Pejsek',
            avatar: '🐶',
            hunger: 80,
            fun: 75,
            energy: 90
          },
          furniture: {
            bed: false,
            bowl: false,
            toy: false,
            rug: false,
            window: false,
            lamp: false,
            decor: false
          }
        },
        {
          id: 2,
          locked: false,
          unlockCost: 0,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 3,
          locked: false,
          unlockCost: 0,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 4,
          locked: true,
          unlockCost: 150,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 5,
          locked: true,
          unlockCost: 300,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        },
        {
          id: 6,
          locked: true,
          unlockCost: 500,
          pet: null,
          furniture: { bed: false, bowl: false, toy: false, rug: false, window: false, lamp: false, decor: false }
        }
      ],

      // 5 typů úkolů
      quests: {
        'daily-care': { current: 0, target: 3, claimed: false },
        'feeding':    { current: 0, target: 5, claimed: false },
        'playtime':   { current: 0, target: 5, claimed: false },
        'decorate':   { current: 0, target: 7, claimed: false },
        'special':    { current: 0, target: 4, claimed: false }
      }
    };
  },

  /**
   * Načte data konkrétního slotu (1, 2 nebo 3) bez nastavení jako aktivní hry
   */
  getSlotData(slotId) {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_PREFIX + slotId);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error('Chyba při čtení slotu:', e);
      return null;
    }
  },

  /**
   * Založí novou hru ve zvoleném slotu a nastaví ji jako aktivní
   */
  startNewSlot(slotId, playerName, houseName) {
    this.currentSlotId = Number(slotId);
    this.state = this.createNewGameData(playerName, houseName);
    this.saveCurrentGame();
    return this.state;
  },

  /**
   * Načte uloženou hru ze slotu a nastaví ji jako aktivní
   */
  loadSlot(slotId) {
    const data = this.getSlotData(slotId);
    if (!data) return null;
    this.currentSlotId = Number(slotId);
    this.state = data;
    return this.state;
  },

  /**
   * Uloží aktuální stav rozehrané hry do zvoleného slotu
   */
  saveCurrentGame() {
    if (!this.currentSlotId || !this.state) return false;
    try {
      this.state.lastSaved = new Date().toISOString();
      localStorage.setItem(
        this.STORAGE_KEY_PREFIX + this.currentSlotId,
        JSON.stringify(this.state)
      );
      return true;
    } catch (e) {
      console.error('Chyba při ukládání hry:', e);
      return false;
    }
  },

  /**
   * Smaže uloženou pozici ve slotu
   */
  deleteSlot(slotId) {
    localStorage.removeItem(this.STORAGE_KEY_PREFIX + slotId);
    if (this.currentSlotId === Number(slotId)) {
      this.currentSlotId = null;
      this.state = null;
    }
  },

  /**
   * Vrátí počet mazlíčků v daném uložení
   */
  countPets(data) {
    if (!data || !Array.isArray(data.rooms)) return 0;
    return data.rooms.filter(room => room.pet !== null).length;
  }
};