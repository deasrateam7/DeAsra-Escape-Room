# The Blackwood Investigation

Module 7 uses the original Module 3 vanilla-JavaScript game runtime, adapted into one continuous Blackwood Manor environment with seven navigable wall scenes. The active entry is the root `index.html`; the former React prototype under `src/` is retained but is not loaded by the game entry point.

Each wall has its own supplied background, investigation puzzle, and a second hotspot that opens a returnable nested evidence scene. The map lists all seven walls, and wall visits, discoveries, evidence, XP, badges, and investigation progress persist in browser storage. The Module 7 investigation topics, puzzles, activities, and assessments remain in `js/module7/module7Data.js` and `module7Engine.js`.

The full Module 3 source-to-Module 7 feature mapping is in [FEATURE_MAPPING.md](./FEATURE_MAPPING.md).

## Run and build

```powershell
npm run dev
npm run build
npm run preview
```

## Seven supplied wall backgrounds

All images are in `assets/images/module7/`, with original filenames and extensions:

1. `study_wall1.jpg` — The Compass
2. `study_wall2.jpg` — The Truth
3. `study_wall3.jpg` — The Mountain
4. `study_wall4.jpg` — The Pattern Wall
5. `chamber_wall1.png` — The Priority Table
6. `chamber_wall2.jpg` — The Saboteur's Desk
7. `chamber_wall3.png` — The Final Move

The wall engine preloads each image and reports failures instead of substituting a placeholder.

## Lesson media limitation

No authorized lesson videos were found in the inspected projects. Knowledge Archives therefore show a missing-media notice and keep video-dependent progression locked; a button cannot mark a video complete. Add authorized files under `public/videos/` and set each investigation's `knowledgeBox.videoUrl` in `js/module7/module7Data.js` to enable that portion of progression.

Game and investigation progress use separate Blackwood-specific `localStorage` and `sessionStorage` keys. The inspected Module 3 source project remains unchanged.
