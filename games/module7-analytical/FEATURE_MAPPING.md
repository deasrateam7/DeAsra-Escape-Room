# Module 3 → Module 7 feature mapping

## Inspected projects and supplied images

- Original Module 3: [`../module-3-source/M3-personal cashflow/`](../module-3-source/M3-personal%20cashflow/)
- Existing Module 7 workspace: this folder.
- Existing Module 7 extension used as the adaptation source: [`../M3-personal cashflow/js/module7/`](../M3-personal%20cashflow/js/module7/)
- All seven supplied backgrounds were found and copied without renaming to [`assets/images/module7/`](./assets/images/module7/).

| Supplied image | Module 7 wall |
|---|---|
| `assets/images/module7/study_wall1.jpg` | Wall 1 — The Compass |
| `assets/images/module7/study_wall2.jpg` | Wall 2 — The Truth |
| `assets/images/module7/study_wall3.jpg` | Wall 3 — The Mountain |
| `assets/images/module7/study_wall4.jpg` | Wall 4 — The Pattern Wall |
| `assets/images/module7/chamber_wall1.png` | Wall 5 — The Priority Table |
| `assets/images/module7/chamber_wall2.jpg` | Wall 6 — The Saboteur's Desk |
| `assets/images/module7/chamber_wall3.png` | Wall 7 — The Final Move |

## Feature mapping

| Module 3 feature | Original source | Module 7 implementation |
|---|---|---|
| Room navigation | [`js/vintageRoomEngine.js`](../module-3-source/M3-personal%20cashflow/js/vintageRoomEngine.js), [`js/roomController.js`](../module-3-source/M3-personal%20cashflow/js/roomController.js) | [`js/vintageRoomEngine.js`](./js/vintageRoomEngine.js) remains the navigation engine; [`js/module7/module7Engine.js`](./js/module7/module7Engine.js) maps its transitions across one seven-wall Blackwood Manor environment. |
| Wall rotation and wall dots | [`js/vintageRoomEngine.js`](../module-3-source/M3-personal%20cashflow/js/vintageRoomEngine.js), `index.html` | Original animated wall-turn engine retained and configured for seven walls, seven direct-selection indicators, and wraparound navigation. |
| Hint system | [`js/profileReport.js`](../module-3-source/M3-personal%20cashflow/js/profileReport.js) | [`js/profileReport.js`](./js/profileReport.js) uses the original HUD/modal and cycling behavior with the contextual hints in `MODULE7_DATA`. |
| Interactive map | [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js), `index.html`, `css/modals.css` | [`js/app.js`](./js/app.js) reuses the map modal and presents all seven wall destinations, current location, and discovery/completion status. |
| Inventory / satchel | [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js), [`js/state.js`](../module-3-source/M3-personal%20cashflow/js/state.js) | Original inventory renderer and state manager; awarded Case Seals are stored as inventory items. |
| XP and rewards | [`js/state.js`](../module-3-source/M3-personal%20cashflow/js/state.js), [`js/roomController.js`](../module-3-source/M3-personal%20cashflow/js/roomController.js) | Original `GameState` reward methods; Module 7 awards XP once per solved puzzle/seal and reuses badge rewards. |
| Player profile | [`js/profileReport.js`](../module-3-source/M3-personal%20cashflow/js/profileReport.js), [`js/state.js`](../module-3-source/M3-personal%20cashflow/js/state.js) | Original profile and badge renderer, with Blackwood investigator defaults. |
| HUD | [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js), `index.html`, `css/hud.css` | Original HUD updates XP, inventory count, objective, wall name, audio, map, hints, and settings; Module 7 supplies its own objective and wall labels. |
| Knowledge Box / Archive | [`js/roomController.js`](../module-3-source/M3-personal%20cashflow/js/roomController.js), [`js/learningData.js`](../module-3-source/M3-personal%20cashflow/js/learningData.js) | Original modal/reward and state patterns are retained. The existing Module 7 extension supplies seven case-specific archives and curriculum. |
| Puzzle system | [`js/puzzles.js`](../module-3-source/M3-personal%20cashflow/js/puzzles.js), [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js) | The original `PuzzleManager` is copied and loaded. Module 7 uses the already-existing case-specific interactive puzzles in [`js/module7/module7Engine.js`](./js/module7/module7Engine.js), routed through the original `app.openModal`/`closeModal` helpers. |
| Badge system | [`js/state.js`](../module-3-source/M3-personal%20cashflow/js/state.js), [`js/profileReport.js`](../module-3-source/M3-personal%20cashflow/js/profileReport.js) | Original badge storage, unlock guard, XP reward, and profile display; Module 7 badges track clue discovery, archives, the seven-wall tour, investigation puzzles, and final completion. |
| Progress tracking | [`js/state.js`](../module-3-source/M3-personal%20cashflow/js/state.js), [`js/roomController.js`](../module-3-source/M3-personal%20cashflow/js/roomController.js) | Original persistence model plus [`js/module7/module7State.js`](./js/module7/module7State.js) for visited walls, nested evidence, clues, puzzles, video or written lesson review, activities, assessments, seals, and final completion. |
| Audio system | [`js/audio.js`](../module-3-source/M3-personal%20cashflow/js/audio.js), [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js) | Original procedural Web Audio effects and HUD toggle; mute preference is now persisted. |
| Modal system | [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js), `css/modals.css` | Original modal open/close routing and styling; Module 7 investigation modals use those helpers. |
| Persistence / LocalStorage | [`js/state.js`](../module-3-source/M3-personal%20cashflow/js/state.js) | Module 3's constructor reset and session-only save behavior were not suitable for this request. The Module 7 copy now loads and saves local/session storage under Blackwood-specific keys, without changing Module 3. |
| Animated transitions | [`js/vintageRoomEngine.js`](../module-3-source/M3-personal%20cashflow/js/vintageRoomEngine.js), `css/animations.css` | Original animated wall turns, keyboard/swipe navigation, and sound effects retained. Module 7 adds returnable nested evidence scenes and a final-exit gate after all seven seals. |
| Learning content / assessments | [`js/learningData.js`](../module-3-source/M3-personal%20cashflow/js/learningData.js) | Existing Module 7 lessons, activities, and answer-validated assessments are in `js/module7/module7Data.js` and `module7Engine.js`. The Module 3 Knowledge Box reward function itself labels its video/quiz flow “NO VIDEO/QUIZ” and marks a claimed quiz as 100%; it does not provide an actual video player or quiz flow to copy. |
| Landing, avatar selection, and registration | [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js), `index.html` | Original markup and handlers remain in the copied runtime; Module 7 starts directly in the investigation and uses a detective profile. |
| Professor Vance dialogue / typewriter | [`js/dialogues.js`](../module-3-source/M3-personal%20cashflow/js/dialogues.js), [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js) | Original dialogue engine and content remain available; the direct Module 7 path skips the Module 3 lobby dialogue. |
| Nested environments | [`js/roomController.js`](../module-3-source/M3-personal%20cashflow/js/roomController.js), [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js) | Module 7 opens returnable concealed-evidence scenes from each wall; wall context is preserved, and evidence is collected into the persistent satchel. The final manor exit remains gated on all seven seals. |
| Financial counters, ATM, receipts, and budget terminal | [`js/puzzles.js`](../module-3-source/M3-personal%20cashflow/js/puzzles.js), [`js/app.js`](../module-3-source/M3-personal%20cashflow/js/app.js) | Original interactions are retained in the copied PuzzleManager/source markup; they are hidden while the Module 7 room mode is active. |
| Scratch card, keypad, suitcase, clock, painting, safe handles, and locker | [`js/puzzles.js`](../module-3-source/M3-personal%20cashflow/js/puzzles.js) | Original puzzle implementations are retained; Module 7 hotspots use its existing investigation-specific puzzle sequence instead. |
| Learning report and printable certificate | [`js/profileReport.js`](../module-3-source/M3-personal%20cashflow/js/profileReport.js), `index.html` | Original report modal/print flow; Module 7 report totals reflect seven investigations and Knowledge Archives. |
| Experimental 3D renderer | [`js/engine3d.js`](../module-3-source/M3-personal%20cashflow/js/engine3d.js) | Source file copied, but it is not loaded by Module 3's original `index.html` and is not activated in Module 7. |

## Files copied and adapted

**Copied from the inspected Module 3 source:** root `index.html`; `css/animations.css`, `hud.css`, `modals.css`, `rooms.css`, and `style.css`; `js/audio.js`, `dialogues.js`, `engine3d.js`, `learningData.js`, `puzzles.js`, and `vintageRoomEngine.js`; and the original static assets except the empty `map_icon.png`.

**Integrated/adapted for Module 7:** `js/app.js`, `js/state.js`, `js/roomController.js`, and `js/profileReport.js`; the existing `js/module7/module7Data.js`, `module7Engine.js`, `module7State.js`, and `css/module7.css`; the seven supplied images; and the root `index.html`.

## Known blocker and verification boundary

No authorized video recordings were found in either inspected project. When a recording is mapped through `knowledgeBox.videoUrl`, the Knowledge Archive still requires the video to play through to the end. When no recording is configured, the archive provides a written lesson and a review action instead; the investigation's existing activity or assessment requirements remain in force before its Case Seal can be claimed. Module 3's own source does not contain a functioning video/quiz flow to reuse.
