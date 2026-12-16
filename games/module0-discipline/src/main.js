/**
 * THE LAST BELL — Main Application Entry Point
 * Orchestrates:
 * - Three.js 3D Interactive Classroom Scene
 * - Permanent Global Navigation Icons (Maps, Settings, Inventory, Hint)
 * - Activity Modals & Progression Logic
 * - Web Audio Engine
 */

import { ClassroomScene } from './scene/ClassroomScene.js';
import { GlobalNavigation } from './components/GlobalNavigation.js';
import { MapsModal } from './components/MapsModal.js';
import { SettingsModal } from './components/SettingsModal.js';
import { InventoryModal } from './components/InventoryModal.js';
import { HintModal } from './components/HintModal.js';
import { ActivityModals } from './components/ActivityModals.js';
import { gameState } from './state/gameState.js';
import { audioEngine } from './audio/audioEngine.js';
import { loadWallData } from './data/wallData.js';

window.gameState = gameState;

const WALL_1_HOTSPOTS = [
  {
    id: 'chalkboard',
    label: 'Chalkboard Manifesto',
    icon: '📋',
    xPct: 44.2,
    yPct: 47.0,
    tooltip: 'The Chalkboard Manifesto'
  },
  {
    id: 'timetable',
    label: 'Timetable Focus Board',
    icon: '📅',
    xPct: 68.5,
    yPct: 35.5,
    tooltip: 'The Timetable Focus Board'
  },
  {
    id: 'tv',
    label: 'Retro CRT TV: Knowledge Box',
    icon: '▶',
    xPct: 81.8,
    yPct: 41.5,
    tooltip: 'Retro CRT TV: Knowledge Box Lecture'
  },
  {
    id: 'cabinet',
    label: 'Clock Cabinet Padlock',
    icon: '🔐',
    xPct: 81.8,
    yPct: 61.8,
    tooltip: 'Clock & Wooden Cabinet Padlock'
  },
  {
    id: 'desk',
    label: 'Desk Distraction Audit',
    icon: '✏️',
    xPct: 41.5,
    yPct: 79.0,
    tooltip: 'Student Desk: Notebook & Distraction Audit'
  },
  {
    id: 'assessment',
    label: 'Wall 1 Mastery Assessment',
    icon: '🎓',
    xPct: 27.2,
    yPct: 50.3,
    tooltip: "Teacher's Desk: Wall 1 Mastery Assessment"
  },
  {
    id: 'clock',
    label: 'Analog Wall Clock',
    icon: '⏰',
    xPct: 55.2,
    yPct: 11.0,
    tooltip: 'Analog Wall Clock (10:10)'
  }
];

const WALL_2_HOTSPOTS = [
  {
    id: 'tv-videos',
    label: 'Knowledge Box CRT TV (Videos 9.2 & 9.3)',
    icon: '▶',
    xPct: 72.5,
    yPct: 37.3,
    tooltip: 'Retro CRT TV: Compulsory Videos 9.2 & 9.3'
  },
  {
    id: 'healthy-habits',
    label: 'Healthy Habits Noticeboard',
    icon: '📌',
    xPct: 81.5,
    yPct: 26.0,
    tooltip: 'Healthy Habits Noticeboard (5 Daily Pillars)'
  },
  {
    id: 'two-minute-rule',
    label: 'Two-Minute Rule Workshop',
    icon: '⏱️',
    xPct: 68.0,
    yPct: 83.5,
    tooltip: 'Study Table: Two-Minute Rule Workshop'
  },
  {
    id: 'reward-cabinet',
    label: 'Canteen Reward Cabinet',
    icon: '🔐',
    xPct: 79.5,
    yPct: 58.5,
    tooltip: 'Canteen Reward Cabinet (Requires Both Videos & Both Activities)'
  }
];

const WALL_3_HOTSPOTS = [
  {
    id: 'tv-videos',
    label: 'Knowledge Box TV (Videos 9.4 & 9.5)',
    xPct: 45.8,
    yPct: 41.8
  },
  {
    id: 'focus-pod',
    label: 'Focus Study Pod',
    xPct: 69.5,
    yPct: 58.7
  },
  {
    id: 'task-cards',
    label: 'Task Cards Station',
    xPct: 25.8,
    yPct: 80.4
  },
  {
    id: 'beat-distractions',
    label: 'Beat Distractions Station',
    xPct: 87.8,
    yPct: 88.2
  },
  {
    id: 'reward-cabinet',
    label: 'Library Reward Cabinet',
    xPct: 84.2,
    yPct: 59.7
  }
];

const WALL_4_HOTSPOTS = [
  {
    id: 'progress-tracker',
    label: 'Progress Tracker Board',
    icon: '📊',
    xPct: 20.3,
    yPct: 40.6,
    tooltip: 'Progress Tracker Board (Overall Game Journey)'
  },
  {
    id: 'tv-videos',
    label: 'Knowledge Box TV (Videos 9.6 & 9.7)',
    icon: '▶',
    xPct: 41.6,
    yPct: 43.0,
    tooltip: 'Knowledge Box TV: Compulsory Videos 9.6 & 9.7'
  },
  {
    id: 'plan-b',
    label: 'Plan B Noticeboard',
    icon: '💡',
    xPct: 62.8,
    yPct: 40.3,
    tooltip: 'Plan B Noticeboard (Planning for Problems)'
  },
  {
    id: 'assessment',
    label: 'Assessment Area (Module 9 Final Exam)',
    icon: '🎓',
    xPct: 62.8,
    yPct: 60.4,
    tooltip: 'Assessment Area: Module 9 Capstone Final Exam'
  },
  {
    id: 'reward-cabinet',
    label: "Principal's Reward Cabinet",
    icon: '🔐',
    xPct: 78.5,
    yPct: 53.0,
    tooltip: "Principal's Reward Cabinet (Final Reward)"
  },
  {
    id: 'exit-door',
    label: 'Final Exit Door & Final Clue',
    icon: '🚪',
    xPct: 93.8,
    yPct: 55.0,
    tooltip: 'Final Exit Door & Final Clue (Graduate Module 9)'
  }
];

class LastBellApp {
  constructor() {
    this.canvasContainer = document.getElementById('canvas-container');
    this.stageElement = document.getElementById('classroom-stage');
    this.hotspotsLayer = document.getElementById('classroom-hotspots-layer');
    this.init();
  }

  init() {
    // 1. Audio Engine unlock on first user gesture
    const unlockAudio = () => {
      audioEngine.init();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);

    // 2. Modals Instantiation
    this.mapsModal = new MapsModal(wallIdx => {
      this.handleWallChange(wallIdx);
    });

    this.settingsModal = new SettingsModal(() => {
      if (this.classroomScene) {
        this.classroomScene.resetCamera();
      }
    });

    this.inventoryModal = new InventoryModal();
    this.hintModal = new HintModal();

    this.activityModals = new ActivityModals({
      onExitChamber: () => {
        // Chamber completed celebration & open map for transition
        this.mapsModal.open();
      },
      onSwitchToWall: wallIdx => {
        this.handleWallChange(wallIdx);
      },
      onResumeCamera: () => {
        if (this.classroomScene) {
          this.classroomScene.resetCamera();
        }
      }
    });

    // 3. Full-Screen Edge-to-Edge Layout & Wall View Setup
    this.updateClassroomLayout();
    this.setupWallView();

    window.addEventListener('resize', () => {
      this.updateClassroomLayout();
      if (this.classroomScene) {
        this.classroomScene.onResize();
      }
    });

    // Subscribe to state changes so background and hotspots update when wall switches
    gameState.subscribe(() => {
      this.setupWallView();
    });

    // 4. Three.js 3D Ambient Dust Particles Layer (Transparent)
    this.classroomScene = new ClassroomScene(
      this.canvasContainer,
      stationId => this.handleHotspotClick(stationId)
    );

    // 5. Master Global Navigation Component (The 4 Fixed Corner Icons)
    this.globalNav = new GlobalNavigation({
      onOpenMaps: () => this.mapsModal.open(),
      onOpenSettings: () => this.settingsModal.open(),
      onOpenInventory: () => this.inventoryModal.open(),
      onOpenHint: () => this.hintModal.open(),
      onPrevWall: () => this.navigateChevron(-1),
      onNextWall: () => this.navigateChevron(1)
    });

    // 6. Global Keyboard Shortcuts
    this.bindKeyboardShortcuts();
  }

  updateClassroomLayout() {
    const stage = document.getElementById('classroom-stage');
    if (!stage) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const screenAspect = vw / vh;
    const imgAspect = 16 / 9; // 1024 x 576 native ratio

    let renderedW, renderedH, leftOffset, topOffset;
    if (screenAspect >= imgAspect) {
      // Viewport is wider than 16:9 -> cover width, height expands vertically
      renderedW = vw;
      renderedH = vw / imgAspect;
      leftOffset = 0;
      topOffset = (vh - renderedH) / 2;
    } else {
      // Viewport is taller than 16:9 -> cover height, width expands horizontally
      renderedH = vh;
      renderedW = vh * imgAspect;
      leftOffset = (vw - renderedW) / 2;
      topOffset = 0;
    }

    stage.style.position = 'absolute';
    stage.style.width = `${renderedW}px`;
    stage.style.height = `${renderedH}px`;
    stage.style.left = `${leftOffset}px`;
    stage.style.top = `${topOffset}px`;
  }

  setupWallView() {
    const heroImg = document.getElementById('classroom-hero-img');
    const curWallIdx = gameState.state.currentWallIndex;

    // Ensure any leftover tracker board overlay is removed
    const trackerBoard = document.getElementById('daily-energy-tracker-board');
    if (trackerBoard) {
      trackerBoard.remove();
    }

    if (heroImg) {
      if (curWallIdx === 3) {
        heroImg.src = './assets/office_reference.jpg';
        heroImg.alt = "The Principal's Office";
      } else if (curWallIdx === 2) {
        heroImg.src = './assets/library_reference.jpg';
        heroImg.alt = 'The Modern School Library';
      } else if (curWallIdx === 1) {
        heroImg.src = './assets/canteen_reference.jpg';
        heroImg.alt = 'The Modern School Canteen';
      } else {
        heroImg.src = './assets/classroom_reference.jpg';
        heroImg.alt = 'The Forgotten Classroom';
      }
    }

    this.setupHotspots();
  }

  setupHotspots() {
    const container = document.getElementById('classroom-hotspots-layer');
    if (!container) return;
    container.innerHTML = '';

    const curWallIdx = gameState.state.currentWallIndex;
    let hotspots = WALL_1_HOTSPOTS;
    let wallId = 'wall-1';
    if (curWallIdx === 1) {
      hotspots = WALL_2_HOTSPOTS;
      wallId = 'wall-2';
    } else if (curWallIdx === 2) {
      hotspots = WALL_3_HOTSPOTS;
      wallId = 'wall-3';
    } else if (curWallIdx === 3) {
      hotspots = WALL_4_HOTSPOTS;
      wallId = 'wall-4';
    }

    hotspots.forEach(spot => {
      const btn = document.createElement('button');
      btn.setAttribute('data-id', spot.id);
      btn.setAttribute('aria-label', spot.label || spot.id);
      btn.style.left = `${spot.xPct}%`;
      btn.style.top = `${spot.yPct}%`;

      if (curWallIdx === 2) {
        // Wall 3: Transparent hit areas directly over pre-printed image play icons (no duplicate overlays)
        btn.className = `classroom-hotspot-btn hotspot-transparent-hitbox hotspot-${spot.id}`;
        btn.innerHTML = '';
      } else {
        btn.className = `classroom-hotspot-btn hotspot-${spot.id}`;
        btn.innerHTML = `
          <div class="hotspot-ring-pulse"></div>
          <span class="hotspot-icon-symbol">${spot.icon}</span>
          <div class="hotspot-tooltip">${spot.tooltip}</div>
        `;
      }

      // Consistent green completion tick mark (✓) across all 4 walls
      if (this.checkActivityCompletion(wallId, spot.id)) {
        const tickBadge = document.createElement('span');
        tickBadge.className = 'completion-tick-badge';
        tickBadge.setAttribute('aria-label', 'Completed');
        tickBadge.textContent = '✓';
        btn.appendChild(tickBadge);
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEngine.playInspect();
        this.handleHotspotClick(spot.id);
      });

      container.appendChild(btn);
    });
  }

  checkActivityCompletion(wallId, spotId) {
    if (wallId === 'wall-1') {
      if (spotId === 'clock') return false; // Clock is reference lore for cabinet
      return gameState.isStationCompleted('wall-1', spotId);
    }
    if (wallId === 'wall-2') {
      if (spotId === 'healthy-habits') {
        return gameState.isStationCompleted('wall-2', 'healthy-habits') || gameState.isStationCompleted('wall-2', 'energy-audit');
      }
      if (spotId === 'reward-cabinet') {
        return gameState.hasItem('canteen-flask') || gameState.isStationCompleted('wall-2', 'reward-cabinet');
      }
      return gameState.isStationCompleted('wall-2', spotId);
    }
    if (wallId === 'wall-3') {
      if (spotId === 'tv-videos') {
        return gameState.isStationCompleted('wall-3', 'tv-videos') ||
          (gameState.isStationCompleted('wall-3', 'video_9_4') && gameState.isStationCompleted('wall-3', 'video_9_5'));
      }
      if (spotId === 'reward-cabinet') {
        return gameState.hasItem('library-focus-key') || gameState.isStationCompleted('wall-3', 'reward-cabinet');
      }
      return gameState.isStationCompleted('wall-3', spotId);
    }
    if (wallId === 'wall-4') {
      if (spotId === 'tv-videos') {
        return gameState.isStationCompleted('wall-4', 'tv-videos') ||
          (gameState.isStationCompleted('wall-4', 'video_9_6') && gameState.isStationCompleted('wall-4', 'video_9_7'));
      }
      if (spotId === 'reward-cabinet') {
        return gameState.hasItem('golden-exit-key') || gameState.isStationCompleted('wall-4', 'reward-cabinet');
      }
      if (spotId === 'exit-door') {
        return gameState.isStationCompleted('wall-4', 'exit-door') || !!gameState.state.wallsStatus['wall-4']?.completed;
      }
      return gameState.isStationCompleted('wall-4', spotId);
    }
    return gameState.isStationCompleted(wallId, spotId);
  }

  handleHotspotClick(stationId) {
    const curWallIdx = gameState.state.currentWallIndex;

    // --- WALL 4: THE PRINCIPAL'S OFFICE (FINAL EXIT DOOR HERE ONLY) ---
    if (curWallIdx === 3) {
      switch (stationId) {
        case 'progress-tracker':
          this.activityModals.openProgressTracker();
          break;
        case 'tv-videos':
          this.activityModals.openOfficeTV();
          break;
        case 'plan-b':
          this.activityModals.openPlanBActivity();
          break;
        case 'assessment':
          this.activityModals.openOfficeAssessment();
          break;
        case 'reward-cabinet':
          this.activityModals.openOfficeRewardCabinet();
          break;
        case 'exit-door':
          this.activityModals.openFinalExitDoor();
          break;
        default:
          console.log('Clicked Office hotspot:', stationId);
      }
      return;
    }

    // --- WALL 3: THE MODERN SCHOOL LIBRARY ---
    if (curWallIdx === 2) {
      switch (stationId) {
        case 'tv-videos':
          this.activityModals.openLibraryTV();
          break;
        case 'focus-pod':
          this.activityModals.openFocusStudyPod();
          break;
        case 'task-cards':
          this.activityModals.openTaskCards();
          break;
        case 'beat-distractions':
          this.activityModals.openBeatDistractions();
          break;
        case 'reward-cabinet':
          this.activityModals.openLibraryRewardCabinet();
          break;
        default:
          console.log('Clicked Library hotspot:', stationId);
      }
      return;
    }

    // --- WALL 2: THE MODERN SCHOOL CANTEEN ---
    if (curWallIdx === 1) {
      switch (stationId) {
        case 'tv-videos':
          this.activityModals.openCanteenTV();
          break;
        case 'healthy-habits':
          this.activityModals.openHealthyHabits();
          break;
        case 'two-minute-rule':
          this.activityModals.openTwoMinuteRule();
          break;
        case 'reward-cabinet':
          this.activityModals.openCanteenRewardCabinet();
          break;
        default:
          console.log('Clicked Canteen hotspot:', stationId);
      }
      return;
    }

    // --- WALL 1: THE FORGOTTEN CLASSROOM ---
    switch (stationId) {
      case 'chalkboard':
        this.activityModals.openChalkboard();
        break;
      case 'timetable':
        this.activityModals.openTimetable();
        break;
      case 'tv':
        this.activityModals.openTV();
        break;
      case 'desk':
        this.activityModals.openDesk();
        break;
      case 'cabinet':
      case 'clock':
        this.activityModals.openCabinet();
        break;
      case 'assessment':
        this.activityModals.openAssessment();
        break;
      default:
        console.log('Clicked Classroom hotspot:', stationId);
    }
  }

  handleWallChange(wallIdx) {
    if (gameState.canAccessWall(wallIdx)) {
      gameState.setCurrentWall(wallIdx);
      this.setupWallView();
      if (this.classroomScene) {
        this.classroomScene.resetCamera();
      }
    }
  }

  navigateChevron(dir) {
    const curIdx = gameState.state.currentWallIndex;
    const nextIdx = curIdx + dir;
    if (nextIdx >= 0 && nextIdx < 4) {
      if (gameState.canAccessWall(nextIdx)) {
        this.handleWallChange(nextIdx);
      } else {
        // Show maps to explain locked requirement
        this.mapsModal.open();
      }
    }
  }

  bindKeyboardShortcuts() {
    window.addEventListener('keydown', e => {
      // Escape key closes open modals
      if (e.key === 'Escape') {
        this.mapsModal.close();
        this.settingsModal.close();
        this.inventoryModal.close();
        this.hintModal.close();
        this.activityModals.close();
      }

      // Arrow keys navigation
      if (e.key === 'ArrowLeft') {
        this.navigateChevron(-1);
      } else if (e.key === 'ArrowRight') {
        this.navigateChevron(1);
      }

      // Direct hotkeys
      if (e.key === 'm' || e.key === 'M') {
        this.mapsModal.open();
      } else if (e.key === 'i' || e.key === 'I') {
        this.inventoryModal.open();
      } else if (e.key === 'h' || e.key === 'H') {
        this.hintModal.open();
      }
    });
  }
}

// Start application when DOM is ready
window.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadWallData();
    new LastBellApp();
  } catch (error) {
    console.error('Discipline to Execute could not start:', error);
    document.getElementById('app').textContent =
      'Discipline to Execute could not load its content. Please reload the room.';
  }
});
