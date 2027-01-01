/**
 * MODULE 9 – AI PROTOTYPE STUDIO
 * Knowledge Box Video Controller (Play, Pause, Replay, Close + Google Drive Support)
 */

class RoomController {
  constructor() {
    this.activeWallId = 1;
    this.timer = null;
    this.elapsed = 0;
    this.isPlaying = false;
    this.isCompleted = false;
  }

  startKnowledgeBox(wallId) {
    const wall = window.gameState.state.walls[wallId];
    if (!wall || !wall.unlocked) {
      if (window.soundEngine) window.soundEngine.playError();
      if (window.app) window.app.showToast(`🔒 Unlock Wall ${wallId} first!`, 'error');
      return;
    }

    const vidData = window.MODULE9_CONTENT.videos[wallId];
    const cfg = window.MODULE9_VIDEO_CONFIG[wallId] || {};
    if (!vidData) return;

    this.activeWallId = wallId;
    this.clearTimer();
    this.elapsed = 0;
    this.isPlaying = false;
    this.isCompleted = wall.videoWatched;

    document.getElementById('kb-video-topic-badge').textContent = vidData.videoTopic;
    document.getElementById('kb-modal-title').textContent = vidData.boxName.toUpperCase();
    document.getElementById('kb-intro-subtitle').textContent = vidData.videoTitle;

    const driveWrap = document.getElementById('kb-drive-wrapper');
    const driveFrame = document.getElementById('kb-drive-iframe');
    const html5Vid = document.getElementById('kb-html5-video');
    const fallbackStage = document.getElementById('kb-video-stage');

    if (cfg.vimeoUrl) {
      driveWrap.style.display = 'block';
      driveFrame.style.display = 'none';
      html5Vid.style.display = 'block';
      html5Vid.src = 'https://player.vimeo.com/video/' + (cfg.vimeoUrl.match(/(?:vimeo\.com\/)(\d+)/) || [,'76979871'])[1] + '?title=0&byline=0&portrait=0&api=1';
      this.vimeoPlayer = window.Vimeo ? new window.Vimeo.Player(html5Vid) : null;
      fallbackStage.style.display = 'none';
    } else if (cfg.driveFileId) {
      driveWrap.style.display = 'block';
      html5Vid.style.display = 'none';
      driveFrame.style.display = 'block';
      driveFrame.src = `https://drive.google.com/file/d/${cfg.driveFileId}/preview`;
      fallbackStage.style.display = 'none';
    } else {
      driveWrap.style.display = 'none';
      fallbackStage.style.display = 'flex';
      this.renderSlide(0);
    }

    this.updateTimerUI();
    this.updateWatchStatusUI();
    if (window.soundEngine) window.soundEngine.playClick();
    window.app.openModal('kb-modal');
  }

  renderSlide(idx) {
    const vidData = window.MODULE9_CONTENT.videos[this.activeWallId];
    const slide = vidData.slides[idx] || vidData.slides[0];
    document.getElementById('kb-video-visual-icon').textContent = slide.icon;
    document.getElementById('kb-video-slide-title').textContent = slide.title;
    document.getElementById('kb-video-slide-text').textContent = slide.text;
  }

  playVideo() {
    const cfg = window.MODULE9_VIDEO_CONFIG[this.activeWallId] || {};
    const html5Vid = document.getElementById('kb-html5-video');
    const vidData = window.MODULE9_CONTENT.videos[this.activeWallId];

    if (cfg.vimeoUrl && this.vimeoPlayer) {
      this.vimeoPlayer.play().catch((error) => console.warn('Vimeo playback could not start:', error));
    }

    if (this.elapsed >= vidData.durationSec) {
      this.elapsed = 0;
    }

    this.isPlaying = true;
    document.getElementById('kb-player-status-badge').textContent = '▶ PLAYING';
    this.clearTimer();

    this.timer = setInterval(() => {
      if (!this.isPlaying) return;
      this.elapsed += 0.25;
      const slideIdx = Math.min(
        vidData.slides.length - 1,
        Math.floor((this.elapsed / vidData.durationSec) * vidData.slides.length)
      );
      if (!cfg.vimeoUrl && !cfg.driveFileId) {
        this.renderSlide(slideIdx);
      }
      this.updateTimerUI();

      if (this.elapsed >= vidData.durationSec) {
        this.completeVideo();
      }
    }, 250);
  }

  pauseVideo() {
    const html5Vid = document.getElementById('kb-html5-video');
    if (this.vimeoPlayer) this.vimeoPlayer.pause().catch(() => {});
    else if (html5Vid && !html5Vid.paused) html5Vid.pause();
    this.isPlaying = false;
    this.clearTimer();
    document.getElementById('kb-player-status-badge').textContent = '⏸ PAUSED';
  }

  replayVideo() {
    const html5Vid = document.getElementById('kb-html5-video');
    if (this.vimeoPlayer) this.vimeoPlayer.setCurrentTime(0).then(() => this.vimeoPlayer.play()).catch(() => {});
    else if (html5Vid && html5Vid.src) { html5Vid.currentTime = 0; }
    this.elapsed = 0;
    this.updateTimerUI();
    this.playVideo();
  }

  completeVideo() {
    this.clearTimer();
    this.isPlaying = false;
    this.isCompleted = true;

    const wall = window.gameState.state.walls[this.activeWallId];
    if (!wall.videoWatched) {
      wall.videoWatched = true;
      window.gameState.addXP(75);
      window.gameState.save();
    }

    document.getElementById('kb-player-status-badge').textContent = '✓ VIDEO COMPLETE';
    this.updateWatchStatusUI();
    if (window.soundEngine) window.soundEngine.playSuccess();
    if (window.puzzleManager) window.puzzleManager.syncAllWallVisuals();
    if (window.app) {
      window.app.updateHUD();
      window.app.showToast(`Module 9.${this.activeWallId} video watched! Wall ${this.activeWallId} challenges unlocked.`, 'success');
    }
  }

  updateTimerUI() {
    const vidData = window.MODULE9_CONTENT.videos[this.activeWallId];
    const total = vidData ? vidData.durationSec : 6;
    const pct = Math.min(100, (this.elapsed / total) * 100);
    const bar = document.getElementById('kb-video-progress-bar');
    const lbl = document.getElementById('kb-video-time-label');
    if (bar) bar.style.width = `${pct}%`;
    if (lbl) lbl.textContent = `00:0${Math.min(total, Math.floor(this.elapsed))} / 00:0${total}`;
  }

  updateWatchStatusUI() {
    const wall = window.gameState.state.walls[this.activeWallId];
    const statusBox = document.getElementById('kb-watch-status');
    const unlockBtn = document.getElementById('kb-btn-unlock-mcqs');
    if (wall.videoWatched) {
      statusBox.className = 'ai-inline-feedback success';
      statusBox.textContent = '✓ Video completed! You can now access all interactive challenges and MCQs on this wall.';
      unlockBtn.style.display = 'block';
    } else {
      statusBox.className = 'ai-inline-feedback info';
      statusBox.textContent = 'Press Play and watch the complete module video to unlock the 4 MCQ challenges on this wall.';
      unlockBtn.style.display = 'none';
    }
  }

  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  closeKnowledgeBox() {
    this.pauseVideo();
    const driveFrame = document.getElementById('kb-drive-iframe');
    if (driveFrame) driveFrame.src = '';
    if (this.vimeoPlayer) { this.vimeoPlayer.destroy().catch(() => {}); this.vimeoPlayer = null; }
    window.app.closeModal('kb-modal');
  }
}

window.roomController = new RoomController();
