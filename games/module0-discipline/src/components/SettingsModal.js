/**
 * The Last Bell - Settings Modal
 * Includes:
 * - Background music ON/OFF
 * - Sound effects ON/OFF
 * - Volume control slider (0 - 100%)
 * - Graphics / Camera reset
 * - Resume game button
 * - Close settings button
 */

import { gameState } from '../state/gameState.js';
import { audioEngine } from '../audio/audioEngine.js';

export class SettingsModal {
  constructor(onResetCamera) {
    this.onResetCamera = onResetCamera;
    this.modalEl = null;
  }

  open() {
    this.close();

    const { bgmEnabled, sfxEnabled, volume } = gameState.state.settings;

    this.modalEl = document.createElement('div');
    this.modalEl.className = 'modal-backdrop';
    this.modalEl.innerHTML = `
      <div class="modal-card settings-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">⚙️ GAME CONFIGURATION</span>
            <h2 class="modal-title">Settings</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseSettings" aria-label="Close">&times;</button>
        </div>

        <div class="modal-body settings-body">
          <!-- BGM TOGGLE -->
          <div class="setting-row">
            <div class="setting-info">
              <span class="setting-label">🎵 Ambient Background Music</span>
              <span class="setting-desc">Lo-fi focus synthesizer chords for calm concentration</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggleBgm" ${bgmEnabled ? 'checked' : ''}>
              <span class="slider round"></span>
            </label>
          </div>

          <!-- SFX TOGGLE -->
          <div class="setting-row">
            <div class="setting-info">
              <span class="setting-label">🔔 Sound Effects (SFX)</span>
              <span class="setting-desc">Interactive clicks, clock mechanism, and unlock chimes</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggleSfx" ${sfxEnabled ? 'checked' : ''}>
              <span class="slider round"></span>
            </label>
          </div>

          <!-- MASTER VOLUME SLIDER -->
          <div class="setting-row volume-row">
            <div class="setting-info">
              <span class="setting-label">🔊 Master Volume (<span id="volumeValue">${Math.round(volume * 100)}%</span>)</span>
            </div>
            <input type="range" id="volumeSlider" min="0" max="100" value="${Math.round(volume * 100)}" class="range-slider">
          </div>

          <!-- CAMERA CONTROLS GUIDE -->
          <div class="settings-guide-box">
            <h4>🎮 3D Navigation Guide</h4>
            <ul>
              <li><strong>Click & Drag:</strong> Pan camera view smoothly across the classroom.</li>
              <li><strong>Glowing Halos:</strong> Click any pulsing circle to zoom into and inspect objects.</li>
              <li><strong>Arrows (&lt; / &gt;):</strong> Switch perspectives or rotate view.</li>
            </ul>
            <button class="btn-secondary-action" id="btnResetView">Reset Camera Position</button>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-primary-action" id="btnResumeSettings">Resume Game</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalEl);
    this.bindEvents();
  }

  bindEvents() {
    const btnClose = this.modalEl.querySelector('#btnCloseSettings');
    const btnResume = this.modalEl.querySelector('#btnResumeSettings');
    const toggleBgm = this.modalEl.querySelector('#toggleBgm');
    const toggleSfx = this.modalEl.querySelector('#toggleSfx');
    const volumeSlider = this.modalEl.querySelector('#volumeSlider');
    const volumeValue = this.modalEl.querySelector('#volumeValue');
    const btnResetView = this.modalEl.querySelector('#btnResetView');

    const handleClose = () => {
      audioEngine.playClick();
      this.close();
    };

    if (btnClose) btnClose.onclick = handleClose;
    if (btnResume) btnResume.onclick = handleClose;

    // BGM Toggle
    if (toggleBgm) {
      toggleBgm.onchange = e => {
        audioEngine.playClick();
        gameState.updateSettings({ bgmEnabled: e.target.checked });
      };
    }

    // SFX Toggle
    if (toggleSfx) {
      toggleSfx.onchange = e => {
        audioEngine.playClick();
        gameState.updateSettings({ sfxEnabled: e.target.checked });
      };
    }

    // Volume Slider
    if (volumeSlider) {
      volumeSlider.oninput = e => {
        const val = parseInt(e.target.value, 10) / 100;
        volumeValue.textContent = `${Math.round(val * 100)}%`;
        gameState.updateSettings({ volume: val });
      };
    }

    // Reset View
    if (btnResetView) {
      btnResetView.onclick = () => {
        audioEngine.playClick();
        if (this.onResetCamera) this.onResetCamera();
        this.close();
      };
    }

    this.modalEl.onclick = e => {
      if (e.target === this.modalEl) {
        handleClose();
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
