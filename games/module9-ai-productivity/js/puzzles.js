/**
 * MODULE 9 – AI PROTOTYPE STUDIO
 * All 4 Walls Interactive Stations, 16 MCQs, Keys & Final Launch Mission
 */

class PuzzleManager {
  constructor() {
    this.activeStation = null;
    this.activeMcqQueue = [];
    this.activeMcqPos = 0;
    this.mcqAnswered = false;
    this.selectedSortItemId = null;
    this.pendingNextWall = null;
  }

  requireVideoWatched(wallId) {
    const wall = window.gameState.state.walls[wallId];
    if (!wall.unlocked) {
      if (window.soundEngine) window.soundEngine.playError();
      window.app.showToast(`🔒 Complete Wall ${wallId - 1} first to unlock Wall ${wallId}!`, 'error');
      return false;
    }
    if (!wall.videoWatched) {
      if (window.soundEngine) window.soundEngine.playError();
      window.app.showToast(`🎬 Watch the compulsory Module 9.${wallId} video in the Knowledge Box first!`, 'error');
      return false;
    }
    return true;
  }

  // ==========================================
  // GENERIC STATION MODAL + MCQ RUNNER
  // ==========================================
  openStation({ wallId, subtitle, title, desc, mcqIds, activityRenderer }) {
    if (!this.requireVideoWatched(wallId)) return;

    this.activeStation = { wallId, mcqIds, activityRenderer };
    this.activeMcqQueue = mcqIds;
    this.activeMcqPos = 0;

    document.getElementById('station-subtitle').textContent = subtitle;
    document.getElementById('station-title').textContent = title;
    document.getElementById('station-desc').textContent = desc;
    document.getElementById('station-feedback').style.display = 'none';
    document.getElementById('station-continue-btn').style.display = 'none';

    const actArea = document.getElementById('station-activity-area');
    actArea.innerHTML = '';
    if (activityRenderer) {
      activityRenderer(actArea);
    }

    this.renderCurrentStationMCQ();
    window.app.openModal('station-modal');
  }

  renderCurrentStationMCQ() {
    const { wallId } = this.activeStation;
    const mcqId = this.activeMcqQueue[this.activeMcqPos];
    const mcqMap = window.MODULE9_CONTENT[`wall${wallId}MCQs`];
    const q = mcqMap[mcqId];
    const wall = window.gameState.state.walls[wallId];
    const alreadySolved = wall.mcqsSolved.includes(mcqId);

    const mcqArea = document.getElementById('station-mcq-area');
    const fb = document.getElementById('station-feedback');
    const contBtn = document.getElementById('station-continue-btn');

    this.mcqAnswered = alreadySolved;
    fb.style.display = 'none';
    contBtn.style.display = 'none';

    if (!q) return;

    mcqArea.innerHTML = `
      <div style="font-size:11px; font-weight:800; color:#8b5cf6; letter-spacing:1px; margin-bottom:4px;">
        ${q.challenge.toUpperCase()} ${alreadySolved ? '• ✓ SOLVED' : ''}
      </div>
      <div class="quiz-question-header">${q.question}</div>
      <div class="quiz-options-list" id="station-options-list"></div>
    `;

    const optsList = document.getElementById('station-options-list');
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = `quiz-option-btn ${alreadySolved && idx === q.correct ? 'correct' : ''}`;
      if (alreadySolved) btn.disabled = true;
      btn.innerHTML = `<span style="font-weight:800; color:#00e5ff;">${String.fromCharCode(65 + idx)}.</span> <span>${optText}</span>`;
      btn.onclick = () => this.answerStationMCQ(idx, btn, q);
      optsList.appendChild(btn);
    });

    if (alreadySolved) {
      fb.className = 'ai-inline-feedback success';
      fb.textContent = `✓ ${q.feedback}`;
      fb.style.display = 'block';
      this.showAdvanceButton();
    }
  }

  answerStationMCQ(selectedIdx, btnEl, q) {
    if (this.mcqAnswered) return;

    const { wallId } = this.activeStation;
    const mcqId = this.activeMcqQueue[this.activeMcqPos];
    const wall = window.gameState.state.walls[wallId];
    const fb = document.getElementById('station-feedback');

    if (selectedIdx === q.correct) {
      this.mcqAnswered = true;
      btnEl.classList.add('correct');
      document.querySelectorAll('#station-options-list .quiz-option-btn').forEach(b => (b.disabled = true));
      if (window.soundEngine) window.soundEngine.playSuccess();

      if (!wall.mcqsSolved.includes(mcqId)) {
        wall.mcqsSolved.push(mcqId);
        const marks = Number(q.marks);
        window.gameState.addXP(Number.isFinite(marks) ? marks : 25);
        window.gameState.save();
      }

      fb.className = 'ai-inline-feedback success';
      fb.textContent = `✓ Correct! ${q.feedback}`;
      fb.style.display = 'block';

      this.syncAllWallVisuals();
      window.app.updateHUD();
      this.showAdvanceButton();
    } else {
      btnEl.classList.add('wrong');
      if (window.soundEngine) window.soundEngine.playError();
      fb.className = 'ai-inline-feedback error';
      fb.textContent = 'Incorrect — review the lesson from the module video and try another option.';
      fb.style.display = 'block';
    }
  }

  showAdvanceButton() {
    const contBtn = document.getElementById('station-continue-btn');
    if (this.activeMcqPos + 1 < this.activeMcqQueue.length) {
      contBtn.textContent = 'NEXT CHALLENGE QUESTION →';
    } else {
      contBtn.textContent = 'COMPLETE STATION ✓';
    }
    contBtn.style.display = 'block';
  }

  finishStationModal() {
    if (this.activeMcqPos + 1 < this.activeMcqQueue.length) {
      this.activeMcqPos++;
      this.renderCurrentStationMCQ();
    } else {
      window.app.closeModal('station-modal');
      this.checkWallReadiness(this.activeStation.wallId);
    }
  }

  checkWallReadiness(wallId) {
    const w = window.gameState.state.walls[wallId];
    if (w.mcqsSolved.length === 4 && !w.keyClaimed) {
      if (wallId === 4) {
        this.claimWallKey(4);
      } else {
        const terminalNames = {
          1: 'Final Access Terminal',
          2: 'Productivity Control Panel',
          3: 'Debugging Terminal'
        };
        window.app.showToast(`All 4 Wall ${wallId} challenges solved! Click the ${terminalNames[wallId]} to claim your Key!`, 'reward');
      }
    }
    this.syncAllWallVisuals();
  }

  // ==========================================
  // WALL 1 STATIONS (MODULE 9.1)
  // ==========================================
  openWall1PromptConsole() {
    this.openStation({
      wallId: 1,
      subtitle: 'WALL 1 • PROMPT CONSOLE (M9.1)',
      title: '🤖 AI ASSISTANT: PROJECT BRIEF',
      desc: 'The AI assistant asks you to upload project details to generate your game prototype. Decide what data must stay protected.',
      mcqIds: [1],
      activityRenderer: (el) => {
        el.innerHTML = `
          <div class="ai-activity-box">
            <div style="font-size:12px; font-weight:800; color:#00e5ff; margin-bottom:6px;">PROMPT CONSOLE LOG</div>
            <div style="font-size:12.5px; color:#dcebf7; line-height:1.5;">
              <strong>AI Assistant:</strong> "Let's build your prototype! Please paste your full client database, personal ID, and passwords so I can customize it."<br>
              <span style="color:#ff9c9c;">⚠ Warning: Confidential project &amp; personal data detected in workstation!</span>
            </div>
          </div>
        `;
      }
    });
  }

  openWall1Verification() {
    this.openStation({
      wallId: 1,
      subtitle: 'WALL 1 • INFORMATION VERIFICATION SCREEN',
      title: '🔍 OUTDATED & FAKE DATA CHECK',
      desc: 'Inspect the AI assistant’s technology report containing suspicious names, dates, and cutoff-limited claims.',
      mcqIds: [2, 3],
      activityRenderer: (el) => {
        el.innerHTML = `
          <div class="ai-activity-box">
            <div style="font-size:12px; font-weight:800; color:#00e5ff; margin-bottom:6px;">SUSPICIOUS AI OUTPUT</div>
            <ul style="font-size:12.5px; color:#dcebf7; padding-left:18px; line-height:1.55;">
              <li>Claim 1: "Latest 2026 SDK release notes..." <em>(AI cutoff may miss live updates!)</em></li>
              <li>Claim 2: "89% of prototypes fail — Dr. Marcus K., 2024" <em>(Unverified name &amp; stat!)</em></li>
            </ul>
          </div>
        `;
      }
    });
  }

  openWall1DataLocker() {
    this.selectedSortItemId = null;
    this.openStation({
      wallId: 1,
      subtitle: 'WALL 1 • DATA SECURITY LOCKER',
      title: '🔐 CLASSIFY DATA & DIGITAL SAFETY',
      desc: 'Sort confidential items into Private Offline Vault vs Safe AI Prompts, then complete Challenge 4.',
      mcqIds: [4],
      activityRenderer: (el) => this.renderWall1DataClassifier(el)
    });
  }

  renderWall1DataClassifier(container) {
    const w1 = window.gameState.state.walls[1];
    const items = window.MODULE9_CONTENT.wall1DataItems;
    const remaining = items.filter(i => !w1.dataClassified.includes(i.id));

    container.innerHTML = `
      <div class="ai-activity-box">
        <div style="font-size:12px; font-weight:800; color:#00e5ff; margin-bottom:8px;">
          CLASSIFY WORKSTATION INFORMATION (${w1.dataClassified.length}/4) — Click item, then target locker
        </div>
        <div id="w1-classify-tray" style="margin-bottom:10px;"></div>
        <div class="ai-two-col">
          <div class="ai-drop-col" id="w1-drop-private">
            <strong style="color:#ff9c9c; font-size:12px;">🔒 KEEP PRIVATE (OFFLINE)</strong>
            <div id="w1-list-private"></div>
          </div>
          <div class="ai-drop-col" id="w1-drop-safe">
            <strong style="color:#00ff9d; font-size:12px;">🤖 SAFE TO SHARE WITH AI</strong>
            <div id="w1-list-safe"></div>
          </div>
        </div>
      </div>
    `;

    const tray = container.querySelector('#w1-classify-tray');
    remaining.forEach(item => {
      const chip = document.createElement('span');
      chip.className = `ai-chip ${this.selectedSortItemId === item.id ? 'selected' : ''}`;
      chip.textContent = item.text;
      chip.onclick = () => {
        this.selectedSortItemId = this.selectedSortItemId === item.id ? null : item.id;
        this.renderWall1DataClassifier(container);
      };
      tray.appendChild(chip);
    });

    items.filter(i => w1.dataClassified.includes(i.id)).forEach(item => {
      const tag = document.createElement('div');
      tag.className = 'ai-sorted-tag';
      tag.textContent = `✓ ${item.text}`;
      container.querySelector(item.zone === 'private' ? '#w1-list-private' : '#w1-list-safe').appendChild(tag);
    });

    const assign = (zone) => {
      if (!this.selectedSortItemId) return;
      const item = items.find(i => i.id === this.selectedSortItemId);
      if (item && item.zone === zone) {
        w1.dataClassified.push(item.id);
        this.selectedSortItemId = null;
        window.gameState.addXP(25);
        window.gameState.save();
        if (window.soundEngine) window.soundEngine.playSuccess();
        this.renderWall1DataClassifier(container);
      } else {
        if (window.soundEngine) window.soundEngine.playError();
        window.app.showToast('Think carefully: keep personal/client secrets private; share only non-sensitive brainstorming!', 'error');
      }
    };

    container.querySelector('#w1-drop-private').onclick = () => assign('private');
    container.querySelector('#w1-drop-safe').onclick = () => assign('safe');
  }

  openWall1FinalTerminal() {
    if (!this.requireVideoWatched(1)) return;
    const w1 = window.gameState.state.walls[1];
    if (w1.mcqsSolved.length < 4) {
      if (window.soundEngine) window.soundEngine.playError();
      window.app.showToast(`🔒 Answer all 4 Wall 1 MCQs (${w1.mcqsSolved.length}/4 done) to open the Final Access Terminal!`, 'error');
      return;
    }
    this.claimWallKey(1);
  }

  // ==========================================
  // WALL 2 STATIONS (MODULE 9.2)
  // ==========================================
  openWall2CreativityDesk() {
    this.openStation({
      wallId: 2,
      subtitle: 'WALL 2 • HUMAN CREATIVITY DESK (M9.2)',
      title: '💡 HUMAN-FIRST THINKING',
      desc: 'Before asking the AI Design Assistant, outline your own original game concept in your words.',
      mcqIds: [1],
      activityRenderer: (el) => {
        const w2 = window.gameState.state.walls[2];
        el.innerHTML = `
          <div class="ai-activity-box">
            <label style="display:block; font-size:11.5px; font-weight:800; color:#00e5ff; margin-bottom:6px;">
              YOUR ORIGINAL PROTOTYPE IDEA (HUMAN-FIRST SKETCH):
            </label>
            <input type="text" id="w2-idea-input" class="form-input" placeholder="e.g., A mystery lab where learners spot AI errors before launching..." value="${this.escape(w2.ideaOutlined)}" />
          </div>
        `;
        el.querySelector('#w2-idea-input').oninput = (e) => {
          w2.ideaOutlined = e.target.value;
          window.gameState.save();
        };
      }
    });
  }

  openWall2TaskBoard() {
    this.selectedSortItemId = null;
    this.openStation({
      wallId: 2,
      subtitle: 'WALL 2 • TASK SORTING BOARD (M9.2)',
      title: '📋 MEANINGFUL VS MUNDANE AUDIT',
      desc: 'Sort tasks into Human Required (meaningful) vs AI Assisted (mundane), then answer Q2 & Q4.',
      mcqIds: [2, 4],
      activityRenderer: (el) => this.renderWall2TaskSorter(el)
    });
  }

  renderWall2TaskSorter(container) {
    const w2 = window.gameState.state.walls[2];
    const tasks = window.MODULE9_CONTENT.wall2Tasks;
    const remaining = tasks.filter(t => !w2.tasksSorted.includes(t.id));

    container.innerHTML = `
      <div class="ai-activity-box">
        <div style="font-size:12px; font-weight:800; color:#00e5ff; margin-bottom:8px;">
          TASK SORTING BOARD (${w2.tasksSorted.length}/4) — Click task, then choose Human Required or AI Assisted
        </div>
        <div id="w2-task-tray" style="margin-bottom:10px;"></div>
        <div class="ai-two-col">
          <div class="ai-drop-col" id="w2-drop-human">
            <strong style="color:#00ff9d; font-size:12px;">🧠 HUMAN REQUIRED (MEANINGFUL)</strong>
            <div id="w2-list-human"></div>
          </div>
          <div class="ai-drop-col" id="w2-drop-ai">
            <strong style="color:#00e5ff; font-size:12px;">🤖 AI ASSISTED (MUNDANE)</strong>
            <div id="w2-list-ai"></div>
          </div>
        </div>
      </div>
    `;

    const tray = container.querySelector('#w2-task-tray');
    remaining.forEach(t => {
      const chip = document.createElement('span');
      chip.className = `ai-chip ${this.selectedSortItemId === t.id ? 'selected' : ''}`;
      chip.textContent = t.text;
      chip.onclick = () => {
        this.selectedSortItemId = this.selectedSortItemId === t.id ? null : t.id;
        this.renderWall2TaskSorter(container);
      };
      tray.appendChild(chip);
    });

    tasks.filter(t => w2.tasksSorted.includes(t.id)).forEach(t => {
      const tag = document.createElement('div');
      tag.className = 'ai-sorted-tag';
      tag.textContent = `✓ ${t.text}`;
      container.querySelector(t.zone === 'human' ? '#w2-list-human' : '#w2-list-ai').appendChild(tag);
    });

    const assign = (zone) => {
      if (!this.selectedSortItemId) return;
      const task = tasks.find(t => t.id === this.selectedSortItemId);
      if (task && task.zone === zone) {
        w2.tasksSorted.push(task.id);
        this.selectedSortItemId = null;
        window.gameState.addXP(25);
        window.gameState.save();
        if (window.soundEngine) window.soundEngine.playSuccess();
        this.renderWall2TaskSorter(container);
      } else {
        if (window.soundEngine) window.soundEngine.playError();
        window.app.showToast('Ethics, empathy & original direction are Human Required; formatting & boilerplate are AI Assisted!', 'error');
      }
    };

    container.querySelector('#w2-drop-human').onclick = () => assign('human');
    container.querySelector('#w2-drop-ai').onclick = () => assign('ai');
  }

  openWall2AIAssistant() {
    this.openStation({
      wallId: 2,
      subtitle: 'WALL 2 • AI DESIGN ASSISTANT (M9.2)',
      title: '🎮 THE AI DEPENDENCY TRAP',
      desc: 'The AI generated the entire game storyline, colors, and mechanics—making it generic and unengaging.',
      mcqIds: [3],
      activityRenderer: (el) => {
        el.innerHTML = `
          <div class="ai-activity-box">
            <div style="font-size:12.5px; color:#dcebf7; line-height:1.5;">
              <strong>AI Design Assistant Preview:</strong> Generic Storyline + Generic Blue Template + Zero Human Touch.<br>
              <span style="color:#ffd700;">Diagnosis: Allowing AI to make every decision removes your creative edge.</span>
            </div>
          </div>
        `;
      }
    });
  }

  openWall2ProductivityPanel() {
    if (!this.requireVideoWatched(2)) return;
    const w2 = window.gameState.state.walls[2];
    if (w2.mcqsSolved.length < 4 || w2.tasksSorted.length < 4) {
      if (window.soundEngine) window.soundEngine.playError();
      window.app.showToast(`🔒 Complete all 4 MCQs (${w2.mcqsSolved.length}/4) and sort all 4 tasks (${w2.tasksSorted.length}/4) first!`, 'error');
      return;
    }
    this.claimWallKey(2);
  }

  // ==========================================
  // WALL 3 STATIONS (MODULE 9.3)
  // ==========================================
  openWall3AIReport() {
    this.openStation({
      wallId: 3,
      subtitle: 'WALL 3 • AI GENERATED REPORT (M9.3)',
      title: '📄 HALLUCINATIONS & RESPONSIBILITY',
      desc: 'The AI generated an impressive-looking research report and client email with fabricated claims.',
      mcqIds: [1, 2],
      activityRenderer: (el) => {
        el.innerHTML = `
          <div class="ai-activity-box">
            <div style="font-size:12px; font-weight:800; color:#ff9c9c; margin-bottom:4px;">FLAGGED AI REPORT EXCERPT</div>
            <div style="font-size:12.5px; color:#dcebf7; line-height:1.5;">
              "According to the 2025 Global Prototype Index (unavailable source), 100% of users convert immediately..."<br>
              <em>AI sounds confident even when making facts up!</em>
            </div>
          </div>
        `;
      }
    });
  }

  openWall3BugMonitor() {
    this.openStation({
      wallId: 3,
      subtitle: 'WALL 3 • BUG DETECTION MONITOR (M9.3)',
      title: '🛠️ TREAT AI LIKE A JUNIOR ASSISTANT',
      desc: 'Inspect and mark the prototype errors found in the AI-generated build, then answer Challenge 3.',
      mcqIds: [3],
      activityRenderer: (el) => this.renderWall3Bugs(el)
    });
  }

  renderWall3Bugs(container) {
    const w3 = window.gameState.state.walls[3];
    const bugs = window.MODULE9_CONTENT.wall3Bugs;
    container.innerHTML = `
      <div class="ai-activity-box">
        <div style="font-size:12px; font-weight:800; color:#ff9c9c; margin-bottom:8px;">
          DETECTED PROTOTYPE BUGS (${w3.bugsFixed.length}/3 INSPECTED)
        </div>
        <div id="w3-bugs-list"></div>
      </div>
    `;
    const list = container.querySelector('#w3-bugs-list');
    bugs.forEach(b => {
      const label = document.createElement('label');
      label.className = 'ai-check-item';
      const checked = w3.bugsFixed.includes(b.id);
      label.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''}> <span>${b.text}</span>`;
      label.querySelector('input').onchange = (e) => {
        if (e.target.checked && !w3.bugsFixed.includes(b.id)) {
          w3.bugsFixed.push(b.id);
          window.gameState.addXP(20);
        } else if (!e.target.checked) {
          w3.bugsFixed = w3.bugsFixed.filter(x => x !== b.id);
        }
        window.gameState.save();
        this.renderWall3Bugs(container);
      };
      list.appendChild(label);
    });
  }

  openWall3Checklist() {
    this.openStation({
      wallId: 3,
      subtitle: 'WALL 3 • VERIFICATION CHECKLIST (M9.3)',
      title: '✅ VERIFICATION AUDIT',
      desc: 'Complete every check on the Verification Checklist before trusting AI output.',
      mcqIds: [4],
      activityRenderer: (el) => this.renderWall3Checklist(el)
    });
  }

  renderWall3Checklist(container) {
    const w3 = window.gameState.state.walls[3];
    const items = window.MODULE9_CONTENT.wall3ChecklistItems;
    container.innerHTML = `
      <div class="ai-activity-box">
        <div style="font-size:12px; font-weight:800; color:#00ff9d; margin-bottom:8px;">
          VERIFICATION CHECKLIST (${w3.checklistChecked.length}/4 VERIFIED)
        </div>
        <div id="w3-check-list"></div>
      </div>
    `;
    const list = container.querySelector('#w3-check-list');
    items.forEach(c => {
      const label = document.createElement('label');
      label.className = 'ai-check-item';
      const checked = w3.checklistChecked.includes(c.id);
      label.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''}> <span>${c.text}</span>`;
      label.querySelector('input').onchange = (e) => {
        if (e.target.checked && !w3.checklistChecked.includes(c.id)) {
          w3.checklistChecked.push(c.id);
          window.gameState.addXP(20);
        } else if (!e.target.checked) {
          w3.checklistChecked = w3.checklistChecked.filter(x => x !== c.id);
        }
        window.gameState.save();
        this.renderWall3Checklist(container);
      };
      list.appendChild(label);
    });
  }

  openWall3DebuggingTerminal() {
    if (!this.requireVideoWatched(3)) return;
    const w3 = window.gameState.state.walls[3];
    if (w3.mcqsSolved.length < 4 || w3.checklistChecked.length < 4) {
      if (window.soundEngine) window.soundEngine.playError();
      window.app.showToast(`🔒 Complete all 4 MCQs (${w3.mcqsSolved.length}/4) and check all 4 Verification Checklist items (${w3.checklistChecked.length}/4)!`, 'error');
      return;
    }
    this.claimWallKey(3);
  }

  // ==========================================
  // WALL 4 STATIONS (MODULE 9.4)
  // ==========================================
  openWall4Originality() {
    this.openStation({
      wallId: 4,
      subtitle: 'WALL 4 • ORIGINALITY TESTING SCREEN (M9.4)',
      title: '✨ ORIGINALITY & HUMAN CREATIVITY',
      desc: 'Compare generic AI remixes with authentic human perspective across Q1 and Q4.',
      mcqIds: [1, 4],
      activityRenderer: (el) => {
        el.innerHTML = `
          <div class="ai-activity-box">
            <div class="ai-two-col">
              <div style="background:rgba(255,255,255,0.04); padding:10px; border-radius:8px;">
                <strong style="color:#94a3b8; font-size:11.5px;">AI-GENERATED DRAFT</strong>
                <p style="font-size:12px; color:#cbd5e1; margin-top:4px;">"In today's fast-paced digital world, innovation is key to success..."</p>
              </div>
              <div style="background:rgba(0,255,157,0.08); padding:10px; border-radius:8px; border:1px solid rgba(0,255,157,0.35);">
                <strong style="color:#00ff9d; font-size:11.5px;">HUMAN ORIGINAL VOICE</strong>
                <p style="font-size:12px; color:#e6fff5; margin-top:4px;">Grounded in your lived story, real user insight, and distinctive creative choices.</p>
              </div>
            </div>
          </div>
        `;
      }
    });
  }

  openWall4Ethics() {
    this.openStation({
      wallId: 4,
      subtitle: 'WALL 4 • ETHICS DECISION CONSOLE (M9.4)',
      title: '⚖️ TRANSPARENCY CHECK',
      desc: 'You used AI to accelerate parts of your prototype. Decide how to communicate honestly.',
      mcqIds: [2],
      activityRenderer: null
    });
  }

  openWall4ContentBoard() {
    this.openStation({
      wallId: 4,
      subtitle: 'WALL 4 • CONTENT REVIEW BOARD (M9.4)',
      title: '🧐 QUESTION THE CONTENT',
      desc: 'The AI generated a polished promotional post that sounds impressive—but examine its real value.',
      mcqIds: [3],
      activityRenderer: null
    });
  }

  // ==========================================
  // CLAIM WALL KEY & UNLOCK NEXT WALL
  // ==========================================
  claimWallKey(wallId) {
    const w = window.gameState.state.walls[wallId];
    const keyInfo = window.MODULE9_CONTENT.keys[wallId];
    if (!keyInfo) return;

    if (!w.keyClaimed) {
      w.keyClaimed = true;
      w.completed = true;
      window.gameState.addItem({
        id: keyInfo.id,
        name: keyInfo.name,
        icon: keyInfo.icon,
        desc: keyInfo.desc
      });
      window.gameState.unlockBadge(keyInfo.badge);

      if (keyInfo.nextWall) {
        window.gameState.state.walls[keyInfo.nextWall].unlocked = true;
      }
      window.gameState.save();
    }

    this.syncAllWallVisuals();
    window.app.updateHUD();

    if (wallId === 4) {
      // Open Final Launch Mission directly once AI Creator Key is earned
      this.openFinalLaunchMission();
      return;
    }

    this.pendingNextWall = keyInfo.nextWall;
    document.getElementById('key-modal-icon').textContent = keyInfo.icon;
    document.getElementById('key-modal-sub').textContent = `WALL ${wallId} COMPLETE`;
    document.getElementById('key-modal-title').textContent = `${keyInfo.name.toUpperCase()} COLLECTED!`;
    document.getElementById('key-modal-desc').textContent = `${keyInfo.desc} Continue to Wall ${keyInfo.nextWall} or explore any wall freely!`;
    document.getElementById('key-modal-next-btn').textContent = `GO TO WALL ${keyInfo.nextWall} →`;

    window.app.openModal('key-reward-modal');
  }

  proceedToNextWall() {
    window.app.closeModal('key-reward-modal');
    if (this.pendingNextWall) {
      window.vintageRoomEngine.setWall(this.pendingNextWall, 'right');
    }
  }

  // ==========================================
  // FINAL MISSION: LAUNCH YOUR PROTOTYPE!
  // ==========================================
  openFinalLaunchMission() {
    if (!this.requireVideoWatched(4)) return;
    const w4 = window.gameState.state.walls[4];
    if (w4.mcqsSolved.length < 4) {
      if (window.soundEngine) window.soundEngine.playError();
      window.app.showToast(`🔒 Complete all 4 Wall 4 challenges (${w4.mcqsSolved.length}/4) to claim the AI Creator Key and unlock launch!`, 'error');
      return;
    }

    if (!w4.keyClaimed) {
      w4.keyClaimed = true;
      w4.completed = true;
      const k4 = window.MODULE9_CONTENT.keys[4];
      window.gameState.addItem({ id: k4.id, name: k4.name, icon: k4.icon, desc: k4.desc });
      window.gameState.unlockBadge(k4.badge);
      window.gameState.save();
      this.syncAllWallVisuals();
    }

    const launch = window.gameState.state.finalLaunch;
    if (launch.launched) {
      this.showLaunchSuccessView();
    } else {
      document.getElementById('launch-prep-view').style.display = 'block';
      document.getElementById('launch-success-view').style.display = 'none';
      this.renderFinalLaunchKeys();
    }
    window.app.openModal('final-launch-modal');
  }

  renderFinalLaunchKeys() {
    const launch = window.gameState.state.finalLaunch;
    const grid = document.getElementById('launch-keys-grid');
    grid.innerHTML = '';

    [1, 2, 3, 4].forEach(num => {
      const k = window.MODULE9_CONTENT.keys[num];
      const inserted = launch.keysInserted.includes(k.id);
      const sock = document.createElement('div');
      sock.className = `ai-key-socket ${inserted ? 'inserted' : ''}`;
      sock.innerHTML = `
        <div style="font-size:28px;">${inserted ? '✅' : '🔑'}</div>
        <div style="font-size:11.5px; font-weight:800; color:#fff; margin-top:4px;">${k.name}</div>
        <div style="font-size:10px; color:${inserted ? '#00ff9d' : '#00e5ff'}; margin-top:3px;">
          ${inserted ? 'INSERTED' : 'Click to Insert'}
        </div>
      `;
      sock.onclick = () => {
        if (!inserted) {
          launch.keysInserted.push(k.id);
          window.gameState.save();
          if (window.soundEngine) window.soundEngine.playSuccess();
          this.renderFinalLaunchKeys();
        }
      };
      grid.appendChild(sock);
    });

    const allInserted = launch.keysInserted.length === 4;
    document.getElementById('launch-run-check-btn').style.display = allInserted && !launch.aiCheckDone ? 'block' : 'none';
    document.getElementById('launch-check-box').style.display = launch.aiCheckDone ? 'block' : 'none';
    document.getElementById('launch-approve-btn').style.display = launch.aiCheckDone ? 'block' : 'none';
  }

  runFinalPrototypeCheck() {
    const launch = window.gameState.state.finalLaunch;
    launch.aiCheckDone = true;
    window.gameState.save();
    if (window.soundEngine) window.soundEngine.playClockChime();

    document.getElementById('launch-check-lines').innerHTML = `
      <div>✓ <strong>Data Guardian Key:</strong> Confidential info protected, live data verified.</div>
      <div>✓ <strong>Productivity Builder Key:</strong> Human-first design &amp; meaningful task ownership confirmed.</div>
      <div>✓ <strong>Verification Key:</strong> Hallucinations caught, links &amp; citations verified.</div>
      <div>✓ <strong>AI Creator Key:</strong> Originality, transparency &amp; ethical intent approved.</div>
    `;
    this.renderFinalLaunchKeys();
  }

  approvePrototypeLaunch() {
    const launch = window.gameState.state.finalLaunch;
    launch.launched = true;
    window.gameState.addXP(250);
    window.gameState.save();
    if (window.soundEngine) window.soundEngine.playEscapeFanfare();
    this.syncAllWallVisuals();
    window.app.updateHUD();
    this.showLaunchSuccessView();
  }

  showLaunchSuccessView() {
    document.getElementById('launch-prep-view').style.display = 'none';
    document.getElementById('launch-success-view').style.display = 'block';
    document.getElementById('final-xp-val').textContent = window.gameState.state.player.xp;
  }

  // ==========================================
  // SYNC VISUAL HOTSPOT PILLS ON ALL 4 WALLS
  // ==========================================
  syncAllWallVisuals() {
    const w1 = window.gameState.state.walls[1];
    this.setPill('w1-kb-pill', w1.videoWatched ? 'done' : 'pulse-cyan', w1.videoWatched ? '✓ Video 9.1 Watched' : '🎬 Watch Video 9.1 First');
    this.setPill('w1-prompt-pill', !w1.videoWatched ? 'locked' : w1.mcqsSolved.includes(1) ? 'done' : 'ready', w1.mcqsSolved.includes(1) ? '✓ Prompt Console (Q1)' : '💬 Prompt Console (Q1)');
    this.setPill('w1-verify-pill', !w1.videoWatched ? 'locked' : (w1.mcqsSolved.includes(2) && w1.mcqsSolved.includes(3)) ? 'done' : 'ready', (w1.mcqsSolved.includes(2) && w1.mcqsSolved.includes(3)) ? '✓ Verified (Q2–Q3)' : '🔍 Verification (Q2–Q3)');
    this.setPill('w1-locker-pill', !w1.videoWatched ? 'locked' : w1.mcqsSolved.includes(4) ? 'done' : 'ready', w1.mcqsSolved.includes(4) ? '✓ Data Locker (Q4)' : '🔐 Data Locker (Q4)');
    this.setPill('w1-terminal-pill', w1.keyClaimed ? 'done' : w1.mcqsSolved.length === 4 ? 'pulse-cyan' : 'locked', w1.keyClaimed ? '✓ Data Guardian Key' : w1.mcqsSolved.length === 4 ? '🔑 Claim Data Key!' : `🔒 Terminal (${w1.mcqsSolved.length}/4)`);

    const w2 = window.gameState.state.walls[2];
    this.setPill('w2-kb-pill', w2.videoWatched ? 'done' : 'pulse-cyan', w2.videoWatched ? '✓ Video 9.2 Watched' : '🎬 Watch Video 9.2 First');
    this.setPill('w2-desk-pill', !w2.videoWatched ? 'locked' : w2.mcqsSolved.includes(1) ? 'done' : 'ready', w2.mcqsSolved.includes(1) ? '✓ Creativity Desk (Q1)' : '💡 Creativity Desk (Q1)');
    this.setPill('w2-board-pill', !w2.videoWatched ? 'locked' : (w2.mcqsSolved.includes(2) && w2.mcqsSolved.includes(4) && w2.tasksSorted.length === 4) ? 'done' : 'ready', (w2.mcqsSolved.includes(2) && w2.mcqsSolved.includes(4) && w2.tasksSorted.length === 4) ? '✓ Task Board Done' : '📋 Task Sorting (Q2 & Q4)');
    this.setPill('w2-ai-pill', !w2.videoWatched ? 'locked' : w2.mcqsSolved.includes(3) ? 'done' : 'ready', w2.mcqsSolved.includes(3) ? '✓ AI Assistant (Q3)' : '🎮 AI Assistant (Q3)');
    this.setPill('w2-prod-pill', w2.keyClaimed ? 'done' : (w2.mcqsSolved.length === 4 && w2.tasksSorted.length === 4) ? 'pulse-cyan' : 'locked', w2.keyClaimed ? '✓ Productivity Key' : (w2.mcqsSolved.length === 4 && w2.tasksSorted.length === 4) ? '🔑 Claim Builder Key!' : `🔒 Control (${w2.mcqsSolved.length}/4)`);

    const w3 = window.gameState.state.walls[3];
    this.setPill('w3-kb-pill', w3.videoWatched ? 'done' : 'pulse-cyan', w3.videoWatched ? '✓ Video 9.3 Watched' : '🎬 Watch Video 9.3 First');
    this.setPill('w3-report-pill', !w3.videoWatched ? 'locked' : (w3.mcqsSolved.includes(1) && w3.mcqsSolved.includes(2)) ? 'done' : 'ready', (w3.mcqsSolved.includes(1) && w3.mcqsSolved.includes(2)) ? '✓ Report Checked (Q1–Q2)' : '📄 AI Report (Q1–Q2)');
    this.setPill('w3-bug-pill', !w3.videoWatched ? 'locked' : w3.mcqsSolved.includes(3) ? 'done' : 'ready', w3.mcqsSolved.includes(3) ? '✓ Bugs Inspected (Q3)' : '🛠️ Bug Monitor (Q3)');
    this.setPill('w3-check-pill', !w3.videoWatched ? 'locked' : (w3.mcqsSolved.includes(4) && w3.checklistChecked.length === 4) ? 'done' : 'ready', (w3.mcqsSolved.includes(4) && w3.checklistChecked.length === 4) ? '✓ Checklist Done (Q4)' : '✅ Checklist (Q4)');
    this.setPill('w3-debug-pill', w3.keyClaimed ? 'done' : (w3.mcqsSolved.length === 4 && w3.checklistChecked.length === 4) ? 'pulse-cyan' : 'locked', w3.keyClaimed ? '✓ Verification Key' : (w3.mcqsSolved.length === 4 && w3.checklistChecked.length === 4) ? '🔑 Claim Verify Key!' : `🔒 Terminal (${w3.mcqsSolved.length}/4)`);

    const w4 = window.gameState.state.walls[4];
    this.setPill('w4-kb-pill', w4.videoWatched ? 'done' : 'pulse-cyan', w4.videoWatched ? '✓ Video 9.4 Watched' : '🎬 Watch Video 9.4 First');
    this.setPill('w4-orig-pill', !w4.videoWatched ? 'locked' : (w4.mcqsSolved.includes(1) && w4.mcqsSolved.includes(4)) ? 'done' : 'ready', (w4.mcqsSolved.includes(1) && w4.mcqsSolved.includes(4)) ? '✓ Originality (Q1 & Q4)' : '✨ Originality (Q1 & Q4)');
    this.setPill('w4-ethics-pill', !w4.videoWatched ? 'locked' : w4.mcqsSolved.includes(2) ? 'done' : 'ready', w4.mcqsSolved.includes(2) ? '✓ Ethics Console (Q2)' : '⚖️ Ethics Console (Q2)');
    this.setPill('w4-content-pill', !w4.videoWatched ? 'locked' : w4.mcqsSolved.includes(3) ? 'done' : 'ready', w4.mcqsSolved.includes(3) ? '✓ Content Board (Q3)' : '🧐 Content Board (Q3)');
    this.setPill('w4-launch-pill', window.gameState.state.finalLaunch.launched ? 'done' : w4.mcqsSolved.length === 4 ? 'pulse-cyan' : 'locked', window.gameState.state.finalLaunch.launched ? '✓ Prototype Launched!' : w4.mcqsSolved.length === 4 ? '🚀 Launch Prototype!' : `🔒 Launch (${w4.mcqsSolved.length}/4)`);

    const rocketCta = document.getElementById('w4-rocket-cta');
    if (rocketCta) rocketCta.style.display = w4.mcqsSolved.length === 4 ? 'block' : 'none';
  }

  setPill(id, cls, text) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `ai-hotspot-pill ${cls}`;
    el.textContent = text;
  }

  escape(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }
}

window.puzzleManager = new PuzzleManager();
