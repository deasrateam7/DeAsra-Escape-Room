/**
 * ESCAPE ROOM: THE ENTREPRENEUR'S JOURNEY
 * Room Progression & Specialized Room Mini-Games Controller
 */

class RoomController {
  constructor() {
    this.activeKnowledgeBox = null;
    this.currentQuizQuestionIndex = 0;
    this.currentQuizScore = 0;
    this.videoProgressInterval = null;
  }

  // ==========================================
  // KNOWLEDGE BOX VIDEO & QUIZ FLOW
  // ==========================================
  startKnowledgeBox(kbId, onCompleteCallback) {
    const reward = window.escapeRoomPuzzleReward ? window.escapeRoomPuzzleReward(kbId) : null;
    if (!reward) return;
    this.activeKnowledgeBox = Object.assign({ id: kbId }, reward);
    this.activeKbCallback = onCompleteCallback || null;
    this.currentQuizQuestionIndex = 0;
    this.currentQuizScore = 0;
    if (window.escapeRoomActivity) {
      window.escapeRoomActivity.open(kbId, () => this.claimKnowledgeBoxReward());
    }
  }

  claimKnowledgeBoxReward() {
    const kb = this.activeKnowledgeBox;
    if (!kb) return;

    if (!window.escapeRoomActivity ||
        !window.escapeRoomActivity.completionSent ||
        (window.escapeRoomActivity.content &&
         window.escapeRoomActivity.content.questions &&
         window.escapeRoomActivity.content.questions.length > 0 &&
         window.escapeRoomActivity.answers.length !== window.escapeRoomActivity.content.questions.length)) {
      if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast('Complete the learning activity before claiming the reward.', 'error');
      }
      return;
    }

    const score = window.escapeRoomActivity ? window.escapeRoomActivity.lastScore : 0;
    const maxScore = window.escapeRoomActivity ? window.escapeRoomActivity.lastMaxScore : 0;
    const scorePercent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

    const currentRoom = window.gameState.state.rooms[window.gameState.state.currentRoomId];
    if (!currentRoom.kbsFound.includes(kb.id)) {
      currentRoom.kbsFound.push(kb.id);
      currentRoom.quizzesCompleted.push(kb.id);
      currentRoom.quizScores[kb.id] = scorePercent;
      window.gameState.addXP(kb.xpAward || 100);
      window.gameState.addItem(kb.reward);
      if (kb.extraReward) {
        window.gameState.addItem(kb.extraReward);
      }
      window.gameState.updateRoomProgress(window.gameState.state.currentRoomId);
      window.gameState.save();
    }

    const callback = this.activeKbCallback;
    this.activeKbCallback = null;

    if (window.soundEngine) window.soundEngine.playSuccess();
    if (window.app && typeof window.app.updateHUD === 'function') window.app.updateHUD();

    if (callback && typeof callback === 'function') {
      if (window.app && typeof window.app.closeModal === 'function') {
        window.app.closeModal('kb-modal');
      }
      setTimeout(() => callback(), 200);
    } else {
      const rewardView = document.getElementById('kb-reward-view');
      const introView = document.getElementById('kb-video-view');
      if (rewardView) {
        if (introView) introView.style.display = 'none';
        const quizView = document.getElementById('kb-quiz-view');
        if (quizView) quizView.style.display = 'none';
        rewardView.style.display = 'flex';
        const rewardTitle = document.getElementById('kb-reward-title');
        const rewardDesc = document.getElementById('kb-reward-desc');
        const rewardIcon = document.getElementById('kb-reward-icon');
        if (rewardTitle) rewardTitle.textContent = kb.reward.name;
        if (rewardDesc) rewardDesc.textContent = kb.reward.desc;
        if (rewardIcon) rewardIcon.textContent = kb.reward.icon;
      } else if (window.escapeRoomActivity && typeof window.escapeRoomActivity.renderReward === 'function') {
        window.escapeRoomActivity.renderReward(kb.reward);
      }
    }
  }

  completeKnowledgeBox() {
    return this.claimKnowledgeBoxReward();
  }

  // ==========================================
  // ROOM 1 ESCAPE & 4 MASTERY DOORS UNLOCK
  // ==========================================
  escapeRoom1() {
    const room1 = window.gameState.state.rooms[1];
    if (!room1.keyAcquired) {
      if (window.app) {
        window.app.showToast('🚪 The exit door is locked. Restore all 3 pieces of the flower painting to claim the Golden Escape Key!', 'error');
      }
      return;
    }

    room1.escaped = true;
    room1.status = 'completed';
    room1.progress = 100;
    window.gameState.unlockSpecializedRooms();
    window.gameState.save();

    if (window.soundEngine) {
      window.soundEngine.playEscapeFanfare();
    }

    // Open Grand 4-Door Mastery Corridor View & Trigger Professor Vance Dialogue
    if (window.app) {
      this.openMasteryCorridor();
      setTimeout(() => {
        window.app.startDialogue('room1_completed');
      }, 400);
    }
  }

  openMasteryCorridor() {
    this.updateCorridorDoorStatuses();
    if (window.app) {
      window.app.openModal('mastery-corridor-modal');
    }
  }

  updateCorridorDoorStatuses() {
    const rooms = window.gameState?.state?.rooms;
    if (!rooms) return;

    const doorMap = {
      101: 2, // Mindset Room
      102: 3, // Financial Vault
      103: 4, // Personal Branding
      104: 5  // Problem Solving & Ideation
    };

    Object.entries(doorMap).forEach(([doorNum, roomId]) => {
      const room = rooms[roomId];
      const pill = document.getElementById(`status-door-${doorNum}`);
      if (pill && room) {
        if (room.status === 'completed') {
          pill.textContent = 'COMPLETED ✓';
          pill.className = 'door-status-pill completed';
        } else {
          pill.textContent = 'STATUS: ENTER';
          pill.className = 'door-status-pill enter';
        }
      }
    });
  }

  // ==========================================
  // SPECIALIZED ROOMS (2 - 5) CONTROLLERS
  // ==========================================
  enterSpecializedRoom(roomId) {
    const room = window.gameState.state.rooms[roomId] || {};
    window.gameState.state.currentRoomId = roomId;

    if (roomId === 3) {
      // Room 3 is Financial Vault Room (M3-personal cashflow)
      this.openM3CashflowRoom();
      return;
    }

    if (window.app) {
      window.app.showToast(`🚪 ${room.name || 'Mastery Chamber'} UI Preview`, 'success');
      window.app.openSpecializedRoomModal(roomId);
    }
  }

  openM3CashflowRoom() {
    if (window.app) {
      window.app.closeModal('room-3-modal');
      window.app.closeModal('mastery-corridor-modal');
      window.app.closeModal('map-modal');
      window.app.openM3CashflowModal();
    }
  }

  solveSpecializedRoom(roomId) {
    const room = window.gameState.state.rooms[roomId];
    if (!room) return;

    room.escaped = true;
    room.status = 'completed';
    room.progress = 100;
    window.gameState.addXP(300);

    // Check if all 5 rooms are completed
    const allDone = [1, 2, 3, 4, 5].every(id => window.gameState.state.rooms[id].status === 'completed');
    if (allDone) {
      window.gameState.unlockBadge('entrepreneur_master');
    }
    window.gameState.save();

    if (window.soundEngine) window.soundEngine.playEscapeFanfare();
    if (window.app) {
      window.app.closeModal(`room-${roomId}-modal`);
      window.app.closeModal('m3-cashflow-iframe-modal');
      window.app.showToast(`🎉 Mastered ${room.name}!`, 'reward');
      this.openMasteryCorridor();
    }
  }
}

window.roomController = new RoomController();
