/**
 * MODULE 10 – GIG WORKING: THE TIME MACHINE
 * Knowledge Box Video Player & Knowledge-Check Quiz Controller
 */

class RoomController {
  constructor() {
    this.activeKnowledgeBox = null;
    this.activeKbCallback = null;
    this.videoElapsed = 0;
    this.lastVideoTime = 0;
    this.videoCompleted = false;
    this.quizIndex = 0;
    this.quizScore = 0;
    this.quizAnswered = false;
  }

  startKnowledgeBox(kbId, onCompleteCallback = null) {
    const data = window.LEARNING_CONTENT?.[kbId];
    if (!data) return;

    this.activeKnowledgeBox = data;
    this.activeKbCallback = onCompleteCallback;
    this.videoElapsed = 0;
    this.videoCompleted = false;
    this.quizIndex = 0;
    this.quizScore = 0;

    const titleEl = document.getElementById('kb-modal-title');
    const subEl = document.getElementById('kb-intro-subtitle');
    const topicBadge = document.getElementById('kb-video-topic-badge');
    const slideIcon = document.getElementById('kb-video-visual-icon');
    const slideTitle = document.getElementById('kb-video-slide-title');
    const slideText = document.getElementById('kb-video-slide-text');
    const timerEl = document.getElementById('kb-video-time-label');
    const progressEl = document.getElementById('kb-video-progress-bar');
    const video = document.getElementById('kb-lesson-video');
    const videoNotice = document.getElementById('kb-video-notice');
    const playBtn = document.getElementById('kb-btn-play-video');
    const proceedBtn = document.getElementById('kb-btn-proceed-quiz');

    if (titleEl) titleEl.textContent = data.boxName.toUpperCase();
    if (subEl) subEl.textContent = data.videoTitle;
    if (topicBadge) topicBadge.textContent = data.videoTopic;
    if (videoNotice) videoNotice.textContent = data.videoNotice || '';
    if (slideIcon) slideIcon.textContent = data.slides[0].icon;
    if (slideTitle) slideTitle.textContent = data.slides[0].title;
    if (slideText) slideText.textContent = data.slides[0].text;
    if (timerEl) timerEl.textContent = 'Watch at least 80% to continue.';
    if (progressEl) progressEl.style.width = '0%';
    if (video) {
      if (this.vimeoPlayer) this.vimeoPlayer.destroy().catch(() => {});
      const match = (data.vimeoUrl || '').match(/vimeo\.com\/(\d+)/);
      const videoId = match ? match[1] : '76979871';
      video.src = 'https://player.vimeo.com/video/' + videoId + '?title=0&byline=0&portrait=0&api=1';
      this.vimeoPlayer = window.Vimeo ? new window.Vimeo.Player(video) : null;
      if (this.vimeoPlayer) {
        this.vimeoPlayer.on('timeupdate', (event) => this.updateKnowledgeVideoProgress(event));
        this.vimeoPlayer.on('ended', (event) => this.updateKnowledgeVideoProgress(event));
        this.vimeoPlayer.on('error', () => {
          if (timerEl) timerEl.textContent = 'Video unavailable. Check your connection and reload.';
          if (playBtn) { playBtn.disabled = false; playBtn.textContent = 'Retry Video'; }
        });
      }
    }

    document.getElementById('kb-video-view').style.display = 'block';
    document.getElementById('kb-quiz-view').style.display = 'none';
    document.getElementById('kb-reward-view').style.display = 'none';

    if (playBtn) {
      playBtn.style.display = 'inline-flex';
      playBtn.disabled = false;
      playBtn.textContent = '▶ WATCH COMPULSORY VIDEO';
    }
    if (proceedBtn) {
      proceedBtn.style.display = 'none';
      proceedBtn.textContent = data.hasQuiz ? 'START KNOWLEDGE-CHECK →' : 'ACTIVATE FUTURE PORTAL →';
    }

    if (window.soundEngine) window.soundEngine.playClick();
    if (window.app) window.app.openModal('kb-modal');
  }

  updateKnowledgeVideoProgress(event) {
    const duration = Number(event && event.duration);
    const currentTime = Number(event && event.seconds);
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(currentTime)) return;

    const elapsed = currentTime - this.lastVideoTime;
    if (elapsed > 0 && elapsed <= 2) this.videoElapsed += elapsed;
    this.lastVideoTime = currentTime;

    const percent = Math.min(100, Math.round((this.videoElapsed / duration) * 100));
    const progressEl = document.getElementById('kb-video-progress-bar');
    const timerEl = document.getElementById('kb-video-time-label');
    if (progressEl) progressEl.style.width = `${percent}%`;
    if (timerEl) timerEl.textContent = `${percent}% watched — 80% required`;

    if (!this.videoCompleted && this.videoElapsed >= duration * 0.8) {
      this.videoCompleted = true;
      const kb = this.activeKnowledgeBox;
      if (kb && kb.id === 1) window.gameState.state.portals[1].kb1Watched = true;
      if (kb && kb.id === 2) window.gameState.state.portals[3].kb2Watched = true;
      window.gameState.save();

      const playBtn = document.getElementById('kb-btn-play-video');
      const proceedBtn = document.getElementById('kb-btn-proceed-quiz');
      if (playBtn) playBtn.style.display = 'none';
      if (proceedBtn) proceedBtn.style.display = 'inline-flex';
      if (window.soundEngine) window.soundEngine.playSuccess();
      if (window.app) window.app.showToast(`${kb.boxName} video watched and verified.`, 'success');
    }
  }

  closeKnowledgeBox() {
    const video = document.getElementById('kb-lesson-video');
    if (this.vimeoPlayer) { this.vimeoPlayer.pause().catch(() => {}); this.vimeoPlayer.destroy().catch(() => {}); this.vimeoPlayer = null; }
    else if (video) video.src = 'about:blank';
    if (window.app) window.app.closeModal('kb-modal');
  }

  playKnowledgeVideo() {
    const kb = this.activeKnowledgeBox;
    if (!kb) return;

    const playBtn = document.getElementById('kb-btn-play-video');
    const video = document.getElementById('kb-lesson-video');
    if (!video || !kb.vimeoUrl || !this.vimeoPlayer) {
      if (playBtn) playBtn.textContent = 'Video source unavailable';
      return;
    }

    this.lastVideoTime = 0;
    if (playBtn) {
      playBtn.disabled = true;
      playBtn.textContent = '▶ PLAYING COMPULSORY VIDEO...';
    }
    if (window.soundEngine) window.soundEngine.playClick();
    this.vimeoPlayer.play().then(() => {
      if (playBtn) playBtn.textContent = '▶ VIDEO PLAYING';
    }).catch((error) => {
      console.error('Unable to play Gig Working lesson video:', error);
      if (playBtn) {
        playBtn.disabled = false;
        playBtn.textContent = 'Retry Video';
      }
      const timerEl = document.getElementById('kb-video-time-label');
      if (timerEl) timerEl.textContent = 'Unable to play video. Try again.';
    });
  }

  proceedAfterVideo() {
    const kb = this.activeKnowledgeBox;
    if (!kb || !this.videoCompleted) return;

    if (kb.hasQuiz && kb.quiz?.length > 0) {
      document.getElementById('kb-video-view').style.display = 'none';
      document.getElementById('kb-quiz-view').style.display = 'block';
      this.quizIndex = 0;
      this.quizScore = 0;
      this.renderKnowledgeQuestion();
    } else {
      this.showKnowledgeBoxCompletion();
    }
  }

  renderKnowledgeQuestion() {
    const kb = this.activeKnowledgeBox;
    const q = kb.quiz[this.quizIndex];
    if (!q) return;

    this.quizAnswered = false;
    document.getElementById('kb-quiz-progress').textContent = `QUESTION ${this.quizIndex + 1} OF ${kb.quiz.length}`;
    document.getElementById('kb-quiz-score-tag').textContent =
      `Score: ${this.quizScore}/${kb.quiz.length} (${Math.round(this.quizScore / kb.quiz.length * 100)}%)`;
    const required = Math.ceil(kb.quiz.length * kb.passingScore / 100);
    document.getElementById('kb-quiz-pass-mark').textContent =
      `Pass mark: ${kb.passingScore}% — at least ${required}/${kb.quiz.length} correct.`;
    document.getElementById('kb-quiz-question').textContent = q.question;

    const feedback = document.getElementById('kb-quiz-feedback');
    const nextBtn = document.getElementById('kb-quiz-next-btn');
    if (feedback) feedback.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';

    const optsEl = document.getElementById('kb-quiz-options');
    optsEl.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.innerHTML = `<span style="font-weight:800; color:#ffd700;">${String.fromCharCode(65 + idx)}.</span> <span>${opt}</span>`;
      btn.onclick = () => this.answerKnowledgeQuestion(idx, btn);
      optsEl.appendChild(btn);
    });
  }

  answerKnowledgeQuestion(selectedIdx, btnEl) {
    if (this.quizAnswered) return;

    const kb = this.activeKnowledgeBox;
    const q = kb.quiz[this.quizIndex];
    const isCorrect = q.correct.includes(selectedIdx);
    const feedback = document.getElementById('kb-quiz-feedback');
    const nextBtn = document.getElementById('kb-quiz-next-btn');

    this.quizAnswered = true;
    document.querySelectorAll('#kb-quiz-options .quiz-option-btn').forEach((button, index) => {
      button.disabled = true;
      if (q.correct.includes(index)) button.classList.add('correct');
    });

    if (isCorrect) {
      this.quizScore++;
      btnEl.classList.add('correct');
      if (window.soundEngine) window.soundEngine.playSuccess();

      if (feedback) {
        feedback.className = 'tm-inline-feedback success';
        feedback.textContent = `✓ Correct! ${q.explanation}`;
        feedback.style.display = 'block';
      }
    } else {
      btnEl.classList.add('wrong');
      if (window.soundEngine) window.soundEngine.playError();
      if (feedback) {
        feedback.className = 'tm-inline-feedback error';
        feedback.textContent = `Incorrect. ${q.explanation}`;
        feedback.style.display = 'block';
      }
    }
    document.getElementById('kb-quiz-score-tag').textContent =
      `Score: ${this.quizScore}/${kb.quiz.length} (${Math.round(this.quizScore / kb.quiz.length * 100)}%)`;
    if (nextBtn) {
      nextBtn.style.display = 'block';
      nextBtn.textContent = this.quizIndex + 1 < kb.quiz.length ? 'NEXT QUESTION →' : 'VIEW ASSESSMENT RESULT →';
    }
  }

  nextKnowledgeQuestion() {
    const kb = this.activeKnowledgeBox;
    this.quizIndex++;
    if (this.quizIndex < kb.quiz.length) {
      this.renderKnowledgeQuestion();
    } else {
      const percent = Math.round((this.quizScore / kb.quiz.length) * 100);
      if (percent >= kb.passingScore) this.showKnowledgeBoxCompletion();
      else this.showKnowledgeBoxFailure(percent);
    }
  }

  showKnowledgeBoxFailure(percent) {
    const kb = this.activeKnowledgeBox;
    document.getElementById('kb-video-view').style.display = 'none';
    document.getElementById('kb-quiz-view').style.display = 'none';
    document.getElementById('kb-reward-view').style.display = 'flex';
    document.getElementById('kb-reward-icon').textContent = '📋';
    document.getElementById('kb-reward-title').textContent = 'KNOWLEDGE CHECK NOT PASSED';
    document.getElementById('kb-reward-desc').textContent =
      `Score: ${this.quizScore}/${kb.quiz.length} (${percent}%). You need ${kb.passingScore}% to pass. Review the lesson and retake the knowledge check.`;
    const continueButton = document.getElementById('kb-reward-continue-btn');
    continueButton.textContent = 'RETAKE KNOWLEDGE CHECK';
    continueButton.onclick = () => {
      this.quizIndex = 0;
      this.quizScore = 0;
      document.getElementById('kb-reward-view').style.display = 'none';
      document.getElementById('kb-quiz-view').style.display = 'block';
      this.renderKnowledgeQuestion();
    };
  }

  showKnowledgeBoxCompletion() {
    const kb = this.activeKnowledgeBox;
    if (!kb) return;

    if (kb.id === 1) {
      const p1 = window.gameState.state.portals[1];
      p1.kb1Watched = true;
      p1.kb1QuizPassed = true;
      p1.activated = true;
      window.gameState.unlockBadge('skill_security');
      window.gameState.addXP(kb.xpAward || 200);
      window.gameState.addItem(kb.reward);
    } else if (kb.id === 2) {
      const p3 = window.gameState.state.portals[3];
      p3.kb2Watched = true;
      p3.activated = true;
      window.gameState.unlockBadge('buffer_guardian');
      window.gameState.addXP(kb.xpAward || 200);
      window.gameState.addItem(kb.reward);
    }

    window.gameState.save();
    if (window.puzzleManager) window.puzzleManager.syncAllWallVisuals();
    if (window.app) window.app.updateHUD();

    document.getElementById('kb-video-view').style.display = 'none';
    document.getElementById('kb-quiz-view').style.display = 'none';
    document.getElementById('kb-reward-view').style.display = 'flex';

    document.getElementById('kb-reward-icon').textContent = kb.reward.icon;
    document.getElementById('kb-reward-title').textContent =
      kb.id === 1 ? 'PAST PORTAL & TIME CLOCK ACTIVATED!' : 'FUTURE PORTAL ACTIVATED!';
    document.getElementById('kb-reward-desc').textContent =
      kb.id === 1
        ? `Assessment score: ${this.quizScore}/${kb.quiz.length} (${Math.round(this.quizScore / kb.quiz.length * 100)}%). You met the ${kb.passingScore}% pass mark. The Past Portal is activated!`
        : 'Module 10.2 completed! The golden Future Portal is now open and leads directly to Wall 4 – The Stability Portal.';
    const continueButton = document.getElementById('kb-reward-continue-btn');
    continueButton.textContent = 'ACTIVATE PORTAL & CONTINUE ✓';
    continueButton.onclick = () => this.finishKnowledgeBox();
  }

  finishKnowledgeBox() {
    const cb = this.activeKbCallback;
    this.activeKbCallback = null;
    if (window.app) window.app.closeModal('kb-modal');
    if (window.soundEngine) window.soundEngine.playClockChime();
    if (cb && typeof cb === 'function') {
      setTimeout(() => cb(), 250);
    }
  }
}

window.roomController = new RoomController();
