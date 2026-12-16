/**
 * Completion adapter for an existing room page.
 * Active only when the hub opens the room (?inspireHub=1).
 * Reports a genuine completion signal back to the parent journey.
 */
(function () {
  if (!window.URLSearchParams) return;
  var params = new URLSearchParams(window.location.search);
  if (params.get('inspireHub') !== '1') return;
  if (!window.parent || window.parent === window) return;

  // This ?inspireHub=1 channel is strictly for the local prototype hub (index.html / hub/experience.js);
  // it never activates during LMS plugin launches and does not clash with the escaperoom:* postMessage flow.
  var hubOrigin = null;
  try {
    if (window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0) {
      var ancestorOrigin = window.location.ancestorOrigins[0];
      if (ancestorOrigin && ancestorOrigin !== 'null') hubOrigin = ancestorOrigin;
    }
  } catch (e) {}
  if (!hubOrigin && document.referrer) {
    try {
      var refOrigin = new URL(document.referrer).origin;
      if (refOrigin && refOrigin !== 'null') hubOrigin = refOrigin;
    } catch (e) {}
  }
  // The bridge only talks to the actual parent hub; never guess or broadcast.
  if (!hubOrigin || hubOrigin === '*') return;

  var roomId = params.get('room');
  var signal = params.get('signal') || 'escape';
  var sent = false;

  function notify() {
    if (sent || !roomId) return;
    sent = true;
    window.parent.postMessage({
      source: 'inspire-life',
      type: 'room-complete',
      roomId: roomId
    }, hubOrigin);
  }

  function after(target, method, shouldNotify) {
    if (!target || typeof target[method] !== 'function' || target['__inspireWrapped_' + method]) return false;
    var original = target[method];
    function wrapped() {
      var result = original.apply(this, arguments);
      try {
        if (shouldNotify.call(this)) notify();
      } catch (err) {}
      return result;
    }
    wrapped.__inspireWrapped = true;
    target[method] = wrapped;
    target['__inspireWrapped_' + method] = true;
    return true;
  }

  function install() {
    if (window.roomController) {
      window.roomController.enterSpecializedRoom = function (legacyId) {
        window.parent.postMessage({
          source: 'inspire-life',
          type: 'legacy-enter',
          legacyId: legacyId
        }, hubOrigin);
      };
    }

    if (window.app && typeof window.app.selectMapRoom === 'function') {
      window.app.selectMapRoom = function (zoneId) {
        window.parent.postMessage({
          source: 'inspire-life',
          type: 'map-select',
          zoneId: zoneId
        }, hubOrigin);
      };
    }

    if (signal === 'escape') {
      after(window.roomController, 'escapeRoom1', function () {
        var room = window.gameState && window.gameState.state && window.gameState.state.rooms
          ? window.gameState.state.rooms[1]
          : null;
        return !!(room && room.escaped === true && room.keyAcquired === true);
      });
    }

    if (signal === 'module5') {
      after(window.module5Wall4, 'exitRoom', function () {
        var state = window.module5Wall4 && window.module5Wall4.getState ? window.module5Wall4.getState() : null;
        return !!(state && state.isLabCompleted === true);
      });
    }

    if (signal === 'relationship') {
      var relationshipTimer = window.setInterval(function () {
        if (window.relationshipJourney && window.relationshipJourney.state.complete === true) {
          window.clearInterval(relationshipTimer);
          notify();
        }
      }, 400);
    }

    if (signal === 'problem') {
      after(window.module5State, 'markModule5Complete', function () {
        var state = window.module5State && window.module5State.state;
        return !!(state && state.completed === true);
      });
    }

    if (signal === 'branding') {
      var seen = false;
      var initialEscaped = null;
      var timer = window.setInterval(function () {
        var app = window.carnivalApp;
        if (!app) return;
        if (!seen) {
          seen = true;
          initialEscaped = app.isDoorEscaped === true;
          return;
        }
        if (!initialEscaped && app.isDoorEscaped === true) {
          window.clearInterval(timer);
          notify();
        }
      }, 400);
    }

    if (signal === 'ai-productivity') {
      var aiTimer = window.setInterval(function () {
        var state = window.gameState && window.gameState.state;
        if (state && state.finalLaunch && state.finalLaunch.launched === true) {
          window.clearInterval(aiTimer);
          notify();
        }
      }, 400);
    }

    if (signal === 'analytical') {
      var analyticalTimer = window.setInterval(function () {
        var state = window.module7State && window.module7State.state;
        if (state && state.completed === true) {
          window.clearInterval(analyticalTimer);
          notify();
        }
      }, 400);
    }

    if (signal === 'discipline') {
      var disciplineTimer = window.setInterval(function () {
        var state = window.gameState && window.gameState.state;
        var finalWall = state && state.wallsStatus && state.wallsStatus['wall-4'];
        if (finalWall && finalWall.completed === true) {
          window.clearInterval(disciplineTimer);
          notify();
        }
      }, 400);
    }

    if (signal === 'gig-working') {
      var gigWorkingTimer = window.setInterval(function () {
        var state = window.gameState && window.gameState.state;
        var finalPortal = state && state.portals && state.portals[4];
        if (finalPortal && finalPortal.finalCompleted === true) {
          window.clearInterval(gigWorkingTimer);
          notify();
        }
      }, 400);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install);
  } else {
    install();
  }
  window.setTimeout(install, 0);
  window.setTimeout(install, 600);
})();
