# THE LAST BELL — Discipline to Execute
## 3D Escape Room Prototype (Vite + Three.js)

### Overview
**THE LAST BELL** is a 3D escape-room experience built with Three.js and Vite. This repository contains the complete implementation of **Wall 1: The Forgotten Classroom**, centered on the principles of **Discipline to Execute: Focus, Prioritization & Habit Stacking**.

---

### Key Features

#### 1. Permanent Global Navigation (The 4 Corner Icons)
Matching the exact visual specifications from the reference design:
* **Top-Left (Maps)**:
  * White rounded-rectangle container with red pin icon and "Maps" label.
  * Opens the Academy Floorplan displaying Wall 1 (*The Forgotten Classroom*), Wall 2 (*The Modern School Canteen*), Wall 3 (*The Modern School Library*), Wall 4 (*The Principal's Office*), and *Final Examination Hall*.
  * Shows current player location, unlocked walls, and locked wall requirements.
* **Top-Right (Settings)**:
  * White rounded-rectangle container with blue icon and "Settings" label.
  * Audio controls: Ambient synthesized Lo-Fi BGM ON/OFF, Sound Effects (SFX) ON/OFF, and master volume slider.
  * Camera reset and 3D navigation guidance.
* **Bottom-Left (Inventory)**:
  * White rounded-rectangle container with brown satchel icon, "Inventory" label, and real-time badge count.
  * **Strict Reward Integrity**: Only displays items actually collected (starts at 0 and increments dynamically).
  * Collectible Wall 1 items: *Discipline Manifesto*, *Time Master Badge*, *Frictionless Desk Blueprint*, *Antique Clock Key*, and *Wall 1 Execution Certificate*.
* **Bottom-Right (Hint)**:
  * White rounded-rectangle container with amber glowing lightbulb icon and "Hint" label.
  * Context-aware multi-tier hints: reveals progressive guidance based on the current wall and active unfinished task without spoiling answers immediately.
* **Top-Center Objective Bar**:
  * Real-time dark pill banner displaying the active mission objective.
* **Bottom-Center Wall Progression Dots**:
  * 5-station indicator dots highlighting active chamber and unlocked status.
* **Left / Right Navigation Chevrons**:
  * Smooth perspective rotation and wall cycling controls.

---

#### 2. Wall 1: The Forgotten Classroom (Interactive 3D Environment)
* **Chalkboard Manifesto**:
  * Authentic chalkboard texture with handwritten quote: *"You have many things to complete, but you don't know where to begin..."*
  * Interactive pledge unlocks the *Discipline Manifesto* and XP.
* **Timetable Board (Eisenhower Matrix Challenge)**:
  * Interactive categorization of tasks into *Do First*, *Schedule*, *Limit/Delegate*, and *Eliminate*.
  * Passing unlocks the rare **Time Master Badge** with celebration confetti!
* **Vintage CRT TV (Knowledge Box)**:
  * CRT-themed lesson with a playable video and three interactive lesson cards.
  * Video completion requires at least 80% playback and viewing every lesson card.
* **Desk Distraction Audit**:
  * Foreground student desk inspection: eliminate buzzing phones, messy wrappers, and stray tabs while preserving focus tools.
* **Analog Clock & Cabinet Padlock Riddle**:
  * Wall clock hands point to 10:10.
  * 4-digit roller dials (`1-0-1-0`) open the wooden cabinet to reveal the heavy brass **Antique Clock Key**.
* **Exit Checkpoint Assessment & Door**:
  * 3-question mastery test on discipline principles.
  * Unlocks the classroom exit door, marks Wall 1 complete, and unlocks Wall 2 in the Maps panel.

---

### How to Run

1. Open a terminal in this directory:
   ```bash
   npm run dev
   ```
2. Or double-click `START_GAME.bat`.
3. Open `http://localhost:5173` in your browser.

The room's walls, activities, rewards, and video source are loaded from
`content.json`. Serve the project root to test lobby completion reporting; the
hub opens the production build at `dist/index.html`.
The included demo clip is a CC0 asset; replace its URL in `content.json` with
the intended lesson video when available.

---

### Project Architecture & Extensibility
```
discipline to execute/
├── index.html
├── package.json
├── START_GAME.bat
├── src/
│   ├── main.js                  # Application entry point
│   ├── data/
│   │   └── wallData.js          # Loads the master registry from content.json
│   ├── state/
│   │   └── gameState.js         # Central reactive state manager & localStorage sync
│   ├── audio/
│   │   └── audioEngine.js       # Synthesized Web Audio BGM & sound effects
│   ├── scene/
│   │   └── ClassroomScene.js    # Three.js 3D classroom scene, raycasting & lighting
│   ├── components/
│   │   ├── GlobalNavigation.js  # 4 corner buttons, objective bar, dots, chevrons
│   │   ├── MapsModal.js         # Floorplan navigation modal
│   │   ├── SettingsModal.js     # Sound and controls settings modal
│   │   ├── InventoryModal.js    # Satchel modal with dynamic reward tracking
│   │   ├── HintModal.js         # Contextual tiered hint system
│   │   └── ActivityModals.js    # All Wall 1 interactive activities & exit check
│   └── styles/
│       └── style.css            # Responsive luxury UI styling
```
