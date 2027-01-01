/**
 * ESCAPE ROOM: THE ENTREPRENEUR'S JOURNEY
 * Profile, 3-Tier Progressive Hint Engine, Analytics & Certificate Generator
 */

function getNextHintIndex(state, scope) {
  const progress = {
    scope,
    room: state.rooms?.[state.currentRoomId || 1] || state.rooms?.[1] || null,
    module7: window.module7State?.state || null,
    module5: window.module5State?.state || null,
    wall: window.module7State?.state?.currentWall || window.vintageRoomEngine?.currentWall || 1
  };
  const key = JSON.stringify(progress);
  state.hintProgressByObjective ||= {};
  const count = Number(state.hintProgressByObjective[key]) || 0;
  state.hintProgressByObjective[key] = count + 1;
  return count;
}

class ProfileReportManager {
  constructor() {}

  // ==========================================
  // PROGRESSIVE 3-TIER HINT SYSTEM
  // ==========================================
  getHint() {
    const state = window.gameState.state;
    const hintIndex = getNextHintIndex(state, state.currentRoomId || 1);

    // Module 7 hints
    const isM7 = state.currentRoomId === 7;
    if (isM7) {
      const room = window.module7State?.state?.currentRoom || 'study';
      const wall = window.module7State?.state?.currentWall || 1;
      const hintKey = `${room}_${wall}`;
      const wallHints = window.MODULE7_DATA?.hints?.[hintKey] || [];
      const hintIdx = hintIndex % (wallHints.length || 1);
      const hintText = wallHints[hintIdx] || `Investigate this wall for detective clues.`;

      state.hintsUsed++;
      window.gameState.save();

      const hintModalText = document.getElementById('hint-content-text');
      const hintLevelBadge = document.getElementById('hint-level-tag');
      if (hintModalText) hintModalText.textContent = hintText;
      if (hintLevelBadge) hintLevelBadge.textContent = `MODULE 7 • ${room.toUpperCase()} WALL ${wall} HINT`;

      if (window.app) window.app.openModal('hint-modal');
      return;
    }

    // If Module 5 is currently active, deliver Module 5 contextual hints
    const isM5 = state.currentRoomId === 5 || document.getElementById('walls-master-stage')?.classList.contains('room-mode-module5');
    if (isM5) {
      const wall = window.vintageRoomEngine?.currentWall || window.module5Engine?.currentWall || 1;
      const wallHints = window.MODULE5_DATA?.hints?.[wall] || [];
      const hintIdx = state.hintsUsed % (wallHints.length || 1);
      const hintText = wallHints[hintIdx] || `Investigate Wall ${wall} for NOVALINK evidence.`;

      state.hintsUsed++;
      window.gameState.save();

      const hintModalText = document.getElementById('hint-content-text');
      const hintLevelBadge = document.getElementById('hint-level-tag');
      if (hintModalText) hintModalText.textContent = hintText;
      if (hintLevelBadge) hintLevelBadge.textContent = `MODULE 5 • WALL ${wall} HINT`;

      if (window.app) window.app.openModal('hint-modal');
      return;
    }

    const room1 = state.rooms[1];
    let hintLevel = (hintIndex % 3) + 1;
    let hintText = '';

    if (!room1.scratchCompleted) {
      if (hintLevel === 1) hintText = 'Look closely at the executive desk on Wall 2. Something decorative holds a secret.';
      else if (hintLevel === 2) hintText = 'The picture frame on the desk can be scratched to reveal a hidden code.';
      else hintText = 'Scratch the desk frame to find code "29", then enter it into the desk drawer keypad.';
    } else if (!room1.drawerUnlocked) {
      if (hintLevel === 1) hintText = 'Use the number you uncovered from the desk frame.';
      else if (hintLevel === 2) hintText = 'The desk drawer has a 2-digit passcode lock.';
      else hintText = 'Enter "29" into the desk drawer keypad to unlock Knowledge Box 01.';
    } else if (!room1.redBookPulled) {
      if (hintLevel === 1) hintText = 'Inspect the notice board on Wall 2. Clue 2 mentions a specific piece of furniture.';
      else if (hintLevel === 2) hintText = 'Head to the large bookshelf on Wall 4 and look at the second shelf.';
      else hintText = 'Click the distinct RED BOOK on Shelf 2 to reveal the hidden steel safe and Knowledge Box 02.';
    } else if (!room1.clockSolved) {
      if (hintLevel === 1) hintText = 'Inspect the Mysterious Note in your inventory and read the riddle carefully.';
      else if (hintLevel === 2) hintText = 'Look at the vintage Wall Clock on Wall 1.';
      else hintText = 'Enter "4:00" on the Wall Clock to open its hidden compartment for Knowledge Box 03.';
    } else if (!room1.paintingCompleted) {
      if (hintLevel === 1) hintText = 'You have collected painting pieces from the Knowledge Boxes. Where do they belong?';
      else if (hintLevel === 2) hintText = 'Inspect the large Framed Canvas on Wall 3.';
      else hintText = 'Place all 3 painting pieces onto the Wall 3 canvas to reveal the Golden Escape Key.';
    } else if (!room1.escaped) {
      hintText = 'Take the Golden Escape Key and click the Exit Door on Wall 3 to escape!';
    } else {
      hintText = 'Open the Building Map and explore any of the 4 unlocked specialized rooms!';
    }

    state.hintsUsed++;
    window.gameState.save();

    const hintModalText = document.getElementById('hint-content-text');
    const hintLevelBadge = document.getElementById('hint-level-tag');
    if (hintModalText) hintModalText.textContent = hintText;
    if (hintLevelBadge) hintLevelBadge.textContent = `HINT LEVEL ${hintLevel} OF 3`;

    if (window.app) window.app.openModal('hint-modal');
  }

  // ==========================================
  // PLAYER PROFILE MODAL
  // ==========================================
  renderProfile() {
    const state = window.gameState.state;
    const player = state.player;
    const isModule7 = state.currentRoomId === 7;
    const badges = state.badges.filter(badge => (
      isModule7 ? badge.id !== 'gateway_escape' : badge.id !== 'manor_explorer'
    ));

    const avatarNameEl = document.getElementById('profile-avatar-name');
    const avatarTitleEl = document.getElementById('profile-avatar-title');
    const avatarDescEl = document.getElementById('profile-avatar-desc');
    const avatarIconEl = document.getElementById('profile-avatar-icon');
    const xpEl = document.getElementById('profile-xp-val');
    const levelEl = document.getElementById('profile-level-val');
    const badgesContainer = document.getElementById('profile-badges-grid');

    if (avatarNameEl) avatarNameEl.textContent = player.name + ` (${player.avatarName})`;
    if (avatarTitleEl) avatarTitleEl.textContent = player.avatarTitle;
    if (avatarDescEl) avatarDescEl.textContent = player.avatarDesc;
    if (avatarIconEl) avatarIconEl.textContent = player.avatarIcon;
    if (xpEl) xpEl.textContent = player.xp;
    if (levelEl) levelEl.textContent = player.level;

    if (badgesContainer) {
      badgesContainer.innerHTML = '';
      badges.forEach(b => {
        const badgeCard = document.createElement('div');
        badgeCard.className = `badge-card ${b.unlocked ? 'unlocked' : 'locked'}`;
        badgeCard.style.cssText = `
          background: rgba(18, 9, 6, 0.7);
          border: 1px solid ${b.unlocked ? 'var(--gold-primary)' : 'var(--border-glass)'};
          padding: 12px;
          border-radius: var(--radius-md);
          text-align: center;
          opacity: ${b.unlocked ? '1' : '0.4'};
        `;
        badgeCard.innerHTML = `
          <div style="font-size:32px;margin-bottom:6px;">${b.icon}</div>
          <div style="font-size:12px;font-weight:700;color:#fff;">${b.name}</div>
          <div style="font-size:10px;color:var(--text-muted);">${b.desc}</div>
        `;
        badgesContainer.appendChild(badgeCard);
      });
    }

    if (window.app) window.app.openModal('profile-modal');
  }

  // ==========================================
  // LEARNING ANALYTICS REPORT & CERTIFICATE
  // ==========================================
  renderReport() {
    const state = window.gameState.state;
    const player = state.player;

    const isM7 = state.currentRoomId === 7;
    const progress = isM7 ? window.module7State?.getProgress() : null;
    const completedRoomsCount = isM7
      ? progress.totalSealsAwarded
      : Object.values(state.rooms).filter(r => r.status === 'completed').length;
    const totalRooms = isM7 ? 7 : 5;
    const overallProgress = Math.round((completedRoomsCount / totalRooms) * 100);

    // Calculate total Knowledge Boxes found
    const totalKbs = isM7
      ? [1, 2, 3, 4, 5, 6, 7].filter(id => progress[`inv${id}`].kbUnlocked).length
      : Object.values(state.rooms).reduce((total, room) => total + room.kbsFound.length, 0);

    document.getElementById('report-completed-rooms').textContent = `${completedRoomsCount} / ${totalRooms}`;
    document.getElementById('report-overall-pct').textContent = `${overallProgress}%`;
    document.getElementById('report-total-xp').textContent = player.xp;
    document.getElementById('report-kbs-found').textContent = `${totalKbs} / 7`;

    // Student Certificate Preview
    document.getElementById('cert-student-name-text').textContent = player.name;
    document.getElementById('cert-avatar-role-text').textContent = isM7 ? 'Blackwood Investigator' : player.avatarTitle;
    document.getElementById('cert-date-text').textContent = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (window.app) window.app.openModal('report-modal');
  }

  printCertificate() {
    window.print();
  }
}

window.profileReportManager = new ProfileReportManager();
