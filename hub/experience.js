(function () {
  var progress = window.createInspireProgress();
  var currentScene = 0;
  var activeRoomId = 'introduction';
  var toastTimer = null;
  var screenNames = ['lobby', 'map', 'play', 'complete'];

  function byId(id) {
    return document.getElementById(id);
  }

  function showScreen(name) {
    screenNames.forEach(function (screenName) {
      var screen = byId('screen-' + screenName);
      if (screen) screen.classList.toggle('is-active', screenName === name);
    });
  }

  function showToast(message) {
    var toast = byId('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function roomStatus(room) {
    var status = progress.get(room.id);
    if (status === 'completed') return 'Completed — replay';
    if (status === 'in_progress') return 'In progress — resume';
    if (status === 'locked') return 'Locked';
    return 'Unlocked';
  }

  function doorStatus(room, blockedByActiveRoom) {
    if (blockedByActiveRoom) return 'Locked';
    var status = progress.get(room.id);
    if (status === 'completed') return 'Completed';
    if (status === 'in_progress') return 'In progress';
    if (status === 'locked') return 'Locked';
    return 'Unlocked';
  }

  function setFrameAspectRatio(image, frame) {
    function update() {
      if (image.naturalWidth && image.naturalHeight) {
        var ratio = image.naturalWidth / image.naturalHeight;
        frame.style.aspectRatio = image.naturalWidth + ' / ' + image.naturalHeight;
        frame.style.width = 'min(100vw, calc(100vh * ' + ratio + '))';
        frame.style.height = 'min(100vh, calc(100vw / ' + ratio + '))';
      }
    }
    if (image.complete) update();
    else image.addEventListener('load', update, { once: true });
  }

  function renderScene() {
    var scenes = window.INSPIRE_LOBBY_SCENES;
    var scene = scenes[currentScene];
    var images = document.querySelectorAll('#corridor-frame .scene');
    var frame = byId('corridor-frame');

    byId('scene-kicker').textContent = 'Central Lobby';
    byId('scene-title').textContent = scene.title;
    byId('progress-line').textContent = 'Hall ' + (currentScene + 1) + ' of ' +
      scenes.length + ' · ' + window.INSPIRE_ROOMS.length + ' game rooms';

    for (var i = 0; i < images.length; i++) {
      var imageScene = scenes[i];
      if (imageScene) {
        images[i].src = imageScene.image;
        images[i].alt = imageScene.title + ' doors';
        images[i].classList.toggle('is-on', i === currentScene);
        if (i === currentScene) setFrameAspectRatio(images[i], frame);
      }
    }

    var layer = byId('door-layer');
    layer.className = 'door-layer layout-' + scene.layout;
    while (layer.firstChild) layer.removeChild(layer.firstChild);

    scene.doors.forEach(function (door, index) {
      if (!door.roomId) return;
      var room = window.inspireRoomById(door.roomId);
      var status = progress.get(room.id);
      var anotherRoomActive = activeRoomId && activeRoomId !== room.id &&
        progress.get(activeRoomId) === 'in_progress';
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'door-hotspot door-' + (index + 1);
      button.disabled = status === 'locked' || anotherRoomActive;
      button.setAttribute('aria-label', door.label + ', Module ' + room.module +
        ', ' + room.name + ', ' +
        (anotherRoomActive ? 'Locked — another room is in progress' : roomStatus(room)));
      var statusBadge = document.createElement('span');
      var statusClass = anotherRoomActive || status === 'locked'
        ? 'locked'
        : status.replace('_', '-');
      statusBadge.className = 'door-status status-' + statusClass;
      statusBadge.textContent = doorStatus(room, anotherRoomActive);
      var doorName = document.createElement('span');
      doorName.className = 'door-name';
      doorName.textContent = door.label;
      button.appendChild(doorName);
      button.appendChild(statusBadge);
      button.addEventListener('click', function () {
        openRoom(room.id);
      });
      layer.appendChild(button);
    });

    var activeRoom = activeRoomId ? window.inspireRoomById(activeRoomId) : null;
    byId('active-room-note').textContent = activeRoom &&
      progress.get(activeRoomId) === 'in_progress'
      ? 'Module ' + activeRoom.module + ' is in progress. Resume it before choosing another door.'
      : 'Choose a door to enter one of the ' + window.INSPIRE_ROOMS.length + ' game rooms.';
    var summary = progress.summary();
    byId('lobby-progress').textContent = summary.completedCount + ' of ' +
      summary.total + ' modules complete';
  }

  function showMap() {
    if (progress.get('introduction') !== 'completed') return;

    var roomList = byId('map-room-list');
    while (roomList.firstChild) roomList.removeChild(roomList.firstChild);
    window.INSPIRE_ROOMS.forEach(function (room) {
      var status = progress.get(room.id);
      var anotherRoomActive = activeRoomId && activeRoomId !== room.id &&
        progress.get(activeRoomId) === 'in_progress';
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'map-room-card';
      button.disabled = status === 'locked' || anotherRoomActive;
      button.setAttribute('aria-label', 'Module ' + room.module + ' — ' + room.name +
        ', ' + (anotherRoomActive ? 'Locked — another room is in progress' : roomStatus(room)));

      var module = document.createElement('span');
      module.className = 'map-room-module';
      module.textContent = 'Module ' + room.module;
      var name = document.createElement('span');
      name.className = 'map-room-name';
      name.textContent = room.name;
      var badge = document.createElement('span');
      badge.className = 'map-room-status';
      badge.textContent = doorStatus(room, anotherRoomActive);

      button.appendChild(module);
      button.appendChild(name);
      button.appendChild(badge);
      button.addEventListener('click', function () {
        openRoom(room.id);
      });
      roomList.appendChild(button);
    });

    document.querySelectorAll('.map-zone').forEach(function (button) {
      var room = window.inspireRoomById(button.getAttribute('data-room-id'));
      var anotherRoomActive = activeRoomId && activeRoomId !== room.id &&
        progress.get(activeRoomId) === 'in_progress';
      button.disabled = progress.get(room.id) === 'locked' || anotherRoomActive;
      button.setAttribute('aria-label', 'Module ' + room.module + ' — ' + room.name +
        ', ' + (anotherRoomActive ? 'Locked — another room is in progress' : roomStatus(room)));
    });
    showScreen('map');
  }

  function openRoom(roomId) {
    var room = window.inspireRoomById(roomId);
    if (!room || progress.get(roomId) === 'locked') return;
    if (activeRoomId && activeRoomId !== roomId &&
        progress.get(activeRoomId) === 'in_progress') return;

    activeRoomId = roomId;
    progress.markInProgress(roomId);
    byId('play-title').textContent = 'Module ' + room.module + ' — ' + room.name;
    byId('play-note').textContent = '';
    byId('play-error').textContent = '';
    byId('return-lobby').hidden =
      roomId === 'introduction' && progress.get(roomId) === 'in_progress';
    byId('room-frame').src = window.inspireRoomHref(room.entry, room);
    showScreen('play');
  }

  function openLobby() {
    renderScene();
    showScreen('lobby');
  }

  function showCompletion() {
    var summary = progress.summary();
    byId('complete-count').textContent = summary.completedCount;
    byId('complete-total').textContent = summary.total;
    byId('complete-percent').textContent = summary.percent + '%';

    var list = byId('complete-list');
    while (list.firstChild) list.removeChild(list.firstChild);
    summary.completed.forEach(function (room) {
      var item = document.createElement('li');
      item.textContent = 'Module ' + room.module + ' — ' + room.name;
      list.appendChild(item);
    });
    showScreen('complete');
  }

  function openMapRoom(roomId) {
    if (!window.INSPIRE_MAP_ZONES[roomId]) return;
    openRoom(roomId);
  }

  document.addEventListener('DOMContentLoaded', function () {
    byId('scene-prev').addEventListener('click', function () {
      currentScene = (currentScene + window.INSPIRE_LOBBY_SCENES.length - 1) %
        window.INSPIRE_LOBBY_SCENES.length;
      renderScene();
    });
    byId('scene-next').addEventListener('click', function () {
      currentScene = (currentScene + 1) % window.INSPIRE_LOBBY_SCENES.length;
      renderScene();
    });
    byId('open-map').addEventListener('click', showMap);
    byId('close-map').addEventListener('click', openLobby);
    byId('return-lobby').addEventListener('click', openLobby);
    byId('complete-return').addEventListener('click', openLobby);

    document.querySelectorAll('.map-zone').forEach(function (button) {
      button.addEventListener('click', function () {
        openMapRoom(button.getAttribute('data-room-id'));
      });
    });

    byId('room-frame').addEventListener('load', function () {
      byId('play-error').textContent = '';
    });

    renderScene();
    openRoom('introduction');
  });

  window.addEventListener('message', function (event) {
    if (event.origin !== window.location.origin || !event.data ||
        typeof event.data !== 'object') return;

    var roomFrame = byId('room-frame');
    if (roomFrame && event.source === roomFrame.contentWindow) {
      if (event.data.type === 'escaperoom:ready') {
        var currentRoom = activeRoomId ? window.inspireRoomById(activeRoomId) : null;
        if (!currentRoom || !currentRoom.entry) return;
        var sampleUrl = currentRoom.entry.replace(/index\.html(?:\?.*)?$/, 'sample-content.json');
        fetch(sampleUrl)
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function (content) {
            if (!roomFrame.contentWindow) return;
            roomFrame.contentWindow.postMessage({
              type: 'escaperoom:config',
              payload: {
                content: content,
                activityId: (content && content.activityId) || String(currentRoom.module),
                returnOrigin: window.location.origin
              }
            }, window.location.origin);
          })
          .catch(function (err) {
            console.warn('Unable to serve hub sample content:', err);
          });
        return;
      }

      if (event.data.type === 'escaperoom:complete') {
        var payload = event.data.payload || {};
        event.source.postMessage({
          type: 'escaperoom:recorded',
          payload: {
            score: payload.score,
            maxScore: payload.maxScore,
            passed: true
          }
        }, window.location.origin);
        return;
      }

      if (event.data.type === 'escaperoom:resize') {
        var resizePayload = event.data.payload || {};
        var requestedHeight = Number(resizePayload.height);
        // Accept only a finite, sensible height from the already-validated room iframe.
        if (Number.isFinite(requestedHeight) && requestedHeight >= 100 && requestedHeight <= 10000) {
          roomFrame.style.height = Math.ceil(requestedHeight) + 'px';
        }
        return;
      }
    }

    if (event.data.source !== 'inspire-life') return;

    if (event.data.type === 'room-complete') {
      var result = progress.markComplete(event.data.roomId);
      if (!result.ok) return;
      activeRoomId = null;
      if (result.courseComplete) {
        showCompletion();
      } else {
        openLobby();
      }
    } else if (event.data.type === 'map-select') {
      showMap();
    } else if (event.data.type === 'legacy-enter') {
      var legacyRooms = {
        101: 'mindset',
        102: 'cashflow',
        103: 'branding',
        104: 'problem-solving'
      };
      if (legacyRooms[event.data.legacyId]) openRoom(legacyRooms[event.data.legacyId]);
    }
  });
})();
