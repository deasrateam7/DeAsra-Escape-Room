/**
 * The Last Bell - Central Game State Manager
 * Emits change events and persists progress to localStorage
 */

import { WALLS_DATA, REWARDS_CATALOG } from '../data/wallData.js';

class GameStateManager {
  constructor() {
    this.STORAGE_KEY = 'the_last_bell_progress_v1';
    this.listeners = new Set();
    this.loadState();
  }

  getDefaultState() {
    return {
      currentWallIndex: 0, // 0 = Wall 1
      activeStation: null,
      completedStations: {
        'wall-1': [],
        'wall-2': [],
        'wall-3': [],
        'wall-4': []
      },
      inventory: [], // Array of item IDs that have been explicitly collected
      wallsStatus: {
        'wall-1': { unlocked: true, completed: false },
        'wall-2': { unlocked: false, completed: false },
        'wall-3': { unlocked: false, completed: false },
        'wall-4': { unlocked: false, completed: false }
      },
      settings: {
        bgmEnabled: true,
        sfxEnabled: true,
        volume: 0.75,
        graphicQuality: 'high'
      },
      stats: {
        xp: 0,
        hintsUsed: 0,
        startTime: Date.now()
      }
    };
  }

  loadState() {
    // Prototype Testing Clean Reset:
    // Starts fresh on page load (Chamber 1 unlocked, empty inventory/progress)
    // Preserves player audio and visual settings
    this.state = this.getDefaultState();
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.settings) {
          this.state.settings = Object.assign(this.state.settings, parsed.settings);
        }
      }
    } catch (e) {
      console.warn('Could not read saved settings:', e);
    }
  }

  saveState() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Could not save game state:', e);
    }
    this.notify();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    for (const cb of this.listeners) {
      try {
        cb(this.state);
      } catch (err) {
        console.error('State subscriber error:', err);
      }
    }
  }

  // Wall Navigation
  getCurrentWall() {
    return WALLS_DATA[this.state.currentWallIndex] || WALLS_DATA[0];
  }

  canAccessWall(wallIndex) {
    const wall = WALLS_DATA[wallIndex];
    if (!wall) return false;
    return !!this.state.wallsStatus[wall.id]?.unlocked;
  }

  setCurrentWall(wallIndex) {
    if (this.canAccessWall(wallIndex)) {
      this.state.currentWallIndex = wallIndex;
      this.saveState();
      return true;
    }
    return false;
  }

  // Stations
  isStationCompleted(wallId, stationId) {
    return (this.state.completedStations[wallId] || []).includes(stationId);
  }

  completeStation(wallId, stationId, rewardId = null, xp = 100) {
    if (!this.state.completedStations[wallId]) {
      this.state.completedStations[wallId] = [];
    }
    if (!this.state.completedStations[wallId].includes(stationId)) {
      this.state.completedStations[wallId].push(stationId);
      this.state.stats.xp += xp;
    }
    if (rewardId && !this.hasItem(rewardId)) {
      this.addItem(rewardId);
    }
    this.saveState();
  }

  // Inventory
  hasItem(itemId) {
    return this.state.inventory.includes(itemId);
  }

  addItem(itemId) {
    if (REWARDS_CATALOG[itemId] && !this.state.inventory.includes(itemId)) {
      this.state.inventory.push(itemId);
      this.saveState();
      return true;
    }
    return false;
  }

  getCollectedItems() {
    return this.state.inventory
      .map(id => REWARDS_CATALOG[id])
      .filter(Boolean);
  }

  getInventoryCount() {
    return this.state.inventory.length;
  }

  // Wall Completion & Unlocking
  completeWall(wallId) {
    if (this.state.wallsStatus[wallId]) {
      this.state.wallsStatus[wallId].completed = true;
      // Unlock next wall
      const wallIdx = WALLS_DATA.findIndex(w => w.id === wallId);
      if (wallIdx !== -1 && wallIdx + 1 < WALLS_DATA.length) {
        const nextWallId = WALLS_DATA[wallIdx + 1].id;
        if (this.state.wallsStatus[nextWallId]) {
          this.state.wallsStatus[nextWallId].unlocked = true;
        }
      }
      this.saveState();
    }
  }

  // Settings
  updateSettings(newSettings) {
    this.state.settings = Object.assign(this.state.settings, newSettings);
    this.saveState();
  }

  // Reset Progress
  resetProgress() {
    this.state = this.getDefaultState();
    this.saveState();
  }
}

export const gameState = new GameStateManager();
