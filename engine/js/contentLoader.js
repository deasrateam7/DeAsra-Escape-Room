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

  function getConfig() {
    if (window.ESCAPEROOM_CONFIG && typeof window.ESCAPEROOM_CONFIG === 'object') {
      return window.ESCAPEROOM_CONFIG;
    }
    try {
      if (window.parent && window.parent !== window && window.parent.ESCAPEROOM_CONFIG) {
        return window.parent.ESCAPEROOM_CONFIG;
      }
    } catch (e) {}
    return {};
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
        if (!self.content) throw new Error('No activity content is available for this Knowledge Box.');
        self.answers = [];
        self.completionSent = false;
        self.activityStartedAt = Date.now();
        self.renderVideo();
      }).catch(function (error) {
        console.error('Unable to load escape-room content.', error);
        if (window.app && typeof window.app.showToast === 'function') {
          window.app.showToast('Learning content could not be loaded.', 'error');
        }
      });
    },
    closeModal: function () {
      if (window.app && typeof window.app.closeModal === 'function') {
        window.app.closeModal('kb-modal');
      } else {
        var modal = document.getElementById('kb-modal');
        if (modal) modal.classList.remove('active');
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
      if (window.app && typeof window.app.openModal === 'function') {
        window.app.openModal('kb-modal');
      } else {
        var modal = document.getElementById('kb-modal');
        if (modal) modal.classList.add('active');
      }
    },
    setupVideoErrorListener: function () {
      if (this.videoMessageHandler) return;
      this.videoMessageHandler = function (event) {
        var data = event.data;
        if (typeof data === 'string') {
          try { data = JSON.parse(data); } catch (error) { return; }
        }
        if (!data || typeof data !== 'object') return;
        var activity = window.escapeRoomActivity;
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
      var iframe = document.querySelector('#kb-modal iframe');
      if (!iframe) return;
      var frameId = iframe.id;
      var provider = (this.content.video.provider || '').toLowerCase();
      var probe = function () {
        try {
          if (provider === 'youtube') {
            iframe.contentWindow.postMessage(JSON.stringify({
              event: 'listening',
              id: frameId,
              channel: 'widget'
            }), 'https://www.youtube.com');
          } else {
            iframe.contentWindow.postMessage(JSON.stringify({
              method: 'addEventListener',
              value: 'error',
              player_id: frameId
            }), 'https://player.vimeo.com');
          }
        } catch (error) {}
      };
      window.setTimeout(probe, 500);
      if (this.videoProbeInterval) window.clearInterval(this.videoProbeInterval);
      this.videoProbeInterval = window.setInterval(probe, 2000);
    },
    handleVideoLoaded: function () {
      if (this.videoStatus === 'error') return;
      this.videoLoaded = true;
      this.videoStatus = 'ready';
      if (this.videoTimeout) window.clearTimeout(this.videoTimeout);
      if (this.videoProbeInterval) window.clearInterval(this.videoProbeInterval);
      var status = document.getElementById('escape-room-video-status');
      if (status) status.textContent =
        'Video player ready. Playback can begin below.';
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
      if (this.videoTimeout) window.clearTimeout(this.videoTimeout);
      if (this.videoProbeInterval) window.clearInterval(this.videoProbeInterval);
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
      }
    },
    renderQuiz: function () {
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
      var returnOrigin = '*';
      var originValid = true;
      if (typeof config.returnOrigin === 'string' && config.returnOrigin) {
        if (config.returnOrigin === '*') {
          returnOrigin = '*';
        } else {
          try {
            var configuredUrl = new URL(config.returnOrigin, window.location.href);
            if (configuredUrl.protocol === 'http:' || configuredUrl.protocol === 'https:') {
              returnOrigin = configuredUrl.origin;
            } else {
              console.error('ESCAPEROOM_CONFIG.returnOrigin must use http or https.');
              originValid = false;
            }
          } catch (error) {
            console.error('ESCAPEROOM_CONFIG.returnOrigin is invalid.', error);
            originValid = false;
          }
        }
      }

      if (originValid) {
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
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(completeMessage, returnOrigin);
        } else {
          window.postMessage(completeMessage, returnOrigin);
        }
      }

      var modalCard = document.querySelector('#kb-modal .modal-card');
      if (modalCard) {
        modalCard.innerHTML =
          '<div class="modal-header"><span class="modal-subtitle">ACTIVITY COMPLETE</span>' +
          '<h2 class="modal-title">Score: ' + score + ' / ' + maxScore + '</h2></div>' +
          '<button id="escape-room-finish" class="btn btn-gold btn-lg" style="width:100%;margin-top:12px">Claim reward ✓</button>';
        document.getElementById('escape-room-finish').onclick = function () {
          if (window.escapeRoomActivity.callback) window.escapeRoomActivity.callback();
        };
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
      Object.keys(content.activities).forEach(function (kbId) {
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

  window.escapeRoomGetActivity = function (kbId) {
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
      console.warn('Injected content validation error, falling back to sample-content.json', e);
    }
  }

  window.escapeRoomContentReady = fetch('sample-content.json')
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
})();
