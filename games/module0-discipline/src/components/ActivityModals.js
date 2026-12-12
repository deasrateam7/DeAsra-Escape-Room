/**
 * The Last Bell - Wall 1 Interactive Activity Modals
 * Implements:
 * 1. Chalkboard Manifesto
 * 2. Timetable Focus Builder (Eisenhower Prioritization Matrix -> Awards Time Master Badge!)
 * 3. Retro CRT TV Video Experience
 * 4. Desk Distraction Audit
 * 5. Clock & Cabinet Padlock (Combination Lock -> Awards Clock Key!)
 * 6. Exit Checkpoint Assessment & Exit Door Escape Transition (Unlocks Wall 2!)
 */

import { gameState } from '../state/gameState.js';
import { audioEngine } from '../audio/audioEngine.js';
import { DISCIPLINE_VIDEOS } from '../data/wallData.js';
import confetti from 'canvas-confetti';

function hasWatchedEightyPercent(video) {
  if (!video || !Number.isFinite(video.duration) || video.duration <= 1) return false;
  let watchedSeconds = 0;
  for (let i = 0; i < video.played.length; i++) {
    watchedSeconds += video.played.end(i) - video.played.start(i);
  }
  return watchedSeconds >= Math.min(video.duration * 0.8, video.duration - 1);
}

export class ActivityModals {
  constructor({ onExitChamber, onSwitchToWall, onResumeCamera }) {
    this.onExitChamber = onExitChamber;
    this.onSwitchToWall = onSwitchToWall;
    this.onResumeCamera = onResumeCamera;
    this.currentModal = null;
    this.activeWallCheckOnClose = null;
    this.pendingTimers = [];
    this.activeInterval = null;
  }

  scheduleModalTimeout(fn, delay) {
    const id = setTimeout(() => {
      this.pendingTimers = this.pendingTimers.filter(t => t !== id);
      fn();
    }, delay);
    this.pendingTimers.push(id);
    return id;
  }

  close() {
    if (this.pendingTimers.length) {
      this.pendingTimers.forEach(t => clearTimeout(t));
      this.pendingTimers = [];
    }
    if (this.activeInterval) {
      clearInterval(this.activeInterval);
      this.activeInterval = null;
    }
    if (this.currentModal) {
      this.currentModal.remove();
      this.currentModal = null;
    }
    const wallToCheck = this.activeWallCheckOnClose;
    this.activeWallCheckOnClose = null;
    if (this.onResumeCamera) {
      this.onResumeCamera();
    }
    if (wallToCheck) {
      this.maybeShowWallCompleted(wallToCheck);
    }
  }

  isWallCompleteReady(wallId) {
    if (wallId === 'wall-1') {
      return ['chalkboard', 'timetable', 'tv', 'desk', 'cabinet', 'assessment']
        .every(id => gameState.isStationCompleted('wall-1', id));
    }
    if (wallId === 'wall-2') {
      return gameState.isStationCompleted('wall-2', 'video_9_2') &&
        gameState.isStationCompleted('wall-2', 'video_9_3') &&
        gameState.isStationCompleted('wall-2', 'healthy-habits') &&
        gameState.isStationCompleted('wall-2', 'two-minute-rule');
    }
    if (wallId === 'wall-3') {
      return gameState.isStationCompleted('wall-3', 'video_9_4') &&
        gameState.isStationCompleted('wall-3', 'video_9_5') &&
        gameState.isStationCompleted('wall-3', 'focus-pod') &&
        gameState.isStationCompleted('wall-3', 'task-cards') &&
        gameState.isStationCompleted('wall-3', 'beat-distractions');
    }
    return false;
  }

  maybeShowWallCompleted(wallId) {
    if (!['wall-1', 'wall-2', 'wall-3'].includes(wallId)) return false;
    if (gameState.state.wallsStatus[wallId]?.completed) return false;
    if (!this.isWallCompleteReady(wallId)) return false;

    gameState.completeWall(wallId);
    const wallIdx = wallId === 'wall-1' ? 0 : wallId === 'wall-2' ? 1 : 2;
    this.openWallCompletedModal(wallIdx);
    return true;
  }

  openWallCompletedModal(wallIdx) {
    if (this.currentModal) {
      this.currentModal.remove();
      this.currentModal = null;
    }
    this.activeWallCheckOnClose = null;

    const WALL_TRANSITIONS = [
      {
        chamber: 'Wall 1: The Forgotten Classroom',
        nextName: 'Wall 2: The Modern School Canteen',
        nextIdx: 1
      },
      {
        chamber: 'Wall 2: The Modern School Canteen',
        nextName: 'Wall 3: The Modern School Library',
        nextIdx: 2
      },
      {
        chamber: 'Wall 3: The Modern School Library',
        nextName: "Wall 4: The Principal's Office (Final Chamber)",
        nextIdx: 3
      }
    ];

    const info = WALL_TRANSITIONS[wallIdx];
    if (!info) return;

    audioEngine.playSuccess();
    this.triggerConfetti();

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card wall-completed-modal-card">
        <div class="wall-completed-box">
          <div class="wall-completed-badge">✓ CHAMBER ${wallIdx + 1} COMPLETE</div>
          <h1 class="wall-completed-title">WALL COMPLETED!</h1>
          <p class="wall-completed-desc">
            You have completed all mandatory activities in <strong>${info.chamber}</strong>.
            <br><strong>${info.nextName}</strong> is now unlocked and ready!
          </p>
          <div class="wall-completed-actions">
            <button class="btn-secondary-action" id="btnStayInWall">Stay Here</button>
            <button class="btn-primary-action btn-gold-action" id="btnContinueNextWall">
              Continue to Next Wall ➔
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const btnStay = this.currentModal.querySelector('#btnStayInWall');
    if (btnStay) {
      btnStay.onclick = () => {
        audioEngine.playClick();
        this.close();
      };
    }

    const btnNext = this.currentModal.querySelector('#btnContinueNextWall');
    if (btnNext) {
      btnNext.onclick = () => {
        audioEngine.playClick();
        this.close();
        if (this.onSwitchToWall) {
          this.onSwitchToWall(info.nextIdx);
        }
      };
    }
  }

  triggerConfetti() {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  }

  // ==========================================
  // 1. CHALKBOARD MANIFESTO
  // ==========================================
  openChalkboard() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-1', 'chalkboard');

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card chalkboard-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📋 ANCIENT CHALKBOARD</span>
            <h2 class="modal-title">The Forgotten Classroom Manifesto</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body chalkboard-modal-body">
          <div class="chalkboard-slate-frame">
            <div class="chalk-quote-text">
              "You have many things to complete,<br>
              but you don't know where to begin.<br>
              Find your timetable, organise your work<br>
              and discover the right time and place to focus."
            </div>
            <div class="chalk-underline"></div>
            <div class="chalk-author">— Academy Discipline Codex, 1924</div>
          </div>

          <div class="chalkboard-reflection-card">
            <h4>💡 The Discipline Foundation</h4>
            <p>
              When a student faces dozens of overwhelming tasks, the brain naturally defaults to trivial distractions.
              Execution is not born from waiting for motivation; it begins with <strong>ordering your timetable</strong> and 
              <strong>designing a distraction-free space</strong>.
            </p>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnClaimManifesto">
            ${isDone ? 'Close Manifesto' : 'Pledge Commitment & Claim Manifesto (+100 XP)'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const btnClaim = this.currentModal.querySelector('#btnClaimManifesto');
    if (btnClaim) {
      btnClaim.onclick = () => {
        if (!isDone) {
          audioEngine.playSuccess();
          this.triggerConfetti();
          gameState.completeStation('wall-1', 'chalkboard', 'manifesto', 100);
          this.activeWallCheckOnClose = 'wall-1';
        } else {
          audioEngine.playClick();
        }
        this.close();
      };
    }
  }

  // ==========================================
  // 2. TIMETABLE BUILDER (EISENHOWER MATRIX)
  // ==========================================
  openTimetable() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-1', 'timetable');

    const tasks = [
      { id: 't1', text: 'Study core chapters for tomorrow’s exam', target: 'q1', current: null },
      { id: 't2', text: 'Build weekly timetable & sleep schedule', target: 'q2', current: null },
      { id: 't3', text: 'Instant buzzing chat notifications', target: 'q3', current: null },
      { id: 't4', text: 'Mindless 2-hour infinite video scroll', target: 'q4', current: null }
    ];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card timetable-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📅 TIMETABLE ACTIVITY</span>
            <h2 class="modal-title">Eisenhower Matrix: Prioritization Audit</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body timetable-body">
          <p class="activity-instructions">
            Assign each daily task into the correct quadrant to organize your energy and unlock the <strong>Time Master Badge</strong>.
          </p>

          <!-- Tasks to Sort -->
          <div class="task-pool" id="taskPool">
            <span class="pool-title">Tasks to Categorize:</span>
            <div class="tasks-container">
              ${tasks.map(t => `
                <div class="draggable-task-pill" draggable="true" data-task-id="${t.id}" id="item-${t.id}">
                  <span class="grab-handle">⋮⋮</span>
                  <span>${t.text}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 4 Quadrants Grid -->
          <div class="matrix-grid">
            <div class="matrix-quadrant quad-q1" data-quad="q1">
              <div class="quad-header">
                <span class="quad-tag">Q1: DO FIRST</span>
                <span class="quad-desc">Urgent & Important</span>
              </div>
              <div class="quad-dropzone" id="drop-q1"></div>
            </div>

            <div class="matrix-quadrant quad-q2" data-quad="q2">
              <div class="quad-header">
                <span class="quad-tag">Q2: SCHEDULE</span>
                <span class="quad-desc">Important, Not Urgent</span>
              </div>
              <div class="quad-dropzone" id="drop-q2"></div>
            </div>

            <div class="matrix-quadrant quad-q3" data-quad="q3">
              <div class="quad-header">
                <span class="quad-tag">Q3: LIMIT / DELEGATE</span>
                <span class="quad-desc">Urgent, Not Important</span>
              </div>
              <div class="quad-dropzone" id="drop-q3"></div>
            </div>

            <div class="matrix-quadrant quad-q4" data-quad="q4">
              <div class="quad-header">
                <span class="quad-tag">Q4: ELIMINATE</span>
                <span class="quad-desc">Not Urgent & Not Important</span>
              </div>
              <div class="quad-dropzone" id="drop-q4"></div>
            </div>
          </div>

          <div class="matrix-feedback" id="matrixFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary-action" id="btnAutoSort">Auto-Sort Demo</button>
          <button class="btn-primary-action" id="btnValidateTimetable">
            ${isDone ? 'Verified (Time Master Badge Earned)' : 'Validate Timetable & Claim Badge'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const taskMap = {};
    tasks.forEach(t => { taskMap[t.id] = t; });

    // Click-to-place or Drag-and-Drop
    let activeDragTaskId = null;
    this.currentModal.querySelectorAll('.draggable-task-pill').forEach(pill => {
      pill.ondragstart = e => {
        activeDragTaskId = pill.getAttribute('data-task-id');
        e.dataTransfer.setData('text/plain', activeDragTaskId);
      };

      // Click fallback for intuitive placement
      pill.onclick = () => {
        audioEngine.playClick();
        const taskId = pill.getAttribute('data-task-id');
        const targetQuad = taskMap[taskId].target;
        const dropzone = this.currentModal.querySelector(`#drop-${targetQuad}`);
        if (dropzone) {
          dropzone.appendChild(pill);
          audioEngine.playInspect();
        }
      };
    });

    this.currentModal.querySelectorAll('.matrix-quadrant').forEach(quad => {
      quad.ondragover = e => e.preventDefault();
      quad.ondrop = e => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('text/plain') || activeDragTaskId;
        const pill = this.currentModal.querySelector(`#item-${taskId}`);
        const dropzone = quad.querySelector('.quad-dropzone');
        if (pill && dropzone) {
          dropzone.appendChild(pill);
          audioEngine.playInspect();
        }
      };
    });

    // Auto-Sort Demo button
    const btnAuto = this.currentModal.querySelector('#btnAutoSort');
    if (btnAuto) {
      btnAuto.onclick = () => {
        audioEngine.playInspect();
        tasks.forEach(t => {
          const pill = this.currentModal.querySelector(`#item-${t.id}`);
          const zone = this.currentModal.querySelector(`#drop-${t.target}`);
          if (pill && zone) zone.appendChild(pill);
        });
      };
    }

    // Validate button
    const btnValidate = this.currentModal.querySelector('#btnValidateTimetable');
    const feedback = this.currentModal.querySelector('#matrixFeedback');

    if (btnValidate) {
      btnValidate.onclick = () => {
        let allCorrect = true;
        let placedCount = 0;

        tasks.forEach(t => {
          const zone = this.currentModal.querySelector(`#drop-${t.target}`);
          const pill = zone?.querySelector(`#item-${t.id}`);
          if (pill) {
            placedCount++;
          } else {
            allCorrect = false;
          }
        });

        if (placedCount < 4) {
          feedback.innerHTML = '<span class="text-amber">⚠️ Please place all 4 tasks into the quadrants first!</span>';
          audioEngine.playClick();
          return;
        }

        if (allCorrect || isDone) {
          feedback.innerHTML = '<span class="text-green">✓ Perfect! Prioritization masterclass complete. Time Master Badge unlocked!</span>';
          audioEngine.playSuccess();
          this.triggerConfetti();

          gameState.completeStation('wall-1', 'timetable', 'time-master-badge', 150);
          this.activeWallCheckOnClose = 'wall-1';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1400);
        } else {
          feedback.innerHTML = '<span class="text-red">✕ Some tasks are in the wrong quadrant. Check Urgent vs Important!</span>';
          audioEngine.playClick();
        }
      };
    }
  }

  // ==========================================
  // 3. RETRO CRT TV (KNOWLEDGE BOX LECTURE)
  // ==========================================
  openTV() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-1', 'tv');

    const slides = [
      {
        title: 'Principle 1: Motivation vs. Discipline',
        content: 'Motivation is a fleeting emotional feeling. Discipline is an engineered environment that makes showing up non-negotiable. Don’t wait to feel ready—start the first action.',
        highlight: 'Execution starts through action, not through waiting.'
      },
      {
        title: 'Principle 2: The Two-Minute Rule',
        content: 'When starting a difficult study task, scale it down to under 2 minutes: open the notebook, write one heading, or clear your desk. Once you pass the inertia barrier, momentum takes over.',
        highlight: 'Reduce the barrier to entry to virtually zero.'
      },
      {
        title: 'Principle 3: Friction Reduction',
        content: 'Every distraction requires friction. Put your phone in another room or inside a drawer. Keep your water bottle, notebook, and pen ready at your desk.',
        highlight: 'Design your room so good habits are effortless.'
      }
    ];

    let currentSlide = 0;
    const viewedSlides = new Set([0]);

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card tv-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📺 VINTAGE KNOWLEDGE BOX</span>
            <h2 class="modal-title">Discipline Lecture: The Science of Execution</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body tv-body">
          <div class="crt-chassis">
            <div class="crt-screen">
              <div class="crt-scanlines"></div>
              <div class="crt-glow-overlay"></div>
              
              <div class="crt-content-box" id="crtContentBox">
                <span class="crt-channel-tag">CH-01 • DISCIPLINE LECTURE</span>
                <h3 class="crt-slide-title" id="crtTitle">${slides[currentSlide].title}</h3>
                <p class="crt-slide-text" id="crtText">${slides[currentSlide].content}</p>
                <div class="crt-highlight-pill" id="crtHighlight">${slides[currentSlide].highlight}</div>
              </div>
            </div>

            <video
              id="disciplineLessonVideo"
              class="discipline-lesson-video"
              controls
              playsinline
              preload="metadata"
              src="${DISCIPLINE_VIDEOS.wall1}"
              aria-label="Focus and execution video lesson">
              Your browser does not support HTML video playback.
            </video>
            <p id="disciplineVideoStatus" class="video-watch-status" aria-live="polite">
              Watch at least 80% of the video and view all three lesson cards to complete this station.
            </p>

            <!-- TV Controls Bar -->
            <div class="crt-controls-panel">
              <div class="crt-slide-indicator" id="crtSlideIndicator">
                Slide 1 of 3
              </div>
              <div class="crt-buttons-wrap">
                <button class="btn-crt" id="btnPrevSlide">◀ Prev</button>
                <button class="btn-crt" id="btnNextSlide">Next ▶</button>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnFinishTV">
            ${isDone ? 'Close TV' : 'Complete Lecture (+150 XP)'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const titleEl = this.currentModal.querySelector('#crtTitle');
    const textEl = this.currentModal.querySelector('#crtText');
    const highEl = this.currentModal.querySelector('#crtHighlight');
    const indEl = this.currentModal.querySelector('#crtSlideIndicator');
    const video = this.currentModal.querySelector('#disciplineLessonVideo');
    const finishButton = this.currentModal.querySelector('#btnFinishTV');
    const videoStatus = this.currentModal.querySelector('#disciplineVideoStatus');

    const updateCompletionEligibility = () => {
      const eligible = viewedSlides.size === slides.length && hasWatchedEightyPercent(video);
      if (finishButton && !isDone) finishButton.disabled = !eligible;
      if (eligible && videoStatus) {
        videoStatus.textContent = 'Video verified and all lesson cards viewed.';
      }
    };

    const updateSlide = () => {
      audioEngine.playDialTick();
      viewedSlides.add(currentSlide);
      titleEl.textContent = slides[currentSlide].title;
      textEl.textContent = slides[currentSlide].content;
      highEl.textContent = slides[currentSlide].highlight;
      indEl.textContent = `Slide ${currentSlide + 1} of ${slides.length}`;
      updateCompletionEligibility();
    };

    if (video) {
      video.addEventListener('timeupdate', updateCompletionEligibility);
      video.addEventListener('ended', updateCompletionEligibility);
    }
    updateCompletionEligibility();

    const btnPrev = this.currentModal.querySelector('#btnPrevSlide');
    const btnNext = this.currentModal.querySelector('#btnNextSlide');

    if (btnPrev) {
      btnPrev.onclick = () => {
        if (currentSlide > 0) {
          currentSlide--;
          updateSlide();
        }
      };
    }

    if (btnNext) {
      btnNext.onclick = () => {
        if (currentSlide < slides.length - 1) {
          currentSlide++;
          updateSlide();
        }
      };
    }

    const btnFinish = this.currentModal.querySelector('#btnFinishTV');
    if (btnFinish) {
      btnFinish.onclick = () => {
        if (!isDone && (!hasWatchedEightyPercent(video) || viewedSlides.size !== slides.length)) {
          if (videoStatus) {
            videoStatus.textContent = 'Watch at least 80% of the video and view all three lesson cards first.';
          }
          return;
        }
        if (!isDone) {
          audioEngine.playSuccess();
          this.triggerConfetti();
          gameState.completeStation('wall-1', 'tv', null, 150);
          this.activeWallCheckOnClose = 'wall-1';
        } else {
          audioEngine.playClick();
        }
        this.close();
      };
    }
  }

  // ==========================================
  // 4. DESK DISTRACTION AUDIT
  // ==========================================
  openDesk() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-1', 'desk');

    const items = [
      { id: 'phone', name: 'Buzzing Smartphone', isDistraction: true, removed: false, icon: '📱' },
      { id: 'snacks', name: 'Messy Crumb Wrappers', isDistraction: true, removed: false, icon: '🍬' },
      { id: 'gaming', name: 'Laptop Gaming Tab', isDistraction: true, removed: false, icon: '🎮' },
      { id: 'water', name: 'Purple Hydration Bottle', isDistraction: false, removed: false, icon: '🥤' },
      { id: 'notebook', name: 'Study Notebook & Pen', isDistraction: false, removed: false, icon: '📓' }
    ];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card desk-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">✏️ STUDY SPACE AUDIT</span>
            <h2 class="modal-title">Frictionless Desk Audit</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body desk-body">
          <p class="activity-instructions">
            Click on items to remove distractions and preserve vital focus assets.
            Aim for a clear surface with zero cognitive friction!
          </p>

          <div class="desk-surface-grid" id="deskGrid">
            ${items.map(item => `
              <div class="desk-item-pill ${item.isDistraction ? 'distraction-item' : 'focus-item'}" data-item-id="${item.id}">
                <span class="desk-item-icon">${item.icon}</span>
                <span class="desk-item-name">${item.name}</span>
                <span class="desk-item-action">${item.isDistraction ? '❌ Remove' : '✅ Essential'}</span>
              </div>
            `).join('')}
          </div>

          <div class="desk-feedback" id="deskFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnCompleteDesk">
            ${isDone ? 'Close Audit' : 'Complete Desk Audit (+100 XP)'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    let removedDistractions = 0;
    const totalDistractions = 3;

    this.currentModal.querySelectorAll('.desk-item-pill').forEach(pill => {
      pill.onclick = () => {
        const id = pill.getAttribute('data-item-id');
        const item = items.find(i => i.id === id);
        if (!item) return;

        if (item.isDistraction) {
          audioEngine.playUnlock();
          pill.classList.add('item-removed');
          pill.style.opacity = '0.35';
          pill.style.pointerEvents = 'none';
          removedDistractions++;

          const feedback = this.currentModal.querySelector('#deskFeedback');
          if (removedDistractions >= totalDistractions) {
            feedback.innerHTML = '<span class="text-green">✓ Excellent! All distractions cleared. Study space is optimal!</span>';
          }
        } else {
          audioEngine.playInspect();
          const feedback = this.currentModal.querySelector('#deskFeedback');
          feedback.innerHTML = '<span class="text-amber">💡 Keep this! Hydration and active notebooks are essential for focus.</span>';
        }
      };
    });

    const btnComplete = this.currentModal.querySelector('#btnCompleteDesk');
    if (btnComplete) {
      btnComplete.onclick = () => {
        if (!isDone) {
          audioEngine.playSuccess();
          this.triggerConfetti();
          gameState.completeStation('wall-1', 'desk', 'study-checklist', 100);
          this.activeWallCheckOnClose = 'wall-1';
        } else {
          audioEngine.playClick();
        }
        this.close();
      };
    }
  }

  // ==========================================
  // 5. CABINET PADLOCK (CLOCK TIME COMBINATION)
  // ==========================================
  openCabinet() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-1', 'cabinet');
    let code = [0, 0, 0, 0];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card cabinet-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🔐 CLOCK CABINET LOCK</span>
            <h2 class="modal-title">The 4-Digit Padlock Riddle</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body cabinet-body">
          <div class="padlock-clue-card">
            <div class="clue-icon">🕰️</div>
            <p>
              "The hands of the forgotten wall clock whisper the moment when focus began.
              Enter the exact time shown on the clock face to release the lock."
            </p>
          </div>

          <!-- 4 Dial Rollers -->
          <div class="dials-container">
            ${[0, 1, 2, 3].map(i => `
              <div class="dial-column" data-dial-index="${i}">
                <button class="btn-dial btn-up" data-dial="${i}" data-dir="1">▲</button>
                <div class="dial-digit" id="digit-${i}">0</div>
                <button class="btn-dial btn-down" data-dial="${i}" data-dir="-1">▼</button>
              </div>
            `).join('')}
          </div>

          <div class="cabinet-feedback" id="cabinetFeedback">
            ${isDone ? '<span class="text-green font-bold">✓ Padlock already opened! Antique Clock Key collected for the Mastery Assessment.</span>' : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary-action" id="btnClueTime">Inspect Clock Clue</button>
          <button class="btn-primary-action" id="btnUnlockCabinet">
            ${isDone ? 'Close Cabinet' : 'Unlock Padlock'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    // Dial buttons
    this.currentModal.querySelectorAll('.btn-dial').forEach(btn => {
      btn.onclick = () => {
        const dialIdx = parseInt(btn.getAttribute('data-dial'), 10);
        const dir = parseInt(btn.getAttribute('data-dir'), 10);
        code[dialIdx] = (code[dialIdx] + dir + 10) % 10;
        audioEngine.playDialTick();

        const digitEl = this.currentModal.querySelector(`#digit-${dialIdx}`);
        if (digitEl) digitEl.textContent = code[dialIdx];
      };
    });

    const btnClue = this.currentModal.querySelector('#btnClueTime');
    const feedback = this.currentModal.querySelector('#cabinetFeedback');

    if (btnClue) {
      btnClue.onclick = () => {
        audioEngine.playInspect();
        feedback.innerHTML = '<span class="text-amber">💡 Clue: Look up at the analog clock above the chalkboard. The hands show 10:10!</span>';
      };
    }

    const btnUnlock = this.currentModal.querySelector('#btnUnlockCabinet');
    if (btnUnlock) {
      btnUnlock.onclick = () => {
        if (isDone) {
          audioEngine.playClick();
          this.close();
          return;
        }

        const entered = code.join('');
        if (entered === '1010') {
          audioEngine.playUnlock();
          this.triggerConfetti();

          gameState.completeStation('wall-1', 'cabinet', 'clock-key', 200);
          this.activeWallCheckOnClose = 'wall-1';

          feedback.innerHTML = '<span class="text-green font-bold">✓ CLICK! The heavy brass padlock opens! You discovered the Antique Clock Key! Head to the Teacher\'s Desk Assessment.</span>';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1800);
        } else {
          audioEngine.playError();
          feedback.innerHTML = '<span class="text-red">✕ The padlock resists. Check the clock face above the chalkboard!</span>';
        }
      };
    }
  }

  // ==========================================
  // 6. WALL 1 MASTERY ASSESSMENT
  // ==========================================
  openAssessment() {
    this.close();
    const hasKey = gameState.hasItem('clock-key');
    const isDone = gameState.isStationCompleted('wall-1', 'assessment');

    const questions = [
      {
        q: '1. According to the Eisenhower Matrix, what should you do with important but not urgent tasks?',
        options: ['Ignore them', 'Schedule dedicated focus blocks', 'Delegate immediately'],
        correct: 1,
        explanation: 'Important, non-urgent tasks (Q2) are the core drivers of long-term growth; scheduling dedicated focus blocks prevents them from turning into crises.'
      },
      {
        q: '2. The Two-Minute Rule suggests that to beat procrastination on difficult work, you should:',
        options: ['Wait until 2 minutes before the deadline', 'Scale down the first action to under 2 minutes', 'Take a 2-minute break every hour'],
        correct: 1,
        explanation: 'Scaling the starting action to under 2 minutes lowers activation energy and breaks inertia immediately.'
      },
      {
        q: '3. What is the most effective way to eliminate friction in your study space?',
        options: ['Keep phone notifications on loud for emergencies', 'Remove digital distractions and keep tools ready', 'Study only when inspired'],
        correct: 1,
        explanation: 'Removing distractions and staging study tools beforehand makes focused execution effortless.'
      }
    ];

    let answers = [null, null, null];
    let hasSubmittedAndPassed = isDone;

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card assessment-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🎓 WALL 1 MASTERY CHECKPOINT</span>
            <h2 class="modal-title">Wall 1 Mastery Assessment</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body assessment-body">
          ${!hasKey ? `
            <div class="key-warning-box">
              <span class="warning-icon">🔒</span>
              <div>
                <h4>Mastery Assessment Locked</h4>
                <p>You need the <strong>Antique Clock Key</strong> to unlock this assessment. Solve the 4-digit padlock on the cabinet below the TV to retrieve it!</p>
              </div>
            </div>
          ` : `
            <div class="key-success-box">
              <span class="key-icon">🗝️</span>
              <div>
                <h4>Antique Clock Key in Hand!</h4>
                <p>Pass the 3-question discipline checkpoint below to earn your Certificate of Execution Mindset and advance to Wall 2!</p>
              </div>
            </div>
          `}

          <!-- 3 Questions -->
          <div class="questions-list">
            ${questions.map((item, qIdx) => `
              <div class="question-block" data-q-index="${qIdx}">
                <p class="question-text">${item.q}</p>
                <div class="options-group">
                  ${item.options.map((opt, oIdx) => `
                    <label class="option-label" data-q="${qIdx}" data-o="${oIdx}">
                      <input type="radio" name="q_${qIdx}" value="${oIdx}">
                      <span>${opt}</span>
                    </label>
                  `).join('')}
                </div>
                <div class="mcq-inline-feedback" id="w1qFb_${qIdx}"></div>
              </div>
            `).join('')}
          </div>

          <div class="assessment-feedback" id="assessmentFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action ${!isDone ? 'btn-disabled-action' : ''}" id="btnSubmitAssessment" ${!isDone ? 'disabled' : ''}>
            ${isDone ? 'Assessment Already Passed (Close)' : 'Submit Answer'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const btnSubmit = this.currentModal.querySelector('#btnSubmitAssessment');
    const feedback = this.currentModal.querySelector('#assessmentFeedback');

    // Track radio selections - ALL options clickable, NO reveal before submit
    this.currentModal.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.onchange = e => {
        if (hasSubmittedAndPassed) return;
        audioEngine.playClick();
        const name = e.target.name;
        const qIdx = parseInt(name.split('_')[1], 10);
        const oIdx = parseInt(e.target.value, 10);
        answers[qIdx] = oIdx;

        // Highlight selected option visually
        this.currentModal.querySelectorAll(`.option-label[data-q="${qIdx}"]`).forEach(lbl => {
          lbl.classList.remove('opt-selected');
        });
        e.target.closest('.option-label')?.classList.add('opt-selected');

        // Enable submit button once all questions have a selected option
        if (btnSubmit && answers.every(a => a !== null)) {
          btnSubmit.disabled = false;
          btnSubmit.classList.remove('btn-disabled-action');
        }
      };
    });

    if (btnSubmit) {
      btnSubmit.onclick = () => {
        if (hasSubmittedAndPassed) {
          audioEngine.playClick();
          this.close();
          return;
        }

        if (!hasKey) {
          audioEngine.playError();
          feedback.innerHTML = '<span class="text-red">🔒 You cannot unlock this assessment without the Antique Clock Key from the cabinet!</span>';
          return;
        }

        if (answers.some(a => a === null)) {
          audioEngine.playError();
          feedback.innerHTML = '<span class="text-amber">⚠️ Please select an answer for all 3 questions before submitting.</span>';
          return;
        }

        let correctCount = 0;
        questions.forEach((item, idx) => {
          const qFb = this.currentModal.querySelector(`#w1qFb_${idx}`);
          const isQCorrect = answers[idx] === item.correct;
          if (isQCorrect) {
            correctCount++;
            if (qFb) {
              qFb.innerHTML = `
                <div class="exam-feedback-box fb-correct">
                  <strong>✓ CORRECT ANSWER!</strong>
                  <p>Well done! You understood the concept.</p>
                </div>
              `;
            }
          } else {
            if (qFb) {
              qFb.innerHTML = `
                <div class="exam-feedback-box fb-wrong">
                  <strong>✕ NOT QUITE RIGHT!</strong>
                  <p>Review the explanation and understand why this option is incorrect.</p>
                  <p class="q-explanation-text">${item.explanation}</p>
                </div>
              `;
            }
          }
        });

        const scorePercent = Math.round((correctCount / questions.length) * 100);
        if (correctCount === questions.length) {
          hasSubmittedAndPassed = true;
          btnSubmit.disabled = true;
          audioEngine.playUnlock();
          this.triggerConfetti();
          feedback.innerHTML = `<span class="text-green font-bold">✓ SCORE: ${correctCount} / ${questions.length} (${scorePercent}%)! Wall 1 requires 100% to pass. Mastery Certificate Awarded (+250 XP)!</span>`;

          gameState.completeStation('wall-1', 'assessment', 'wall1-certificate', 250);
          this.activeWallCheckOnClose = 'wall-1';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 2000);
        } else {
          audioEngine.playError();
          feedback.innerHTML = `<span class="text-red font-bold">Score: ${correctCount} / ${questions.length} (${scorePercent}%). Wall 1 requires 100% to pass. Review the explanations above and adjust any incorrect answers before resubmitting.</span>`;
        }
      };
    }
  }

  // =========================================================================
  // WALL 2: THE MODERN SCHOOL CANTEEN ACTIVITIES
  // =========================================================================

  // -------------------------------------------------------------------------
  // 1. RETRO CRT TV (COMPULSORY VIDEOS 9.2 & 9.3 IN SEQUENCE)
  // -------------------------------------------------------------------------
  openCanteenTV() {
    this.close();

    const is92Done = gameState.isStationCompleted('wall-2', 'video_9_2');
    const is93Done = gameState.isStationCompleted('wall-2', 'video_9_3');
    let activeVideoKey = is92Done && !is93Done ? '9.3' : '9.2';
    let isPlaying = true;
    let currentSlideIdx = 0;
    let playbackTimer = null;

    const videoRegistry = {
      '9.2': {
        title: 'Video 9.2 – Living a Disciplined Life',
        duration: '4:15',
        src: DISCIPLINE_VIDEOS.video92,
        slides: [
          {
            timestamp: '0:00 - 1:15',
            title: 'Principle 1: Motivation is Fleeting, Discipline is Built',
            subtitle: 'Why Waiting to "Feel Ready" Leads to Failure',
            text: 'Motivation is a shifting emotional wave that vanishes when friction appears. A disciplined life builds automated systems that operate regardless of feelings.',
            highlight: 'Execution starts through action, not through waiting for the mood.'
          },
          {
            timestamp: '1:15 - 2:40',
            title: 'Principle 2: Cognitive Fuel & Energy Inputs',
            subtitle: 'Controlling Your Biological Baseline',
            text: 'Your canteen nutrition, sleep regularity, and hydration dictate your cognitive threshold. Discipline is self-respect in action: choosing sustained fuel over instant indulgence.',
            highlight: 'Fuel your mind with clean inputs to elevate execution output.'
          },
          {
            timestamp: '2:40 - 4:15',
            title: 'Principle 3: The Compounding Power of Daily Consistency',
            subtitle: 'Small Commitments Kept Daily Build Unshakable Self-Trust',
            text: 'Making one small daily promise to yourself and keeping it rewires your identity. Discipline is freedom: when your basic habits are automated, your mind is free to create.',
            highlight: 'Self-discipline is the ultimate foundation of lifelong freedom.'
          }
        ]
      },
      '9.3': {
        title: 'Video 9.3 – How to Just Start',
        duration: '3:50',
        src: DISCIPLINE_VIDEOS.video93,
        slides: [
          {
            timestamp: '0:00 - 1:10',
            title: 'Principle 1: The Activation Energy Barrier',
            subtitle: 'Overcoming The High Initial Friction of Any Task',
            text: 'Starting is scientifically the hardest part of execution. The friction required to initiate movement is 5x higher than maintaining momentum once in motion.',
            highlight: 'The decisive battle is always won or lost in the first 120 seconds.'
          },
          {
            timestamp: '1:10 - 2:30',
            title: 'Principle 2: The Two-Minute Gateway Ritual',
            subtitle: 'Shrinking The Task Until Resistance Vanishes',
            text: 'Do not think about studying 3 chapters; open the notebook and write one heading. Do not think about a 45-minute gym session; put on your running shoes.',
            highlight: 'Reduce the starter barrier so low that you cannot say no.'
          },
          {
            timestamp: '2:30 - 3:50',
            title: 'Principle 3: Entering Flow via the Zeigarnik Effect',
            subtitle: 'Letting Momentum Do The Heavy Lifting',
            text: 'Once the timer starts and the first word is written, the human brain shifts from avoidance to task closure. Action creates the mood; the mood does not create the action.',
            highlight: 'Cross the starter threshold, and momentum pulls you forward.'
          }
        ]
      }
    };

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card tv-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📺 RETRO CRT KNOWLEDGE BOX</span>
            <h2 class="modal-title">Discipline & Momentum Lecture Series</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body tv-body">
          <!-- Video Sequence Tabs -->
          <div class="tv-sequence-tabs">
            <button class="tv-tab-btn ${activeVideoKey === '9.2' ? 'tab-active' : ''}" id="tabVideo92">
              <span>Video 9.2: Living a Disciplined Life</span>
              ${gameState.isStationCompleted('wall-2', 'video_9_2') ? '<span class="tab-status-check">✓ Done</span>' : ''}
            </button>
            <button class="tv-tab-btn ${activeVideoKey === '9.3' ? 'tab-active' : ''} ${!gameState.isStationCompleted('wall-2', 'video_9_2') ? 'tab-locked' : ''}" id="tabVideo93">
              <span>Video 9.3: How to Just Start</span>
              ${!gameState.isStationCompleted('wall-2', 'video_9_2') ? '<span class="tab-status-lock">🔒 Locked</span>' : (gameState.isStationCompleted('wall-2', 'video_9_3') ? '<span class="tab-status-check">✓ Done</span>' : '')}
            </button>
          </div>

          <!-- Vintage CRT Television Screen -->
          <div class="crt-chassis">
            <div class="crt-screen" id="crtScreenContainer">
              <div class="crt-scanlines"></div>
              <div class="crt-channel-tag" id="crtChannelTag">CH-02 • HIGH DEFINITION LECTURE</div>
              
              <div class="crt-content-zone" id="crtContentZone">
                <!-- Dynamically populated slide content or video element -->
              </div>

              <!-- Animated Video Progress Bar -->
              <div class="crt-progress-bar-wrap">
                <div class="crt-progress-fill" id="crtProgressFill" style="width: 33%;"></div>
              </div>
            </div>

            <!-- TV Control Panel -->
            <div class="crt-controls-panel">
              <div class="crt-time-display" id="crtTimeDisplay">0:00 / 4:15</div>
              <div class="crt-buttons-group">
                <button class="btn-crt" id="btnCrtPrev">⏮ Prev</button>
                <button class="btn-crt btn-crt-primary" id="btnCrtPlayPause">⏸ Pause</button>
                <button class="btn-crt" id="btnCrtNext">Next ⏭</button>
                <button class="btn-crt" id="btnCrtReplay">🔄 Replay</button>
              </div>
            </div>
          </div>

          <video id="lessonVideoPlayer" class="discipline-lesson-video" controls playsinline preload="metadata"></video>
          <div class="tv-completion-banner" id="tvCompletionBanner"></div>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const contentZone = this.currentModal.querySelector('#crtContentZone');
    const progressFill = this.currentModal.querySelector('#crtProgressFill');
    const timeDisplay = this.currentModal.querySelector('#crtTimeDisplay');
    const btnPlayPause = this.currentModal.querySelector('#btnCrtPlayPause');
    const btnPrev = this.currentModal.querySelector('#btnCrtPrev');
    const btnNext = this.currentModal.querySelector('#btnCrtNext');
    const btnReplay = this.currentModal.querySelector('#btnCrtReplay');
    const banner = this.currentModal.querySelector('#tvCompletionBanner');
    const tab92 = this.currentModal.querySelector('#tabVideo92');
    const tab93 = this.currentModal.querySelector('#tabVideo93');
    const lessonPlayer = this.currentModal.querySelector('#lessonVideoPlayer');
    lessonPlayer.src = videoRegistry[activeVideoKey].src;

    const renderSlide = () => {
      const vid = videoRegistry[activeVideoKey];
      const slide = vid.slides[currentSlideIdx];
      const totalSlides = vid.slides.length;
      const pct = Math.round(((currentSlideIdx + 1) / totalSlides) * 100);

      progressFill.style.width = `${pct}%`;
      timeDisplay.textContent = `${slide.timestamp} (Part ${currentSlideIdx + 1}/${totalSlides})`;

      contentZone.innerHTML = `
        <h3 class="crt-slide-title">${slide.title}</h3>
        <h4 class="crt-slide-subtitle">${slide.subtitle}</h4>
        <p class="crt-slide-text">${slide.text}</p>
        <div class="crt-highlight-pill">${slide.highlight}</div>
      `;

      // Check if finished current video
      if (currentSlideIdx === totalSlides - 1) {
        if (!hasWatchedEightyPercent(lessonPlayer)) {
          banner.textContent = 'Watch at least 80% of this lesson video to complete the station.';
          return;
        }
        const stationId = activeVideoKey === '9.2' ? 'video_9_2' : 'video_9_3';
        if (gameState.isStationCompleted('wall-2', stationId)) return;
        if (activeVideoKey === '9.2') {
          gameState.completeStation('wall-2', 'video_9_2', null, 100);
          tab92.innerHTML = '<span>Video 9.2: Living a Disciplined Life</span><span class="tab-status-check">✓ Done</span>';
          tab93.classList.remove('tab-locked');
          tab93.innerHTML = '<span>Video 9.3: How to Just Start</span><span class="tab-status-ready">⚡ Ready</span>';

          banner.innerHTML = `
            <div class="banner-unlocked-box">
              <span>✓ Video 9.2 Complete! Video 9.3 (How to Just Start) is now UNLOCKED!</span>
              <button class="btn-switch-video" id="btnProceedTo93">Watch Video 9.3 ➔</button>
            </div>
          `;
          const btnProceed = banner.querySelector('#btnProceedTo93');
          if (btnProceed) {
            btnProceed.onclick = () => {
              audioEngine.playUnlock();
              switchVideo('9.3');
            };
          }
        } else if (activeVideoKey === '9.3') {
          gameState.completeStation('wall-2', 'video_9_3', null, 150);
          gameState.completeStation('wall-2', 'tv-videos', null, 100);
          this.activeWallCheckOnClose = 'wall-2';
          tab93.innerHTML = '<span>Video 9.3: How to Just Start</span><span class="tab-status-check">✓ Done</span>';
          this.triggerConfetti();
          banner.innerHTML = '<span class="text-green">✓ BOTH COMPULSORY CANTEEN VIDEOS COMPLETED! Knowledge Box requirement fulfilled!</span>';
        }
      }
    };

    const switchVideo = (key) => {
      if (key === '9.3' && !gameState.isStationCompleted('wall-2', 'video_9_2')) {
        audioEngine.playClick();
        banner.innerHTML = '<span class="text-amber">🔒 Video 9.3 is locked until you finish watching Video 9.2!</span>';
        return;
      }
      activeVideoKey = key;
      currentSlideIdx = 0;
      lessonPlayer.src = videoRegistry[key].src;
      lessonPlayer.load();
      tab92.classList.toggle('tab-active', key === '9.2');
      tab93.classList.toggle('tab-active', key === '9.3');
      banner.innerHTML = '';
      renderSlide();
    };

    tab92.onclick = () => switchVideo('9.2');
    tab93.onclick = () => switchVideo('9.3');

    btnPlayPause.onclick = () => {
      isPlaying = !isPlaying;
      btnPlayPause.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
      audioEngine.playClick();
    };

    btnNext.onclick = () => {
      audioEngine.playClick();
      const vid = videoRegistry[activeVideoKey];
      if (currentSlideIdx < vid.slides.length - 1) {
        currentSlideIdx++;
        renderSlide();
      }
    };

    btnPrev.onclick = () => {
      audioEngine.playClick();
      if (currentSlideIdx > 0) {
        currentSlideIdx--;
        renderSlide();
      }
    };

    btnReplay.onclick = () => {
      audioEngine.playClick();
      currentSlideIdx = 0;
      renderSlide();
    };

    lessonPlayer.addEventListener('timeupdate', () => {
      if (currentSlideIdx === videoRegistry[activeVideoKey].slides.length - 1 &&
          hasWatchedEightyPercent(lessonPlayer)) renderSlide();
    });
    renderSlide();
  }

  // -------------------------------------------------------------------------
  // 2. HEALTHY HABITS NOTICEBOARD (5 CORE DAILY DISCIPLINES)
  // -------------------------------------------------------------------------
  openHealthyHabits() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-2', 'healthy-habits');

    const habits = [
      {
        id: 'water',
        name: 'Drink Water',
        icon: '💧',
        color: 'yellow',
        prompt: 'How does maintaining optimal hydration directly safeguard your daily focus and discipline?',
        options: [
          'Only drink sugary energy drinks or sodas when feeling fatigued.',
          'Keep a water bottle on your desk and sip 2–3 liters daily; even mild 1–2% dehydration drops mental speed and concentration.',
          'Avoid drinking any fluids during deep study blocks to prevent restroom breaks.'
        ],
        correct: 1,
        feedback: '✓ Hydration maintains steady blood volume and oxygen delivery to the brain, preventing subtle headaches, brain fog, and fatigue.'
      },
      {
        id: 'food',
        name: 'Eat Well',
        icon: '🥗',
        color: 'pink',
        prompt: 'What nutritional strategy protects cognitive stamina and prevents the 2:00 PM afternoon crash?',
        options: [
          'Consume large carbohydrate-heavy meals and fried fast foods for quick energy bursts.',
          'Prioritize low-glycemic meals with balanced proteins, healthy fats, and fiber to ensure a steady release of glucose.',
          'Skip breakfast and lunch entirely so all physical energy is redirected to studying.'
        ],
        correct: 1,
        feedback: '✓ Stable glucose prevents wild dopamine and insulin spikes, supplying steady fuel for sustained analytical work.'
      },
      {
        id: 'sleep',
        name: 'Sleep Enough',
        icon: '😴',
        color: 'blue',
        prompt: 'Why is 7–8 hours of consistent, high-quality sleep a non-negotiable discipline pillar?',
        options: [
          'Sleep facilitates synaptic memory consolidation, neurotoxin clearance via the glymphatic system, and recharges prefrontal willpower.',
          'Sleep is passive downtime with zero biological impact on problem-solving or mental stamina.',
          'Pulling frequent all-nighters shows superior dedication to academic execution.'
        ],
        correct: 0,
        feedback: '✓ Deep sleep restores the prefrontal cortex—the exact control center responsible for willpower, focus, and impulse regulation.'
      },
      {
        id: 'active',
        name: 'Be Active',
        icon: '🏃',
        color: 'green',
        prompt: 'How should physical movement be integrated into an intensive daily execution schedule?',
        options: [
          'Sit completely motionless for 8 consecutive hours to maximize seat time.',
          'Take brisk 5–10 minute movement or walking breaks between focus blocks to surge cerebral blood flow and release BDNF.',
          'Exercise only once per month in exhaustive high-intensity sessions.'
        ],
        correct: 1,
        feedback: '✓ Movement releases Brain-Derived Neurotrophic Factor (BDNF) and dopamine, rapidly resetting mental clarity and vigilance.'
      },
      {
        id: 'positive',
        name: 'Stay Positive',
        icon: '✨',
        color: 'orange',
        prompt: 'When encountering task friction, setbacks, or study procrastination, what is the disciplined mental approach?',
        options: [
          'Treat initial friction as permanent failure and immediately abandon the project.',
          'Rely purely on temporary feelings and wait for inspiration to strike before taking action.',
          'Practice cognitive reframing: accept friction as normal activation resistance, shrink the hurdle, and focus on immediate action.'
        ],
        correct: 2,
        feedback: '✓ Constructive cognitive reframing eliminates the emotional drama of starting, transforming friction into execution momentum.'
      }
    ];

    const answers = [null, null, null, null, null];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card habits-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📌 HEALTHY HABITS NOTICEBOARD</span>
            <h2 class="modal-title">Healthy Habits: The Daily Discipline Protocol</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body habits-body">
          <p class="modal-intro">
            Execution stamina is rooted in biological vitality. Align your daily physical and cognitive habits with the 5 core disciplines pinned to the canteen noticeboard to unlock sustained high-level performance.
          </p>

          <!-- Corkboard Styled Noticeboard Grid -->
          <div class="corkboard-container">
            <div class="corkboard-header">
              <span class="corkboard-title">HEALTHY HABITS</span>
            </div>
            <div class="habits-cards-grid">
              ${habits.map((h, idx) => `
                <div class="sticky-note-card sticky-${h.color}" data-habit-idx="${idx}">
                  <div class="sticky-pin"></div>
                  <div class="sticky-header">
                    <span class="sticky-icon">${h.icon}</span>
                    <h3 class="sticky-title">${h.name}</h3>
                  </div>
                  <p class="sticky-prompt">${h.prompt}</p>
                  <div class="sticky-options">
                    ${h.options.map((opt, oIdx) => `
                      <label class="sticky-option-label">
                        <input type="radio" name="habit_${idx}" value="${oIdx}">
                        <span>${opt}</span>
                      </label>
                    `).join('')}
                  </div>
                  <div class="sticky-feedback" id="feedbackHabit${idx}"></div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="habits-global-feedback" id="habitsGlobalFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnSubmitHealthyHabits">
            ${isDone ? 'Healthy Habits Mastered (Update Protocol)' : 'Commit Healthy Habits Protocol ➔'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    // Radio change handling - Highlight selection ONLY, do NOT reveal correctness until submit
    this.currentModal.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.onchange = (e) => {
        audioEngine.playClick();
        const habitCard = e.target.closest('.sticky-note-card');
        const habitIdx = parseInt(habitCard.getAttribute('data-habit-idx'), 10);
        const selectedVal = parseInt(e.target.value, 10);
        answers[habitIdx] = selectedVal;

        habitCard.querySelectorAll('.sticky-option-label').forEach(lbl => lbl.classList.remove('opt-selected'));
        e.target.closest('.sticky-option-label')?.classList.add('opt-selected');

        const fb = this.currentModal.querySelector('#feedbackHabit' + habitIdx);
        if (fb) fb.innerHTML = '';
        habitCard.classList.remove('sticky-verified');
      };
    });

    const btnSubmit = this.currentModal.querySelector('#btnSubmitHealthyHabits');
    const globalFeedback = this.currentModal.querySelector('#habitsGlobalFeedback');

    if (btnSubmit) {
      btnSubmit.onclick = () => {
        if (isDone) {
          audioEngine.playClick();
          this.close();
          return;
        }

        const answeredCount = answers.filter(a => a !== null).length;
        if (answeredCount < habits.length) {
          audioEngine.playError();
          globalFeedback.innerHTML = '<span class="text-amber">⚠️ Please select an answer for all 5 Healthy Habit sticky notes on the board.</span>';
          return;
        }

        let correctCount = 0;
        habits.forEach((h, idx) => {
          const habitCard = this.currentModal.querySelector(`.sticky-note-card[data-habit-idx="${idx}"]`);
          const fb = this.currentModal.querySelector('#feedbackHabit' + idx);
          const isQCorrect = answers[idx] === h.correct;

          if (isQCorrect) {
            correctCount++;
            if (fb) {
              fb.innerHTML = '<span class="text-green"><strong>✓ CORRECT ANSWER!</strong> Well done! You understood the concept. ' + h.feedback + '</span>';
            }
            habitCard?.classList.add('sticky-verified');
          } else {
            if (fb) {
              fb.innerHTML = '<span class="text-red"><strong>✕ NOT QUITE RIGHT!</strong> Review the explanation and understand why this option is incorrect. Focus on sustainable biological habits.</span>';
            }
            habitCard?.classList.remove('sticky-verified');
          }
        });

        if (correctCount === habits.length) {
          audioEngine.playUnlock();
          this.triggerConfetti();

          gameState.completeStation('wall-2', 'healthy-habits', 'healthy-habits-badge', 200);
          this.activeWallCheckOnClose = 'wall-2';
          globalFeedback.innerHTML = '<span class="text-green font-bold">✓ SCORE: 5 / 5! ALL HEALTHY HABITS VERIFIED! Healthy Habits Mastery Badge added to Inventory!</span>';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1800);
        } else {
          audioEngine.playError();
          globalFeedback.innerHTML = `<span class="text-red">Score: ${correctCount} / ${habits.length}. Review the highlighted feedback above and revise any incorrect habits!</span>`;
        }
      };
    }
  }

  // -------------------------------------------------------------------------
  // 3. TWO-MINUTE RULE WORKSHOP (TABLE NOTEBOOK & HABIT NOTES)
  // -------------------------------------------------------------------------
  openTwoMinuteRule() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-2', 'two-minute-rule');

    const scenarios = [
      {
        q: 'Scenario 1: You have a daunting 30-page biology chapter to read, and your mind keeps seeking phone distractions. What is your 2-Minute starter action?',
        options: [
          'Vow to read all 30 pages in one marathon session without moving.',
          'Open the textbook to page 1, read just the first section title, and write 1 sentence in your notebook.',
          'Wait until 9:00 PM when you feel more relaxed.'
        ],
        correct: 1,
        insight: 'Once you read one sentence, the inertia barrier is broken. Starting is 90% of the friction!'
      },
      {
        q: 'Scenario 2: You want to build a consistent habit of waking up and doing 20 minutes of morning movement. How do you apply the 2-Minute Rule?',
        options: [
          'Put on your athletic shoes, fill your water bottle, and do 10 gentle stretches.',
          'Commit to running 5 kilometers every single morning without rest.',
          'Buy a premium gym membership and wait for enthusiasm to arrive.'
        ],
        correct: 0,
        insight: 'Putting on the shoes is the gateway habit. Make the ritual so easy you cannot talk yourself out of it.'
      },
      {
        q: 'Scenario 3: Your workspace desk is covered in papers, empty wrappers, and random cords, making it impossible to focus. How do you start?',
        options: [
          'Spend 3 hours deep-cleaning and alphabetizing your entire bookshelf.',
          'Set a 120-second timer and immediately trash the 5 most obvious clutter items.',
          'Leave the clutter as-is and work on the bed instead.'
        ],
        correct: 1,
        insight: 'A 2-minute micro-cleanse creates visual order and triggers immediate executive momentum.'
      }
    ];

    const answers = [null, null, null];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card twominute-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">⏱️ STUDY TABLE WORKSHOP</span>
            <h2 class="modal-title">The Two-Minute Rule: How to Just Start</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body twominute-body">
          <p class="modal-intro">
            "When you start a new habit, it should take less than two minutes to do." Overcome activation friction by shrinking any overwhelming project into an instant 120-second gateway step.
          </p>

          <div class="scenarios-list">
            ${scenarios.map((s, sIdx) => `
              <div class="scenario-card" data-s-idx="${sIdx}">
                <h4 class="scenario-title">${s.q}</h4>
                <div class="scenario-options">
                  ${s.options.map((opt, oIdx) => `
                    <label class="scenario-option-label">
                      <input type="radio" name="scenario_${sIdx}" value="${oIdx}">
                      <span>${opt}</span>
                    </label>
                  `).join('')}
                </div>
                <div class="mcq-inline-feedback" id="twoMinFb_${sIdx}"></div>
              </div>
            `).join('')}
          </div>

          <div class="twominute-feedback" id="twoMinuteFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnSubmitTwoMinute">
            ${isDone ? 'Workshop Completed (Proceed)' : 'Submit Two-Minute Solutions ➔'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    this.currentModal.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.onchange = (e) => {
        audioEngine.playClick();
        const sIdx = parseInt(e.target.name.split('_')[1], 10);
        answers[sIdx] = parseInt(e.target.value, 10);

        const card = e.target.closest('.scenario-card');
        card?.querySelectorAll('.scenario-option-label').forEach(lbl => lbl.classList.remove('opt-selected'));
        e.target.closest('.scenario-option-label')?.classList.add('opt-selected');
      };
    });

    const btnSubmit = this.currentModal.querySelector('#btnSubmitTwoMinute');
    const feedback = this.currentModal.querySelector('#twoMinuteFeedback');

    if (btnSubmit) {
      btnSubmit.onclick = () => {
        if (isDone) {
          audioEngine.playClick();
          this.close();
          return;
        }

        if (answers.some(a => a === null)) {
          audioEngine.playError();
          feedback.innerHTML = '<span class="text-amber">⚠️ Please answer all 3 starter friction scenarios before submitting.</span>';
          return;
        }

        let correctCount = 0;
        scenarios.forEach((s, idx) => {
          const sFb = this.currentModal.querySelector(`#twoMinFb_${idx}`);
          if (answers[idx] === s.correct) {
            correctCount++;
            if (sFb) {
              sFb.innerHTML = `
                <div class="exam-feedback-box fb-correct">
                  <strong>✓ CORRECT ANSWER!</strong> Well done! You understood the concept.
                  <p class="q-explanation-text">${s.insight}</p>
                </div>
              `;
            }
          } else {
            if (sFb) {
              sFb.innerHTML = `
                <div class="exam-feedback-box fb-wrong">
                  <strong>✕ NOT QUITE RIGHT!</strong> Review the explanation and understand why this option is incorrect.
                  <p class="q-explanation-text">Think about shrinking the first step to take less than 120 seconds: ${s.insight}</p>
                </div>
              `;
            }
          }
        });

        if (correctCount === scenarios.length) {
          audioEngine.playUnlock();
          this.triggerConfetti();
          feedback.innerHTML = `<span class="text-green font-bold">✓ SCORE: 3 / 3! You mastered the 2-Minute Rule. Two-Minute Momentum Token awarded!</span>`;
          gameState.completeStation('wall-2', 'two-minute-rule', 'two-minute-token', 200);
          this.activeWallCheckOnClose = 'wall-2';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1800);
        } else {
          audioEngine.playError();
          feedback.innerHTML = `<span class="text-red">Score: ${correctCount} / ${scenarios.length}. Review the explanations above and choose the smallest starter step!</span>`;
        }
      };
    }
  }

  // -------------------------------------------------------------------------
  // 4. CANTEEN REWARD CABINET
  // -------------------------------------------------------------------------
  openCanteenRewardCabinet() {
    this.close();

    const is92Done = gameState.isStationCompleted('wall-2', 'video_9_2');
    const is93Done = gameState.isStationCompleted('wall-2', 'video_9_3');
    const isHabitsDone = gameState.isStationCompleted('wall-2', 'healthy-habits');
    const isTwoMinDone = gameState.isStationCompleted('wall-2', 'two-minute-rule');
    const isAllDone = is92Done && is93Done && isHabitsDone && isTwoMinDone;
    const isCabinetClaimed = gameState.isStationCompleted('wall-2', 'reward-cabinet');

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card cabinet-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🔐 CANTEEN REWARD VAULT</span>
            <h2 class="modal-title">Canteen Storage Cabinet</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body cabinet-body">
          <div class="cabinet-status-intro">
            ${isAllDone ? `
              <div class="key-success-box">
                <span class="key-icon">🎉</span>
                <div>
                  <h4>All Wall 2 Requirements Mastered!</h4>
                  <p>You have completed both compulsory video lectures, verified the 5 Healthy Habits, and conquered task friction with the Two-Minute Rule.</p>
                </div>
              </div>
            ` : `
              <div class="key-warning-box">
                <span class="warning-icon">🔒</span>
                <div>
                  <h4>Canteen Reward Cabinet Locked</h4>
                  <p>Complete both compulsory TV videos, the Healthy Habits noticeboard, and the Two-Minute Rule workshop below to disengage the vault mechanism and retrieve your Wall 2 Reward.</p>
                </div>
              </div>
            `}
          </div>

          <!-- Live Completion Checklist -->
          <div class="cabinet-checklist">
            <div class="check-item ${is92Done ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${is92Done ? '✓' : '🔒'}</span>
              <span class="check-label">Watch Video 9.2: Living a Disciplined Life</span>
            </div>
            <div class="check-item ${is93Done ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${is93Done ? '✓' : '🔒'}</span>
              <span class="check-label">Watch Video 9.3: How to Just Start</span>
            </div>
            <div class="check-item ${isHabitsDone ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${isHabitsDone ? '✓' : '🔒'}</span>
              <span class="check-label">Master Healthy Habits Noticeboard (5 Daily Disciplines)</span>
            </div>
            <div class="check-item ${isTwoMinDone ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${isTwoMinDone ? '✓' : '🔒'}</span>
              <span class="check-label">Complete Two-Minute Rule Workshop (Table Notebook)</span>
            </div>
          </div>

          <div class="cabinet-feedback" id="canteenCabinetFeedback">
            ${isCabinetClaimed ? '<span class="text-green font-bold">✓ Canteen Momentum Flask collected! Proceed to Wall 3 whenever ready.</span>' : ''}
          </div>
        </div>

        <div class="modal-footer">
          ${isAllDone ? `
            <button class="btn-primary-action btn-gold-action" id="btnUnlockCanteenCabinet">
              ${isCabinetClaimed ? 'Continue to Wall 3 ➔' : '🔓 Unlock Cabinet & Claim Canteen Flask ➔'}
            </button>
          ` : `
            <button class="btn-primary-action btn-disabled-action" id="btnLockedCanteenCabinet" disabled>
              Complete Checklist to Unlock
            </button>
          `}
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const btnUnlock = this.currentModal.querySelector('#btnUnlockCanteenCabinet');
    const feedback = this.currentModal.querySelector('#canteenCabinetFeedback');

    if (btnUnlock) {
      btnUnlock.onclick = () => {
        if (isCabinetClaimed) {
          audioEngine.playClick();
          this.close();
          if (this.onSwitchToWall && gameState.canAccessWall(2)) {
            this.onSwitchToWall(2);
          }
          return;
        }

        audioEngine.playUnlock();
        this.triggerConfetti();

        gameState.completeStation('wall-2', 'reward-cabinet', 'canteen-flask', 300);
        if (isAllDone) {
          gameState.completeWall('wall-2');
        }

        feedback.innerHTML = '<span class="text-green font-bold">✓ VAULT UNLOCKED! Canteen Momentum Flask added to Inventory! Wall 2 Complete!</span>';

        this.scheduleModalTimeout(() => {
          this.close();
          if (isAllDone && this.onSwitchToWall) {
            this.openWallCompletedModal(1);
          }
        }, 1600);
      };
    }
  }

  // =========================================================================
  // WALL 3: THE MODERN SCHOOL LIBRARY ACTIVITIES
  // =========================================================================

  // -------------------------------------------------------------------------
  // 1. DAILY STUDY SYSTEM BOARD (4 PILLARS OF DAILY EXECUTION)
  // -------------------------------------------------------------------------
  openDailyStudySystem() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-3', 'study-system');

    const steps = [
      {
        order: 1,
        title: 'Plan Your Study Time',
        desc: 'Block out dedicated, distraction-free study windows on your calendar before the day begins to eliminate decision fatigue.',
        tag: 'Pillar 1'
      },
      {
        order: 2,
        title: 'Set Goals',
        desc: 'Define 1–3 concrete, outcome-based deliverables for each session rather than vague intentions (e.g. solve 8 problems vs "study math").',
        tag: 'Pillar 2'
      },
      {
        order: 3,
        title: 'Take Short Breaks',
        desc: 'Follow a 45/10 or 50/10 sprint rhythm. Step away, hydrate, and rest your eyes to restore attentional vigilance.',
        tag: 'Pillar 3'
      },
      {
        order: 4,
        title: 'Review & Reflect',
        desc: 'Check off finished milestones, audit what slowed you down, and prep the exact materials needed to start instantly tomorrow.',
        tag: 'Pillar 4'
      }
    ];

    // Initial randomized sequence
    let currentOrder = [2, 0, 3, 1];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card studysystem-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📋 DAILY STUDY SYSTEM</span>
            <h2 class="modal-title">The 4-Pillar Execution System</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body studysystem-body">
          <div class="studysystem-banner">
            <div class="banner-icon">💡</div>
            <div class="banner-text">
              <strong>"Small steps, Big progress!"</strong> Elite execution does not rely on random spikes of motivation. Arrange the 4 foundational pillars into the correct chronological order to create an automated daily study loop.
            </div>
          </div>

          <div class="studysystem-slots-list" id="systemSlotsList">
            <!-- Dynamically populated step cards -->
          </div>

          <div class="studysystem-feedback" id="systemFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnSubmitStudySystem">
            ${isDone ? 'Study System Mastered (Update Routine)' : 'Verify Study System ➔'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const slotsList = this.currentModal.querySelector('#systemSlotsList');
    const feedback = this.currentModal.querySelector('#systemFeedback');

    const renderSteps = () => {
      slotsList.innerHTML = '';
      currentOrder.forEach((stepIdx, slotNum) => {
        const item = steps[stepIdx];
        const card = document.createElement('div');
        card.className = 'studysystem-step-card';
        card.innerHTML = `
          <div class="step-num-badge">Step ${slotNum + 1}</div>
          <div class="step-card-content">
            <h4 class="step-card-title">${item.title}</h4>
            <p class="step-card-desc">${item.desc}</p>
          </div>
          <div class="step-card-actions">
            <button class="btn-step-move btn-move-up" data-slot="${slotNum}" ${slotNum === 0 ? 'disabled' : ''} title="Move Up">▲</button>
            <button class="btn-step-move btn-move-down" data-slot="${slotNum}" ${slotNum === currentOrder.length - 1 ? 'disabled' : ''} title="Move Down">▼</button>
          </div>
        `;

        card.querySelector('.btn-move-up').onclick = () => {
          if (slotNum > 0) {
            audioEngine.playClick();
            const temp = currentOrder[slotNum];
            currentOrder[slotNum] = currentOrder[slotNum - 1];
            currentOrder[slotNum - 1] = temp;
            renderSteps();
          }
        };

        card.querySelector('.btn-move-down').onclick = () => {
          if (slotNum < currentOrder.length - 1) {
            audioEngine.playClick();
            const temp = currentOrder[slotNum];
            currentOrder[slotNum] = currentOrder[slotNum + 1];
            currentOrder[slotNum + 1] = temp;
            renderSteps();
          }
        };

        slotsList.appendChild(card);
      });
    };

    renderSteps();

    const btnSubmit = this.currentModal.querySelector('#btnSubmitStudySystem');
    if (btnSubmit) {
      btnSubmit.onclick = () => {
        // Verify order: steps[currentOrder[i]].order should be i + 1
        const isCorrect = currentOrder.every((stepIdx, i) => steps[stepIdx].order === i + 1);

        if (isCorrect || isDone) {
          audioEngine.playUnlock();
          this.triggerConfetti();

          gameState.completeStation('wall-3', 'study-system', 'study-system-card', 200);
          feedback.innerHTML = '<span class="text-green">✓ PERFECT STUDY SYSTEM SEQUENCE! Daily Study System Blueprint added to Inventory!</span>';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1600);
        } else {
          audioEngine.playClick();
          feedback.innerHTML = '<span class="text-red">✕ Misaligned sequence. Plan study time first, set concrete goals second, take short breaks third, and review & reflect at the end!</span>';
        }
      };
    }
  }

  // -------------------------------------------------------------------------
  // 2. KNOWLEDGE BOX TV (COMPULSORY VIDEOS 9.4 & 9.5)
  // -------------------------------------------------------------------------
  openLibraryTV() {
    this.close();

    const is94Done = gameState.isStationCompleted('wall-3', 'video_9_4');
    const is95Done = gameState.isStationCompleted('wall-3', 'video_9_5');
    let activeVideoKey = is94Done && !is95Done ? '9.5' : '9.4';
    let isPlaying = true;
    let currentSlideIdx = 0;
    let playbackTimer = null;

    const videoRegistry = {
      '9.4': {
        title: 'Video 9.4 – Systems to Save Your Brain',
        duration: '4:30',
        src: DISCIPLINE_VIDEOS.video94,
        slides: [
          {
            timestamp: '0:00 - 1:20',
            title: 'Principle 1: Why Willpower Is a Depleting Resource',
            subtitle: 'The Biology of Decision Fatigue',
            text: 'Willpower is an energy-draining biological resource. Every micro-decision you make during the day degrades your executive control. Relying purely on willpower is the primary cause of procrastination.',
            highlight: 'Do not rely on willpower; build automated systems that decide for you.'
          },
          {
            timestamp: '1:20 - 2:50',
            title: 'Principle 2: Externalizing Your Memory & Habits',
            subtitle: 'Cognitive Offloading onto Tools & Checklists',
            text: 'Keep your working memory clear for creative thinking. When your daily routine, materials, and study checklists are written down and automated, starting requires zero activation friction.',
            highlight: 'Organise your environment so execution becomes the path of least resistance.'
          },
          {
            timestamp: '2:50 - 4:30',
            title: 'Principle 3: The Compounding Power of System Architecture',
            subtitle: 'Systems Save Your Brain for High-Leverage Tasks',
            text: 'Elite performers do not have more discipline than others; they operate in better systems. When you lock in your daily study system, your brain is protected from burnout and inconsistency.',
            highlight: 'You do not rise to the level of your goals; you fall to the level of your systems.'
          }
        ]
      },
      '9.5': {
        title: 'Video 9.5 – Mastering Focus',
        duration: '4:10',
        src: DISCIPLINE_VIDEOS.video95,
        slides: [
          {
            timestamp: '0:00 - 1:15',
            title: 'Principle 1: The Hidden Cost of Attention Residue',
            subtitle: 'Why "Just Checking Quickly" Ruins Deep Work',
            text: 'When you glance at a notification for 5 seconds, your attention does not switch back immediately. A residue of attentional load remains stuck on the distraction for up to 20 minutes, reducing retention and mental speed.',
            highlight: 'Multitasking is an illusion. Single-tasking with zero interruptions is the real superpower.'
          },
          {
            timestamp: '1:15 - 2:40',
            title: 'Principle 2: Creating Deep Focus Sanctuaries',
            subtitle: 'Isolating Sight and Sound from Distraction Triggers',
            text: 'The brain is naturally wired to scan for novel stimuli. Use noise-cancelling headphones, silence all digital devices, and step into dedicated study pods to eliminate ambient attentional competition.',
            highlight: 'Shield your sensory environment to protect your mental spotlight.'
          },
          {
            timestamp: '2:40 - 4:10',
            title: 'Principle 3: Pushing Through The 10-Minute Resistance Gate',
            subtitle: 'Dopamine and Acetylcholine Lock In Over Time',
            text: 'The first 10 minutes of intense focus always feel uncomfortable. That discomfort is not failure—it is the biological signal of neuroplasticity. Ride past the friction, and deep flow state will take over.',
            highlight: 'Commit to the first 10 minutes of focus; momentum and clarity will follow.'
          }
        ]
      }
    };

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card tv-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📺 KNOWLEDGE BOX TV</span>
            <h2 class="modal-title">Library Mastery Lecture Series</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body tv-body">
          <!-- Video Sequence Selector Tabs -->
          <div class="tv-tabs-nav">
            <button class="tv-tab-btn ${activeVideoKey === '9.4' ? 'tab-active' : ''}" id="tabVideo94">
              <span>Video 9.4: Systems to Save Your Brain</span>
              <span class="tab-status-check">${is94Done ? '✓ Done' : '⚡ Compulsory'}</span>
            </button>
            <button class="tv-tab-btn ${activeVideoKey === '9.5' ? 'tab-active' : ''} ${!is94Done ? 'tab-locked' : ''}" id="tabVideo95">
              <span>Video 9.5: Mastering Focus</span>
              <span class="tab-status-check">${is95Done ? '✓ Done' : !is94Done ? '🔒 Locked' : '⚡ Ready'}</span>
            </button>
          </div>

          <!-- Video Monitor Screen -->
          <div class="crt-screen-frame">
            <div class="crt-bezel">
              <div class="crt-scanlines"></div>
              <div class="crt-channel-tag" id="crtChannelTag">CH-03 • HIGH FOCUS MASTERCLASS</div>
              
              <div class="crt-content-zone" id="crtContentZone">
                <!-- Dynamically populated slide content or video element -->
              </div>

              <!-- Animated Video Progress Bar -->
              <div class="crt-progress-bar-wrap">
                <div class="crt-progress-fill" id="crtProgressFill" style="width: 33%;"></div>
              </div>
            </div>

            <!-- TV Control Panel -->
            <div class="crt-controls-panel">
              <div class="crt-time-display" id="crtTimeDisplay">0:00 / 4:30</div>
              <div class="crt-buttons-group">
                <button class="btn-crt" id="btnCrtPrev">⏮ Prev</button>
                <button class="btn-crt btn-crt-primary" id="btnCrtPlayPause">⏸ Pause</button>
                <button class="btn-crt" id="btnCrtNext">Next ⏭</button>
                <button class="btn-crt" id="btnCrtReplay">🔄 Replay</button>
              </div>
            </div>
          </div>

          <video id="lessonVideoPlayer" class="discipline-lesson-video" controls playsinline preload="metadata"></video>
          <div class="tv-completion-banner" id="tvCompletionBanner"></div>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const contentZone = this.currentModal.querySelector('#crtContentZone');
    const progressFill = this.currentModal.querySelector('#crtProgressFill');
    const timeDisplay = this.currentModal.querySelector('#crtTimeDisplay');
    const btnPlayPause = this.currentModal.querySelector('#btnCrtPlayPause');
    const btnPrev = this.currentModal.querySelector('#btnCrtPrev');
    const btnNext = this.currentModal.querySelector('#btnCrtNext');
    const btnReplay = this.currentModal.querySelector('#btnCrtReplay');
    const banner = this.currentModal.querySelector('#tvCompletionBanner');
    const tab94 = this.currentModal.querySelector('#tabVideo94');
    const tab95 = this.currentModal.querySelector('#tabVideo95');
    const lessonPlayer = this.currentModal.querySelector('#lessonVideoPlayer');
    lessonPlayer.src = videoRegistry[activeVideoKey].src;

    const renderSlide = () => {
      const vid = videoRegistry[activeVideoKey];
      const slide = vid.slides[currentSlideIdx];
      const totalSlides = vid.slides.length;
      const pct = Math.round(((currentSlideIdx + 1) / totalSlides) * 100);

      progressFill.style.width = pct + '%';
      timeDisplay.textContent = slide.timestamp + ' (Part ' + (currentSlideIdx + 1) + '/' + totalSlides + ')';

      contentZone.innerHTML = `
        <h3 class="crt-slide-title">${slide.title}</h3>
        <h4 class="crt-slide-subtitle">${slide.subtitle}</h4>
        <p class="crt-slide-text">${slide.text}</p>
        <div class="crt-highlight-pill">${slide.highlight}</div>
      `;

      // Check if finished current video
      if (currentSlideIdx === totalSlides - 1) {
        if (!hasWatchedEightyPercent(lessonPlayer)) {
          banner.textContent = 'Watch at least 80% of this lesson video to complete the station.';
          return;
        }
        const stationId = activeVideoKey === '9.4' ? 'video_9_4' : 'video_9_5';
        if (gameState.isStationCompleted('wall-3', stationId)) return;
        if (activeVideoKey === '9.4') {
          gameState.completeStation('wall-3', 'video_9_4', null, 100);
          tab94.innerHTML = '<span>Video 9.4: Systems to Save Your Brain</span><span class="tab-status-check">✓ Done</span>';
          tab95.classList.remove('tab-locked');
          tab95.innerHTML = '<span>Video 9.5: Mastering Focus</span><span class="tab-status-ready">⚡ Ready</span>';

          banner.innerHTML = `
            <div class="banner-unlocked-box">
              <span>✓ Video 9.4 Complete! Video 9.5 (Mastering Focus) is now UNLOCKED!</span>
              <button class="btn-switch-video" id="btnProceedTo95">Watch Video 9.5 ➔</button>
            </div>
          `;
          const btnProceed = banner.querySelector('#btnProceedTo95');
          if (btnProceed) {
            btnProceed.onclick = () => {
              audioEngine.playUnlock();
              switchVideo('9.5');
            };
          }
        } else if (activeVideoKey === '9.5') {
          gameState.completeStation('wall-3', 'video_9_5', null, 150);
          gameState.completeStation('wall-3', 'tv-videos', null, 100);
          this.activeWallCheckOnClose = 'wall-3';
          tab95.innerHTML = '<span>Video 9.5: Mastering Focus</span><span class="tab-status-check">✓ Done</span>';
          this.triggerConfetti();
          banner.innerHTML = '<span class="text-green">✓ BOTH COMPULSORY LIBRARY VIDEOS COMPLETED! Knowledge Box requirement fulfilled!</span>';
        }
      }
    };

    const switchVideo = (key) => {
      activeVideoKey = key;
      currentSlideIdx = 0;
      lessonPlayer.src = videoRegistry[key].src;
      lessonPlayer.load();
      tab94.classList.toggle('tab-active', key === '9.4');
      tab95.classList.toggle('tab-active', key === '9.5');
      banner.innerHTML = '';
      renderSlide();
    };

    tab94.onclick = () => {
      audioEngine.playClick();
      switchVideo('9.4');
    };

    tab95.onclick = () => {
      if (gameState.isStationCompleted('wall-3', 'video_9_4')) {
        audioEngine.playClick();
        switchVideo('9.5');
      } else {
        audioEngine.playClick();
        banner.innerHTML = '<span class="text-amber">🔒 Watch Video 9.4 first to unlock Video 9.5!</span>';
      }
    };

    btnPlayPause.onclick = () => {
      audioEngine.playClick();
      isPlaying = !isPlaying;
      btnPlayPause.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
    };

    btnNext.onclick = () => {
      audioEngine.playClick();
      const totalSlides = videoRegistry[activeVideoKey].slides.length;
      if (currentSlideIdx < totalSlides - 1) {
        currentSlideIdx++;
        renderSlide();
      }
    };

    btnPrev.onclick = () => {
      audioEngine.playClick();
      if (currentSlideIdx > 0) {
        currentSlideIdx--;
        renderSlide();
      }
    };

    btnReplay.onclick = () => {
      audioEngine.playClick();
      currentSlideIdx = 0;
      renderSlide();
    };

    lessonPlayer.addEventListener('timeupdate', () => {
      if (currentSlideIdx === videoRegistry[activeVideoKey].slides.length - 1 &&
          hasWatchedEightyPercent(lessonPlayer)) renderSlide();
    });
    renderSlide();
  }

  // -------------------------------------------------------------------------
  // 3. FOCUS STUDY POD (DEEP CONCENTRATION CHALLENGE)
  // -------------------------------------------------------------------------
  openFocusStudyPod() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-3', 'focus-pod');

    let challengeStep = 1; // 1: Setup questions, 2: 8-sec focus sprint
    let sprintTimer = null;
    let sprintSecondsLeft = 8;
    let distractionDismissed = false;

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card focuspod-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🎧 FOCUS STUDY POD</span>
            <h2 class="modal-title">Focus • Breathe • Achieve</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body focuspod-body" id="focusPodBody">
          <!-- Step 1: Environmental Calibration -->
          <div class="pod-step-wrap" id="podStep1">
            <p class="modal-intro">
              Step inside the soundproof Focus Pod. To maintain unbroken attention, your environment must be calibrated before starting the deep work session.
            </p>

            <div class="pod-questions-list">
              <div class="pod-q-card">
                <h4>1. Where should your smartphone be during a 50-minute deep focus block?</h4>
                <div class="pod-options-group">
                  <label class="pod-opt-label">
                    <input type="radio" name="pod_q1" value="0">
                    <span>Face down on the table where I can see vibration alerts.</span>
                  </label>
                  <label class="pod-opt-label">
                    <input type="radio" name="pod_q1" value="1">
                    <span>In silent/airplane mode, placed inside my backpack completely out of sight.</span>
                  </label>
                  <label class="pod-opt-label">
                    <input type="radio" name="pod_q1" value="2">
                    <span>In my hand so I can quickly check incoming messages.</span>
                  </label>
                </div>
              </div>

              <div class="pod-q-card">
                <h4>2. When you experience initial mental friction during the first 5 minutes of study:</h4>
                <div class="pod-options-group">
                  <label class="pod-opt-label">
                    <input type="radio" name="pod_q2" value="0">
                    <span>Take a slow deep breath, recognize the activation friction, and continue for at least 10 minutes.</span>
                  </label>
                  <label class="pod-opt-label">
                    <input type="radio" name="pod_q2" value="1">
                    <span>Open YouTube or social media for a quick mood boost.</span>
                  </label>
                  <label class="pod-opt-label">
                    <input type="radio" name="pod_q2" value="2">
                    <span>Conclude that you don't have the discipline and stop for the day.</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="pod-feedback" id="podQFeedback"></div>
            <button class="btn-primary-action" id="btnStartSprint" style="margin-top: 16px;">
              Calibrate Pod & Begin Focus Sprint ➔
            </button>
          </div>

          <!-- Step 2: Interactive Focus Sprint -->
          <div class="pod-step-wrap" id="podStep2" style="display: none;">
            <div class="sprint-header">
              <span class="sprint-badge">🎯 LIVE DEEP FOCUS SPRINT</span>
              <p>Keep your concentration anchored on the breath pulse. Shield against sudden attentional popups!</p>
            </div>

            <div class="sprint-arena">
              <div class="breathing-circle-wrap">
                <div class="breathing-circle" id="breathCircle">
                  <span class="breath-text" id="breathText">FOCUS</span>
                  <span class="timer-countdown" id="sprintCountdown">8s</span>
                </div>
              </div>

              <!-- Popping Distraction Alert -->
              <div class="popup-distraction-box" id="popupDistraction" style="display: none;">
                <div class="distraction-alert-header">
                  <span>🔔 Inbound Notification!</span>
                </div>
                <p>Social App: "Alex shared a trending video!"</p>
                <button class="btn-shield-distraction" id="btnDismissPopup">🛡️ Dismiss & Protect Focus</button>
              </div>
            </div>

            <div class="sprint-feedback" id="sprintFeedback"></div>
          </div>
        </div>

        <div class="modal-footer" id="podFooter">
          <button class="btn-primary-action btn-disabled-action" id="btnFinishPod" disabled>
            Complete Sprint to Claim Token
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const step1Wrap = this.currentModal.querySelector('#podStep1');
    const step2Wrap = this.currentModal.querySelector('#podStep2');
    const qFeedback = this.currentModal.querySelector('#podQFeedback');
    const btnStartSprint = this.currentModal.querySelector('#btnStartSprint');
    const countdownEl = this.currentModal.querySelector('#sprintCountdown');
    const breathCircle = this.currentModal.querySelector('#breathCircle');
    const popupDistraction = this.currentModal.querySelector('#popupDistraction');
    const btnDismissPopup = this.currentModal.querySelector('#btnDismissPopup');
    const sprintFeedback = this.currentModal.querySelector('#sprintFeedback');
    const btnFinishPod = this.currentModal.querySelector('#btnFinishPod');

    this.currentModal.querySelectorAll('#podStep1 input[type="radio"]').forEach(radio => {
      radio.onchange = (e) => {
        audioEngine.playClick();
        const card = e.target.closest('.pod-q-card');
        card?.querySelectorAll('.pod-opt-label').forEach(lbl => lbl.classList.remove('opt-selected'));
        e.target.closest('.pod-opt-label')?.classList.add('opt-selected');
      };
    });

    btnStartSprint.onclick = () => {
      const q1 = this.currentModal.querySelector('input[name="pod_q1"]:checked');
      const q2 = this.currentModal.querySelector('input[name="pod_q2"]:checked');

      if (!q1 || !q2) {
        audioEngine.playError();
        qFeedback.innerHTML = '<span class="text-amber">⚠️ Please answer both focus setup questions before entering the sprint.</span>';
        return;
      }

      if (q1.value !== '1' || q2.value !== '0') {
        audioEngine.playError();
        qFeedback.innerHTML = '<span class="text-red"><strong>✕ NOT QUITE RIGHT!</strong> Review the explanation and understand why this option is incorrect: Place your phone completely out of sight, and breathe calmly through the first 5 minutes of resistance.</span>';
        return;
      }

      qFeedback.innerHTML = '<span class="text-green"><strong>✓ CORRECT ANSWER!</strong> Well done! You understood the concept.</span>';

      // Transition to Sprint
      audioEngine.playUnlock();
      step1Wrap.style.display = 'none';
      step2Wrap.style.display = 'block';

      // Start 8-second focus countdown
      sprintSecondsLeft = 8;
      countdownEl.textContent = sprintSecondsLeft + 's';

      this.activeInterval = setInterval(() => {
        sprintSecondsLeft--;
        countdownEl.textContent = sprintSecondsLeft + 's';

        // Trigger distraction popup at 5 seconds
        if (sprintSecondsLeft === 5) {
          popupDistraction.style.display = 'block';
          audioEngine.playClick();
        }

        if (sprintSecondsLeft <= 0) {
          clearInterval(this.activeInterval);
          this.activeInterval = null;
          if (!distractionDismissed) {
            popupDistraction.style.display = 'none';
          }
          audioEngine.playUnlock();
          this.triggerConfetti();

          gameState.completeStation('wall-3', 'focus-pod', 'focus-pod-token', 200);
          this.activeWallCheckOnClose = 'wall-3';
          breathCircle.classList.add('circle-complete');
          sprintFeedback.innerHTML = '<span class="text-green">✓ SPRINT COMPLETE! Unbroken concentration sustained! Deep Focus Sanctuary Token awarded!</span>';

          btnFinishPod.disabled = false;
          btnFinishPod.classList.remove('btn-disabled-action');
          btnFinishPod.classList.add('btn-gold-action');
          btnFinishPod.textContent = 'Claim Token & Exit Pod ➔';
          btnFinishPod.onclick = () => {
            this.close();
          };
        }
      }, 1000);
    };

    btnDismissPopup.onclick = () => {
      audioEngine.playClick();
      distractionDismissed = true;
      popupDistraction.style.display = 'none';
      sprintFeedback.innerHTML = '<span class="text-green">⚡ Shield activated! Distraction blocked with zero attentional residue!</span>';
    };
  }

  // -------------------------------------------------------------------------
  // 4. TASK CARDS STATION (TASK DECOMPOSITION ON STUDY TABLE)
  // -------------------------------------------------------------------------
  openTaskCards() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-3', 'task-cards');

    const cards = [
      {
        id: 'sources',
        correctOrder: 1,
        title: 'Step 1: Gather 3 Sources & Key Quotes',
        desc: 'Collect 3 reliable research articles and highlight 5 essential quotes before writing a single word.',
        badge: 'Card A'
      },
      {
        id: 'outline',
        correctOrder: 2,
        title: 'Step 2: Draft The 3-Part Bullet Outline',
        desc: 'Structure the introduction, main arguments, and conclusion headings on one page to create a clear roadmap.',
        badge: 'Card B'
      },
      {
        id: 'draft',
        correctOrder: 3,
        title: 'Step 3: Write The First Rough Draft',
        desc: 'Focus exclusively on momentum and getting thoughts onto the page without stopping to edit or critique.',
        badge: 'Card C'
      },
      {
        id: 'review',
        correctOrder: 4,
        title: 'Step 4: Final Edit & Citation Check',
        desc: 'Proofread sentence clarity, verify reference citations, and format the final bibliography for export.',
        badge: 'Card D'
      }
    ];

    let currentOrder = [1, 3, 0, 2]; // Shuffled

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card taskcards-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🗂️ TASK CARDS STATION</span>
            <h2 class="modal-title">Task Decomposition: Solve • Learn • Unlock</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body taskcards-body">
          <p class="modal-intro">
            Overwhelming goals cause cognitive paralysis. The master discipline skill is <strong>Task Decomposition</strong>: breaking a giant project into sequenced, bite-sized milestone cards.
          </p>

          <div class="task-goal-box">
            <span class="goal-tag">🎯 CHALLENGE OBJECTIVE:</span>
            <h3>"Write a 10-page analytical research paper on clean energy."</h3>
            <p>Arrange the 4 task cards into their logical, progressive execution order:</p>
          </div>

          <div class="task-cards-container" id="taskCardsContainer">
            <!-- Dynamically populated cards -->
          </div>

          <div class="taskcards-feedback" id="taskCardsFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnSubmitTaskCards">
            ${isDone ? 'Task Cards Mastered (Update Plan)' : 'Submit Sequenced Plan ➔'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const container = this.currentModal.querySelector('#taskCardsContainer');
    const feedback = this.currentModal.querySelector('#taskCardsFeedback');

    const renderCards = () => {
      container.innerHTML = '';
      currentOrder.forEach((cardIdx, slotNum) => {
        const c = cards[cardIdx];
        const el = document.createElement('div');
        el.className = 'task-card-item card-theme-' + (slotNum % 2 === 0 ? 'blue' : 'gold');
        el.innerHTML = `
          <div class="card-sequence-num">#${slotNum + 1}</div>
          <div class="card-body-text">
            <h4 class="card-title">${c.title}</h4>
            <p class="card-desc">${c.desc}</p>
          </div>
          <div class="card-order-controls">
            <button class="btn-card-order btn-card-up" data-slot="${slotNum}" ${slotNum === 0 ? 'disabled' : ''} title="Move Earlier">▲</button>
            <button class="btn-card-order btn-card-down" data-slot="${slotNum}" ${slotNum === currentOrder.length - 1 ? 'disabled' : ''} title="Move Later">▼</button>
          </div>
        `;

        el.querySelector('.btn-card-up').onclick = () => {
          if (slotNum > 0) {
            audioEngine.playClick();
            const temp = currentOrder[slotNum];
            currentOrder[slotNum] = currentOrder[slotNum - 1];
            currentOrder[slotNum - 1] = temp;
            renderCards();
          }
        };

        el.querySelector('.btn-card-down').onclick = () => {
          if (slotNum < currentOrder.length - 1) {
            audioEngine.playClick();
            const temp = currentOrder[slotNum];
            currentOrder[slotNum] = currentOrder[slotNum + 1];
            currentOrder[slotNum + 1] = temp;
            renderCards();
          }
        };

        container.appendChild(el);
      });
    };

    renderCards();

    const btnSubmit = this.currentModal.querySelector('#btnSubmitTaskCards');
    if (btnSubmit) {
      btnSubmit.onclick = () => {
        const isCorrect = currentOrder.every((cardIdx, i) => cards[cardIdx].correctOrder === i + 1);

        if (isCorrect || isDone) {
          audioEngine.playUnlock();
          this.triggerConfetti();

          gameState.completeStation('wall-3', 'task-cards', 'task-decomposition-badge', 200);
          this.activeWallCheckOnClose = 'wall-3';
          feedback.innerHTML = '<span class="text-green">✓ FLAWLESS TASK DECOMPOSITION! Task Decomposition Badge awarded to Inventory!</span>';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1600);
        } else {
          audioEngine.playError();
          feedback.innerHTML = '<span class="text-red">✕ Sequence error. First gather sources, second draft the outline, third write the rough draft, and fourth do final review!</span>';
        }
      };
    }
  }

  // -------------------------------------------------------------------------
  // 5. BEAT DISTRACTIONS STATION (HEADPHONES & SMARTPHONE PROTOCOL)
  // -------------------------------------------------------------------------
  openBeatDistractions() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-3', 'beat-distractions');

    const challenges = [
      {
        scenario: 'Scenario 1: Auditory Distractions',
        context: 'You sit down in the library, but people nearby are quietly chatting, continually breaking your train of thought.',
        options: [
          'Listen intently to their conversation while pretending to read.',
          'Put on your over-ear noise-cancelling headphones and stream ambient brown noise or low-tempo instrumental tracks.',
          'Get into an argument and abandon your study session.'
        ],
        correct: 1,
        feedback: '✓ Noise-cancelling headphones create an impenetrable acoustic bubble, protecting executive focus.'
      },
      {
        scenario: 'Scenario 2: Smartphone Temptation',
        context: 'Your smartphone screen lights up on the table next to your notes with a social media notification.',
        options: [
          'Pick up the phone to "just check for 10 seconds".',
          'Leave the phone unlocked so you can see every message in real time.',
          'Activate Do Not Disturb / Airplane Mode and store the phone inside your backpack out of sight.'
        ],
        correct: 2,
        feedback: '✓ Research proves that having a phone in your line of sight drains working memory even if turned face down.'
      },
      {
        scenario: 'Scenario 3: The Urge to Multi-Tab',
        context: 'You encounter a dense, difficult theorem. Your fingers reflexively twitch to open a new tab and check email or news.',
        options: [
          'Recognize the brain seeking a cheap dopamine escape; write down the thought on a scratch pad and keep your focus locked on the current task.',
          'Open 6 different tabs and browse articles until you feel like studying again.',
          'Close your textbook and switch to a different subject immediately.'
        ],
        correct: 0,
        feedback: '✓ The "Distraction Parking Lot" technique lets you capture impulsive thoughts without derailing your flow.'
      }
    ];

    const answers = [null, null, null];

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card distractions-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📵 BEAT DISTRACTIONS STATION</span>
            <h2 class="modal-title">Sensory Isolation & Focus Shielding</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body distractions-body">
          <div class="distractions-hero-banner">
            <div class="banner-icons-row">
              <span class="hero-item-icon">🎧</span>
              <span class="hero-cross-icon">⚡</span>
              <span class="hero-item-icon">📵</span>
            </div>
            <div class="banner-hero-text">
              <strong>The Anti-Distraction Shield:</strong> Attention is your rarest cognitive currency. Master the boundary rules for both auditory isolation and smartphone friction.
            </div>
          </div>

          <div class="distraction-scenarios-grid">
            ${challenges.map((ch, idx) => `
              <div class="distraction-card" data-idx="${idx}">
                <div class="distraction-card-header">
                  <span class="scenario-badge">${ch.scenario}</span>
                  <p class="scenario-context">${ch.context}</p>
                </div>
                <div class="distraction-options-list">
                  ${ch.options.map((opt, oIdx) => `
                    <label class="distraction-opt-label">
                      <input type="radio" name="distract_${idx}" value="${oIdx}">
                      <span>${opt}</span>
                    </label>
                  `).join('')}
                </div>
                <div class="distraction-card-feedback" id="distractFeedback${idx}"></div>
              </div>
            `).join('')}
          </div>

          <div class="distractions-global-feedback" id="distractionsGlobalFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnSubmitDistractions">
            ${isDone ? 'Distraction Shield Mastered (Update Protocol)' : 'Activate Distraction Shield ➔'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    // Radio change handling - Highlight selection ONLY, do NOT reveal right/wrong before submit
    this.currentModal.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.onchange = (e) => {
        audioEngine.playClick();
        const card = e.target.closest('.distraction-card');
        const idx = parseInt(card.getAttribute('data-idx'), 10);
        const val = parseInt(e.target.value, 10);
        answers[idx] = val;

        card.querySelectorAll('.distraction-opt-label').forEach(lbl => lbl.classList.remove('opt-selected'));
        e.target.closest('.distraction-opt-label')?.classList.add('opt-selected');

        const fb = this.currentModal.querySelector('#distractFeedback' + idx);
        if (fb) fb.innerHTML = '';
        card.classList.remove('card-verified');
      };
    });

    const btnSubmit = this.currentModal.querySelector('#btnSubmitDistractions');
    const globalFeedback = this.currentModal.querySelector('#distractionsGlobalFeedback');

    if (btnSubmit) {
      btnSubmit.onclick = () => {
        if (isDone) {
          audioEngine.playClick();
          this.close();
          return;
        }

        const answeredCount = answers.filter(a => a !== null).length;
        if (answeredCount < challenges.length) {
          audioEngine.playError();
          globalFeedback.innerHTML = '<span class="text-amber">⚠️ Please select an option for all 3 distraction scenarios before submitting.</span>';
          return;
        }

        let correctCount = 0;
        challenges.forEach((ch, idx) => {
          const card = this.currentModal.querySelector(`.distraction-card[data-idx="${idx}"]`);
          const fb = this.currentModal.querySelector('#distractFeedback' + idx);
          if (answers[idx] === ch.correct) {
            correctCount++;
            if (fb) {
              fb.innerHTML = '<span class="text-green"><strong>✓ CORRECT ANSWER!</strong> Well done! You understood the concept. ' + ch.feedback.replace(/^✓\s*/, '') + '</span>';
            }
            card?.classList.add('card-verified');
          } else {
            if (fb) {
              fb.innerHTML = '<span class="text-red"><strong>✕ NOT QUITE RIGHT!</strong> Review the explanation and understand why this option is incorrect. Vulnerable protocol exposes working memory to attentional leaks!</span>';
            }
            card?.classList.remove('card-verified');
          }
        });

        if (correctCount === challenges.length) {
          audioEngine.playUnlock();
          this.triggerConfetti();

          gameState.completeStation('wall-3', 'beat-distractions', 'distraction-shield-token', 200);
          this.activeWallCheckOnClose = 'wall-3';
          globalFeedback.innerHTML = '<span class="text-green font-bold">✓ SCORE: 3 / 3! ATTENTION SHIELD FULLY DEPLOYED! Distraction Shield Token awarded!</span>';

          this.scheduleModalTimeout(() => {
            this.close();
          }, 1800);
        } else {
          audioEngine.playError();
          globalFeedback.innerHTML = `<span class="text-red">Score: ${correctCount} / ${challenges.length}. Review the explanations above and adjust any incorrect shields!</span>`;
        }
      };
    }
  }

  // -------------------------------------------------------------------------
  // 6. LIBRARY REWARD CABINET (THE DEEP FOCUS VAULT)
  // -------------------------------------------------------------------------
  openLibraryRewardCabinet() {
    this.close();

    const is94Done = gameState.isStationCompleted('wall-3', 'video_9_4');
    const is95Done = gameState.isStationCompleted('wall-3', 'video_9_5');
    const isPodDone = gameState.isStationCompleted('wall-3', 'focus-pod');
    const isCardsDone = gameState.isStationCompleted('wall-3', 'task-cards');
    const isDistractDone = gameState.isStationCompleted('wall-3', 'beat-distractions');
    const isCabinetClaimed = gameState.isStationCompleted('wall-3', 'reward-cabinet');
    const isAllDone = is94Done && is95Done && isPodDone && isCardsDone && isDistractDone;

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card cabinet-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🔐 LIBRARY REWARD VAULT</span>
            <h2 class="modal-title">Library Honor Showcase</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body cabinet-body">
          <div class="cabinet-status-intro">
            ${isAllDone ? `
              <div class="key-success-box">
                <span class="key-icon">🏆</span>
                <div>
                  <h4>All Wall 3 Masteries Unlocked!</h4>
                  <p>You have completed both video lectures, proved focus in the pod, sequenced task cards, and shielded attention.</p>
                </div>
              </div>
            ` : `
              <div class="key-warning-box">
                <span class="warning-icon">🔒</span>
                <div>
                  <h4>Library Reward Cabinet Locked</h4>
                  <p>Complete both compulsory TV videos and all 3 library activities below to unlock the showcase and claim the Library Deep Focus Key.</p>
                </div>
              </div>
            `}
          </div>

          <!-- Live Completion Checklist -->
          <div class="cabinet-checklist">
            <div class="check-item ${is94Done ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${is94Done ? '✓' : '🔒'}</span>
              <span class="check-label">Watch Video 9.4: Systems to Save Your Brain</span>
            </div>
            <div class="check-item ${is95Done ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${is95Done ? '✓' : '🔒'}</span>
              <span class="check-label">Watch Video 9.5: Mastering Focus</span>
            </div>
            <div class="check-item ${isPodDone ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${isPodDone ? '✓' : '🔒'}</span>
              <span class="check-label">Complete Focus Study Pod Challenge (Concentration Sprint)</span>
            </div>
            <div class="check-item ${isCardsDone ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${isCardsDone ? '✓' : '🔒'}</span>
              <span class="check-label">Complete Task Cards Station (Task Planning Activity)</span>
            </div>
            <div class="check-item ${isDistractDone ? 'check-done' : 'check-pending'}">
              <span class="check-icon">${isDistractDone ? '✓' : '🔒'}</span>
              <span class="check-label">Complete Beat Distractions Station (Headphones & Phone Protocol)</span>
            </div>
          </div>

          <div class="cabinet-feedback" id="libraryCabinetFeedback">
            ${isCabinetClaimed ? '<span class="text-green font-bold">✓ Library Deep Focus Trophy Key collected! Proceed to Wall 4 whenever ready.</span>' : ''}
          </div>
        </div>

        <div class="modal-footer">
          ${isAllDone ? `
            <button class="btn-primary-action btn-gold-action" id="btnUnlockLibraryCabinet">
              ${isCabinetClaimed ? 'Continue to Wall 4 ➔' : '🔓 Unlock Cabinet & Claim Library Focus Trophy ➔'}
            </button>
          ` : `
            <button class="btn-primary-action btn-disabled-action" id="btnLockedLibraryCabinet" disabled>
              Complete Checklist to Unlock
            </button>
          `}
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const btnUnlock = this.currentModal.querySelector('#btnUnlockLibraryCabinet');
    const feedback = this.currentModal.querySelector('#libraryCabinetFeedback');

    if (btnUnlock) {
      btnUnlock.onclick = () => {
        if (isCabinetClaimed) {
          audioEngine.playClick();
          this.close();
          if (this.onSwitchToWall && gameState.canAccessWall(3)) {
            this.onSwitchToWall(3);
          }
          return;
        }

        audioEngine.playUnlock();
        this.triggerConfetti();

        gameState.completeStation('wall-3', 'reward-cabinet', 'library-focus-key', 300);
        if (isAllDone) {
          gameState.completeWall('wall-3');
        }

        feedback.innerHTML = '<span class="text-green font-bold">✓ SHOWCASE UNLOCKED! Library Deep Focus Trophy Key added to Inventory! Wall 3 Complete!</span>';

        this.scheduleModalTimeout(() => {
          this.close();
          if (isAllDone && this.onSwitchToWall) {
            this.openWallCompletedModal(2);
          }
        }, 1600);
      };
    }
  }


  // ==========================================
  // WALL 4: THE PRINCIPAL'S OFFICE
  // ==========================================

  // 1. PROGRESS TRACKER BOARD
  openProgressTracker() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-4', 'progress-tracker');

    // Dynamic Video Verification across all 4 walls
    const v1 = gameState.isStationCompleted('wall-1', 'tv');
    const v2_3 = gameState.isStationCompleted('wall-2', 'tv-videos');
    const v4_5 = gameState.isStationCompleted('wall-3', 'tv-videos');
    const v6_7 = gameState.isStationCompleted('wall-4', 'tv-videos');

    const videoList = [
      { id: 'v1', name: 'Video 9.1: Introduction to Discipline & The 2-Minute Rule', wall: 'Wall 1 (Classroom)', done: v1 },
      { id: 'v2', name: 'Video 9.2: Living a Disciplined Life', wall: 'Wall 2 (Canteen)', done: v2_3 },
      { id: 'v3', name: 'Video 9.3: How to Just Start', wall: 'Wall 2 (Canteen)', done: v2_3 },
      { id: 'v4', name: 'Video 9.4: Systems to Save Your Brain', wall: 'Wall 3 (Library)', done: v4_5 },
      { id: 'v5', name: 'Video 9.5: Mastering Focus & Deep Attention', wall: 'Wall 3 (Library)', done: v4_5 },
      { id: 'v6', name: 'Video 9.6: Tracking Progress', wall: 'Wall 4 (Principal)', done: v6_7 },
      { id: 'v7', name: 'Video 9.7: Planning for Problems', wall: 'Wall 4 (Principal)', done: v6_7 }
    ];
    const completedVideosCount = videoList.filter(v => v.done).length;

    // Dynamic Activity Verification across all 4 walls
    const activityList = [
      { name: 'Timetable Prioritization Matrix', wall: 'Wall 1', done: gameState.isStationCompleted('wall-1', 'timetable') },
      { name: 'Desk Distraction Audit', wall: 'Wall 1', done: gameState.isStationCompleted('wall-1', 'desk') },
      { name: 'Clock & Cabinet Padlock', wall: 'Wall 1', done: gameState.isStationCompleted('wall-1', 'cabinet') },
      { name: 'Healthy Habits Noticeboard', wall: 'Wall 2', done: gameState.isStationCompleted('wall-2', 'healthy-habits') },
      { name: 'Two-Minute Rule Workshop', wall: 'Wall 2', done: gameState.isStationCompleted('wall-2', 'two-minute-rule') },
      { name: 'Focus Study Pod Sprint', wall: 'Wall 3', done: gameState.isStationCompleted('wall-3', 'focus-pod') },
      { name: 'Task Cards Project Sequencer', wall: 'Wall 3', done: gameState.isStationCompleted('wall-3', 'task-cards') },
      { name: 'Beat Distractions Station', wall: 'Wall 3', done: gameState.isStationCompleted('wall-3', 'beat-distractions') },
      { name: 'Plan B Contingency Noticeboard', wall: 'Wall 4', done: gameState.isStationCompleted('wall-4', 'plan-b') },
      { name: 'Module 9 Capstone Final Exam', wall: 'Wall 4', done: gameState.isStationCompleted('wall-4', 'assessment') }
    ];
    const completedActivitiesCount = activityList.filter(a => a.done).length;

    const currentXP = gameState.state.stats.xp || 0;
    const targetXP = 1500;
    const xpPercent = Math.min(100, Math.round((currentXP / targetXP) * 100));

    const allVideosDone = completedVideosCount === 7;
    const allActivitiesDone = completedActivitiesCount >= 10;
    const xpQualified = currentXP >= targetXP;
    const hasCrest = gameState.hasItem('golden-exit-key') || gameState.hasItem('principal-crest');
    const exitReady = allVideosDone && allActivitiesDone && xpQualified && hasCrest;

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card progress-tracker-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📊 MASTER AUDIT</span>
            <h2 class="modal-title">The Principal's Progress Tracker</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body progress-tracker-modal-body">
          <div class="tracker-blackboard-frame">
            <div class="tracker-bb-header">
              <div class="bb-title">PROGRESS TRACKER</div>
              <div class="bb-subtitle">Track • Plan • Overcome</div>
            </div>

            <div class="tracker-quad-grid">
              <div class="tracker-quad-card ${allVideosDone ? 'quad-complete' : ''}">
                <div class="quad-checkbox">${allVideosDone ? '✓' : '⏳'}</div>
                <div class="quad-info">
                  <div class="quad-label">Complete 7 Videos</div>
                  <div class="quad-val">${completedVideosCount} / 7 Completed</div>
                </div>
              </div>

              <div class="tracker-quad-card ${allActivitiesDone ? 'quad-complete' : ''}">
                <div class="quad-checkbox">${allActivitiesDone ? '✓' : '⏳'}</div>
                <div class="quad-info">
                  <div class="quad-label">Finish Activities</div>
                  <div class="quad-val">${completedActivitiesCount} / 10 Mastered</div>
                </div>
              </div>

              <div class="tracker-quad-card ${xpQualified ? 'quad-complete' : ''}">
                <div class="quad-checkbox">${xpQualified ? '✓' : '⏳'}</div>
                <div class="quad-info">
                  <div class="quad-label">Earn 1500+ XP</div>
                  <div class="quad-val">${currentXP} / 1500 XP</div>
                </div>
              </div>

              <div class="tracker-quad-card ${exitReady ? 'quad-complete' : ''}">
                <div class="quad-checkbox">${exitReady ? '✓' : '🔒'}</div>
                <div class="quad-info">
                  <div class="quad-label">Unlock Final Exit</div>
                  <div class="quad-val">${exitReady ? 'READY TO UNLOCK' : 'Requirements Pending'}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="tracker-xp-section">
            <div class="tracker-xp-header">
              <span>Academy Experience (XP)</span>
              <strong>${currentXP} / ${targetXP} XP (${xpPercent}%)</strong>
            </div>
            <div class="tracker-progress-track">
              <div class="tracker-progress-fill" style="width: ${xpPercent}%"></div>
            </div>
          </div>

          <div class="tracker-tabs-bar">
            <button class="tracker-tab-btn active" data-tab="tab-videos">7 Compulsory Videos (${completedVideosCount}/7)</button>
            <button class="tracker-tab-btn" data-tab="tab-activities">Required Activities (${completedActivitiesCount}/10)</button>
          </div>

          <div class="tracker-tab-content" id="tab-videos">
            <div class="tracker-items-grid">
              ${videoList.map(v => `
                <div class="tracker-item-row ${v.done ? 'item-done' : 'item-pending'}">
                  <span class="item-status-icon">${v.done ? '✓' : '○'}</span>
                  <div class="item-details">
                    <div class="item-name">${v.name}</div>
                    <div class="item-sub">${v.wall}</div>
                  </div>
                  <span class="item-badge ${v.done ? 'badge-done' : 'badge-pending'}">
                    ${v.done ? 'COMPLETE' : 'INCOMPLETE'}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="tracker-tab-content tracker-tab-hidden" id="tab-activities">
            <div class="tracker-items-grid">
              ${activityList.map(a => `
                <div class="tracker-item-row ${a.done ? 'item-done' : 'item-pending'}">
                  <span class="item-status-icon">${a.done ? '✓' : '○'}</span>
                  <div class="item-details">
                    <div class="item-name">${a.name}</div>
                    <div class="item-sub">${a.wall}</div>
                  </div>
                  <span class="item-badge ${a.done ? 'badge-done' : 'badge-pending'}">
                    ${a.done ? 'MASTERED' : 'PENDING'}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnClaimProgressTracker">
            ${isDone ? 'Close Progress Tracker' : 'Sync Progress Tracker (+100 XP)'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const tabBtns = this.currentModal.querySelectorAll('.tracker-tab-btn');
    const tabVideos = this.currentModal.querySelector('#tab-videos');
    const tabActivities = this.currentModal.querySelector('#tab-activities');

    tabBtns.forEach(btn => {
      btn.onclick = () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-tab');
        if (target === 'tab-videos') {
          tabVideos.classList.remove('tracker-tab-hidden');
          tabActivities.classList.add('tracker-tab-hidden');
        } else {
          tabActivities.classList.remove('tracker-tab-hidden');
          tabVideos.classList.add('tracker-tab-hidden');
        }
      };
    });

    const btnClaim = this.currentModal.querySelector('#btnClaimProgressTracker');
    if (btnClaim) {
      btnClaim.onclick = () => {
        if (!isDone) {
          audioEngine.playSuccess();
          this.triggerConfetti();
          gameState.completeStation('wall-4', 'progress-tracker', null, 100);
        } else {
          audioEngine.playClick();
        }
        this.close();
      };
    }
  }

  // 2. KNOWLEDGE BOX TV: COMPULSORY VIDEOS 9.6 & 9.7
  // 2. KNOWLEDGE BOX TV: COMPULSORY VIDEOS 9.6 & 9.7
  openOfficeTV() {
    this.close();

    const is96Done = gameState.isStationCompleted('wall-4', 'video_9_6') || gameState.isStationCompleted('wall-4', 'tv-videos');
    const is97Done = gameState.isStationCompleted('wall-4', 'video_9_7') || gameState.isStationCompleted('wall-4', 'tv-videos');
    let activeVideoKey = is96Done && !is97Done ? '9.7' : '9.6';
    let isPlaying = true;
    let currentSlideIdx = 0;
    let playbackTimer = null;

    const videoRegistry = {
      '9.6': {
        title: 'Video 9.6 – Tracking Progress',
        duration: '4:15',
        src: DISCIPLINE_VIDEOS.video96,
        slides: [
          {
            timestamp: '0:00 - 1:20',
            title: 'Principle 1: What Gets Measured Gets Managed',
            subtitle: 'Eliminating Wishful Thinking with Visible Metrics',
            text: 'Ambiguous goals lead to subtle procrastination and cognitive drift. When you lack an active tracking scoreboard, your brain rationalizes incomplete tasks. Explicit daily micro-checkboxes create immediate objective accountability.',
            highlight: 'What gets measured gets executed. A daily scoreboard proves reality over assumptions.'
          },
          {
            timestamp: '1:20 - 2:45',
            title: 'Principle 2: Lead Metrics vs. Lag Metrics',
            subtitle: 'Focusing on Actions You Directly Control Today',
            text: 'Distant exam scores or final grades are lag metrics that you cannot directly manipulate today. Lead metrics are your daily study hours, completed problem sets, and focused pomodoros. Tracking lead metrics creates steady execution consistency.',
            highlight: 'Track your lead actions daily; the lag outcomes will naturally take care of themselves.'
          },
          {
            timestamp: '2:45 - 4:15',
            title: 'Principle 3: The Compounding Micro-Win Cycle',
            subtitle: 'Dopamine Reinforcement of Execution Identity',
            text: 'Checking off a deliberate focus block triggers a neurochemical dopamine reward. Over weeks, recording small micro-wins compounds into an unbreakable execution identity. You no longer struggle for motivation—you become someone who executes.',
            highlight: 'Celebrate daily micro-wins. Consistency compounds into mastery.'
          }
        ]
      },
      '9.7': {
        title: 'Video 9.7 – Planning for Problems',
        duration: '4:40',
        src: DISCIPLINE_VIDEOS.video97,
        slides: [
          {
            timestamp: '0:00 - 1:30',
            title: 'Principle 1: Friction is an Inevitable Reality',
            subtitle: 'Why Rigid Schedules Fail Under Pressure',
            text: 'Unforeseen emergencies, technical breakdowns, sudden family obligations, and low energy will inevitably disrupt your best-laid plans. Amateurs assume every day will be ideal; disciplined executors anticipate friction and design fallback buffers.',
            highlight: 'Never plan for an ideal world; plan for a world with friction, interruptions, and fatigue.'
          },
          {
            timestamp: '1:30 - 3:05',
            title: 'Principle 2: The 4-Step Resilient Plan B Protocol',
            subtitle: 'Pause, Reassess, Pivot, and Execute',
            text: 'When an unexpected crisis destroys your scheduled study block, activate the 4-phase protocol: (1) Pause & Breathe to clear emotional panic; (2) Reassess realistic remaining constraints; (3) Try a New Approach with a high-leverage focus sprint; (4) Execute Plan B and reschedule secondary tasks.',
            highlight: 'Do not let one derailed block destroy your week. Pause, pivot, and execute Plan B.'
          },
          {
            timestamp: '3:05 - 4:40',
            title: 'Principle 3: Preserving Momentum Over Perfection',
            subtitle: 'A 20-Minute Fallback Session Protects the Habit Chain',
            text: 'A flawed 20-minute fallback study session is infinitely better than zero. Doing even a minimal fraction of your habit keeps the neural pathway alive and preserves your execution streak. Perfectionism is the enemy of consistency.',
            highlight: 'Never drop to zero. A reduced Plan B maintains momentum when conditions are tough.'
          }
        ]
      }
    };

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card tv-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">📺 KNOWLEDGE BOX TV</span>
            <h2 class="modal-title">Executive Mastery Lecture Series</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body tv-body">
          <!-- Video Sequence Selector Tabs -->
          <div class="tv-tabs-nav">
            <button class="tv-tab-btn ${activeVideoKey === '9.6' ? 'tab-active' : ''}" id="tabVideo96">
              <span>Video 9.6: Tracking Progress</span>
              <span class="tab-status-check">${is96Done ? '✓ Done' : '⚡ Compulsory'}</span>
            </button>
            <button class="tv-tab-btn ${activeVideoKey === '9.7' ? 'tab-active' : ''} ${!is96Done ? 'tab-locked' : ''}" id="tabVideo97">
              <span>Video 9.7: Planning for Problems</span>
              <span class="tab-status-check">${is97Done ? '✓ Done' : !is96Done ? '🔒 Locked' : '⚡ Ready'}</span>
            </button>
          </div>

          <!-- Video Monitor Screen -->
          <div class="crt-screen-frame">
            <div class="crt-bezel">
              <div class="crt-scanlines"></div>
              <div class="crt-channel-tag" id="crtChannelTag">CH-04 • STRATEGIC EXECUTION MASTERCLASS</div>
              
              <div class="crt-content-zone" id="crtContentZone">
                <!-- Dynamically populated slide content -->
              </div>

              <!-- Animated Video Progress Bar -->
              <div class="crt-progress-bar-wrap">
                <div class="crt-progress-fill" id="crtProgressFill" style="width: 33%;"></div>
              </div>
            </div>

            <!-- TV Control Panel -->
            <div class="crt-controls-panel">
              <div class="crt-time-display" id="crtTimeDisplay">0:00 / 4:15</div>
              <div class="crt-buttons-group">
                <button class="btn-crt" id="btnCrtPrev">⏮ Prev</button>
                <button class="btn-crt btn-crt-primary" id="btnCrtPlayPause">⏸ Pause</button>
                <button class="btn-crt" id="btnCrtNext">Next ⏭</button>
                <button class="btn-crt" id="btnCrtReplay">🔄 Replay</button>
              </div>
            </div>
          </div>

          <video id="lessonVideoPlayer" class="discipline-lesson-video" controls playsinline preload="metadata"></video>
          <div class="tv-completion-banner" id="tvCompletionBanner"></div>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    const contentZone = this.currentModal.querySelector('#crtContentZone');
    const progressFill = this.currentModal.querySelector('#crtProgressFill');
    const timeDisplay = this.currentModal.querySelector('#crtTimeDisplay');
    const btnPlayPause = this.currentModal.querySelector('#btnCrtPlayPause');
    const btnPrev = this.currentModal.querySelector('#btnCrtPrev');
    const btnNext = this.currentModal.querySelector('#btnCrtNext');
    const btnReplay = this.currentModal.querySelector('#btnCrtReplay');
    const banner = this.currentModal.querySelector('#tvCompletionBanner');
    const tab96 = this.currentModal.querySelector('#tabVideo96');
    const tab97 = this.currentModal.querySelector('#tabVideo97');
    const lessonPlayer = this.currentModal.querySelector('#lessonVideoPlayer');
    lessonPlayer.src = videoRegistry[activeVideoKey].src;

    const renderSlide = () => {
      const vid = videoRegistry[activeVideoKey];
      const slide = vid.slides[currentSlideIdx];
      const totalSlides = vid.slides.length;
      const pct = Math.round(((currentSlideIdx + 1) / totalSlides) * 100);

      progressFill.style.width = pct + '%';
      timeDisplay.textContent = slide.timestamp + ' (Part ' + (currentSlideIdx + 1) + '/' + totalSlides + ')';

      contentZone.innerHTML = `
        <h3 class="crt-slide-title">${slide.title}</h3>
        <h4 class="crt-slide-subtitle">${slide.subtitle}</h4>
        <p class="crt-slide-text">${slide.text}</p>
        <div class="crt-highlight-pill">${slide.highlight}</div>
      `;

      // Check if finished current video
      if (currentSlideIdx === totalSlides - 1) {
        if (!hasWatchedEightyPercent(lessonPlayer)) {
          banner.textContent = 'Watch at least 80% of this lesson video to complete the station.';
          return;
        }
        const stationId = activeVideoKey === '9.6' ? 'video_9_6' : 'video_9_7';
        if (gameState.isStationCompleted('wall-4', stationId)) return;
        if (activeVideoKey === '9.6') {
          gameState.completeStation('wall-4', 'video_9_6', null, 100);
          tab96.innerHTML = '<span>Video 9.6: Tracking Progress</span><span class="tab-status-check">✓ Done</span>';
          tab97.classList.remove('tab-locked');
          tab97.innerHTML = '<span>Video 9.7: Planning for Problems</span><span class="tab-status-ready">⚡ Ready</span>';

          banner.innerHTML = `
            <div class="banner-unlocked-box">
              <span>✓ Video 9.6 Complete! Video 9.7 (Planning for Problems) is now UNLOCKED!</span>
              <button class="btn-switch-video" id="btnProceedTo97">Watch Video 9.7 ➔</button>
            </div>
          `;
          const btnProceed = banner.querySelector('#btnProceedTo97');
          if (btnProceed) {
            btnProceed.onclick = () => {
              audioEngine.playUnlock();
              switchVideo('9.7');
            };
          }
        } else if (activeVideoKey === '9.7') {
          gameState.completeStation('wall-4', 'video_9_7', null, 150);
          gameState.completeStation('wall-4', 'tv-videos', null, 100);
          tab97.innerHTML = '<span>Video 9.7: Planning for Problems</span><span class="tab-status-check">✓ Done</span>';
          this.triggerConfetti();
          banner.innerHTML = '<span class="text-green">✓ BOTH COMPULSORY EXECUTIVE VIDEOS COMPLETED! Knowledge Box requirement fulfilled!</span>';
        }
      }
    };

    const switchVideo = (key) => {
      activeVideoKey = key;
      currentSlideIdx = 0;
      lessonPlayer.src = videoRegistry[key].src;
      lessonPlayer.load();
      tab96.classList.toggle('tab-active', key === '9.6');
      tab97.classList.toggle('tab-active', key === '9.7');
      banner.innerHTML = '';
      renderSlide();
    };

    tab96.onclick = () => {
      audioEngine.playClick();
      switchVideo('9.6');
    };

    tab97.onclick = () => {
      const v96Completed = gameState.isStationCompleted('wall-4', 'video_9_6') || gameState.isStationCompleted('wall-4', 'tv-videos');
      if (v96Completed) {
        audioEngine.playClick();
        switchVideo('9.7');
      } else {
        audioEngine.playClick();
        banner.innerHTML = '<span class="text-amber">🔒 Watch Video 9.6 first to unlock Video 9.7!</span>';
      }
    };

    btnPlayPause.onclick = () => {
      audioEngine.playClick();
      isPlaying = !isPlaying;
      btnPlayPause.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
    };

    btnNext.onclick = () => {
      audioEngine.playClick();
      const totalSlides = videoRegistry[activeVideoKey].slides.length;
      if (currentSlideIdx < totalSlides - 1) {
        currentSlideIdx++;
        renderSlide();
      }
    };

    btnPrev.onclick = () => {
      audioEngine.playClick();
      if (currentSlideIdx > 0) {
        currentSlideIdx--;
        renderSlide();
      }
    };

    btnReplay.onclick = () => {
      audioEngine.playClick();
      currentSlideIdx = 0;
      renderSlide();
    };

    // Auto-advance simulation timer
    playbackTimer = setInterval(() => {
      if (isPlaying) {
        const totalSlides = videoRegistry[activeVideoKey].slides.length;
        if (currentSlideIdx < totalSlides - 1) {
          currentSlideIdx++;
          renderSlide();
        }
      }
    }, 7000);

    // Clean up timer on close
    const originalClose = this.close.bind(this);
    this.close = () => {
      if (playbackTimer) {
        clearInterval(playbackTimer);
        playbackTimer = null;
      }
      this.close = originalClose;
      originalClose();
    };

    lessonPlayer.addEventListener('timeupdate', () => {
      if (currentSlideIdx === videoRegistry[activeVideoKey].slides.length - 1 &&
          hasWatchedEightyPercent(lessonPlayer)) renderSlide();
    });
    renderSlide();
  }

  // 3. PLAN B NOTICEBOARD (PLANNING FOR PROBLEMS ACTIVITY)
  openPlanBActivity() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-4', 'plan-b');

    // 4 Steps of the Plan B Protocol
    const stepsData = [
      {
        phase: 1,
        title: 'Phase 1: Pause & Breathe',
        color: '#fef08a', // yellow sticky note
        correctText: 'Halt the panic spiral, take deep breaths, and eliminate self-blame or anger over the disruption.',
        options: [
          'Halt the panic spiral, take deep breaths, and eliminate self-blame or anger over the disruption.',
          'Start complaining loudly in group chats and vent your frustration for an hour.',
          'Throw away your books and vow never to study in the evening again.'
        ]
      },
      {
        phase: 2,
        title: 'Phase 2: Reassess Your Plan',
        color: '#fbcfe8', // pink sticky note
        correctText: 'Audit your realistic remaining constraints: 45 minutes battery, zero internet. Separate non-negotiables from secondary tasks.',
        options: [
          'Assume you can still finish the full 3-hour draft in 45 minutes by typing frantically.',
          'Audit your realistic remaining constraints: 45 minutes battery, zero internet. Separate non-negotiables from secondary tasks.',
          'Pretend the deadline does not exist and wait for someone else to fix it.'
        ]
      },
      {
        phase: 3,
        title: 'Phase 3: Try a New Approach',
        color: '#bae6fd', // blue sticky note
        correctText: 'Pivot from writing full polished prose to constructing an offline outline, thesis breakdown, and skeleton arguments.',
        options: [
          'Pivot from writing full polished prose to constructing an offline outline, thesis breakdown, and skeleton arguments.',
          'Try repeatedly refreshing the router hoping Wi-Fi returns every 30 seconds.',
          'Switch to playing mobile games until the power comes back on.'
        ]
      },
      {
        phase: 4,
        title: 'Phase 4: Practical Plan B Execution',
        color: '#bbf7d0', // green sticky note
        correctText: "Execute an intensive 40-minute offline focus sprint right now, then reschedule online research for tomorrow's 7:00 AM slot.",
        options: [
          'Stay awake until 4:00 AM waiting for power while growing increasingly exhausted.',
          'Submit half a sentence and hope the professor gives full credit out of pity.',
          "Execute an intensive 40-minute offline focus sprint right now, then reschedule online research for tomorrow's 7:00 AM slot."
        ]
      }
    ];

    let userSelections = { 1: null, 2: null, 3: null, 4: null };

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';
    this.currentModal.innerHTML = `
      <div class="modal-card plan-b-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">💡 CONTINGENCY PROTOCOL</span>
            <h2 class="modal-title">Plan B: When Things Don't Go as Planned...</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
        </div>

        <div class="modal-body plan-b-modal-body">
          <!-- Real-world disruption scenario -->
          <div class="plan-b-scenario-card">
            <div class="scenario-alert-badge">⚡ DISRUPTION SCENARIO</div>
            <p>
              You reserved <strong>3 uninterrupted hours tonight (6:00 PM – 9:00 PM)</strong> to complete your final term paper.
              At 6:15 PM, an unexpected electrical outage cuts all power and Wi-Fi. Your laptop has only <strong>45 minutes of battery left</strong>.
              Panic threatens to ruin the night. Construct your 4-phase Plan B response!
            </p>
          </div>

          <!-- The 4 Sticky Note Steps -->
          <div class="plan-b-sticky-grid">
            ${stepsData.map(step => `
              <div class="plan-b-step-box" style="border-top: 4px solid ${step.color}">
                <div class="step-header">
                  <span class="step-title" style="color: ${step.color}">${step.title}</span>
                </div>
                <div class="step-options-list">
                  ${step.options.map((opt, oIdx) => `
                    <button class="plan-b-opt-btn" data-phase="${step.phase}" data-opt="${encodeURIComponent(opt)}">
                      <span class="opt-bullet">○</span>
                      <span class="opt-text">${opt}</span>
                    </button>
                  `).join('')}
                </div>
                <div class="mcq-inline-feedback" id="planBPhaseFb_${step.phase}"></div>
              </div>
            `).join('')}
          </div>

          <div class="plan-b-feedback-area" id="planBFeedback"></div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnSubmitPlanB">
            ${isDone ? 'Close Plan B Board' : 'Validate Contingency Protocol (+150 XP)'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.currentModal);
    this.bindCommonEvents();

    // Bind option clicks
    const optBtns = this.currentModal.querySelectorAll('.plan-b-opt-btn');
    optBtns.forEach(btn => {
      btn.onclick = () => {
        const phase = parseInt(btn.getAttribute('data-phase'));
        const optText = decodeURIComponent(btn.getAttribute('data-opt'));

        // Deselect peers in same phase
        this.currentModal.querySelectorAll(`.plan-b-opt-btn[data-phase="${phase}"]`).forEach(b => {
          b.classList.remove('selected');
          b.querySelector('.opt-bullet').innerText = '○';
        });

        btn.classList.add('selected');
        btn.querySelector('.opt-bullet').innerText = '●';
        userSelections[phase] = optText;
      };
    });

    const btnSubmit = this.currentModal.querySelector('#btnSubmitPlanB');
    const fb = this.currentModal.querySelector('#planBFeedback');

    if (btnSubmit) {
      btnSubmit.onclick = () => {
        if (isDone) {
          audioEngine.playClick();
          this.close();
          return;
        }

        // Check if all 4 phases have selections
        if (!userSelections[1] || !userSelections[2] || !userSelections[3] || !userSelections[4]) {
          audioEngine.playError();
          fb.innerHTML = '<span class="text-amber">⚠️ Please select a response for all 4 phases of Plan B.</span>';
          return;
        }

        // Verify each phase
        let correctPhases = 0;
        stepsData.forEach(step => {
          const pFb = this.currentModal.querySelector(`#planBPhaseFb_${step.phase}`);
          if (userSelections[step.phase] === step.correctText) {
            correctPhases++;
            if (pFb) {
              pFb.innerHTML = '<div class="exam-feedback-box fb-correct"><strong>✓ CORRECT ANSWER!</strong> Well done! You understood the concept.</div>';
            }
          } else {
            if (pFb) {
              pFb.innerHTML = '<div class="exam-feedback-box fb-wrong"><strong>✕ NOT QUITE RIGHT!</strong> Review the explanation and understand why this option is incorrect. Focus on constructive contingency adaptation rather than avoidance or panic.</div>';
            }
          }
        });

        if (correctPhases === stepsData.length) {
          audioEngine.playSuccess();
          this.triggerConfetti();
          fb.innerHTML = '<span class="text-green">✓ OUTSTANDING RESILIENCE! You transformed an unavoidable disruption into an intentional, high-yield focus sprint. Plan B Resilience Token added to Inventory!</span>';

          gameState.completeStation('wall-4', 'plan-b', 'plan-b-token', 150);

          this.scheduleModalTimeout(() => {
            this.close();
          }, 2000);
        } else {
          audioEngine.playError();
          fb.innerHTML = `<span class="text-red">Score: ${correctPhases} / ${stepsData.length}. Review the highlighted phase feedback above and refine any ineffective responses!</span>`;
        }
      };
    }
  }

  // 4. ASSESSMENT AREA: MODULE 9 CAPSTONE FINAL EXAM
  openOfficeAssessment() {
    this.close();
    const isDone = gameState.isStationCompleted('wall-4', 'assessment');

    const questions = [
      {
        id: 1,
        topic: 'Habit Initiation & Friction Management',
        question: 'According to the Two-Minute Rule and habit initiation principles, how should you overcome extreme friction when starting a daunting project?',
        options: [
          'Wait until motivation strikes naturally before opening your books.',
          'Shrink the initiation ritual down to an action that takes under 120 seconds to establish momentum.',
          'Multitask while watching videos to distract your brain from the effort.',
          'Delay the project until you have an entire weekend of free time.'
        ],
        correct: 1,
        explanation: 'Initiation momentum breaks inertia. Shrinking the entry ritual to under 2 minutes removes mental resistance and makes continuing effortless.'
      },
      {
        id: 2,
        topic: 'Daily Energy & Prioritization Blocks',
        question: 'When managing your daily energy reserves across Morning, Afternoon, and Evening blocks, what is the most effective execution strategy?',
        options: [
          'Tackle your most cognitively demanding, complex priorities during your peak energy hours.',
          'Leave your hardest analytical assignments for late at night when exhausted.',
          'Treat all hours as identical and work without planned breaks.',
          'Focus entirely on easy low-priority chores first to avoid hard thinking.'
        ],
        correct: 0,
        explanation: 'Peak cognitive energy is finite. Aligning high-impact analytical work with peak hours maximizes retention and execution velocity.'
      },
      {
        id: 3,
        topic: 'Attention Architecture & Sensory Isolation',
        question: 'In the Focus Study Pod and Beat Distractions protocols, what is the proven method to protect deep work from digital interruptions?',
        options: [
          "Keep notifications audible on your desk so you don't miss social updates.",
          'Create physical and sensory friction: silence devices, place phone out of sight, and wear focus headphones.',
          'Rely purely on sheer willpower while keeping chat tabs open on screen.',
          "Check messages every 5 minutes so they don't pile up in your inbox."
        ],
        correct: 1,
        explanation: 'Willpower is an unreliable shield against dopamine-engineered apps. Designing high physical friction and sensory isolation guarantees uninterrupted focus.'
      },
      {
        id: 4,
        topic: 'Micro-Progress Tracking & Compounding Metrics',
        question: 'Why is maintaining an active Daily Progress Tracker critical to sustaining long-term execution?',
        options: [
          'It visualizes micro-wins, eliminates deceptive self-assumptions, and maintains accountability.',
          'It allows you to skip studying whenever you feel satisfied with past numbers.',
          'It guarantees instant exam success without needing further practice.',
          'It proves that long streaks cannot ever be broken by unexpected emergencies.'
        ],
        correct: 0,
        explanation: 'Tracking provides objective feedback. It validates continuous daily momentum and prevents subconscious rationalization of skipped sessions.'
      },
      {
        id: 5,
        topic: 'Plan B Contingency Protocol',
        question: 'What distinguishes a disciplined executor from an amateur when unexpected disruptions derail their scheduled study session?',
        options: [
          'The disciplined executor never faces any disruptions or unexpected emergencies.',
          'The disciplined executor pauses, reassesses constraints, and seamlessly executes an adaptive Plan B.',
          'The disciplined executor abandons the entire routine until next semester.',
          'The disciplined executor pushes through without adjusting scope or communicating.'
        ],
        correct: 1,
        explanation: 'Friction is inevitable in real life. Masters remain resilient by immediately shifting to an adaptive fallback rather than giving up.'
      }
    ];

    let currentQIdx = 0;
    let userAnswers = {};
    let pendingSelection = null;
    let score = 0;
    let quizFinished = false;

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';

    const renderQuiz = () => {
      const q = questions[currentQIdx];
      const answered = userAnswers[currentQIdx] !== undefined;
      const selectedChoice = answered ? userAnswers[currentQIdx] : pendingSelection;
      const isCorrect = answered && selectedChoice === q.correct;

      if (quizFinished) {
        const passingScore = Math.ceil(questions.length * 0.8);
        const scorePercent = Math.round((score / questions.length) * 100);
        const passingPercent = Math.round((passingScore / questions.length) * 100);
        const passed = score >= passingScore;
        this.currentModal.innerHTML = `
          <div class="modal-card assessment-modal-card">
            <div class="modal-header">
              <div class="modal-title-wrap">
                <span class="modal-badge-tag">🎓 FINAL CAPSTONE ASSESSMENT</span>
                <h2 class="modal-title">Module 9 Examination Results</h2>
              </div>
              <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
            </div>

            <div class="modal-body assessment-modal-body">
              <div class="exam-result-banner ${passed ? 'result-passed' : 'result-failed'}">
                <div class="result-score-badge">${score} / ${questions.length} (${scorePercent}%)</div>
                <h3>${passed ? 'CONGRATULATIONS! CAPSTONE CERTIFIED' : 'MASTERY CHECKPOINT NOT MET'}</h3>
                <p>
                  ${passed ? `You scored ${scorePercent}% and met the ${passingPercent}% pass mark. You have demonstrated mastery of execution discipline, starting rituals, sensory isolation, and contingency protocols.` : `You scored ${scorePercent}%. You need at least ${passingScore} / ${questions.length} (${passingPercent}%) to earn your honours credential. Review Module 9 principles and retry the examination.`}
                </p>
              </div>

              <div class="exam-credential-card">
                <div class="credential-icon">📜</div>
                <div class="credential-details">
                  <h4>Module 9 Honours Credential: Discipline to Execute</h4>
                  <p>Certified by The Principal's Executive Academy. Demonstrates verifiable competence in daily habits, time mastery, and contingency execution.</p>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              ${passed ? `
                <button class="btn-primary-action" id="btnClaimCertificate">
                  ${isDone ? 'Close Assessment' : 'Claim Honours Credential (+200 XP)'}
                </button>
              ` : `
                <button class="btn-primary-action" id="btnRetryExam">
                  Retry Examination
                </button>
              `}
            </div>
          </div>
        `;

        this.bindCommonEvents();

        const btnClaim = this.currentModal.querySelector('#btnClaimCertificate');
        if (btnClaim) {
          btnClaim.onclick = () => {
            if (!isDone) {
              audioEngine.playSuccess();
              this.triggerConfetti();
              gameState.completeStation('wall-4', 'assessment', 'module9-honours-certificate', 200);
            } else {
              audioEngine.playClick();
            }
            this.close();
          };
        }

        const btnRetry = this.currentModal.querySelector('#btnRetryExam');
        if (btnRetry) {
          btnRetry.onclick = () => {
            currentQIdx = 0;
            userAnswers = {};
            pendingSelection = null;
            score = 0;
            quizFinished = false;
            renderQuiz();
          };
        }
        return;
      }

      this.currentModal.innerHTML = `
        <div class="modal-card assessment-modal-card">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <span class="modal-badge-tag">🎓 ASSESSMENT AREA</span>
              <h2 class="modal-title">Module 9 Final Capstone Exam</h2>
            </div>
            <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
          </div>

          <div class="modal-body assessment-modal-body">
            <div class="exam-progress-bar-wrap">
              <div class="exam-progress-label">
                <span>Question ${currentQIdx + 1} of ${questions.length}</span>
                <span>Score: ${score} / ${questions.length} (${Math.round((score / questions.length) * 100)}%)</span>
              </div>
              <div class="exam-progress-track">
                <div class="exam-progress-fill" style="width: ${((currentQIdx + 1) / questions.length) * 100}%"></div>
              </div>
            </div>

            <div class="exam-question-card">
              <div class="q-topic-tag">${q.topic}</div>
              <h3 class="q-text">${q.question}</h3>

              <div class="q-options-list">
                ${q.options.map((opt, idx) => {
                  let cls = '';
                  if (answered) {
                    if (idx === q.correct) cls = 'opt-correct';
                    else if (idx === selectedChoice) cls = 'opt-wrong';
                    else cls = 'opt-disabled';
                  } else if (idx === pendingSelection) {
                    cls = 'opt-selected';
                  }
                  return `
                    <button class="btn-exam-opt ${cls}" data-opt="${idx}" ${answered ? 'disabled' : ''}>
                      <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                      <span class="opt-body">${opt}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${answered ? `
                <div class="exam-feedback-box ${isCorrect ? 'fb-correct' : 'fb-wrong'}">
                  ${isCorrect ? `
                    <strong>✓ CORRECT ANSWER!</strong>
                    <p>Well done! You understood the concept.</p>
                    <p class="q-explanation-text">${q.explanation}</p>
                  ` : `
                    <strong>✕ NOT QUITE RIGHT!</strong>
                    <p>Review the explanation and understand why this option is incorrect.</p>
                    <p class="q-correct-reveal"><strong>Correct Answer:</strong> ${String.fromCharCode(65 + q.correct)}. ${q.options[q.correct]}</p>
                    <p class="q-explanation-text">${q.explanation}</p>
                  `}
                </div>
              ` : ''}
            </div>
          </div>

          <div class="modal-footer">
            ${answered ? `
              <button class="btn-primary-action" id="btnNextQuestion">
                ${currentQIdx < questions.length - 1 ? 'Next Question →' : 'View Examination Results →'}
              </button>
            ` : `
              <button class="btn-primary-action ${pendingSelection === null ? 'btn-disabled-action' : ''}" id="btnSubmitAnswer" ${pendingSelection === null ? 'disabled' : ''}>
                Submit Answer
              </button>
            `}
          </div>
        </div>
      `;

      this.bindCommonEvents();

      const optBtns = this.currentModal.querySelectorAll('.btn-exam-opt');
      optBtns.forEach(btn => {
        btn.onclick = () => {
          if (answered) return;
          audioEngine.playClick();
          pendingSelection = parseInt(btn.getAttribute('data-opt'), 10);
          renderQuiz();
        };
      });

      const btnSubmitAns = this.currentModal.querySelector('#btnSubmitAnswer');
      if (btnSubmitAns) {
        btnSubmitAns.onclick = () => {
          if (answered || pendingSelection === null) return;
          userAnswers[currentQIdx] = pendingSelection;
          if (pendingSelection === q.correct) {
            audioEngine.playSuccess();
            score++;
          } else {
            audioEngine.playError();
          }
          renderQuiz();
        };
      }

      const btnNext = this.currentModal.querySelector('#btnNextQuestion');
      if (btnNext) {
        btnNext.onclick = () => {
          audioEngine.playClick();
          pendingSelection = null;
          if (currentQIdx < questions.length - 1) {
            currentQIdx++;
            renderQuiz();
          } else {
            quizFinished = true;
            renderQuiz();
          }
        };
      }
    };

    renderQuiz();
    document.body.appendChild(this.currentModal);
  }

  // 5. PRINCIPAL'S REWARD CABINET: GOLDEN EXIT KEY
  openOfficeRewardCabinet() {
    this.close();

    const isTVDone = gameState.isStationCompleted('wall-4', 'video_9_6') && gameState.isStationCompleted('wall-4', 'video_9_7') || gameState.isStationCompleted('wall-4', 'tv-videos');
    const isPlanBDone = gameState.isStationCompleted('wall-4', 'plan-b');
    const isAssessmentDone = gameState.isStationCompleted('wall-4', 'assessment');

    const isUnlocked = isTVDone && isPlanBDone && isAssessmentDone;
    let hasCollectedKey = gameState.hasItem('golden-exit-key');
    let isCabinetOpen = hasCollectedKey || gameState.isStationCompleted('wall-4', 'reward-cabinet');

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';

    const renderCabinetModal = () => {
      this.currentModal.innerHTML = `
        <div class="modal-card reward-cabinet-modal-card">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <span class="modal-badge-tag">🔐 EXECUTIVE VAULT</span>
              <h2 class="modal-title">The Principal's Reward Cabinet</h2>
            </div>
            <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
          </div>

          <div class="modal-body reward-cabinet-modal-body">
            ${!isUnlocked ? `
              <!-- Locked State: Show Checklist -->
              <div class="cabinet-display-frame cabinet-locked">
                <div class="cabinet-trophy-display">
                  <div class="trophy-symbol">🔒</div>
                  <div class="trophy-title">Reward Cabinet Locked</div>
                  <div class="trophy-desc">Complete all four Principal's Office objectives to unlock the cabinet and reveal the Golden Exit Key.</div>
                </div>

                <div class="cabinet-checklist">
                  <div class="checklist-item ${isTVDone ? 'checked' : 'pending'}">
                    <span class="chk-icon">${isTVDone ? '✓' : '⏳'}</span>
                    <span class="chk-text">Compulsory Videos 9.6 & 9.7 (Knowledge Box TV)</span>
                  </div>
                  <div class="checklist-item ${isPlanBDone ? 'checked' : 'pending'}">
                    <span class="chk-icon">${isPlanBDone ? '✓' : '⏳'}</span>
                    <span class="chk-text">Plan B Contingency Protocol (Noticeboard)</span>
                  </div>
                  <div class="checklist-item ${isAssessmentDone ? 'checked' : 'pending'}">
                    <span class="chk-icon">${isAssessmentDone ? '✓' : '⏳'}</span>
                    <span class="chk-text">Module 9 Capstone Final Assessment</span>
                  </div>
                </div>

                <div class="cabinet-feedback text-amber">
                  Complete all items on the checklist to open the cabinet!
                </div>
              </div>
            ` : !isCabinetOpen ? `
              <!-- Unlocked but Closed State: Ready to Open -->
              <div class="cabinet-display-frame cabinet-unlocked">
                <div class="cabinet-trophy-display">
                  <div class="trophy-symbol">✨</div>
                  <div class="trophy-title">All Objectives Completed!</div>
                  <div class="trophy-desc">The lock has released. Open the cabinet to retrieve what lies inside.</div>
                </div>

                <div class="cabinet-feedback text-green">
                  ✓ The Reward Cabinet is ready to be opened!
                </div>
              </div>
            ` : `
              <!-- Open Cabinet State: Key Visible -->
              <div class="cabinet-display-frame cabinet-open-chamber">
                <div class="cabinet-open-visual">
                  <div class="cabinet-interior-glow"></div>
                  
                  <div class="golden-key-container ${hasCollectedKey ? 'key-collected' : ''}">
                    <div class="golden-key-glow-aura"></div>
                    <button class="btn-golden-key-collect" id="btnCollectKey" ${hasCollectedKey ? 'disabled' : ''} title="Click to collect Golden Exit Key">
                      <span class="golden-key-icon-large">🗝️</span>
                      <span class="golden-key-sparkle">✨</span>
                    </button>
                    <div class="golden-key-name">Golden Exit Key</div>
                    <div class="golden-key-status" id="goldenKeyStatus">
                      ${hasCollectedKey ? '✓ Already In Inventory' : 'Click the key above to collect it!'}
                    </div>
                  </div>
                </div>

                <div class="cabinet-feedback" id="officeCabinetFeedback">
                  ${hasCollectedKey ? '<span class="text-green font-bold">✓ Golden Exit Key collected! The Final Exit can now be unlocked.</span>' : '<span class="text-amber">Click the Golden Exit Key inside the cabinet to take it!</span>'}
                </div>
              </div>
            `}
          </div>

          <div class="modal-footer">
            ${!isUnlocked ? `
              <button class="btn-primary-action btn-disabled-action" disabled>
                Complete Checklist to Unlock
              </button>
            ` : !isCabinetOpen ? `
              <button class="btn-primary-action btn-gold-action" id="btnOpenCabinet">
                🔓 Open Reward Cabinet
              </button>
            ` : `
              <button class="btn-primary-action" id="btnCloseCabinet">
                ${hasCollectedKey ? 'Close Cabinet & Head to Exit Door' : 'Close Cabinet'}
              </button>
            `}
          </div>
        </div>
      `;

      this.bindCommonEvents();
      bindCabinetControls();
    };

    const bindCabinetControls = () => {
      const btnOpen = this.currentModal.querySelector('#btnOpenCabinet');
      const btnCollectKey = this.currentModal.querySelector('#btnCollectKey');
      const btnCloseCabinet = this.currentModal.querySelector('#btnCloseCabinet');
      const fb = this.currentModal.querySelector('#officeCabinetFeedback');
      const keyStatus = this.currentModal.querySelector('#goldenKeyStatus');

      if (btnOpen) {
        btnOpen.onclick = () => {
          audioEngine.playUnlock();
          isCabinetOpen = true;
          renderCabinetModal();
        };
      }

      if (btnCollectKey && !hasCollectedKey) {
        btnCollectKey.onclick = () => {
          if (hasCollectedKey) return;
          audioEngine.playSuccess();
          this.triggerConfetti();

          hasCollectedKey = true;
          gameState.completeStation('wall-4', 'reward-cabinet', 'golden-exit-key', 200);

          if (btnCollectKey) {
            btnCollectKey.disabled = true;
            btnCollectKey.closest('.golden-key-container').classList.add('key-collected');
          }
          if (keyStatus) {
            keyStatus.innerHTML = '✓ Added to Inventory';
          }
          if (fb) {
            fb.innerHTML = `
              <div class="key-collected-toast">
                <div class="toast-title">EXIT KEY COLLECTED!</div>
                <div class="toast-sub">Your key is ready. Unlock the door and escape the chamber.</div>
              </div>
            `;
          }

          const footerBtn = this.currentModal.querySelector('#btnCloseCabinet');
          if (footerBtn) {
            footerBtn.textContent = 'Close Cabinet & Head to Exit Door';
          }
        };
      }

      if (btnCloseCabinet) {
        btnCloseCabinet.onclick = () => {
          audioEngine.playClick();
          this.close();
        };
      }
    };

    renderCabinetModal();
    document.body.appendChild(this.currentModal);
  }

  // =========================================================================
  // UNIFIED 3D CHAMBER EXIT DOOR UNLOCKING & ESCAPE SEQUENCE (CHAMBERS 1 TO 4)
  // =========================================================================
  openChamberDoor(chamberIdx) {
    this.close();

    const CHAMBERS_CONFIG = [
      {
        index: 0,
        wallId: 'wall-1',
        chamberName: 'The Forgotten Classroom',
        keyId: 'clock-key',
        keyName: 'Classroom Exit Key',
        doorTitle: 'Classroom Exit Door',
        doorThemeClass: 'door-theme-classroom',
        nextWallIdx: 1,
        nextChamberName: 'The Modern School Canteen',
        isFinal: false
      },
      {
        index: 1,
        wallId: 'wall-2',
        chamberName: 'The Modern School Canteen',
        keyId: 'canteen-exit-key',
        keyName: 'Canteen Exit Key',
        doorTitle: 'Canteen Exit Door',
        doorThemeClass: 'door-theme-canteen',
        nextWallIdx: 2,
        nextChamberName: 'The Modern School Library',
        isFinal: false
      },
      {
        index: 2,
        wallId: 'wall-3',
        chamberName: 'The Modern School Library',
        keyId: 'library-focus-key',
        keyName: 'Library Exit Key',
        doorTitle: 'Library Exit Door',
        doorThemeClass: 'door-theme-library',
        nextWallIdx: 3,
        nextChamberName: "The Principal's Office",
        isFinal: false
      },
      {
        index: 3,
        wallId: 'wall-4',
        chamberName: "The Principal's Office",
        keyId: 'golden-exit-key',
        keyName: 'Golden Exit Key',
        doorTitle: "Principal's Office Final Exit Door",
        doorThemeClass: 'door-theme-office',
        nextWallIdx: null,
        nextChamberName: 'Academy Graduation',
        isFinal: true
      }
    ];

    const cfg = CHAMBERS_CONFIG[chamberIdx] || CHAMBERS_CONFIG[0];
    const hasKey = gameState.hasItem(cfg.keyId);

    this.currentModal = document.createElement('div');
    this.currentModal.className = 'modal-backdrop';

    const renderDoorModal = () => {
      this.currentModal.innerHTML = `
        <div class="modal-card exit-door-modal-card ${cfg.doorThemeClass}">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <span class="modal-badge-tag">🚪 CHAMBER ${cfg.index + 1} EXIT DOOR</span>
              <h2 class="modal-title">${cfg.doorTitle}</h2>
            </div>
            <button class="modal-close-btn" id="btnCloseActivity">&times;</button>
          </div>

          <div class="modal-body exit-door-modal-body">
            ${!hasKey ? `
              <!-- Locked State: Key Not Collected -->
              <div class="exit-locked-banner">
                <div class="door-lock-icon">🔒</div>
                <h3>THE DOOR IS LOCKED</h3>
                <div class="door-locked-prompt-box">
                  <p class="door-locked-message text-amber">
                    The door is locked. Find the exit key in the Reward Cabinet.
                  </p>
                </div>
              </div>
            ` : `
              <!-- Ready State: Key in Hand -->
              <div class="exit-ready-banner">
                <div class="door-star-icon">🗝️</div>
                <h3>${cfg.keyName.toUpperCase()} READY</h3>
                <p>The exit key retrieved from the cabinet fits the heavy chamber lock.</p>
              </div>

              <!-- 3D Realistic Hinged Door Perspective Stage -->
              <div class="door-perspective-stage" id="doorPerspectiveStage">
                <div class="door-physical-frame">
                  <!-- Corridor & Warm Golden Light Revealed Beyond -->
                  <div class="door-corridor-reveal" id="doorCorridorReveal">
                    <div class="door-corridor-backdrop"></div>
                    <div class="corridor-light-flare"></div>
                    <div class="door-glow-rays"></div>
                    <div class="corridor-dust-particles">
                      <span></span><span></span><span></span><span></span>
                    </div>
                  </div>

                  <!-- 3D Hinged Door Panel That Swings Open on Hinges -->
                  <div class="door-swing-panel" id="doorSwingPanel">
                    <div class="door-panel-face">
                      <div class="door-panel-bevel">
                        <div class="door-panel-window"></div>
                        <div class="door-panel-plaque">${cfg.doorTitle}</div>
                      </div>
                      <div class="door-handle-hardware">
                        <div class="door-brass-handle"></div>
                        <div class="door-brass-escutcheon">
                          <div class="door-keyhole-opening"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Key & Tumbler Unlocking Interaction Overlay -->
                  <div class="door-lock-mechanism" id="doorLockMechanism">
                    <div class="keyhole-aperture">
                      <span class="keyhole-glow"></span>
                    </div>
                    <div class="floating-key-animation" id="animatingKey">
                      <span class="key-graphic">🗝️</span>
                    </div>
                  </div>
                </div>

                <div class="door-unlock-feedback" id="doorUnlockFeedback">
                  Click the button below to insert the key and turn the lock!
                </div>
              </div>
            `}
          </div>

          <div class="modal-footer">
            ${!hasKey ? `
              <button class="btn-primary-action" id="btnCloseExitDoor">
                Return to Chamber
              </button>
            ` : `
              <button class="btn-primary-action btn-gold-action" id="btnUnlockExitWithKey">
                🗝️ Insert Key & Unlock Door
              </button>
            `}
          </div>
        </div>
      `;

      this.bindCommonEvents();
      bindExitControls();
    };

    const bindExitControls = () => {
      const btnCloseExit = this.currentModal.querySelector('#btnCloseExitDoor');
      if (btnCloseExit) {
        btnCloseExit.onclick = () => {
          audioEngine.playClick();
          this.close();
        };
      }

      const btnUnlock = this.currentModal.querySelector('#btnUnlockExitWithKey');
      if (btnUnlock) {
        btnUnlock.onclick = () => {
          btnUnlock.disabled = true;
          const stage = this.currentModal.querySelector('#doorPerspectiveStage');
          const panel = this.currentModal.querySelector('#doorSwingPanel');
          const mechanism = this.currentModal.querySelector('#doorLockMechanism');
          const fb = this.currentModal.querySelector('#doorUnlockFeedback');
          const animKey = this.currentModal.querySelector('#animatingKey');

          // Stage 1: Key Enters & Turns 90° in Lock
          if (animKey) {
            animKey.classList.add('key-turning-active');
          }
          if (fb) {
            fb.innerHTML = '<span class="door-status-pill pill-unlocked">DOOR UNLOCKED!</span>';
          }
          audioEngine.playUnlock();

          // Stage 2: 3D Door Swings Open on Hinges with Golden Glow
          this.scheduleModalTimeout(() => {
            if (!this.currentModal) return;
            if (mechanism) {
              mechanism.classList.add('fade-out-quick');
            }
            if (stage) {
              stage.classList.add('door-golden-light-burst');
            }
            if (panel) {
              panel.classList.add('door-opening-swing');
            }

            // Stage 3: Escape Celebration (waits for door to open)
            this.scheduleModalTimeout(() => {
              if (!this.currentModal) return;
              if (cfg.isFinal) {
                renderFinalGraduationScreen();
              } else {
                renderEscapeCelebrationScreen();
              }
            }, 1400);
          }, 700);
        };
      }
    };

    const renderEscapeCelebrationScreen = () => {
      this.currentModal.innerHTML = `
        <div class="modal-card escape-celebration-modal-card">
          <div class="escape-celebration-card">
            <div class="escape-star-badge">🌟</div>
            <h1 class="escape-title">ROOM COMPLETED!</h1>
            <h2 class="escape-subtitle">YOU HAVE SUCCESSFULLY ESCAPED!</h2>
            <p class="escape-desc">
              You completed the challenges, found the clues and unlocked your way forward.
            </p>
            <div class="escape-chamber-progress">
              <span class="badge-escaped">✓ ${cfg.chamberName} Escaped</span>
              <span class="progress-arrow">➔</span>
              <span class="badge-next">Next: ${cfg.nextChamberName}</span>
            </div>
            <div class="escape-card-actions">
              <button class="btn-primary-action btn-gold-action btn-large-proceed" id="btnContinueNextChamber">
                CONTINUE TO NEXT CHAMBER ➔
              </button>
            </div>
          </div>
        </div>
      `;

      this.triggerConfetti();

      const btnContinue = this.currentModal.querySelector('#btnContinueNextChamber');
      if (btnContinue) {
        btnContinue.onclick = () => {
          audioEngine.playClick();
          gameState.completeStation(cfg.wallId, 'exit-door', null, 250);
          gameState.completeWall(cfg.wallId);
          this.close();
          if (this.onSwitchToWall && cfg.nextWallIdx !== null) {
            this.onSwitchToWall(cfg.nextWallIdx);
          } else if (this.onExitChamber) {
            this.onExitChamber();
          }
        };
      }
    };

    const renderFinalGraduationScreen = () => {
      // Ring The Last Bell and award final Graduation Master Crest!
      audioEngine.playBell();
      this.triggerConfetti();
      if (!gameState.hasItem('principal-crest')) {
        gameState.addItem('principal-crest');
      }

      this.currentModal.innerHTML = `
        <div class="modal-card graduation-modal-card final-completion-modal-card">
          <div class="escape-celebration-card graduation-celebration-card">
            <div class="graduation-bell-icon">🔔</div>
            <h1 class="escape-title grad-title">CONGRATULATIONS!</h1>
            <h2 class="escape-subtitle grad-subtitle">YOU HAVE SUCCESSFULLY COMPLETED THE DISCIPLINE TO EXECUTE JOURNEY!</h2>
            <div class="last-bell-banner">
              THE LAST BELL HAS RUNG!
            </div>
            <p class="escape-desc grad-desc">
              Your journey through the Academy is complete. You have been awarded <strong>The Principal's Golden Master Crest</strong> and are ready to execute your goals with discipline, focus and consistency.
            </p>

            <div class="graduation-stats-grid">
              <div class="grad-stat-box">
                <span class="stat-num">${gameState.state.stats.xp + (gameState.isStationCompleted('wall-4', 'exit-door') ? 0 : 500)} XP</span>
                <span class="stat-lbl">Total Experience</span>
              </div>
              <div class="grad-stat-box">
                <span class="stat-num">4 / 4</span>
                <span class="stat-lbl">Chambers Completed</span>
              </div>
              <div class="grad-stat-box">
                <span class="stat-num">7 / 7</span>
                <span class="stat-lbl">Videos Finished</span>
              </div>
              <div class="grad-stat-box">
                <span class="stat-num">100%</span>
                <span class="stat-lbl">Discipline Certified</span>
              </div>
            </div>

            <div class="graduation-footer final-comp-footer">
              <button class="btn-primary-action btn-gold-action btn-complete-journey" id="btnCompleteJourney">
                COMPLETE THE JOURNEY ➔
              </button>
            </div>
          </div>
        </div>
      `;

      const btnFinish = this.currentModal.querySelector('#btnCompleteJourney');
      if (btnFinish) {
        btnFinish.onclick = () => {
          audioEngine.playClick();
          gameState.completeStation('wall-4', 'exit-door', 'principal-crest', 500);
          gameState.completeWall('wall-4');
          this.close();
        };
      }
    };

    renderDoorModal();
    document.body.appendChild(this.currentModal);
  }

  openFinalExitDoor() {
    this.openChamberDoor(3);
  }
  bindCommonEvents() {
    const btnClose = this.currentModal.querySelector('#btnCloseActivity');
    if (btnClose) {
      btnClose.onclick = () => {
        audioEngine.playClick();
        this.close();
      };
    }

    this.currentModal.onclick = e => {
      if (e.target === this.currentModal) {
        audioEngine.playClick();
        this.close();
      }
    };
  }
}
