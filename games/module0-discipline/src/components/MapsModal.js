/**
 * The Last Bell - Maps / Floorplan Modal
 * Displays:
 * 1. Wall 1 – The Forgotten Classroom (Available / Current)
 * 2. Wall 2 – The Modern School Canteen (Locked until Wall 1 complete)
 * 3. Wall 3 – The Modern School Library (Locked)
 * 4. Wall 4 – The Principal's Office (Locked)
 * 5. Final Examination Hall (Locked)
 * Clearly highlights current player location, completed walls, and locked walls.
 * Does not allow players to enter locked walls.
 */

import { gameState } from '../state/gameState.js';
import { WALLS_DATA } from '../data/wallData.js';
import { audioEngine } from '../audio/audioEngine.js';

export class MapsModal {
  constructor(onSelectWall) {
    this.onSelectWall = onSelectWall;
    this.modalEl = null;
  }

  open() {
    this.close(); // remove any previous

    const currentWallIdx = gameState.state.currentWallIndex;

    this.modalEl = document.createElement('div');
    this.modalEl.className = 'modal-backdrop';
    this.modalEl.innerHTML = `
      <div class="modal-card maps-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🗺️ SCHOOL NAVIGATION MAP</span>
            <h2 class="modal-title">The Academy Floorplan</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseMaps" aria-label="Close">&times;</button>
        </div>

        <div class="modal-body">
          <p class="modal-intro">
            Navigate through the academy's 4 disciplinary chambers to complete The Last Bell.
            Complete each chamber's mandatory activities to unlock the next wall, and escape through the Final Exit Door in Chamber 4!
          </p>

          <div class="maps-grid">
            ${WALLS_DATA.map((wall, idx) => {
              const isCurrent = idx === currentWallIdx;
              const isUnlocked = gameState.canAccessWall(idx);
              const isCompleted = !!gameState.state.wallsStatus[wall.id]?.completed;
              const isFinalChamber = idx === 3;

              let statusClass = 'wall-card-locked';
              let badgeHtml = '<span class="status-pill pill-locked">🔒 LOCKED</span>';

              if (isCompleted) {
                statusClass = 'wall-card-completed';
                badgeHtml = `<span class="status-pill pill-completed">${isFinalChamber ? '✓ ESCAPED' : '✓ COMPLETED'}</span>`;
              } else if (isCurrent) {
                statusClass = 'wall-card-current';
                badgeHtml = '<span class="status-pill pill-current">📍 CURRENT LOCATION</span>';
              } else if (isUnlocked) {
                statusClass = 'wall-card-available';
                badgeHtml = '<span class="status-pill pill-available">AVAILABLE</span>';
              }

              return `
                <div class="map-wall-card ${statusClass} ${isFinalChamber ? 'map-card-final-chamber' : ''}" data-wall-idx="${idx}">
                  <div class="map-card-header">
                    <span class="wall-number-tag">${isFinalChamber ? 'Chamber 4 ★ FINAL CHAMBER' : `Chamber ${wall.wallNumber}`}</span>
                    ${badgeHtml}
                  </div>
                  <h3 class="map-wall-title">${wall.title}</h3>
                  <div class="map-wall-theme">${wall.theme}</div>
                  <p class="map-wall-desc">${wall.description}</p>
                  
                  <div class="map-card-footer">
                    ${isUnlocked ? `
                      <button class="btn-enter-wall ${isCurrent ? 'btn-active-wall' : 'btn-switch-wall'}" data-wall-idx="${idx}">
                        ${isCurrent ? 'Current Chamber' : 'Enter Chamber ➔'}
                      </button>
                    ` : `
                      <div class="locked-requirement-text">
                        Complete Chamber ${idx} to Unlock
                      </div>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="modal-footer">
          <div class="map-legend">
            <span><i class="legend-dot current"></i> Current</span>
            <span><i class="legend-dot completed"></i> Completed</span>
            <span><i class="legend-dot locked"></i> Locked</span>
          </div>
          <button class="btn-primary-action" id="btnResumeFromMaps">Resume Game</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalEl);
    this.bindEvents();
  }

  bindEvents() {
    const btnClose = this.modalEl.querySelector('#btnCloseMaps');
    if (btnClose) {
      btnClose.onclick = () => {
        audioEngine.playClick();
        this.close();
      };
    }

    const btnResume = this.modalEl.querySelector('#btnResumeFromMaps');
    if (btnResume) {
      btnResume.onclick = () => {
        audioEngine.playClick();
        this.close();
      };
    }

    // Entering unlocked walls
    this.modalEl.querySelectorAll('.btn-switch-wall').forEach(btn => {
      btn.onclick = () => {
        const idx = parseInt(btn.getAttribute('data-wall-idx'), 10);
        if (!isNaN(idx) && gameState.canAccessWall(idx)) {
          audioEngine.playUnlock();
          gameState.setCurrentWall(idx);
          if (this.onSelectWall) this.onSelectWall(idx);
          this.close();
        }
      };
    });

    // Close on backdrop click
    this.modalEl.onclick = e => {
      if (e.target === this.modalEl) {
        audioEngine.playClick();
        this.close();
      }
    };
  }

  close() {
    if (this.modalEl) {
      this.modalEl.remove();
      this.modalEl = null;
    }
  }
}
