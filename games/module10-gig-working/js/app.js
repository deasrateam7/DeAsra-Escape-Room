/**
 * MODULE 10 – GIG WORKING: THE TIME MACHINE
 * Main Application Orchestrator & Event Router
 */

class App {
  constructor() {
    this.currentDialogueScript = null;
    this.currentDialogueLineIdx = 0;
    this.typewriterInterval = null;
  }

  init() {
    if (window.vintageRoomEngine) {
      window.vintageRoomEngine.init();
    }
    this.setupEventListeners();
    if (window.puzzleManager) {
      window.puzzleManager.syncAllWallVisuals();
    }
    this.updateHUD();

    setTimeout(() => {
      this.showWallEntranceMessage(1);
    }, 450);
  }

  showWallEntranceMessage(wallNum) {
    const messages = {
      1: '🔵 Past Portal: "Before you travel into your future, discover what truly makes your career secure."',
      2: '🟣 Present Portal: "Your future depends on what you do today. Take control of your work and manage your career."',
      3: '🟡 Future Portal: "Your future income will not always be predictable. Can you protect yourself from financial uncertainty?"',
      4: '💚 Stability Portal: "A successful independent career needs more than money. Build the right tools and people around you."'
    };
    if (messages[wallNum]) {
      this.showToast(messages[wallNum], 'reward');
    }
  }

  setupEventListeners() {
    document.getElementById('hud-btn-hint')?.addEventListener('click', () => {
      window.profileReportManager.getHint();
    });

    document.getElementById('hud-btn-inventory')?.addEventListener('click', () => {
      this.openInventory();
    });

    document.getElementById('hud-btn-map')?.addEventListener('click', () => {
      this.openJourneyMap();
    });

    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-backdrop');
        if (modal) modal.classList.remove('active');
        if (window.soundEngine) window.soundEngine.playClick();
      });
    });
  }

  updateHUD() {
    const state = window.gameState.state;
    const currentWall = window.vintageRoomEngine ? window.vintageRoomEngine.currentWall : 1;

    const wallTitles = {
      1: 'WALL 1 • THE PAST PORTAL (M10.1)',
      2: 'WALL 2 • THE PRESENT PORTAL & CONSOLE',
      3: 'WALL 3 • THE FUTURE PORTAL (M10.2)',
      4: 'WALL 4 • THE STABILITY PORTAL (M10.2)'
    };
    const wallLabel = document.getElementById('hud-wall-label');
    if (wallLabel) wallLabel.textContent = wallTitles[currentWall] || `WALL ${currentWall}`;

    const settingsXpVal = document.getElementById('settings-xp-val');
    if (settingsXpVal) settingsXpVal.textContent = state.player.xp;

    const invCount = document.getElementById('hud-inv-count');
    if (invCount) invCount.textContent = state.inventory.length;

    const objText = document.getElementById('hud-objective-text');
    if (objText) objText.textContent = this.getCurrentObjective();
  }

  getCurrentObjective() {
    const p = window.gameState.state.portals;
    if (!p[1].cardsCompleted) {
      return `1. Sort 6 memory cards into Job Security & Skill Security (${p[1].sortedCards.length}/6).`;
    }
    if (!p[1].activated) {
      return '2. Open Knowledge Box 10.1: watch video & pass 3 MCQs to activate Past Portal.';
    }
    if (!p[2].producerManagerDone || !p[2].incomeDone || !p[2].scheduleDone) {
      return '3. On Wall 2, complete Producer vs Manager, Income Portfolio & Weekly Planner.';
    }
    if (!p[2].blueprintSaved) {
      return '4. Complete the Central Strategy Map console & save your Career Blueprint.';
    }
    if (!p[3].feastFamineDone || !p[3].bufferDone || !p[3].moneySeparationDone) {
      return '5. On Wall 3, complete Feast & Famine, Buffer Fund & Money Separation.';
    }
    if (!p[3].activated) {
      return '6. Open Knowledge Box 10.2 on Wall 3 & watch the compulsory video.';
    }
    if (!p[4].toolsDone || !p[4].familyDone || !p[4].supportDone) {
      return '7. On Wall 4, complete Digital Tools, Family Communication & Support Network.';
    }
    if (!p[4].finalCompleted) {
      return '8. Enter Final Assessment on Wall 4 & answer the 6 MCQs for Your Future Self!';
    }
    return 'FUTURE UNLOCKED – YOU ARE THE CEO OF YOU INC.! Explore InspireBIZ & Certificate.';
  }

  openJourneyMap() {
    const p = window.gameState.state.portals;
    const grid = document.getElementById('tm-journey-map-grid');
    if (grid) {
      const stages = [
        {
          wall: 1,
          title: '1. Past Portal (M10.1)',
          sub: 'Discover skills → Job vs Skill Security → Video → 3 MCQs',
          done: p[1].activated
        },
        {
          wall: 2,
          title: '2. Present Portal (M10.1)',
          sub: 'Producer vs Manager → Income Portfolio → Time Management',
          done: p[2].consoleUnlocked
        },
        {
          wall: 2,
          title: '3. Central Console',
          sub: 'Complete You Inc. Strategy Map (Career Blueprint)',
          done: p[2].blueprintSaved
        },
        {
          wall: 3,
          title: '4. Future Portal (M10.2)',
          sub: 'Feast & Famine → Buffer Fund → Separate Money → Video',
          done: p[3].activated
        },
        {
          wall: 4,
          title: '5. Stability Portal (M10.2)',
          sub: 'Digital Tools → Family Communication → Support Network',
          done: p[4].activated
        },
        {
          wall: 4,
          title: '6. Your Future Self',
          sub: '6 Official MCQs → Final Unlock → InspireBIZ',
          done: p[4].finalCompleted
        }
      ];

      const currentWall = window.vintageRoomEngine ? window.vintageRoomEngine.currentWall : 1;
      grid.innerHTML = '';
      stages.forEach(st => {
        const card = document.createElement('div');
        card.className = `tm-journey-card ${st.done ? 'completed' : ''} ${st.wall === currentWall ? 'active-stage' : ''}`;
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <strong style="color:#ffd700; font-size:13.5px;">${st.title}</strong>
            <span style="font-size:11px; font-weight:800; color:${st.done ? '#2ecc71' : '#00e5ff'};">
              ${st.done ? '✓ DONE' : 'JUMP →'}
            </span>
          </div>
          <div style="font-size:12px; color:#d1c4b8; line-height:1.4;">${st.sub}</div>
        `;
        card.onclick = () => {
          this.closeModal('map-modal');
          window.vintageRoomEngine.setWall(st.wall);
        };
        grid.appendChild(card);
      });
    }
    this.openModal('map-modal');
  }

  openInventory() {
    const inv = window.gameState.state.inventory;
    const grid = document.getElementById('inventory-items-grid');
    if (!grid) return;

    grid.innerHTML = '';
    if (inv.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#b8aea4;padding:24px;">No Time Cores or Blueprint items collected yet. Activate portals to collect rewards!</div>`;
    } else {
      inv.forEach(item => {
        const slot = document.createElement('div');
        slot.className = 'inventory-slot-card';
        slot.innerHTML = `
          <div class="inv-item-icon">${item.icon}</div>
          <div class="inv-item-name">${item.name}</div>
          <div style="font-size:9.5px;color:#b8aea4;">${(item.type || '').replace('_', ' ')}</div>
        `;
        slot.onclick = () => {
          this.showToast(`${item.name}: ${item.desc}`, 'reward');
        };
        grid.appendChild(slot);
      });
    }
    this.openModal('inventory-modal');
  }

  updateSettingsModalState() {
    const state = window.gameState.state;
    const settingsXpVal = document.getElementById('settings-xp-val');
    if (settingsXpVal) settingsXpVal.textContent = state.player.xp;

    const isMuted = window.soundEngine ? window.soundEngine.muted : false;
    const icon = document.getElementById('settings-audio-icon');
    const status = document.getElementById('settings-audio-status');
    if (icon) icon.textContent = isMuted ? '🔇' : '🔊';
    if (status) {
      status.textContent = isMuted ? 'MUTED' : 'ENABLED';
      status.style.color = isMuted ? '#ff6b6b' : '#4cd964';
    }
  }

  toggleAudioInSettings() {
    if (!window.soundEngine) return;
    const isMuted = window.soundEngine.toggleMute();
    this.updateSettingsModalState();
    this.showToast(isMuted ? 'Audio Muted' : 'Audio Unmuted', 'success');
  }

  showToast(message, type = 'normal') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Keep toast area clean by replacing previous toast instead of stacking over modals
    container.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span style="font-size:18px;">${type === 'reward' ? '🎁' : type === 'success' ? '✓' : type === 'error' ? '⚠️' : 'ℹ️'}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      if (window.soundEngine) window.soundEngine.playClick();
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  }

  restartGame() {
    if (window.soundEngine) window.soundEngine.playClick();
    if (confirm('Start a fresh Time Machine journey from Wall 1? All progress will reset.')) {
      window.gameState.reset();
      window.location.reload();
    }
  }
}

window.app = new App();
window.addEventListener('DOMContentLoaded', () => {
  window.TIME_MACHINE_CONTENT_READY
    .then(() => window.app.init())
    .catch((error) => {
      console.error('Unable to initialize Gig Working:', error);
      const errorBanner = document.getElementById('content-load-error');
      if (errorBanner) {
        errorBanner.hidden = false;
        errorBanner.textContent = `${error.message} Reload the page or contact support.`;
      }
    });
});
