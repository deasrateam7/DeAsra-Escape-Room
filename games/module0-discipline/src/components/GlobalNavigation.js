/**
 * The Last Bell - Master Global Navigation Component
 * Exactly renders and binds the four permanent corner navigation icons
 * (Maps, Settings, Inventory, Hint) matching Reference Image 2,
 * plus the top objective banner and bottom wall progression indicators.
 */

import { gameState } from '../state/gameState.js';
import { audioEngine } from '../audio/audioEngine.js';
import { WALLS_DATA } from '../data/wallData.js';

export class GlobalNavigation {
  constructor({ onOpenMaps, onOpenSettings, onOpenInventory, onOpenHint, onPrevWall, onNextWall }) {
    this.onOpenMaps = onOpenMaps;
    this.onOpenSettings = onOpenSettings;
    this.onOpenInventory = onOpenInventory;
    this.onOpenHint = onOpenHint;
    this.onPrevWall = onPrevWall;
    this.onNextWall = onNextWall;

    this.container = document.getElementById('global-nav-layer');
    this.init();

    // Subscribe to game state updates
    gameState.subscribe(() => this.render());
  }

  init() {
    this.render();
  }

  render() {
    if (!this.container) return;

    const currentWall = gameState.getCurrentWall();
    const inventoryCount = gameState.getInventoryCount();
    const totalWalls = WALLS_DATA.length;
    const activeWallIdx = gameState.state.currentWallIndex;

    this.container.innerHTML = `
      <!-- 1. TOP-LEFT: MAPS ICON -->
      <button id="btnNavMaps" class="nav-corner-btn nav-top-left" title="Open Map & Floorplan" aria-label="Maps">
        <div class="nav-icon-wrapper">
          <svg class="nav-svg-icon pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#ef4444" stroke="#dc2626" stroke-width="1.5"/>
            <circle cx="12" cy="9" r="2.8" fill="#ffffff"/>
          </svg>
        </div>
        <span class="nav-label">Maps</span>
      </button>

      <!-- 2. TOP-CENTER: CURRENT OBJECTIVE BAR -->
      <div class="objective-banner" id="objectiveBanner">
        <span class="objective-tag">🎯 CURRENT OBJECTIVE</span>
        <span class="objective-text">${currentWall.objective}</span>
      </div>

      <!-- 3. TOP-RIGHT: SETTINGS ICON -->
      <button id="btnNavSettings" class="nav-corner-btn nav-top-right" title="Game Settings & Audio" aria-label="Settings">
        <div class="nav-icon-wrapper">
          <svg class="nav-svg-icon settings-icon" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#3b82f6" stroke-width="2" fill="#eff6ff"/>
            <circle cx="12" cy="8.5" r="3.2" fill="#3b82f6"/>
            <path d="M6.5 17.5c0-3.2 2.5-5 5.5-5s5.5 1.8 5.5 5" stroke="#3b82f6" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="nav-label">Settings</span>
      </button>

      <!-- 4. BOTTOM-LEFT: INVENTORY ICON WITH REAL-TIME BADGE -->
      <button id="btnNavInventory" class="nav-corner-btn nav-bottom-left" title="View Collected Inventory" aria-label="Inventory">
        <div class="nav-icon-wrapper">
          <svg class="nav-svg-icon backpack-icon" viewBox="0 0 24 24" fill="none">
            <!-- Brown Leather Satchel/Backpack matching Reference Image 2 -->
            <path d="M5 9c0-1.65 1.35-3 3-3h8c1.65 0 3 1.35 3 3v9c0 1.65-1.35 3-3 3H8c-1.65 0-3-1.35-3-3V9z" fill="#92400e" stroke="#78350f" stroke-width="1.5"/>
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
            <path d="M5 11h14M9 11v4M15 11v4" stroke="#d97706" stroke-width="1.5" stroke-linecap="round"/>
            <rect x="10" y="13" width="4" height="3" rx="1" fill="#fef3c7" stroke="#b45309" stroke-width="1"/>
          </svg>
          <span class="nav-badge ${inventoryCount > 0 ? 'badge-active' : ''}">${inventoryCount}</span>
        </div>
        <span class="nav-label">Inventory</span>
      </button>

      <!-- 5. BOTTOM-CENTER: WALL PROGRESSION DOTS -->
      <div class="wall-nav-dots" id="wallNavDots">
        ${WALLS_DATA.map((wall, idx) => `
          <button class="wall-dot ${idx === activeWallIdx ? 'dot-active' : ''} ${gameState.canAccessWall(idx) ? 'dot-unlocked' : 'dot-locked'}"
                  data-wall="${idx}"
                  title="${wall.title} (${gameState.canAccessWall(idx) ? 'Unlocked' : 'Locked'})">
          </button>
        `).join('')}
      </div>

      <!-- 6. BOTTOM-RIGHT: HINT ICON -->
      <button id="btnNavHint" class="nav-corner-btn nav-bottom-right" title="Need a Hint?" aria-label="Hint">
        <div class="nav-icon-wrapper">
          <svg class="nav-svg-icon bulb-icon" viewBox="0 0 24 24" fill="none">
            <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8"/>
            <path d="M9 21h6M10 18h4" stroke="#ca8a04" stroke-width="2" stroke-linecap="round"/>
            <circle cx="12" cy="9" r="2.2" fill="#eab308"/>
          </svg>
        </div>
        <span class="nav-label">Hint</span>
      </button>

      <!-- 7. LEFT & RIGHT NAVIGATION CHEVRONS -->
      <button id="btnPrevWall" class="nav-chevron chevron-left" title="Previous Wall (Left Arrow)" aria-label="Previous Wall">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>

      <button id="btnNextWall" class="nav-chevron chevron-right" title="Next Wall (Right Arrow)" aria-label="Next Wall">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </button>
    `;

    this.bindEvents();
  }

  bindEvents() {
    // Top-Left Maps
    const btnMaps = document.getElementById('btnNavMaps');
    if (btnMaps) {
      btnMaps.onclick = () => {
        audioEngine.playClick();
        if (this.onOpenMaps) this.onOpenMaps();
      };
    }

    // Top-Right Settings
    const btnSettings = document.getElementById('btnNavSettings');
    if (btnSettings) {
      btnSettings.onclick = () => {
        audioEngine.playClick();
        if (this.onOpenSettings) this.onOpenSettings();
      };
    }

    // Bottom-Left Inventory
    const btnInventory = document.getElementById('btnNavInventory');
    if (btnInventory) {
      btnInventory.onclick = () => {
        audioEngine.playClick();
        if (this.onOpenInventory) this.onOpenInventory();
      };
    }

    // Bottom-Right Hint
    const btnHint = document.getElementById('btnNavHint');
    if (btnHint) {
      btnHint.onclick = () => {
        audioEngine.playClick();
        if (this.onOpenHint) this.onOpenHint();
      };
    }

    // Previous Chevron
    const btnPrev = document.getElementById('btnPrevWall');
    if (btnPrev) {
      btnPrev.onclick = () => {
        audioEngine.playClick();
        if (this.onPrevWall) this.onPrevWall();
      };
    }

    // Next Chevron
    const btnNext = document.getElementById('btnNextWall');
    if (btnNext) {
      btnNext.onclick = () => {
        audioEngine.playClick();
        if (this.onNextWall) this.onNextWall();
      };
    }

    // Wall dots click
    document.querySelectorAll('.wall-dot').forEach(dot => {
      dot.onclick = () => {
        const wallIdx = parseInt(dot.getAttribute('data-wall'), 10);
        if (!isNaN(wallIdx)) {
          if (gameState.canAccessWall(wallIdx)) {
            audioEngine.playClick();
            gameState.setCurrentWall(wallIdx);
          } else {
            audioEngine.playClick();
            // Open maps to show why wall is locked
            if (this.onOpenMaps) this.onOpenMaps();
          }
        }
      };
    });
  }
}
