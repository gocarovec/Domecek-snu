/**
 * quests.js
 * Úkoly propojené s minihrami ve stylu POU (Bublinková koupel, Padající dobroty, Pinkání míčkem, Skákání do oblak).
 */

const GameQuests = {
  activeLoop: null,
  timerInterval: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Tlačítka Vyzvednout odměnu
    document.querySelectorAll('#quests-list .btn-claim').forEach(btn => {
      btn.addEventListener('click', () => {
        this.claimReward(btn.dataset.questId);
      });
    });

    // Tlačítka Hrát minihru
    document.querySelectorAll('#quests-list .btn-play-minigame').forEach(btn => {
      btn.addEventListener('click', () => {
        this.startMinigame(btn.dataset.minigame);
      });
    });

    // Zavření minihry
    document.getElementById('btn-close-minigame')?.addEventListener('click', () => {
      this.stopMinigame();
      GameApp.toggleModal('minigame', false);
    });
  },

  addProgress(questId, amount = 1) {
    const state = GameStorage.state;
    const q = state?.quests?.[questId];
    if (!q || q.claimed) return;
    q.current = Math.min(q.target, q.current + amount);
    GameStorage.saveCurrentGame();
    this.render();
  },

  claimReward(questId) {
    const state = GameStorage.state;
    const q = state?.quests?.[questId];
    if (!q || q.claimed || q.current < q.target) return;

    const cardEl = document.querySelector(`.quest-card[data-quest-id="${questId}"]`);
    const rewardEl = cardEl?.querySelector('[data-reward]');
    const rewardType = rewardEl?.dataset.rewardType || 'coins';
    const rewardAmount = Number(rewardEl?.dataset.rewardAmount || 60);

    q.claimed = true;

    if (rewardType === 'coins') {
      state.coins += rewardAmount;
      alert(`Skvělé! Získáváš ${rewardAmount} 🪙!`);
    } else if (rewardType === 'pet') {
      const isRare = questId === 'special';
      const newPet = GamePets.unlockNewPet(isRare);
      if (newPet) {
        alert(`Úžasné! Do činžáčku se nastěhovala nová postavička: ${newPet.name}!`);
      }
    }

    GameStorage.saveCurrentGame();
    GameApp.refreshAllUI();
  },

  render() {
    const state = GameStorage.state;
    if (!state?.quests) return;

    Object.entries(state.quests).forEach(([questId, q]) => {
      const cardEl = document.querySelector(`.quest-card[data-quest-id="${questId}"]`);
      if (!cardEl) return;

      const pct = Math.min(100, Math.round((q.current / q.target) * 100));
      cardEl.querySelector('[data-progress-fill]').style.width = `${pct}%`;
      cardEl.querySelector('[data-progress-text]').textContent = `${q.current} / ${q.target}`;

      const claimBtn = cardEl.querySelector('.btn-claim');
      if (q.claimed) {
        cardEl.classList.add('is-completed');
        claimBtn.disabled = true;
        claimBtn.textContent = 'Splněno ✔';
      } else {
        cardEl.classList.remove('is-completed');
        claimBtn.disabled = q.current < q.target;
        claimBtn.textContent = 'Vyzvednout';
      }
    });
  },

  /* ==========================================================
     MINIHERNA VE STYLU POU (4 MINIHRY)
     ========================================================== */
  stopMinigame() {
    if (this.activeLoop) cancelAnimationFrame(this.activeLoop);
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.activeLoop = null;
    this.timerInterval = null;
  },

  startMinigame(type) {
    this.stopMinigame();
    GameApp.toggleModal('quests', false);
    GameApp.toggleModal('minigame', true);

    const canvas = document.getElementById('minigame-canvas');
    const ctx = canvas.getContext('2d');
    const titleEl = document.getElementById('minigame-title');
    const scoreEl = document.getElementById('minigame-score');
    const timeEl = document.getElementById('minigame-time');
    const hintEl = document.getElementById('minigame-hint');

    let score = 0;
    let timeLeft = 20;
    let pointerX = canvas.width / 2;
    let pointerY = canvas.height / 2;

    scoreEl.textContent = '0';
    timeEl.textContent = String(timeLeft);

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((clientX - rect.left) / rect.width) * canvas.width;
      pointerY = ((clientY - rect.top) / rect.height) * canvas.height;
    };

    canvas.onmousemove = (e) => updatePointer(e.clientX, e.clientY);
    canvas.ontouchmove = (e) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };

    // Mapování minihry na úkol
    const questMap = {
      'bubbles':     'daily-care',
      'food-drop':   'feeding',
      'ball-bounce': 'playtime',
      'sky-jump':    'special'
    };

    const finishGame = () => {
      this.stopMinigame();
      const targetQuest = questMap[type];
      if (score > 0 && targetQuest) {
        this.addProgress(targetQuest, score);
        // Doplníme i potřeby mazlíčkům a přidáme pár mincí
        if (GameStorage.state) {
          GameStorage.state.coins += score * 2;
          GameStorage.state.rooms.forEach(r => {
            if (r.pet) {
              r.pet.hunger = Math.min(100, r.pet.hunger + 15);
              r.pet.fun    = Math.min(100, r.pet.fun + 20);
              r.pet.energy = Math.min(100, r.pet.energy + 15);
            }
          });
          GameStorage.saveCurrentGame();
          GameApp.refreshAllUI();
        }
      }
      alert(`Konec minihry! Nasbírala jsi ${score} bodů a získáváš +${score * 2} 🪙!`);
      GameApp.toggleModal('minigame', false);
      GameApp.toggleModal('quests', true);
    };

    this.timerInterval = setInterval(() => {
      timeLeft--;
      timeEl.textContent = String(timeLeft);
      if (timeLeft <= 0) finishGame();
    }, 1000);

    // 1. MINIHRA: BUBLINKOVÁ KOUPEL (klikání / praskání bublin)
    if (type === 'bubbles') {
      titleEl.textContent = '🧼 Bublinková koupel';
      hintEl.textContent = 'Klikej nebo ťukej na mýdlové bubliny!';
      const bubbles = [];

      canvas.onmousedown = (e) => {
        updatePointer(e.clientX, e.clientY);
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          if (Math.hypot(b.x - pointerX, b.y - pointerY) <= b.r + 12) {
            bubbles.splice(i, 1);
            score++;
            scoreEl.textContent = String(score);
          }
        }
      };

      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (Math.random() < 0.06) {
          bubbles.push({ x: 40 + Math.random() * 440, y: 360, r: 22 + Math.random() * 14, vy: 1.5 + Math.random() * 2 });
        }
        bubbles.forEach((b, idx) => {
          b.y -= b.vy;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(130, 210, 255, 0.45)';
          ctx.fill();
          ctx.strokeStyle = '#62aef7';
          ctx.lineWidth = 3;
          ctx.stroke();
          if (b.y < -40) bubbles.splice(idx, 1);
        });
        this.activeLoop = requestAnimationFrame(loop);
      };
      loop();
    }

    // 2. MINIHRA: PADÁJÍCÍ DOBROTY (Food Drop jako v POU)
    else if (type === 'food-drop') {
      titleEl.textContent = '🍓 Padající dobroty';
      hintEl.textContent = 'Pohybuj košíčkem vlevo/vpravo a chytej jahůdky a dortíky!';
      const items = [];
      const foods = ['🍓', '🧁', '🍎', '🍪', '🥕'];

      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (Math.random() < 0.05) {
          items.push({
            x: 30 + Math.random() * 460,
            y: -20,
            vy: 2.5 + Math.random() * 2,
            icon: foods[Math.floor(Math.random() * foods.length)]
          });
        }

        // Košíček / tlapička dole
        ctx.font = '44px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🧺', pointerX, 315);

        items.forEach((it, idx) => {
          it.y += it.vy;
          ctx.font = '32px sans-serif';
          ctx.fillText(it.icon, it.x, it.y);

          if (it.y > 280 && it.y < 325 && Math.abs(it.x - pointerX) < 42) {
            items.splice(idx, 1);
            score++;
            scoreEl.textContent = String(score);
          } else if (it.y > 360) {
            items.splice(idx, 1);
          }
        });
        this.activeLoop = requestAnimationFrame(loop);
      };
      loop();
    }

    // 3. MINIHRA: PINKÁNÍ MÍČKEM (Pet Bounce)
    else if (type === 'ball-bounce') {
      titleEl.textContent = '⚽ Pinkání s míčkem';
      hintEl.textContent = 'Pohybuj plošinkou a odrážej míček vzhůru!';
      let ball = { x: 260, y: 80, vx: 3.2, vy: 2 };

      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.vy += 0.14; // gravitace

        if (ball.x < 20 || ball.x > canvas.width - 20) ball.vx *= -1;
        if (ball.y < 20) ball.vy = Math.abs(ball.vy);

        // Plošinka hráče
        ctx.fillStyle = '#ff7eb9';
        ctx.beginPath();
        ctx.roundRect(pointerX - 55, 305, 110, 16, 8);
        ctx.fill();

        // Odraz míčku
        if (ball.y >= 290 && ball.y <= 315 && Math.abs(ball.x - pointerX) < 62 && ball.vy > 0) {
          ball.vy = -7.2;
          ball.vx = (ball.x - pointerX) * 0.12;
          score++;
          scoreEl.textContent = String(score);
        }

        // Pokud spadne dolů, vrátí se nahoru
        if (ball.y > 360) {
          ball = { x: 260, y: 60, vx: (Math.random() - 0.5) * 6, vy: 2 };
        }

        ctx.font = '34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚽', ball.x, ball.y);

        this.activeLoop = requestAnimationFrame(loop);
      };
      loop();
    }

    // 4. MINIHRA: SKÁKÁNÍ PO OBLÁČCÍCH (Sky Jump jako v POU)
    else if (type === 'sky-jump') {
      titleEl.textContent = '🌟 Skákání do oblak';
      hintEl.textContent = 'Veď mazlíčka myší/prstem po modrých obláčcích!';
      let pet = { x: 260, y: 240, vy: -8 };
      const clouds = [
        { x: 220, y: 290, scored: true },
        { x: 100, y: 210, scored: false },
        { x: 340, y: 140, scored: false },
        { x: 180, y: 70,  scored: false }
      ];

      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pet.x += (pointerX - pet.x) * 0.15;
        pet.y += pet.vy;
        pet.vy += 0.28;

        // Posun světa nahoru
        if (pet.y < 140 && pet.vy < 0) {
          const dy = 140 - pet.y;
          pet.y = 140;
          clouds.forEach(c => {
            c.y += dy;
            if (c.y > 350) {
              c.y = -10;
              c.x = 50 + Math.random() * 420;
              c.scored = false;
            }
          });
        }

        clouds.forEach(c => {
          ctx.fillStyle = '#74b9ff';
          ctx.beginPath();
          ctx.roundRect(c.x - 45, c.y, 90, 14, 7);
          ctx.fill();

          if (pet.vy > 0 && pet.y >= c.y - 20 && pet.y <= c.y + 10 && Math.abs(pet.x - c.x) < 52) {
            pet.vy = -8.8;
            if (!c.scored) {
              c.scored = true;
              score++;
              scoreEl.textContent = String(score);
            }
          }
        });

        if (pet.y > 360) {
          pet.y = 150;
          pet.vy = -8;
        }

        ctx.font = '36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🐾', pet.x, pet.y);

        this.activeLoop = requestAnimationFrame(loop);
      };
      loop();
    }
  }
};

window.GameQuests = GameQuests;
