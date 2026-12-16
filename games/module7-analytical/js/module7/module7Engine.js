/**
 * INSPIRE SPL ESCAPE ROOM
 * MODULE 7: THE BLACKWOOD INVESTIGATION — THE MYSTERY OF THE MISSING TRUTH
 * Core Room Engine & Interactive Investigation Controller
 */

class Module7Engine {
  constructor() {
    this.isActive = false;
    this.currentRoom = 'manor';
    this.currentWall = 1;
    this.hotspots = [];
    this.nestedWall = null;
    this.nestedKeyHandler = null;

    // Interactive state caches
    this._selectedEvidence = [];
    this._dialSelections = { AUTHORITY: null, EVIDENCE: null, MOTIVATION: null };
    this._fragOrder = [];
    this._selectedPatterns = [];
    this._selectedTask = null;
    this._selectedFailures = [];
    this._inv7Stage = 1;
    this._inv7CardOrder = [];
    this._inv7SelectedChallenge = null;
    this._inv7LoopOrder = [];

    this.assessmentAnswers = {};
    this.currentAssessment = null;
  }

  shuffleSequence(items, correctOrder) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.length > 1 && shuffled.every((item, index) => item.id === correctOrder[index])) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    return shuffled;
  }

  // ==========================================
  // 1. ENGINE LIFECYCLE & NAVIGATION
  // ==========================================
  init() {
    if (window.module7State) {
      this.currentRoom = 'manor';
      this.currentWall = Math.max(1, Math.min(7, Number(window.module7State.state.currentWall) || 1));
      window.module7State.state.currentRoom = 'manor';
    }
  }

  preloadBackgrounds() {
    const backgrounds = window.MODULE7_DATA?.backgrounds;
    const paths = backgrounds?.walls || [];
    window.MODULE7_BACKGROUND_STATUS = {};
    if (paths.length !== 7 || new Set(paths).size !== 7) {
      console.error(`Expected 7 unique Module 7 wall backgrounds; found ${paths.length}.`);
    }

    Promise.all(paths.map(path => new Promise(resolve => {
      const image = new Image();
      image.onload = () => {
        window.MODULE7_BACKGROUND_STATUS[path] = 'loaded';
        resolve({ path, loaded: true });
      };
      image.onerror = () => {
        window.MODULE7_BACKGROUND_STATUS[path] = 'error';
        console.error(`Unable to load Module 7 background: ${path}`);
        resolve({ path, loaded: false });
      };
      image.src = path;
    }))).then(results => {
      const failed = results.filter(result => !result.loaded);
      document.documentElement.dataset.module7Backgrounds = `${results.length - failed.length}/${paths.length}`;
      if (failed.length && window.app) {
        window.app.showToast(`Could not load background image(s): ${failed.map(result => result.path).join(', ')}`, 'error');
      }
    });
  }

  open() {
    this.isActive = true;
    this.init();

    const stage = document.querySelector('.walls-master-stage');
    if (stage) {
      stage.classList.remove('room-mode-module5');
      stage.classList.remove('room-mode-room1');
      stage.classList.add('room-mode-module7');
    }
    this.ensureWallScenes();
    if (window.vintageRoomEngine) window.vintageRoomEngine.totalWalls = 7;

    if (window.gameState) {
      window.gameState.state.currentRoomId = 7;
      window.gameState.save();
    }

    this.preloadBackgrounds();
    this.injectHotspots();
    this.injectProgressTracker();
    this.updateProgressTracker();
    this.setWall(this.currentWall);
    this.updateObjective();

    if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
    if (window.app) window.app.showToast('🔍 THE BLACKWOOD INVESTIGATION — The Mystery of the Missing Truth', 'reward');
  }

  close() {
    this.isActive = false;
    this.closeNestedEnvironment();
    const stage = document.querySelector('.walls-master-stage');
    if (stage) stage.classList.remove('room-mode-module7');
    this.removeHotspots();
    this.removeProgressTracker();

    if (window.roomController?.openMasteryCorridor) {
      window.roomController.openMasteryCorridor();
    }
  }

  setWall(n) {
    if (!Number.isInteger(n)) return;
    if (window.vintageRoomEngine?.isTransitioning) return;
    const wall = n < 1 ? 7 : n > 7 ? 1 : n;
    this.currentWall = wall;

    if (window.module7State) {
      window.module7State.state.currentRoom = 'manor';
      window.module7State.state.currentWall = wall;
      if (!window.module7State.state.visitedWalls) window.module7State.state.visitedWalls = {};
      window.module7State.state.visitedWalls[wall] = true;
      window.module7State.save();
      this.awardManorExplorerBadge();
    }

    if (window.vintageRoomEngine) {
      window.vintageRoomEngine.totalWalls = 7;
      window.vintageRoomEngine.setWall(wall);
    }

    this.updateWallIndicators(wall);
    this.updateHotspotVisibility();
    this.updateObjective();
    window.app?.updateHUD();
  }

  onVintageWallChanged(wall) {
    if (!this.isActive) return;
    this.currentWall = wall;
    if (window.module7State) {
      window.module7State.state.currentRoom = 'manor';
      window.module7State.state.currentWall = wall;
      if (!window.module7State.state.visitedWalls) window.module7State.state.visitedWalls = {};
      window.module7State.state.visitedWalls[wall] = true;
      window.module7State.save();
      this.awardManorExplorerBadge();
    }
    this.updateWallIndicators(wall);
    this.updateHotspotVisibility();
    this.updateObjective();
  }

  awardManorExplorerBadge() {
    const visitedWalls = window.module7State?.state?.visitedWalls;
    const visitedAllWalls = Array.from({ length: 7 }, (_, index) => (
      visitedWalls?.[index + 1] === true
    )).every(Boolean);
    if (visitedAllWalls) window.gameState?.unlockBadge('manor_explorer');
  }

  updateWallIndicators(wall) {
    document.querySelectorAll('.wall-nav-dot').forEach((dot, index) => {
      dot.style.display = index < 7 ? 'inline-block' : 'none';
      dot.classList.toggle('active', index + 1 === wall);
      dot.setAttribute('aria-pressed', String(index + 1 === wall));
    });
  }

  nextWall() {
    this.setWall(this.currentWall + 1);
  }

  prevWall() {
    this.setWall(this.currentWall - 1);
  }

  ensureWallScenes() {
    const stage = document.querySelector('.walls-master-stage');
    if (!stage) return;
    const backgrounds = window.MODULE7_DATA?.backgrounds?.walls;
    if (!backgrounds || backgrounds.length !== 7) {
      console.error('Cannot create Module 7 wall scenes: seven background assets are required.');
      return;
    }
    for (let wall = 1; wall <= 7; wall++) {
      let scene = document.getElementById(`wall-view-${wall}`);
      if (!scene) {
        scene = document.createElement('div');
        scene.id = `wall-view-${wall}`;
        scene.className = 'wall-scene';
        stage.appendChild(scene);
      }
      scene.setAttribute('aria-label', `Blackwood Manor wall ${wall} of 7`);
      scene.style.backgroundImage = `url("${backgrounds[wall - 1]}")`;
    }
  }

  // ==========================================
  // 2. HUD & OBJECTIVE UPDATES
  // ==========================================
  updateObjective() {
    const inv = this.getWallInvestigation();
    const objEl = document.getElementById('hud-objective-text');
    if (!objEl) return;

    if (!inv) return;

    const state = window.module7State?.state[`inv${inv.id}`];
    if (!state) return;

    let text = '';
    if (state.sealAwarded) {
      text = `✅ Investigation ${inv.invNum}: ${inv.title} — CASE SEAL AWARDED`;
    } else if (!state.clueDiscovered) {
      text = `🔍 Investigation ${inv.invNum}: ${inv.title} — Search for clues on this wall`;
    } else if (!state.puzzleSolved) {
      text = `🧩 Investigation ${inv.invNum}: ${inv.title} — Solve the case puzzle to unlock archive`;
    } else if (!window.module7State.hasLessonCompletion(inv.id)) {
      text = `📦 Investigation ${inv.invNum}: ${inv.title} — Review the Knowledge Archive lesson`;
    } else if (!state.activityCompleted) {
      text = `📝 Investigation ${inv.invNum}: ${inv.title} — Complete the curriculum activity`;
    } else if (!state.assessmentCompleted) {
      text = `📋 Investigation ${inv.invNum}: ${inv.title} — Complete the assessment (4/6 to pass)`;
    } else {
      text = `🏅 Investigation ${inv.invNum}: ${inv.title} — Claim your Case Seal`;
    }

    objEl.textContent = text;
  }

  updateProgressTracker() {
    const investigations = window.MODULE7_DATA?.investigations || [];
    investigations.forEach(inv => {
      const seal = document.getElementById(`m7-seal-slot-${inv.id}`);
      if (!seal) return;
      const state = window.module7State?.state[`inv${inv.id}`];
      if (state?.sealAwarded) {
        seal.classList.add('awarded');
      } else {
        seal.classList.remove('awarded');
      }
    });

    const badge = document.getElementById('m7-exit-badge');
    if (badge && window.module7State) {
      const p = window.module7State.getProgress();
      badge.className = `m7-door-status-badge ${p.finalExitUnlocked ? 'unlocked' : 'locked'}`;
      badge.textContent = p.finalExitUnlocked ? 'ALL 7 SEALS • UNLOCKED' : `${p.totalSealsAwarded}/7 SEALS • LOCKED`;
    }
  }

  getWallInvestigation() {
    const data = window.MODULE7_DATA;
    if (!data || !data.investigations) return null;
    return data.investigations.find(i => i.wall === this.currentWall);
  }

  // ==========================================
  // 3. HOTSPOT INJECTION & MANAGEMENT
  // ==========================================
  injectHotspots() {
    this.removeHotspots();
    const pos = window.MODULE7_POSITIONS;
    if (!pos) return;

    window.MODULE7_DATA.investigations.forEach(inv => {
      const wallPositions = pos.walls[inv.wall];
      if (!wallPositions) return;
      const nested = window.MODULE7_DATA.nestedScenes[inv.wall];
      const isRubbingHotspot = inv.wall === 1;
      const title = isRubbingHotspot
        ? 'Pencil rubbing: click the large front-center sheet with the pencil lying across it'
        : `Investigate ${inv.title}`;
      const hotspotClass = isRubbingHotspot
        ? 'case-investigation m7-rubbing-hotspot'
        : 'case-investigation';
      this.createHotspot(inv.wall, wallPositions.primary, inv.id, title, hotspotClass);
      this.createNestedHotspot(inv.wall, wallPositions.secondary, `Inspect ${nested.object}`);
      if (wallPositions.exit) this.createExitDoorHotspot(inv.wall, wallPositions.exit);
    });

    this.updateHotspotVisibility();
  }

  createHotspot(wallNum, pos, invId, title, extraClass = '') {
    const wall = document.getElementById(`wall-view-${wallNum}`);
    if (!wall || !pos) return;

    const hs = document.createElement('div');
    hs.className = `m7-hotspot ${extraClass}`;
    hs.id = `m7-hs-inv-${invId}`;
    hs.style.left = pos.left;
    hs.style.top = pos.top;
    hs.style.width = pos.width;
    hs.style.height = pos.height;
    hs.title = title;
    hs.setAttribute('role', 'button');
    hs.setAttribute('tabindex', '0');
    hs.setAttribute('aria-label', title);
    hs.onclick = (e) => {
      e.stopPropagation();
      this.clickHotspot(invId);
    };
    hs.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        hs.click();
      }
    };

    wall.appendChild(hs);
    this.hotspots.push(hs);
  }

  createNestedHotspot(wallNum, pos, title) {
    const wall = document.getElementById(`wall-view-${wallNum}`);
    if (!wall || !pos) return;

    const hs = document.createElement('div');
    hs.className = 'm7-hotspot m7-nested-hotspot';
    hs.id = `m7-hs-nested-${wallNum}`;
    hs.style.left = pos.left;
    hs.style.top = pos.top;
    hs.style.width = pos.width;
    hs.style.height = pos.height;
    hs.title = title;
    hs.setAttribute('role', 'button');
    hs.setAttribute('tabindex', '0');
    hs.setAttribute('aria-label', title);
    hs.onclick = (e) => {
      e.stopPropagation();
      this.openNestedEnvironment(wallNum);
    };
    hs.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        hs.click();
      }
    };

    wall.appendChild(hs);
    this.hotspots.push(hs);
  }

  createExitDoorHotspot(wallNum, pos) {
    const wall = document.getElementById(`wall-view-${wallNum}`);
    if (!wall || !pos) return;

    const hs = document.createElement('div');
    hs.className = 'm7-hotspot m7-exit-door-hotspot';
    hs.id = 'm7-hs-exit-door';
    hs.style.left = pos.left;
    hs.style.top = pos.top;
    hs.style.width = pos.width;
    hs.style.height = pos.height;
    hs.title = 'Blackwood Manor final exit';
    hs.setAttribute('role', 'button');
    hs.setAttribute('tabindex', '0');
    hs.setAttribute('aria-label', 'Blackwood Manor final exit');
    hs.onclick = (e) => {
      e.stopPropagation();
      this.clickExitDoor();
    };
    hs.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        hs.click();
      }
    };

    const badge = document.createElement('div');
    badge.id = 'm7-exit-badge';
    badge.className = 'm7-door-status-badge locked';
    badge.textContent = '0/7 SEALS • LOCKED';
    hs.appendChild(badge);

    wall.appendChild(hs);
    this.hotspots.push(hs);
  }

  removeHotspots() {
    this.hotspots.forEach(hs => hs.remove());
    this.hotspots = [];
  }

  openNestedEnvironment(wall) {
    const scene = window.MODULE7_DATA?.nestedScenes?.[wall];
    const background = window.MODULE7_DATA?.backgrounds?.walls?.[wall - 1];
    if (!scene || !background) {
      console.error(`Unable to open nested evidence scene for wall ${wall}: scene data is unavailable.`);
      return;
    }

    this.closeNestedEnvironment();
    this.nestedWall = wall;
    const collected = Boolean(window.module7State?.state.nestedEvidenceCollected[wall]);
    const overlay = document.createElement('section');
    overlay.id = 'm7-nested-environment';
    overlay.className = 'm7-nested-environment';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'm7-nested-title');
    overlay.style.backgroundImage = `linear-gradient(rgba(7, 5, 3, 0.72), rgba(7, 5, 3, 0.86)), url("${background}")`;
    overlay.innerHTML = `
      <div class="m7-nested-card">
        <div class="m7-nested-location">BLACKWOOD MANOR • WALL ${wall} OF 7 • CONCEALED SPACE</div>
        <h2 id="m7-nested-title">${scene.title}</h2>
        <p class="m7-nested-object">You open: ${scene.object}</p>
        <div class="m7-nested-clue">${scene.clue}</div>
        <p id="m7-nested-status" class="m7-nested-status" aria-live="polite">
          ${collected ? `${scene.itemName} is already in your satchel.` : 'Examine the document and add this evidence to your satchel.'}
        </p>
        <div class="m7-nested-actions">
          <button class="m7-btn m7-btn-success" ${collected ? 'disabled' : ''} onclick="window.module7Engine.collectNestedEvidence(${wall})">
            ${collected ? 'EVIDENCE COLLECTED' : `COLLECT ${scene.itemName.toUpperCase()}`}
          </button>
          <button class="m7-btn" onclick="window.module7Engine.closeNestedEnvironment()">RETURN TO WALL ${wall}</button>
        </div>
      </div>
    `;
    document.getElementById('game-container')?.appendChild(overlay);
    this.nestedKeyHandler = (event) => {
      if (event.key === 'Escape') this.closeNestedEnvironment();
    };
    document.addEventListener('keydown', this.nestedKeyHandler);
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) this.closeNestedEnvironment();
    });
    overlay.querySelector('button:not([disabled])')?.focus();
  }

  collectNestedEvidence(wall) {
    if (!window.module7State) {
      console.error('Unable to collect nested evidence: Module 7 state is unavailable.');
      return;
    }
    const collected = window.module7State.collectNestedEvidence(wall);
    if (collected) {
      window.soundEngine?.playSuccess();
      window.app?.showToast(`Evidence recorded: ${window.MODULE7_DATA.nestedScenes[wall].itemName}`, 'reward');
      this.updateHotspotVisibility();
      this.updateProgressTracker();
    } else if (window.module7State.state.nestedEvidenceCollected[wall]) {
      window.app?.showToast('This evidence is already recorded in your satchel.', 'normal');
    } else {
      console.error(`Unable to collect nested evidence for wall ${wall}.`);
      window.app?.showToast('This evidence could not be recorded. Please try again.', 'error');
    }
    this.openNestedEnvironment(wall);
  }

  closeNestedEnvironment() {
    const returnWall = this.nestedWall;
    document.getElementById('m7-nested-environment')?.remove();
    if (this.nestedKeyHandler) {
      document.removeEventListener('keydown', this.nestedKeyHandler);
      this.nestedKeyHandler = null;
    }
    this.nestedWall = null;
    if (this.isActive && returnWall) {
      document.getElementById(`m7-hs-nested-${returnWall}`)?.focus();
    }
  }

  renderMap() {
    const list = document.getElementById('m7-map-wall-list');
    if (!list) return;
    const progress = window.module7State?.getProgress();
    const visited = window.module7State?.state.visitedWalls || {};
    list.innerHTML = window.MODULE7_DATA.investigations.map(inv => {
      const state = progress?.[`inv${inv.id}`];
      const current = inv.wall === this.currentWall;
      const status = state?.sealAwarded ? 'CASE SEALED' : state?.clueDiscovered ? 'CLUE FOUND' : visited[inv.wall] ? 'VISITED' : 'UNEXPLORED';
      return `
        <button class="m7-map-wall ${current ? 'current' : ''} ${state?.sealAwarded ? 'completed' : ''}" type="button" aria-current="${current ? 'location' : 'false'}" onclick="window.app.selectMapRoom('wall-${inv.wall}')">
          <span class="m7-map-wall-number">WALL ${inv.wall} / 7</span>
          <strong>${inv.title}</strong>
          <small>${inv.topic}</small>
          <span class="m7-map-wall-status">${status}</span>
        </button>
      `;
    }).join('');
  }

  updateHotspotVisibility() {
    const investigations = window.MODULE7_DATA?.investigations || [];

    investigations.forEach(inv => {
      const hs = document.getElementById(`m7-hs-inv-${inv.id}`);
      if (!hs) return;
      const state = window.module7State?.state[`inv${inv.id}`];
      if (state?.sealAwarded) {
        hs.classList.add('completed');
      } else {
        hs.classList.remove('completed');
      }

      hs.classList.remove('locked');
      const nested = document.getElementById(`m7-hs-nested-${inv.wall}`);
      nested?.classList.toggle('completed', Boolean(window.module7State?.state.nestedEvidenceCollected[inv.wall]));
    });

    const exitHs = document.getElementById('m7-hs-exit-door');
    const badge = document.getElementById('m7-exit-badge');
    if (exitHs && badge && window.module7State) {
      const p = window.module7State.getProgress();
      if (p.finalExitUnlocked) {
        exitHs.classList.remove('locked');
        exitHs.classList.add('completed');
        badge.className = 'm7-door-status-badge unlocked';
        badge.textContent = 'ALL 7 SEALS • UNLOCKED';
      } else {
        badge.className = 'm7-door-status-badge locked';
        badge.textContent = `${p.totalSealsAwarded}/7 SEALS • LOCKED`;
      }
    }
  }

  injectProgressTracker() {
    this.removeProgressTracker();
    const container = document.getElementById('game-container');
    if (!container) return;

    const tracker = document.createElement('div');
    tracker.id = 'm7-progress-tracker';
    tracker.className = 'm7-progress-tracker';

    const invs = window.MODULE7_DATA?.investigations || [];
    let html = '';
    invs.forEach(inv => {
      html += `
        <div class="m7-progress-seal" id="m7-seal-slot-${inv.id}" title="Investigation ${inv.invNum}: ${inv.title}">
          ${inv.sealIcon}
        </div>
      `;
    });

    tracker.innerHTML = html;
    container.appendChild(tracker);
  }

  removeProgressTracker() {
    const existing = document.getElementById('m7-progress-tracker');
    if (existing) existing.remove();
  }

  // ==========================================
  // 4. INVESTIGATION MODAL CONTROLLER
  // ==========================================
  clickHotspot(invId) {
    if (!this.isActive) return;
    const state = window.module7State?.state[`inv${invId}`];
    if (!state) return;

    const inv = window.MODULE7_DATA?.investigations?.find(i => i.id === invId);
    if (window.soundEngine?.playClick) window.soundEngine.playClick();

    if (!state.clueDiscovered) {
      window.module7State.discoverClue(invId);
      if (window.app) window.app.showToast(`🔍 Clue discovered! Investigation ${inv?.invNum || invId}: ${inv?.title || ''}`, 'reward');
    }

    this.openInvestigationModal(invId);
  }

  openInvestigationModal(invId) {
    const inv = window.MODULE7_DATA.investigations.find(i => i.id === invId);
    if (!inv) return;
    const state = window.module7State.state[`inv${invId}`];
    const lessonComplete = window.module7State.hasLessonCompletion(invId);

    let modal = document.getElementById('m7-investigation-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'm7-investigation-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="m7-modal-card" id="m7-modal-container">
          <button class="modal-close-btn" onclick="window.app.closeModal('m7-investigation-modal')">✕</button>
          <div id="m7-modal-content"></div>
        </div>
      `;
      const gContainer = document.getElementById('game-container') || document.body;
      gContainer.appendChild(modal);
    }

    const container = document.getElementById('m7-modal-content');
    if (!container) return;

    let html = `
      <div class="m7-inv-header">
        <span class="m7-inv-number">INVESTIGATION ${inv.invNum}</span>
        <span class="m7-inv-title">${inv.title}</span>
      </div>
      <div class="m7-modal-subtitle">${inv.topic} • BLACKWOOD MANOR WALL ${inv.wall} OF 7</div>
      <div class="m7-modal-divider"></div>
    `;

    // Determine view to show based on linear gate state
    if (state.sealAwarded) {
      html += this.renderCompletedView(invId);
    } else if (!state.puzzleSolved) {
      html += `<div id="m7-inv-body"></div>`;
      container.innerHTML = html;
      this.renderPuzzleInBody(invId);
      if (window.app) window.app.openModal('m7-investigation-modal');
      return;
    } else if (state.puzzleSolved && !lessonComplete) {
      html += this.renderKnowledgeBoxView(invId);
    } else if (lessonComplete && !state.activityCompleted) {
      html += `<div id="m7-inv-body"></div>`;
      container.innerHTML = html;
      this.renderActivityInBody(invId);
      if (window.app) window.app.openModal('m7-investigation-modal');
      return;
    } else if (lessonComplete && state.activityCompleted && !state.assessmentCompleted) {
      html += `<div id="m7-inv-body"></div>`;
      container.innerHTML = html;
      this.renderAssessmentInBody(invId);
      if (window.app) window.app.openModal('m7-investigation-modal');
      return;
    } else {
      // All prerequisites completed, ready to award seal
      html += `
        <div style="text-align:center;padding:24px 0;">
          <div class="m7-seal-badge" style="margin:0 auto 16px;">${inv.sealIcon}</div>
          <h3 style="color:#ffd700;font-family:'Cinzel',serif;font-size:20px;">INVESTIGATION COMPLETE</h3>
          <p style="color:var(--text-muted);margin:8px 0 20px;">All evidence analysed and verified. Claim your Case Seal!</p>
          <button class="m7-btn" onclick="window.module7Engine.awardSeal(${invId})">🏅 CLAIM CASE SEAL ${inv.invNum}</button>
        </div>
      `;
    }

    container.innerHTML = html;
    if (state.puzzleSolved && !lessonComplete && window.MODULE7_DATA[`inv${invId}`]?.knowledgeBox?.videoUrl) this.bindKnowledgeVideo(invId);
    if (window.app) window.app.openModal('m7-investigation-modal');
  }

  renderCompletedView(invId) {
    const inv = window.MODULE7_DATA.investigations.find(i => i.id === invId);
    const p = window.module7State.getProgress();
    return `
      <div style="text-align: center; padding: 20px 0;">
        <div class="m7-seal-badge" style="margin: 0 auto 14px;">${inv.sealIcon}</div>
        <div class="m7-modal-subtitle" style="color: #4cd964;">CASE SEAL AWARDED</div>
        <h2 style="font-family: 'Cinzel', serif; color: #ffd700; margin: 8px 0 16px;">${inv.title}</h2>
        <p style="color: #f5eedc; font-size: 13px; max-width: 480px; margin: 0 auto 20px; line-height: 1.6;">
          This investigation is fully solved and verified. Case Seal <strong>${inv.invNum} (${inv.topic})</strong> is stored in your detective inventory.
        </p>
        <div style="background: rgba(232, 168, 56, 0.1); border: 1px solid rgba(232, 168, 56, 0.3); border-radius: 8px; padding: 12px; max-width: 380px; margin: 0 auto 20px;">
          <span style="font-size: 11px; font-weight: 800; color: #e8a838; text-transform: uppercase;">Case Progress</span>
          <p style="font-size: 14px; font-weight: 700; color: #ffd700; margin-top: 4px;">${p.totalSealsAwarded} / 7 Case Seals Collected</p>
        </div>
        ${p.finalExitUnlocked ? `
          <button class="m7-btn m7-btn-success" onclick="window.app.closeModal('m7-investigation-modal'); window.module7Engine.setWall(7); window.module7Engine.openFinalExit();">
            🏆 ALL SEALS COLLECTED • OPEN EXIT DOOR
          </button>
        ` : `
          <button class="m7-btn" onclick="window.app.closeModal('m7-investigation-modal')">CLOSE FILE</button>
        `}
      </div>
    `;
  }

  renderKnowledgeBoxView(invId) {
    const inv = window.MODULE7_DATA.investigations.find(i => i.id === invId);
    const dataKey = `inv${invId}`;
    const kb = window.MODULE7_DATA[dataKey]?.knowledgeBox;
    if (!kb) return '<p>Knowledge Box data missing.</p>';

    const state = window.module7State.state[`inv${invId}`];
    const videoUrl = kb.videoUrl;
    const videoMarkup = videoUrl ? `
      <video id="m7-video-${invId}" class="m7-video-player" controls playsinline preload="metadata">
        <source src="${videoUrl}" type="video/mp4">
        Your browser does not support HTML video playback.
      </video>
      <p class="m7-video-status" id="m7-video-status-${invId}" aria-live="polite">
        Complete playback to unlock the next case step.
      </p>
    ` : `
      <div class="m7-video-unavailable" role="status">
        <div style="font-size:36px;margin-bottom:8px;">🎞️</div>
        <strong>Lesson recording not included</strong>
        <p style="font-size:12px;margin:8px 0 0;">
          Read the case lesson below to continue. Your activity or assessment is still required.
        </p>
      </div>
    `;

    return `
      <div class="m7-knowledge-box">
        <span class="m7-kb-icon">💡</span>
        <div class="m7-modal-subtitle">${kb.subtitle}</div>
        <h2 style="font-family: 'Cinzel', serif; color: #ffd700; margin: 6px 0 16px;">${kb.title}</h2>
        
        ${videoMarkup}

        <p style="color: #f5eedc; font-size: 13px; max-width: 480px; margin: 0 auto 18px; line-height: 1.5;">
          ${videoUrl ? 'Study this knowledge file carefully before moving forward to verify your case findings.' : 'Review this lesson summary before continuing to the next case step.'}
        </p>

        ${videoUrl ? `
          <p style="color:var(--text-muted);font-size:11px;">
            ${state.videoProgress ? `Playback saved at ${state.videoProgress}%.` : 'Playback progress is saved automatically.'}
          </p>
        ` : `
          <div style="text-align:left;background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.35);border-radius:8px;padding:16px;margin:0 auto 18px;max-width:520px;">
            <h3 style="color:#ffd700;font-family:'Cinzel',serif;margin:0 0 8px;">CASE LESSON</h3>
            <p style="color:#f5eedc;font-size:14px;line-height:1.6;margin:0;">${kb.lessonSummary}</p>
          </div>
          <button class="m7-btn" onclick="window.module7Engine.completeKnowledgeReview(${invId})">
            📖 I HAVE REVIEWED THIS LESSON — CONTINUE
          </button>
        `}
      </div>
    `;
  }

  bindKnowledgeVideo(invId) {
    const video = document.getElementById(`m7-video-${invId}`);
    const state = window.module7State.state[`inv${invId}`];
    const status = document.getElementById(`m7-video-status-${invId}`);
    if (!video || !state) return;

    let maxViewedSeconds = 0;
    video.addEventListener('loadedmetadata', () => {
      maxViewedSeconds = (state.videoProgress / 100) * video.duration;
      if (maxViewedSeconds > 0) video.currentTime = maxViewedSeconds;
    });
    video.addEventListener('play', () => window.module7State.startVideo(invId));
    video.addEventListener('timeupdate', () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      maxViewedSeconds = Math.max(maxViewedSeconds, video.currentTime);
      window.module7State.updateVideoProgress(invId, (video.currentTime / video.duration) * 100);
    });
    video.addEventListener('seeking', () => {
      if (video.currentTime > maxViewedSeconds + 1.5) {
        video.currentTime = maxViewedSeconds;
        if (status) status.textContent = 'Play the lesson in order; skipping ahead does not complete the file.';
      }
    });
    video.addEventListener('ended', () => this.markVideoComplete(invId, video));
    video.addEventListener('error', () => {
      const source = video.querySelector('source')?.src || 'the configured lesson recording';
      console.error(`Unable to load Module 7 lesson video: ${source}`);
      if (status) status.textContent = `Unable to load ${source}. The investigation remains locked.`;
    });
  }

  renderPuzzleInBody(invId) {
    const body = document.getElementById('m7-inv-body');
    if (!body) return;

    switch (invId) {
      case 1: this.renderInv1Content(body); break;
      case 2: this.renderInv2Content(body); break;
      case 3: this.renderInv3Content(body); break;
      case 4: this.renderInv4Content(body); break;
      case 5: this.renderInv5Content(body); break;
      case 6: this.renderInv6Content(body); break;
      case 7: this.renderInv7Content(body); break;
      default: body.innerHTML = '<p>Unknown investigation.</p>';
    }
  }

  // ==========================================
  // 5. INVESTIGATION 1: THE COMPASS
  // ==========================================
  renderInv1Content(body) {
    const d = window.MODULE7_DATA.inv1;
    const s = window.module7State.state.inv1;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Desk Rubbing Solved! Open the Knowledge Archive.</p>';
      return;
    }

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">📜 REVEALED PENCIL RUBBING:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">${d.clueRevealText}</p>
        <p style="color:#ffd700;font-weight:700;font-size:12px;margin-top:8px;">🎯 CASE OBJECTIVE: ${d.caseObjective}</p>
      </div>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:12px;">Select exactly 3 cards that are directly RELEVANT to answering the case objective:</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;" id="m7-evidence-grid">
    `;

    d.evidenceCards.forEach(card => {
      html += `
        <div class="m7-evidence-card" id="m7-card-${card.id}" onclick="window.module7Engine.toggleEvidence('${card.id}')">
          <p style="font-size:12.5px;color:#f5eedc;line-height:1.4;">${card.text}</p>
        </div>
      `;
    });

    html += `
      </div>
      <div id="m7-inv1-feedback" style="margin-top:12px;"></div>
      <button class="m7-btn" id="m7-inv1-submit-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitEvidenceSelection()">
        🔍 SUBMIT EVIDENCE SELECTION
      </button>
    `;

    body.innerHTML = html;
    this._selectedEvidence = [];
  }

  renderInv1Puzzle(body) { this.renderInv1Content(body); }

  toggleEvidence(cardId) {
    if (!this._selectedEvidence) this._selectedEvidence = [];
    const idx = this._selectedEvidence.indexOf(cardId);
    if (idx >= 0) {
      this._selectedEvidence.splice(idx, 1);
    } else {
      if (this._selectedEvidence.length >= 3) {
        if (window.app) window.app.showToast('You can only select 3 pieces of evidence.', 'normal');
        return;
      }
      this._selectedEvidence.push(cardId);
    }

    document.querySelectorAll('.m7-evidence-card').forEach(el => {
      const id = el.id.replace('m7-card-', '');
      el.classList.toggle('selected', this._selectedEvidence.includes(id));
    });

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitEvidenceSelection(selected) {
    const list = selected || this._selectedEvidence;
    const d = window.MODULE7_DATA.inv1;
    if (!list || list.length !== 3) {
      if (window.app) window.app.showToast('Please select exactly 3 pieces of evidence.', 'error');
      return;
    }

    const correct = d.correctRelevantIds;
    const isCorrect = correct.every(id => list.includes(id)) && list.every(id => correct.includes(id));
    const fb = document.getElementById('m7-inv1-feedback');

    document.querySelectorAll('.m7-evidence-card').forEach(el => {
      const id = el.id.replace('m7-card-', '');
      const card = d.evidenceCards.find(c => c.id === id);
      el.style.pointerEvents = 'none';
      if (card?.relevant) el.classList.add('correct');
      else if (list.includes(id)) el.classList.add('incorrect');
    });

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Excellent deduction!</strong> You separated the relevant facts from irrelevant noise. Desk drawer unlocked!</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.solvePuzzle(1);
      const submitBtn = document.getElementById('m7-inv1-submit-btn');
      if (submitBtn) submitBtn.style.display = 'none';
      setTimeout(() => this.openInvestigationModal(1), 1600);
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Not quite.</strong> Some selected details do not directly answer the theft objective. Resetting selection...</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        document.querySelectorAll('.m7-evidence-card').forEach(el => {
          el.classList.remove('selected', 'correct', 'incorrect');
          el.style.pointerEvents = '';
        });
        this._selectedEvidence = [];
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
  }

  // ==========================================
  // 6. INVESTIGATION 2: THE TRUTH
  // ==========================================
  renderInv2Content(body) {
    const d = window.MODULE7_DATA.inv2;
    const s = window.module7State.state.inv2;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Safe unlocked! Open the Knowledge Archive.</p>';
      return;
    }

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">✉️ ENVELOPE NOTE:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">${d.hiddenNote}</p>
      </div>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:12px;">Set each dial to the verified and trustworthy information source:</p>
      <div class="m7-lock-container">
    `;

    const keys = ['AUTHORITY', 'EVIDENCE', 'MOTIVATION'];
    keys.forEach(k => {
      const dial = d.lockDials[k];
      html += `
        <div class="m7-lock-dial">
          <span class="m7-lock-dial-label">${k}</span>
          <div style="display:flex;flex-direction:column;gap:4px;">
      `;
      dial.options.forEach((opt, optIdx) => {
        html += `
          <button class="m7-lock-option" id="m7-dial-${k}-${optIdx}" onclick="window.module7Engine.selectDial('${k}', ${optIdx})">
            ${opt}
          </button>
        `;
      });
      html += `
          </div>
        </div>
      `;
    });

    html += `
      </div>
      <div id="m7-lock-feedback" style="margin-top:12px;"></div>
      <button class="m7-btn" id="m7-lock-submit-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitLockDials()">
        🔒 UNLOCK EVIDENCE SAFE
      </button>
    `;

    body.innerHTML = html;
    this._dialSelections = { AUTHORITY: null, EVIDENCE: null, MOTIVATION: null };
  }

  renderInv2Puzzle(body) { this.renderInv2Content(body); }

  selectDial(key, idx) {
    if (!this._dialSelections) this._dialSelections = {};
    this._dialSelections[key] = idx;

    const dial = window.MODULE7_DATA.inv2.lockDials[key];
    dial.options.forEach((_, optIdx) => {
      const el = document.getElementById(`m7-dial-${key}-${optIdx}`);
      if (el) el.classList.toggle('selected', optIdx === idx);
    });

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitLockDials() {
    const sel = this._dialSelections || {};
    const d = window.MODULE7_DATA.inv2.lockDials;

    if (sel.AUTHORITY === null || sel.EVIDENCE === null || sel.MOTIVATION === null ||
        sel.AUTHORITY === undefined || sel.EVIDENCE === undefined || sel.MOTIVATION === undefined) {
      if (window.app) window.app.showToast('Please select an option for all 3 dials.', 'error');
      return;
    }

    const isCorrect = sel.AUTHORITY === d.AUTHORITY.correct &&
                      sel.EVIDENCE === d.EVIDENCE.correct &&
                      sel.MOTIVATION === d.MOTIVATION.correct;

    const fb = document.getElementById('m7-lock-feedback');

    ['AUTHORITY', 'EVIDENCE', 'MOTIVATION'].forEach(k => {
      d[k].options.forEach((_, optIdx) => {
        const el = document.getElementById(`m7-dial-${k}-${optIdx}`);
        if (!el) return;
        el.style.pointerEvents = 'none';
        if (optIdx === d[k].correct) el.classList.add('correct');
        else if (optIdx === sel[k] && !isCorrect) el.classList.add('wrong');
      });
    });

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Click! The lock opens!</strong> Verified witness + Documented records + Confirmed motive = Reliable Truth.</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.solvePuzzle(2);
      const submitBtn = document.getElementById('m7-lock-submit-btn');
      if (submitBtn) submitBtn.style.display = 'none';
      setTimeout(() => this.openInvestigationModal(2), 1600);
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Jammed!</strong> One or more dials are set to unverified assumptions rather than hard data. Try again.</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        ['AUTHORITY', 'EVIDENCE', 'MOTIVATION'].forEach(k => {
          d[k].options.forEach((_, optIdx) => {
            const el = document.getElementById(`m7-dial-${k}-${optIdx}`);
            if (el) {
              el.classList.remove('selected', 'correct', 'wrong');
              el.style.pointerEvents = '';
            }
          });
        });
        this._dialSelections = { AUTHORITY: null, EVIDENCE: null, MOTIVATION: null };
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
  }

  // ==========================================
  // 7. INVESTIGATION 3: THE MOUNTAIN
  // ==========================================
  renderInv3Content(body) {
    const d = window.MODULE7_DATA.inv3;
    const s = window.module7State.state.inv3;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Trunk Unlocked! Open the Knowledge Archive.</p>';
      return;
    }

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">📦 THE UNDER-BED TRUNK:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">Arrange the 3 problem-decomposition fragments in logical order to discover the combination.</p>
      </div>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:10px;">Click fragments in sequence (1st, 2nd, 3rd):</p>
      <div id="m7-frag-list" style="display:flex;flex-direction:column;gap:8px;">
    `;

    const shuffled = this.shuffleSequence(d.fragments, d.correctOrder);
    shuffled.forEach(frag => {
      html += `
        <div class="m7-fragment-card" id="m7-frag-${frag.id}" onclick="window.module7Engine.selectFragment('${frag.id}')">
          <span class="m7-fragment-icon">${frag.icon}</span>
          <span style="font-size:13px;font-weight:600;">${frag.text}</span>
        </div>
      `;
    });

    html += `
      </div>
      <div id="m7-frag-feedback" style="margin-top:10px;"></div>
      <button class="m7-btn" id="m7-frag-btn" style="width:100%;margin-top:12px;" onclick="window.module7Engine.submitFragmentOrder()">
        🔢 VERIFY FRAGMENT SEQUENCE
      </button>

      <div id="m7-trunk-code-section" style="display:none;margin-top:16px;">
        <div class="m7-modal-divider"></div>
        <p style="color:#ffd700;font-weight:800;font-size:13px;text-align:center;">ENTER THE 3-DIGIT CODE REVEALED BY THE FRAGMENTS:</p>
        <div class="m7-code-input">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-trunk-d1" oninput="this.nextElementSibling?.focus()">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-trunk-d2" oninput="this.nextElementSibling?.focus()">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-trunk-d3">
        </div>
        <button class="m7-btn m7-btn-success" style="width:100%;" onclick="window.module7Engine.submitTrunkCode()">
          🔓 OPEN TRUNK
        </button>
      </div>
    `;

    body.innerHTML = html;
    this._fragOrder = [];
  }

  renderInv3Puzzle(body) { this.renderInv3Content(body); }

  selectFragment(fragId) {
    if (!this._fragOrder) this._fragOrder = [];
    if (this._fragOrder.includes(fragId)) {
      this._fragOrder = this._fragOrder.filter(id => id !== fragId);
    } else {
      if (this._fragOrder.length >= 3) return;
      this._fragOrder.push(fragId);
    }

    document.querySelectorAll('.m7-fragment-card').forEach(el => {
      const id = el.id.replace('m7-frag-', '');
      el.classList.toggle('placed', this._fragOrder.includes(id));
    });

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitFragmentOrder(order) {
    const list = order || this._fragOrder;
    if (!list || list.length !== 3) {
      if (window.app) window.app.showToast('Select all 3 fragments in sequence.', 'error');
      return;
    }

    const isCorrect = list.every((id, idx) => id === window.MODULE7_DATA.inv3.correctOrder[idx]);
    const fb = document.getElementById('m7-frag-feedback');

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Perfect order!</strong> The fragments align to reveal code <strong>731</strong>. Enter it below to pop the trunk lock.</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      const codeSec = document.getElementById('m7-trunk-code-section');
      if (codeSec) codeSec.style.display = 'block';
      const fragBtn = document.getElementById('m7-frag-btn');
      if (fragBtn) fragBtn.style.display = 'none';
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Not quite.</strong> Think about how an investigator moves from a broad problem toward a focused, evidence-based shortlist.</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        document.querySelectorAll('.m7-fragment-card').forEach(el => el.classList.remove('placed'));
        this._fragOrder = [];
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
  }

  submitTrunkCode(code) {
    const c = code || (
      (document.getElementById('m7-trunk-d1')?.value || '') +
      (document.getElementById('m7-trunk-d2')?.value || '') +
      (document.getElementById('m7-trunk-d3')?.value || '')
    );

    if (c === window.MODULE7_DATA.inv3.trunkCode) {
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.solvePuzzle(3);
      if (window.app) window.app.showToast('🔓 Trunk Unlocked!', 'success');
      this.openInvestigationModal(3);
    } else {
      if (window.soundEngine?.playError) window.soundEngine.playError();
      if (window.app) window.app.showToast('Incorrect trunk code. Look at the revealed code (731).', 'error');
    }
  }

  // ==========================================
  // 8. INVESTIGATION 4: THE PATTERN WALL
  // ==========================================
  renderInv4Content(body) {
    const d = window.MODULE7_DATA.inv4;
    const s = window.module7State.state.inv4;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Suitcase unlocked! Open the Knowledge Archive.</p>';
      return;
    }

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">🕯️ THE CANDLE-LIT PATTERN BOARD:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">"Candlelight illuminates repeating anomalies. Connect the recurring events to filter out the noise."</p>
      </div>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:10px;">Select all RECURRING pattern events (events that happened repeatedly across days):</p>
      <div class="m7-pattern-board">
        <div class="m7-candle-overlay lit"></div>
        <div id="m7-pattern-list" style="position:relative;z-index:25;">
    `;

    d.evidenceItems.forEach(item => {
      html += `
        <div class="m7-pattern-item" id="m7-pat-${item.id}" onclick="window.module7Engine.togglePattern('${item.id}')">
          <span class="m7-pattern-day-tag">${item.label.toUpperCase()}</span>
          <span style="font-size:12.5px;color:#f5eedc;">${item.text}</span>
        </div>
      `;
    });

    html += `
        </div>
      </div>
      <div id="m7-pat-feedback" style="margin-top:10px;"></div>
      <button class="m7-btn" id="m7-pat-btn" style="width:100%;margin-top:12px;" onclick="window.module7Engine.submitPatternConnections()">
        🕸️ IDENTIFY RECURRING PATTERN
      </button>

      <div id="m7-suitcase-code-section" style="display:none;margin-top:16px;">
        <div class="m7-modal-divider"></div>
        <p style="color:#ffd700;font-weight:800;font-size:13px;text-align:center;">ENTER 4-DIGIT SUITCASE CODE (Clue: 2 - 8 - 4 - 7):</p>
        <div class="m7-code-input">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-pat-d1" oninput="this.nextElementSibling?.focus()">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-pat-d2" oninput="this.nextElementSibling?.focus()">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-pat-d3" oninput="this.nextElementSibling?.focus()">
          <input type="text" maxlength="1" class="m7-code-digit" id="m7-pat-d4">
        </div>
        <button class="m7-btn m7-btn-success" style="width:100%;" onclick="window.module7Engine.submitPatternCode()">
          🔓 OPEN WALL 4 SUITCASE
        </button>
      </div>
    `;

    body.innerHTML = html;
    this._selectedPatterns = [];
  }

  renderInv4Puzzle(body) { this.renderInv4Content(body); }

  togglePattern(itemId) {
    if (!this._selectedPatterns) this._selectedPatterns = [];
    const idx = this._selectedPatterns.indexOf(itemId);
    if (idx >= 0) this._selectedPatterns.splice(idx, 1);
    else this._selectedPatterns.push(itemId);

    const el = document.getElementById(`m7-pat-${itemId}`);
    if (el) el.classList.toggle('connected', this._selectedPatterns.includes(itemId));

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitPatternConnections() {
    const d = window.MODULE7_DATA.inv4;
    const selected = this._selectedPatterns || [];

    const recurringIds = d.evidenceItems.filter(i => i.recurring).map(i => i.id);
    const nonRecurringIds = d.evidenceItems.filter(i => !i.recurring).map(i => i.id);

    const hasAllRecurring = recurringIds.every(id => selected.includes(id));
    const hasNoNoise = !nonRecurringIds.some(id => selected.includes(id));
    const isCorrect = hasAllRecurring && hasNoNoise;

    const fb = document.getElementById('m7-pat-feedback');

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Pattern Solved!</strong> Two recurring sequences isolated: Vault access at ~11:40 PM and Camera glitches at ~11:37 PM. Clue revealed: <strong>2847</strong>.</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      const codeSec = document.getElementById('m7-suitcase-code-section');
      if (codeSec) codeSec.style.display = 'block';
      const patBtn = document.getElementById('m7-pat-btn');
      if (patBtn) patBtn.style.display = 'none';
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Noise detected.</strong> You have either selected one-off anomalies or missed recurring events. Select only events that occurred repeatedly across days.</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        document.querySelectorAll('.m7-pattern-item').forEach(el => el.classList.remove('connected'));
        this._selectedPatterns = [];
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
  }

  submitPatternCode(code) {
    const c = code || (
      (document.getElementById('m7-pat-d1')?.value || '') +
      (document.getElementById('m7-pat-d2')?.value || '') +
      (document.getElementById('m7-pat-d3')?.value || '') +
      (document.getElementById('m7-pat-d4')?.value || '')
    );

    if (c === window.MODULE7_DATA.inv4.suitcaseCode) {
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.solvePuzzle(4);
      if (window.app) window.app.showToast('🔓 Suitcase 4 Unlocked!', 'success');
      this.openInvestigationModal(4);
    } else {
      if (window.soundEngine?.playError) window.soundEngine.playError();
      if (window.app) window.app.showToast('Incorrect code. Use the revealed code (2847).', 'error');
    }
  }

  // ==========================================
  // 9. INVESTIGATION 5: THE PRIORITY TABLE
  // ==========================================
  renderInv5Content(body) {
    const d = window.MODULE7_DATA.inv5;
    const s = window.module7State.state.inv5;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Briefcase unlocked! Open the Knowledge Archive.</p>';
      return;
    }

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">🕯️ CANDLE HOLDER NOTE:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">${d.noteText}</p>
      </div>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:12px;">Select the task that has the HIGHEST COST if left undone today:</p>
      <div id="m7-task-list" style="display:flex;flex-direction:column;gap:8px;">
    `;

    d.taskCards.forEach(task => {
      html += `
        <div class="m7-task-card" id="m7-task-${task.id}" onclick="window.module7Engine.selectPriorityTask('${task.id}')">
          <span class="m7-task-icon">${task.icon}</span>
          <div style="flex:1;">
            <p style="font-size:13px;color:#f5eedc;font-weight:600;">${task.text}</p>
            <p class="m7-task-cost" style="color:#ffd700;" id="m7-cost-${task.id}">Cost of No: ${task.costIfIgnored}</p>
          </div>
        </div>
      `;
    });

    html += `
      </div>
      <div id="m7-task-feedback" style="margin-top:12px;"></div>
      <button class="m7-btn" id="m7-task-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitPriorityTask()">
        ⚡ SUBMIT HIGHEST-IMPACT PRIORITY
      </button>
    `;

    body.innerHTML = html;
    this._selectedTask = null;
  }

  renderInv5Puzzle(body) { this.renderInv5Content(body); }

  selectPriorityTask(taskId) {
    this._selectedTask = taskId;
    document.querySelectorAll('.m7-task-card').forEach(el => {
      const id = el.id.replace('m7-task-', '');
      el.classList.toggle('selected', id === taskId);
    });
    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitPriorityTask(taskId) {
    const id = taskId || this._selectedTask;
    const d = window.MODULE7_DATA.inv5;
    if (!id) {
      if (window.app) window.app.showToast('Select a task card first.', 'error');
      return;
    }

    const isCorrect = id === d.correctTaskId;
    const fb = document.getElementById('m7-task-feedback');

    document.querySelectorAll('.m7-task-card').forEach(el => {
      el.classList.add('revealed');
      const tId = el.id.replace('m7-task-', '');
      const t = d.taskCards.find(item => item.id === tId);
      el.style.pointerEvents = 'none';
      if (t?.isHighest) el.classList.add('correct');
      else if (tId === id && !isCorrect) el.classList.add('wrong');
    });

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Spot on!</strong> Interviewing the key witness before they flee has the highest catastrophic cost if ignored. Priority established!</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.solvePuzzle(5);
      const submitBtn = document.getElementById('m7-task-btn');
      if (submitBtn) submitBtn.style.display = 'none';
      setTimeout(() => this.openInvestigationModal(5), 1800);
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Incorrect.</strong> Review the "Cost of No" displayed under each card. Which task guarantees catastrophic failure if missed?</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        document.querySelectorAll('.m7-task-card').forEach(el => {
          el.classList.remove('selected', 'correct', 'wrong', 'revealed');
          el.style.pointerEvents = '';
        });
        this._selectedTask = null;
        if (fb) fb.innerHTML = '';
      }, 3500);
    }
  }

  // ==========================================
  // 10. INVESTIGATION 6: THE SABOTEUR'S DESK
  // ==========================================
  renderInv6Content(body) {
    const d = window.MODULE7_DATA.inv6;
    const s = window.module7State.state.inv6;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Briefcase unlocked! Open the Knowledge Archive.</p>';
      return;
    }

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">📓 SABOTEUR'S NOTEBOOK:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">${d.notebookRevealText}</p>
      </div>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:8px;">Select exactly 3 actions that would GUARANTEE the failure of the investigation. Selected actions show a check mark.</p>
      <p id="m7-fail-selection-count" role="status" aria-live="polite" style="color:#f8d994;font-size:12px;font-weight:700;margin-bottom:12px;">0 of 3 selected</p>
      <div id="m7-fail-list" style="display:flex;flex-direction:column;gap:8px;">
    `;

    d.failureActions.forEach(fa => {
      html += `
        <div class="m7-failure-card" id="m7-fa-${fa.id}" role="button" tabindex="0" aria-pressed="false" onclick="window.module7Engine.toggleFailure('${fa.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}">
          <p style="font-size:13px;color:#f5eedc;">${fa.text}</p>
        </div>
      `;
    });

    html += `
      </div>
      <div id="m7-fail-feedback" style="margin-top:12px;"></div>
      <button class="m7-btn" id="m7-fail-submit-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitFailureActions()">
        ⚠️ SUBMIT FAILURE ACTIONS
      </button>
      <div id="m7-inversions-container" style="display:none;margin-top:16px;"></div>
    `;

    body.innerHTML = html;
    this._selectedFailures = [];
  }

  renderInv6Puzzle(body) { this.renderInv6Content(body); }

  toggleFailure(faId) {
    if (!this._selectedFailures) this._selectedFailures = [];
    const idx = this._selectedFailures.indexOf(faId);
    if (idx >= 0) this._selectedFailures.splice(idx, 1);
    else {
      if (this._selectedFailures.length >= 3) {
        if (window.app) window.app.showToast('Select only 3 failure actions.', 'normal');
        return;
      }
      this._selectedFailures.push(faId);
    }

    document.querySelectorAll('.m7-failure-card').forEach(el => {
      const id = el.id.replace('m7-fa-', '');
      const selected = this._selectedFailures.includes(id);
      el.classList.toggle('selected', selected);
      el.setAttribute('aria-pressed', String(selected));
    });
    const selectionCount = document.getElementById('m7-fail-selection-count');
    if (selectionCount) selectionCount.textContent = `${this._selectedFailures.length} of 3 selected`;

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitFailureActions(selected) {
    const list = selected || this._selectedFailures;
    const d = window.MODULE7_DATA.inv6;
    if (!list || list.length !== 3) {
      if (window.app) window.app.showToast('Select exactly 3 failure actions.', 'error');
      return;
    }

    const correct = d.correctFailureIds;
    const isCorrect = correct.every(id => list.includes(id)) && list.every(id => correct.includes(id));
    const fb = document.getElementById('m7-fail-feedback');

    d.failureActions.forEach(fa => {
      const el = document.getElementById(`m7-fa-${fa.id}`);
      if (!el) return;
      el.style.pointerEvents = 'none';
      el.classList.remove('selected');
      el.setAttribute('aria-pressed', 'false');
      if (isCorrect) {
        el.classList.add(fa.guaranteesFailure ? 'correct-fail' : 'safe');
      } else if (list.includes(fa.id)) {
        el.classList.add(correct.includes(fa.id) ? 'correct-fail' : 'incorrect-fail');
      }
    });

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ All 3 failure traps identified!</strong> The selected traps are marked in green. Now inspect their preventive reversals below.</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      const submitBtn = document.getElementById('m7-fail-submit-btn');
      if (submitBtn) submitBtn.style.display = 'none';

      // Render Inversions Section
      const invContainer = document.getElementById('m7-inversions-container');
      if (invContainer) {
        invContainer.style.display = 'block';
        let invHtml = `
          <div class="m7-modal-divider"></div>
          <p style="color:#ffd700;font-weight:800;font-size:14px;margin-bottom:8px;">🔄 INVERSION PRINCIPLES (PREVENTIVE REVERSALS):</p>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
        `;
        d.inversions.forEach((inv, idx) => {
          invHtml += `
            <div style="background:rgba(76,217,100,0.08);border:1px solid rgba(76,217,100,0.3);border-radius:8px;padding:10px 14px;">
              <span style="font-size:10px;font-weight:900;color:#4cd964;display:block;margin-bottom:2px;">REVERSAL 0${idx + 1}</span>
              <p style="color:#f5eedc;font-size:12.5px;font-weight:600;">✓ ${inv.reversal}</p>
            </div>
          `;
        });
        invHtml += `
          </div>
          <button class="m7-btn m7-btn-success" style="width:100%;" onclick="window.module7Engine.submitInversions()">
            🔓 CONFIRM INVERSIONS & UNLOCK BRIEFCASE
          </button>
        `;
        invContainer.innerHTML = invHtml;
      }
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Not quite.</strong> Green marks selected actions that guarantee failure; red marks a selected action that does not. Choose exactly three.</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        document.querySelectorAll('.m7-failure-card').forEach(el => {
          el.classList.remove('selected', 'correct-fail', 'incorrect-fail', 'safe');
          el.style.pointerEvents = '';
          el.setAttribute('aria-pressed', 'false');
        });
        this._selectedFailures = [];
        const selectionCount = document.getElementById('m7-fail-selection-count');
        if (selectionCount) selectionCount.textContent = '0 of 3 selected';
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
  }

  submitInversions(texts) {
    if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
    window.module7State.solvePuzzle(6);
    if (window.app) window.app.showToast('🔓 Saboteur\'s Briefcase Unlocked!', 'success');
    this.openInvestigationModal(6);
    this.updateObjective();
  }

  // ==========================================
  // 11. INVESTIGATION 7: THE FINAL MOVE
  // ==========================================
  renderInv7Content(body) {
    const d = window.MODULE7_DATA.inv7;
    const s = window.module7State.state.inv7;

    if (s.puzzleSolved) {
      body.innerHTML = '<p style="color:#4cd964;text-align:center;">✅ Briefcase unlocked! Open the Knowledge Archive.</p>';
      return;
    }

    if (!this._inv7Stage) this._inv7Stage = 1;
    if (!this._inv7CardOrder) this._inv7CardOrder = [];

    let html = `
      <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:14px;margin-bottom:14px;">
        <p style="color:#e8a838;font-weight:700;font-size:13px;">📜 THE FINAL CASE BRIEF:</p>
        <p style="color:#f5eedc;font-style:italic;margin-top:4px;">${d.handwrittenNote}</p>
      </div>
    `;

    // Stage 1: Card Sequencing
    html += `
      <div id="m7-inv7-stage-1" style="${this._inv7Stage >= 1 ? '' : 'display:none;'}">
        <p style="color:#ffd700;font-weight:800;font-size:14px;margin-bottom:6px;">STEP 1: THE ACTION CYCLE</p>
        <p style="color:var(--text-muted);font-size:12px;margin-bottom:12px;">Arrange the 4 core steps of the analytical action loop in proper chronological order:</p>
        
        <div class="m7-sequence-container" id="m7-inv7-slots">
    `;

    for (let slotNum = 1; slotNum <= 4; slotNum++) {
      const cardId = this._inv7CardOrder[slotNum - 1];
      const cardObj = cardId ? d.cards.find(c => c.id === cardId) : null;
      html += `
        <div class="m7-sequence-slot ${cardObj ? 'filled' : ''}" id="m7-slot-${slotNum}" onclick="window.module7Engine.clearInv7Slot(${slotNum - 1})">
          <span class="m7-sequence-slot-num">SLOT 0${slotNum}</span>
          ${cardObj ? `<span style="font-size:16px;">${cardObj.icon}</span><span style="font-size:11px;font-weight:800;color:#f5eedc;">${cardObj.text}</span>` : '<span style="color:rgba(255,255,255,0.2);font-size:11px;">[Empty]</span>'}
        </div>
      `;
    }

    html += `
        </div>

        <p style="color:var(--text-muted);font-size:11px;text-align:center;margin:8px 0 12px;">Click a card below to place it into the next available slot (or click a filled slot above to remove):</p>
        
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;">
    `;

    this.shuffleSequence(d.cards, d.correctCardOrder).forEach(card => {
      const isPlaced = this._inv7CardOrder.includes(card.id);
      html += `
        <div class="m7-sequence-card ${isPlaced ? 'placed' : ''}" id="m7-seq-card-${card.id}" onclick="window.module7Engine.selectInv7Card('${card.id}')">
          <span>${card.icon}</span>
          <span>${card.text}</span>
        </div>
      `;
    });

    html += `
        </div>
        <div id="m7-seq-feedback" style="margin-top:8px;"></div>
        <button class="m7-btn" id="m7-btn-verify-seq" style="width:100%;margin-top:10px;" onclick="window.module7Engine.submitCardSequence()">
          ⚡ VERIFY ACTION SEQUENCE
        </button>
      </div>
    `;

    // Stage 2: Final Challenge
    html += `
      <div id="m7-inv7-stage-2" style="${this._inv7Stage >= 2 ? '' : 'display:none;'}margin-top:20px;">
        <div class="m7-modal-divider"></div>
        <p style="color:#ffd700;font-weight:800;font-size:14px;margin-bottom:6px;">STEP 2: DETECTIVE SCENARIO CHALLENGE</p>
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12);border-radius:8px;padding:12px;margin-bottom:12px;">
          <p style="color:#f5eedc;font-size:13px;line-height:1.5;">${d.finalChallenge.scenario}</p>
        </div>
        <p style="color:var(--text-muted);font-size:12px;margin-bottom:10px;">Select the best next action:</p>
        <div style="display:flex;flex-direction:column;gap:8px;" id="m7-fc-options">
    `;

    d.finalChallenge.options.forEach(opt => {
      html += `
        <button class="m7-assessment-option" id="m7-fc-opt-${opt.id}" onclick="window.module7Engine.selectFinalChallengeOption('${opt.id}')">
          ${opt.text}
        </button>
      `;
    });

    html += `
        </div>
        <div id="m7-fc-feedback" style="margin-top:10px;"></div>
        <button class="m7-btn" id="m7-btn-submit-fc" style="width:100%;margin-top:12px;" onclick="window.module7Engine.submitFinalChallenge()">
          🎯 SUBMIT ACTION DECISION
        </button>
      </div>
    `;

    // Stage 3: Feedback Loop
    html += `
      <div id="m7-inv7-stage-3" style="${this._inv7Stage >= 3 ? '' : 'display:none;'}margin-top:20px;">
        <div class="m7-modal-divider"></div>
        <p style="color:#ffd700;font-weight:800;font-size:14px;margin-bottom:6px;">STEP 3: THE 4-STAGE FEEDBACK LOOP</p>
        <p style="color:var(--text-muted);font-size:12px;margin-bottom:10px;">Select the 4 stages of the feedback loop in chronological order:</p>
        <div id="m7-fl-list" style="display:flex;flex-direction:column;gap:6px;">
    `;

    this.shuffleSequence(d.feedbackLoopStages, d.feedbackLoopOrder).forEach(fl => {
      html += `
        <div class="m7-pattern-item" id="m7-fl-${fl.id}" onclick="window.module7Engine.selectFeedbackLoopStage('${fl.id}')">
          <span class="m7-pattern-day-tag" id="m7-fl-tag-${fl.id}">STAGE ?</span>
          <span style="font-size:12.5px;color:#f5eedc;">${fl.text}</span>
        </div>
      `;
    });

    html += `
        </div>
        <p style="color:var(--text-muted);font-size:11px;margin-top:8px;">Selected order: <span id="m7-fl-order-display" style="color:#e8a838;font-weight:700;">—</span></p>
        <div id="m7-fl-feedback" style="margin-top:8px;"></div>
        <button class="m7-btn" id="m7-btn-submit-fl" style="width:100%;margin-top:10px;" onclick="window.module7Engine.submitFeedbackLoop()">
          🔄 CONFIRM FEEDBACK LOOP & UNLOCK BRIEFCASE
        </button>
      </div>
    `;

    body.innerHTML = html;
  }

  renderInv7Puzzle(body) { this.renderInv7Content(body); }

  selectInv7Card(cardId) {
    if (!this._inv7CardOrder) this._inv7CardOrder = [];
    if (this._inv7CardOrder.includes(cardId)) return;
    if (this._inv7CardOrder.length >= 4) return;
    this._inv7CardOrder.push(cardId);
    if (window.soundEngine?.playClick) window.soundEngine.playClick();
    this.renderInv7Content(document.getElementById('m7-inv-body'));
  }

  clearInv7Slot(idx) {
    if (!this._inv7CardOrder || idx >= this._inv7CardOrder.length) return;
    this._inv7CardOrder.splice(idx, 1);
    if (window.soundEngine?.playClick) window.soundEngine.playClick();
    this.renderInv7Content(document.getElementById('m7-inv-body'));
  }

  submitCardSequence(order) {
    const cardOrder = order || this._inv7CardOrder;
    if (!cardOrder || cardOrder.length !== 4) {
      if (window.app) window.app.showToast('Place all 4 cards in sequence first.', 'error');
      return;
    }

    const correctOrder = window.MODULE7_DATA.inv7.correctCardOrder;
    const isCorrect = cardOrder.every((id, idx) => id === correctOrder[idx]);
    const fb = document.getElementById('m7-seq-feedback');

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Correct sequence!</strong> Step 2 has opened below. Choose the best next action.</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      this._inv7Stage = Math.max(this._inv7Stage || 1, 2);
      const stage2 = document.getElementById('m7-inv7-stage-2');
      if (stage2) {
        stage2.style.display = 'block';
        stage2.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const verifyBtn = document.getElementById('m7-btn-verify-seq');
      if (verifyBtn) verifyBtn.style.display = 'none';
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Not quite.</strong> Consider what a detective should do after forming an analysis, and how the result should inform what happens next.</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        this._inv7CardOrder = [];
        this.renderInv7Content(document.getElementById('m7-inv-body'));
      }, 2500);
    }
  }

  selectFinalChallengeOption(optId) {
    this._inv7SelectedChallenge = optId;
    document.querySelectorAll('#m7-fc-options .m7-assessment-option').forEach(el => {
      const id = el.id.replace('m7-fc-opt-', '');
      el.classList.toggle('selected', id === optId);
    });
    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitFinalChallenge(optionId) {
    const opt = optionId || this._inv7SelectedChallenge;
    const d = window.MODULE7_DATA.inv7.finalChallenge;
    if (!opt) {
      if (window.app) window.app.showToast('Select an action option first.', 'error');
      return;
    }

    const optData = d.options.find(o => o.id === opt);
    const fb = document.getElementById('m7-fc-feedback');

    document.querySelectorAll('#m7-fc-options .m7-assessment-option').forEach(el => {
      const id = el.id.replace('m7-fc-opt-', '');
      const o = d.options.find(item => item.id === id);
      el.style.pointerEvents = 'none';
      if (o?.correct) el.classList.add('correct');
      else if (id === opt && !o?.correct) el.classList.add('wrong');
    });

    if (optData?.correct) {
      if (fb) fb.innerHTML = `<div class="m7-feedback-box correct">${optData.feedback}</div>`;
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      this._inv7Stage = 3;
      const stage3 = document.getElementById('m7-inv7-stage-3');
      if (stage3) stage3.style.display = 'block';
      const submitBtn = document.getElementById('m7-btn-submit-fc');
      if (submitBtn) submitBtn.style.display = 'none';
    } else {
      if (fb) fb.innerHTML = `<div class="m7-feedback-box incorrect"><strong>✗ Not the optimal move.</strong> ${optData ? optData.feedback : ''} Try again.</div>`;
      if (window.soundEngine?.playError) window.soundEngine.playError();
      setTimeout(() => {
        document.querySelectorAll('#m7-fc-options .m7-assessment-option').forEach(el => {
          el.classList.remove('selected', 'correct', 'wrong');
          el.style.pointerEvents = '';
        });
        this._inv7SelectedChallenge = null;
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
  }

  selectFeedbackLoopStage(flId) {
    if (!this._inv7LoopOrder) this._inv7LoopOrder = [];
    if (this._inv7LoopOrder.includes(flId)) {
      this._inv7LoopOrder = this._inv7LoopOrder.filter(id => id !== flId);
    } else {
      if (this._inv7LoopOrder.length >= 4) return;
      this._inv7LoopOrder.push(flId);
    }

    const d = window.MODULE7_DATA.inv7;
    d.feedbackLoopStages.forEach(fl => {
      const el = document.getElementById(`m7-fl-${fl.id}`);
      const tag = document.getElementById(`m7-fl-tag-${fl.id}`);
      const idx = this._inv7LoopOrder.indexOf(fl.id);
      if (el) el.classList.toggle('connected', idx >= 0);
      if (tag) tag.textContent = idx >= 0 ? `STEP 0${idx + 1}` : 'STAGE ?';
    });

    const display = document.getElementById('m7-fl-order-display');
    if (display) {
      display.textContent = this._inv7LoopOrder.length > 0 
        ? this._inv7LoopOrder.map(id => d.feedbackLoopStages.find(s => s.id === id)?.text).join(' → ')
        : '—';
    }

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  submitFeedbackLoop(order) {
    const loopOrder = order || this._inv7LoopOrder;
    if (!loopOrder || loopOrder.length !== 4) {
      if (window.app) window.app.showToast('Select all 4 feedback loop stages in order.', 'error');
      return;
    }

    const correctOrder = window.MODULE7_DATA.inv7.feedbackLoopOrder;
    const isCorrect = loopOrder.every((id, idx) => id === correctOrder[idx]);
    const fb = document.getElementById('m7-fl-feedback');

    if (isCorrect) {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box correct"><strong>✓ Excellent!</strong> The Feedback Loop is complete: Observe → Compare → Identify → Update. The final briefcase is unlocked!</div>';
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.solvePuzzle(7);
      const submitBtn = document.getElementById('m7-btn-submit-fl');
      if (submitBtn) submitBtn.style.display = 'none';
      setTimeout(() => this.openInvestigationModal(7), 1800);
    } else {
      if (fb) fb.innerHTML = '<div class="m7-feedback-box incorrect"><strong>✗ Not quite.</strong> Think about how an investigator uses an experiment’s result to improve the next plan.</div>';
      if (window.soundEngine?.playError) window.soundEngine.playError();
      this._inv7LoopOrder = [];
      setTimeout(() => {
        window.MODULE7_DATA.inv7.feedbackLoopStages.forEach(fl => {
          const el = document.getElementById(`m7-fl-${fl.id}`);
          const tag = document.getElementById(`m7-fl-tag-${fl.id}`);
          if (el) el.classList.remove('connected');
          if (tag) tag.textContent = 'STAGE ?';
        });
        const display = document.getElementById('m7-fl-order-display');
        if (display) display.textContent = '—';
        if (fb) fb.innerHTML = '';
      }, 3000);
    }
    this.updateObjective();
  }

  // ==========================================
  // 12. KNOWLEDGE ARCHIVE & VIDEO CONTROLLER
  // ==========================================
  openKnowledgeBox(invId) {
    this.openInvestigationModal(invId);
  }

  completeKnowledgeReview(invId) {
    if (!window.module7State?.completeKnowledgeReview(invId)) {
      window.app?.showToast('Review the case lesson before continuing.', 'error');
      return false;
    }
    if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
    window.app?.showToast('📖 Case lesson reviewed. Next step unlocked.', 'success');

    if (invId === 2) {
      this.awardSeal(invId);
    } else {
      this.openInvestigationModal(invId);
      this.updateObjective();
    }
    return true;
  }

  markVideoComplete(invId, video) {
    if (!video?.ended) {
      window.app?.showToast('The lesson must play through to the end before continuing.', 'error');
      return false;
    }
    if (!window.module7State.completeVideo(invId)) return false;
    if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
    if (window.app) window.app.showToast('📹 Lesson video complete! Next stage unlocked.', 'success');

    // Investigation 2 has neither activity nor assessment — awards seal immediately!
    if (invId === 2) {
      this.awardSeal(2);
      return;
    }

    this.openInvestigationModal(invId);
    this.updateObjective();
    return true;
  }

  // ==========================================
  // 13. CURRICULUM ACTIVITIES (INV 3, 5, 6)
  // ==========================================
  openActivity(invId) {
    this.openInvestigationModal(invId);
  }

  renderActivityInBody(invId) {
    const body = document.getElementById('m7-inv-body');
    if (!body) return;

    if (invId === 3) this.renderActivity3Form(body);
    else if (invId === 5) this.renderActivity5Form(body);
    else if (invId === 6) this.renderActivity6Form(body);
    else body.innerHTML = '<p>No activity required for this investigation.</p>';
  }

  renderActivity3Form(body) {
    const act = window.MODULE7_DATA.inv3.activity;
    let html = `
      <div class="m7-activity-stage">
        <span class="m7-modal-subtitle">${act.title}</span>
        <h3 style="color:#e8a838;font-family:'Cinzel',serif;font-size:16px;margin:4px 0 14px;">FIRST PRINCIPLES BREAKDOWN</h3>
        
        <div style="margin-bottom:14px;">
          <label class="m7-activity-label">⛰️ 1. The Massive Mountain</label>
          <p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">${act.sections[0].prompt}</p>
          <textarea class="m7-activity-input" id="m7-act3-mountain" placeholder="${act.sections[0].placeholder}"></textarea>
        </div>

        <div style="margin-bottom:14px;">
          <label class="m7-activity-label">🧱 2. First Principles (Three Fundamental Truths)</label>
          <p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">${act.sections[1].prompt}</p>
          <input class="m7-activity-input" style="margin-bottom:6px;min-height:unset;" id="m7-act3-truth-1" placeholder="Fundamental Truth 1...">
          <input class="m7-activity-input" style="margin-bottom:6px;min-height:unset;" id="m7-act3-truth-2" placeholder="Fundamental Truth 2...">
          <input class="m7-activity-input" style="min-height:unset;" id="m7-act3-truth-3" placeholder="Fundamental Truth 3...">
        </div>

        <div style="margin-bottom:14px;">
          <label class="m7-activity-label">👣 3. The Next 10 Feet (Concrete Micro-Steps)</label>
          <p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">${act.sections[2].prompt}</p>
          <input class="m7-activity-input" style="margin-bottom:6px;min-height:unset;" id="m7-act3-step-1" placeholder="Immediate Step 1...">
          <input class="m7-activity-input" style="margin-bottom:6px;min-height:unset;" id="m7-act3-step-2" placeholder="Immediate Step 2...">
          <input class="m7-activity-input" style="min-height:unset;" id="m7-act3-step-3" placeholder="Immediate Step 3...">
        </div>

        <div style="margin-bottom:14px;">
          <label class="m7-activity-label">⏱️ 4. The 15-Minute Win</label>
          <p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">${act.sections[3].prompt}</p>
          <input class="m7-activity-input" style="min-height:unset;" id="m7-act3-win" placeholder="${act.sections[3].placeholder}">
        </div>

        <div id="m7-act3-feedback"></div>
        <button class="m7-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitActivity(3)">
          📝 SUBMIT PROBLEM DECONSTRUCTION
        </button>
      </div>
    `;
    body.innerHTML = html;
  }

  renderActivity5Form(body) {
    const act = window.MODULE7_DATA.inv5.activity;
    let html = `
      <div class="m7-activity-stage">
        <span class="m7-modal-subtitle">${act.title}</span>
        <h3 style="color:#e8a838;font-family:'Cinzel',serif;font-size:16px;margin:4px 0 14px;">CATEGORIZATION & PRIORITIZATION</h3>
        
        <label class="m7-activity-label">📥 1. Brain Dump & Categorization</label>
        <p style="color:var(--text-muted);font-size:11px;margin-bottom:8px;">Enter 5 tasks and classify each by Urgency/Impact and Priority Level:</p>
        
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
    `;

    for (let i = 1; i <= 5; i++) {
      html += `
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:8px 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <input class="m7-activity-input" style="flex:2;min-height:unset;margin:0;" id="m7-act5-task-${i}" placeholder="Task ${i} description...">
          <select id="m7-act5-bucket-${i}" style="flex:1;background:#1e1610;color:#ffd700;border:1px solid rgba(232,168,56,0.4);border-radius:6px;padding:6px;font-size:11px;">
            <option value="Bucket A">Bucket A (Urgent/High Impact)</option>
            <option value="Bucket B">Bucket B (Routine/Low Impact)</option>
          </select>
          <select id="m7-act5-priority-${i}" style="width:90px;background:#1e1610;color:#ffd700;border:1px solid rgba(232,168,56,0.4);border-radius:6px;padding:6px;font-size:11px;">
            <option value="Must">Must</option>
            <option value="Should">Should</option>
            <option value="Could">Could</option>
          </select>
        </div>
      `;
    }

    html += `
        </div>

        <div style="margin-bottom:14px;">
          <label class="m7-activity-label">⚡ 2. Cost of No</label>
          <p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">For your "Must" task, what happens if it is NOT done today?</p>
          <textarea class="m7-activity-input" id="m7-act5-cost" placeholder="If left undone, the cost is..."></textarea>
        </div>

        <div style="margin-bottom:14px;">
          <label class="m7-activity-label">⏱️ 3. Two-Minute Sweep</label>
          <p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">Which task on your list can be completed in under 2 minutes?</p>
          <input class="m7-activity-input" style="min-height:unset;" id="m7-act5-quick" placeholder="2-minute task...">
        </div>

        <div id="m7-act5-feedback"></div>
        <button class="m7-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitActivity(5)">
          📋 SUBMIT PRIORITY FILTER ANALYSIS
        </button>
      </div>
    `;
    body.innerHTML = html;
  }

  renderActivity6Form(body) {
    const act = window.MODULE7_DATA.inv6.activity;
    let html = `
      <div class="m7-activity-stage">
        <span class="m7-modal-subtitle">${act.title}</span>
        <h3 style="color:#e8a838;font-family:'Cinzel',serif;font-size:16px;margin:4px 0 10px;">THINKING IN REVERSE</h3>
        
        <div style="background:rgba(232,168,56,0.08);border:1px solid rgba(232,168,56,0.3);border-radius:8px;padding:10px 14px;margin-bottom:14px;">
          <p style="color:#ffd700;font-size:12px;font-weight:700;">🎯 SCENARIO GOAL:</p>
          <p style="color:#f5eedc;font-size:12px;font-style:italic;margin-top:2px;">"${act.goalScenario}"</p>
        </div>

        <p style="color:var(--text-muted);font-size:11px;margin-bottom:10px;">${act.instructions}</p>
        
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:14px;">
    `;

    for (let i = 1; i <= 3; i++) {
      html += `
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:10px 12px;">
          <label style="color:#ff6666;font-size:12px;font-weight:700;display:block;margin-bottom:4px;">❌ Failure Trap ${i} (Action that guarantees disaster):</label>
          <input class="m7-activity-input" style="min-height:unset;margin-bottom:8px;" id="m7-act6-trap-${i}" placeholder="e.g. Tamper with evidence...">
          <label style="color:#4cd964;font-size:12px;font-weight:700;display:block;margin-bottom:4px;">✓ Inversion ${i} (Opposite preventive action):</label>
          <input class="m7-activity-input" style="min-height:unset;" id="m7-act6-opposite-${i}" placeholder="e.g. Maintain strict chain of custody...">
        </div>
      `;
    }

    html += `
        </div>

        <div id="m7-act6-feedback"></div>
        <button class="m7-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.submitActivity(6)">
          🪞 SUBMIT INVERSION ANALYSIS
        </button>
      </div>
    `;
    body.innerHTML = html;
  }

  submitActivity(invId, data) {
    if (!window.module7State?.hasLessonCompletion(invId)) {
      window.app?.showToast('Review the Knowledge Archive lesson before submitting this activity.', 'error');
      return;
    }

    if (data) {
      window.module7State.completeActivity(invId, data);
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      this.awardSeal(invId);
      return;
    }

    if (invId === 3) {
      const mountain = document.getElementById('m7-act3-mountain')?.value?.trim() || '';
      const t1 = document.getElementById('m7-act3-truth-1')?.value?.trim() || '';
      const t2 = document.getElementById('m7-act3-truth-2')?.value?.trim() || '';
      const t3 = document.getElementById('m7-act3-truth-3')?.value?.trim() || '';
      const s1 = document.getElementById('m7-act3-step-1')?.value?.trim() || '';
      const s2 = document.getElementById('m7-act3-step-2')?.value?.trim() || '';
      const s3 = document.getElementById('m7-act3-step-3')?.value?.trim() || '';
      const win = document.getElementById('m7-act3-win')?.value?.trim() || '';

      if (!mountain || !t1 || !t2 || !t3 || !s1 || !s2 || !s3 || !win) {
        if (window.app) window.app.showToast('Please fill in all sections of the Problem Deconstructor.', 'error');
        if (window.soundEngine?.playError) window.soundEngine.playError();
        return;
      }

      const responses = { mountain, truths: [t1, t2, t3], steps: [s1, s2, s3], win };
      window.module7State.completeActivity(3, responses);
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      if (window.app) window.app.showToast('📝 Problem Deconstructor activity complete!', 'success');
      this.awardSeal(3);
    } else if (invId === 5) {
      const tasks = [];
      for (let i = 1; i <= 5; i++) {
        const text = document.getElementById(`m7-act5-task-${i}`)?.value?.trim();
        const bucket = document.getElementById(`m7-act5-bucket-${i}`)?.value;
        const priority = document.getElementById(`m7-act5-priority-${i}`)?.value;
        if (text) tasks.push({ text, bucket, priority });
      }
      const cost = document.getElementById('m7-act5-cost')?.value?.trim() || '';
      const quick = document.getElementById('m7-act5-quick')?.value?.trim() || '';

      if (tasks.length < 3 || !cost || !quick) {
        if (window.app) window.app.showToast('Please complete at least 3 tasks and the reflection fields.', 'error');
        if (window.soundEngine?.playError) window.soundEngine.playError();
        return;
      }

      const responses = { tasks, cost, quick };
      window.module7State.completeActivity(5, responses);
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      if (window.app) window.app.showToast('📋 High-Impact Filter activity complete!', 'success');
      this.awardSeal(5);
    } else if (invId === 6) {
      const traps = [];
      for (let i = 1; i <= 3; i++) {
        const trap = document.getElementById(`m7-act6-trap-${i}`)?.value?.trim();
        const opp = document.getElementById(`m7-act6-opposite-${i}`)?.value?.trim();
        if (trap && opp) traps.push({ trap, opposite: opp });
      }

      if (traps.length < 2) {
        if (window.app) window.app.showToast('Please provide at least 2 failure traps and their inversions.', 'error');
        if (window.soundEngine?.playError) window.soundEngine.playError();
        return;
      }

      const responses = { traps };
      window.module7State.completeActivity(6, responses);
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      if (window.app) window.app.showToast('🪞 Inversion Framework activity complete!', 'success');
      this.awardSeal(6);
    }
  }

  // ==========================================
  // 14. ASSESSMENTS (INV 1, 4, 7)
  // ==========================================
  openAssessment(invId) {
    this.openInvestigationModal(invId);
  }

  renderAssessmentInBody(invId) {
    const body = document.getElementById('m7-inv-body');
    if (!body) return;

    let assessData = null;
    if (invId === 1) assessData = window.MODULE7_DATA.assessment71;
    else if (invId === 4) assessData = window.MODULE7_DATA.assessment74;
    else if (invId === 7) assessData = window.MODULE7_DATA.assessment77;

    if (!assessData) {
      body.innerHTML = '<p>Assessment data missing.</p>';
      return;
    }

    this.currentAssessment = invId;
    this.assessmentAnswers[invId] = this.assessmentAnswers[invId] || {};

    let html = `
      <div style="margin-bottom:14px;">
        <span class="m7-modal-subtitle">${assessData.title}</span>
        <h3 style="color:#e8a838;font-family:'Cinzel',serif;font-size:17px;margin:4px 0 8px;">KNOWLEDGE ASSESSMENT</h3>
        <p style="color:var(--text-muted);font-size:12px;">Answer all 6 questions to test your analytical mastery. Passing score: ${assessData.passingScore}/6.</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:16px;">
    `;

    assessData.questions.forEach((q, qIdx) => {
      const selected = this.assessmentAnswers[invId][qIdx];
      html += `
        <div class="m7-assessment-card" id="m7-q-card-${invId}-${qIdx}">
          <p style="color:#ffd700;font-weight:700;font-size:13px;margin-bottom:10px;">
            <span style="color:#e8a838;">Q${qIdx + 1}.</span> ${q.text}
          </p>
          <div style="display:flex;flex-direction:column;gap:6px;">
      `;
      q.options.forEach((opt, optIdx) => {
        const isSel = selected === optIdx;
        html += `
          <button class="m7-assessment-option ${isSel ? 'selected' : ''}" 
                  id="m7-opt-${invId}-${qIdx}-${optIdx}" 
                  onclick="window.module7Engine.submitAssessmentAnswer(${invId}, ${qIdx}, ${optIdx})">
            <span style="font-weight:700;margin-right:6px;">${String.fromCharCode(65 + optIdx)}.</span> ${opt}
          </button>
        `;
      });
      html += `
          </div>
          <div id="m7-q-fb-${invId}-${qIdx}" style="margin-top:6px;font-size:11px;display:none;"></div>
        </div>
      `;
    });

    html += `
      </div>
      <div id="m7-assess-summary-fb" style="margin-top:14px;"></div>
      <button class="m7-btn" id="m7-assess-finish-btn" style="width:100%;margin-top:14px;" onclick="window.module7Engine.finishAssessment(${invId})">
        📋 FINISH & SUBMIT ASSESSMENT
      </button>
    `;

    body.innerHTML = html;
  }

  submitAssessmentAnswer(invId, qIdx, ansIdx) {
    if (!this.assessmentAnswers[invId]) this.assessmentAnswers[invId] = {};
    this.assessmentAnswers[invId][qIdx] = ansIdx;

    let assessData = null;
    if (invId === 1) assessData = window.MODULE7_DATA.assessment71;
    else if (invId === 4) assessData = window.MODULE7_DATA.assessment74;
    else if (invId === 7) assessData = window.MODULE7_DATA.assessment77;
    if (!assessData) return;

    const q = assessData.questions[qIdx];
    q.options.forEach((_, optIdx) => {
      const el = document.getElementById(`m7-opt-${invId}-${qIdx}-${optIdx}`);
      if (el) el.classList.toggle('selected', optIdx === ansIdx);
    });

    if (window.soundEngine?.playClick) window.soundEngine.playClick();
  }

  finishAssessment(invId) {
    if (!window.module7State?.hasLessonCompletion(invId)) {
      window.app?.showToast('Review the Knowledge Archive lesson before submitting this assessment.', 'error');
      return;
    }

    let assessData = null;
    if (invId === 1) assessData = window.MODULE7_DATA.assessment71;
    else if (invId === 4) assessData = window.MODULE7_DATA.assessment74;
    else if (invId === 7) assessData = window.MODULE7_DATA.assessment77;
    if (!assessData) return;

    const answers = this.assessmentAnswers[invId] || {};
    const answeredCount = Object.keys(answers).length;

    if (answeredCount < assessData.questions.length) {
      if (window.app) window.app.showToast(`Please answer all ${assessData.questions.length} questions before submitting. (${answeredCount}/${assessData.questions.length} answered)`, 'error');
      if (window.soundEngine?.playError) window.soundEngine.playError();
      return;
    }

    let score = 0;
    assessData.questions.forEach((q, qIdx) => {
      const userAns = answers[qIdx];
      const isCorrect = userAns === q.correct;
      if (isCorrect) score++;

      const fbEl = document.getElementById(`m7-q-fb-${invId}-${qIdx}`);
      if (fbEl) {
        fbEl.style.display = 'block';
        fbEl.innerHTML = isCorrect
          ? `<p style="color:#4cd964;">✓ Correct! ${q.feedback}</p>`
          : `<p style="color:#ff6666;">✗ Incorrect. Correct answer: Option ${String.fromCharCode(65 + q.correct)}. ${q.feedback}</p>`;
      }

      q.options.forEach((_, optIdx) => {
        const el = document.getElementById(`m7-opt-${invId}-${qIdx}-${optIdx}`);
        if (!el) return;
        el.style.pointerEvents = 'none';
        if (optIdx === q.correct) el.classList.add('correct');
        else if (optIdx === userAns && !isCorrect) el.classList.add('wrong');
      });
    });

    const summaryFb = document.getElementById('m7-assess-summary-fb');
    const finishBtn = document.getElementById('m7-assess-finish-btn');
    if (finishBtn) finishBtn.style.display = 'none';

    if (score >= assessData.passingScore) {
      const passXP = Number(window.MODULE7_DATA?.scoring?.assessmentPassXP);
      if (Number.isFinite(passXP) && passXP > 0) window.gameState?.addXP(passXP);
      if (summaryFb) {
        summaryFb.innerHTML = `
          <div class="m7-feedback-box correct" style="text-align:center;">
            <p style="color:#4cd964;font-size:16px;font-weight:800;">🎉 ASSESSMENT PASSED! Score: ${score}/${assessData.questions.length}</p>
            <p style="color:var(--text-muted);font-size:12px;margin:6px 0 12px;">You have demonstrated strong mastery of this analytical skill.</p>
            <button class="m7-btn" onclick="window.module7Engine.awardSeal(${invId})">🏅 CLAIM CASE SEAL</button>
          </div>
        `;
      }
      if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();
      window.module7State.completeAssessment(invId, score);
    } else {
      if (summaryFb) {
        summaryFb.innerHTML = `
          <div class="m7-feedback-box incorrect" style="text-align:center;">
            <p style="color:#ff6666;font-size:15px;font-weight:800;">ASSESSMENT NOT PASSED: ${score}/${assessData.questions.length}</p>
            <p style="color:var(--text-muted);font-size:12px;margin:6px 0 12px;">Passing score is ${assessData.passingScore}/${assessData.questions.length}. Review the explanations above and try again.</p>
            <button class="m7-btn" onclick="window.module7Engine.renderAssessmentInBody(${invId})">🔄 RETAKE ASSESSMENT</button>
          </div>
        `;
      }
      if (window.soundEngine?.playError) window.soundEngine.playError();
    }
  }

  // ==========================================
  // 15. SEAL AWARDS
  // ==========================================
  awardSeal(invId) {
    const invState = window.module7State?.state[`inv${invId}`];
    if (!invState || invState.sealAwarded) return;
    if (!invState.puzzleSolved || !window.module7State.hasLessonCompletion(invId) || !invState.activityCompleted || !invState.assessmentCompleted) {
      window.app?.showToast('Complete every investigation step before claiming this Case Seal.', 'error');
      return;
    }
    const p = window.module7State.awardSeal(invId);
    if (window.soundEngine?.playSuccess) window.soundEngine.playSuccess();

    const inv = window.MODULE7_DATA.investigations.find(i => i.id === invId);
    if (window.app) {
      window.app.showToast(`🏆 Case Seal ${inv?.invNum || invId} Awarded! Investigation Complete!`, 'reward');
    }

    this.updateProgressTracker();
    this.updateHotspotVisibility();
    this.updateObjective();
    this.openInvestigationModal(invId);

    if (p.allComplete && window.app) {
      window.app.showToast('🚪 ALL 7 CASE SEALS COLLECTED! The Manor exit is unlocked on Wall 7.', 'reward');
    }
  }

  // ==========================================
  // 16. FINAL EXIT & CELEBRATION
  // ==========================================
  clickExitDoor() {
    const p = window.module7State?.getProgress() || {};
    if (p.finalExitUnlocked) {
      this.openFinalExit();
    } else {
      if (window.soundEngine?.playError) window.soundEngine.playError();
      if (window.app) {
        window.app.showToast(`🔒 FINAL EXIT DOOR LOCKED: Collect all 7 Case Seals first! (${p.totalSealsAwarded}/7 collected)`, 'error');
      }
    }
  }

  openFinalExit() {
    if (!window.module7State?.getProgress().allComplete) {
      window.app?.showToast('The final door is locked until all seven Case Seals are earned.', 'error');
      return;
    }
    if (window.soundEngine?.playEscapeFanfare) {
      window.soundEngine.playEscapeFanfare();
    } else if (window.soundEngine?.playSuccess) {
      window.soundEngine.playSuccess();
    }

    if (window.module7State) {
      window.module7State.completeModule7();
    }

    if (window.app) {
      window.app.showToast('🎉 THE DETECTIVE\'S LAST CASE SOLVED! ESCAPE COMPLETE!', 'reward');
    }

    // Render Grand Victory Modal
    let modal = document.getElementById('m7-final-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'm7-final-modal';
      modal.className = 'modal-backdrop';
      const container = document.getElementById('game-container') || document.body;
      container.appendChild(modal);
    }

    const seals = window.MODULE7_DATA?.investigations || [];
    let sealsHtml = '<div style="display: flex; gap: 8px; justify-content: center; margin: 20px 0; flex-wrap: wrap;">';
    seals.forEach(s => {
      sealsHtml += `
        <div style="text-align: center; width: 64px;">
          <div class="m7-seal-badge" style="margin: 0 auto 6px; width: 42px; height: 42px; font-size: 20px;">${s.sealIcon}</div>
          <div style="font-size: 9px; color: #ffd700; font-weight: 800;">${s.invNum}</div>
        </div>
      `;
    });
    sealsHtml += '</div>';

    modal.innerHTML = `
      <div class="m7-modal-card wide" style="text-align: center; border-color: #ffd700; box-shadow: 0 0 50px rgba(255, 215, 0, 0.4);">
        <div style="font-size: 56px; margin-bottom: 8px;">🏆</div>
        <div class="m7-modal-subtitle">THE BLACKWOOD INVESTIGATION • CASE CLOSED</div>
        <h1 class="m7-modal-title" style="font-size: 28px; color: #ffd700; margin: 8px 0 16px;">THE MYSTERY OF THE MISSING TRUTH</h1>
        <p style="color: #f5eedc; font-size: 14px; max-width: 600px; margin: 0 auto; line-height: 1.6;">
          You have successfully investigated all 7 case files across the walls of Blackwood Manor.
          Through careful observation, evidence-based reasoning, and persistence, you uncovered the truth at Blackwood Manor.
        </p>
        ${sealsHtml}
        <div style="background: rgba(232, 168, 56, 0.12); border: 1.5px solid #e8a838; border-radius: 10px; padding: 14px; margin: 20px auto; max-width: 500px;">
          <p style="color: #ffd700; font-weight: 800; font-size: 15px;">🏅 MASTER DETECTIVE CERTIFICATION EARNED</p>
          <p style="color: var(--text-muted); font-size: 12px; margin-top: 4px;">Blackwood Investigation completed with distinction. All 7 Case Seals collected.</p>
        </div>
        <button class="m7-btn" style="font-size: 15px; padding: 12px 32px;" onclick="window.app.closeModal('m7-final-modal')">
          CLOSE CASE FILE
        </button>
      </div>
    `;

    if (window.app) window.app.openModal('m7-final-modal');
  }
}

// Global engine instance registration
window.Module7Engine = Module7Engine;
window.module7Engine = new Module7Engine();
