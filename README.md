# Inspire.LIFE Games

The canonical layout is organized around one shared engine and seven game entry pages:

- `engine/` contains the shared runtime files and completion bridge.
- `games/module0-intro/`, `games/module1-mindset/`, `games/module2-museum/`,
  `games/module3-vault/`, `games/module4-branding/`, `games/module5-trust/`,
  and `games/module6-startup/`
  contain each game's entry page, assets, and game-specific code.
- `index.html` opens Module 0 directly; the lobby and building map stay hidden
  until it is completed. Completion opens the full-screen lobby and unlocks
  the other game doors.
- `hub/` contains the journey registry, lobby controller, and its presentation.
- `Lobby/assets/` contains the supplied lobby-door images and map background.

## Run locally

From the project root, run:

```powershell
python -m http.server 8095
```

Then open `http://localhost:8095/`. The Introduction starts immediately; its
completion opens the lobby. Serve the project root (not an individual game
folder) so the game pages can reach `/engine`.

All six game folders load the shared `engine/js/contentLoader.js`.
Each folder has a standalone `sample-content.json` fallback used only when the
game is opened directly (no parent frame):

- `games/module0-intro/sample-content.json`
- `games/module1-mindset/sample-content.json`
- `games/module2-museum/sample-content.json`
- `games/module3-vault/sample-content.json`
- `games/module5-trust/sample-content.json`
- `games/module6-startup/sample-content.json`

## LMS host handshake (`postMessage`)

When embedded inside a parent LMS iframe (`window.parent !== window`), the game
does not read parent globals and fails closed (showing `"Content unavailable,
please reload."` instead of falling back to `sample-content.json`) if no valid
config is delivered.

The hosted handshake sequence is:

```text
game -> host : { type: "escaperoom:ready" }
host -> game : { type: "escaperoom:config", payload: { content, activityId, returnOrigin } }
game -> host : { type: "escaperoom:resize", payload: { height } }
game -> host : { type: "escaperoom:complete", payload: { activityId, answers, score, maxScore, durationSec } }
host -> game : { type: "escaperoom:recorded", payload: { score, maxScore, passed } }
```

`returnOrigin` must be an explicit `http:` or `https:` origin (wildcards such as
`"*"` are rejected). The game derives the parent origin from browser-provided
ancestor-origin/referrer information and sends `escaperoom:ready` only to that
specific origin. If the parent origin cannot be established, the handshake
fails closed rather than broadcasting with `"*"`. `test_host.html` exercises
this production handshake.

For standalone local testing (no parent frame), `window.ESCAPEROOM_CONFIG` or
`window.ESCAPEROOM_CONTENT` may still be set on the page before loading game
scripts; when neither exists in standalone mode, the game loads its own
`sample-content.json`.

Module 2 may also receive a mapped `activities` object inside `content`:

```javascript
{
  activities: {
    "1": { /* activity for Knowledge Box 1 */ },
    "2": { /* activity for Knowledge Box 2 */ }
  }
}
```

Module 6 uses the Broken Startup game from the Problem Solving and Business
Generation source folder. The lobby doors map Discipline to Execute to Module
0, Relationship Management to Module 5, Personal Money Management to Module
2, Analytical Skills to Module 6, AI in Productivity to Module 1, and Gig
Working to Module 3. In the specialized corridor, Mindset Room maps to Module
1, Financial Vault Room to Module 3, Personal Branding Room to Module 4, and
Problem Solving to Module 6. The full-screen building map includes destinations
for all seven modules. Door labels come from the supplied images; the lobby
does not add room-name overlays. Door bases display each room's Locked,
Unlocked, In progress, or Completed status. Map destinations remain clickable
without visible module-label overlays.
