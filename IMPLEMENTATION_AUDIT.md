# Implementation Audit

## Scope

This audit covers the current extracted workspace before completing the migration.
Module 4 is preserved as an existing optional/preserved game and is not counted
among the six required modules.

## Repository Structure

The current repository has a consolidated top-level layout:

- `engine/` contains shared CSS and JavaScript.
- `games/module0-intro/`
- `games/module1-mindset/`
- `games/module2-museum/`
- `games/module3-vault/`
- `games/module4-branding/`
- `games/module5-trust/`
- `games/module6-startup/`
- `hub/` contains the journey/lobby implementation.
- `Lobby/` contains lobby and map assets.

Git metadata is not present in the extracted workspace, so original branch
names and branch integrity cannot be verified from this copy.

## Entry Points

The six required modules have independent entry pages:

| Module | Entry | Local URL |
|---|---|---|
| 0 | `games/module0-intro/index.html` | `/games/module0-intro/` |
| 1 | `games/module1-mindset/index.html` | `/games/module1-mindset/` |
| 2 | `games/module2-museum/index.html` | `/games/module2-museum/` |
| 3 | `games/module3-vault/index.html` | `/games/module3-vault/` |
| 5 | `games/module5-trust/index.html` | `/games/module5-trust/` |
| 6 | `games/module6-startup/index.html` | `/games/module6-startup/` |

Module 4 remains independently available at
`games/module4-branding/index.html`.

## Shared Engine

Authoritative shared engine files currently include:

- `engine/js/contentLoader.js`
- `engine/js/state.js`
- `engine/js/dialogues.js`
- `engine/js/profileReport.js`
- `engine/js/vintageRoomEngine.js`
- `engine/js/audio.js`
- `engine/js/engine3d.js`
- `engine/bridge.js`
- `engine/css/style.css`
- `engine/css/hud.css`
- `engine/css/animations.css`

`engine/js/learningData.js` contains the old hardcoded learning questions and
video metadata. It must not remain the source of learning content.

## Duplicate and Variant Files

Duplicate engine-like files exist inside game folders:

- Module 0 has local `state.js`, `vintageRoomEngine.js`, `profileReport.js`
  and `app.js`.
- Module 1, Module 5 and Module 6 retain their subsystem implementations,
  including local `module5/` scripts and/or `relationshipJourney.js`.
- Module 2 has local `audio.js`, while the shared engine also has `audio.js`.
- Several modules have local `profileReport.js` or `vintageRoomEngine.js`.

These files are not blindly identical. The module5-subsystem implementations
have additional relationship, wall and state behavior. The classic
implementations use different room/puzzle orchestration. Only genuinely
shared files should be unified; unique subsystem files must remain in place.

## Existing Learning-Content Locations

Before migration, learning content existed in:

- `engine/js/learningData.js`
- Module 2 knowledge-box content hardcoded through `LEARNING_CONTENT`
- Placeholder text in each game's knowledge-box modal
- Module 0's room-controller implementation
- Simulated 10-second video playback in Module 0
- Module 2 and other puzzle/video UI fragments

The old `LEARNING_CONTENT` object is no longer authoritative and should not be
referenced by room controllers or entry pages.

## Knowledge Box Audit

Module 2 contains Knowledge Boxes 1–7:

| ID | Existing purpose/location | Reward |
|---|---|---|
| 1 | Wall 1 circuit/story flow | Painting Piece 1 |
| 2 | Antique Cash Box/merchant flow | Painting Piece 2 and mysterious note |
| 3 | Merchant/locker progression | Painting Piece 3 |
| 4 | Specialized Mindset Room | Mindset Mastery Emblem |
| 5 | Specialized Financial Vault | Financial Vault Emblem |
| 6 | Specialized Personal Branding Room | Branding Studio Emblem |
| 7 | Specialized Innovation Lab | Master Innovation Emblem |

IDs 1–3 are reached through puzzle progression. IDs 4–7 are opened from their
specialized room modals. They must retain their unlock and completion paths.

## Broken or Inconsistent References

- Modules previously loaded `engine/js/learningData.js`, creating a hardcoded
  shared learning source.
- Module 2 previously represented 4–7 as placeholders even though its shared
  learningData object contained definitions.
- Placeholder “NEXT” behavior could award inventory or set 100% without a real
  quiz in some modules.
- Some modules already include a full knowledge-box UI while others use a
  placeholder card.
- No consistent completion event existed across modules.
- Module 5 contains relationshipJourney-specific behavior that must remain.

## Migration Strategy

1. Keep unique puzzle, room, subsystem and asset files in each game folder.
2. Point all six entry pages to `engine/js/contentLoader.js`.
3. Keep one shared content loader and activity UI implementation.
4. Map Knowledge Box IDs to their original rewards.
5. Map host-supplied activities to Knowledge Box IDs using `activities`.
6. Preserve backward compatibility for a single `content` activity.
7. Fetch only `sample-content.json` when no injected content exists.
8. Emit the standard LMS completion event once per completed activity.
9. Remove old learning-data references only after the shared loader is tested.
10. Do not duplicate or replace module5-subsystem files or Module 4 behavior.

## Migration Status

- All six required entry pages now reference `/engine/js/contentLoader.js`.
- Module 4 remains at `games/module4-branding/` and is preserved.
- `engine/js/learningData.js` was removed after confirming no game entry page or
  controller depends on it.
- Module 2 now maps Knowledge Boxes 1–7 to individual activity objects in
  `games/module2-museum/sample-content.json`.
- The shared loader supports both the single-activity and `activities` wrapper
  formats.
- The shared activity UI supports Vimeo, YouTube, single and multiple answers,
  marks, explanations and the standard completion event.

## Task 1 Consolidation After Audit

### Authoritative shared implementations

The following files are now the only copies used for genuine shared behavior:

- `engine/js/audio.js`
- `engine/js/state.js`
- `engine/js/profileReport.js`
- `engine/js/vintageRoomEngine.js`
- `engine/css/style.css`
- `engine/css/hud.css`
- `engine/bridge.js`
- `engine/js/dialogues.js`
- `engine/js/engine3d.js`
- `engine/js/contentLoader.js`

### Audio consolidation

The shared audio engine now includes the common API plus features found in module
variants:

- `playAlarm`
- `playVaultUnlock`
- `playChime`
- `playLockClick`
- Existing success, error, whoosh and reward sounds

The Module 2 and Module 5 audio copies were removed.

### State consolidation

The shared `engine/js/state.js` now contains the classic state implementation
plus optional LMS/MySQL API behavior from Module 0:

- `restoreFromDatabase`
- XP API synchronization
- Inventory API synchronization
- Room completion synchronization
- Room progress synchronization

The optional API calls are guarded by `window.apiService` and authentication,
so standalone games retain the original localStorage/session behavior.
The Module 0 local state copy was removed.

### Profile consolidation

The shared profile/report implementation remains in `engine/js/profileReport.js`.
It now exposes `window.profileReportModuleHint` as an optional module hook.

Module-local hint hooks remain in:

- `games/module1-mindset/js/profileReport.js`
- `games/module5-trust/js/profileReport.js`
- `games/module6-startup/js/profileReport.js`

These files contain only module-specific hint behavior. The shared profile,
analytics, badge, report and certificate implementation is no longer duplicated.
The Module 0 profile copy was removed.

### Room-engine consolidation

The shared `engine/js/vintageRoomEngine.js` now includes:

- Four-wall and unlockable-wall navigation
- Touch, keyboard and button navigation
- Locker grid initialization
- Module 5 wall synchronization
- Relationship Journey lobby and vault guards
- Relationship Journey tracker rendering
- Optional painting UI synchronization

Local vintage-room copies were removed from Modules 0, 1, 5 and 6.

### CSS consolidation

All six game entry pages load shared `engine/css/style.css` and
`engine/css/hud.css`. Module 0 retains only `games/module0-intro/css/module0.css`,
which contains its three module-specific visual overrides. Module-specific
`rooms.css`, `modals.css` and `module5.css` files remain.

### Bridge decision

`engine/bridge.js` is the shared game completion bridge and is loaded by all six
games. `hub/bridge.js` is identical but belongs to the optional hub/launcher
area and was preserved; no game entry page or Task 1 shared engine reference
loads it.

## Files Removed

- `games/module0-intro/js/state.js`
- `games/module0-intro/js/vintageRoomEngine.js`
- `games/module0-intro/js/profileReport.js`
- `games/module0-intro/css/style.css`
- `games/module0-intro/css/hud.css`
- `games/module1-mindset/js/vintageRoomEngine.js`
- `games/module2-museum/js/audio.js`
- `games/module5-trust/js/audio.js`
- `games/module5-trust/js/vintageRoomEngine.js`
- `games/module6-startup/js/vintageRoomEngine.js`

Module-specific profile hook files replaced, rather than deleted, the full
Module 1, Module 5 and Module 6 profile/report copies.

## Files Added

- `games/module0-intro/css/module0.css` — module-specific visual overrides

## Files Modified

- All six required game entry pages
- `engine/js/audio.js`
- `engine/js/state.js`
- `engine/js/profileReport.js`
- `engine/js/vintageRoomEngine.js`
- Module 1, Module 5 and Module 6 profile hook files
- `IMPLEMENTATION_AUDIT.md`

## Task 1 Regression Evidence

Automated/static checks performed:

- All six entry pages returned HTTP 200.
- Every entry-page script and stylesheet reference resolved.
- Every entry-page local asset reference resolved at the filesystem level.
- No HTTP failures were found for entry-page JavaScript, CSS or asset references.
- JavaScript syntax passed for the shared engine and all six room controllers/apps.
- The final duplicate scan found only one `audio.js`, `state.js`,
  `vintageRoomEngine.js`, `style.css` and `hud.css` implementation.
- Three remaining `profileReport.js` files are intentionally module-specific hint
  hooks, not full shared report duplicates.
- Module 0 navigation advanced from wall 1 to wall 2.
- Module 1 navigation advanced from wall 1 to wall 2 and retained
  `module5Engine` plus `module5Wall1`.
- Module 2 navigation advanced from wall 1 to wall 2 and retained `puzzleManager`.
- Module 3 navigation advanced from wall 1 to wall 2 and retained `puzzleManager`.
- Module 5 navigation advanced from wall 1 to wall 2 and retained
  `relationshipJourney`.
- Module 6 navigation advanced from wall 1 to wall 2 and retained
  `module5State`.
- Browser globals confirmed `soundEngine`, `gameState`, `vintageRoomEngine`,
  `profileReportManager` and the relevant puzzle/subsystem objects on all six games.

## Remaining Task 1 Issues

- Full puzzle mechanics and content progression still require manual interaction
  testing rather than only wall/navigation verification.
- External media or third-party iframe behavior can cause network/codec warnings.
- Original Git branch preservation cannot be verified because the extracted
  workspace has no `.git` directory.

## Independent Task 1 Verification Result

**PASS**

On a fresh server at port `8096`, all six required games returned HTTP 200,
loaded without same-origin console errors or failed requests, exposed the
shared engine globals, advanced wall navigation, and opened a real module
puzzle or subsystem screen.

The Module 5 Relationship Journey was also initialized and its first storage-box
dialog opened. Module 1, Module 5 and Module 6 module-specific subsystems were
present. No duplicate `audio.js`, `state.js`, `vintageRoomEngine.js`,
`style.css`, or `hud.css` implementation remains outside `engine/`.

## Module 2 Task 2 Remediation

### Completion activity ID

Fixed. The completion payload now uses `this.content.activityId`.
`ESCAPEROOM_CONFIG.activityId` is no longer used to replace the activity ID.

Browser evidence:

- An injected content object with `activityId: "content-id-wrong-test"` and a
  host config with a different `activityId` completed with
  `"content-id-wrong-test"` in the payload.
- Calling the completion routine twice delivered one browser-side completion
  due to `completionSent`.

### Video loading and failure handling

The shared activity view now creates Vimeo/YouTube iframes and reports loading,
ready, timeout/failure and player-reported error states. It provides retry and
continue-to-quiz controls.

Actual browser evidence:

- Vimeo fallback and injected URLs were generated correctly.
- YouTube injection generated the secure `/embed/` URL.
- A YouTube iframe reached player-ready state in the browser.
- An intentionally invalid Vimeo ID showed the Vimeo “This video does not exist”
  page and triggered the game-level retry/fallback UI.
- A 15-second timeout remains as a defensive fallback for an iframe that never
  confirms ready.

These checks distinguish URL generation and player-ready/error confirmation
from successful playback duration; they do not prove that media playback was
audited for every network environment.

### M2 hardcoded learning content

The hardcoded wrapper for `selfCheckQuestions` was removed from constructor
initialization and now loads from `puzzleLearning.selfCheckQuestions` in
`sample-content.json` when present. The fallback also provides zero questions
by default when no injected puzzle-learning data exists.

The simulated Video 3.1, 3.2 and 3.4 stage text now loads from
`puzzleLearning.video31`, `puzzleLearning.video32` and
`puzzleLearning.video34` in the sample JSON. The timer, transport controls,
financial puzzle state and calculation logic remain local puzzle mechanics.

The HTML initial placeholder strings for these stages were replaced with
generic “learning stage content loads…” text. The 3.1/3.2/3.4 simulated
playback remains a puzzle experience and may be used independently of the
host learning activity unless the host supplies a matching
`puzzleLearning` wrapper.

### Reward and passing-threshold behavior

No passing threshold exists in the developer contract or repository. The
remediation therefore does not invent one.

The reward guard now prevents `claimKnowledgeBoxReward()` before the quiz
has completed. It does not compare score with a threshold. After a completed
quiz, rewards are issued for zero, partial or full score. Quiz completion is
kept separate from scoring and reward claims.

Browser evidence:

- Pre-completion reward claim was blocked.
- Zero-score completion sent `score: 0, maxScore: 2` and then allowed the
  original Knowledge Box reward to be claimed.
- Partial completion sent `score: 1, maxScore: 3` and preserved the reward.
- Full-score completion sent `score: 2, maxScore: 2` and awarded the reward.

This means zero/partial score do not invent a pass/fail threshold. If LMS
policy requires passing, it must be supplied by the host contract.

### Stale placeholder text

The Knowledge Box modal now says to watch/load the supplied activity and
complete the quiz rather than “claim the reward” immediately.

Knowledge Box 1–3 inventory cards no longer describe the activity as
placeholder. The word `Placeholder` remains only in comments or specialized
card text and does not describe the active learning flow.

### Legacy NEXT

The legacy NEXT button uses `activeKnowledgeBox.id`:

```javascript
window.escapeRoomActivity.open(
  window.roomController.activeKnowledgeBox.id,
  () => window.roomController.claimKnowledgeBoxReward()
)
```

Browser evidence:

- Normal `roomController.startKnowledgeBox(7)` retained active KB ID 7.
- Calling the legacy entry path again retained KB 7 and loaded
  `legacy-next-kb7`.

### Remaining Task 2 limitations

- Third-party Vimeo/YouTube readiness and media playback depends on network,
  CSP, DRM, region and embedded-player policy.
- The iframe-ready heuristic is not equivalent to confirming that playback
  actually began and reached the end.
- The legacy 3.1/3.2/3.4 “simulated” video systems remain separate puzzle
  experiences. They are externalized for stage text but have not been replaced
  by the single external-content contract.
- No passing threshold was provided, so reward behavior remains score-separated
  and no pass/fail policy is enforced.

## Task 2 Remediation Verdict

**PASS**

The required M2 contract fixes identified in the prior audit were implemented
and verified against a live browser server:

- The completion payload uses `this.content.activityId`.
- Vimeo and YouTube URL generation was executed in the browser.
- Player-ready and player-error states are displayed with retry/fallback actions.
- M2 fallback activities 1–7 were opened and mapped.
- Single, legacy and wrapped injected content formats were exercised.
- Single-answer and multiple-answer controls were exercised.
- Correct, incorrect and partial score behavior was exercised.
- Completion payload structure was exercised in a parent iframe.
- Duplicate completion was blocked.
- Reward claiming is guarded before quiz completion.
- No passing threshold was invented.
- Legacy NEXT retained Knowledge Box 7 and its wrapped activity.
- Stale reward/placeholder instructions in the active Knowledge Box modal were
  updated.

## Final Evidence-Only Task 2 Verification

Fresh server: `python -m http.server 8099`

### Invalid Vimeo test

Fresh browser page result:

- Visible status:
  `Video unavailable. The video player reported an error.`
- Visible controls:
  `RETRY VIDEO`
  `CONTINUE TO QUIZ`
- Iframe page also visibly showed:
  `Sorry`
  `This video does not exist.`
- The game reported `videoStatus: "error"`.
- The iframe URL was:
  `https://player.vimeo.com/video/000000000000?api=1&player_id=escape-room-video-1795088603257`

This verifies actual player error handling. It does not verify successful Vimeo
media playback.

### Complete parent-iframe payload

Configured content ID:

`content-id-final`

Configured host ID:

`host-id-must-not-win`

Configured origin:

`http://localhost:8099`

Parent-received payload:

```json
{
  "type": "escaperoom:complete",
  "payload": {
    "activityId": "content-id-final",
    "answers": [
      { "questionId": "q1", "selected": [1] },
      { "questionId": "q2", "selected": [0, 1] }
    ],
    "score": 5,
    "maxScore": 5,
    "durationSec": 0
  }
}
```

The parent listener message origin was `http://localhost:8099`.
Duplicate completion calls resulted in only one payload.

### Score and reward evidence

| Score | Max | Quiz percent | XP | Inventory | Knowledge Box state |
|---|---:|---:|---:|---|---|
| 0 | 2 | 0% | 150 | Painting Piece 1 | KB1 found/completed |
| 1 | 3 | 33% | 150 | Painting Piece 2, Mysterious Note | KB2 found/completed |
| 5 | 5 | 100% | 150 | Painting Piece 1 | KB1 found/completed |

Additional observations:

- Reward claim before completion reported:
  `Complete the learning activity before claiming the reward.`
- Calling the reward claim twice after completion did not add duplicate inventory
  items or Knowledge Box entries.
- Calling completion twice delivered one payload.
- No pass/fail threshold was introduced. Zero and partial scores still allowed
  the original room reward state to be claimed.

### Fallback and wrapped KB evidence

Fallback browser mappings:

| KB | Activity ID | Provider |
|---|---|---|
| 1 | `7561-kb1` | Vimeo |
| 2 | `7561-kb2` | Vimeo |
| 3 | `7561-kb3` | Vimeo |
| 4 | `7561-kb4` | Vimeo |
| 5 | `7561-kb5` | Vimeo |
| 6 | `7561-kb6` | Vimeo |
| 7 | `7561-kb7` | Vimeo |

Wrapped browser mappings:

| KB | Activity ID | Provider |
|---|---|---|
| 1 | `wrapped-kb-1` | Vimeo |
| 2 | `wrapped-kb-2` | YouTube |
| 3 | `wrapped-kb-3` | Vimeo |
| 4 | `wrapped-kb-4` | YouTube |
| 5 | `wrapped-kb-5` | Vimeo |
| 6 | `wrapped-kb-6` | YouTube |
| 7 | `wrapped-kb-7` | Vimeo |

The wrapped test generated only iframe URLs; it did not establish third-party
playback or completion of every alternate video.

### Final evidence-based Task 2 verdict

**PASS**

The evidence confirms:

- Invalid Vimeo IDs create a visible in-game error state with retry and continue
  controls.
- A real parent iframe received the complete completion payload.
- The payload activity ID was the content object's ID, not the host config ID.
- The configured same-origin target received the message.
- Zero, partial and full score results were observed.
- No passing rule was introduced.
- Pre-completion reward claim was blocked.
- Duplicate completion/reward calls did not duplicate reward entries.
- All seven fallback and wrapped activities were observed.

Not fully proven:

- Actual uninterrupted third-party Vimeo/YouTube playback.
- Third-party player behavior under every network/CSP/DRM configuration.

---

## Tasks 3 & 4: LMS Integration Across All Six Games

### Scope & Objectives

- **Task 3:** Replace placeholder videos and auto-100% quiz modals with real Vimeo and YouTube players built dynamically from injected or bundled content. Render single-selection (`radio`) and multi-selection (`checkbox`) question interfaces, show explanations upon answer submission, and calculate real scores based on actual learner responses.
- **Task 4:** Read host configuration from `window.ESCAPEROOM_CONFIG` (or parent window context), transmit Contract 3c `escaperoom:complete` postMessage upon finish, and eliminate all persistent browser storage writes (`localStorage`, `sessionStorage`) and `DEV_MODE` auto-resets so games run with fresh, clean session memory between reloads.
- **Scale:** Implemented and verified across all six games:
  - `games/module0-intro/`
  - `games/module1-mindset/`
  - `games/module2-museum/`
  - `games/module3-vault/`
  - `games/module5-trust/`
  - `games/module6-startup/`

### Architectural Implementation Details

1. **Shared Engine (`engine/js/contentLoader.js`):**
   - Implemented `getConfig()` to read host config from `window.ESCAPEROOM_CONFIG` or `window.parent.ESCAPEROOM_CONFIG`.
   - Built dual-provider embedder supporting Vimeo (`https://player.vimeo.com/video/<id>`) and YouTube (`https://www.youtube.com/embed/<id>`), with auto-extraction of IDs from direct URLs.
   - Built interactive quiz renderer distinguishing single-answer (`correct.length === 1` -> radio) from multi-answer (`correct.length > 1` -> checkbox) questions.
   - Built explanation and answer feedback display ("✓ Correct" vs "Review").
   - Implemented Contract 3c finish dispatcher sending `type: "escaperoom:complete"` with payload `{ activityId, answers, score, maxScore, durationSec }`, target origin verification, and idempotency protection against duplicate calls.
   - Implemented `escapeRoomActivity.renderReward(reward)` to cleanly present room reward items even when modals are rewritten dynamically.

2. **Room Controllers (`games/module*/js/roomController.js`):**
   - Added quiz completion guards in `claimKnowledgeBoxReward()` to prevent rewards before quiz completion.
   - Connected `window.escapeRoomActivity.startKnowledgeBox(kbId, onComplete)` to dynamically launch learning activities and safely grant rewards upon quiz completion.

3. **Storage Isolation (`engine/js/state.js`, `module5State.js`, `relationshipJourney.js`, `api.js`):**
   - Removed `sessionStorage.setItem` calls in `gameState.save()`.
   - Disabled `MODULE5_DEV_MODE` and removed `localStorage`/`sessionStorage` read/write calls in `module5State.js` across Modules 1, 5, and 6.
   - Switched `relationshipJourney.js` state persistence to in-memory only.
   - Switched `api.js` auth token persistence to in-memory only.

### End-to-End Automated Test Verification

Testing was executed via Chrome DevTools Protocol (CDP) using a dedicated headless Chrome runner (`test_suite.js`) against a local HTTP server on port 8105.

| Test Suite | Assertions | Result | Details |
|---|---:|:---:|---|
| **Suite 1: Standalone Fallback** | 6 / 6 | **PASS** | Modules 0, 1, 2, 3, 5, 6 load bundled `sample-content.json` standalone without host config. |
| **Suite 2 & 3: Host Injection & Video** | 12 / 12 | **PASS** | Dynamic Vimeo (Modules 0, 2, 5) and YouTube (Modules 1, 3, 6) iframe generation from host config. |
| **Suite 4: Quiz UI & Scoring** | 12 / 12 | **PASS** | Single-choice radio, multi-choice checkbox, dynamic explanations, and real mark calculation. |
| **Suite 5: Completion & Rewards** | 18 / 18 | **PASS** | Contract 3c `escaperoom:complete` payload verification, duplicate event blocking, and reward claiming. |
| **Suite 6: Error & Retry Controls** | 1 / 1 | **PASS** | Video load error gracefully presents Retry and Continue to Quiz controls. |
| **Suite 7: Storage Isolation** | 12 / 12 | **PASS** | Confirmed zero localStorage/sessionStorage keys after save() and 100% clean state reload. |
| **Suite 8: Mechanics Integrity** | 6 / 6 | **PASS** | Wall navigation (Wall 1 -> 2 -> 1), puzzles, and room UI remain fully intact across all 6 games. |
| **TOTAL** | **67 / 67** | **PASS (100%)** | All 67 automated test assertions passed. |

### Final Verdict for Tasks 3 & 4

**PASS**

Tasks 3 and 4 are fully implemented, verified, and operational across all six games according to LMS integration contracts 3a, 3b, and 3c.


## F1–F6 Handover Merge Review

The remediation files were merged selectively into the existing repository
snapshot. The original lobby `index.html`, lobby assets, game assets, room
layouts, and Module 4 game were retained from the repository base.

- **F1 — LMS ready/config/resize:** The game requests host config with
  `escaperoom:ready`, accepts a config message from the expected parent, and
  emits `escaperoom:resize` after configuration and UI size changes.
- **F2 — Hosted fail-closed:** Hosted games do not fetch `sample-content.json`
  when host config is absent or invalid. Standalone launches retain their
  sample-content fallback.
- **F3 — Completion target origin:** Completion is sent only to a validated
  HTTP(S) `returnOrigin` or the validated host origin. No wildcard completion
  target is used.
- **F4 — Incoming origin validation:** Host messages must come from
  `window.parent` and match the expected parent origin. If the parent origin
  cannot be established, the handshake is not broadcast and no arbitrary
  parent origin is accepted.
- **F5 — Recorded acknowledgement:** The game listens for
  `escaperoom:recorded`, validates its source/origin, displays success or
  failure, and exposes retry behavior when the host write fails or times out.
- **F6 — Hub bridge:** The shared bridge resolves the embedding hub origin
  from ancestor-origin/referrer information and never uses `*`. All six
  required game entry pages load `engine/bridge.js` consistently. The
  preserved `hub/bridge.js` copy has the same target-origin restriction.

### Merge-time checks

- Node syntax validation: 62 JavaScript files passed.
- JSON parsing: all 6 JSON files passed.
- HTTP smoke check: all 6 required game entry pages returned HTTP 200.
- Local script/style/image references: all checked references resolved,
  except the Module 0 `about:blank` iframe placeholder, which is not a
  project asset or missing dependency.
- A fresh interactive browser run could not be completed in this environment;
  the browser automation runtime blocked navigation to the local test server.
  The remediation archive contains its prior browser test evidence; this merge
  report does not claim those browser assertions were rerun on this archive.
