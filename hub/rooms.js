/**
 * Central room registry and in-memory progression for the Inspire.LIFE journey.
 * Paths are relative to the project root (index.html).
 * Progress lives in memory for this visit only.
 */
(function (root) {
  var ROOMS = [
    {
      id: 'introduction',
      name: 'Introduction to deAsra inspireLIFE',
      module: 0,
      entry: 'games/module0-intro/index.html',
      signal: 'escape',
      required: true,
      mapZone: 'introduction'
    },
    {
      id: 'discipline',
      name: 'Discipline to Execute',
      module: 9,
      entry: 'games/module0-discipline/dist/index.html',
      signal: 'discipline',
      required: true,
      mapZone: 'discipline'
    },
    {
      id: 'relationship',
      name: 'Relationship Management',
      module: 5,
      entry: 'games/module5-trust/index.html',
      signal: 'relationship',
      required: true,
      mapZone: 'relationship'
    },
    {
      id: 'money',
      name: 'Museum of Lost Fortunes',
      module: 2,
      entry: 'games/module2-museum/index.html',
      signal: 'escape',
      required: true,
      mapZone: 'money'
    },
    {
      id: 'mindset',
      name: 'Entrepreneurial Mindset',
      module: 1,
      entry: 'games/module1-mindset/index.html',
      signal: 'module5',
      required: true,
      mapZone: 'mindset'
    },
    {
      id: 'branding',
      name: 'Personal Branding',
      module: 4,
      entry: 'games/module4-branding/index.html',
      signal: 'branding',
      required: true,
      mapZone: 'branding'
    },
    {
      id: 'cashflow',
      name: 'Financial Vault — Personal Cashflow',
      module: 3,
      entry: 'games/module3-vault/index.html',
      signal: 'escape',
      required: true,
      mapZone: 'cashflow'
    },
    {
      id: 'gig-working',
      name: 'Gig Working: The Time Machine',
      module: 10,
      entry: 'games/module10-gig-working/index.html',
      signal: 'gig-working',
      required: true,
      mapZone: 'gig-working'
    },
    {
      id: 'ai-productivity',
      name: 'AI in Productivity',
      module: 9,
      entry: 'games/module9-ai-productivity/index.html',
      signal: 'ai-productivity',
      required: true,
      mapZone: 'ai-productivity'
    },
    {
      id: 'startup',
      name: 'Business Idea Generation',
      module: 6,
      entry: 'games/module6-startup/index.html',
      signal: 'startup',
      required: true,
      mapZone: 'startup'
    },
    {
      id: 'problem-solving',
      name: 'The Blackwood Investigation',
      module: 7,
      entry: 'games/module7-analytical/index.html',
      signal: 'analytical',
      required: true,
      mapZone: 'analytical'
    }
  ];

  var LOBBY_SCENES = [
    {
      id: 'growth',
      title: 'Career & Personal Growth',
      image: 'Lobby/assets/doors-growth-new.jpg',
      layout: 'three',
      doors: [
        { roomId: 'discipline', label: 'Discipline to Execute' },
        { roomId: 'relationship', label: 'Relationship Management' },
        { roomId: 'money', label: 'Personal Money Management' }
      ]
    },
    {
      id: 'future',
      title: 'Future Skills',
      image: 'Lobby/assets/doors-future-new.jpg',
      layout: 'three',
      doors: [
        { roomId: 'problem-solving', label: 'Analytical Skills' },
        { roomId: 'ai-productivity', label: 'AI in Productivity' },
        { roomId: 'gig-working', label: 'Gig Working' }
      ]
    },
    {
      id: 'specialized',
      title: 'The Grand Corridor · Specialized Mastery Wing',
      image: 'Lobby/assets/doors-specialized-new.jpg',
      layout: 'four',
      doors: [
        { roomId: 'mindset', label: 'Mindset Room' },
        { roomId: 'cashflow', label: 'Financial Vault Room' },
        { roomId: 'branding', label: 'Personal Branding Room' },
        { roomId: 'startup', label: 'Problem Solving and Business Idea Generation' }
      ]
    }
  ];

  var MAP_ZONES = {
    introduction: { action: 'room', roomId: 'introduction' },
    mindset: { action: 'room', roomId: 'mindset' },
    branding: { action: 'room', roomId: 'branding' },
    money: { action: 'room', roomId: 'money' },
    cashflow: { action: 'room', roomId: 'cashflow' },
    'gig-working': { action: 'room', roomId: 'gig-working' },
    'ai-productivity': { action: 'room', roomId: 'ai-productivity' },
    relationship: { action: 'room', roomId: 'relationship' },
    'problem-solving': { action: 'room', roomId: 'problem-solving' },
    startup: { action: 'room', roomId: 'startup' }
  };

  function roomById(id) {
    for (var i = 0; i < ROOMS.length; i++) {
      if (ROOMS[i].id === id) return ROOMS[i];
    }
    return null;
  }

  function requiredRooms() {
    return ROOMS.filter(function (room) { return room.required; });
  }

  function createInspireProgress() {
    var status = {};
    ROOMS.forEach(function (room) {
      status[room.id] = room.id === 'introduction' ? 'unlocked' : 'locked';
    });

    return {
      status: status,
      get: function (id) { return status[id] || 'locked'; },
      markInProgress: function (id) {
        var room = roomById(id);
        if (!room || status[id] === 'locked') return false;
        if (status[id] !== 'completed') status[id] = 'in_progress';
        return true;
      },
      markComplete: function (id) {
        var room = roomById(id);
        if (!room) return { ok: false, reason: 'unknown' };
        if (status[id] === 'locked') return { ok: false, reason: 'locked' };
        if (status[id] === 'completed') {
          return { ok: true, duplicate: true, courseComplete: false };
        }

        status[id] = 'completed';
        if (id === 'introduction') {
          requiredRooms().forEach(function (requiredRoom) {
            if (requiredRoom.id !== 'introduction' && status[requiredRoom.id] === 'locked') {
              status[requiredRoom.id] = 'unlocked';
            }
          });
        }

        var complete = requiredRooms().every(function (requiredRoom) {
          return status[requiredRoom.id] === 'completed';
        });
        return { ok: true, duplicate: false, courseComplete: complete };
      },
      summary: function () {
        var completed = requiredRooms().filter(function (room) {
          return status[room.id] === 'completed';
        });
        var total = requiredRooms().length;
        return {
          completed: completed,
          completedCount: completed.length,
          total: total,
          percent: total ? Math.round((completed.length / total) * 100) : 0
        };
      }
    };
  }

  function roomHref(entry, room, basePrefix) {
    var url = (basePrefix || '') + entry;
    var join = url.indexOf('?') === -1 ? '?' : '&';
    return url + join + 'inspireHub=1&room=' + encodeURIComponent(room.id) +
      '&signal=' + encodeURIComponent(room.signal);
  }

  root.INSPIRE_ROOMS = ROOMS;
  root.INSPIRE_LOBBY_SCENES = LOBBY_SCENES;
  root.INSPIRE_MAP_ZONES = MAP_ZONES;
  root.inspireRoomById = roomById;
  root.createInspireProgress = createInspireProgress;
  root.inspireRoomHref = roomHref;
})(typeof window !== 'undefined' ? window : global);
