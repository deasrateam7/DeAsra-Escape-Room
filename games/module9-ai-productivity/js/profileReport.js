/**
 * MODULE 9 – AI PROTOTYPE STUDIO
 * 3-Tier Hint Engine, Creator Profile & Certificate Generator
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
    const cw = window.vintageRoomEngine ? window.vintageRoomEngine.currentWall : 1;
    const w = state.walls[cw];
    const hintLevel = getObjectiveHintLevel(state, 'module9', { wall: cw, wallProgress: w, finalLaunch: state.finalLaunch });
    let hintText = '';

    if (!w.videoWatched) {
      hintText = `Watch the compulsory Module 9.${cw} video inside the Knowledge Box on Wall ${cw} first to unlock the MCQ challenges.`;
    } else if (w.mcqsSolved.length < 4) {
      if (hintLevel === 1) hintText = `Click the glowing workstation screens on Wall ${cw} to complete all 4 MCQ challenges (${w.mcqsSolved.length}/4 solved).`;
      else if (hintLevel === 2) hintText = 'Think from a Human-First, Data-Safe, Fact-Verified, and Transparent Creator perspective.';
      else hintText = `Check each screen's pill on Wall ${cw} — green checkmarks show completed challenges.`;
    } else if (!w.keyClaimed) {
      hintText = `All 4 MCQs on Wall ${cw} are solved! Click the unlocked Terminal on Wall ${cw} to claim your Key.`;
    } else if (!state.finalLaunch.launched) {
      hintText = cw < 4
        ? `Click the right arrow ❯ or Studio Map to enter Wall ${cw + 1}!`
        : 'All 4 Keys earned! Click the Final Launch Terminal or Rocket Portal on Wall 4 to insert all 4 Keys and launch your prototype!';
    } else {
      hintText = 'Mission Complete! Open Settings → Analytics & Certificate to view or print your Official Certificate.';
    }

    state.hintsUsed++;
    window.gameState.save();

    document.getElementById('hint-level-tag').textContent = `HINT LEVEL ${hintLevel} OF 3`;
    document.getElementById('hint-content-text').textContent = hintText;
    window.app.openModal('hint-modal');
  }

  renderProfile() {
    const p = window.gameState.state.player;
    const badges = window.gameState.state.badges;

    document.getElementById('profile-avatar-name').textContent = `${p.name} (${p.avatarName})`;
    document.getElementById('profile-avatar-title').textContent = p.avatarTitle;
    document.getElementById('profile-avatar-desc').textContent = p.avatarDesc;
    document.getElementById('profile-avatar-icon').textContent = p.avatarIcon;
    document.getElementById('profile-xp-val').textContent = p.xp;
    document.getElementById('profile-level-val').textContent = p.level;

    const grid = document.getElementById('profile-badges-grid');
    grid.innerHTML = '';
    badges.forEach(b => {
      const card = document.createElement('div');
      card.style.cssText = `background:rgba(9,18,38,0.85); border:1px solid ${b.unlocked ? '#00ff9d' : 'rgba(255,255,255,0.16)'}; padding:12px; border-radius:10px; text-align:center; opacity:${b.unlocked ? 1 : 0.45};`;
      card.innerHTML = `
        <div style="font-size:30px;margin-bottom:6px;">${b.icon}</div>
        <div style="font-size:12px;font-weight:800;color:#fff;">${b.name}</div>
        <div style="font-size:10.5px;color:#b8d4e8;margin-top:3px;">${b.desc}</div>
      `;
      grid.appendChild(card);
    });

    window.app.openModal('profile-modal');
  }

  renderReport() {
    const state = window.gameState.state;
    const wallsDone = [1, 2, 3, 4].filter(id => state.walls[id].completed).length;
    const mcqs = window.gameState.getTotalMCQsPassed();
    const pct = window.gameState.getOverallProgress();

    document.getElementById('report-completed-walls').textContent = `${wallsDone} / 4`;
    document.getElementById('report-overall-pct').textContent = `${pct}%`;
    document.getElementById('report-total-xp').textContent = state.player.xp;
    document.getElementById('report-mcqs-passed').textContent = `${mcqs} / 16`;

    document.getElementById('cert-student-name-text').textContent = state.player.name;
    document.getElementById('cert-avatar-role-text').textContent = state.player.avatarTitle;
    document.getElementById('cert-date-text').textContent = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    window.app.openModal('report-modal');
  }

  printCertificate() {
    window.print();
  }
}

window.profileReportManager = new ProfileReportManager();
