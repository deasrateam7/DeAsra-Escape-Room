export const STORAGE_KEY = 'deasra.module7.blackwood.v1';

const initialRoomWalls = {
  entrance: 1,
  library: 1,
  deconstruction: 1,
  gallery: 1,
  strategy: 1,
  saboteur: 1,
  execution: 1,
  vault: 1,
};

export const initialState = {
  started: false,
  playerName: 'Investigator',
  currentRoomId: 'entrance',
  currentWallByRoom: initialRoomWalls,
  unlockedRooms: ['entrance'],
  briefingRead: false,
  libraryCaseUnlocked: false,
  visitedRooms: [],
  discoveredHotspots: [],
  clues: [],
  solvedPuzzles: [],
  unlockedKnowledgeBoxes: [],
  puzzleInputs: {},
  videoProgress: {},
  assessments: {},
  activities: {},
  completedModules: [],
  caseFragments: [],
  inventory: [],
  xp: 0,
  badges: [],
  rewarded: [],
  hintLevels: {},
  soundEnabled: false,
  finalVaultUnlocked: false,
  finalVaultSolved: false,
};

const asArray = (value) => Array.isArray(value) ? value : [];
const asRecord = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};

export function normalizeState(saved = {}) {
  const unlockedRooms = asArray(saved.unlockedRooms).length ? asArray(saved.unlockedRooms) : ['entrance'];
  return {
    ...initialState,
    ...saved,
    currentRoomId: unlockedRooms.includes(saved.currentRoomId) ? saved.currentRoomId : 'entrance',
    currentWallByRoom: {
      ...initialRoomWalls,
      ...asRecord(saved.currentWallByRoom),
    },
    unlockedRooms,
    visitedRooms: asArray(saved.visitedRooms),
    discoveredHotspots: asArray(saved.discoveredHotspots),
    clues: asArray(saved.clues),
    solvedPuzzles: asArray(saved.solvedPuzzles),
    unlockedKnowledgeBoxes: asArray(saved.unlockedKnowledgeBoxes),
    puzzleInputs: asRecord(saved.puzzleInputs),
    videoProgress: asRecord(saved.videoProgress),
    assessments: asRecord(saved.assessments),
    activities: asRecord(saved.activities),
    completedModules: asArray(saved.completedModules),
    caseFragments: asArray(saved.caseFragments),
    inventory: asArray(saved.inventory),
    badges: asArray(saved.badges),
    rewarded: asArray(saved.rewarded),
    hintLevels: asRecord(saved.hintLevels),
    soundEnabled: Boolean(saved.soundEnabled),
  };
}

export function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return normalizeState(stored ? JSON.parse(stored) : {});
  } catch (error) {
    console.error('Unable to load the Blackwood Investigation save.', error);
    return { ...initialState, currentWallByRoom: { ...initialRoomWalls } };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Unable to save the Blackwood Investigation.', error);
    return false;
  }
}

export function awardOnce(state, rewardId, amount) {
  if (state.rewarded.includes(rewardId)) return state;
  return {
    ...state,
    rewarded: [...state.rewarded, rewardId],
    xp: state.xp + amount,
  };
}

export function addInventoryItem(state, item) {
  if (state.inventory.some((entry) => entry.id === item.id)) return state;
  return { ...state, inventory: [...state.inventory, item] };
}

export function getPlayerLevel(xp) {
  return Math.floor(xp / 300) + 1;
}

export function roomIsUnlocked(state, roomId) {
  return state.unlockedRooms.includes(roomId);
}
