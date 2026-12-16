/**
 * MODULE 9 – AI PROTOTYPE STUDIO
 * Persistent Game State Manager (Sequential Wall Unlocking, Keys & Badges)
 */

const STORAGE_KEY = 'M9_AI_PROTOTYPE_STUDIO_V1';

class GameState {
  constructor() {
    this.defaultState = {
      player: {
        id: 'AI_' + Math.floor(1000 + Math.random() * 9000),
        name: 'AI Creator',
        avatarName: 'Prototype Architect',
        avatarTitle: 'Human Creator • AI Collaborator',
        avatarDesc: 'You think first, prompt clearly, verify every output, and launch ethically.',
        avatarIcon: '🤖',
        xp: 0,
        level: 1
      },
      currentWall: 1,
      walls: {
        1: {
          name: 'Wall 1 – The Prompt Engineering Studio (M9.1)',
          unlocked: true,
          videoWatched: false,
          mcqsSolved: [], // [1, 2, 3, 4]
          dataClassified: [],
          keyClaimed: false,
          completed: false
        },
        2: {
          name: 'Wall 2 – The Prototype Design Studio (M9.2)',
          unlocked: true,
          videoWatched: false,
          mcqsSolved: [], // [1, 2, 3, 4]
          ideaOutlined: '',
          tasksSorted: [],
          keyClaimed: false,
          completed: false
        },
        3: {
          name: 'Wall 3 – The Debugging & Verification Lab (M9.3)',
          unlocked: true,
          videoWatched: false,
          mcqsSolved: [], // [1, 2, 3, 4]
          bugsFixed: [],
          checklistChecked: [],
          keyClaimed: false,
          completed: false
        },
        4: {
          name: 'Wall 4 – The Final Launch Studio (M9.4)',
          unlocked: true,
          videoWatched: false,
          mcqsSolved: [], // [1, 2, 3, 4]
          keyClaimed: false,
          completed: false
        }
      },
      finalLaunch: {
        keysInserted: [], // ['key_1', 'key_2', 'key_3', 'key_4']
        aiCheckDone: false,
        launched: false
      },
      inventory: [],
      hintsUsed: 0,
      badges: [
        { id: 'badge_data', name: 'Data Guardian', icon: '🛡️', desc: 'Mastered Module 9.1: Information & Data', unlocked: false },
        { id: 'badge_design', name: 'Productivity Builder', icon: '⚡', desc: 'Mastered Module 9.2: Human-First AI Design', unlocked: false },
        { id: 'badge_verify', name: 'Truth Verifier', icon: '🔍', desc: 'Mastered Module 9.3: Fighting Hallucinations', unlocked: false },
        { id: 'badge_ethics', name: 'AI Creator', icon: '🚀', desc: 'Mastered Module 9.4 & Launched Prototype', unlocked: false }
      ],
      settings: { audioMuted: false }
    };

    this.reset();
  }

  save() {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch (e) {}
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
    this.state.player.level = Math.floor(this.state.player.xp / 300) + 1;
    this.save();
    if (window.app) window.app.updateHUD();
  }

  addItem(item) {
    if (!this.state.inventory.some(i => i.id === item.id)) {
      this.state.inventory.push(item);
      this.save();
      if (window.soundEngine) window.soundEngine.playSuccess();
      if (window.app) {
        window.app.showToast(`Key Collected: ${item.name}`, 'reward');
        window.app.updateHUD();
      }
      return true;
    }
    return false;
  }

  hasItem(id) {
    return this.state.inventory.some(i => i.id === id);
  }

  unlockBadge(badgeId) {
    const badge = this.state.badges.find(b => b.id === badgeId);
    if (badge && !badge.unlocked) {
      badge.unlocked = true;
      this.addXP(100);
      this.save();
      if (window.app) {
        window.app.showToast(`Badge Unlocked: ${badge.name}!`, 'reward');
        window.app.updateHUD();
      }
    }
  }

  getTotalMCQsPassed() {
    return [1, 2, 3, 4].reduce((sum, w) => sum + this.state.walls[w].mcqsSolved.length, 0);
  }

  getOverallProgress() {
    const mcqs = this.getTotalMCQsPassed();
    const videos = [1, 2, 3, 4].filter(w => this.state.walls[w].videoWatched).length;
    const keys = this.state.inventory.length;
    const launched = this.state.finalLaunch.launched ? 12 : 0;
    return Math.min(100, Math.round((mcqs * 4) + (videos * 4) + (keys * 2) + launched));
  }
}

window.gameState = new GameState();
