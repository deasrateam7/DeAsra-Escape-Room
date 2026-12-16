/**
 * MODULE 9 – AI PROTOTYPE STUDIO
 * Main Application Orchestrator, Visible Keys/Badges HUD & Studio Map
 */

class App {
  init() {
    if (window.vintageRoomEngine) window.vintageRoomEngine.init();
    this.setupEventListeners();
    if (window.puzzleManager) window.puzzleManager.syncAllWallVisuals();
    this.updateHUD();

    setTimeout(() => {
      this.showToast('🤖 Welcome to the AI Prototype Studio! Watch Video 9.1 in the Knowledge Box to begin.', 'reward');
    }, 450);
  }

  setupEventListeners() {
    document.getElementById('hud-btn-hint')?.addEventListener('click', () => window.profileReportManager.getHint());
    document.getElementById('hud-btn-inventory')?.addEventListener('click', () => this.openInventory());
    document.getElementById('hud-btn-map')?.addEventListener('click', () => this.openStudioMap());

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
    const cw = window.vintageRoomEngine ? window.vintageRoomEngine.currentWall : 1;

    const wallTitles = {
      1: 'WALL 1 • PROMPT ENGINEERING STUDIO (M9.1)',
      2: 'WALL 2 • PROTOTYPE DESIGN STUDIO (M9.2)',
      3: 'WALL 3 • DEBUGGING & VERIFICATION LAB (M9.3)',
      4: 'WALL 4 • FINAL LAUNCH STUDIO (M9.4)'
    };
    const lbl = document.getElementById('hud-wall-label');
    if (lbl) lbl.textContent = wallTitles[cw] || `WALL ${cw}`;

    const obj = document.getElementById('hud-objective-text');
    if (obj) obj.textContent = this.getCurrentObjective(cw);

    // Visible Keys & Badges HUD Bar
    [1, 2, 3, 4].forEach(num => {
      const el = document.getElementById(`vis-key-${num}`);
      if (el) {
        const has = window.gameState.hasItem(`key_${num}`);
        el.classList.toggle('collected', has);
        el.classList.toggle('locked', !has);
      }
    });

    const badgeCount = state.badges.filter(b => b.unlocked).length;
    const visBadges = document.getElementById('vis-badges-count');
    if (visBadges) visBadges.textContent = `🏅 ${badgeCount}/4 Badges`;

    const invCount = document.getElementById('hud-inv-count');
    if (invCount) invCount.textContent = state.inventory.length;

    const xpEl = document.getElementById('settings-xp-val');
    if (xpEl) xpEl.textContent = state.player.xp;
  }

  getCurrentObjective(cw) {
    const state = window.gameState.state;
    const w = state.walls[cw];
    if (state.finalLaunch.launched) {
      return 'PROTOTYPE LAUNCHED! Think. Prompt. Create. Verify. Launch.';
    }
    if (!w.videoWatched) {
      return `Watch the compulsory Module 9.${cw} video in the Knowledge Box first.`;
    }
    if (w.mcqsSolved.length < 4) {
      return `Solve all 4 MCQ challenges on Wall ${cw} (${w.mcqsSolved.length}/4 solved).`;
    }
    if (!w.keyClaimed) {
      return `Claim your Wall ${cw} Key from the unlocked Terminal!`;
    }
    if (cw < 4) {
      return `Wall ${cw} complete! Use the right arrow ❯ to enter Wall ${cw + 1}.`;
    }
    return 'Click the Final Launch Terminal on Wall 4 to insert all 4 Keys & launch!';
  }

  openStudioMap() {
    const walls = window.gameState.state.walls;
    const cw = window.vintageRoomEngine.currentWall;
    const grid = document.getElementById('ai-studio-map-grid');
    grid.innerHTML = '';

    const mapDesc = document.querySelector('#map-modal .modal-header p');
    if (mapDesc) {
      mapDesc.textContent = 'Explore all 4 AI Studio Walls freely in any order. Complete each wall to earn its Key, then launch your prototype on Wall 4!';
    }

    [1, 2, 3, 4].forEach(num => {
      const w = walls[num];
      const card = document.createElement('div');
      card.className = `ai-map-card ${w.completed ? 'completed' : ''} ${cw === num ? 'active-wall' : ''}`;
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <strong style="color:#00e5ff; font-size:13.5px;">${w.name}</strong>
          <span style="font-size:11px; font-weight:800; color:${w.completed ? '#00ff9d' : '#00e5ff'};">
            ${w.completed ? '✓ COMPLETE' : 'ENTER →'}
          </span>
        </div>
        <div style="font-size:12px; color:#b8d4e8;">
          Video 9.${num}: ${w.videoWatched ? '✓ Watched' : 'Pending'} • MCQs: ${w.mcqsSolved.length}/4
        </div>
      `;
      card.onclick = () => {
        this.closeModal('map-modal');
        window.vintageRoomEngine.setWall(num);
      };
      grid.appendChild(card);
    });
    this.openModal('map-modal');
  }

  openInventory() {
    const state = window.gameState.state;
    const keysGrid = document.getElementById('inventory-items-grid');
    const badgesGrid = document.getElementById('inventory-badges-grid');

    keysGrid.innerHTML = '';
    if (state.inventory.length === 0) {
      keysGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;padding:16px;">No Keys collected yet. Complete each wall to earn its Key!</div>`;
    } else {
      state.inventory.forEach(item => {
        const slot = document.createElement('div');
        slot.className = 'inventory-slot-card';
        slot.innerHTML = `<div class="inv-item-icon">${item.icon}</div><div class="inv-item-name">${item.name}</div>`;
        keysGrid.appendChild(slot);
      });
    }

    badgesGrid.innerHTML = '';
    state.badges.forEach(b => {
      const slot = document.createElement('div');
      slot.className = 'inventory-slot-card';
      slot.style.opacity = b.unlocked ? '1' : '0.4';
      slot.innerHTML = `
        <div class="inv-item-icon">${b.icon}</div>
        <div class="inv-item-name">${b.name}</div>
        <div style="font-size:10px;color:#94a3b8;margin-top:4px;">${b.unlocked ? '✓ Unlocked' : 'Locked'}</div>
      `;
      badgesGrid.appendChild(slot);
    });

    this.openModal('inventory-modal');
  }

  updateSettingsModalState() {
    document.getElementById('settings-xp-val').textContent = window.gameState.state.player.xp;
    const isMuted = window.soundEngine ? window.soundEngine.muted : false;
    document.getElementById('settings-audio-icon').textContent = isMuted ? '🔇' : '🔊';
    const status = document.getElementById('settings-audio-status');
    status.textContent = isMuted ? 'MUTED' : 'ENABLED';
    status.style.color = isMuted ? '#ff6b6b' : '#4cd964';
  }

  toggleAudioInSettings() {
    if (!window.soundEngine) return;
    const isMuted = window.soundEngine.toggleMute();
    this.updateSettingsModalState();
    this.showToast(isMuted ? 'Audio Muted' : 'Audio Unmuted', 'success');
  }

  toggleFullscreen() {
    const icon = document.getElementById('fullscreen-icon');
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => {
        if (icon) icon.textContent = '🗗';
      }).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => {
        if (icon) icon.textContent = '⛶';
      }).catch(() => {});
    }
  }

  showToast(message, type = 'normal') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    container.innerHTML = '';
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span style="font-size:18px;">${type === 'reward' ? '🔑' : type === 'success' ? '✓' : type === 'error' ? '⚠️' : 'ℹ️'}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('active');
      if (window.soundEngine) window.soundEngine.playClick();
    }
  }

  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
  }

  restartGame() {
    if (confirm('Restart Module 9 – AI Prototype Studio from Wall 1?')) {
      window.gameState.reset();
      window.location.reload();
    }
  }
}

window.app = new App();
window.addEventListener('DOMContentLoaded', () => {
  const ready = window.MODULE9_CONTENT_READY || Promise.resolve();
  ready.finally(() => window.app.init());
});
