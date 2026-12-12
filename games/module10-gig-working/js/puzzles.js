/**
 * MODULE 10 – GIG WORKING: THE TIME MACHINE
 * Interactive Challenge & Puzzle Controller (Walls 1–4, Console & Final Self)
 */

class PuzzleManager {
  constructor() {
    this.selectedMemoryCardId = null;
    this.selectedPMTaskId = null;
    this.selectedIncomeId = null;
    this.selectedPlannerTaskId = null;
    this.selectedMoneyItemId = null;
    this.selectedToolPurposeId = null;

    // Weekly planner slots: { "Mon-AM": "client_work", ... }
    this.weeklySlots = {};
    this.plannerClockInterval = null;
    this.plannerClockSeconds = 0;

    // Final Assessment (6 Official MCQs)
    this.finalMCQIndex = 0;
    this.finalMCQScore = 0;
    this.finalMCQAnswered = false;
  }

  // ==========================================
  // WALL 1: PAST PORTAL — MEMORY CARD SORTING
  // ==========================================
  dragMemoryCard(event, cardId) {
    event.dataTransfer.setData('text/plain', String(cardId));
    this.selectedMemoryCardId = cardId;
  }

  selectMemoryCard(cardId) {
    const p1 = window.gameState.state.portals[1];
    if (p1.sortedCards.includes(cardId)) return;

    if (this.selectedMemoryCardId === cardId) {
      this.selectedMemoryCardId = null;
    } else {
      this.selectedMemoryCardId = cardId;
      if (window.soundEngine) window.soundEngine.playClick();
      if (window.app) {
        const card = window.TIME_MACHINE_CONTENT.memoryCards.find(c => c.id === cardId);
        window.app.showToast(`Selected: "${card.text}" — Now click Job Security (Left) or Skill Security (Right)!`, 'normal');
      }
    }
    this.syncWall1Visuals();
  }

  allowDrop(event, zone) {
    event.preventDefault();
    const el = document.getElementById(zone === 'job' ? 'w1-zone-job' : 'w1-zone-skill');
    if (el) el.classList.add('drag-over');
  }

  leaveDrop(event, zone) {
    const el = document.getElementById(zone === 'job' ? 'w1-zone-job' : 'w1-zone-skill');
    if (el) el.classList.remove('drag-over');
  }

  dropMemoryCard(event, zone) {
    event.preventDefault();
    this.leaveDrop(event, zone);
    const idStr = event.dataTransfer.getData('text/plain');
    const cardId = parseInt(idStr, 10) || this.selectedMemoryCardId;
    if (cardId) {
      this.attemptSortMemoryCard(cardId, zone);
    }
  }

  handleTimelineClick(zone) {
    if (!this.selectedMemoryCardId) {
      if (window.app) {
        window.app.showToast('Select or drag one of the 6 memory cards below first!', 'normal');
      }
      return;
    }
    this.attemptSortMemoryCard(this.selectedMemoryCardId, zone);
  }

  attemptSortMemoryCard(cardId, targetZone) {
    const p1 = window.gameState.state.portals[1];
    if (p1.sortedCards.includes(cardId)) return;

    const card = window.TIME_MACHINE_CONTENT.memoryCards.find(c => c.id === cardId);
    if (!card) return;

    if (card.target === targetZone) {
      p1.sortedCards.push(cardId);
      this.selectedMemoryCardId = null;
      window.gameState.addXP(35);

      const zoneEl = document.getElementById(targetZone === 'job' ? 'w1-zone-job' : 'w1-zone-skill');
      if (zoneEl) {
        zoneEl.classList.add('flash-success');
        setTimeout(() => zoneEl.classList.remove('flash-success'), 900);
      }

      const feedbackEl = document.getElementById('w1-timeline-feedback');
      if (feedbackEl) {
        feedbackEl.textContent = `✨ ${card.explanation}`;
        feedbackEl.style.display = 'block';
        clearTimeout(this._w1FeedbackTimer);
        this._w1FeedbackTimer = setTimeout(() => {
          feedbackEl.style.display = 'none';
        }, 4200);
      }

      if (window.soundEngine) window.soundEngine.playSuccess();

      if (p1.sortedCards.length === 6 && !p1.cardsCompleted) {
        p1.cardsCompleted = true;
        window.gameState.addXP(100);
        if (window.app) {
          window.app.showToast('🎉 All 6 Memory Cards Sorted! Knowledge Box 10.1 is now UNLOCKED!', 'reward');
        }
      }

      window.gameState.save();
      this.syncWall1Visuals();
      if (window.app) window.app.updateHUD();
    } else {
      if (window.soundEngine) window.soundEngine.playError();
      const cardEl = document.getElementById(`mem-card-${cardId}`);
      if (cardEl) {
        cardEl.classList.add('shake');
        setTimeout(() => cardEl.classList.remove('shake'), 450);
      }
      if (window.app) {
        window.app.showToast('Not quite! Does this rely on a single employer/company, or on portable skills?', 'error');
      }
    }
  }

  openWall1KnowledgeBox() {
    const p1 = window.gameState.state.portals[1];
    if (!p1.cardsCompleted) {
      if (window.soundEngine) window.soundEngine.playError();
      if (window.app) {
        window.app.showToast('🔒 Sort all 6 memory cards into Job Security and Skill Security to unlock Knowledge Box 10.1!', 'error');
      }
      return;
    }
    window.roomController.startKnowledgeBox(1, () => {
      this.syncAllWallVisuals();
      if (window.app) {
        window.app.showToast('🔵 Past Portal & Time Clock Activated! Click the glowing portal or arrow right to enter the Present Portal.', 'reward');
      }
    });
  }

  syncWall1Visuals() {
    const p1 = window.gameState.state.portals[1];
    const cards = window.TIME_MACHINE_CONTENT.memoryCards;

    const jobChips = document.getElementById('w1-job-chips');
    const skillChips = document.getElementById('w1-skill-chips');
    if (jobChips) jobChips.innerHTML = '';
    if (skillChips) skillChips.innerHTML = '';

    let jobCount = 0;
    let skillCount = 0;

    cards.forEach(c => {
      const isSorted = p1.sortedCards.includes(c.id);
      const cardEl = document.getElementById(`mem-card-${c.id}`);
      if (cardEl) {
        cardEl.classList.toggle('sorted', isSorted);
        cardEl.classList.toggle('selected', this.selectedMemoryCardId === c.id);
        cardEl.setAttribute('draggable', isSorted ? 'false' : 'true');
        const badge = cardEl.querySelector('.tm-card-state-badge');
        if (badge) {
          badge.textContent = isSorted ? '✓ SORTED' : (this.selectedMemoryCardId === c.id ? 'SELECTED' : 'CLICK / DRAG');
        }
      }

      if (isSorted) {
        const chip = document.createElement('div');
        chip.className = 'tm-placed-chip';
        chip.textContent = `✓ ${c.text}`;
        if (c.target === 'job') {
          jobCount++;
          if (jobChips) jobChips.appendChild(chip);
        } else {
          skillCount++;
          if (skillChips) skillChips.appendChild(chip);
        }
      }
    });

    const jobCountEl = document.getElementById('w1-job-count');
    const skillCountEl = document.getElementById('w1-skill-count');
    if (jobCountEl) jobCountEl.textContent = `${jobCount} / 3 Placed`;
    if (skillCountEl) skillCountEl.textContent = `${skillCount} / 3 Placed`;

    const kbEl = document.getElementById('w1-knowledge-box');
    const kbBadge = document.getElementById('w1-kb-badge');
    if (kbEl && kbBadge) {
      kbEl.classList.toggle('unlocked', p1.cardsCompleted);
      if (p1.activated) {
        kbBadge.className = 'tm-hotspot-pill done';
        kbBadge.textContent = '✓ Module 10.1 Mastered';
      } else if (p1.cardsCompleted) {
        kbBadge.className = 'tm-hotspot-pill unlocked';
        kbBadge.textContent = '🔓 Open Knowledge Box 10.1';
      } else {
        kbBadge.className = 'tm-hotspot-pill locked';
        kbBadge.textContent = `🔒 Sort ${6 - p1.sortedCards.length} More Cards`;
      }
    }

    const portalEl = document.getElementById('w1-portal-hotspot');
    const clockBadge = document.getElementById('w1-clock-badge');
    const portalCta = document.getElementById('w1-portal-action');
    if (portalEl) portalEl.classList.toggle('active', p1.activated);
    if (clockBadge) {
      clockBadge.classList.toggle('active', p1.activated);
      clockBadge.textContent = p1.activated ? '🕰️ Time Clock: ACTIVE ⚡' : '🕰️ Time Clock: Standby';
    }
    if (portalCta) portalCta.style.display = p1.activated ? 'block' : 'none';
  }

  // ==========================================
  // PORTAL CLICK TRAVEL HELPER
  // ==========================================
  clickPortal(wallNum) {
    const p = window.gameState.state.portals[wallNum];
    if (!p.activated) {
      if (window.soundEngine) window.soundEngine.playError();
      const msgs = {
        1: '🔒 Past Portal is dormant! Sort all 6 cards and complete Knowledge Box 10.1 (Video + 3 MCQs).',
        2: '🔒 Present Portal is dormant! Complete the 3 Wall 2 stations and save your Strategy Map blueprint.',
        3: '🔒 Future Portal is dormant! Complete Feast & Famine, Buffer Fund, Money Separation, and Module 10.2 video.',
        4: '🔒 Stability Portal is dormant! Complete Digital Tools, Family Communication, and Support Network first.'
      };
      if (window.app) window.app.showToast(msgs[wallNum], 'error');
      return;
    }

    if (wallNum < 4) {
      window.vintageRoomEngine.setWall(wallNum + 1, 'right');
    } else {
      this.openFinalAssessmentModal();
    }
  }

  // ==========================================
  // WALL 2A: PRODUCER VS MANAGER CHALLENGE
  // ==========================================
  openProducerManagerModal() {
    this.selectedPMTaskId = null;
    this.renderProducerManagerModal();
    window.app.openModal('producer-manager-modal');
  }

  renderProducerManagerModal() {
    const p2 = window.gameState.state.portals[2];
    const tasks = window.TIME_MACHINE_CONTENT.producerManagerTasks;
    const tray = document.getElementById('pm-tasks-tray');
    const prodList = document.getElementById('pm-producer-list');
    const mgrList = document.getElementById('pm-manager-list');
    const doneBtn = document.getElementById('pm-done-btn');

    if (tray) tray.innerHTML = '';
    if (prodList) prodList.innerHTML = '';
    if (mgrList) mgrList.innerHTML = '';

    tasks.forEach(t => {
      if (p2.producerManagerSorted.includes(t.id)) {
        const item = document.createElement('div');
        item.className = 'tm-sorted-item';
        item.textContent = `✓ ${t.text}`;
        (t.role === 'producer' ? prodList : mgrList)?.appendChild(item);
      } else {
        const chip = document.createElement('div');
        chip.className = `tm-drag-chip ${this.selectedPMTaskId === t.id ? 'selected' : ''}`;
        chip.textContent = t.text;
        chip.draggable = true;
        chip.ondragstart = (e) => {
          e.dataTransfer.setData('text/plain', t.id);
          this.selectedPMTaskId = t.id;
        };
        chip.onclick = () => {
          this.selectedPMTaskId = this.selectedPMTaskId === t.id ? null : t.id;
          if (window.soundEngine) window.soundEngine.playClick();
          this.renderProducerManagerModal();
        };
        tray?.appendChild(chip);
      }
    });

    if (doneBtn) doneBtn.style.display = p2.producerManagerDone ? 'block' : 'none';
  }

  dropPMTask(event, role) {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || this.selectedPMTaskId;
    if (id) this.assignPMTask(id, role);
  }

  assignSelectedPM(role) {
    if (this.selectedPMTaskId) {
      this.assignPMTask(this.selectedPMTaskId, role);
    }
  }

  assignPMTask(taskId, role) {
    const p2 = window.gameState.state.portals[2];
    if (p2.producerManagerSorted.includes(taskId)) return;
    const task = window.TIME_MACHINE_CONTENT.producerManagerTasks.find(t => t.id === taskId);
    if (!task) return;

    const fb = document.getElementById('pm-feedback-banner');
    if (task.role === role) {
      p2.producerManagerSorted.push(taskId);
      this.selectedPMTaskId = null;
      window.gameState.addXP(25);
      if (window.soundEngine) window.soundEngine.playSuccess();

      if (fb) {
        fb.className = 'tm-inline-feedback success';
        fb.textContent = `✓ ${task.note}`;
        fb.style.display = 'block';
      }

      if (p2.producerManagerSorted.length === window.TIME_MACHINE_CONTENT.producerManagerTasks.length) {
        p2.producerManagerDone = true;
        this.checkWall2StationsComplete();
      }
      window.gameState.save();
      this.renderProducerManagerModal();
      this.syncWall2Visuals();
      if (window.app) window.app.updateHUD();
    } else {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Not quite! Producer = crafting & delivering services; Manager = scheduling, marketing & invoicing.';
        fb.style.display = 'block';
      }
    }
  }

  // ==========================================
  // WALL 2B: INCOME PORTFOLIO CHALLENGE
  // ==========================================
  openIncomePortfolioModal() {
    this.selectedIncomeId = null;
    this.renderIncomePortfolioModal();
    window.app.openModal('income-portfolio-modal');
  }

  renderIncomePortfolioModal() {
    const p2 = window.gameState.state.portals[2];
    const sources = window.TIME_MACHINE_CONTENT.incomeSources;
    const tray = document.getElementById('ip-sources-tray');
    if (tray) tray.innerHTML = '';

    sources.forEach(s => {
      const matched = !!p2.incomeMatched[s.target];
      if (!matched) {
        const chip = document.createElement('div');
        chip.className = `tm-drag-chip ${this.selectedIncomeId === s.id ? 'selected' : ''}`;
        chip.textContent = s.label;
        chip.draggable = true;
        chip.ondragstart = (e) => {
          e.dataTransfer.setData('text/plain', s.id);
          this.selectedIncomeId = s.id;
        };
        chip.onclick = () => {
          this.selectedIncomeId = this.selectedIncomeId === s.id ? null : s.id;
          if (window.soundEngine) window.soundEngine.playClick();
          this.renderIncomePortfolioModal();
        };
        tray?.appendChild(chip);
      }

      const slot = document.getElementById(`ip-slot-${s.target}`);
      if (slot) {
        if (matched) {
          slot.className = 'tm-match-slot filled';
          slot.textContent = `✓ ${s.label}`;
          slot.parentElement?.classList.add('matched');
        } else {
          slot.className = 'tm-match-slot';
          slot.textContent = 'Drop or click to match';
          slot.parentElement?.classList.remove('matched');
        }
      }
    });

    const doneBtn = document.getElementById('ip-done-btn');
    if (doneBtn) doneBtn.style.display = p2.incomeDone ? 'block' : 'none';
  }

  dropIncomeSource(event, target) {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || this.selectedIncomeId;
    if (id) this.assignIncomeSource(id, target);
  }

  assignSelectedIncome(target) {
    if (this.selectedIncomeId) {
      this.assignIncomeSource(this.selectedIncomeId, target);
    }
  }

  assignIncomeSource(sourceId, target) {
    const p2 = window.gameState.state.portals[2];
    const src = window.TIME_MACHINE_CONTENT.incomeSources.find(s => s.id === sourceId);
    if (!src) return;

    const fb = document.getElementById('ip-feedback-banner');
    if (src.target === target) {
      p2.incomeMatched[target] = true;
      this.selectedIncomeId = null;
      window.gameState.addXP(40);
      if (window.soundEngine) window.soundEngine.playSuccess();

      if (fb) {
        fb.className = 'tm-inline-feedback success';
        fb.textContent = `✓ ${src.desc}`;
        fb.style.display = 'block';
      }

      if (Object.keys(p2.incomeMatched).length === 3) {
        p2.incomeDone = true;
        this.checkWall2StationsComplete();
      }
      window.gameState.save();
      this.renderIncomePortfolioModal();
      this.syncWall2Visuals();
      if (window.app) window.app.updateHUD();
    } else {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Think again: Retainers = Steady, One-off = Project, Digital products/referrals = Passive/Side.';
        fb.style.display = 'block';
      }
    }
  }

  // ==========================================
  // WALL 2C: TIME MANAGEMENT & PROFESSIONAL DISCIPLINE
  // ==========================================
  openTimeManagementModal() {
    this.selectedPlannerTaskId = null;
    this.renderWeeklyPlanner();
    this.startPlannerClock();
    window.app.openModal('time-management-modal');
  }

  closeTimeManagementModal() {
    if (this.plannerClockInterval) {
      clearInterval(this.plannerClockInterval);
      this.plannerClockInterval = null;
    }
    window.app.closeModal('time-management-modal');
  }

  startPlannerClock() {
    if (this.plannerClockInterval) clearInterval(this.plannerClockInterval);
    const clockEl = document.getElementById('tm-planner-clock-val');
    this.plannerClockInterval = setInterval(() => {
      this.plannerClockSeconds++;
      const m = String(Math.floor(this.plannerClockSeconds / 60)).padStart(2, '0');
      const s = String(this.plannerClockSeconds % 60).padStart(2, '0');
      if (clockEl) clockEl.textContent = `${m}:${s}`;
    }, 1000);
  }

  renderWeeklyPlanner() {
    const p2 = window.gameState.state.portals[2];
    const tasks = window.TIME_MACHINE_CONTENT.weeklyTasks;
    const tray = document.getElementById('tm-planner-tasks-tray');
    if (tray) {
      tray.innerHTML = '';
      tasks.forEach(t => {
        const chip = document.createElement('div');
        chip.className = `tm-drag-chip ${this.selectedPlannerTaskId === t.id ? 'selected' : ''}`;
        chip.style.borderColor = t.color;
        chip.textContent = t.label;
        chip.draggable = true;
        chip.ondragstart = (e) => {
          e.dataTransfer.setData('text/plain', t.id);
          this.selectedPlannerTaskId = t.id;
        };
        chip.onclick = () => {
          this.selectedPlannerTaskId = this.selectedPlannerTaskId === t.id ? null : t.id;
          if (window.soundEngine) window.soundEngine.playClick();
          this.renderWeeklyPlanner();
        };
        tray.appendChild(chip);
      });
    }

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const periods = ['AM', 'PM'];
    const grid = document.getElementById('tm-weekly-grid');
    if (grid) {
      grid.innerHTML = '';
      days.forEach(day => {
        const col = document.createElement('div');
        col.className = 'tm-day-col';
        col.innerHTML = `<div class="tm-day-header">${day}</div>`;
        periods.forEach(per => {
          const slotKey = `${day}-${per}`;
          const assignedIds = this.weeklySlots[slotKey] || [];
          const slot = document.createElement('div');
          const hasOverlap = assignedIds.length > 1;
          slot.className = `tm-day-slot ${assignedIds.length ? 'has-task' : ''} ${hasOverlap ? 'overlap' : ''}`;

          if (assignedIds.length === 0) {
            slot.textContent = `${per}: Empty`;
          } else {
            slot.innerHTML = assignedIds.map(id => {
              const t = tasks.find(x => x.id === id);
              return t ? t.label : id;
            }).join(' + ');
            if (hasOverlap) slot.innerHTML += '<br><span style="color:#ff8a80;">⚠ Overlap!</span>';
          }

          slot.ondragover = (e) => e.preventDefault();
          slot.ondrop = (e) => {
            e.preventDefault();
            const taskId = e.dataTransfer.getData('text/plain') || this.selectedPlannerTaskId;
            if (taskId) this.placeTaskInSlot(slotKey, taskId);
          };
          slot.onclick = () => {
            if (this.selectedPlannerTaskId) {
              this.placeTaskInSlot(slotKey, this.selectedPlannerTaskId);
            } else if (assignedIds.length > 0) {
              delete this.weeklySlots[slotKey];
              this.renderWeeklyPlanner();
            }
          };

          col.appendChild(slot);
        });
        grid.appendChild(col);
      });
    }

    // Sync checkboxes
    document.querySelectorAll('.disc-check').forEach(cb => {
      cb.checked = p2.disciplineChecked.includes(cb.value);
    });

    this.evaluateScheduleHealth();
  }

  placeTaskInSlot(slotKey, taskId) {
    if (!this.weeklySlots[slotKey]) this.weeklySlots[slotKey] = [];
    if (!this.weeklySlots[slotKey].includes(taskId)) {
      this.weeklySlots[slotKey].push(taskId);
    }
    this.selectedPlannerTaskId = null;
    if (window.soundEngine) window.soundEngine.playClick();
    this.renderWeeklyPlanner();
  }

  updateDisciplineChecks() {
    const p2 = window.gameState.state.portals[2];
    const checked = [];
    document.querySelectorAll('.disc-check').forEach(cb => {
      if (cb.checked) checked.push(cb.value);
    });
    p2.disciplineChecked = checked;
    window.gameState.save();
    this.evaluateScheduleHealth();
  }

  resetWeeklyPlanner() {
    this.weeklySlots = {};
    this.selectedPlannerTaskId = null;
    const fb = document.getElementById('tm-planner-feedback');
    if (fb) fb.style.display = 'none';
    this.renderWeeklyPlanner();
  }

  evaluateScheduleHealth() {
    const healthEl = document.getElementById('tm-schedule-health');
    if (!healthEl) return;

    const allPlaced = Object.values(this.weeklySlots).flat();
    const hasOverlap = Object.values(this.weeklySlots).some(arr => arr.length > 1);
    const uniqueTypes = new Set(allPlaced);

    if (hasOverlap) {
      healthEl.className = 'tm-health-pill danger';
      healthEl.textContent = '⚠ Overlapping tasks detected! Click a slot to clear.';
    } else if (uniqueTypes.size === 4) {
      healthEl.className = 'tm-health-pill good';
      healthEl.textContent = '✓ Balanced Schedule Ready!';
    } else {
      healthEl.className = 'tm-health-pill warning';
      healthEl.textContent = `Placed ${uniqueTypes.size} / 4 task types (no overlaps)`;
    }
  }

  validateWeeklySchedule() {
    const p2 = window.gameState.state.portals[2];
    const fb = document.getElementById('tm-planner-feedback');
    const allPlaced = Object.values(this.weeklySlots).flat();
    const hasOverlap = Object.values(this.weeklySlots).some(arr => arr.length > 1);
    const uniqueTypes = new Set(allPlaced);

    if (hasOverlap) {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = '⚠ Poor scheduling creates overlapping tasks! Click an overlapping slot to clear and space tasks across different blocks.';
        fb.style.display = 'block';
      }
      return;
    }

    if (uniqueTypes.size < 4) {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Include all 4 essentials in your weekly schedule: Client Work, Marketing, Invoicing, and Rest & Breaks!';
        fb.style.display = 'block';
      }
      return;
    }

    if (p2.disciplineChecked.length < 3) {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Commit to all 3 Professional Discipline habits below the calendar before locking your schedule.';
        fb.style.display = 'block';
      }
      return;
    }

    p2.scheduleDone = true;
    window.gameState.addXP(120);
    window.gameState.save();
    if (window.soundEngine) window.soundEngine.playSuccess();

    if (fb) {
      fb.className = 'tm-inline-feedback success';
      fb.textContent = '✓ Balanced Weekly Schedule Locked! You protected deep client work, marketing, invoicing, and rest without burnout.';
      fb.style.display = 'block';
    }

    this.checkWall2StationsComplete();
    this.syncWall2Visuals();
    if (window.app) window.app.updateHUD();
  }

  checkWall2StationsComplete() {
    const p2 = window.gameState.state.portals[2];
    if (p2.producerManagerDone && p2.incomeDone && p2.scheduleDone && !p2.consoleUnlocked) {
      p2.consoleUnlocked = true;
      window.gameState.unlockBadge('you_inc_ceo');
      window.gameState.save();
      if (window.app) {
        window.app.showToast('💼 "You are now managing You Inc.!" Central Strategy Console UNLOCKED!', 'reward');
      }
    }
  }

  // ==========================================
  // CENTRAL TIME MACHINE CONSOLE: STRATEGY MAP
  // ==========================================
  openStrategyConsoleModal() {
    const p2 = window.gameState.state.portals[2];
    if (!p2.consoleUnlocked) {
      if (window.soundEngine) window.soundEngine.playError();
      if (window.app) {
        window.app.showToast('🔒 Complete Producer vs Manager, Income Portfolio, and Weekly Schedule to unlock the Central Strategy Console!', 'error');
      }
      return;
    }

    const bp = p2.blueprint;
    document.getElementById('bp-anchor-skill').value = bp.anchorSkill || '';
    document.getElementById('bp-adjacent-boost').value = bp.adjacentBoost || '';
    document.getElementById('bp-portfolio-mix').value = bp.portfolioMix || '';
    document.getElementById('bp-proof-plan').value = bp.proofOfWork || '';
    document.getElementById('bp-feedback-banner').style.display = 'none';

    window.app.openModal('strategy-console-modal');
  }

  fillBlueprintField(inputId, value) {
    const el = document.getElementById(inputId);
    if (el) el.value = value;
    if (window.soundEngine) window.soundEngine.playClick();
  }

  saveCareerBlueprint() {
    const anchorSkill = document.getElementById('bp-anchor-skill')?.value.trim();
    const adjacentBoost = document.getElementById('bp-adjacent-boost')?.value.trim();
    const portfolioMix = document.getElementById('bp-portfolio-mix')?.value.trim();
    const proofOfWork = document.getElementById('bp-proof-plan')?.value.trim();
    const fb = document.getElementById('bp-feedback-banner');

    if (!anchorSkill || !adjacentBoost || !portfolioMix || !proofOfWork) {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Please complete all four sections of your You Inc. Strategy Map before saving.';
        fb.style.display = 'block';
      }
      return;
    }

    const p2 = window.gameState.state.portals[2];
    p2.blueprint = { anchorSkill, adjacentBoost, portfolioMix, proofOfWork };
    p2.blueprintSaved = true;
    p2.activated = true;
    window.gameState.unlockBadge('blueprint_architect');
    window.gameState.addXP(150);
    window.gameState.addItem({
      id: 'you_inc_blueprint',
      name: 'You Inc. Career Blueprint',
      icon: '🧭',
      type: 'blueprint',
      desc: `Anchor: ${anchorSkill} | Boost: ${adjacentBoost}`
    });
    window.gameState.save();

    if (window.soundEngine) window.soundEngine.playEscapeFanfare();
    this.syncWall2Visuals();
    if (window.app) {
      window.app.updateHUD();
      window.app.closeModal('strategy-console-modal');
      window.app.showToast('🧭 Career Blueprint Saved! Present Portal activated — Future Portal is now OPEN!', 'reward');
    }
  }

  syncWall2Visuals() {
    const p2 = window.gameState.state.portals[2];
    const pmBadge = document.getElementById('w2-pm-badge');
    const incBadge = document.getElementById('w2-income-badge');
    const planBadge = document.getElementById('w2-planner-badge');
    const discBadge = document.getElementById('w2-disc-badge');
    const consoleHotspot = document.getElementById('w2-central-console-hotspot');
    const consoleBadge = document.getElementById('w2-console-badge');
    const preview = document.getElementById('w2-console-blueprint-preview');
    const portal = document.getElementById('w2-portal-hotspot');
    const portalCta = document.getElementById('w2-portal-action');

    if (pmBadge) {
      pmBadge.className = `tm-hotspot-pill ${p2.producerManagerDone ? 'done' : 'pending'}`;
      pmBadge.textContent = p2.producerManagerDone
        ? '✓ Producer vs Manager'
        : `🎭 Producer vs Manager • ${p2.producerManagerSorted.length}/7`;
    }
    if (incBadge) {
      const cnt = Object.keys(p2.incomeMatched).length;
      incBadge.className = `tm-hotspot-pill ${p2.incomeDone ? 'done' : 'pending'}`;
      incBadge.textContent = p2.incomeDone ? '✓ Income Portfolio' : `💼 Income Streams • ${cnt}/3`;
    }
    if (planBadge) {
      planBadge.className = `tm-hotspot-pill ${p2.scheduleDone ? 'done' : 'pending'}`;
      planBadge.textContent = p2.scheduleDone ? '✓ Weekly Planner' : '🗓️ Weekly Planner';
    }
    if (discBadge) {
      discBadge.className = `tm-hotspot-pill ${p2.scheduleDone ? 'done' : 'pending'}`;
      discBadge.textContent = p2.scheduleDone ? '✓ Discipline Locked' : '🛡️ Discipline & Clock';
    }

    if (consoleHotspot && consoleBadge) {
      consoleHotspot.classList.toggle('unlocked', p2.consoleUnlocked);
      if (p2.blueprintSaved) {
        consoleBadge.className = 'tm-hotspot-pill done';
        consoleBadge.textContent = '✓ Career Blueprint Saved (Click to Edit)';
        if (preview) {
          preview.style.display = 'grid';
          preview.innerHTML = `
            <div class="tm-console-cell"><strong>Anchor:</strong> ${window.profileReportManager.escapeHtml(p2.blueprint.anchorSkill)}</div>
            <div class="tm-console-cell"><strong>Boost:</strong> ${window.profileReportManager.escapeHtml(p2.blueprint.adjacentBoost)}</div>
            <div class="tm-console-cell"><strong>Mix:</strong> ${window.profileReportManager.escapeHtml(p2.blueprint.portfolioMix)}</div>
            <div class="tm-console-cell"><strong>Proof:</strong> ${window.profileReportManager.escapeHtml(p2.blueprint.proofOfWork)}</div>
          `;
        }
      } else if (p2.consoleUnlocked) {
        consoleBadge.className = 'tm-hotspot-pill unlocked';
        consoleBadge.textContent = '🧭 Open Central Strategy Console';
      } else {
        consoleBadge.className = 'tm-hotspot-pill locked';
        consoleBadge.textContent = '🔒 Complete Wall 2 Stations to Unlock Console';
      }
    }

    if (portal) portal.classList.toggle('active', p2.activated);
    if (portalCta) portalCta.style.display = p2.activated ? 'block' : 'none';
  }

  // ==========================================
  // WALL 3A: FEAST AND FAMINE TIMELINE
  // ==========================================
  openFeastFamineModal() {
    this.renderFeastFamineChart('initial');
    window.app.openModal('feast-famine-modal');
  }

  renderFeastFamineChart(mode) {
    const chart = document.getElementById('ff-chart-box');
    if (!chart) return;

    const months = mode === 'spend'
      ? [
          { label: 'Mo 1 (Feast)', cash: '₹80k Earned / ₹0 Saved', h: 145, color: 'linear-gradient(180deg, #2ecc71, #27ae60)' },
          { label: 'Mo 2 (Famine)', cash: '₹15k Earned • -₹10k Deficit!', h: 36, color: 'linear-gradient(180deg, #e74c3c, #c0392b)' },
          { label: 'Mo 3 (Feast)', cash: '₹75k Earned / ₹0 Saved', h: 135, color: 'linear-gradient(180deg, #2ecc71, #27ae60)' },
          { label: 'Mo 4 (Famine)', cash: '₹12k Earned • Cash Crunch!', h: 30, color: 'linear-gradient(180deg, #e74c3c, #c0392b)' }
        ]
      : mode === 'reserve'
      ? [
          { label: 'Mo 1 (Feast)', cash: '₹80k → ₹40k Saved', h: 140, color: 'linear-gradient(180deg, #2ecc71, #1e8449)' },
          { label: 'Mo 2 (Famine)', cash: '₹15k + ₹25k Buffer = Stable!', h: 95, color: 'linear-gradient(180deg, #00e5ff, #0984e3)' },
          { label: 'Mo 3 (Feast)', cash: '₹75k → ₹35k Saved', h: 135, color: 'linear-gradient(180deg, #2ecc71, #1e8449)' },
          { label: 'Mo 4 (Famine)', cash: '₹12k + ₹25k Buffer = Stable!', h: 92, color: 'linear-gradient(180deg, #00e5ff, #0984e3)' }
        ]
      : [
          { label: 'Mo 1 (Feast)', cash: '₹80,000', h: 145, color: 'linear-gradient(180deg, #2ecc71, #27ae60)' },
          { label: 'Mo 2 (Famine)', cash: '₹15,000', h: 42, color: 'linear-gradient(180deg, #e67e22, #d35400)' },
          { label: 'Mo 3 (Feast)', cash: '₹75,000', h: 135, color: 'linear-gradient(180deg, #2ecc71, #27ae60)' },
          { label: 'Mo 4 (Famine)', cash: '₹12,000', h: 36, color: 'linear-gradient(180deg, #e67e22, #d35400)' }
        ];

    chart.innerHTML = '';
    months.forEach(m => {
      const col = document.createElement('div');
      col.className = 'tm-ff-bar-col';
      col.innerHTML = `
        <div style="font-size:10.5px; color:#d1c4b8; text-align:center; min-height:28px;">${m.cash}</div>
        <div class="tm-ff-bar" style="height:${m.h}px; background:${m.color};"></div>
        <div style="font-size:11.5px; font-weight:800; color:#ffd700;">${m.label}</div>
      `;
      chart.appendChild(col);
    });
  }

  simulateFeastFamine(choice) {
    const p3 = window.gameState.state.portals[3];
    const banner = document.getElementById('ff-outcome-banner');
    const doneBtn = document.getElementById('ff-done-btn');

    this.renderFeastFamineChart(choice);

    if (choice === 'spend') {
      p3.feastFamineExploredSpend = true;
      if (window.soundEngine) window.soundEngine.playError();
      if (banner) {
        banner.className = 'tm-inline-feedback error';
        banner.textContent = '⚠ Consequence: Spending all surplus in Month 1 & 3 leaves you in a painful cash deficit during low-income Months 2 & 4! Now test "Reserve Surplus".';
        banner.style.display = 'block';
      }
    } else {
      p3.feastFamineExploredReserve = true;
      p3.feastFamineDone = true;
      window.gameState.addXP(80);
      if (window.soundEngine) window.soundEngine.playSuccess();
      if (banner) {
        banner.className = 'tm-inline-feedback success';
        banner.textContent = '✓ Smart Strategy! Reserving Feast-month surplus smooths out Famine months so your essential bills stay covered stress-free.';
        banner.style.display = 'block';
      }
      if (doneBtn) doneBtn.style.display = 'block';
      this.checkWall3StationsComplete();
    }

    window.gameState.save();
    this.syncWall3Visuals();
    if (window.app) window.app.updateHUD();
  }

  // ==========================================
  // WALL 3B: BUFFER FUND ENERGY CONTAINER
  // ==========================================
  openBufferFundModal() {
    this.renderBufferFundUI();
    window.app.openModal('buffer-fund-modal');
  }

  renderBufferFundUI() {
    const p3 = window.gameState.state.portals[3];
    const pct = Math.min(100, Math.round((p3.bufferAmount / 150000) * 100));
    const months = (p3.bufferAmount / 25000).toFixed(1);

    document.getElementById('tm-buffer-fill').style.height = `${pct}%`;
    document.getElementById('tm-buffer-amount').textContent = `₹${p3.bufferAmount.toLocaleString()}`;
    document.getElementById('tm-buffer-months').textContent = `${months} / 3–6 Months`;
    document.getElementById('tm-surplus-available').textContent = `₹${p3.surplusAvailable.toLocaleString()}`;

    const doneBtn = document.getElementById('buffer-done-btn');
    if (doneBtn) doneBtn.style.display = p3.bufferDone ? 'block' : 'none';
  }

  transferToBuffer(amount) {
    const p3 = window.gameState.state.portals[3];
    const fb = document.getElementById('buffer-feedback-banner');
    if (p3.surplusAvailable < amount) {
      if (window.app) window.app.showToast('No remaining Feast surplus to transfer!', 'normal');
      return;
    }

    p3.surplusAvailable -= amount;
    p3.bufferAmount += amount;
    if (window.soundEngine) window.soundEngine.playSuccess();

    if (fb) {
      fb.className = 'tm-inline-feedback info';
      fb.textContent = `Moved ₹${amount.toLocaleString()} into your Buffer Reserve! (${(p3.bufferAmount / 25000).toFixed(1)} months covered). Now test a Slow Month!`;
      fb.style.display = 'block';
    }

    if (p3.bufferAmount >= 75000 && p3.slowMonthTested && !p3.bufferDone) {
      p3.bufferDone = true;
      window.gameState.addXP(100);
      this.checkWall3StationsComplete();
    }

    window.gameState.save();
    this.renderBufferFundUI();
    this.syncWall3Visuals();
    if (window.app) window.app.updateHUD();
  }

  spendSurplusInstead() {
    const p3 = window.gameState.state.portals[3];
    const fb = document.getElementById('buffer-feedback-banner');
    if (p3.surplusAvailable >= 25000) {
      p3.surplusAvailable -= 25000;
    }
    if (window.soundEngine) window.soundEngine.playError();
    if (fb) {
      fb.className = 'tm-inline-feedback error';
      fb.textContent = '⚠ If you spend your Feast surplus on impulse upgrades, your Buffer Fund stays low when a slow month hits!';
      fb.style.display = 'block';
    }
    window.gameState.save();
    this.renderBufferFundUI();
  }

  testSlowMonth() {
    const p3 = window.gameState.state.portals[3];
    const fb = document.getElementById('buffer-feedback-banner');

    if (p3.bufferAmount < 75000 && !p3.slowMonthTested) {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = `🌩️ Slow Month Hit! Your Buffer (${(p3.bufferAmount / 25000).toFixed(1)} months) is below the 3-month (₹75,000) safety threshold. Build at least 3 months first!`;
        fb.style.display = 'block';
      }
      return;
    }

    if (p3.bufferAmount < 25000) {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = '⚠ Your Buffer Fund is depleted! Transfer more surplus from Feast Months to replenish your safety reserve.';
        fb.style.display = 'block';
      }
      return;
    }

    p3.bufferAmount -= 25000;
    p3.slowMonthTested = true;
    if (!p3.bufferDone) {
      p3.bufferDone = true;
      window.gameState.addXP(100);
    }
    window.gameState.save();
    if (window.soundEngine) window.soundEngine.playSuccess();

    if (fb) {
      fb.className = 'tm-inline-feedback success';
      fb.textContent = `✓ Slow Month Survived! ₹25,000 covered slow-month expenses from your reserve (Remaining Buffer: ₹${p3.bufferAmount.toLocaleString()}).`;
      fb.style.display = 'block';
    }

    this.checkWall3StationsComplete();
    this.renderBufferFundUI();
    this.syncWall3Visuals();
    if (window.app) window.app.updateHUD();
  }

  // ==========================================
  // WALL 3C: BUSINESS VS PERSONAL MONEY
  // ==========================================
  openMoneySeparationModal() {
    this.selectedMoneyItemId = null;
    this.renderMoneySeparationModal();
    window.app.openModal('money-separation-modal');
  }

  renderMoneySeparationModal() {
    const p3 = window.gameState.state.portals[3];
    const items = window.TIME_MACHINE_CONTENT.moneySeparationItems;
    const tray = document.getElementById('sep-items-tray');
    const bizList = document.getElementById('sep-business-list');
    const persList = document.getElementById('sep-personal-list');
    const doneBtn = document.getElementById('sep-done-btn');

    if (tray) tray.innerHTML = '';
    if (bizList) bizList.innerHTML = '';
    if (persList) persList.innerHTML = '';

    items.forEach(item => {
      if (p3.moneySeparated.includes(item.id)) {
        const div = document.createElement('div');
        div.className = 'tm-sorted-item';
        div.textContent = `✓ ${item.text}`;
        (item.target === 'business' ? bizList : persList)?.appendChild(div);
      } else {
        const chip = document.createElement('div');
        chip.className = `tm-drag-chip ${this.selectedMoneyItemId === item.id ? 'selected' : ''}`;
        chip.textContent = item.text;
        chip.draggable = true;
        chip.ondragstart = (e) => {
          e.dataTransfer.setData('text/plain', item.id);
          this.selectedMoneyItemId = item.id;
        };
        chip.onclick = () => {
          this.selectedMoneyItemId = this.selectedMoneyItemId === item.id ? null : item.id;
          if (window.soundEngine) window.soundEngine.playClick();
          this.renderMoneySeparationModal();
        };
        tray?.appendChild(chip);
      }
    });

    if (doneBtn) doneBtn.style.display = p3.moneySeparationDone ? 'block' : 'none';
  }

  dropMoneyItem(event, target) {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || this.selectedMoneyItemId;
    if (id) this.assignMoneyItem(id, target);
  }

  assignSelectedMoneyItem(target) {
    if (this.selectedMoneyItemId) this.assignMoneyItem(this.selectedMoneyItemId, target);
  }

  assignMoneyItem(itemId, target) {
    const p3 = window.gameState.state.portals[3];
    if (p3.moneySeparated.includes(itemId)) return;
    const item = window.TIME_MACHINE_CONTENT.moneySeparationItems.find(m => m.id === itemId);
    if (!item) return;

    const fb = document.getElementById('sep-feedback-banner');
    if (item.target === target) {
      p3.moneySeparated.push(itemId);
      this.selectedMoneyItemId = null;
      window.gameState.addXP(30);
      if (window.soundEngine) window.soundEngine.playSuccess();

      if (fb) {
        fb.className = 'tm-inline-feedback success';
        fb.textContent = `✓ ${item.note}`;
        fb.style.display = 'block';
      }

      if (p3.moneySeparated.length === window.TIME_MACHINE_CONTENT.moneySeparationItems.length) {
        p3.moneySeparationDone = true;
        this.checkWall3StationsComplete();
      }
      window.gameState.save();
      this.renderMoneySeparationModal();
      this.syncWall3Visuals();
      if (window.app) window.app.updateHUD();
    } else {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Keep client revenue, taxes & work tools in Business Money; household living & owner salary belong in Personal Money!';
        fb.style.display = 'block';
      }
    }
  }

  checkWall3StationsComplete() {
    const p3 = window.gameState.state.portals[3];
    if (p3.feastFamineDone && p3.bufferDone && p3.moneySeparationDone) {
      if (window.app) {
        window.app.showToast('🔓 Financial Stability Challenges Complete! Knowledge Box 10.2 is now UNLOCKED!', 'reward');
      }
    }
  }

  openWall3KnowledgeBox() {
    const p3 = window.gameState.state.portals[3];
    if (!p3.feastFamineDone || !p3.bufferDone || !p3.moneySeparationDone) {
      if (window.soundEngine) window.soundEngine.playError();
      if (window.app) {
        window.app.showToast('🔒 Complete Feast & Famine, Buffer Fund, and Money Separation to unlock Module 10.2 Video!', 'error');
      }
      return;
    }
    window.roomController.startKnowledgeBox(2, () => {
      this.syncAllWallVisuals();
      if (window.app) {
        window.app.showToast('🟡 Future Portal Activated! Proceed to Wall 4 – The Stability Portal.', 'reward');
      }
    });
  }

  syncWall3Visuals() {
    const p3 = window.gameState.state.portals[3];
    const ffBadge = document.getElementById('w3-ff-badge');
    const bufBadge = document.getElementById('w3-buffer-badge');
    const sepBadge = document.getElementById('w3-sep-badge');
    const kbBadge = document.getElementById('w3-kb-badge');
    const portal = document.getElementById('w3-portal-hotspot');
    const portalCta = document.getElementById('w3-portal-action');

    if (ffBadge) {
      ffBadge.className = `tm-hotspot-pill ${p3.feastFamineDone ? 'done' : 'pending'}`;
      ffBadge.textContent = p3.feastFamineDone ? '✓ Feast & Famine' : '📈 Feast & Famine • Explore';
    }
    if (bufBadge) {
      const pct = Math.min(100, Math.round((p3.bufferAmount / 75000) * 100));
      bufBadge.className = `tm-hotspot-pill ${p3.bufferDone ? 'done' : 'pending'}`;
      bufBadge.textContent = p3.bufferDone ? '✓ Buffer Reserve Ready' : `🏺 Buffer Fund • ${pct}%`;
    }
    if (sepBadge) {
      sepBadge.className = `tm-hotspot-pill ${p3.moneySeparationDone ? 'done' : 'pending'}`;
      sepBadge.textContent = p3.moneySeparationDone
        ? '✓ Accounts Separated'
        : `💼 Money Separation • ${p3.moneySeparated.length}/6`;
    }

    const readyForKb = p3.feastFamineDone && p3.bufferDone && p3.moneySeparationDone;
    if (kbBadge) {
      if (p3.activated) {
        kbBadge.className = 'tm-hotspot-pill done';
        kbBadge.textContent = '✓ Module 10.2 Watched';
      } else if (readyForKb) {
        kbBadge.className = 'tm-hotspot-pill unlocked';
        kbBadge.textContent = '🔓 Watch Module 10.2 Video';
      } else {
        kbBadge.className = 'tm-hotspot-pill locked';
        kbBadge.textContent = '🔒 Complete 3 Challenges to Unlock Video';
      }
    }

    if (portal) portal.classList.toggle('active', p3.activated);
    if (portalCta) portalCta.style.display = p3.activated ? 'block' : 'none';
  }

  // ==========================================
  // WALL 4A: DIGITAL TOOLS CHALLENGE
  // ==========================================
  openDigitalToolsModal() {
    this.selectedToolPurposeId = null;
    this.renderDigitalToolsModal();
    window.app.openModal('digital-tools-modal');
  }

  renderDigitalToolsModal() {
    const p4 = window.gameState.state.portals[4];
    const items = window.TIME_MACHINE_CONTENT.digitalToolsPurposes;
    const tray = document.getElementById('tools-purposes-tray');
    if (tray) tray.innerHTML = '';

    items.forEach(item => {
      const matched = !!p4.toolsMatched[item.target];
      if (!matched) {
        const chip = document.createElement('div');
        chip.className = `tm-drag-chip ${this.selectedToolPurposeId === item.id ? 'selected' : ''}`;
        chip.textContent = item.label;
        chip.draggable = true;
        chip.ondragstart = (e) => {
          e.dataTransfer.setData('text/plain', item.id);
          this.selectedToolPurposeId = item.id;
        };
        chip.onclick = () => {
          this.selectedToolPurposeId = this.selectedToolPurposeId === item.id ? null : item.id;
          if (window.soundEngine) window.soundEngine.playClick();
          this.renderDigitalToolsModal();
        };
        tray?.appendChild(chip);
      }

      const slot = document.getElementById(`tool-slot-${item.target}`);
      if (slot) {
        if (matched) {
          slot.className = 'tm-match-slot filled';
          slot.textContent = `✓ ${item.label}`;
          slot.parentElement?.classList.add('matched');
        } else {
          slot.className = 'tm-match-slot';
          slot.textContent = 'Drop or click purpose';
          slot.parentElement?.classList.remove('matched');
        }
      }
    });

    const doneBtn = document.getElementById('tools-done-btn');
    if (doneBtn) doneBtn.style.display = p4.toolsDone ? 'block' : 'none';
  }

  dropToolPurpose(event, target) {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || this.selectedToolPurposeId;
    if (id) this.assignToolPurpose(id, target);
  }

  assignSelectedTool(target) {
    if (this.selectedToolPurposeId) this.assignToolPurpose(this.selectedToolPurposeId, target);
  }

  assignToolPurpose(purposeId, target) {
    const p4 = window.gameState.state.portals[4];
    const item = window.TIME_MACHINE_CONTENT.digitalToolsPurposes.find(t => t.id === purposeId);
    if (!item) return;

    const fb = document.getElementById('tools-feedback-banner');
    if (item.target === target) {
      p4.toolsMatched[target] = true;
      this.selectedToolPurposeId = null;
      window.gameState.addXP(40);
      if (window.soundEngine) window.soundEngine.playSuccess();
      if (fb) {
        fb.className = 'tm-inline-feedback success';
        fb.textContent = `✓ ${item.note}`;
        fb.style.display = 'block';
      }
      if (Object.keys(p4.toolsMatched).length === 3) {
        p4.toolsDone = true;
        this.checkWall4Complete();
      }
      window.gameState.save();
      this.renderDigitalToolsModal();
      this.syncWall4Visuals();
      if (window.app) window.app.updateHUD();
    } else {
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = 'Match each tool to its primary job: Invoicing (billing), PM (tasks/deadlines), Auto-Tax (tax reserves).';
        fb.style.display = 'block';
      }
    }
  }

  // ==========================================
  // WALL 4B: FAMILY COMMUNICATION SCENARIO
  // ==========================================
  openFamilyCommModal() {
    const p4 = window.gameState.state.portals[4];
    const list = document.getElementById('family-options-list');
    const fb = document.getElementById('family-feedback-banner');
    const doneBtn = document.getElementById('family-done-btn');
    if (fb) fb.style.display = 'none';
    if (doneBtn) doneBtn.style.display = p4.familyDone ? 'block' : 'none';

    if (list) {
      list.innerHTML = '';
      window.TIME_MACHINE_CONTENT.familyOptions.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = `quiz-option-btn ${p4.familyDone && opt.correct ? 'correct' : ''}`;
        btn.textContent = opt.text;
        btn.onclick = () => {
          if (opt.correct) {
            p4.familyDone = true;
            btn.classList.add('correct');
            window.gameState.addXP(90);
            window.gameState.save();
            if (window.soundEngine) window.soundEngine.playSuccess();
            if (fb) {
              fb.className = 'tm-inline-feedback success';
              fb.textContent = `✓ ${opt.feedback}`;
              fb.style.display = 'block';
            }
            if (doneBtn) doneBtn.style.display = 'block';
            this.checkWall4Complete();
            this.syncWall4Visuals();
            if (window.app) window.app.updateHUD();
          } else {
            btn.classList.add('wrong');
            if (window.soundEngine) window.soundEngine.playError();
            if (fb) {
              fb.className = 'tm-inline-feedback error';
              fb.textContent = opt.feedback;
              fb.style.display = 'block';
            }
          }
        };
        list.appendChild(btn);
      });
    }
    window.app.openModal('family-comm-modal');
  }

  // ==========================================
  // WALL 4C: SUPPORT NETWORK CONNECTION MAP
  // ==========================================
  openSupportNetworkModal() {
    this.syncSupportNetworkModal();
    window.app.openModal('support-network-modal');
  }

  connectSupportNode(nodeId) {
    const p4 = window.gameState.state.portals[4];
    if (!p4.supportConnected.includes(nodeId)) {
      p4.supportConnected.push(nodeId);
      window.gameState.addXP(35);
      if (window.soundEngine) window.soundEngine.playSuccess();
    }

    if (p4.supportConnected.length === 3 && !p4.supportDone) {
      p4.supportDone = true;
      this.checkWall4Complete();
    }

    window.gameState.save();
    this.syncSupportNetworkModal();
    this.syncWall4Visuals();
    if (window.app) window.app.updateHUD();
  }

  syncSupportNetworkModal() {
    const p4 = window.gameState.state.portals[4];
    ['community', 'buddy', 'stack'].forEach(id => {
      const node = document.getElementById(`net-node-${id}`);
      if (node) {
        const connected = p4.supportConnected.includes(id);
        node.classList.toggle('connected', connected);
        const status = node.querySelector('.tm-net-status');
        if (status) status.textContent = connected ? '✓ Connected to You Inc.' : 'Click to Connect';
      }
    });

    const fb = document.getElementById('support-feedback-banner');
    const doneBtn = document.getElementById('support-done-btn');
    if (p4.supportDone) {
      if (fb) {
        fb.className = 'tm-inline-feedback success';
        fb.textContent = '✓ Your Support Network is live: Co-working/Digital Communities + Accountability Buddy + Fellow Gig Workers!';
        fb.style.display = 'block';
      }
      if (doneBtn) doneBtn.style.display = 'block';
    } else {
      if (fb) fb.style.display = 'none';
      if (doneBtn) doneBtn.style.display = 'none';
    }
  }

  checkWall4Complete() {
    const p4 = window.gameState.state.portals[4];
    if (p4.toolsDone && p4.familyDone && p4.supportDone && !p4.activated) {
      p4.activated = true;
      window.gameState.unlockBadge('stability_builder');
      window.gameState.save();
      if (window.soundEngine) window.soundEngine.playClockChime();
      if (window.app) {
        window.app.showToast('💚 Stability Portal ACTIVATED! Click Final Assessment to meet Your Future Self!', 'reward');
      }
    }
  }

  syncWall4Visuals() {
    const p4 = window.gameState.state.portals[4];
    const toolsBadge = document.getElementById('w4-tools-badge');
    const famBadge = document.getElementById('w4-family-badge');
    const supBadge = document.getElementById('w4-support-badge');
    const finalBadge = document.getElementById('w4-final-badge');
    const portal = document.getElementById('w4-portal-hotspot');
    const portalCta = document.getElementById('w4-portal-action');

    if (toolsBadge) {
      const cnt = Object.keys(p4.toolsMatched).length;
      toolsBadge.className = `tm-hotspot-pill ${p4.toolsDone ? 'done' : 'pending'}`;
      toolsBadge.textContent = p4.toolsDone ? '✓ Digital Tools' : `🛠️ Digital Tools • ${cnt}/3`;
    }
    if (famBadge) {
      famBadge.className = `tm-hotspot-pill ${p4.familyDone ? 'done' : 'pending'}`;
      famBadge.textContent = p4.familyDone ? '✓ Family Aligned' : '💬 Family Communication';
    }
    if (supBadge) {
      supBadge.className = `tm-hotspot-pill ${p4.supportDone ? 'done' : 'pending'}`;
      supBadge.textContent = p4.supportDone ? '✓ Network Connected' : `🤝 Support Network • ${p4.supportConnected.length}/3`;
    }
    if (finalBadge) {
      if (p4.finalCompleted) {
        finalBadge.className = 'tm-hotspot-pill done';
        finalBadge.textContent = '✓ Future Unlocked (View Result)';
      } else if (p4.activated) {
        finalBadge.className = 'tm-hotspot-pill unlocked';
        finalBadge.textContent = '🚀 Start Final Assessment (6 MCQs)';
      } else {
        finalBadge.className = 'tm-hotspot-pill locked';
        finalBadge.textContent = '🔒 Complete 3 Challenges to Unlock';
      }
    }

    if (portal) portal.classList.toggle('active', p4.activated);
    if (portalCta) portalCta.style.display = p4.activated ? 'block' : 'none';
  }

  // ==========================================
  // FINAL DESTINATION: YOUR FUTURE SELF (6 MCQs)
  // ==========================================
  openFinalAssessmentModal() {
    const p4 = window.gameState.state.portals[4];
    if (!p4.activated) {
      if (window.soundEngine) window.soundEngine.playError();
      if (window.app) {
        window.app.showToast('🔒 Complete Digital Tools, Family Communication, and Support Network on Wall 4 first!', 'error');
      }
      return;
    }

    if (p4.finalCompleted) {
      this.showFinalUnlockScreen();
      window.app.openModal('final-assessment-modal');
      return;
    }

    this.finalMCQIndex = 0;
    this.finalMCQScore = 0;
    document.getElementById('final-quiz-stage').style.display = 'block';
    document.getElementById('final-unlock-stage').style.display = 'none';
    document.getElementById('final-failed-stage').style.display = 'none';
    const passingScore = window.TIME_MACHINE_CONTENT.assessment.passingScore;
    const minimumCorrect = Math.ceil(window.TIME_MACHINE_CONTENT.finalMCQs.length * passingScore / 100);
    document.getElementById('final-pass-requirement').textContent =
      `Pass mark: ${passingScore}% — at least ${minimumCorrect}/${window.TIME_MACHINE_CONTENT.finalMCQs.length} correct.`;
    this.renderFinalMCQ();
    window.app.openModal('final-assessment-modal');
  }

  renderFinalMCQ() {
    const mcqs = window.TIME_MACHINE_CONTENT.finalMCQs;
    const q = mcqs[this.finalMCQIndex];
    if (!q) return;

    this.finalMCQAnswered = false;
    document.getElementById('final-q-progress').textContent = `ASSESSMENT QUESTION ${this.finalMCQIndex + 1} OF ${mcqs.length}`;
    document.getElementById('final-q-score').textContent =
      `Score: ${this.finalMCQScore} / ${mcqs.length} (${Math.round(this.finalMCQScore / mcqs.length * 100)}%)`;
    document.getElementById('final-q-question').textContent = q.question;

    const fb = document.getElementById('final-q-feedback');
    const nextBtn = document.getElementById('final-q-next-btn');
    if (fb) fb.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';

    const optsEl = document.getElementById('final-q-options');
    optsEl.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.innerHTML = `<span style="font-weight:800; color:#ffd700;">${String.fromCharCode(65 + idx)}.</span> <span>${opt}</span>`;
      btn.onclick = () => this.answerFinalMCQ(idx, btn);
      optsEl.appendChild(btn);
    });
  }

  answerFinalMCQ(selectedIdx, btnEl) {
    if (this.finalMCQAnswered) return;
    const mcqs = window.TIME_MACHINE_CONTENT.finalMCQs;
    const q = mcqs[this.finalMCQIndex];
    const fb = document.getElementById('final-q-feedback');
    const nextBtn = document.getElementById('final-q-next-btn');

    this.finalMCQAnswered = true;
    document.querySelectorAll('#final-q-options .quiz-option-btn').forEach((button, index) => {
      button.disabled = true;
      if (index === q.correct) button.classList.add('correct');
    });

    if (selectedIdx === q.correct) {
      this.finalMCQScore++;
      btnEl.classList.add('correct');
      if (window.soundEngine) window.soundEngine.playSuccess();

      if (fb) {
        fb.className = 'tm-inline-feedback success';
        fb.textContent = `✓ Correct! ${q.explanation}`;
        fb.style.display = 'block';
      }
    } else {
      btnEl.classList.add('wrong');
      if (window.soundEngine) window.soundEngine.playError();
      if (fb) {
        fb.className = 'tm-inline-feedback error';
        fb.textContent = `Incorrect. ${q.explanation}`;
        fb.style.display = 'block';
      }
    }
    const percent = Math.round(this.finalMCQScore / mcqs.length * 100);
    document.getElementById('final-q-score').textContent =
      `Score: ${this.finalMCQScore} / ${mcqs.length} (${percent}%)`;
    if (nextBtn) {
      nextBtn.style.display = 'block';
      nextBtn.textContent = this.finalMCQIndex + 1 < mcqs.length ? 'NEXT QUESTION →' : 'VIEW ASSESSMENT RESULT →';
    }
  }

  nextFinalMCQ() {
    const mcqs = window.TIME_MACHINE_CONTENT.finalMCQs;
    this.finalMCQIndex++;
    if (this.finalMCQIndex < mcqs.length) {
      this.renderFinalMCQ();
    } else {
      const p4 = window.gameState.state.portals[4];
      const passingScore = window.TIME_MACHINE_CONTENT.assessment.passingScore;
      const minimumCorrect = Math.ceil(mcqs.length * passingScore / 100);
      const scorePercent = Math.round((this.finalMCQScore / mcqs.length) * 100);
      p4.finalScore = this.finalMCQScore;
      p4.finalScorePercent = scorePercent;
      p4.finalAttempted = true;
      p4.finalCompleted = this.finalMCQScore >= minimumCorrect;
      window.gameState.save();
      if (!p4.finalCompleted) {
        this.showFinalAssessmentFailure(this.finalMCQScore, mcqs.length, scorePercent, minimumCorrect, passingScore);
        return;
      }

      window.gameState.unlockBadge('future_unlocked');
      window.gameState.addXP(300);
      window.gameState.addItem({
        id: 'inspirebiz_pass',
        name: 'InspireBIZ CEO Pass',
        icon: '🚀',
        type: 'launch_pass',
        desc: 'FUTURE UNLOCKED – YOU ARE THE CEO OF YOU INC.!'
      });
      window.gameState.save();

      if (window.soundEngine) window.soundEngine.playEscapeFanfare();
      this.syncWall4Visuals();
      if (window.app) window.app.updateHUD();
      this.showFinalUnlockScreen();
    }
  }

  showFinalAssessmentFailure(score, total, percent, minimumCorrect, passingScore) {
    document.getElementById('final-quiz-stage').style.display = 'none';
    document.getElementById('final-unlock-stage').style.display = 'none';
    document.getElementById('final-failed-stage').style.display = 'block';
    document.getElementById('final-failed-score').textContent = `${score} / ${total} (${percent}%)`;
    document.getElementById('final-failed-requirement').textContent =
      `You need at least ${minimumCorrect}/${total} correct (the ${passingScore}% pass mark). Review the learning stations and retake the assessment.`;
  }

  showFinalUnlockScreen() {
    const state = window.gameState.state;
    const p4 = state.portals[4];
    document.getElementById('final-quiz-stage').style.display = 'none';
    document.getElementById('final-unlock-stage').style.display = 'block';
    document.getElementById('final-stat-score').textContent =
      `${p4.finalScore} / ${window.TIME_MACHINE_CONTENT.finalMCQs.length} (${p4.finalScorePercent}%)`;
    document.getElementById('final-stat-xp').textContent = state.player.xp;
    document.getElementById('final-blueprint-summary').innerHTML =
      window.profileReportManager.renderBlueprintHTML(state.portals[2].blueprint);
  }

  syncAllWallVisuals() {
    this.syncWall1Visuals();
    this.syncWall2Visuals();
    this.syncWall3Visuals();
    this.syncWall4Visuals();
  }
}

window.puzzleManager = new PuzzleManager();
