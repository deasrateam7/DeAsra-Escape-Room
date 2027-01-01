/**
 * The Brand Carnival - Master Application Controller
 * Follows Reference Images 2 & 3:
 * - Single full-screen wall experience at a time (Screens 1 to 4)
 * - Navigation: Next / Prev arrows & 4-dot indicators
 * - Exact controls:
 *     - Maps (top-left)
 *     - Settings (top-right)
 *     - Inventory (bottom-left)
 *     - Hint (bottom-right)
 * - Complete learning stations, activities, quizzes, badges, XP & progress tracking
 * - Progression Gating: Enforces Self-Discovery completion & Identity Star Badge before advancing!
 */

import { audioEngine } from './components/AudioEngine.js';
import { renderGrandCarnivalHall } from './components/GrandCarnivalHall.js';
import { renderStationActivityModal, initStationModalInteractions } from './components/ActivityRenderer.js';
import { PAVILIONS_DATA, CARNIVAL_METADATA, loadPavilionContent } from './data/pavilionsData.js';

class CarnivalApp {
  constructor() {
    this.activeWallIndex = this.loadStored('carnival_active_wall', 0); // 0: Self-Discovery, 1: Digital Identity, 2: Connection, 3: Spotlight Stage
    this.completedStations = this.loadStored('carnival_completed_stations', []);
    this.userXP = this.loadStored('carnival_user_xp', 0);
    this.unlockedBadges = this.loadStored('carnival_unlocked_badges', []);
    this.hasGoldenExitKey = this.loadStored('carnival_golden_exit_key', false);
    this.isDoorEscaped = this.loadStored('carnival_wall4_door_escaped', false);
    this.activeStationModal = null;
    this.appContainer = document.getElementById('app');

    this.init();
  }

  loadStored(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  saveStored(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  init() {
    // Retroactive check: if final pitch already saved, ensure key is marked owned
    try {
      const savedPitch = JSON.parse(localStorage.getItem('carnival_spotlight_pitch') || '{}');
      if (savedPitch && savedPitch.saved && !this.hasGoldenExitKey) {
        this.hasGoldenExitKey = true;
        this.saveStored('carnival_golden_exit_key', true);
      }
    } catch (e) {}

    this.checkBadgeUnlocks();
    this.render();
    this.bindGlobalKeyboard();
  }

  render() {
    this.appContainer.innerHTML = renderGrandCarnivalHall({
      activeWallIndex: this.activeWallIndex,
      completedStations: this.completedStations,
      userXP: this.userXP,
      unlockedBadges: this.unlockedBadges,
      hasGoldenExitKey: this.hasGoldenExitKey,
      isDoorEscaped: this.isDoorEscaped,
      isMuted: audioEngine.isMuted
    });

    this.bindEvents();
  }

  bindEvents() {
    // 1. Next & Previous Wall Navigation Chevrons
    const prevBtn = document.getElementById('btnPrevWall');
    if (prevBtn) {
      prevBtn.onclick = () => this.navigateWall(-1);
    }

    const nextBtn = document.getElementById('btnNextWall');
    if (nextBtn) {
      nextBtn.onclick = () => this.navigateWall(1);
    }

    // 2. 4-Dot Progress Indicators
    document.querySelectorAll('.wall-dot-pill').forEach(dot => {
      dot.onclick = () => {
        const wallIdx = parseInt(dot.getAttribute('data-wall'), 10);
        if (!isNaN(wallIdx) && wallIdx !== this.activeWallIndex) {
          this.goToWall(wallIdx);
        }
      };
    });

    // 3. Top-Left: Maps Button
    const mapsBtn = document.getElementById('btnOpenMaps');
    if (mapsBtn) {
      mapsBtn.onclick = () => this.openMapsModal();
    }

    // 4. Top-Right: Settings Button
    const settingsBtn = document.getElementById('btnOpenSettings');
    if (settingsBtn) {
      settingsBtn.onclick = () => this.openSettingsModal();
    }

    // 5. Bottom-Left: Inventory Button
    const inventoryBtn = document.getElementById('btnOpenInventory');
    if (inventoryBtn) {
      inventoryBtn.onclick = () => this.openInventoryModal();
    }

    // 6. Bottom-Right: Hint Button
    const hintBtn = document.getElementById('btnOpenHint');
    if (hintBtn) {
      hintBtn.onclick = () => this.openHintModal();
    }

    // 7. Interactive Physical Station Hotspots
    document.querySelectorAll('.station-hotspot').forEach(spot => {
      spot.onmouseenter = () => audioEngine.playHover();
      spot.onclick = (e) => {
        e.stopPropagation();
        const stationId = spot.getAttribute('data-station-id');
        if (stationId) {
          audioEngine.playChime();
          this.openStationModal(stationId);
        }
      };
    });

    // 8. Wall 4 Exit Door
    const exitDoor = document.getElementById('wall4ExitDoor');
    if (exitDoor) {
      exitDoor.onmouseenter = () => audioEngine.playHover();
      exitDoor.onclick = (e) => {
        e.stopPropagation();
        audioEngine.playChime();
        this.openExitDoorModal();
      };
    }
  }

  bindGlobalKeyboard() {
    window.addEventListener('keydown', (e) => {
      // Close active modal on Escape key
      if (e.key === 'Escape') {
        if (this.activeStationModal) {
          this.closeActivityModal();
          return;
        }
        const modalContainer = document.getElementById('activityModalContainer');
        if (modalContainer && !modalContainer.classList.contains('hidden')) {
          modalContainer.className = 'hidden';
          modalContainer.innerHTML = '';
          return;
        }
      }

      // Do not navigate walls if user is typing in an input or textarea
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

      // Do not navigate if any modal is open
      if (this.activeStationModal || document.getElementById('activeCustomModal')) return;

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.navigateWall(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.navigateWall(-1);
      }
    });
  }

  /**
   * Evaluates whether the candidate has completed all activities in Self-Discovery
   * and met the 70% passing requirement on the 10 MCQs.
   */
  checkSelfDiscoveryMastery() {
    const requiredStations = ['self-videos', 'self-scenarios', 'self-reflections', 'self-quiz'];
    const allStationsDone = requiredStations.every(s => this.completedStations.includes(s));

    let quizPassed = false;
    try {
      const scoreData = JSON.parse(localStorage.getItem('carnival_mcq_score') || '{}');
      quizPassed = scoreData.passed === true;
    } catch (e) {}

    return allStationsDone && quizPassed;
  }

  /**
   * Evaluates whether candidate has mastered all 5 Digital Identity stations
   */
  checkDigitalIdentityMastery() {
    const requiredStations = [
      'digital-ecosystem',
      'digital-platform-matching',
      'digital-myth-fact',
      'digital-scenario-podium',
      'digital-hashtag-desk'
    ];
    return requiredStations.every(s => this.completedStations.includes(s));
  }

  /**
   * Evaluates whether candidate has mastered all 5 Connection stations
   */
  checkConnectionMastery() {
    const requiredStations = [
      'connection-discover',
      'connection-video',
      'connection-situation',
      'connection-script',
      'connection-practice'
    ];
    return requiredStations.every(s => this.completedStations.includes(s));
  }

  /**
   * Evaluates whether candidate has mastered all 4 Spotlight Stage stations
   */
  checkSpotlightMastery() {
    const requiredStations = [
      'spotlight-backdrop',
      'spotlight-pitch-prep',
      'spotlight-stage-mic',
      'spotlight-checkpoint'
    ];
    return requiredStations.every(s => this.completedStations.includes(s));
  }

  navigateWall(direction) {
    const targetIdx = (this.activeWallIndex + direction + 4) % 4;
    this.goToWall(targetIdx);
  }

  goToWall(targetIdx) {
    // PROGRESSION GATING:
    // 1. Must master Pavilion 1 before entering Pavilion 2, 3, 4
    if (this.activeWallIndex === 0 && targetIdx !== 0 && !this.checkSelfDiscoveryMastery()) {
      audioEngine.playChime();
      this.openGatekeeperModal(targetIdx);
      return;
    }

    // 2. Must master Pavilion 2 before entering Pavilion 3 or 4
    if (targetIdx >= 2 && !this.checkDigitalIdentityMastery()) {
      audioEngine.playChime();
      this.openGatekeeperModal(targetIdx);
      return;
    }

    // 3. Must master Pavilion 3 before entering Pavilion 4
    if (targetIdx >= 3 && !this.checkConnectionMastery()) {
      audioEngine.playChime();
      this.openGatekeeperModal(targetIdx);
      return;
    }

    audioEngine.playChime();
    this.activeWallIndex = targetIdx;
    this.saveStored('carnival_active_wall', this.activeWallIndex);
    this.render();
  }

  // --- GILDED GATEKEEPER MODAL ---
  openGatekeeperModal(targetIdx) {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    const targetPavilion = PAVILIONS_DATA[targetIdx] || PAVILIONS_DATA[1];
    
    // Determine whether locked by Wall 1 or Wall 2
    const needsWall1 = !this.checkSelfDiscoveryMastery();

    if (needsWall1) {
      const videoDone = this.completedStations.includes('self-videos');
      const scenariosDone = this.completedStations.includes('self-scenarios');
      const reflectionsDone = this.completedStations.includes('self-reflections');
      
      let quizDone = false;
      let quizScoreText = 'Incomplete';
      try {
        const scoreData = JSON.parse(localStorage.getItem('carnival_mcq_score') || '{}');
        if (scoreData.passed) {
          quizDone = true;
          quizScoreText = `Passed (${scoreData.percent}%)`;
        } else if (scoreData.score !== undefined) {
          quizScoreText = `Failed (${scoreData.percent}% - 70% req)`;
        }
      } catch (e) {}

      modalContainer.className = '';
      modalContainer.innerHTML = `
        <div class="activity-modal-overlay" id="activeCustomModal">
          <div class="activity-card-container text-center max-w-lg">
            <div class="w-16 h-16 rounded-2xl mx-auto mb-4 bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-3xl shadow-xl border-2 border-white">
              🔒
            </div>

            <div class="text-[11px] font-mono uppercase tracking-widest text-amber-300 font-bold mb-1">
              Progression Gated • Pavilion Locked
            </div>
            <h2 class="text-xl sm:text-2xl font-bold font-serif text-white mb-3">
              Earn the Identity Star Badge ⭐ First
            </h2>

            <p class="text-xs sm:text-sm text-slate-300 mb-5 leading-relaxed">
              Access to <strong>${targetPavilion.name} (${targetPavilion.number})</strong> is locked. Solidify your authentic foundation in the <strong>Self-Discovery Pavilion</strong> before advancing.
            </p>

            <div class="p-4 rounded-xl bg-black/70 border border-amber-500/30 text-left space-y-2.5 mb-6 text-xs">
              <div class="font-bold text-amber-300 font-serif pb-1 border-b border-amber-500/20">
                Self-Discovery Pavilion Prerequisites:
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>🎬</span> Video Theaters: "You Are the Brand"
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${videoDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${videoDone ? '✓ Completed' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>⭐</span> 3 Scenario Dilemmas in Action
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${scenariosDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${scenariosDone ? '✓ Completed' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>🪞</span> Three "I Am" Reflection Prompts
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${reflectionsDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${reflectionsDone ? '✓ Saved' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>🎪</span> 5-Question Assessment (≥ 70% Passing)
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${quizDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${quizDone ? '✓ ' + quizScoreText : quizScoreText}
                </span>
              </div>
            </div>

            <div class="flex items-center justify-center gap-3">
              <button id="btnReturnToSelfDiscovery" class="activity-btn-primary">
                <span>Return to Self-Discovery</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const close = () => {
        modalContainer.className = 'hidden';
        modalContainer.innerHTML = '';
      };
      const returnBtn = document.getElementById('btnReturnToSelfDiscovery');
      if (returnBtn) returnBtn.onclick = close;
      return;
    }

    // Check if locked by Wall 2 (Digital Identity)
    const needsWall2 = !this.checkDigitalIdentityMastery();
    if (needsWall2) {
      const introDone = this.completedStations.includes('digital-ecosystem');
      const matchDone = this.completedStations.includes('digital-platform-matching');
      const mythDone = this.completedStations.includes('digital-myth-fact');
      const scDone = this.completedStations.includes('digital-scenario-podium');
      const stratDone = this.completedStations.includes('digital-hashtag-desk');

      modalContainer.className = '';
      modalContainer.innerHTML = `
        <div class="activity-modal-overlay" id="activeCustomModal">
          <div class="activity-card-container text-center max-w-lg">
            <div class="w-16 h-16 rounded-2xl mx-auto mb-4 bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-3xl shadow-xl border-2 border-white">
              🔒
            </div>

            <div class="text-[11px] font-mono uppercase tracking-widest text-emerald-300 font-bold mb-1">
              Progression Gated • Pavilion Locked
            </div>
            <h2 class="text-xl sm:text-2xl font-bold font-serif text-white mb-3">
              Earn the Digital Creator Badge 📱 First
            </h2>

            <p class="text-xs sm:text-sm text-slate-300 mb-5 leading-relaxed">
              Access to <strong>${targetPavilion.name} (${targetPavilion.number})</strong> is locked. You must complete your digital presence foundations in <strong>Pavilion II: Digital Identity</strong> before entering the networking lounge.
            </p>

            <div class="p-4 rounded-xl bg-black/70 border border-emerald-500/30 text-left space-y-2.5 mb-6 text-xs">
              <div class="font-bold text-emerald-300 font-serif pb-1 border-b border-emerald-500/20">
                Digital Identity Prerequisites:
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>🎬</span> Show Up Online Video & Footprint Intro
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${introDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${introDone ? '✓ Completed' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>🎯</span> 6 Platform Matching Matrix Challenges
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${matchDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${matchDone ? '✓ Completed' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>⚖️</span> 5 Myth vs Fact Statements
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${mythDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${mythDone ? '✓ Verified' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>⚡</span> 2 Responsible Behaviour Scenarios
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${scDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${scDone ? '✓ Completed' : 'Pending'}
                </span>
              </div>

              <div class="flex items-center justify-between">
                <span class="flex items-center gap-2 text-slate-200">
                  <span>💻</span> 3-Part Digital Identity Strategy
                </span>
                <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${stratDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                  ${stratDone ? '✓ Saved' : 'Pending'}
                </span>
              </div>
            </div>

            <div class="flex items-center justify-center gap-3">
              <button id="btnReturnToDigital" class="activity-btn-primary">
                <span>Return to Digital Identity</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const close = () => {
        modalContainer.className = 'hidden';
        modalContainer.innerHTML = '';
      };
      const returnBtn = document.getElementById('btnReturnToDigital');
      if (returnBtn) returnBtn.onclick = close;

      const overlay = document.getElementById('activeCustomModal');
      if (overlay) {
        overlay.onclick = (e) => {
          if (e.target === overlay) close();
        };
      }
      return;
    }

    // Otherwise, locked by Wall 3 (Connection)
    const discDone = this.completedStations.includes('connection-discover');
    const vidDone = this.completedStations.includes('connection-video');
    const sitDone = this.completedStations.includes('connection-situation');
    const scriptDone = this.completedStations.includes('connection-script');
    const pracDone = this.completedStations.includes('connection-practice');

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCustomModal">
        <div class="activity-card-container text-center max-w-lg">
          <div class="w-16 h-16 rounded-2xl mx-auto mb-4 bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-3xl shadow-xl border-2 border-white">
            🔒
          </div>

          <div class="text-[11px] font-mono uppercase tracking-widest text-blue-300 font-bold mb-1">
            Progression Gated • Pavilion Locked
          </div>
          <h2 class="text-xl sm:text-2xl font-bold font-serif text-white mb-3">
            Earn the Connection Star Badge 🤝 First
          </h2>

          <p class="text-xs sm:text-sm text-slate-300 mb-5 leading-relaxed">
            Access to <strong>${targetPavilion.name} (${targetPavilion.number})</strong> is locked. You must complete your relationship and conversation mastery in <strong>Pavilion III: Connection</strong> before stepping into the spotlight.
          </p>

          <div class="p-4 rounded-xl bg-black/70 border border-blue-500/30 text-left space-y-2.5 mb-6 text-xs">
            <div class="font-bold text-blue-300 font-serif pb-1 border-b border-blue-500/20">
              Connection Pavilion Prerequisites:
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-slate-200">
                <span>🛋️</span> Networking Foundations & Reflection
              </span>
              <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${discDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                ${discDone ? '✓ Completed' : 'Pending'}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-slate-200">
                <span>🎬</span> Build Influence Masterclass Video
              </span>
              <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${vidDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                ${vidDone ? '✓ Watched' : 'Pending'}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-slate-200">
                <span>⚡</span> Networking Event Approach Situation
              </span>
              <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${sitDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                ${sitDone ? '✓ Resolved' : 'Pending'}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-slate-200">
                <span>📜</span> 5-Step Conversation Script Builder
              </span>
              <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${scriptDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                ${scriptDone ? '✓ Saved' : 'Pending'}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-slate-200">
                <span>🤝</span> 2 Real-Life Conversation Challenges
              </span>
              <span class="font-bold font-mono px-2 py-0.5 rounded text-[10px] ${pracDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-400'}">
                ${pracDone ? '✓ Mastered' : 'Pending'}
              </span>
            </div>
          </div>

          <div class="flex items-center justify-center gap-3">
            <button id="btnReturnToConnection" class="activity-btn-primary">
              <span>Return to Connection Pavilion</span>
              <span>➔</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
    };
    const returnBtn = document.getElementById('btnReturnToConnection');
    if (returnBtn) returnBtn.onclick = close;

    const overlay = document.getElementById('activeCustomModal');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) close();
      };
    }
  }

  // --- POPUP MODAL: MAPS ---
  openMapsModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCustomModal">
        <div class="activity-card-container">
          <div class="flex items-center justify-between pb-4 border-b border-amber-500/30 mb-5">
            <div class="flex items-center gap-2">
              <span class="text-2xl">🗺️</span>
              <div>
                <h2 class="text-xl font-bold font-serif text-white">Pavilion Navigation</h2>
                <div class="text-[11px] text-amber-300 font-mono">Grand Carnival Concourse Blueprint</div>
              </div>
            </div>
            <button id="btnCloseCustomModal" class="text-amber-400 hover:text-white text-2xl font-bold p-1 leading-none">✕</button>
          </div>

          <p class="text-xs text-slate-300 mb-5">
            Select any pavilion wall to travel directly into that specialized learning environment:
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            ${PAVILIONS_DATA.map((p, idx) => {
              const completedCount = p.stations.filter(s => this.completedStations.includes(s.id)).length;
              const isCurrent = idx === this.activeWallIndex;
              const isLocked = (idx === 1 && !this.checkSelfDiscoveryMastery()) ||
                               (idx === 2 && !this.checkDigitalIdentityMastery()) ||
                               (idx === 3 && !this.checkConnectionMastery());
              const lockBadgeText = idx === 1 ? 'Requires Identity Star' : idx === 2 ? 'Requires Digital Creator' : 'Requires Connection Star';

              return `
                <div class="p-4 rounded-xl border ${isCurrent ? 'border-amber-400 bg-amber-500/10' : 'border-amber-500/25 bg-black/50'} flex flex-col justify-between relative overflow-hidden">
                  ${isLocked ? `
                    <div class="absolute top-2 right-2 text-xs font-mono font-bold text-amber-400 bg-black/80 px-2 py-0.5 rounded border border-amber-500/40">
                      🔒 LOCKED
                    </div>
                  ` : ''}
                  <div>
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-2xl">${p.icon}</span>
                      <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded ${isCurrent ? 'bg-amber-400 text-black font-bold' : 'bg-black/60 text-amber-300'}">
                        ${isCurrent ? 'CURRENT WALL' : `WALL ${idx + 1}`}
                      </span>
                    </div>
                    <div class="text-sm font-bold font-serif text-white">${p.name}</div>
                    <div class="text-[11px] text-slate-300 mt-1">${p.subtitle}</div>
                    <div class="text-[10px] text-amber-400 font-mono mt-2">
                      Stations: ${completedCount}/${p.stations.length} Completed
                    </div>
                  </div>
                  <button 
                    class="mt-4 w-full py-2 rounded-lg text-xs font-bold transition ${isLocked ? 'bg-black/60 text-slate-400 border border-slate-700 hover:border-amber-500' : isCurrent ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50' : 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:scale-102 shadow'}"
                    data-travel-wall="${idx}"
                  >
                    ${isLocked ? `🔒 ${lockBadgeText}` : isCurrent ? 'Active Wall' : `Travel to Wall ${idx + 1} ➔`}
                  </button>
                </div>
              `;
            }).join('')}
          </div>

          <div class="flex items-center justify-between">
            ${this.unlockedBadges.includes('Brand Champion Badge') ? `
              <button id="btnOpenFinaleFromMaps" class="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-black text-xs font-bold hover:scale-102 transition shadow flex items-center gap-1.5 cursor-pointer">
                <span>👑</span>
                <span>Grand Finale Coronation</span>
              </button>
            ` : '<div></div>'}
            <button id="btnCloseCustomModalBtn" class="activity-btn-primary">Return to Wall</button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
    };

    document.getElementById('btnCloseCustomModal').onclick = close;
    document.getElementById('btnCloseCustomModalBtn').onclick = close;

    const finaleMapsBtn = document.getElementById('btnOpenFinaleFromMaps');
    if (finaleMapsBtn) {
      finaleMapsBtn.onclick = () => {
        close();
        this.triggerGrandFinaleModal();
      };
    }

    const overlay = document.getElementById('activeCustomModal');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) close();
      };
    }

    document.querySelectorAll('[data-travel-wall]').forEach(btn => {
      btn.onclick = () => {
        const target = parseInt(btn.getAttribute('data-travel-wall'), 10);
        close();
        this.goToWall(target);
      };
    });
  }

  // --- POPUP MODAL: SETTINGS ---
  openSettingsModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCustomModal">
        <div class="activity-card-container">
          <div class="flex items-center justify-between pb-4 border-b border-amber-500/30 mb-5">
            <div class="flex items-center gap-2">
              <span class="text-2xl">⚙️</span>
              <h2 class="text-xl font-bold font-serif text-white">Experience Settings</h2>
            </div>
            <button id="btnCloseCustomModal" class="text-amber-400 hover:text-white text-2xl font-bold p-1 leading-none">✕</button>
          </div>

          <div class="space-y-4 mb-6">
            <!-- Audio Ambience Controls -->
            <div class="p-4 rounded-xl bg-black/60 border border-amber-500/30 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-amber-300">Carnival Waltz Music Box</div>
                <div class="text-[11px] text-slate-300 mt-0.5">Procedural Web Audio orchestral ambience</div>
              </div>
              <button id="btnToggleMusicModal" class="px-4 py-2 rounded-full border border-amber-400 text-xs font-bold transition flex items-center gap-2 ${audioEngine.isMuted ? 'bg-black/60 text-slate-300' : 'bg-amber-500 text-black shadow-lg'}">
                <span>${audioEngine.isMuted ? '🔇 Muted' : '🎵 Playing'}</span>
              </button>
            </div>

            <!-- Controls Overview -->
            <div class="p-4 rounded-xl bg-black/60 border border-amber-500/30 space-y-2 text-xs text-slate-300">
              <div class="font-bold text-amber-300">Keyboard Shortcuts:</div>
              <div class="flex justify-between py-1 border-b border-amber-500/20">
                <span>Next Wall:</span>
                <span class="font-mono text-amber-200">Right Arrow (→) or D</span>
              </div>
              <div class="flex justify-between py-1 border-b border-amber-500/20">
                <span>Previous Wall:</span>
                <span class="font-mono text-amber-200">Left Arrow (←) or A</span>
              </div>
              <div class="flex justify-between py-1">
                <span>Open Hotspot:</span>
                <span class="font-mono text-amber-200">Click on any glowing beacon</span>
              </div>
            </div>

            <!-- Reset Progress -->
            <div class="p-4 rounded-xl bg-black/60 border border-rose-500/30 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-rose-300">Reset Experience Data</div>
                <div class="text-[11px] text-slate-400">Clear stored XP, badges, and completed stations</div>
              </div>
              <button id="btnResetProgress" class="px-3 py-1.5 rounded-lg bg-rose-950/80 border border-rose-500 text-rose-200 text-xs font-bold hover:bg-rose-900 transition">
                Reset
              </button>
            </div>
          </div>

          <div class="text-right">
            <button id="btnCloseCustomModalBtn" class="activity-btn-primary">Save & Return</button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
    };

    document.getElementById('btnCloseCustomModal').onclick = close;
    document.getElementById('btnCloseCustomModalBtn').onclick = close;

    const overlay = document.getElementById('activeCustomModal');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) close();
      };
    }

    const musicBtn = document.getElementById('btnToggleMusicModal');
    if (musicBtn) {
      musicBtn.onclick = () => {
        audioEngine.toggleMute();
        this.openSettingsModal();
      };
    }

    const resetBtn = document.getElementById('btnResetProgress');
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm('Are you sure you want to reset all your carnival progress?')) {
          localStorage.removeItem('carnival_completed_stations');
          localStorage.removeItem('carnival_user_xp');
          localStorage.removeItem('carnival_unlocked_badges');
          localStorage.removeItem('carnival_self_reflections');
          localStorage.removeItem('carnival_scenario_progress');
          localStorage.removeItem('carnival_mcq_answers');
          localStorage.removeItem('carnival_mcq_score');
          localStorage.removeItem('carnival_watched_videos');
          localStorage.removeItem('carnival_platform_matching');
          localStorage.removeItem('carnival_myth_fact');
          localStorage.removeItem('carnival_digital_scenarios');
          localStorage.removeItem('carnival_digital_strategy');
          localStorage.removeItem('carnival_connection_discover');
          localStorage.removeItem('carnival_connection_situation');
          localStorage.removeItem('carnival_connection_script');
          localStorage.removeItem('carnival_connection_practice');
          localStorage.removeItem('carnival_spotlight_intro');
          localStorage.removeItem('carnival_spotlight_prep');
          localStorage.removeItem('carnival_spotlight_pitch');
          localStorage.removeItem('carnival_reputation_checkpoints');
          localStorage.removeItem('carnival_golden_exit_key');
          localStorage.removeItem('carnival_wall4_door_escaped');
          this.hasGoldenExitKey = false;
          this.isDoorEscaped = false;
          this.completedStations = [];
          this.userXP = 0;
          this.unlockedBadges = [];
          this.activeWallIndex = 0;
          this.saveStored('carnival_active_wall', 0);
          close();
          this.render();
        }
      };
    }
  }

  // --- POPUP MODAL: INVENTORY / BRAND DOSSIER ---
  openInventoryModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    let savedReflections = {};
    try {
      savedReflections = JSON.parse(localStorage.getItem('carnival_self_reflections') || '{}');
    } catch (e) {}

    let savedStrategy = {};
    try {
      savedStrategy = JSON.parse(localStorage.getItem('carnival_digital_strategy') || '{}');
    } catch (e) {}

    let savedMatches = {};
    try {
      savedMatches = JSON.parse(localStorage.getItem('carnival_platform_matching') || '{}');
    } catch (e) {}
    const matchedCount = Object.keys(savedMatches).length;

    let savedScript = {};
    try {
      savedScript = JSON.parse(localStorage.getItem('carnival_connection_script') || '{}');
    } catch (e) {}

    let savedPitch = {};
    try {
      savedPitch = JSON.parse(localStorage.getItem('carnival_spotlight_pitch') || '{}');
    } catch (e) {}

    const hasReflections = Object.keys(savedReflections).some(k => savedReflections[k] && savedReflections[k].trim().length > 0);
    const hasStrategy = Object.keys(savedStrategy).some(k => savedStrategy[k] && savedStrategy[k].trim().length > 0);
    const hasScript = savedScript.saved === true || (savedScript.finalScript && savedScript.finalScript.trim().length > 0);
    const hasPitch = savedPitch.saved === true || (savedPitch.finalPitch && savedPitch.finalPitch.trim().length > 0);
    const hasStarBadge = this.unlockedBadges.includes('Identity Star Badge');
    const hasCreatorBadge = this.unlockedBadges.includes('Digital Creator Badge');
    const hasConnectionBadge = this.unlockedBadges.includes('Connection Star Badge');
    const hasChampionBadge = this.unlockedBadges.includes('Brand Champion Badge');

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCustomModal">
        <div class="activity-card-container">
          <div class="flex items-center justify-between pb-4 border-b border-amber-500/30 mb-5">
            <div class="flex items-center gap-2">
              <span class="text-2xl">🎒</span>
              <div>
                <h2 class="text-xl font-bold font-serif text-white">Your Brand Inventory</h2>
                <div class="text-[11px] text-amber-300 font-mono">Personal Branding Candidate Dossier</div>
              </div>
            </div>
            <button id="btnCloseCustomModal" class="text-amber-400 hover:text-white text-2xl font-bold p-1 leading-none">✕</button>
          </div>

          <div class="space-y-4 mb-6">
            
            <!-- Mastery Level & XP -->
            <div class="p-4 rounded-xl bg-black/60 border border-amber-500/30 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-amber-300">Candidate Mastery Level:</div>
                <div class="text-lg font-black font-display text-white mt-0.5">
                  ${hasChampionBadge ? '👑 CERTIFIED BRAND CHAMPION' : hasConnectionBadge ? '🤝 CERTIFIED CONNECTION ARCHITECT' : hasCreatorBadge ? '📱 CERTIFIED DIGITAL CREATOR' : hasStarBadge ? '⭐ CERTIFIED BRAND STRATEGIST' : this.completedStations.length >= 2 ? '🌱 BRAND PRACTITIONER' : '🧭 BRAND EXPLORER'}
                </div>
              </div>
              <div class="text-right">
                <div class="text-xs text-slate-400">Total Score</div>
                <div class="text-xl font-mono font-bold text-amber-300">${this.userXP} XP</div>
              </div>
            </div>

            <!-- Pavilion Badges Grid -->
            <div class="p-4 rounded-xl bg-black/60 border border-amber-500/30 space-y-3">
              <div class="flex items-center justify-between">
                <div class="text-xs font-bold text-amber-300">Pavilion Mastery Badges:</div>
                <span class="text-[10px] font-mono text-amber-400">${this.unlockedBadges.length} of 4 Unlocked</span>
              </div>
              
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                
                <!-- 1. Identity Star Badge -->
                <div class="p-3 rounded-xl border transition ${hasStarBadge ? 'bg-gradient-to-b from-amber-950/90 to-rose-950/90 border-amber-400 text-amber-200 shadow-xl' : 'bg-black/40 border-slate-700 opacity-40'}">
                  <span class="text-2xl block mb-1">⭐</span>
                  <div class="font-bold">Identity Star</div>
                  <div class="text-[9px] text-amber-300/80 font-mono mt-0.5">Pavilion I Master</div>
                </div>

                <!-- 2. Digital Creator Badge -->
                <div class="p-3 rounded-xl border transition ${hasCreatorBadge ? 'bg-gradient-to-b from-emerald-950/90 to-teal-950/90 border-emerald-400 text-emerald-200 shadow-xl' : 'bg-black/40 border-slate-700 opacity-40'}">
                  <span class="text-2xl block mb-1">📱</span>
                  <div class="font-bold">Digital Creator</div>
                  <div class="text-[9px] text-emerald-300/80 font-mono mt-0.5">Pavilion II Master</div>
                </div>

                <!-- 3. Connection Star Badge -->
                <div class="p-3 rounded-xl border transition ${hasConnectionBadge ? 'bg-gradient-to-b from-blue-950/90 to-indigo-950/90 border-blue-400 text-blue-200 shadow-xl' : 'bg-black/40 border-slate-700 opacity-40'}">
                  <span class="text-2xl block mb-1">🤝</span>
                  <div class="font-bold">Connection Star</div>
                  <div class="text-[9px] text-blue-300/80 font-mono mt-0.5">Pavilion III Master</div>
                </div>

                <!-- 4. Brand Champion Badge -->
                <div class="p-3 rounded-xl border transition ${hasChampionBadge ? 'bg-gradient-to-b from-purple-950/90 to-amber-950/90 border-amber-400 text-amber-200 shadow-xl' : 'bg-black/40 border-slate-700 opacity-40'}">
                  <span class="text-2xl block mb-1">👑</span>
                  <div class="font-bold">Brand Champion</div>
                  <div class="text-[9px] text-amber-300/80 font-mono mt-0.5">Pavilion IV Master</div>
                </div>

              </div>
            </div>

            <!-- Golden Exit Key Artifact Card -->
            <div class="p-3.5 rounded-xl bg-black/60 border ${this.hasGoldenExitKey ? 'border-amber-400 bg-gradient-to-r from-amber-950/30 to-black/60 shadow-[0_0_15px_rgba(255,215,0,0.15)]' : 'border-amber-500/20'} flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center text-2xl ${this.hasGoldenExitKey ? 'bg-gradient-to-br from-amber-400 to-yellow-600 border border-amber-300 shadow-[0_0_15px_rgba(255,215,0,0.4)]' : 'bg-black/80 border border-slate-700 opacity-40'}">
                  🗝️
                </div>
                <div>
                  <div class="text-xs font-bold font-serif ${this.hasGoldenExitKey ? 'text-amber-200' : 'text-slate-400'}">Golden Exit Key</div>
                  <div class="text-[11px] ${this.hasGoldenExitKey ? 'text-amber-300/90' : 'text-slate-500'}">
                    ${this.hasGoldenExitKey ? 'Unlocked via Four-Part Personal Pitch • Opens Spotlight Stage Exit Door' : 'Earned by completing & saving your Four-Part Personal Pitch in Wall 4'}
                  </div>
                </div>
              </div>
              <span class="text-xs font-mono font-bold px-3 py-1 rounded-full ${this.hasGoldenExitKey ? 'bg-amber-500/20 border border-amber-400 text-amber-300' : 'bg-black/60 border border-slate-700 text-slate-500'}">
                ${this.hasGoldenExitKey ? '✓ In Inventory' : 'Locked'}
              </span>
            </div>

            <!-- Saved Brand Dossier Sections -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <!-- Wall 1: "I Am" Reflections Snapshot -->
              <div class="p-3.5 rounded-xl bg-black/60 border border-amber-500/30 space-y-2">
                <div class="flex items-center justify-between">
                  <div class="text-xs font-bold text-amber-300">Wall 1: "I Am" Declarations</div>
                  <span class="text-[10px] font-mono ${hasReflections ? 'text-emerald-400' : 'text-slate-400'}">
                    ${hasReflections ? '✓ Saved' : 'Pending'}
                  </span>
                </div>
                ${hasReflections ? `
                  <div class="space-y-1.5 text-[11px] text-slate-200 max-h-32 overflow-y-auto pr-1">
                    ${Object.keys(savedReflections).map((k, i) => `
                      <div class="p-1.5 rounded bg-black/40 border border-amber-500/15">
                        <span class="font-bold text-amber-300">Prompt ${i + 1}:</span> ${savedReflections[k]}
                      </div>
                    `).join('')}
                  </div>
                ` : `
                  <p class="text-[11px] text-slate-400 italic">
                    Formulate your 3 declarations at the Grand Mirror in Pavilion I.
                  </p>
                `}
              </div>

              <!-- Wall 2: Digital Identity Strategy Snapshot -->
              <div class="p-3.5 rounded-xl bg-black/60 border border-emerald-500/30 space-y-2">
                <div class="flex items-center justify-between">
                  <div class="text-xs font-bold text-emerald-300">Wall 2: Digital Strategy</div>
                  <span class="text-[10px] font-mono ${hasStrategy ? 'text-emerald-400' : 'text-slate-400'}">
                    ${hasStrategy ? '✓ Saved' : 'Pending'}
                  </span>
                </div>
                ${hasStrategy ? `
                  <div class="space-y-1.5 text-[11px] text-slate-200 max-h-32 overflow-y-auto pr-1">
                    <div class="p-1.5 rounded bg-black/40 border border-emerald-500/15">
                      <span class="font-bold text-emerald-300">Main Platform:</span> ${savedStrategy['strat-1-platform'] || 'LinkedIn'}
                    </div>
                    ${savedStrategy['strat-2'] ? `
                      <div class="p-1.5 rounded bg-black/40 border border-emerald-500/15">
                        <span class="font-bold text-emerald-300">Known For:</span> ${savedStrategy['strat-2']}
                      </div>
                    ` : ''}
                    ${savedStrategy['strat-3'] ? `
                      <div class="p-1.5 rounded bg-black/40 border border-emerald-500/15">
                        <span class="font-bold text-emerald-300">Content:</span> ${savedStrategy['strat-3']}
                      </div>
                    ` : ''}
                  </div>
                ` : `
                  <p class="text-[11px] text-slate-400 italic">
                    Calibrate your 3-part strategy at the Executive Desk in Pavilion II.
                  </p>
                `}
                <div class="flex items-center justify-between pt-1.5 border-t border-emerald-500/20 text-[10px]">
                  <span class="text-slate-300 font-medium">🎯 Platform Matrix:</span>
                  <span class="font-mono font-bold ${matchedCount === 6 ? 'text-emerald-400' : 'text-amber-300'}">
                    ${matchedCount}/6 Solved
                  </span>
                </div>
              </div>

              <!-- Wall 3: Conversation Script Snapshot -->
              <div class="p-3.5 rounded-xl bg-black/60 border border-blue-500/30 space-y-2 col-span-1 sm:col-span-2">
                <div class="flex items-center justify-between">
                  <div class="text-xs font-bold text-blue-300">Wall 3: 5-Step Conversation Script</div>
                  <span class="text-[10px] font-mono ${hasScript ? 'text-emerald-400' : 'text-slate-400'}">
                    ${hasScript ? '✓ Saved' : 'Pending'}
                  </span>
                </div>
                ${hasScript ? `
                  <div class="p-2.5 rounded-lg bg-blue-950/40 border border-blue-500/20 text-xs text-slate-100 leading-relaxed font-sans italic">
                    "${savedScript.finalScript || `${savedScript.step1 || ''} ${savedScript.step2 || ''} ${savedScript.step3 || ''} ${savedScript.step4 || ''} ${savedScript.step5 || ''}`}"
                  </div>
                ` : `
                  <p class="text-[11px] text-slate-400 italic">
                    Architect your 5-step conversation script at the central script builder in Pavilion III.
                  </p>
                `}
              </div>

              <!-- Wall 4: 60-Second Personal Pitch Snapshot -->
              <div class="p-3.5 rounded-xl bg-black/60 border border-purple-500/30 space-y-2 col-span-1 sm:col-span-2">
                <div class="flex items-center justify-between">
                  <div class="text-xs font-bold text-amber-300">Wall 4: 60-Second Personal Pitch</div>
                  <span class="text-[10px] font-mono ${hasPitch ? 'text-emerald-400' : 'text-slate-400'}">
                    ${hasPitch ? '✓ Saved' : 'Pending'}
                  </span>
                </div>
                ${hasPitch ? `
                  <div class="p-2.5 rounded-lg bg-purple-950/40 border border-purple-500/20 text-xs text-slate-100 leading-relaxed font-sans italic">
                    "${savedPitch.finalPitch || 'Your synthesized pitch narrative is saved.'}"
                  </div>
                ` : `
                  <p class="text-[11px] text-slate-400 italic">
                    Synthesize and rehearse your 4-part personal pitch at the Spotlight Stage in Pavilion IV.
                  </p>
                `}
              </div>

            </div>

            <!-- Total Stations Progress Bar -->
            <div class="p-3.5 rounded-xl bg-black/50 border border-amber-500/20 text-xs">
              <div class="flex justify-between font-bold text-amber-200 mb-1.5">
                <span>Completed Stations:</span>
                <span>${this.completedStations.length} of ${CARNIVAL_METADATA.totalStations} Completed</span>
              </div>
              <div class="w-full bg-black/80 h-2.5 rounded-full overflow-hidden border border-amber-500/30">
                <div class="bg-gradient-to-r from-amber-500 via-emerald-400 to-yellow-300 h-full rounded-full transition-all duration-500" style="width: ${(this.completedStations.length / CARNIVAL_METADATA.totalStations) * 100}%;"></div>
              </div>
            </div>

          </div>

          <div class="flex items-center justify-between">
            ${hasChampionBadge ? `
              <button id="btnOpenFinaleFromInventory" class="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-black text-xs font-bold hover:scale-102 transition shadow flex items-center gap-1.5 cursor-pointer">
                <span>👑</span>
                <span>View Grand Finale Coronation</span>
              </button>
            ` : '<div></div>'}
            <button id="btnCloseCustomModalBtn" class="activity-btn-primary">Back to Wall</button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
    };

    document.getElementById('btnCloseCustomModal').onclick = close;
    document.getElementById('btnCloseCustomModalBtn').onclick = close;

    const finaleBtn = document.getElementById('btnOpenFinaleFromInventory');
    if (finaleBtn) {
      finaleBtn.onclick = () => {
        close();
        this.triggerGrandFinaleModal();
      };
    }

    const overlay = document.getElementById('activeCustomModal');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) close();
      };
    }
  }

  // --- POPUP MODAL: HINT ---
  openHintModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    const wallHints = [
      {
        title: 'Wall 1: Self-Discovery Guidance',
        icon: '🪞',
        tip: 'To unlock Pavilion II, you must earn the Identity Star Badge ⭐! Complete all 4 stations: watch the two masterclasses at the Video Theaters, resolve the 3 Scenario Dilemmas on the left board, draft your 3 "I Am" declarations at the Grand Mirror, and achieve at least 70% (4/5) on the 5-Question Quiz Booth assessment.'
      },
      {
        title: 'Wall 2: Digital Identity Guidance',
        icon: '📱',
        tip: 'To unlock Pavilion III, you must earn the Digital Creator Badge 📱! Start at the central screen to understand your digital footprint and watch "Show Up Online (Responsibly!)". Then conquer the 6 Platform Matches on the left, verify 5 myths at the center terminal, resolve 2 online behaviour dilemmas on the right, and lock in your 3-part Digital Identity Strategy at the executive desk.'
      },
      {
        title: 'Wall 3: Connection Guidance',
        icon: '🤝',
        tip: 'Master the 70/30 listening ratio in the Networking Lounge. Practice the 5-step conversation script to turn introductory hellos into enduring partnerships, and remember the 5-minute favor rule at the brass globe.'
      },
      {
        title: 'Wall 4: Spotlight Stage Guidance',
        icon: '👑',
        tip: 'Prepare your 4-part pitch blueprint on the easel before ascending the stepped dais. Test your elevator hook with clarity over cleverness, and always run your messages through the 3 Reputation Checkpoints!'
      }
    ];

    const pavilion = PAVILIONS_DATA[this.activeWallIndex];
    const nextStation = pavilion?.stations?.find(station => !this.completedStations.includes(station.id));
    const hint = nextStation
      ? {
          title: `Wall ${this.activeWallIndex + 1}: Your Next Activity`,
          icon: '💡',
          tip: `Your next unfinished activity is “${nextStation.title}”. Find and open its matching interactive station on this wall. Once you complete it, this hint will automatically move to the next unfinished activity.`
        }
      : {
          ...(wallHints[this.activeWallIndex] || wallHints[0]),
          tip: `All activities on ${pavilion?.name || 'this wall'} are complete! Move to the next unlocked wall, or use the map to continue your journey.`
        };

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCustomModal">
        <div class="activity-card-container">
          <div class="flex items-center justify-between pb-4 border-b border-amber-500/30 mb-5">
            <div class="flex items-center gap-2">
              <span class="text-2xl">${hint.icon}</span>
              <div>
                <h2 class="text-xl font-bold font-serif text-white">${hint.title}</h2>
                <div class="text-[11px] text-amber-300 font-mono">Carnival Maestro's Advice</div>
              </div>
            </div>
            <button id="btnCloseCustomModal" class="text-amber-400 hover:text-white text-2xl font-bold p-1 leading-none">✕</button>
          </div>

          <div class="p-4 rounded-xl bg-black/60 border border-amber-500/30 mb-6 space-y-3">
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">
              ${hint.tip}
            </p>
            <div class="text-[11px] text-amber-300/80 italic pt-2 border-t border-amber-500/20">
              💡 Tip: Click on any pulsing beacon on this wall to open the interactive station challenge!
            </div>
          </div>

          <div class="text-right">
            <button id="btnCloseCustomModalBtn" class="activity-btn-primary">Understood</button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
    };

    document.getElementById('btnCloseCustomModal').onclick = close;
    document.getElementById('btnCloseCustomModalBtn').onclick = close;

    const overlay = document.getElementById('activeCustomModal');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) close();
      };
    }
  }

  // --- POPUP MODAL: INTERACTIVE STATION CHALLENGE ---
  openStationModal(stationId) {
    this.activeStationModal = stationId;
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = renderStationActivityModal(stationId, {
      completedStations: this.completedStations,
      userXP: this.userXP,
      unlockedBadges: this.unlockedBadges
    });

    // Initialize all dynamic event handlers for this activity
    initStationModalInteractions(stationId, this);

    const closeBtn = document.getElementById('btnCloseActivityModal');
    if (closeBtn) {
      closeBtn.onclick = () => this.closeActivityModal();
    }

    const overlay = document.getElementById('stationModalOverlay');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) this.closeActivityModal();
      };
    }

    const completeBtn = document.getElementById('btnCompleteActivity');
    if (completeBtn) {
      completeBtn.onclick = () => {
        this.completeStation(stationId);
      };
    }
  }

  closeActivityModal() {
    this.activeStationModal = null;
    const modalContainer = document.getElementById('activityModalContainer');
    if (modalContainer) {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
    }
  }

  completeStation(stationId) {
    let wasNew = false;
    if (!this.completedStations.includes(stationId)) {
      this.completedStations.push(stationId);
      this.userXP += 100;
      this.saveStored('carnival_completed_stations', this.completedStations);
      this.saveStored('carnival_user_xp', this.userXP);
      wasNew = true;
    }

    // 1. Close current station modal first and update the wall
    this.closeActivityModal();
    this.render();

    // 2. Check if completing this station unlocked a pavilion badge!
    const newlyUnlockedBadge = this.checkBadgeUnlocks();

    if (newlyUnlockedBadge === 'Identity Star Badge') {
      audioEngine.playStartCarnivalFanfare();
      this.triggerCelebrationModal();
    } else if (newlyUnlockedBadge === 'Digital Creator Badge') {
      audioEngine.playStartCarnivalFanfare();
      this.triggerDigitalCreatorCelebrationModal();
    } else if (newlyUnlockedBadge === 'Connection Star Badge') {
      audioEngine.playStartCarnivalFanfare();
      this.triggerConnectionStarCelebrationModal();
    } else if (newlyUnlockedBadge === 'Brand Champion Badge') {
      audioEngine.playStartCarnivalFanfare();
      this.triggerBrandChampionCelebrationModal();
    } else {
      if (wasNew) {
        audioEngine.playStartCarnivalFanfare();
        this.triggerNotification(`Station Completed! +100 XP awarded.`);
      } else {
        audioEngine.playChime();
      }
    }
  }

  checkBadgeUnlocks() {
    let newlyUnlocked = null;

    // 1. Identity Star Badge (Pavilion I Mastery)
    const isP1Master = this.checkSelfDiscoveryMastery();
    if (isP1Master && !this.unlockedBadges.includes('Identity Star Badge')) {
      this.unlockedBadges.push('Identity Star Badge');
      this.userXP += 500; // +500 XP bonus for Pavilion 1 mastery!
      this.saveStored('carnival_user_xp', this.userXP);
      this.saveStored('carnival_unlocked_badges', this.unlockedBadges);
      newlyUnlocked = 'Identity Star Badge';
    }

    // 2. Digital Creator Badge (Pavilion II Mastery)
    const isP2Master = this.checkDigitalIdentityMastery();
    if (isP2Master && !this.unlockedBadges.includes('Digital Creator Badge')) {
      this.unlockedBadges.push('Digital Creator Badge');
      this.userXP += 500; // +500 XP bonus for Pavilion 2 mastery!
      this.saveStored('carnival_user_xp', this.userXP);
      this.saveStored('carnival_unlocked_badges', this.unlockedBadges);
      newlyUnlocked = 'Digital Creator Badge';
    }

    // 3. Connection Star Badge (Pavilion III Mastery)
    const isP3Master = this.checkConnectionMastery();
    if (isP3Master && !this.unlockedBadges.includes('Connection Star Badge')) {
      this.unlockedBadges.push('Connection Star Badge');
      this.userXP += 500; // +500 XP bonus for Pavilion 3 mastery!
      this.saveStored('carnival_user_xp', this.userXP);
      this.saveStored('carnival_unlocked_badges', this.unlockedBadges);
      newlyUnlocked = 'Connection Star Badge';
    }

    // 4. Brand Champion Badge (Pavilion IV Mastery)
    const isP4Master = this.checkSpotlightMastery();
    if (isP4Master && !this.unlockedBadges.includes('Brand Champion Badge')) {
      this.unlockedBadges.push('Brand Champion Badge');
      this.userXP += 500; // +500 XP bonus for Pavilion 4 mastery!
      this.saveStored('carnival_user_xp', this.userXP);
      this.saveStored('carnival_unlocked_badges', this.unlockedBadges);
      newlyUnlocked = 'Brand Champion Badge';
    }

    this.saveStored('carnival_unlocked_badges', this.unlockedBadges);
    return newlyUnlocked;
  }

  // --- WALL 4: GOLDEN EXIT KEY & ESCAPE INTERACTION ---
  awardGoldenExitKey() {
    if (this.hasGoldenExitKey) return false;
    this.hasGoldenExitKey = true;
    this.saveStored('carnival_golden_exit_key', true);
    audioEngine.playStartCarnivalFanfare();
    this.triggerNotification("You earned the Golden Exit Key!");
    this.render();
    return true;
  }

  openExitDoorModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';

    // State 1: Locked, key not acquired yet
    if (!this.hasGoldenExitKey) {
      modalContainer.innerHTML = `
        <div class="activity-modal-overlay" id="activeExitDoorModal">
          <div class="activity-card-container text-center max-w-md relative overflow-hidden" style="background: linear-gradient(160deg, #2b0811 0%, #150207 55%, #080003 100%); border: 2.5px solid #d4af37; box-shadow: 0 0 70px rgba(185, 28, 28, 0.45), inset 0 0 35px rgba(50, 10, 20, 0.5);">
            
            <!-- Locked Status Badge -->
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/20 border border-rose-400 text-rose-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
              <span>🔒</span>
              <span>Door Locked</span>
              <span>🔒</span>
            </div>

            <!-- Graphic: Padlock / Burgundy Door -->
            <div class="w-24 h-24 mx-auto mb-4 relative flex items-center justify-center">
              <div class="absolute inset-0 rounded-full bg-rose-600/20 blur-xl"></div>
              <div class="w-20 h-20 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#420d17] via-[#240409] to-[#110103] flex items-center justify-center shadow-xl">
                <span class="text-4xl drop-shadow">🔒</span>
              </div>
            </div>

            <!-- Heading -->
            <div class="text-xs font-mono tracking-widest uppercase text-amber-400 font-bold mb-1">
              SPOTLIGHT STAGE EXIT
            </div>
            <h2 class="text-xl sm:text-2xl font-serif font-black text-amber-200 tracking-wide mb-3 drop-shadow">
              Golden Exit Key Required
            </h2>

            <!-- Exact Required Message -->
            <div class="p-3.5 rounded-xl bg-black/60 border border-rose-500/30 text-rose-200 text-xs sm:text-sm font-medium leading-relaxed mb-6">
              Complete Pitch Yourself and save your personal pitch to earn the Golden Exit Key.
            </div>

            <!-- Close Button -->
            <button id="btnCloseExitDoorModal" class="activity-btn-primary mx-auto text-xs px-6 py-2.5">
              <span>Return to Stage</span>
              <span>➔</span>
            </button>
          </div>
        </div>
      `;

      const close = () => {
        modalContainer.className = 'hidden';
        modalContainer.innerHTML = '';
      };
      const btn = document.getElementById('btnCloseExitDoorModal');
      if (btn) btn.onclick = close;

      const overlay = document.getElementById('activeExitDoorModal');
      if (overlay) {
        overlay.onclick = (e) => {
          if (e.target === overlay) close();
        };
      }
      return;
    }

    // State 2: Has Key, Not Yet Escaped
    if (!this.isDoorEscaped) {
      modalContainer.innerHTML = `
        <div class="activity-modal-overlay" id="activeExitDoorModal">
          <div class="activity-card-container text-center max-w-md relative overflow-hidden" id="exitDoorCard" style="background: linear-gradient(160deg, #2b0c3f 0%, #1c051a 55%, #09010e 100%); border: 2.5px solid #d4af37; box-shadow: 0 0 70px rgba(212, 175, 55, 0.45), inset 0 0 35px rgba(60, 20, 50, 0.5);">
            
            <!-- Ready Status Badge -->
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
              <span>🗝️</span>
              <span>Key In Hand</span>
              <span>🗝️</span>
            </div>

            <!-- Graphic: Golden Key & Door -->
            <div class="w-24 h-24 mx-auto mb-4 relative flex items-center justify-center" id="doorVisualGraphic">
              <div class="absolute inset-0 rounded-full bg-amber-400/30 blur-xl animate-pulse"></div>
              <div class="w-20 h-20 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-[#3B1254] via-[#240833] to-[#0d0213] flex items-center justify-center shadow-2xl">
                <span class="text-4xl animate-bounce">🗝️</span>
              </div>
            </div>

            <!-- Heading -->
            <div class="text-xs font-mono tracking-widest uppercase text-amber-400 font-bold mb-1">
              SPOTLIGHT STAGE EXIT
            </div>
            <h2 class="text-xl sm:text-2xl font-serif font-black text-amber-200 tracking-wide mb-2 drop-shadow" id="doorModalTitle">
              Golden Exit Door
            </h2>

            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed mb-6" id="doorModalDescription">
              You possess the Golden Exit Key! Insert the key into the antique-gold lock to unlock the stage door.
            </p>

            <!-- Unlock Action Button -->
            <div id="doorModalActionArea">
              <button id="btnUnlockExitDoor" class="activity-btn-primary mx-auto text-xs px-8 py-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-black font-black hover:scale-105 shadow-[0_0_25px_rgba(255,215,0,0.6)] cursor-pointer">
                <span>🗝️</span>
                <span>Unlock Door</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const unlockBtn = document.getElementById('btnUnlockExitDoor');
      if (unlockBtn) {
        unlockBtn.onclick = () => {
          this.isDoorEscaped = true;
          this.saveStored('carnival_wall4_door_escaped', true);
          audioEngine.playStartCarnivalFanfare();

          const graphic = document.getElementById('doorVisualGraphic');
          const title = document.getElementById('doorModalTitle');
          const desc = document.getElementById('doorModalDescription');
          const actionArea = document.getElementById('doorModalActionArea');
          const card = document.getElementById('exitDoorCard');

          if (card) {
            card.style.borderColor = '#10B981';
            card.style.boxShadow = '0 0 80px rgba(16, 185, 129, 0.55), inset 0 0 40px rgba(6, 78, 59, 0.5)';
          }

          if (graphic) {
            graphic.innerHTML = `
              <div class="absolute inset-0 rounded-full bg-emerald-400/40 blur-xl animate-pulse"></div>
              <div class="w-20 h-20 rounded-2xl border-2 border-emerald-300 bg-gradient-to-b from-[#064e3b] via-[#022c22] to-[#01140e] flex items-center justify-center shadow-2xl">
                <span class="text-4xl">🚪</span>
              </div>
            `;
          }

          if (title) {
            title.textContent = 'STAGE DOOR OPEN!';
            title.className = 'text-xl sm:text-2xl font-serif font-black text-emerald-200 tracking-wide mb-2 drop-shadow';
          }

          if (desc) {
            desc.innerHTML = `
              <span class="block text-sm sm:text-base font-bold text-amber-200 mb-2">
                Congratulations! You have successfully escaped the Spotlight Stage!
              </span>
              <span class="text-xs text-slate-300">
                Your journey through all pavilions is complete. Step forward into the Grand Finale coronation!
              </span>
            `;
          }

          if (actionArea) {
            actionArea.innerHTML = `
              <button id="btnContinueGrandFinaleFromDoor" class="activity-btn-primary mx-auto text-xs px-8 py-3 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-300 text-black font-black hover:scale-105 shadow-[0_0_25px_rgba(52,211,153,0.6)] cursor-pointer">
                <span>Continue to Grand Finale</span>
                <span>➔</span>
              </button>
            `;
            const contBtn = document.getElementById('btnContinueGrandFinaleFromDoor');
            if (contBtn) {
              contBtn.onclick = () => {
                modalContainer.className = 'hidden';
                modalContainer.innerHTML = '';
                this.render();
                this.triggerGrandFinaleModal();
              };
            }
          }
        };
      }

      const overlay = document.getElementById('activeExitDoorModal');
      if (overlay) {
        overlay.onclick = (e) => {
          if (e.target === overlay) {
            modalContainer.className = 'hidden';
            modalContainer.innerHTML = '';
          }
        };
      }
      return;
    }

    // State 3: Already Escaped
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeExitDoorModal">
        <div class="activity-card-container text-center max-w-md relative overflow-hidden" style="background: linear-gradient(160deg, #064e3b 0%, #022c22 55%, #01140e 100%); border: 2.5px solid #34d399; box-shadow: 0 0 70px rgba(52, 211, 153, 0.45), inset 0 0 35px rgba(6, 78, 59, 0.5);">
          
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
            <span>🚪</span>
            <span>Stage Escaped</span>
            <span>✓</span>
          </div>

          <div class="w-24 h-24 mx-auto mb-4 relative flex items-center justify-center">
            <div class="absolute inset-0 rounded-full bg-emerald-400/30 blur-xl"></div>
            <div class="w-20 h-20 rounded-2xl border-2 border-emerald-300 bg-black/60 flex items-center justify-center shadow-xl">
              <span class="text-4xl">🚪</span>
            </div>
          </div>

          <h2 class="text-xl sm:text-2xl font-serif font-black text-amber-200 tracking-wide mb-2 drop-shadow">
            Congratulations! You have successfully escaped the Spotlight Stage!
          </h2>

          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed mb-6">
            The doorway remains unlocked. Advance to the Grand Finale coronation to celebrate your complete brand dossier!
          </p>

          <button id="btnContinueGrandFinaleFromDoor" class="activity-btn-primary mx-auto text-xs px-8 py-3 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-300 text-black font-black hover:scale-105 shadow-[0_0_25px_rgba(52,211,153,0.6)] cursor-pointer">
            <span>Continue to Grand Finale</span>
            <span>➔</span>
          </button>
        </div>
      </div>
    `;

    const contBtn = document.getElementById('btnContinueGrandFinaleFromDoor');
    if (contBtn) {
      contBtn.onclick = () => {
        modalContainer.className = 'hidden';
        modalContainer.innerHTML = '';
        this.render();
        this.triggerGrandFinaleModal();
      };
    }

    const overlay = document.getElementById('activeExitDoorModal');
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) {
          modalContainer.className = 'hidden';
          modalContainer.innerHTML = '';
        }
      };
    }
  }

  triggerBrandChampionCelebrationModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCelebrationModal">
        <div class="activity-card-container text-center max-w-lg relative overflow-hidden" style="background: linear-gradient(160deg, #2b0c3f 0%, #170423 55%, #09010e 100%); border: 2.5px solid #d4af37; box-shadow: 0 0 70px rgba(192, 132, 252, 0.45), inset 0 0 35px rgba(59, 18, 84, 0.5);">
          
          <!-- Wall 4 Completed Status Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/20 border border-purple-400 text-purple-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
            <span>✦</span>
            <span>Wall 4 Completed</span>
            <span>✦</span>
          </div>

          <!-- Large Golden Brand Champion Badge in Centre -->
          <div class="w-32 h-32 mx-auto mb-4 relative flex items-center justify-center">
            <!-- Radiating Amethyst / Gold Halo -->
            <div class="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500/30 to-amber-300/40 blur-xl animate-pulse"></div>
            
            <!-- Outer Golden Ring with Filigree -->
            <div class="w-28 h-28 rounded-full border-4 border-[#ffd700] shadow-[0_0_25px_rgba(255,215,0,0.6)] flex items-center justify-center relative bg-gradient-to-b from-[#3B1254] via-[#1c0829] to-[#0a020f]">
              <div class="absolute inset-1 rounded-full border border-purple-300/50"></div>
              <div class="text-6xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] animate-bounce">
                👑
              </div>
            </div>
          </div>

          <!-- Headings -->
          <div class="text-xs sm:text-sm font-mono tracking-widest uppercase text-amber-400 font-bold mb-1">
            CONGRATULATIONS!
          </div>
          <h2 class="text-2xl sm:text-3xl font-serif font-black text-amber-200 tracking-wide mb-2 drop-shadow">
            BRAND CHAMPION BADGE UNLOCKED!
          </h2>

          <!-- XP Bonus Pill -->
          <div class="inline-block px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold mb-4">
            +500 BONUS XP GRANTED
          </div>

          <!-- Message -->
          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed mb-6 max-w-md mx-auto">
            You have mastered the art of authentic personal pitching, anchored your professional integrity with reputation checkpoints, and completed your personal-brand journey!
          </p>

          <!-- Continue Button to Grand Finale -->
          <button id="btnContinueGrandFinale" class="activity-btn-primary mx-auto text-sm px-8 py-3">
            <span>Continue to Grand Finale</span>
            <span>➔</span>
          </button>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
      this.triggerGrandFinaleModal();
    };

    const btn = document.getElementById('btnContinueGrandFinale');
    if (btn) btn.onclick = close;
  }

  triggerGrandFinaleModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    let savedReflections = {};
    try {
      savedReflections = JSON.parse(localStorage.getItem('carnival_self_reflections') || '{}');
    } catch (e) {}

    let savedStrategy = {};
    try {
      savedStrategy = JSON.parse(localStorage.getItem('carnival_digital_strategy') || '{}');
    } catch (e) {}

    let savedScript = {};
    try {
      savedScript = JSON.parse(localStorage.getItem('carnival_connection_script') || '{}');
    } catch (e) {}

    let savedPitch = {};
    try {
      savedPitch = JSON.parse(localStorage.getItem('carnival_spotlight_pitch') || '{}');
    } catch (e) {}

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeGrandFinaleModal">
        <div class="activity-card-container text-center max-w-2xl relative overflow-hidden" style="background: linear-gradient(160deg, #1b0a2a 0%, #0d0416 55%, #050109 100%); border: 2.5px solid #d4af37; box-shadow: 0 0 80px rgba(212, 175, 55, 0.5), inset 0 0 40px rgba(90, 18, 38, 0.4);">
          
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold mb-3 uppercase tracking-widest shadow-inner">
            <span>✦</span>
            <span>Grand Finale Coronation • The Brand Carnival Master</span>
            <span>✦</span>
          </div>

          <div class="text-4xl sm:text-5xl mb-2 drop-shadow-[0_4px_12px_rgba(255,215,0,0.6)] animate-pulse">
            👑
          </div>

          <h2 class="text-2xl sm:text-3xl font-serif font-black text-amber-200 tracking-wide mb-1 drop-shadow">
            ALL 4 PAVILIONS CONQUERED!
          </h2>
          <div class="text-xs sm:text-sm font-mono text-amber-400 font-bold mb-4">
            MAXIMUM MASTERY: ${this.userXP} / ${CARNIVAL_METADATA.maxXP} XP ACHIEVED
          </div>

          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-lg mx-auto mb-5">
            Congratulations! You have completed your comprehensive personal branding journey through <strong>Self-Discovery</strong>, <strong>Digital Identity</strong>, <strong>Connection</strong>, and <strong>Spotlight Stage</strong>. Your complete Brand Dossier portfolio is ready to propel your career!
          </p>

          <!-- 4 Badges of Honor Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5 text-center text-xs">
            <div class="p-3 rounded-xl bg-gradient-to-b from-amber-950/80 to-black/80 border border-amber-400/60 shadow">
              <span class="text-2xl block mb-1">⭐</span>
              <div class="font-bold text-amber-200">Identity Star</div>
              <div class="text-[9px] text-amber-400/80 font-mono mt-0.5">Self-Discovery</div>
            </div>

            <div class="p-3 rounded-xl bg-gradient-to-b from-emerald-950/80 to-black/80 border border-emerald-400/60 shadow">
              <span class="text-2xl block mb-1">📱</span>
              <div class="font-bold text-emerald-200">Digital Creator</div>
              <div class="text-[9px] text-emerald-400/80 font-mono mt-0.5">Digital Identity</div>
            </div>

            <div class="p-3 rounded-xl bg-gradient-to-b from-blue-950/80 to-black/80 border border-blue-400/60 shadow">
              <span class="text-2xl block mb-1">🤝</span>
              <div class="font-bold text-blue-200">Connection Star</div>
              <div class="text-[9px] text-blue-400/80 font-mono mt-0.5">Connection</div>
            </div>

            <div class="p-3 rounded-xl bg-gradient-to-b from-purple-950/80 to-black/80 border border-purple-400/60 shadow">
              <span class="text-2xl block mb-1">👑</span>
              <div class="font-bold text-purple-200">Brand Champion</div>
              <div class="text-[9px] text-purple-400/80 font-mono mt-0.5">Spotlight Stage</div>
            </div>
          </div>

          <!-- Brand Dossier Portfolio Summary Card -->
          <div class="p-4 rounded-xl bg-black/70 border border-amber-500/30 text-left space-y-3 mb-5 max-h-48 overflow-y-auto pr-1">
            <div class="text-xs font-bold text-amber-300 font-serif flex items-center justify-between pb-1 border-b border-amber-500/20">
              <span>📜 Unified Brand Dossier Snapshot:</span>
              <span class="text-[10px] font-mono text-emerald-400">All Modules Integrated</span>
            </div>
            
            <div class="space-y-2 text-[11px] text-slate-200">
              <div>
                <span class="font-bold text-amber-200">1. Identity Foundation:</span>
                <p class="text-slate-300 italic pl-3">${reflections['ref-1'] ? `"${reflections['ref-1']}"` : 'Self-Discovery reflections recorded.'}</p>
              </div>
              <div>
                <span class="font-bold text-emerald-200">2. Online Distribution:</span>
                <p class="text-slate-300 italic pl-3">${strat['strat-1-platform'] ? `Anchor: ${strat['strat-1-platform']} • Known For: ${strat['strat-2'] || 'Professional clarity'}` : 'Platform strategy saved.'}</p>
              </div>
              <div>
                <span class="font-bold text-blue-200">3. Dialogue Architecture:</span>
                <p class="text-slate-300 italic pl-3">${savedScript.finalScript ? `"${savedScript.finalScript.slice(0, 120)}..."` : '5-step conversation script saved.'}</p>
              </div>
              <div>
                <span class="font-bold text-purple-200">4. 60s Elevator Pitch:</span>
                <p class="text-slate-300 italic pl-3">${savedPitch.finalPitch ? `"${savedPitch.finalPitch}"` : 'Four-part personal pitch saved.'}</p>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center justify-center gap-3">
            <button id="btnOpenDossierFromFinale" class="activity-btn-primary">
              <span>View Full Brand Dossier</span>
              <span>🎒</span>
            </button>
            <button id="btnCloseGrandFinale" class="px-5 py-2.5 rounded-full bg-black/60 border border-amber-500/30 hover:bg-black/90 text-amber-200 font-bold text-xs transition">
              Explore Pavilions
            </button>
          </div>

        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
      this.render();
    };

    const closeBtn = document.getElementById('btnCloseGrandFinale');
    if (closeBtn) closeBtn.onclick = close;

    const dossierBtn = document.getElementById('btnOpenDossierFromFinale');
    if (dossierBtn) {
      dossierBtn.onclick = () => {
        close();
        this.openInventoryModal();
      };
    }
  }

  triggerConnectionStarCelebrationModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCelebrationModal">
        <div class="activity-card-container text-center max-w-lg relative overflow-hidden" style="background: linear-gradient(160deg, #0b1a30 0%, #06101e 55%, #02060c 100%); border: 2.5px solid #d4af37; box-shadow: 0 0 70px rgba(96, 165, 250, 0.45), inset 0 0 35px rgba(18, 41, 74, 0.5);">
          
          <!-- Wall 3 Completed Status Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 border border-blue-400 text-blue-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
            <span>✦</span>
            <span>Wall 3 Completed</span>
            <span>✦</span>
          </div>

          <!-- Large Golden Connection Star Badge in Centre -->
          <div class="w-32 h-32 mx-auto mb-4 relative flex items-center justify-center">
            <!-- Radiating Sapphire / Gold Halo -->
            <div class="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500/30 to-amber-300/40 blur-xl animate-pulse"></div>
            
            <!-- Outer Golden Ring with Filigree -->
            <div class="w-28 h-28 rounded-full border-4 border-[#ffd700] shadow-[0_0_25px_rgba(255,215,0,0.6)] flex items-center justify-center relative bg-gradient-to-b from-[#12294A] via-[#0b1a30] to-[#040913]">
              <div class="absolute inset-1 rounded-full border border-blue-300/50"></div>
              <div class="text-6xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] animate-bounce">
                🤝
              </div>
            </div>
          </div>

          <!-- Headings -->
          <div class="text-xs sm:text-sm font-mono tracking-widest uppercase text-amber-400 font-bold mb-1">
            CONGRATULATIONS!
          </div>
          <h2 class="text-2xl sm:text-3xl font-serif font-black text-amber-200 tracking-wide mb-2 drop-shadow">
            CONNECTION STAR BADGE UNLOCKED!
          </h2>

          <!-- XP Bonus Pill -->
          <div class="inline-block px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold mb-4">
            +500 BONUS XP GRANTED
          </div>

          <!-- Message -->
          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed mb-6 max-w-md mx-auto">
            You have learned how to build meaningful connections, communicate confidently and create professional relationships.
          </p>

          <!-- Continue Button to Wall 4 -->
          <button id="btnContinueWall4" class="activity-btn-primary mx-auto text-sm px-8 py-3">
            <span>Continue to Wall 4</span>
            <span>➔</span>
          </button>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
      this.goToWall(3); // Proceed to Wall 4
    };

    const btn = document.getElementById('btnContinueWall4');
    if (btn) btn.onclick = close;
  }

  triggerDigitalCreatorCelebrationModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCelebrationModal">
        <div class="activity-card-container text-center max-w-lg relative overflow-hidden" style="background: linear-gradient(160deg, #07382a 0%, #031c15 55%, #010d0a 100%); border: 2.5px solid #10b981; box-shadow: 0 0 70px rgba(16, 185, 129, 0.45), inset 0 0 35px rgba(6, 78, 59, 0.5);">
          
          <!-- Wall 2 Completed Status Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
            <span>✦</span>
            <span>Wall 2 Completed</span>
            <span>✦</span>
          </div>

          <!-- Large Golden Digital Creator Badge in Centre -->
          <div class="w-32 h-32 mx-auto mb-4 relative flex items-center justify-center">
            <!-- Radiating Emerald / Gold Halo -->
            <div class="absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500/30 to-teal-300/40 blur-xl animate-pulse"></div>
            
            <!-- Outer Golden Ring with Filigree -->
            <div class="w-28 h-28 rounded-full border-4 border-[#34d399] shadow-[0_0_25px_rgba(52,211,153,0.6)] flex items-center justify-center relative bg-gradient-to-b from-[#064e3b] via-[#022c22] to-[#01140e]">
              <div class="absolute inset-1 rounded-full border border-emerald-300/50"></div>
              <div class="text-6xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] animate-bounce">
                📱
              </div>
            </div>
          </div>

          <!-- Headings -->
          <div class="text-xs sm:text-sm font-mono tracking-widest uppercase text-emerald-400 font-bold mb-1">
            CONGRATULATIONS!
          </div>
          <h2 class="text-2xl sm:text-3xl font-serif font-black text-emerald-200 tracking-wide mb-2 drop-shadow">
            DIGITAL CREATOR BADGE UNLOCKED!
          </h2>

          <!-- XP Bonus Pill -->
          <div class="inline-block px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono text-xs font-bold mb-4">
            +500 BONUS XP GRANTED
          </div>

          <!-- Message -->
          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed mb-6 max-w-md mx-auto">
            You have successfully built your digital identity and learned how to present yourself responsibly online!
          </p>

          <!-- Continue Button to Wall 3 -->
          <button id="btnContinueWall3" class="activity-btn-primary mx-auto text-sm px-8 py-3">
            <span>Continue to Wall 3</span>
            <span>➔</span>
          </button>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
      this.goToWall(2); // Proceed to Wall 3
    };

    const btn = document.getElementById('btnContinueWall3');
    if (btn) btn.onclick = close;
  }

  triggerCelebrationModal() {
    const modalContainer = document.getElementById('activityModalContainer');
    if (!modalContainer) return;

    modalContainer.className = '';
    modalContainer.innerHTML = `
      <div class="activity-modal-overlay" id="activeCelebrationModal">
        <div class="activity-card-container text-center max-w-lg relative overflow-hidden" style="background: linear-gradient(160deg, #3d0813 0%, #1e030a 55%, #0d0104 100%); border: 2.5px solid #d4af37; box-shadow: 0 0 70px rgba(212, 175, 55, 0.45), inset 0 0 35px rgba(90, 18, 38, 0.5);">
          
          <!-- Wall 1 Completed Status Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold mb-4 uppercase tracking-widest shadow-inner">
            <span>✦</span>
            <span>Wall 1 Completed</span>
            <span>✦</span>
          </div>

          <!-- Large Golden Identity Star Badge in Centre -->
          <div class="w-32 h-32 mx-auto mb-4 relative flex items-center justify-center">
            <!-- Radiating Sunburst / Glow Halo -->
            <div class="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/30 to-yellow-300/40 blur-xl animate-pulse"></div>
            
            <!-- Outer Golden Ring with Filigree -->
            <div class="w-28 h-28 rounded-full border-4 border-[#ffd700] shadow-[0_0_25px_rgba(255,215,0,0.6)] flex items-center justify-center relative bg-gradient-to-b from-[#5a1226] via-[#2d0710] to-[#120206]">
              <div class="absolute inset-1 rounded-full border border-amber-300/50"></div>
              <div class="text-6xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] animate-bounce">
                ⭐
              </div>
            </div>
          </div>

          <!-- Headings -->
          <div class="text-xs sm:text-sm font-mono tracking-widest uppercase text-amber-400 font-bold mb-1">
            CONGRATULATIONS!
          </div>
          <h2 class="text-2xl sm:text-3xl font-serif font-black text-amber-200 tracking-wide mb-2 drop-shadow">
            IDENTITY STAR BADGE UNLOCKED!
          </h2>

          <!-- XP Bonus Pill -->
          <div class="inline-block px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono text-xs font-bold mb-4">
            +500 BONUS XP GRANTED
          </div>

          <!-- Message -->
          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed mb-6 max-w-md mx-auto">
            You have discovered your passions, strengths, values and what makes you unique. Your personal identity journey is complete!
          </p>

          <!-- Continue Button to Wall 2 -->
          <button id="btnContinueWall2" class="activity-btn-primary mx-auto text-sm px-8 py-3">
            <span>Continue to Wall 2</span>
            <span>➔</span>
          </button>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.className = 'hidden';
      modalContainer.innerHTML = '';
      this.goToWall(1); // Proceed to Wall 2
    };

    const btn = document.getElementById('btnContinueWall2');
    if (btn) btn.onclick = close;
  }

  triggerNotification(msg) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-full bg-amber-500 text-black font-bold text-xs shadow-2xl z-50 animate-fade-in flex items-center gap-2 border border-yellow-200';
    toast.innerHTML = `<span>★</span><span>${msg}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3500);
  }
}

// Direct initialization on load with NO WELCOME PAGE
const initCarnivalApp = async () => {
  if (!window.carnivalApp) {
    try {
      await loadPavilionContent();
      window.carnivalApp = new CarnivalApp();
    } catch (error) {
      console.error('Personal Branding could not start:', error);
      document.getElementById('app').textContent =
        'Personal Branding could not load its content. Please reload the room.';
    }
  }
};

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  initCarnivalApp();
} else {
  window.addEventListener('DOMContentLoaded', initCarnivalApp);
}
