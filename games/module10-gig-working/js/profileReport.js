/**
 * MODULE 10 – GIG WORKING: THE TIME MACHINE
 * Progressive 3-Tier Hint Engine, CEO Profile & Career Blueprint Certificate Report
 */

function getObjectiveHintLevel(state, scope, progress) {
  const key = JSON.stringify({ scope, progress });
  state.hintProgressByObjective ||= {};
  const count = Number(state.hintProgressByObjective[key]) || 0;
  state.hintProgressByObjective[key] = count + 1;
  return (count % 3) + 1;
}

class ProfileReportManager {
  getHint() {
    const state = window.gameState.state;
    const p = state.portals;
    const hintLevel = getObjectiveHintLevel(state, 'module10', { portals: p });
    let hintText = '';

    if (!p[1].cardsCompleted) {
      if (hintLevel === 1) hintText = 'Look at the 6 floating golden memory cards at the bottom center of Wall 1.';
      else if (hintLevel === 2) hintText = 'Drag (or click) each card into either Job Security (left) or Skill Security (right).';
      else hintText = 'Cards about one employer/company go to Job Security; cards about multiple clients & solving problems go to Skill Security.';
    } else if (!p[1].activated) {
      if (hintLevel === 1) hintText = 'All 6 memory cards are sorted! Check the glowing chest on the bottom-left of Wall 1.';
      else if (hintLevel === 2) hintText = 'Open Knowledge Box 10.1 and watch the compulsory video completely.';
      else hintText = 'After watching the Module 10.1 video, answer the 3 Knowledge-Check MCQs to activate the Past Portal.';
    } else if (!p[2].producerManagerDone || !p[2].incomeDone || !p[2].scheduleDone) {
      if (hintLevel === 1) hintText = 'Move to Wall 2 (The Present Portal) and complete the three CEO stations around the portal.';
      else if (hintLevel === 2) hintText = 'Complete Producer vs Manager (left), Income Portfolio (right-inner), and Weekly Planner & Discipline (right-outer).';
      else hintText = 'In the Weekly Planner, place Client Work, Marketing, Invoicing, and Rest & Breaks into separate non-overlapping slots and check all 3 discipline habits.';
    } else if (!p[2].blueprintSaved) {
      if (hintLevel === 1) hintText = 'The Central Time Machine Console at the bottom center of Wall 2 is now unlocked!';
      else if (hintLevel === 2) hintText = 'Click the You Inc. Strategy Map console to open your Career Blueprint.';
      else hintText = 'Fill in Anchor Skill, Adjacent Boost, Portfolio Mix, and Proof of Work Plan, then click Save Blueprint.';
    } else if (!p[3].feastFamineDone || !p[3].bufferDone || !p[3].moneySeparationDone) {
      if (hintLevel === 1) hintText = 'Travel to Wall 3 (The Future Portal) to build financial stability.';
      else if (hintLevel === 2) hintText = 'Complete Feast & Famine (top-left), Buffer Fund (top-right), and Business vs Personal Money (bottom-left).';
      else hintText = 'Move at least ₹75,000 (3 months of expenses) into your Buffer Fund jar and test a slow month, then separate all 6 business/personal items.';
    } else if (!p[3].activated) {
      hintText = 'Open the unlocked Knowledge Box at the bottom center of Wall 3 and watch the compulsory Module 10.2 video!';
    } else if (!p[4].toolsDone || !p[4].familyDone || !p[4].supportDone) {
      if (hintLevel === 1) hintText = 'Travel to Wall 4 (The Stability Portal) to prepare for the unexpected.';
      else if (hintLevel === 2) hintText = 'Complete Digital Tools (top-left), Family Communication (top-right), and Support Network (bottom-left).';
      else hintText = 'Match all 3 tools, share a simple budget + pipeline + small wins with family, and connect all 3 Support Network nodes.';
    } else if (!p[4].finalCompleted) {
      hintText = 'The Stability Portal is active! Click Final Assessment at the bottom center of Wall 4 to answer the 6 official MCQs and meet Your Future Self.';
    } else {
      hintText = 'FUTURE UNLOCKED! Open Settings → Blueprint & Certificate to view or print your personalised You Inc. Career Blueprint!';
    }

    state.hintsUsed++;
    window.gameState.save();

    const hintModalText = document.getElementById('hint-content-text');
    const hintLevelBadge = document.getElementById('hint-level-tag');
    if (hintModalText) hintModalText.textContent = hintText;
    if (hintLevelBadge) hintLevelBadge.textContent = `HINT LEVEL ${hintLevel} OF 3`;

    if (window.app) window.app.openModal('hint-modal');
  }

  renderProfile() {
    const player = window.gameState.state.player;
    const badges = window.gameState.state.badges;

    document.getElementById('profile-avatar-name').textContent = `${player.name} (${player.avatarName})`;
    document.getElementById('profile-avatar-title').textContent = player.avatarTitle;
    document.getElementById('profile-avatar-desc').textContent = player.avatarDesc;
    document.getElementById('profile-avatar-icon').textContent = player.avatarIcon;
    document.getElementById('profile-xp-val').textContent = player.xp;
    document.getElementById('profile-level-val').textContent = player.level;

    const badgesContainer = document.getElementById('profile-badges-grid');
    if (badgesContainer) {
      badgesContainer.innerHTML = '';
      badges.forEach(b => {
        const card = document.createElement('div');
        card.style.cssText = `
          background: rgba(18, 9, 6, 0.78);
          border: 1px solid ${b.unlocked ? '#ffd700' : 'rgba(255,255,255,0.16)'};
          padding: 12px;
          border-radius: 10px;
          text-align: center;
          opacity: ${b.unlocked ? '1' : '0.45'};
        `;
        card.innerHTML = `
          <div style="font-size:30px;margin-bottom:6px;">${b.icon}</div>
          <div style="font-size:12px;font-weight:800;color:#fff;">${b.name}</div>
          <div style="font-size:10.5px;color:#d1c4b8;margin-top:3px;">${b.desc}</div>
        `;
        badgesContainer.appendChild(card);
      });
    }

    if (window.app) window.app.openModal('profile-modal');
  }

  renderBlueprintHTML(bp) {
    if (!bp || (!bp.anchorSkill && !bp.adjacentBoost && !bp.portfolioMix && !bp.proofOfWork)) {
      return `<div style="font-size: 13px; color: #b8aea4; text-align: center;">Complete the Central Time Machine Console on Wall 2 to display your personalised <strong>You Inc. Career Blueprint</strong> here.</div>`;
    }
    return `
      <div style="font-size:12px; font-weight:800; color:#ffd700; margin-bottom:8px; letter-spacing:0.6px;">🧭 YOUR YOU INC. CAREER BLUEPRINT</div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; font-size:12.5px; color:#f5ede6;">
        <div><strong style="color:#00e5ff;">Anchor Skill:</strong> ${this.escapeHtml(bp.anchorSkill)}</div>
        <div><strong style="color:#00e5ff;">Adjacent Boost:</strong> ${this.escapeHtml(bp.adjacentBoost)}</div>
        <div><strong style="color:#00e5ff;">Portfolio Mix:</strong> ${this.escapeHtml(bp.portfolioMix)}</div>
        <div><strong style="color:#00e5ff;">Proof of Work:</strong> ${this.escapeHtml(bp.proofOfWork)}</div>
      </div>
    `;
  }

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  renderReport() {
    const state = window.gameState.state;
    const p = state.portals;
    const portalsActive = [1, 2, 3, 4].filter(id => p[id].activated).length;
    const kbsFound = (p[1].kb1QuizPassed ? 1 : 0) + (p[3].kb2Watched ? 1 : 0);
    const overallPct = window.gameState.getOverallProgress();

    document.getElementById('report-completed-portals').textContent = `${portalsActive} / 4`;
    document.getElementById('report-overall-pct').textContent = `${overallPct}%`;
    document.getElementById('report-total-xp').textContent = state.player.xp;
    document.getElementById('report-kbs-found').textContent = `${kbsFound} / 2`;

    const bpBox = document.getElementById('report-blueprint-preview');
    if (bpBox) bpBox.innerHTML = this.renderBlueprintHTML(p[2].blueprint);

    document.getElementById('cert-student-name-text').textContent = state.player.name;
    document.getElementById('cert-avatar-role-text').textContent = p[2].blueprint?.anchorSkill
      ? `CEO of You Inc. (${p[2].blueprint.anchorSkill})`
      : 'CEO of You Inc.';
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
