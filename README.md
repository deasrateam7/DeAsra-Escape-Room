# Inspire.LIFE Games

The canonical layout is organized around one shared engine, the original
introduction, and eight course module entry pages:

- `engine/` contains the shared runtime files and completion bridge.
- `games/module0-discipline/`, `games/module1-mindset/`, `games/module2-museum/`,
  `games/module3-vault/`, `games/module4-branding/`, `games/module5-trust/`,
  `games/module6-startup/`, and `games/module10-gig-working/`
  contain each game's entry page, assets, and game-specific code.
- `games/module0-intro/` is the original introduction and opening game flow.
- `index.html` opens the original introduction first; completing its final exit
  opens the full-screen lobby and unlocks the module doors. The lobby's
  Discipline to Execute door opens the integrated Discipline module.
- `hub/` contains the journey registry, lobby controller, and its presentation.
- `Lobby/assets/` contains the supplied lobby-door images and map background.

## Run locally

From the project root, run:

```powershell
python -m http.server 8095
```

Then open `http://localhost:8095/`. The original introduction starts first;
completing it opens the lobby. Serve the project root (not an individual game
folder) so the game pages can reach `/engine`.

The shared-engine rooms load `engine/js/contentLoader.js` and use their
standalone `sample-content.json` when opened directly (no parent frame):

- `games/module1-mindset/sample-content.json`
- `games/module2-museum/sample-content.json`
- `games/module3-vault/sample-content.json`
- `games/module5-trust/sample-content.json`
- `games/module6-startup/sample-content.json`

Discipline to Execute and Personal Branding fetch their lesson, activity, and
scoring data from `games/module0-discipline/content.json` and
`games/module4-branding/content.json`, respectively. Build Discipline with
`npm run build` from `games/module0-discipline/` after installing its
dependencies; the lobby loads its generated `dist/index.html`.
Gig Working fetches its activities and assessment data from
`games/module10-gig-working/content.json`; its lobby door completes when the
learner passes the final assessment. The archive did not include lesson videos,
so its video stations use the shared CC0 demo clip until topic-specific footage
is provided.
All three modules currently use the bundled CC0 demo clip at
`games/shared-assets/lesson-video.mp4`; replace the video URLs in their JSON
content files with the intended lesson footage when available. The clip is the
[MDN CC0 flower video](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4).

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
Generation source folder. The original introduction is Module 0, and Discipline
to Execute is Module 9. Lobby doors map Discipline to Execute to Module 9,
Relationship Management to Module 5, Personal Money Management to Module 2,
Analytical Skills to Module 6, AI in Productivity to Module 1, and Gig Working
to Module 10. In the specialized corridor, Mindset Room maps to Module 1,
Financial Vault Room to Module 3, Personal Branding Room to Module 4, and
Problem Solving to Module 6.

The lobby preserves the supplied artwork's proportions on larger screens and
uses labeled, touch-friendly room cards on phones. The building map's hotspots
match the rooms depicted in its artwork, and its destination directory lists all
all nine game rooms, including those without a room shown on the map. Door and map
destinations display their Locked, Unlocked, In progress, or Completed status.
