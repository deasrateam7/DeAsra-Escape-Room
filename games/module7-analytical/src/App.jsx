import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Check, ChevronLeft, ChevronRight,
  CircleHelp, Compass, DoorOpen, Eye, FileText, KeyRound, LockKeyhole, Map,
  Pause, Play, RotateCcw, UserRound, Volume2, VolumeX, X,
} from 'lucide-react';
import { modules } from './curriculum.js';
import { addInventoryItem, awardOnce, getPlayerLevel, loadState, roomIsUnlocked, saveState } from './gameState.js';
import { getWorldRoom, worldRooms } from './worldData.js';
import KnowledgeBox from './components/KnowledgeBox.jsx';
import Modal from './components/Modal.jsx';
import PuzzleModal from './components/PuzzleModal.jsx';

const moduleById = Object.fromEntries(modules.map((module) => [module.id, module]));
const moduleByNumber = Object.fromEntries(modules.map((module) => [module.n, module]));
const libraryPuzzleIds = ['m71', 'm72'];
const roomPrerequisites = {
  deconstruction: ['m71', 'm72'],
  gallery: ['m73'],
  strategy: ['m74'],
  saboteur: ['m75'],
  execution: ['m76'],
  vault: modules.map((module) => module.id),
};
const badgeCatalog = [
  { id: 'first-clue', title: 'First Discovery', description: 'Record your first clue.' },
  { id: 'researcher', title: 'Careful Researcher', description: 'Complete both Research Library files.' },
  { id: 'seven-files', title: 'Seven Case Files', description: 'Complete all seven learning topics.' },
  { id: 'truth-found', title: 'The Missing Truth', description: 'Open the Final Vault.' },
];

function StartScreen({ onStart }) {
  return (
    <main className="intro-screen">
      <div className="intro-image" />
      <div className="intro-copy">
        <span className="intro-kicker">DEASRA INSPIRE LIFE · MODULE 7</span>
        <h1>The Blackwood<br />Investigation</h1>
        <p>An extraordinary Victorian investigator vanished before finishing his most important case. Recover seven fragments and uncover the missing truth.</p>
        <button className="button button-gold" onClick={onStart}><DoorOpen size={17} /> Accept the invitation</button>
      </div>
    </main>
  );
}

function RoomMap({ progress, onClose, onNavigate }) {
  return (
    <Modal title="Blackwood Mansion" eyebrow="ROOM MAP" onClose={onClose} wide>
      <p className="paper-copy">Rooms unlock as case files are completed. You can return to any unlocked room without losing your evidence.</p>
      <div className="map-rooms">
        {worldRooms.map((room, index) => {
          const unlocked = roomIsUnlocked(progress, room.id);
          const current = progress.currentRoomId === room.id;
          return (
            <section className={`map-room ${current ? 'map-room-current' : ''} ${!unlocked ? 'map-room-locked' : ''}`} key={room.id}>
              <div className="map-room-title">
                <span>{String(index).padStart(2, '0')}</span>
                <div><h3>{room.name}</h3><small>{room.subtitle}</small></div>
                {current ? <Compass size={17} /> : unlocked ? <Check size={16} /> : <LockKeyhole size={15} />}
              </div>
              <p>{unlocked ? room.description : `Locked — complete ${roomPrerequisites[room.id]?.map((id) => moduleById[id]?.title).filter(Boolean).join(' and ') || 'the previous case file'} first.`}</p>
              <div className="map-wall-list">
                {room.walls.map((item, wallIndex) => (
                  <button
                    key={item.id}
                    disabled={!unlocked}
                    className={current && progress.currentWallByRoom[room.id] === wallIndex + 1 ? 'map-wall-current' : ''}
                    onClick={() => onNavigate(room.id, wallIndex + 1)}
                  >
                    {current && progress.currentWallByRoom[room.id] === wallIndex + 1 && <Eye size={13} />}
                    <span>Wall {wallIndex + 1} · {item.title.replace(/^WALL \d+ — /, '')}</span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </Modal>
  );
}

function InventoryModal({ inventory, onClose, onInspect }) {
  return (
    <Modal title="Explorer’s Bag" eyebrow={`${inventory.length} ITEMS FILED`} onClose={onClose}>
      <p className="paper-copy">Every clue, key, document, and case fragment remains here as you move through the mansion.</p>
      {inventory.length === 0 ? <p className="empty-note">Your bag is empty. Investigate an object to collect evidence.</p> : (
        <div className="inventory-list">{inventory.map((item) => (
          <button className="inventory-item inventory-item-button" key={item.id} onClick={() => onInspect(item)}>
            <span>{item.type === 'key' ? <KeyRound size={17} /> : item.type === 'fragment' ? <Award size={17} /> : <FileText size={17} />}</span>
            <div><b>{item.name}</b><small>{item.description}</small></div>
            <Eye size={14} />
          </button>
        ))}</div>
      )}
    </Modal>
  );
}

function ProfileModal({ progress, onClose, onNameChange }) {
  return (
    <Modal title="Investigator profile" eyebrow="PLAYER RECORD" onClose={onClose}>
      <label className="field-label">Investigator’s name
        <input value={progress.playerName} maxLength={32} onChange={(event) => onNameChange(event.target.value)} />
      </label>
      <div className="profile-summary">
        <div><span>LEVEL</span><b>{getPlayerLevel(progress.xp)}</b></div>
        <div><span>EXPERIENCE</span><b>{progress.xp} XP</b></div>
        <div><span>FILES COMPLETE</span><b>{progress.completedModules.length} / 7</b></div>
      </div>
      <p className="paper-copy">Your profile and investigation progress are saved in this browser.</p>
    </Modal>
  );
}

function BadgesModal({ progress, onClose }) {
  return (
    <Modal title="Commendations" eyebrow="BADGES & REWARDS" onClose={onClose}>
      <div className="badge-list">{badgeCatalog.map((badge) => {
        const earned = progress.badges.includes(badge.id);
        return (
          <article className={`badge-card ${earned ? 'badge-earned' : ''}`} key={badge.id}>
            <Award size={22} />
            <div><b>{badge.title}</b><small>{badge.description}</small></div>
            <span>{earned ? 'EARNED' : 'LOCKED'}</span>
          </article>
        );
      })}</div>
    </Modal>
  );
}

function JournalModal({ progress, onClose }) {
  const completed = new Set(progress.completedModules);
  return (
    <Modal title="Investigator’s journal" eyebrow="CASEBOOK" onClose={onClose} wide>
      <div className="journal-layout">
        <div className="journal-summary"><b>{completed.size} / 7</b><small>learning topics filed</small><span>{progress.xp} XP</span></div>
        <div className="journal-cases">{modules.map((module) => (
          <article className={`journal-case ${completed.has(module.id) ? 'journal-case-done' : ''}`} key={module.id}>
            <span className="journal-case-no">07.{module.n}</span>
            <div><h3>{module.title}</h3><p>{module.learningPoints?.[0]}</p><small>{completed.has(module.id) ? 'FILED' : progress.solvedPuzzles.includes(module.id) ? 'CLUE SOLVED · RECORDING REQUIRED' : 'AWAITING INVESTIGATION'}</small></div>
            <span className="journal-status">{completed.has(module.id) ? <Check size={15} /> : <LockKeyhole size={14} />}</span>
          </article>
        ))}</div>
      </div>
      <p className="paper-copy">Seven case fragments recovered: {progress.caseFragments.length} / 7.</p>
    </Modal>
  );
}

function IntroBriefing({ onClose, onRead }) {
  return (
    <Modal title="The missing investigator" eyebrow="SEALED LETTER · BLACKWOOD MANOR" onClose={onClose}>
      <p className="hint-text">“If you have found this invitation, I have disappeared before completing my most important investigation. Seven fragments remain hidden across the mansion. Recover them, examine each claim, and the final truth will reveal itself.”</p>
      <p className="paper-copy">Begin in the Research Library. The first two files concern purposeful research and trustworthy information.</p>
      <button className="button button-primary" onClick={onRead}><BookOpen size={16} /> File the invitation and begin</button>
    </Modal>
  );
}

function LibraryLockModal({ progress, onClose, onUnlock }) {
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState('');
  const puzzlesReady = libraryPuzzleIds.every((id) => progress.solvedPuzzles.includes(id));
  const checkCode = () => {
    if (!puzzlesReady) {
      setFeedback('First solve the desk and rumour-board mechanisms to earn both file numbers.');
      return;
    }
    if (code !== '7172') {
      setFeedback('The lock clicks but does not open. Recheck the two library case numbers.');
      return;
    }
    onUnlock();
  };
  return (
    <Modal title="The locked library suitcase" eyebrow="COMBINATION LOCK" onClose={onClose}>
      <p className="paper-copy">The brass dial accepts the two Research Library case numbers in sequence.</p>
      <div className="requirement-list">{libraryPuzzleIds.map((id) => (
        <div className={progress.solvedPuzzles.includes(id) ? 'requirement-met' : ''} key={id}>
          {progress.solvedPuzzles.includes(id) ? <Check size={15} /> : <LockKeyhole size={15} />}
          {moduleById[id].title} · {progress.solvedPuzzles.includes(id) ? 'clue solved' : 'awaiting clue'}
        </div>
      ))}</div>
      <label className="field-label">Four-digit case combination
        <input value={code} inputMode="numeric" maxLength={4} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} />
      </label>
      <button className="button button-primary" onClick={checkCode}>Turn the combination</button>
      {feedback && <p className="feedback">{feedback}</p>}
    </Modal>
  );
}

function ItemModal({ item, onClose, onCollect }) {
  return (
    <Modal title={item.title || item.name} eyebrow="OBJECT EXAMINATION" onClose={onClose}>
      <p className="hint-text">{item.description}</p>
      {item.collectible && <button className="button button-primary" onClick={onCollect}><KeyRound size={15} /> Add to Explorer’s Bag</button>}
    </Modal>
  );
}

function App() {
  const [progress, setProgress] = useState(loadState);
  const [active, setActive] = useState(null);
  const [toast, setToast] = useState('');
  const [saveError, setSaveError] = useState(false);
  const [turnDirection, setTurnDirection] = useState('right');
  const [isPaused, setIsPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(progress.soundEnabled);
  const [roomTransition, setRoomTransition] = useState(false);
  const touchStart = useRef(null);
  const audioContext = useRef(null);
  const currentRoom = getWorldRoom(progress.currentRoomId);
  const wallIndex = Math.min(Math.max(progress.currentWallByRoom[currentRoom.id] || 1, 1), currentRoom.walls.length);
  const wall = currentRoom.walls[wallIndex - 1];

  useEffect(() => {
    if (!saveState(progress)) setSaveError(true);
    else setSaveError(false);
  }, [progress]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (active || isPaused) {
        if (event.key === 'Escape') setActive(null);
        return;
      }
      if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        event.preventDefault();
        turnWall(1);
      } else if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        event.preventDefault();
        turnWall(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const update = (transform) => setProgress((current) => transform(current));
  const announce = (text) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 3500);
  };
  const playSound = (frequency = 430) => {
    if (!soundEnabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      if (!audioContext.current) audioContext.current = new AudioContext();
      const context = audioContext.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.035, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.17);
    } catch (error) {
      console.warn('The browser could not play the interface sound.', error);
    }
  };
  const award = (state, id, amount) => awardOnce(state, id, amount);
  const collectItem = (state, item) => addInventoryItem(state, item);
  const markClue = (module) => {
    update((current) => {
      if (current.clues.includes(module.id)) return current;
      let next = { ...current, clues: [...current.clues, module.id] };
      next = award(next, `clue:${module.id}`, 15);
      next = collectItem(next, {
        id: `clue:${module.id}`,
        name: `Clue 07.${module.n} · ${module.title}`,
        type: 'clue',
        description: module.learningPoints?.[0] || module.title,
      });
      if (!next.badges.includes('first-clue')) next = { ...next, badges: [...next.badges, 'first-clue'] };
      return next;
    });
    playSound(620);
    announce(`Clue recorded for ${module.title}.`);
  };
  const openKnowledgeBox = (module) => {
    const caseGate = currentRoom.id === 'library' && libraryPuzzleIds.includes(module.id) && !progress.libraryCaseUnlocked;
    if (caseGate) {
      setActive({ type: 'library-lock' });
      announce('The two library case files are ready. Open the suitcase to reveal their Knowledge Boxes.');
      return;
    }
    if (!progress.unlockedKnowledgeBoxes.includes(module.id)) {
      announce('Discover the clue and solve its mechanism before opening this Knowledge Box.');
      return;
    }
    setActive({ type: 'knowledge', moduleId: module.id });
  };
  const openModule = (moduleId) => {
    const module = moduleById[moduleId];
    if (!module) {
      announce('This object has no case file configured.');
      return;
    }
    if (!currentRoom.unlockModules.includes(module.n)) {
      announce('This is not an active case file in the current room.');
      return;
    }
    if (progress.completedModules.includes(moduleId) || progress.solvedPuzzles.includes(moduleId) || progress.unlockedKnowledgeBoxes.includes(moduleId)) {
      openKnowledgeBox(module);
      return;
    }
    setActive({ type: 'puzzle', moduleId });
  };
  const solvePuzzle = (moduleId) => {
    const module = moduleById[moduleId];
    update((current) => {
      if (current.solvedPuzzles.includes(moduleId)) return current;
      let next = {
        ...current,
        solvedPuzzles: [...current.solvedPuzzles, moduleId],
        unlockedKnowledgeBoxes: libraryPuzzleIds.includes(moduleId) && !current.libraryCaseUnlocked
          ? current.unlockedKnowledgeBoxes
          : [...current.unlockedKnowledgeBoxes, moduleId],
      };
      next = award(next, `puzzle:${moduleId}`, 25);
      next = collectItem(next, {
        id: `key:${moduleId}`,
        name: `Brass key · 07.${module.n}`,
        type: 'key',
        description: `The mechanism key earned by solving ${module.title}.`,
      });
      return next;
    });
    playSound(760);
    if (libraryPuzzleIds.includes(moduleId) && !progress.libraryCaseUnlocked) {
      setActive(null);
      announce('The clue mechanism is solved. The suitcase still requires both file numbers.');
      return;
    }
    setActive({ type: 'knowledge', moduleId });
    announce(`${module.title} solved. The Knowledge Box is open.`);
  };
  const unlockLibraryCase = () => {
    update((current) => ({
      ...current,
      libraryCaseUnlocked: true,
      unlockedKnowledgeBoxes: [...new Set([...current.unlockedKnowledgeBoxes, ...libraryPuzzleIds.filter((id) => current.solvedPuzzles.includes(id))])],
    }));
    setActive(null);
    playSound(820);
    announce('The suitcase opens. The two library Knowledge Boxes are accessible.');
  };
  const unlockNextRooms = (state, completedModuleId) => {
    const next = { ...state, unlockedRooms: [...state.unlockedRooms] };
    const targets = [
      { id: 'deconstruction', modules: ['m71', 'm72'] },
      { id: 'gallery', modules: ['m73'] },
      { id: 'strategy', modules: ['m74'] },
      { id: 'saboteur', modules: ['m75'] },
      { id: 'execution', modules: ['m76'] },
      { id: 'vault', modules: modules.map((module) => module.id) },
    ];
    targets.forEach((target) => {
      if (target.modules.includes(completedModuleId) && target.modules.every((id) => next.completedModules.includes(id))) {
        if (!next.unlockedRooms.includes(target.id)) next.unlockedRooms.push(target.id);
        if (target.id === 'vault') next.finalVaultUnlocked = true;
      }
    });
    if (next.completedModules.includes('m71') && next.completedModules.includes('m72') && !next.badges.includes('researcher')) {
      next.badges.push('researcher');
      return award(next, 'badge:researcher', 50);
    }
    return next;
  };
  const completeModule = (moduleId) => {
    const module = moduleById[moduleId];
    update((current) => {
      if (current.completedModules.includes(moduleId)) return current;
      let next = {
        ...current,
        completedModules: [...current.completedModules, moduleId].sort((a, b) => moduleById[a].n - moduleById[b].n),
        caseFragments: [...current.caseFragments, {
          id: `fragment-${module.n}`,
          number: module.n,
          label: `Fragment ${module.n} · ${module.title}`,
        }],
      };
      next = award(next, `complete:${moduleId}`, 150);
      next = collectItem(next, {
        id: `case-fragment-${module.n}`,
        name: `Case fragment ${module.n}`,
        type: 'fragment',
        description: `The recovered truth for module 7.${module.n}: ${module.title}.`,
      });
      next = unlockNextRooms(next, moduleId);
      if (next.completedModules.length === 7 && !next.badges.includes('seven-files')) {
        next.badges.push('seven-files');
        next = award(next, 'badge:seven-files', 75);
      }
      return next;
    });
    setActive(null);
    playSound(920);
    announce(`Case file 7.${module.n} completed. A case fragment and 150 XP were awarded.`);
  };
  const unlockChamberDoor = () => {
    update((current) => {
      if (current.briefingRead) return current;
      return {
        ...current,
        briefingRead: true,
        unlockedRooms: [...new Set([...current.unlockedRooms, 'library'])],
        visitedRooms: current.visitedRooms.includes('entrance') ? current.visitedRooms : [...current.visitedRooms, 'entrance'],
      };
    });
    setActive(null);
    announce('Invitation filed. The Research Library is now open.');
  };
  const goToRoom = (roomId, destinationWall = null) => {
    if (!roomIsUnlocked(progress, roomId)) {
      announce(`The ${getWorldRoom(roomId).name} remains sealed. Complete its prerequisite case file first.`);
      return;
    }
    const room = getWorldRoom(roomId);
    const nextWall = destinationWall || progress.currentWallByRoom[roomId] || 1;
    setTurnDirection(nextWall >= wallIndex ? 'right' : 'left');
    update((current) => ({
      ...current,
      currentRoomId: roomId,
      currentWallByRoom: { ...current.currentWallByRoom, [roomId]: nextWall },
      visitedRooms: current.visitedRooms.includes(roomId) ? current.visitedRooms : [...current.visitedRooms, roomId],
    }));
    setActive(null);
    setRoomTransition(true);
    window.setTimeout(() => setRoomTransition(false), 500);
    playSound(370);
  };
  const turnWall = (direction) => {
    const total = currentRoom.walls.length;
    const nextWall = ((wallIndex - 1 + direction + total) % total) + 1;
    setTurnDirection(direction > 0 ? 'right' : 'left');
    update((current) => ({
      ...current,
      currentWallByRoom: { ...current.currentWallByRoom, [currentRoom.id]: nextWall },
    }));
    playSound(340);
  };
  const showHint = () => {
    const nextModule = currentRoom.unlockModules.map((number) => moduleByNumber[number])
      .find((module) => module && !progress.completedModules.includes(module.id));
    if (!nextModule) {
      setActive({ type: 'hint-generic', text: 'Every case file in this room is complete. Check the mansion map for the next unlocked destination.' });
      return;
    }
    const level = Math.min((progress.hintLevels[nextModule.id] || 0) + 1, 3);
    update((current) => ({ ...current, hintLevels: { ...current.hintLevels, [nextModule.id]: level } }));
    setActive({ type: 'hint', moduleId: nextModule.id, level });
  };
  const onSpotClick = (spot) => {
    if (!progress.discoveredHotspots.includes(spot.id)) {
      update((current) => {
        if (current.discoveredHotspots.includes(spot.id)) return current;
        return award({ ...current, discoveredHotspots: [...current.discoveredHotspots, spot.id] }, `inspect:${spot.id}`, 10);
      });
    }
    playSound(510);
    if (spot.action === 'briefing') {
      setActive({ type: 'briefing' });
      return;
    }
    if (spot.action === 'enter-library') {
      if (!progress.briefingRead) {
        announce('Read and file the sealed invitation before entering the library.');
        return;
      }
      goToRoom('library');
      return;
    }
    if (spot.action === 'module') {
      openModule(spot.moduleId);
      return;
    }
    if (spot.action === 'library-lock') {
      setActive({ type: 'library-lock' });
      return;
    }
    if (spot.action === 'final-vault') {
      if (!progress.finalVaultUnlocked) {
        announce('The Final Vault opens after all seven case files and fragments are complete.');
        return;
      }
      setActive({ type: 'final-puzzle' });
      return;
    }
    if (spot.action === 'return-library') {
      goToRoom('entrance');
      return;
    }
    const collectible = spot.action === 'item';
    setActive({
      type: 'item',
      spot,
      item: {
        id: `evidence:${spot.id}`,
        name: spot.label,
        type: collectible ? 'key' : 'document',
        description: spot.description,
      },
      collectible,
    });
  };
  const collectSpotItem = (spot) => {
    const item = {
      id: `evidence:${spot.id}`,
      name: spot.label,
      type: spot.action === 'item' ? 'key' : 'document',
      description: spot.description,
    };
    update((current) => {
      if (current.inventory.some((entry) => entry.id === item.id)) return current;
      let next = collectItem(current, item);
      next = award(next, `item:${spot.id}`, 10);
      return next;
    });
    setActive(null);
    announce(`Added ${item.name} to the Explorer’s Bag.`);
  };
  const updateVideo = (moduleId, videoState) => update((current) => ({
    ...current,
    videoProgress: { ...current.videoProgress, [moduleId]: videoState },
  }));
  const updateLearningState = (field, moduleId, nextValue) => update((current) => ({
    ...current,
    [field]: { ...current[field], [moduleId]: nextValue },
  }));
  const handleFinalSolve = () => {
    update((current) => {
      if (current.finalVaultSolved) return current;
      let next = { ...current, finalVaultSolved: true };
      next = award(next, 'final-vault-open', 250);
      if (!next.badges.includes('truth-found')) next.badges = [...next.badges, 'truth-found'];
      return award(next, 'badge:truth-found', 100);
    });
    setActive({ type: 'final-reveal' });
    playSound(1040);
  };
  const resetGame = () => {
    localStorage.removeItem('deasra.module7.blackwood.v1');
    window.location.reload();
  };
  const startGame = () => update((current) => ({
    ...current,
    started: true,
    unlockedRooms: [...new Set([...current.unlockedRooms, 'entrance'])],
    visitedRooms: current.visitedRooms.includes('entrance') ? current.visitedRooms : [...current.visitedRooms, 'entrance'],
  }));
  const onTouchStart = (event) => { touchStart.current = event.changedTouches[0].screenX; };
  const onTouchEnd = (event) => {
    if (touchStart.current === null || event.target.closest('button')) return;
    const delta = event.changedTouches[0].screenX - touchStart.current;
    if (Math.abs(delta) > 48) turnWall(delta < 0 ? 1 : -1);
    touchStart.current = null;
  };

  if (!progress.started) return <StartScreen onStart={() => { startGame(); setActive({ type: 'briefing' }); }} />;
  if (progress.finalVaultSolved) {
    return (
      <main className="final-screen">
        <div className="intro-image final-image" />
        <div className="final-content">
          <span className="final-kicker">BLACKWOOD MANOR · CASE COMPLETE</span>
          <h1>The Missing Truth</h1>
          <div className="final-letter">
            <p>Set a clear intent. Verify information. Break problems down.</p>
            <p>Recognise patterns. Prioritise. Think backwards.</p>
            <p>Take action, gather feedback, and learn.</p>
            <p>“Analysis is not the end of the investigation. It is the beginning of a wiser next move.”</p>
          </div>
          <div className="case-closed">7 LEARNING TOPICS <i /> {progress.xp} XP <i /> {progress.badges.length} COMMENDATIONS</div>
          <button className="button button-gold" onClick={resetGame}><RotateCcw size={16} /> Start a new investigation</button>
        </div>
      </main>
    );
  }

  const activeModule = active?.moduleId ? moduleById[active.moduleId] : null;
  const currentRoomPosition = worldRooms.findIndex((room) => room.id === currentRoom.id);
  const previousRoom = worldRooms[currentRoomPosition - 1];
  const displayedVideoState = activeModule ? progress.videoProgress[activeModule.id] || {} : {};

  return (
    <main className="game-shell">
      <header className="hud">
        <button className="brand-mark" onClick={() => setActive({ type: 'map' })} aria-label="Open mansion map">
          <span className="brand-seal">B</span>
          <span><b>BLACKWOOD INVESTIGATION</b><small>{currentRoom.name.toUpperCase()}</small></span>
        </button>
        <div className="hud-location" aria-live="polite">
          <Compass size={17} />
          <span>WALL {wallIndex} OF {currentRoom.walls.length}</span>
          <b>{wall.title}</b>
        </div>
        <div className="hud-right">
          <span className="level-chip">LV {getPlayerLevel(progress.xp)}</span>
          <div className="xp-display"><span>XP</span><b>{progress.xp}</b></div>
          <span className="progress-display">{progress.completedModules.length}/7 FILED</span>
          <button className="icon-button hud-control" onClick={() => setActive({ type: 'profile' })} aria-label="Open investigator profile"><UserRound size={17} /></button>
          <button className="icon-button hud-control" onClick={() => setActive({ type: 'inventory' })} aria-label="Open Explorer's Bag"><KeyRound size={17} /><span>{progress.inventory.length}</span></button>
          <button className="icon-button hud-control" onClick={() => setActive({ type: 'journal' })} aria-label="Open investigator journal"><BookOpen size={17} /></button>
          <button className="icon-button hud-control" onClick={() => setActive({ type: 'badges' })} aria-label="View badges"><Award size={17} /></button>
          <button className="icon-button hud-control" onClick={showHint} aria-label="Request a contextual hint"><CircleHelp size={17} /></button>
          <button className="icon-button hud-control" onClick={() => {
            const enabled = !soundEnabled;
            setSoundEnabled(enabled);
            update((current) => ({ ...current, soundEnabled: enabled }));
          }} aria-label={soundEnabled ? 'Mute audio' : 'Enable audio'}>{soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
          <button className="icon-button hud-control" onClick={() => setIsPaused(true)} aria-label="Pause the investigation"><Pause size={17} /></button>
        </div>
      </header>

      <section className="room-viewer" style={{ '--wall-image': `url("${encodeURI(wall.image)}")` }} aria-label={`${currentRoom.name}, wall ${wallIndex} of ${currentRoom.walls.length}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className={`wall-stage ${roomTransition ? 'room-transition' : ''}`}>
          <div key={`${currentRoom.id}-${wall.id}`} className={`wall-backdrop ${roomTransition ? 'room-transition' : ''} turn-${turnDirection}`} style={{ backgroundImage: `url("${encodeURI(wall.image)}")` }} />
          <div className="viewer-shade" />
          <div className="wall-heading">
            <span>{currentRoom.subtitle}</span>
            <h1>{wall.title}</h1>
            <p>{currentRoom.description}</p>
          </div>
          <button className="wall-arrow wall-arrow-left" aria-label="Turn to previous wall" onClick={() => turnWall(-1)}><ChevronLeft size={27} /></button>
          <button className="wall-arrow wall-arrow-right" aria-label="Turn to next wall" onClick={() => turnWall(1)}><ChevronRight size={27} /></button>
          <div className="wall-hotspots">
            {wall.hotspots.map((spot) => {
              const isComplete = spot.moduleId && progress.completedModules.includes(spot.moduleId);
              return (
                <button
                  key={spot.id}
                  className={`wall-hotspot ${progress.discoveredHotspots.includes(spot.id) ? 'hotspot-discovered' : ''} ${isComplete ? 'hotspot-complete' : ''}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.width}%`, height: `${spot.height}%` }}
                  aria-label={spot.label}
                  title={spot.label}
                  onClick={() => onSpotClick(spot)}
                >
                  <span className="hotspot-marker">{isComplete ? <Check size={15} /> : <Eye size={15} />}</span>
                  <span className="hotspot-label">{spot.label}</span>
                </button>
              );
            })}
          </div>
          {currentRoom.id !== 'entrance' && previousRoom && (
            <button className="return-room" onClick={() => goToRoom(previousRoom.id)}><ArrowLeft size={15} /> Back to {previousRoom.name}</button>
          )}
          {currentRoom.id === 'entrance' && (
            <button className="return-room" onClick={() => setActive({ type: 'briefing' })}><BookOpen size={15} /> Read the invitation</button>
          )}
          {currentRoom.id === 'vault' && progress.finalVaultUnlocked && (
            <div className="passage-status passage-ready">All seven fragments recovered · {progress.caseFragments.length}/7</div>
          )}
          <div className="wall-orientation" aria-label={`Wall ${wallIndex} of ${currentRoom.walls.length}`}>
            {currentRoom.walls.map((item, index) => (
              <button
                key={item.id}
                className={index + 1 === wallIndex ? 'orientation-active' : ''}
                aria-label={`View wall ${index + 1}: ${item.title}`}
                aria-current={index + 1 === wallIndex ? 'true' : undefined}
                onClick={() => {
                  setTurnDirection(index + 1 >= wallIndex ? 'right' : 'left');
                  update((current) => ({ ...current, currentWallByRoom: { ...current.currentWallByRoom, [currentRoom.id]: index + 1 } }));
                }}
              />
            ))}
          </div>
          <div className="room-caption">
            <span><Eye size={13} /> Hover to inspect · Select a marker to investigate</span>
            <span>{currentRoom.id === 'vault' ? 'FINAL INVESTIGATION' : `${progress.visitedRooms.length} AREAS VISITED · ${progress.caseFragments.length}/7 FRAGMENTS`}</span>
          </div>
        </div>
      </section>

      <footer className="game-footer">
        <span>DEASRA INSPIRE LIFE <i>·</i> THE BLACKWOOD INVESTIGATION</span>
        <span>{progress.completedModules.length}/7 LEARNING TOPICS <i>·</i> {progress.badges.length} BADGES <i>·</i> {progress.caseFragments.length}/7 FRAGMENTS</span>
      </footer>
      {saveError && <div className="save-warning" role="alert">Progress could not be saved in this browser.</div>}
      {toast && <div className="toast-message" role="status">{toast}<button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={14} /></button></div>}

      {active?.type === 'briefing' && <IntroBriefing onClose={() => setActive(null)} onRead={unlockChamberDoor} />}
      {active?.type === 'puzzle' && activeModule && (
        <PuzzleModal
          module={activeModule}
          puzzleState={progress.puzzleInputs[active.moduleId] || {}}
          clueFound={progress.clues.includes(active.moduleId)}
          fragments={progress.caseFragments}
          onClose={() => setActive(null)}
          onClue={() => markClue(activeModule)}
          onSave={(answerPatch) => update((current) => ({
            ...current,
            puzzleInputs: {
              ...current.puzzleInputs,
              [active.moduleId]: { ...(current.puzzleInputs[active.moduleId] || {}), ...answerPatch },
            },
          }))}
          onSolve={() => solvePuzzle(active.moduleId)}
        />
      )}
      {active?.type === 'knowledge' && activeModule && (
        <KnowledgeBox
          key={activeModule.id}
          module={activeModule}
          videoState={displayedVideoState}
          progress={{
            ...(progress.assessments[activeModule.id] || progress.activities[activeModule.id] || {}),
            complete: progress.completedModules.includes(activeModule.id),
          }}
          onClose={() => setActive(null)}
          onVideoProgress={(next) => updateVideo(activeModule.id, next)}
          onSaveAssessment={(next) => updateLearningState('assessments', activeModule.id, next)}
          onSaveActivity={(next) => updateLearningState('activities', activeModule.id, next)}
          onComplete={() => completeModule(activeModule.id)}
        />
      )}
      {active?.type === 'library-lock' && <LibraryLockModal progress={progress} onClose={() => setActive(null)} onUnlock={unlockLibraryCase} />}
      {active?.type === 'item' && active.spot && <ItemModal item={active.item} onClose={() => setActive(null)} onCollect={() => collectSpotItem(active.spot)} />}
      {active?.type === 'map' && <RoomMap progress={progress} onClose={() => setActive(null)} onNavigate={goToRoom} />}
      {active?.type === 'inventory' && <InventoryModal inventory={progress.inventory} onClose={() => setActive(null)} onInspect={(item) => setActive({ type: 'inspect-item', item })} />}
      {active?.type === 'inspect-item' && <Modal title={active.item.name} eyebrow={active.item.type.toUpperCase()} onClose={() => setActive(null)}><p className="hint-text">{active.item.description}</p></Modal>}
      {active?.type === 'profile' && <ProfileModal progress={progress} onClose={() => setActive(null)} onNameChange={(playerName) => update((current) => ({ ...current, playerName }))} />}
      {active?.type === 'badges' && <BadgesModal progress={progress} onClose={() => setActive(null)} />}
      {active?.type === 'journal' && <JournalModal progress={progress} onClose={() => setActive(null)} />}
      {active?.type === 'hint' && activeModule && (
        <Modal title={`Field hint · Level ${active.level}`} eyebrow={activeModule.name.toUpperCase()} onClose={() => setActive(null)}>
          <p className="hint-text">Inspector’s note: {activeModule.hint[Math.min(active.level - 1, activeModule.hint.length - 1)]}</p>
          {active.level < 3 && <button className="button button-secondary" onClick={() => {
            const nextLevel = active.level + 1;
            update((current) => ({ ...current, hintLevels: { ...current.hintLevels, [activeModule.id]: nextLevel } }));
            setActive({ ...active, level: nextLevel });
          }}>Reveal the next hint <ArrowRight size={15} /></button>}
          {active.level === 3 && <p className="hint-limit">You have reached the final hint. Use the evidence to decide what to test.</p>}
        </Modal>
      )}
      {active?.type === 'hint-generic' && <Modal title="A note from the investigator" eyebrow="FIELD HINT" onClose={() => setActive(null)}><p className="hint-text">{active.text}</p></Modal>}
      {active?.type === 'final-puzzle' && (
        <PuzzleModal
          finalVault
          clueFound
          fragments={[...progress.caseFragments].sort((a, b) => a.number - b.number)}
          onClose={() => setActive(null)}
          onSolve={handleFinalSolve}
          onSave={(answerPatch) => update((current) => ({
            ...current,
            puzzleInputs: { ...current.puzzleInputs, finalVault: { ...(current.puzzleInputs.finalVault || {}), ...answerPatch } },
          }))}
          puzzleState={progress.puzzleInputs.finalVault || {}}
        />
      )}
      {active?.type === 'final-reveal' && (
        <Modal title="The Missing Truth" eyebrow="THE FINAL CASE · SOLVED" onClose={() => setActive(null)} wide>
          <div className="final-letter">
            <p>“Set a clear intent. Verify information. Break problems down.”</p>
            <p>“Recognise patterns. Prioritise. Think backwards.”</p>
            <p>“Then act, gather feedback, and learn.”</p>
          </div>
          <div className="case-closed">{progress.xp} XP <i /> LEVEL {getPlayerLevel(progress.xp)} <i /> {progress.badges.length} COMMENDATIONS</div>
          <button className="button button-gold" onClick={() => { setActive(null); goToRoom('vault'); }}>Return to the vault</button>
        </Modal>
      )}
      {isPaused && (
        <Modal title="Investigation paused" eyebrow="BLACKWOOD MANOR" onClose={() => setIsPaused(false)}>
          <p className="paper-copy">Your active room, wall, items, clues, and learning progress are saved automatically.</p>
          <button className="button button-primary" onClick={() => setIsPaused(false)}><Play size={16} /> Resume investigation</button>
          <button className="button button-secondary" onClick={resetGame}><RotateCcw size={16} /> Start a new case</button>
        </Modal>
      )}
    </main>
  );
}

export default App;
