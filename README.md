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

Module 2's standalone activity content is in
`games/module2-museum/sample-content.json`. Before the game's scripts load, the
host may provide the same object as `window.ESCAPEROOM_CONTENT` or as
`window.ESCAPEROOM_CONFIG.content`; the engine content loader validates it and
uses the bundled JSON when no object is provided.

All six game folders now load the shared `engine/js/contentLoader.js`.
Each folder has a standalone `sample-content.json` fallback:

- `games/module0-intro/sample-content.json`
- `games/module1-mindset/sample-content.json`
- `games/module2-museum/sample-content.json`
- `games/module3-vault/sample-content.json`
- `games/module5-trust/sample-content.json`
- `games/module6-startup/sample-content.json`

## Host injection

Set the primary configuration before loading the game scripts:

```html
<script>
window.ESCAPEROOM_CONFIG = {
  content: {
    activityId: "7561",
    module: 2,
    video: {
      provider: "vimeo",
      id: "76979871",
      url: "https://vimeo.com/76979871",
      title: "Personal Money Management - Introduction"
    },
    questions: [{
      id: "q1",
      text: "Sample question?",
      options: ["Option A", "Option B", "Option C"],
      correct: [1],
      explanation: "Option B is correct.",
      marks: 1
    }]
  },
  activityId: "7561",
  returnOrigin: "https://example-lms.test"
};
</script>
```

`window.ESCAPEROOM_CONTENT` is also supported. `ESCAPEROOM_CONFIG.content`
has priority. When neither exists, the loaded game reads its own
`sample-content.json`.

Module 2 may also receive a mapped `activities` object:

```javascript
window.ESCAPEROOM_CONFIG = {
  content: {
    activities: {
      "1": { /* activity for Knowledge Box 1 */ },
      "2": { /* activity for Knowledge Box 2 */ }
    }
  }
};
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
