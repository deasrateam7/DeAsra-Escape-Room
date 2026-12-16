/**
 * INSPIRE SPL ESCAPE ROOM
 * MODULE 7: THE BLACKWOOD INVESTIGATION — THE MYSTERY OF THE MISSING TRUTH
 * State Manager & Gate Evaluator
 */

const MODULE7_STORAGE_KEY = 'BLACKWOOD_INVESTIGATION_STATE_V1';

class Module7State {
  constructor() {
    this.defaultState = {
      currentRoom: 'manor',
      currentWall: 1,
      visitedWalls: { 1: true },
      nestedEvidenceCollected: {},
      inv1: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, activityCompleted: true, assessmentCompleted: false, assessmentScore: 0, sealAwarded: false },
      inv2: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, activityCompleted: true, assessmentCompleted: true, assessmentScore: null, sealAwarded: false },
      inv3: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, activityCompleted: false, assessmentCompleted: true, assessmentScore: null, sealAwarded: false },
      inv4: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, activityCompleted: true, assessmentCompleted: false, assessmentScore: 0, sealAwarded: false },
      inv5: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, activityCompleted: false, assessmentCompleted: true, assessmentScore: null, sealAwarded: false },
      inv6: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, activityCompleted: false, assessmentCompleted: true, assessmentScore: null, sealAwarded: false },
      inv7: { clueDiscovered: false, puzzleSolved: false, kbUnlocked: false, videoStarted: false, videoProgress: 0, videoCompleted: false, lessonReviewed: false, finalChallengeCompleted: false, activityCompleted: true, assessmentCompleted: false, assessmentScore: 0, sealAwarded: false },
      assessmentAnswers: {},
      activity3Responses: null,
      activity5Responses: null,
      activity6Responses: null,
      inv2LockState: { AUTHORITY: null, EVIDENCE: null, MOTIVATION: null },
      inv3FragmentOrder: [],
      inv3CodeEntered: '',
      inv4ConnectedGroups: [],
      inv4CodeEntered: '',
      inv5SelectedTask: null,
      inv6SelectedFailures: [],
      inv7CardOrder: [],
      inv7FinalChallengeAnswer: null,
      inv7FeedbackLoopOrder: [],
      finalExitUnlocked: false,
      completed: false
    };
    this.state = this.load();
  }

  load() {
    const defaults = JSON.parse(JSON.stringify(this.defaultState));
    try {
      const saved = localStorage.getItem(MODULE7_STORAGE_KEY) || sessionStorage.getItem(MODULE7_STORAGE_KEY);
      if (!saved) return defaults;
      const parsed = JSON.parse(saved);
      const restored = { ...defaults, ...parsed };
      const savedWall = Number(parsed.currentWall) || 1;
      restored.currentWall = parsed.currentRoom === 'chamber' && savedWall <= 3
        ? savedWall + 4
        : savedWall;
      restored.currentWall = Math.max(1, Math.min(7, restored.currentWall));
      restored.currentRoom = 'manor';
      delete restored.room2Unlocked;
      restored.visitedWalls = { ...defaults.visitedWalls, ...(parsed.visitedWalls || {}) };
      restored.nestedEvidenceCollected = { ...(parsed.nestedEvidenceCollected || {}) };
      for (let invId = 1; invId <= 7; invId++) {
        const key = `inv${invId}`;
        restored[key] = { ...defaults[key], ...parsed[key] };
      }
      return restored;
    } catch (error) {
      console.error('Unable to load saved investigation progress.', error);
      return defaults;
    }
  }

  save() {
    try {
      const s = JSON.stringify(this.state);
      localStorage.setItem(MODULE7_STORAGE_KEY, s);
      sessionStorage.setItem(MODULE7_STORAGE_KEY, s);
    } catch (error) {
      console.error('Unable to save investigation progress.', error);
    }
    if (window.gameState && window.gameState.state.rooms[7]) {
      const r7 = window.gameState.state.rooms[7];
      const p = this.getProgress();
      r7.progress = p.totalSealsAwarded * Math.floor(100 / 7);
      if (p.allComplete) { r7.status = 'completed'; r7.escaped = true; r7.progress = 100; }
      else if (p.totalSealsAwarded > 0) r7.status = 'in_progress';
      window.gameState.save();
    }
  }

  reset() {
    this.state = JSON.parse(JSON.stringify(this.defaultState));
    try {
      localStorage.removeItem(MODULE7_STORAGE_KEY);
      sessionStorage.removeItem(MODULE7_STORAGE_KEY);
    } catch (error) {
      console.error('Unable to clear saved investigation progress.', error);
    }
  }

  getProgress() {
    const s = this.state;
    const sealed = (n) => s[`inv${n}`]?.sealAwarded === true;
    const firstFourComplete = sealed(1) && sealed(2) && sealed(3) && sealed(4);
    const allComplete = [1, 2, 3, 4, 5, 6, 7].every(sealed);
    return {
      inv1: { ...s.inv1 }, inv2: { ...s.inv2 }, inv3: { ...s.inv3 }, inv4: { ...s.inv4 },
      inv5: { ...s.inv5 }, inv6: { ...s.inv6 }, inv7: { ...s.inv7 },
      firstFourComplete, allComplete,
      finalExitUnlocked: s.finalExitUnlocked || allComplete,
      totalSealsAwarded: [1,2,3,4,5,6,7].filter(n => sealed(n)).length
    };
  }

  hasLessonCompletion(invId) {
    const inv = this.state[`inv${invId}`];
    return Boolean(inv && (inv.videoCompleted || inv.lessonReviewed));
  }

  collectNestedEvidence(wall) {
    const scene = window.MODULE7_DATA?.nestedScenes?.[wall];
    if (!scene || !window.gameState) {
      console.error(`Unable to collect nested evidence for wall ${wall}: investigation data is unavailable.`);
      return false;
    }
    if (this.state.nestedEvidenceCollected[wall]) return false;

    this.state.nestedEvidenceCollected[wall] = true;
    const added = window.gameState.addItem({
      id: `BLACKWOOD_EVIDENCE_WALL_${wall}`,
      name: scene.itemName,
      icon: scene.itemIcon,
      type: 'case_evidence',
      desc: scene.clue
    });
    if (added) window.gameState.addXP(25);
    this.save();
    return added;
  }

  discoverClue(invId) {
    const inv = this.state[`inv${invId}`];
    if (!inv || inv.clueDiscovered) return;
    inv.clueDiscovered = true;
    if (window.gameState) window.gameState.unlockBadge('first_clue');
    this.save();
  }

  solvePuzzle(invId) {
    const inv = this.state[`inv${invId}`];
    if (!inv || inv.puzzleSolved) return;
    inv.puzzleSolved = true;
    inv.kbUnlocked = true;
    if (window.gameState) {
      window.gameState.addXP(50);
      const unlockedArchives = Object.values(this.state).filter(value => value && value.kbUnlocked).length;
      if (unlockedArchives >= 3) window.gameState.unlockBadge('kb_master');
    }
    this.save();
  }

  startVideo(invId) {
    const inv = this.state[`inv${invId}`];
    if (!inv || !inv.puzzleSolved || inv.videoCompleted) return;
    inv.videoStarted = true;
    this.save();
  }

  updateVideoProgress(invId, percent) {
    const inv = this.state[`inv${invId}`];
    if (!inv || !inv.videoStarted || inv.videoCompleted || !Number.isFinite(percent)) return;
    const progress = Math.max(0, Math.min(99, Math.floor(percent)));
    if (progress === inv.videoProgress) return;
    inv.videoProgress = progress;
    this.save();
  }

  completeVideo(invId) {
    const inv = this.state[`inv${invId}`];
    if (!inv || !inv.puzzleSolved || !inv.videoStarted || inv.videoCompleted) return false;
    inv.videoProgress = 100;
    inv.videoCompleted = true;
    this.save();
    return true;
  }

  completeKnowledgeReview(invId) {
    const inv = this.state[`inv${invId}`];
    const knowledgeBox = window.MODULE7_DATA?.[`inv${invId}`]?.knowledgeBox;
    if (!inv || !inv.puzzleSolved || inv.videoCompleted || knowledgeBox?.videoUrl || !knowledgeBox?.lessonSummary) return false;
    inv.lessonReviewed = true;
    this.save();
    return true;
  }

  completeActivity(invId, responses) {
    const inv = this.state[`inv${invId}`];
    if (!inv || !this.hasLessonCompletion(invId)) return false;
    inv.activityCompleted = true;
    if (responses) this.state[`activity${invId}Responses`] = responses;
    this.save();
    return true;
  }

  completeAssessment(invId, score) {
    const inv = this.state[`inv${invId}`];
    const assessment = window.MODULE7_DATA?.[`assessment7${invId}`];
    if (!inv || !this.hasLessonCompletion(invId) || !assessment || score < assessment.passingScore) return false;
    inv.assessmentCompleted = true;
    this.state[`inv${invId}`].assessmentScore = score;
    this.save();
    return true;
  }

  awardSeal(invId) {
    const invState = this.state[`inv${invId}`];
    if (!invState) return this.getProgress();
    if (invState.sealAwarded) return this.getProgress();
    if (!invState.puzzleSolved || !this.hasLessonCompletion(invId) || !invState.activityCompleted || !invState.assessmentCompleted) {
      return this.getProgress();
    }
    invState.sealAwarded = true;
    const invData = window.MODULE7_DATA?.investigations?.find(i => i.id === invId);
    if (invData && window.gameState) {
      window.gameState.addItem({
        id: invData.sealId,
        name: `Case Seal ${String(invId).padStart(2,'0')}: ${invData.title}`,
        icon: invData.sealIcon,
        type: 'case_seal',
        desc: `Awarded for completing Investigation ${invData.invNum}: ${invData.topic}`
      });
      window.gameState.addXP(100);
      if (invId === 4) {
        window.gameState.unlockBadge('puzzle_art');
      }
    }
    const p = this.getProgress();
    if (p.allComplete && !this.state.finalExitUnlocked) this.state.finalExitUnlocked = true;
    this.save();
    return p;
  }

  completeModule7() {
    if (this.state.completed || !this.getProgress().allComplete) return false;
    this.state.completed = true;
    this.state.finalExitUnlocked = true;
    this.save();
    if (window.gameState) {
      window.gameState.unlockBadge('entrepreneur_master');
      window.gameState.save();
    }
    return true;
  }
}

window.module7State = new Module7State();
