/**
 * The Last Bell - Player Inventory Modal
 * Displays ONLY rewards and items that have been genuinely collected.
 * Never displays uncollected items as collected.
 * Updates in real-time as new items are earned.
 */

import { gameState } from '../state/gameState.js';
import { audioEngine } from '../audio/audioEngine.js';

export class InventoryModal {
  constructor() {
    this.modalEl = null;
    this.selectedItemId = null;
  }

  open() {
    this.close();

    const collectedItems = gameState.getCollectedItems();
    if (!this.selectedItemId && collectedItems.length > 0) {
      this.selectedItemId = collectedItems[0].id;
    }

    this.modalEl = document.createElement('div');
    this.modalEl.className = 'modal-backdrop';
    this.modalEl.innerHTML = `
      <div class="modal-card inventory-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">🎒 SATCHEL & REWARDS</span>
            <h2 class="modal-title">Inventory (${collectedItems.length} Collected)</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseInventory" aria-label="Close">&times;</button>
        </div>

        <div class="modal-body inventory-body">
          ${collectedItems.length === 0 ? `
            <div class="inventory-empty-state">
              <div class="empty-icon">🎒</div>
              <h3>Your Satchel is Empty</h3>
              <p>Explore The Forgotten Classroom to discover clues, complete focus activities, crack the cabinet lock, and earn your first rewards!</p>
              <div class="empty-hint-tag">💡 Hint: Inspect the Chalkboard and Timetable to begin.</div>
            </div>
          ` : `
            <div class="inventory-split-layout">
              <!-- Item Grid -->
              <div class="inventory-grid">
                ${collectedItems.map(item => `
                  <div class="inventory-item-card ${item.id === this.selectedItemId ? 'item-selected' : ''}" data-item-id="${item.id}">
                    <div class="item-icon-box">${item.icon}</div>
                    <span class="item-name">${item.name}</span>
                    <span class="item-rarity-pill rarity-${item.rarity.toLowerCase()}">${item.rarity}</span>
                  </div>
                `).join('')}
              </div>

              <!-- Item Detail Inspector -->
              <div class="inventory-detail-pane" id="inventoryDetailPane">
                ${this.renderDetailContent(this.selectedItemId)}
              </div>
            </div>
          `}
        </div>

        <div class="modal-footer">
          <div class="inventory-stats">
            <span><strong>Total XP:</strong> ${gameState.state.stats.xp} XP</span>
            <span><strong>Chamber:</strong> ${gameState.getCurrentWall().title}</span>
          </div>
          <button class="btn-primary-action" id="btnResumeInventory">Resume Game</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalEl);
    this.bindEvents();
  }

  renderDetailContent(itemId) {
    const item = gameState.getCollectedItems().find(i => i.id === itemId);
    if (!item) {
      return `
        <div class="detail-empty">
          <p>Select an item from your satchel to inspect its properties and lore.</p>
        </div>
      `;
    }

    return `
      <div class="detail-card">
        <div class="detail-large-icon">${item.icon}</div>
        <h3 class="detail-title">${item.name}</h3>
        <span class="detail-badge rarity-${item.rarity.toLowerCase()}">${item.rarity} • Wall ${item.wall} Reward</span>
        <div class="detail-divider"></div>
        <p class="detail-description">${item.description}</p>
        <div class="detail-status-box">
          <span class="status-icon">✓</span>
          <span>Officially Verified in Academy Record</span>
        </div>
      </div>
    `;
  }

  bindEvents() {
    const btnClose = this.modalEl.querySelector('#btnCloseInventory');
    const btnResume = this.modalEl.querySelector('#btnResumeInventory');

    const handleClose = () => {
      audioEngine.playClick();
      this.close();
    };

    if (btnClose) btnClose.onclick = handleClose;
    if (btnResume) btnResume.onclick = handleClose;

    // Item selection
    this.modalEl.querySelectorAll('.inventory-item-card').forEach(card => {
      card.onclick = () => {
        const itemId = card.getAttribute('data-item-id');
        this.selectedItemId = itemId;
        audioEngine.playClick();

        this.modalEl.querySelectorAll('.inventory-item-card').forEach(c => c.classList.remove('item-selected'));
        card.classList.add('item-selected');

        const detailPane = this.modalEl.querySelector('#inventoryDetailPane');
        if (detailPane) {
          detailPane.innerHTML = this.renderDetailContent(itemId);
        }
      };
    });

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
