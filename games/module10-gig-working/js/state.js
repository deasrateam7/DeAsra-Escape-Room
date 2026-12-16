/**
 * MODULE 10 – GIG WORKING: THE TIME MACHINE
 * Persistent Game State Manager with SessionStorage Support
 */

const STORAGE_KEY = 'M10_GIG_TIME_MACHINE_STATE_V1';

class GameState {
  constructor() {
    this.defaultState = {
      player: {
        id: 'CEO_' + Math.floor(1000 + Math.random() * 9000),
        name: 'CEO of You Inc.',
        email: 'learner@deasra.org',
        avatarId: 'creator',
        avatarName: 'The Independent Strategist',
        avatarTitle: 'CEO of You Inc.',
        avatarDesc: 'Building skill security, resilient finances, and a sustainable gig career.',
        avatarIcon: '⏳',
        xp: 0,
        level: 1,
        registered: true
      },
      currentWall: 1, // 1: Past, 2: Present + Console, 3: Future, 4: Stability
      visitedWalls: [1],
      portals: {
        1: {
          name: 'The Past Portal: Discover Your Skills',
          sortedCards: [], // card IDs 1..6 placed correctly
          cardsCompleted: false,
          kb1Watched: false,
          kb1QuizPassed: false,
          activated: false
        },
        2: {
          name: 'The Present Portal: Become the CEO of You Inc.',
          producerManagerSorted: [],
          producerManagerDone: false,
          incomeMatched: {}, // { steady: true, project: true, passive: true }
          incomeDone: false,
          scheduleDone: false,
          disciplineChecked: [],
          consoleUnlocked: false,
          blueprintSaved: false,
          blueprint: {
            anchorSkill: '',
            adjacentBoost: '',
            portfolioMix: '',
            proofOfWork: ''
          },
          activated: false
        },
        3: {
          name: 'The Future Portal: Build Financial Stability',
          feastFamineExploredSpend: false,
          feastFamineExploredReserve: false,
          feastFamineDone: false,
          bufferAmount: 0,
          surplusAvailable: 100000,
          slowMonthTested: false,
          bufferDone: false,
          moneySeparated: [],
          moneySeparationDone: false,
          kb2Watched: false,
          activated: false
        },
        4: {
          name: 'The Stability Portal: Prepare for the Unexpected',
          toolsMatched: {},
          toolsDone: false,
          familyDone: false,
          supportConnected: [],
          supportDone: false,
          activated: false,
          finalScore: 0,
          finalScorePercent: 0,
          finalAttempted: false,
          finalCompleted: false
        }
      },
      inventory: [],
      hintsUsed: 0,
      badges: [
        { id: 'skill_security', name: 'Skill Security Mindset', icon: '🧠', desc: 'Mastered Job Security vs Skill Security', unlocked: false },
        { id: 'you_inc_ceo', name: 'CEO of You Inc.', icon: '💼', desc: 'Mastered Producer, Manager, Portfolio & Schedule', unlocked: false },
        { id: 'blueprint_architect', name: 'Blueprint Architect', icon: '🧭', desc: 'Saved your personalised You Inc. Strategy Map', unlocked: false },
        { id: 'buffer_guardian', name: 'Buffer Guardian', icon: '🏺', desc: 'Built a 3–6 month financial buffer & separated accounts', unlocked: false },
        { id: 'stability_builder', name: 'Stability Architect', icon: '🤝', desc: 'Equipped digital tools, family clarity & support network', unlocked: false },
        { id: 'future_unlocked', name: 'Future Unlocked', icon: '🚀', desc: 'Passed the Module 10 final assessment and unlocked InspireBIZ', unlocked: false }
      ],
      settings: {
        audioMuted: false
      }
    };

    this.reset();
  }

  load() {
    return JSON.parse(JSON.stringify(this.defaultState));
  }

  save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {}
  }

  reset() {
    this.state = JSON.parse(JSON.stringify(this.defaultState));
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  addXP(amount) {
    this.state.player.xp += amount;
    this.state.player.level = Math.floor(this.state.player.xp / 250) + 1;
    this.save();
    if (window.app) window.app.updateHUD();
    return this.state.player.xp;
  }

  addItem(item) {
    if (!this.state.inventory.some(i => i.id === item.id)) {
      this.state.inventory.push(item);
      this.save();
      if (window.soundEngine) window.soundEngine.playSuccess();
      if (window.app) {
        window.app.showToast(`Collected: ${item.name}`, 'reward');
        window.app.updateHUD();
      }
      return true;
    }
    return false;
  }

  hasItem(itemId) {
    return this.state.inventory.some(i => i.id === itemId);
  }

  unlockBadge(badgeId) {
    const badge = this.state.badges.find(b => b.id === badgeId);
    if (badge && !badge.unlocked) {
      badge.unlocked = true;
      this.addXP(100);
      this.save();
      if (window.app) {
        window.app.showToast(`🏆 Badge Unlocked: ${badge.name}!`, 'reward');
      }
    }
  }

  getOverallProgress() {
    const p = this.state.portals;
    let pts = 0;
    if (p[1].cardsCompleted) pts += 10;
    if (p[1].activated) pts += 12;
    if (p[2].producerManagerDone) pts += 8;
    if (p[2].incomeDone) pts += 8;
    if (p[2].scheduleDone) pts += 8;
    if (p[2].blueprintSaved) pts += 12;
    if (p[3].feastFamineDone) pts += 8;
    if (p[3].bufferDone) pts += 8;
    if (p[3].moneySeparationDone) pts += 8;
    if (p[3].activated) pts += 6;
    if (p[4].toolsDone) pts += 4;
    if (p[4].familyDone) pts += 4;
    if (p[4].supportDone) pts += 4;
    if (p[4].finalCompleted) pts = 100;
    return Math.min(100, pts);
  }
}

window.gameState = new GameState();
