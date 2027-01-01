(function () {
  var puzzleRewards = {
    1: {
      xpAward: 150,
      reward: {
        id: 'painting_piece_1',
        name: 'Painting Piece 1 (The Spark)',
        icon: '🧩',
        type: 'painting_piece',
        desc: 'The first missing canvas fragment, glowing with creative inspiration.'
      }
    },
    2: {
      xpAward: 150,
      reward: {
        id: 'painting_piece_2',
        name: 'Painting Piece 2 (The Blueprint)',
        icon: '🧩',
        type: 'painting_piece',
        desc: 'The second canvas fragment, depicting structured financial discipline.'
      },
      extraReward: {
        id: 'mysterious_note_time',
        name: 'Mysterious Note',
        icon: '📜',
        type: 'clue_note',
        desc: '"Three have passed, One more to soar. Only then, Time opens the door." (Clue: 4:00)'
      }
    },
    3: {
      xpAward: 150,
      reward: {
        id: 'painting_piece_3',
        name: 'Painting Piece 3 (The Horizon)',
        icon: '🧩',
        type: 'painting_piece',
        desc: 'The third and final canvas piece. The painting can now be restored on Wall 3!'
      }
    },
    4: {
      xpAward: 200,
      reward: { id: 'mindset_key', name: 'Mindset Mastery Emblem', icon: '🔑', type: 'room_key', desc: 'Proof of mastering the resilient entrepreneurial mindset.' }
    },
    5: {
      xpAward: 200,
      reward: { id: 'finance_key', name: 'Financial Vault Emblem', icon: '🔑', type: 'room_key', desc: 'Proof of mastering financial discipline and cash flow awareness.' }
    },
    6: {
      xpAward: 200,
      reward: { id: 'branding_key', name: 'Branding Studio Emblem', icon: '🔑', type: 'room_key', desc: 'Proof of mastering personal identity and professional presence.' }
    },
    7: {
      xpAward: 250,
      reward: { id: 'innovation_key', name: 'Master Innovation Emblem', icon: '👑', type: 'room_key', desc: 'The ultimate emblem of full entrepreneurial mastery across all 5 chambers.' }
    }
  };

  var isHosted = Boolean(window.parent && window.parent !== window);
  var initialFrameHeight = window.innerHeight || 640;
  var resolvedHostConfig = null;
  var hostOrigin = null;
  var contentLoadError = null;
  var expectedParentOrigin = getExpectedParentOrigin();

  function isHttpOrigin(origin) {
    if (typeof origin !== 'string' || !origin || origin === 'null') return false;
    try {
      var parsed = new URL(origin);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.origin === origin;
    } catch (e) {
      return false;
    }
  }

  function normalizeHttpOrigin(originValue) {
    if (typeof originValue !== 'string') return null;
    var trimmed = originValue.trim();
    if (!trimmed || trimmed === '*') return null;
    try {
      var parsed = new URL(trimmed, window.location.href);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch (e) {}
    return null;
  }

  function getExpectedParentOrigin() {
    try {
      if (window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0) {
        var ancestor = window.location.ancestorOrigins[0];
        if (isHttpOrigin(ancestor)) return ancestor;
      }
    } catch (e) {}
    try {
      if (document.referrer) {
        var refUrl = new URL(document.referrer);
        if (refUrl.protocol === 'http:' || refUrl.protocol === 'https:') {
          return refUrl.origin;
        }
      }
    } catch (e) {}
    try {
      if (window.parent && window.parent !== window && window.parent.location && isHttpOrigin(window.parent.location.origin)) {
        return window.parent.location.origin;
      }
    } catch (e) {}
    return null;
  }

  function getConfig() {
    if (isHosted) {
      return resolvedHostConfig || {};
    }
    if (window.ESCAPEROOM_CONFIG && typeof window.ESCAPEROOM_CONFIG === 'object') {
      return window.ESCAPEROOM_CONFIG;
    }
    return {};
  }

  function getValidatedReturnOrigin(config) {
    if (config && typeof config.returnOrigin === 'string' && config.returnOrigin.trim() !== '') {
      return normalizeHttpOrigin(config.returnOrigin);
    }
    if (isHosted) {
      return isHttpOrigin(hostOrigin) ? hostOrigin : null;
    }
    if (window.location && isHttpOrigin(window.location.origin)) {
      return window.location.origin;
    }
    return null;
  }

  function getResizeTargetOrigin() {
    var config = getConfig();
    if (config && typeof config.returnOrigin === 'string' && config.returnOrigin.trim() !== '') {
      var configured = normalizeHttpOrigin(config.returnOrigin);
      if (configured) return configured;
    }
    if (isHttpOrigin(hostOrigin)) return hostOrigin;
    if (isHttpOrigin(expectedParentOrigin)) return expectedParentOrigin;
    return null;
  }

  function isTrustedParentEvent(event) {
    if (!isHosted || !event || event.source !== window.parent) return false;
    if (isHttpOrigin(hostOrigin)) return event.origin === hostOrigin;
    if (isHttpOrigin(expectedParentOrigin)) return event.origin === expectedParentOrigin;
    return false;
  }

  // On load, if hosted in a parent frame, ask for config and wait for it.
  function requestHostConfig() {
    return new Promise(function (resolve) {
      if (!isHosted) return resolve(null);
      var settled = false;
      var timer = null;

      function cleanup() {
        window.removeEventListener('message', onMsg);
        if (timer) {
          window.clearTimeout(timer);
          timer = null;
        }
      }

      function onMsg(ev) {
        if (!isTrustedParentEvent(ev)) return;
        var m = ev.data || {};
        if (m.type === 'escaperoom:config' && m.payload && typeof m.payload === 'object') {
          if (settled) return;
          settled = true;
          hostOrigin = ev.origin;
          cleanup();
          resolve(m.payload); // {content, activityId, returnOrigin}
        }
      }

      window.addEventListener('message', onMsg);
      // Do not broadcast the handshake with '*'. If the parent origin cannot
      // be established, remain fail-closed and let the config timeout surface.
      if (isHttpOrigin(expectedParentOrigin)) {
        window.parent.postMessage({ type: 'escaperoom:ready' }, expectedParentOrigin);
      }
      timer = window.setTimeout(function () {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(null);
      }, 4000);
    });
  }

  function showHostedContentUnavailableNotice() {
    function renderNotice() {
      if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast('Content unavailable, please reload.', 'error');
      }
      if (!document.body || document.getElementById('escape-room-content-error-banner')) return;
      var banner = document.createElement('div');
      banner.id = 'escape-room-content-error-banner';
      banner.setAttribute('role', 'alert');
      banner.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:20000;display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:10px;background:rgba(30,10,10,0.96);border:1.5px solid #ef4444;color:#fecaca;font-family:inherit;font-size:13px;font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,0.65);';
      var text = document.createElement('span');
      text.textContent = 'Content unavailable, please reload.';
      var reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.textContent = 'Reload';
      reloadBtn.className = 'btn btn-gold';
      reloadBtn.style.cssText = 'padding:5px 12px;font-size:12px;';
      reloadBtn.onclick = function () { window.location.reload(); };
      banner.appendChild(text);
      banner.appendChild(reloadBtn);
      document.body.appendChild(banner);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', renderNotice, { once: true });
    } else {
      renderNotice();
    }
  }

  window.escapeRoomPuzzleReward = function (kbId) {
    if (kbId !== null && kbId !== undefined && puzzleRewards[kbId]) {
      return puzzleRewards[kbId];
    }
    return {
      xpAward: 100,
      reward: {
        id: 'kb_reward_' + (kbId || 'generic'),
        name: 'Knowledge Box Reward ' + (kbId || ''),
        icon: '🎁',
        type: 'clue',
        desc: 'Reward for completing learning activity.'
      }
    };
  };

  window.escapeRoomActivity = {
    activityStartedAt: 0,
    answers: [],
    content: null,
    callback: null,
    activeKbId: null,
    videoStatus: 'idle',
    videoLoaded: false,
    videoErrorMessage: '',
    lastScore: 0,
    lastMaxScore: 0,
    completionSent: false,
    recordedAckReceived: false,
    lastCompleteMessage: null,
    lastReturnOrigin: null,
    lastResizeHeight: 0,
    questionIndex: 0,
    open: function (kbId, callback) {
      var self = this;
      if (typeof kbId === 'function') {
        callback = kbId;
        kbId = null;
      }
      this.callback = callback || null;
      this.activeKbId = typeof kbId === 'number' ? kbId :
        (typeof kbId === 'string' ? Number(kbId) : null);
      window.escapeRoomContentReady.then(function (content) {
        self.content = window.escapeRoomGetActivity
          ? window.escapeRoomGetActivity(kbId)
          : content;
        if (!self.content) throw new Error('Content unavailable, please reload.');
        self.answers = [];
        self.completionSent = false;
        self.recordedAckReceived = false;
        self.lastCompleteMessage = null;
        self.lastReturnOrigin = null;
        self.activityStartedAt = Date.now();
        self.renderVideo();
      }).catch(function (error) {
        console.error('Unable to load escape-room content.', error);
        self.renderUnavailable();
      });
    },
    openModal: function () {
      if (window.app && typeof window.app.openModal === 'function') {
        window.app.openModal('kb-modal');
      } else {
        var modal = document.getElementById('kb-modal');
        if (modal) {
          modal.classList.add('active');
          modal.style.display = 'flex';
          modal.style.opacity = '1';
          modal.style.visibility = 'visible';
          modal.style.pointerEvents = 'auto';
        }
      }
      this.postResize();
    },
    closeModal: function () {
      this.clearVideoTimers();
      this.clearRecordedListener();
      if (window.app && typeof window.app.closeModal === 'function') {
        window.app.closeModal('kb-modal');
      } else {
        var modal = document.getElementById('kb-modal');
        if (modal) {
          modal.classList.remove('active');
          modal.style.display = 'none';
          modal.style.opacity = '0';
          modal.style.visibility = 'hidden';
          modal.style.pointerEvents = 'none';
        }
      }
      this.postResize();
    },
    clearVideoTimers: function () {
      if (this.videoTimeout) {
        window.clearTimeout(this.videoTimeout);
        this.videoTimeout = null;
      }
      if (this.videoProbeInterval) {
        window.clearInterval(this.videoProbeInterval);
        this.videoProbeInterval = null;
      }
      if (this.videoProbeTimeout) {
        window.clearTimeout(this.videoProbeTimeout);
        this.videoProbeTimeout = null;
      }
    },
    clearRecordedListener: function () {
      if (this.recordedTimeout) {
        window.clearTimeout(this.recordedTimeout);
        this.recordedTimeout = null;
      }
      if (this.recordedMessageHandler) {
        window.removeEventListener('message', this.recordedMessageHandler);
        this.recordedMessageHandler = null;
      }
    },
    postResize: function () {
      if (!isHosted) return;
      var targetOrigin = getResizeTargetOrigin();
      if (!targetOrigin) return;

      var self = this;
      function emitHeight() {
        var modal = document.getElementById('kb-modal');
        var modalCard = modal && modal.classList.contains('active')
          ? modal.querySelector('.modal-card')
          : null;
        var height = Math.max(initialFrameHeight, 520);
        if (modalCard) {
          var needed = Math.ceil((modalCard.scrollHeight + 48) / 0.9);
          height = Math.max(height, needed);
        }
        if (self.lastResizeHeight === height) return;
        self.lastResizeHeight = height;
        window.parent.postMessage({
          type: 'escaperoom:resize',
          payload: { height: height }
        }, targetOrigin);
      }

      emitHeight();
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(emitHeight);
      }
    },
    renderUnavailable: function () {
      this.clearVideoTimers();
      this.clearRecordedListener();
      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (modalCard) {
        modalCard.innerHTML =
          '<button class="modal-close-btn" onclick="window.escapeRoomActivity.closeModal()">✕</button>' +
          '<div class="modal-header"><span class="modal-subtitle">LEARNING ACTIVITY</span>' +
          '<h2 class="modal-title">Content Unavailable</h2></div>' +
          '<div id="escape-room-unavailable-message" role="alert" style="margin:16px 0;padding:16px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.45);border-radius:8px;color:#fecaca;font-size:14px;line-height:1.5;text-align:center;">' +
          'Content unavailable, please reload.' +
          '</div>' +
          '<button type="button" id="escape-room-reload-btn" class="btn btn-gold btn-lg" style="width:100%;margin-top:8px">Reload</button>';
        var reloadBtn = document.getElementById('escape-room-reload-btn');
        if (reloadBtn) {
          reloadBtn.onclick = function () { window.location.reload(); };
        }
        this.openModal();
      }
      if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast('Content unavailable, please reload.', 'error');
      }
    },
    videoMarkup: function () {
      var video = this.content.video;
      var provider = (video.provider || '').toLowerCase();
      var videoId = video.id || '';
      var frameId = 'escape-room-video-' + Date.now();
      var source;

      if (provider === 'youtube') {
        if (!videoId && video.url) {
          var ytMatch = video.url.match(/(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]+)/);
          if (ytMatch) videoId = ytMatch[1];
        }
        var originParam = '';
        if (window.location && window.location.origin && window.location.origin !== 'null') {
          originParam = '&origin=' + encodeURIComponent(window.location.origin);
        }
        source = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) +
          '?rel=0&enablejsapi=1' + originParam;
      } else {
        if (!videoId && video.url) {
          var vmMatch = video.url.match(/(?:vimeo\.com\/)(\d+)/);
          if (vmMatch) videoId = vmMatch[1];
        }
        source = 'https://player.vimeo.com/video/' + encodeURIComponent(videoId) +
          '?api=1&player_id=' + encodeURIComponent(frameId);
      }
      return '<iframe id="' + frameId + '" title="' + this.escapeHtml(video.title) + '" src="' + source +
        '" style="width:100%;height:280px;border:0;border-radius:10px;background:#000"' +
        ' allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    },
    escapeHtml: function (value) {
      var div = document.createElement('div');
      div.textContent = String(value == null ? '' : value);
      return div.innerHTML;
    },
    renderVideo: function () {
      this.clearVideoTimers();
      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (!modalCard) return;
      var video = this.content.video;
      var provider = (video.provider || '').toLowerCase();
      this.videoStatus = 'loading';
      this.videoLoaded = false;
      this.videoErrorMessage = '';
      modalCard.innerHTML =
        '<button class="modal-close-btn" onclick="window.escapeRoomActivity.closeModal()">✕</button>' +
        '<div class="modal-header"><span class="modal-subtitle">LEARNING ACTIVITY</span>' +
        '<h2 class="modal-title">' + this.escapeHtml(video.title) + '</h2></div>' +
        '<div style="margin:12px 0">' + this.videoMarkup() + '</div>' +
        '<div id="escape-room-video-status" role="status" style="min-height:38px;margin:8px 0;color:#ffd700;font-size:13px">Loading ' +
        (provider === 'youtube' ? 'YouTube' : 'Vimeo') + ' video...</div>' +
        '<button id="escape-room-start-quiz" class="btn btn-gold btn-lg" style="width:100%;margin-top:12px">Continue to quiz →</button>';
      document.getElementById('escape-room-start-quiz').onclick = this.renderQuiz.bind(this);
      var iframe = document.querySelector('#kb-modal iframe');
      if (iframe) {
        iframe.onload = function () {
          var status = document.getElementById('escape-room-video-status');
          if (status && window.escapeRoomActivity.videoStatus === 'loading') {
            status.textContent = 'Video frame loaded. Waiting for player confirmation...';
            window.escapeRoomActivity.postResize();
          }
        };
        iframe.onerror = this.handleVideoError.bind(this);
      }
      this.setupVideoErrorListener();
      this.videoTimeout = window.setTimeout(function () {
        if (!window.escapeRoomActivity.videoLoaded) {
          window.escapeRoomActivity.handleVideoError(
            'The video is taking too long to load or may be unavailable.'
          );
        }
      }, 15000);
      this.openModal();
    },
    isAllowedVideoOrigin: function (origin, provider) {
      if (provider === 'youtube') {
        return origin === 'https://www.youtube.com' || origin === 'https://www.youtube-nocookie.com';
      }
      return origin === 'https://player.vimeo.com';
    },
    setupVideoErrorListener: function () {
      var self = this;
      if (!this.videoMessageHandler) {
        this.videoMessageHandler = function (event) {
          var activity = window.escapeRoomActivity;
          var video = activity.content && activity.content.video;
          if (!video) return;
          var activeProvider = (video.provider || '').toLowerCase();
          if (!activity.isAllowedVideoOrigin(event.origin, activeProvider)) return;

          var activeIframe = document.querySelector('#kb-modal iframe');
          if (event.source && activeIframe && activeIframe.contentWindow && event.source !== activeIframe.contentWindow) {
            return;
          }

          var data = event.data;
          if (typeof data === 'string') {
            try { data = JSON.parse(data); } catch (error) { return; }
          }
          if (!data || typeof data !== 'object') return;
          if (data.event === 'error' ||
              data.event === 'onError' ||
              data.type === 'error' ||
              (typeof data.error === 'number')) {
            activity.handleVideoError('The video player reported an error.');
          }
          if (data.event === 'ready' || data.event === 'onReady' || data.event === 'loaded') {
            activity.handleVideoLoaded();
          }
        };
        window.addEventListener('message', this.videoMessageHandler);
      }

      var iframe = document.querySelector('#kb-modal iframe');
      if (!iframe) return;
      var frameId = iframe.id;
      var provider = (this.content.video.provider || '').toLowerCase();
      var probe = function () {
        try {
          if (!iframe.contentWindow) return;
          if (provider === 'youtube') {
            iframe.contentWindow.postMessage(JSON.stringify({
              event: 'listening',
              id: frameId,
              channel: 'widget'
            }), 'https://www.youtube.com');
          } else {
            // Vimeo must explicitly report that its player is ready. Listening
            // only for errors leaves videoLoaded false and triggers a false
            // timeout even when the video has loaded successfully.
            ['loaded', 'error'].forEach(function (eventName) {
              iframe.contentWindow.postMessage(JSON.stringify({
                method: 'addEventListener',
                value: eventName,
                player_id: frameId
              }), 'https://player.vimeo.com');
            });
          }
        } catch (error) {}
      };
      this.videoProbeTimeout = window.setTimeout(probe, 500);
      this.videoProbeInterval = window.setInterval(probe, 2000);
    },
    handleVideoLoaded: function () {
      if (this.videoStatus === 'error') return;
      this.videoLoaded = true;
      this.videoStatus = 'ready';
      this.clearVideoTimers();
      var status = document.getElementById('escape-room-video-status');
      if (status) status.textContent =
        'Video player ready. Playback can begin below.';
      this.postResize();
    },
    handleVideoError: function (message) {
      if (typeof message === 'string' && message.type === undefined) {
        // Keep the supplied message.
      } else if (message && message.message) {
        message = message.message;
      } else {
        message = 'The video could not be loaded.';
      }
      this.videoLoaded = false;
      this.videoStatus = 'error';
      this.videoErrorMessage = message;
      this.clearVideoTimers();
      var status = document.getElementById('escape-room-video-status');
      if (status) {
        status.innerHTML =
          '<strong>Video unavailable.</strong> ' + this.escapeHtml(message) +
          ' <button type="button" id="escape-room-video-retry" class="btn btn-secondary" style="margin-left:8px;padding:6px 10px">Retry video</button>' +
          ' <button type="button" id="escape-room-video-fallback" class="btn btn-gold" style="margin-left:8px;padding:6px 10px">Continue to quiz</button>';
        var retry = document.getElementById('escape-room-video-retry');
        if (retry) retry.onclick = function () { window.escapeRoomActivity.renderVideo(); };
        var fallback = document.getElementById('escape-room-video-fallback');
        if (fallback) fallback.onclick = function () { window.escapeRoomActivity.renderQuiz(); };
        this.postResize();
      }
    },
    renderQuiz: function () {
      this.clearVideoTimers();
      this.questionIndex = 0;
      this.selectedByQuestion = {};
      this.answers = [];
      this.renderQuestion();
    },
    renderQuestion: function () {
      var questions = this.content.questions || [];
      if (this.questionIndex >= questions.length) {
        this.complete();
        return;
      }
      var question = questions[this.questionIndex];
      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (!modalCard) return;
      var isMulti = Array.isArray(question.correct) && question.correct.length > 1;
      var options = question.options.map(function (option, index) {
        return '<label style="display:flex;gap:10px;align-items:flex-start;padding:10px;margin:7px 0;border:1px solid rgba(255,215,0,.25);border-radius:8px;cursor:pointer;background:rgba(0,0,0,0.3)">' +
          '<input type="' + (isMulti ? 'checkbox' : 'radio') +
          '" name="escape-room-answer" value="' + index + '" style="margin-top:3px">' +
          '<span style="color:#eee;font-size:14px;line-height:1.4">' + window.escapeRoomActivity.escapeHtml(option) + '</span></label>';
      }).join('');
      modalCard.innerHTML =
        '<button class="modal-close-btn" onclick="window.escapeRoomActivity.closeModal()">✕</button>' +
        '<div class="modal-header"><span class="modal-subtitle">QUESTION ' +
        (this.questionIndex + 1) + ' OF ' + questions.length + (isMulti ? ' (SELECT ALL THAT APPLY)' : '') + '</span>' +
        '<h2 class="modal-title" style="font-size:20px;line-height:1.4">' + this.escapeHtml(question.text) + '</h2></div>' +
        '<div style="text-align:left;margin:16px 0">' + options + '</div>' +
        '<button id="escape-room-submit-answer" class="btn btn-gold btn-lg" style="width:100%;margin-top:12px">Submit answer</button>';
      document.getElementById('escape-room-submit-answer').onclick = this.submitAnswer.bind(this);
      this.postResize();
    },
    submitAnswer: function () {
      if (this.answerSubmitting) return;
      var question = this.content.questions[this.questionIndex];
      var inputs = Array.from(document.querySelectorAll('#kb-modal input[name="escape-room-answer"]:checked'));
      var selected = inputs.map(function (input) { return Number(input.value); }).sort(function (a, b) { return a - b; });
      if (!selected.length) {
        if (window.app && typeof window.app.showToast === 'function') {
          window.app.showToast('Select an answer before continuing.', 'error');
        }
        return;
      }
      this.answerSubmitting = true;
      var correct = question.correct.slice().sort(function (a, b) { return a - b; });
      var isCorrect = selected.join(',') === correct.join(',');
      this.selectedByQuestion[question.id] = selected;
      this.answers.push({ questionId: question.id, selected: selected });
      this.questionIndex++;
      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (!modalCard) {
        this.answerSubmitting = false;
        return;
      }
      modalCard.innerHTML =
        '<div class="modal-header"><span class="modal-subtitle" style="color:' + (isCorrect ? '#22c55e' : '#f59e0b') + ';font-weight:700">' +
        (isCorrect ? '✓ Correct' : 'Review') + '</span>' +
        '<h2 class="modal-title" style="font-size:18px;margin-top:8px">' + this.escapeHtml(question.text) + '</h2></div>' +
        '<div style="margin:16px 0;padding:14px;background:rgba(255,255,255,0.06);border-radius:8px;text-align:left;color:#ddd;font-size:14px;line-height:1.5">' +
        '<strong>Explanation:</strong> ' + this.escapeHtml(question.explanation) +
        '</div>' +
        '<button id="escape-room-next-question" class="btn btn-gold btn-lg" style="width:100%;margin-top:12px">Continue →</button>';
      document.getElementById('escape-room-next-question').onclick = this.renderQuestion.bind(this);
      this.answerSubmitting = false;
      this.postResize();
    },
    sendCompletionAndAwaitAck: function () {
      var self = this;
      if (!this.lastCompleteMessage || !this.lastReturnOrigin) return;

      var statusEl = document.getElementById('escape-room-record-status');
      var finishBtn = document.getElementById('escape-room-finish');
      var retryBtn = document.getElementById('escape-room-retry-save');

      if (statusEl) {
        statusEl.style.color = '#ffd700';
        statusEl.textContent = 'Saving score to LMS...';
      }
      if (finishBtn) {
        finishBtn.disabled = true;
        finishBtn.textContent = 'Saving...';
      }
      if (retryBtn) {
        retryBtn.style.display = 'none';
      }

      this.clearRecordedListener();
      this.recordedAckReceived = false;

      this.recordedMessageHandler = function (ev) {
        if (!isTrustedParentEvent(ev)) return;
        if (ev.origin !== self.lastReturnOrigin && !(isHttpOrigin(hostOrigin) && ev.origin === hostOrigin)) {
          return;
        }
        var msg = ev.data;
        if (!msg || typeof msg !== 'object' || msg.type !== 'escaperoom:recorded') return;

        self.clearRecordedListener();
        var rec = (msg.payload && typeof msg.payload === 'object') ? msg.payload : {};
        var writeFailed = rec.ok === false || rec.success === false || rec.recorded === false || Boolean(rec.error);

        var curStatus = document.getElementById('escape-room-record-status');
        var curFinish = document.getElementById('escape-room-finish');
        var curRetry = document.getElementById('escape-room-retry-save');

        if (writeFailed) {
          if (curStatus) {
            curStatus.style.color = '#fca5a5';
            curStatus.textContent = rec.error
              ? ('Could not save score: ' + rec.error)
              : 'Could not save score. Please retry.';
          }
          if (curFinish) {
            curFinish.disabled = true;
            curFinish.textContent = 'Save failed';
          }
          if (curRetry) {
            curRetry.style.display = 'inline-flex';
          }
        } else {
          self.recordedAckReceived = true;
          if (curStatus) {
            curStatus.style.color = '#86efac';
            if (typeof rec.score === 'number' && typeof rec.maxScore === 'number') {
              var passLabel = typeof rec.passed === 'boolean'
                ? (rec.passed ? ' • Passed' : ' • Recorded')
                : '';
              curStatus.textContent = 'Progress recorded: ' + rec.score + ' / ' + rec.maxScore + passLabel;
            } else {
              curStatus.textContent = 'Progress recorded.';
            }
          }
          if (curFinish) {
            curFinish.disabled = false;
            curFinish.textContent = 'Claim reward ✓';
          }
          if (curRetry) {
            curRetry.style.display = 'none';
          }
        }
        self.postResize();
      };

      window.addEventListener('message', this.recordedMessageHandler);
      window.parent.postMessage(this.lastCompleteMessage, this.lastReturnOrigin);

      this.recordedTimeout = window.setTimeout(function () {
        if (self.recordedAckReceived) return;
        self.clearRecordedListener();
        var curStatus = document.getElementById('escape-room-record-status');
        var curFinish = document.getElementById('escape-room-finish');
        var curRetry = document.getElementById('escape-room-retry-save');
        if (curStatus) {
          curStatus.style.color = '#fde68a';
          curStatus.textContent = 'LMS save confirmation timed out. You can retry saving or continue.';
        }
        if (curRetry) {
          curRetry.style.display = 'inline-flex';
        }
        if (curFinish) {
          curFinish.disabled = false;
          curFinish.textContent = 'Claim reward ✓';
        }
        self.postResize();
      }, 6000);
    },
    complete: function () {
      if (this.completionSent) return;
      var questions = this.content.questions || [];
      if (questions.length > 0 && this.answers.length !== questions.length) return;
      this.completionSent = true;
      var score = 0;
      var maxScore = 0;
      for (var i = 0; i < questions.length; i++) {
        var question = questions[i];
        var answer = this.answers.find(function (item) { return item.questionId === question.id; });
        var selected = answer ? answer.selected : [];
        var correct = question.correct.slice().sort(function (a, b) { return a - b; });
        var isCorrect = selected.slice().sort(function (a, b) { return a - b; }).join(',') === correct.join(',');
        if (isCorrect) score += question.marks;
        maxScore += question.marks;
      }
      var durationSec = Math.max(0, Math.round((Date.now() - this.activityStartedAt) / 1000));
      this.lastScore = score;
      this.lastMaxScore = maxScore;
      var config = getConfig();
      var activityId = (this.content && this.content.activityId) || config.activityId || 'unknown';
      var returnOrigin = getValidatedReturnOrigin(config);
      var originValid = Boolean(returnOrigin);

      if (!originValid) {
        console.error('Cannot send escaperoom:complete without a valid http or https returnOrigin.');
      }

      var completeMessage = {
        type: 'escaperoom:complete',
        payload: {
          activityId: activityId,
          answers: this.answers,
          score: score,
          maxScore: maxScore,
          durationSec: durationSec
        }
      };

      this.lastCompleteMessage = completeMessage;
      this.lastReturnOrigin = returnOrigin;

      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (modalCard) {
        if (isHosted) {
          modalCard.innerHTML =
            '<button class="modal-close-btn" onclick="window.escapeRoomActivity.closeModal()">✕</button>' +
            '<div class="modal-header"><span class="modal-subtitle">ACTIVITY COMPLETE</span>' +
            '<h2 class="modal-title">Score: ' + score + ' / ' + maxScore + '</h2></div>' +
            '<div id="escape-room-record-status" role="status" style="min-height:24px;margin:10px 0;color:#ffd700;font-size:13px;text-align:center;"></div>' +
            '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;">' +
            '<button type="button" id="escape-room-retry-save" class="btn btn-secondary" style="width:100%;display:none;">Retry save</button>' +
            '<button type="button" id="escape-room-finish" class="btn btn-gold btn-lg" style="width:100%;">Claim reward ✓</button>' +
            '</div>';
          var retrySaveBtn = document.getElementById('escape-room-retry-save');
          if (retrySaveBtn) {
            retrySaveBtn.onclick = function () {
              window.escapeRoomActivity.sendCompletionAndAwaitAck();
            };
          }
          var finishBtn = document.getElementById('escape-room-finish');
          if (finishBtn) {
            finishBtn.onclick = function () {
              if (finishBtn.disabled) return;
              if (window.escapeRoomActivity.callback) window.escapeRoomActivity.callback();
            };
          }

          if (originValid) {
            this.sendCompletionAndAwaitAck();
          } else {
            var statusEl = document.getElementById('escape-room-record-status');
            if (statusEl) {
              statusEl.style.color = '#fca5a5';
              statusEl.textContent = 'Unable to save progress: host returnOrigin is missing or invalid.';
            }
            if (finishBtn) {
              finishBtn.disabled = true;
              finishBtn.textContent = 'Unavailable';
            }
          }
        } else {
          if (originValid) {
            window.postMessage(completeMessage, returnOrigin);
          }
          modalCard.innerHTML =
            '<div class="modal-header"><span class="modal-subtitle">ACTIVITY COMPLETE</span>' +
            '<h2 class="modal-title">Score: ' + score + ' / ' + maxScore + '</h2></div>' +
            '<button id="escape-room-finish" class="btn btn-gold btn-lg" style="width:100%;margin-top:12px">Claim reward ✓</button>';
          document.getElementById('escape-room-finish').onclick = function () {
            if (window.escapeRoomActivity.callback) window.escapeRoomActivity.callback();
          };
        }
        this.postResize();
      } else if (originValid) {
        if (isHosted) {
          window.parent.postMessage(completeMessage, returnOrigin);
        } else {
          window.postMessage(completeMessage, returnOrigin);
        }
      }
    },
    renderReward: function (reward) {
      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (!modalCard) return;
      reward = reward || (this.activeKbId ? window.escapeRoomPuzzleReward(this.activeKbId).reward : null) || {
        name: 'Reward Unlocked',
        desc: 'You have earned this item.',
        icon: '🎁'
      };
      modalCard.innerHTML =
        '<button class="modal-close-btn" onclick="window.escapeRoomActivity.closeModal()">✕</button>' +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;padding:20px 0;">' +
        '<div style="font-size:64px;">' + (reward.icon || '🎁') + '</div>' +
        '<h3 style="font-family:Cinzel,serif;font-size:22px;color:#ffd700;margin:0;">' + this.escapeHtml(reward.name) + '</h3>' +
        '<p style="font-size:13px;color:#ccc;max-width:400px;margin:0 0 16px 0;">' + this.escapeHtml(reward.desc || '') + '</p>' +
        '<button class="btn btn-gold btn-lg" style="width:100%;" onclick="window.escapeRoomActivity.closeModal()">' +
        'ADD TO INVENTORY & CONTINUE EXPLORING ✓' +
        '</button>' +
        '</div>';
      this.postResize();
    }
  };

  function validateContent(content) {
    if (!content || typeof content !== 'object') {
      throw new Error('Escape-room content must be an object.');
    }

    if (typeof content.activityId !== 'string' || !content.activityId) {
      throw new Error('Escape-room content requires an activityId.');
    }
    if (!Number.isInteger(content.module)) {
      throw new Error('Escape-room content requires a numeric module.');
    }

    var video = content.video;
    if (!video || typeof video !== 'object') {
      throw new Error('Escape-room content requires a video object.');
    }
    var provider = (video.provider || '').toLowerCase();
    if (provider !== 'vimeo' && provider !== 'youtube') {
      throw new Error('Escape-room content requires video provider to be "vimeo" or "youtube".');
    }
    var vid = video.id;
    if ((!vid || typeof vid !== 'string') && typeof video.url === 'string') {
      if (provider === 'youtube') {
        var m = video.url.match(/(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]+)/);
        if (m) vid = m[1];
      } else {
        var m2 = video.url.match(/(?:vimeo\.com\/)(\d+)/);
        if (m2) vid = m2[1];
      }
      if (vid) video.id = vid;
    }
    if (typeof video.id !== 'string' || !video.id ||
        typeof video.url !== 'string' || !video.url ||
        typeof video.title !== 'string' || !video.title) {
      throw new Error('Escape-room content requires a valid Vimeo or YouTube video.');
    }

    if (!Array.isArray(content.questions)) {
      throw new Error('Escape-room content requires a questions array.');
    }
    content.questions.forEach(function (question, index) {
      if (!question || typeof question.id !== 'string' || !question.id ||
          typeof question.text !== 'string' || !question.text ||
          !Array.isArray(question.options) || question.options.length === 0 ||
          !Array.isArray(question.correct) || question.correct.length === 0 ||
          typeof question.explanation !== 'string' ||
          !Number.isFinite(question.marks) || question.marks <= 0) {
        throw new Error('Escape-room question ' + (index + 1) + ' is invalid.');
      }

      question.options.forEach(function (option) {
        if (typeof option !== 'string') {
          throw new Error('Escape-room question ' + (index + 1) + ' has an invalid option.');
        }
      });
      question.correct.forEach(function (answerIndex) {
        if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= question.options.length) {
          throw new Error('Escape-room question ' + (index + 1) + ' has an invalid correct answer index.');
        }
      });
    });

    return content;
  }

  function validateLoadedContent(content) {
    if (!content || typeof content !== 'object') {
      throw new Error('Escape-room content must be an object.');
    }
    if (content.activities && typeof content.activities === 'object') {
      var activityKeys = Object.keys(content.activities);
      if (activityKeys.length === 0) {
        throw new Error('Escape-room activities map must contain at least one activity.');
      }
      activityKeys.forEach(function (kbId) {
        validateContent(content.activities[kbId]);
      });
      if (content.puzzleLearning && typeof content.puzzleLearning === 'object') {
        window.M2_PuzzleLearning = content.puzzleLearning;
        window.escapeRoomPuzzleLearning = content.puzzleLearning;
      }
      return content;
    }
    if (content.puzzleLearning && typeof content.puzzleLearning === 'object') {
      window.M2_PuzzleLearning = content.puzzleLearning;
      window.escapeRoomPuzzleLearning = content.puzzleLearning;
    }
    return validateContent(content);
  }

  function fetchSampleContent() {
    return fetch('sample-content.json')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Unable to load sample-content.json (HTTP ' + response.status + ').');
        }
        return response.json();
      })
      .then(function (content) {
        window.ESCAPEROOM_CONTENT = validateLoadedContent(content);
        return window.ESCAPEROOM_CONTENT;
      });
  }

  window.escapeRoomGetActivity = function (kbId) {
    if (isHosted && contentLoadError) return null;
    var config = getConfig();
    var candidates = [];

    if (config.content) candidates.push(config.content);
    if (config.activities) candidates.push({ activities: config.activities });
    candidates.push(window.ESCAPEROOM_CONTENT);

    for (var i = 0; i < candidates.length; i++) {
      var candidate = candidates[i];
      if (!candidate) continue;
      if (candidate.activities && typeof candidate.activities === 'object') {
        if (kbId !== null && kbId !== undefined && candidate.activities[String(kbId)]) {
          return candidate.activities[String(kbId)];
        }
        var firstKey = Object.keys(candidate.activities)[0];
        if (firstKey && candidate.activities[firstKey]) {
          return candidate.activities[firstKey];
        }
      }
    }

    var configContent = config.content;
    if (configContent && !configContent.activities &&
        configContent.activityId && configContent.video && configContent.questions) {
      return configContent;
    }
    if (window.ESCAPEROOM_CONTENT && !window.ESCAPEROOM_CONTENT.activities &&
        window.ESCAPEROOM_CONTENT.activityId) {
      return window.ESCAPEROOM_CONTENT;
    }
    return null;
  };

  if (isHosted) {
    window.escapeRoomContentReady = requestHostConfig().then(function (payload) {
      if (!payload || typeof payload !== 'object' || typeof payload.content === 'undefined') {
        throw new Error('Content unavailable, please reload.');
      }
      resolvedHostConfig = {
        content: payload.content,
        activityId: payload.activityId,
        returnOrigin: payload.returnOrigin
      };
      window.ESCAPEROOM_CONTENT = validateLoadedContent(payload.content);
      window.escapeRoomActivity.postResize();
      return window.ESCAPEROOM_CONTENT;
    }).catch(function (error) {
      contentLoadError = error;
      window.ESCAPEROOM_CONTENT = null;
      console.error('Hosted escape-room content unavailable:', error);
      showHostedContentUnavailableNotice();
      throw error;
    });
    return;
  }

  var activeConfig = getConfig();
  var injectedContent;
  var hasInjectedContent = false;
  if (typeof activeConfig.content !== 'undefined') {
    injectedContent = activeConfig.content;
    hasInjectedContent = true;
  } else if (typeof window.ESCAPEROOM_CONTENT !== 'undefined') {
    injectedContent = window.ESCAPEROOM_CONTENT;
    hasInjectedContent = true;
  }

  if (hasInjectedContent) {
    try {
      window.ESCAPEROOM_CONTENT = validateLoadedContent(injectedContent);
      window.escapeRoomContentReady = Promise.resolve(window.ESCAPEROOM_CONTENT);
      return;
    } catch (e) {
      console.warn('Injected content validation error in standalone mode, falling back to sample-content.json', e);
    }
  }

  window.escapeRoomContentReady = fetchSampleContent();
})();
