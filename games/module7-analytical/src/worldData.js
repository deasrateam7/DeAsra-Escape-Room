const art = {
  library: '/rooms/Victorian Mystery Study at Candlelight-2.png',
  antique: '/rooms/Candlelit Detective’s Antique Study-1.png',
  firelight: '/rooms/Victorian Escape Room by Firelight-4.png',
  gallery: '/rooms/Victorian Conspiracy Board Study-3.png',
  deconstruction: '/rooms/Victorian Candlelit Mystery Bedroom-5.png',
  saboteurReference: '/rooms/Victorian Saboteur’s Study Investigation.png',
  saboteur: '/rooms/saboteur-study.png',
};

const spot = (id, label, description, x, y, moduleId = null, action = 'inspect', width = 16, height = 18) => ({
  id, label, description, x, y, width, height, moduleId, action,
});

const wall = (id, title, image, hotspots) => ({ id, title, image, hotspots });

export const worldRooms = [
  {
    id: 'entrance',
    name: 'Entrance Hall',
    subtitle: 'THE BLACKWOOD INVESTIGATION',
    description: 'An invitation from the missing investigator asks you to recover seven pieces of his final truth.',
    unlockModules: [],
    walls: [
      wall('invitation', 'THE SEALED INVITATION', art.antique, [
        spot('hall-letter', 'Read the investigator’s letter', 'A letter explains the disappearance and the seven missing pieces.', 48, 61, null, 'briefing', 22, 20),
        spot('hall-lantern', 'Examine the brass lantern', 'Its engraving points toward the Research Library.', 18, 53),
      ]),
      wall('portrait', 'THE BLACKWOOD PORTRAIT', art.library, [
        spot('hall-portrait', 'Inspect the portrait', 'A faint inscription is written along the frame.', 51, 29),
        spot('hall-key', 'Take the library key', 'The key is tucked behind the portrait frame.', 54, 41, null, 'item'),
      ]),
      wall('staircase', 'THE WEST STAIRCASE', art.firelight, [
        spot('hall-clock', 'Set the hall clock', 'The clock is stopped at the hour the investigator vanished.', 77, 25),
        spot('hall-ledger', 'Read the visitors’ ledger', 'The final entry records a late-night visit to the library.', 35, 67),
      ]),
      wall('library-door', 'THE DOOR TO THE LIBRARY', art.gallery, [
        spot('hall-library-door', 'Enter the Research Library', 'The first case file awaits beyond the door.', 49, 55, null, 'enter-library', 23, 31),
      ]),
    ],
  },
  {
    id: 'library',
    name: 'Research Library',
    subtitle: 'ROOM 1 · MODULES 7.1 & 7.2',
    description: 'One library, four walls, two case files: set an intent, then separate verifiable evidence from assumption.',
    unlockModules: [1, 2],
    walls: [
      wall('investigator-desk', 'WALL 1 — THE INVESTIGATOR’S DESK', art.library, [
        spot('m71-note', 'Find the hidden research note', 'A folded note is caught beneath the marked papers.', 48, 68, 'm71', 'module', 26, 22),
        spot('m71-magnifier', 'Inspect the magnifying glass', 'The lens focuses only when you choose a question worth answering.', 37, 76),
        spot('m71-calendar', 'Check the research deadline', 'A deadline prevents useful inquiry from becoming endless collection.', 79, 37),
      ]),
      wall('endless-bookshelf', 'WALL 2 — THE ENDLESS BOOKSHELF', art.antique, [
        spot('library-index', 'Open the catalogue index', 'Repeated citations point to the same three primary sources.', 66, 30, null, 'note'),
        spot('library-research-trap', 'Inspect the marked shelf', 'Several books repeat the same claim without new evidence.', 29, 43),
        spot('library-ledger', 'Read the borrowing ledger', 'The investigator stopped searching when new sources stopped changing the conclusion.', 73, 68),
      ]),
      wall('rumour-board', 'WALL 3 — THE RUMOUR BOARD', art.gallery, [
        spot('m72-rumours', 'Compare the witness clippings', 'Sort claims by what can be verified, who is authoritative, and who benefits.', 51, 46, 'm72', 'module', 35, 35),
        spot('rumour-date', 'Check the dated station record', 'A signed, dated primary record is stronger than a repeated rumour.', 32, 63),
        spot('rumour-source', 'Inspect the anonymous clipping', 'Its author and motive are missing from the printed column.', 77, 44),
      ]),
      wall('locked-suitcase', 'WALL 4 — THE LOCKED SUITCASE', art.firelight, [
        spot('library-case-lock', 'Examine the two-part case lock', 'The case accepts the investigator’s intent and the verified source.', 66, 53, null, 'library-lock', 23, 24),
        spot('m71-box', 'Open the Investigator’s Compass', 'The first Knowledge Box opens after the desk clue and mechanism are solved.', 49, 60, 'm71', 'module', 18, 17),
        spot('m72-box', 'Open The Truth Behind the Evidence', 'The second Knowledge Box opens after the rumour-board clue is solved.', 78, 64, 'm72', 'module', 18, 17),
      ]),
    ],
  },
  {
    id: 'deconstruction',
    name: 'Deconstruction Chamber',
    subtitle: 'ROOM 2 · MODULE 7.3',
    description: 'Reduce the mountain to its load-bearing truths, small steps, and one achievable fifteen-minute win.',
    unlockModules: [3],
    walls: [
      wall('blueprint-wall', 'WALL 1 — THE BLUEPRINT WALL', art.deconstruction, [
        spot('m73-blueprint', 'Inspect the torn blueprint', 'Three fragments reveal the basic truths beneath one large problem.', 43, 62, 'm73', 'module', 30, 25),
        spot('blueprint-ruler', 'Measure the first section', 'A broad base is easier to build on when the first principles are clear.', 22, 72),
      ]),
      wall('broken-machine', 'WALL 2 — THE BROKEN MACHINE', art.firelight, [
        spot('machine-gears', 'Arrange the loose gears', 'Separate the system into smaller parts before trying to repair it.', 53, 56, 'm73', 'module', 30, 28),
        spot('machine-lever', 'Test the brass lever', 'One small test can reveal whether the larger mechanism is connected.', 72, 39),
      ]),
      wall('engineer-notebook', 'WALL 3 — THE ENGINEER’S NOTEBOOK', art.antique, [
        spot('engineer-notes', 'Read the engineer’s notes', 'The Next 10 Feet method asks for the smallest useful next action.', 59, 61, 'm73', 'module', 26, 20),
        spot('notebook-bookmark', 'Open the bookmarked page', 'The page is marked “15 minutes — one visible win”.', 29, 35),
      ]),
      wall('toolbox', 'WALL 4 — THE LOCKED TOOLBOX', art.deconstruction, [
        spot('m73-toolbox', 'Unlock the toolbox', 'The toolbox opens once the fragments are ordered from foundation to summit.', 35, 67, 'm73', 'module', 23, 17),
        spot('toolbox-chisel', 'Take the small chisel', 'A modest tool is enough to begin the next ten feet.', 84, 72, null, 'item'),
      ]),
    ],
  },
  {
    id: 'gallery',
    name: 'Evidence Gallery',
    subtitle: 'ROOM 3 · MODULE 7.4',
    description: 'Connect recurring events, separate signal from noise, and make a cautious prediction from the record.',
    unlockModules: [4],
    walls: [
      wall('connection-board', 'WALL 1 — THE CONNECTION BOARD', art.gallery, [
        spot('m74-connection', 'Connect the repeated reports', 'Look for a meaningful recurring signal rather than a single coincidence.', 49, 43, 'm74', 'module', 34, 30),
        spot('gallery-thread', 'Trace the red thread', 'Three complaints share a delivery delay and the same route.', 70, 56),
      ]),
      wall('noise-wall', 'WALL 2 — THE NOISE WALL', art.library, [
        spot('gallery-noise', 'Sort the one-off reports', 'An isolated event unrelated to the outcome is noise, not a trend.', 65, 36, 'm74', 'module', 24, 21),
        spot('gallery-clippings', 'Review the dated clippings', 'The dates show which incidents repeat and which occur only once.', 31, 62),
      ]),
      wall('signal-wall', 'WALL 3 — THE SIGNAL WALL', art.firelight, [
        spot('gallery-signal', 'Inspect the recurring complaints', 'Repeated complaints after late deliveries form a signal worth addressing.', 52, 61, 'm74', 'module', 28, 22),
        spot('gallery-log', 'Read the service log', 'A log reveals the pattern more clearly than memory.', 77, 37),
      ]),
      wall('prediction-clock', 'WALL 4 — THE PREDICTION CLOCK', art.antique, [
        spot('gallery-clock', 'Set a cautious prediction', 'Use a reliable pattern to prepare for what may happen next.', 82, 27, 'm74', 'module', 16, 23),
        spot('gallery-outcome', 'Compare the forecast with outcomes', 'A prediction is a testable expectation, not certainty.', 49, 62),
      ]),
    ],
  },
  {
    id: 'strategy',
    name: 'Strategy Room',
    subtitle: 'ROOM 4 · MODULE 7.5',
    description: 'Sort competing tasks, compare urgency and consequence, then protect time for meaningful work.',
    unlockModules: [5],
    walls: [
      wall('overloaded-desk', 'WALL 1 — THE OVERLOADED DESK', art.firelight, [
        spot('m75-task-cards', 'Collect the five task cards', 'Five competing tasks are waiting to be sorted before any is started.', 53, 58, 'm75', 'module', 29, 22),
        spot('desk-inbox', 'Inspect the overflowing inbox', 'A full inbox is not the same as a priority list.', 34, 38),
      ]),
      wall('filing-cabinets', 'WALL 2 — THE FILING CABINETS', art.antique, [
        spot('m75-categories', 'Categorise the task cards', 'Group similar work so its impact and dependencies are easier to compare.', 69, 49, 'm75', 'module', 24, 30),
        spot('cabinet-labels', 'Read the cabinet labels', 'Categories help organise tasks; they do not decide urgency by themselves.', 26, 57),
      ]),
      wall('priority-scale', 'WALL 3 — THE PRIORITY SCALE', art.gallery, [
        spot('m75-priority', 'Weigh Must, Should, and Could', 'Choose according to consequence and urgency, not the loudest request.', 51, 54, 'm75', 'module', 31, 25),
        spot('scale-weight', 'Inspect the brass weight', 'The cost of not acting belongs on the scale too.', 80, 68),
      ]),
      wall('two-minute-challenge', 'WALL 4 — THE TWO-MINUTE CHALLENGE', art.library, [
        spot('m75-two-minute', 'Open the two-minute ledger', 'Capture the Cost of No and identify tasks that can be finished quickly.', 48, 67, 'm75', 'module', 23, 20),
        spot('strategy-timer', 'Wind the small timer', 'A short timebox turns a vague intention into a manageable action.', 76, 29),
      ]),
    ],
  },
  {
    id: 'saboteur',
    name: 'Saboteur’s Study',
    subtitle: 'ROOM 5 · MODULE 7.6',
    description: 'Reverse the plan: imagine failure, expose weak points, and build practical safeguards.',
    unlockModules: [6],
    walls: [
      wall('failure-chessboard', 'WALL 1 — THE CHESSBOARD OF FAILURE', art.saboteurReference, [
        spot('m76-chess', 'Inspect the failure-trap chessboard', 'Choose the moves that would guarantee the plan fails.', 50, 63, 'm76', 'module', 30, 20),
        spot('chess-king', 'Examine the fallen king', 'The king fell after the plan ignored feedback and skipped testing.', 57, 34),
      ]),
      wall('mirror-criticism', 'WALL 2 — THE MIRROR OF CRITICISM', art.saboteur, [
        spot('m76-mirror', 'Take the critic’s view', 'Ask what a thoughtful critic would identify as the weakest assumption.', 46, 37, 'm76', 'module', 22, 30),
        spot('mirror-note', 'Read the mirror inscription', 'A weakness named early can become a risk that is managed.', 82, 20),
      ]),
      wall('saboteur-letter', 'WALL 3 — THE SABOTEUR’S LETTER', art.library, [
        spot('m76-letter', 'Decode the saboteur’s letter', 'Each failure action has a practical opposite that can prevent it.', 55, 62, 'm76', 'module', 28, 20),
        spot('letter-seal', 'Inspect the broken seal', 'The writer lists ignored users, untested ideas, and unmanaged risk.', 33, 38),
      ]),
      wall('saboteur-case', 'WALL 4 — THE SABOTEUR’S SUITCASE', art.firelight, [
        spot('m76-case', 'Solve the inversion lock', 'Turn the most serious failure traps into specific preventive measures.', 63, 54, 'm76', 'module', 24, 21),
        spot('case-tag', 'Read the luggage tag', 'The final note says: “Plan for what could go wrong before it does.”', 40, 69),
      ]),
    ],
  },
  {
    id: 'execution',
    name: 'Execution Chamber',
    subtitle: 'ROOM 6 · MODULE 7.7',
    description: 'Turn analysis into a small experiment, compare expected and actual results, and update your next move.',
    unlockModules: [7],
    walls: [
      wall('theory-desk', 'WALL 1 — THE THEORY DESK', art.antique, [
        spot('m77-next-step', 'Choose the next action', 'Select a small move that can produce real-world evidence.', 51, 64, 'm77', 'module', 28, 20),
        spot('theory-paper', 'Read the working theory', 'A theory is a guide for action, not a substitute for action.', 32, 49),
      ]),
      wall('experiment-station', 'WALL 2 — THE EXPERIMENT STATION', art.library, [
        spot('m77-experiment', 'Design a small experiment', 'A low-risk test can reveal what analysis alone cannot know.', 69, 58, 'm77', 'module', 25, 23),
        spot('experiment-glass', 'Inspect the sample jar', 'Record what you expect before observing what actually happens.', 31, 43),
      ]),
      wall('feedback-journal', 'WALL 3 — THE FEEDBACK JOURNAL', art.gallery, [
        spot('m77-feedback', 'Compare expected and actual results', 'Feedback replaces guesses with evidence for your next decision.', 52, 43, 'm77', 'module', 33, 30),
        spot('journal-bookmark', 'Open the bookmarked lesson', 'The next analysis should change when the evidence changes.', 78, 62),
      ]),
      wall('final-clock', 'WALL 4 — THE FINAL CLOCK', art.firelight, [
        spot('m77-cycle', 'Arrange the decision cycle', 'Analyse, Act, Get Feedback, then Update Analysis.', 61, 58, 'm77', 'module', 24, 24),
        spot('execution-hourglass', 'Turn the hourglass', 'A faster feedback loop makes the next decision more informed.', 24, 51),
      ]),
    ],
  },
  {
    id: 'vault',
    name: 'Final Vault',
    subtitle: 'THE SEVEN PIECES OF THE MISSING TRUTH',
    description: 'Assemble the seven case fragments in the order of the investigator’s final method.',
    unlockModules: [1, 2, 3, 4, 5, 6, 7],
    walls: [
      wall('vault-door', 'WALL 1 — THE SEALED VAULT DOOR', art.firelight, [
        spot('vault-lock', 'Examine the seven-part vault lock', 'Each completed learning topic contributes one case fragment.', 60, 53, null, 'final-vault', 25, 24),
        spot('vault-keyhole', 'Inspect the keyhole', 'The investigator left no master key; the sequence itself is the key.', 80, 43),
      ]),
      wall('vault-archive', 'WALL 2 — THE ARCHIVE', art.gallery, [
        spot('vault-fragments', 'Review the case fragments', 'Arrange the recovered fragments from intent to action and learning.', 53, 43, null, 'final-vault', 33, 25),
        spot('vault-ledger', 'Read the final ledger', 'The ledger confirms that evidence must lead to a next step.', 27, 62),
      ]),
      wall('vault-portrait', 'WALL 3 — THE LAST PORTRAIT', art.library, [
        spot('vault-portrait-note', 'Examine the final portrait', 'A note is hidden behind the investigator’s signature.', 54, 28),
        spot('vault-cipher', 'Decode the final inscription', 'The seven verbs are the combination.', 44, 60, null, 'final-vault'),
      ]),
      wall('vault-revelation', 'WALL 4 — THE MISSING TRUTH', art.antique, [
        spot('vault-revelation', 'Reveal the investigator’s final truth', 'Unlock the vault after collecting and assembling all seven fragments.', 50, 60, null, 'final-vault', 27, 24),
        spot('vault-exit', 'Return to the mansion', 'Your case record remains saved when you leave the vault.', 82, 72, null, 'return-library'),
      ]),
    ],
  },
];

export const getWorldRoom = (roomId) => worldRooms.find((room) => room.id === roomId) || worldRooms[0];
export const AVAILABLE_BACKGROUND_FILES = Object.values(art);
