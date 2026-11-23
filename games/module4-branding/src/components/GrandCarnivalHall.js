/**
 * The Brand Carnival - High-Resolution Full-Screen Single Wall Component
 * Integrates the new Gemini high-resolution wall images:
 * - Direct 16:9 2048x1152 high-resolution wall backdrops
 * - Preserves existing single-wall display & navigation
 * - Exact game controls from Reference Images 2 & 3:
 *     * Maps (top-left)
 *     * Settings (top-right)
 *     * Inventory (bottom-left)
 *     * Hint (bottom-right)
 *     * Left & Right chevrons
 *     * 4-dot indicators (bottom-center)
 *     * Objective capsule (top-center)
 * - All interactive stations positioned accurately over their corresponding furniture & installations
 */

import { PAVILIONS_DATA, CARNIVAL_METADATA } from '../data/pavilionsData.js';

export function renderGrandCarnivalHall(state) {
  const { 
    activeWallIndex = 0, 
    completedStations = [], 
    userXP = 0, 
    unlockedBadges = [], 
    hasGoldenExitKey = false, 
    isDoorEscaped = false, 
    isMuted = true 
  } = state;
  const currentPavilion = PAVILIONS_DATA[activeWallIndex] || PAVILIONS_DATA[0];

  const wallImages = [
    './assets/wall-1-self-discovery.jpg',
    './assets/wall-2-digital-identity.jpg',
    './assets/wall-3-connection.jpg',
    './assets/wall-4-spotlight-stage.jpg'
  ];

  const activeWallImg = wallImages[activeWallIndex] || wallImages[0];

  // Objectives tailored to each wall
  const objectives = [
    {
      num: 1,
      title: 'Self-Discovery',
      text: 'Watch Video Theaters, resolve 3 Scenarios, draft 3 "I Am" prompts, and pass the 5-Question Quiz (≥70%) to unlock the Identity Star Badge ⭐'
    },
    {
      num: 2,
      title: 'Digital Identity',
      text: 'Watch Show Up Online Video, solve 6 Platform Matches, verify 5 Myths, resolve 2 Scenarios, & save Digital Strategy to unlock the Digital Creator Badge 📱'
    },
    {
      num: 3,
      title: 'Connection',
      text: 'Discover networking principles, watch Build Influence video, choose event approach, build 5-step script, & practice challenges to unlock Connection Star Badge 🤝'
    },
    {
      num: 4,
      title: 'Spotlight Stage',
      text: 'Discover pitch principles, watch Pitch Yourself video, complete Prep Board, build 4-part pitch, & pass Reputation Checkpoints to unlock the Brand Champion Badge 👑'
    }
  ];

  const currentObj = objectives[activeWallIndex] || objectives[0];

  return `
    <div id="singleWallViewport" class="single-wall-stage">
      
      <!-- ==========================================================================
           TOP HUD CONTROLS (Ref Image 2)
           ========================================================================== -->
      <header class="wall-hud-top">
        
        <!-- Top-Left: MAPS ICON (Rounded Card Button) -->
        <button id="btnOpenMaps" class="hud-card-btn" title="Open Pavilion Navigation">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
            <path d="M14 6C11.24 6 9 8.24 9 11C9 14.75 14 21 14 21C14 21 19 14.75 19 11C19 8.24 16.76 6 14 6Z" fill="#EF4444"/>
            <circle cx="14" cy="11" r="2.5" fill="#FFFFFF"/>
          </svg>
          <span class="hud-card-label">Maps</span>
        </button>

        <!-- Top-Center: OBJECTIVE CAPSULE -->
        <div class="objective-capsule">
          <span class="text-base shrink-0">🎯</span>
          <div class="truncate text-left">
            <span class="objective-tag">CURRENT OBJECTIVE</span>
            <span class="text-xs sm:text-sm font-semibold text-amber-200 ml-1.5 truncate">
              Wall ${currentObj.num}: ${currentObj.text}
            </span>
          </div>
        </div>

        <!-- Top-Right: SETTINGS ICON (Rounded Card Button) -->
        <button id="btnOpenSettings" class="hud-card-btn" title="Settings & Audio Controls">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="13" cy="13" r="10" fill="none" stroke="#2563EB" stroke-width="1.8"/>
            <circle cx="13" cy="10" r="3" fill="none" stroke="#2563EB" stroke-width="1.8"/>
            <path d="M7.5 19C7.5 16.5 10 15 13 15C16 15 18.5 16.5 18.5 19" fill="none" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="21" cy="20" r="3" fill="#10B981" stroke="#FFFFFF" stroke-width="1"/>
            <path d="M21 18.5V21.5M19.5 20H22.5" stroke="#FFFFFF" stroke-width="1.2"/>
          </svg>
          <span class="hud-card-label">Settings</span>
        </button>

      </header>

      <!-- ==========================================================================
           SIDE NAVIGATION CHEVRONS (Previous & Next Wall)
           ========================================================================== -->
      <button id="btnPrevWall" class="nav-wall-chevron nav-wall-left" title="Previous Wall (Left Arrow)">
        <span>‹</span>
      </button>

      <button id="btnNextWall" class="nav-wall-chevron nav-wall-right" title="Next Wall (Right Arrow)">
        <span>›</span>
      </button>

      <!-- ==========================================================================
           FULL-SCREEN WALL VIEWPORT (Crisp Native 16:9 2048x1152 High-Resolution Wall)
           ========================================================================== -->
      <div class="wall-environment-frame">
        <div class="wall-canvas-pan" id="wallCanvasPan">
          
          <!-- Pristine 2048x1152 Gemini Wall Image (16:9 Aspect Ratio) -->
          <img 
            src="${activeWallImg}" 
            alt="The Brand Carnival - Wall ${activeWallIndex + 1}: ${currentPavilion.name}"
            class="wall-hero-backdrop"
          />

          <!-- Active Wall Hotspots (Positioned directly over physical installations) -->
          ${currentPavilion.stations.map(station => {
            const isDone = completedStations.includes(station.id);
            return `
              <div 
                class="station-hotspot group"
                data-station-id="${station.id}"
                style="
                  left: ${station.bounds.left}%;
                  top: ${station.bounds.top}%;
                  width: ${station.bounds.width}%;
                  height: ${station.bounds.height}%;
                  --gold-shadow: ${currentPavilion.accentColor};
                "
                title="${station.title}"
              >
                <!-- Glowing Beacon -->
                <div class="station-beacon"></div>

                <!-- Checkmark if Done -->
                ${isDone ? `
                  <div class="station-done-badge">✓</div>
                ` : ''}

                <!-- Tooltip on Hover -->
                <div class="station-tooltip">
                  <span class="text-base">${station.icon}</span>
                  <span>${station.title}</span>
                  <span class="text-amber-400 font-mono text-[10px] ml-1">✦ Click to Enter ✦</span>
                </div>
              </div>
            `;
          }).join('')}

          ${activeWallIndex === 3 ? `
            <!-- ==========================================================================
                 WALL 4: SPOTLIGHT STAGE ARCHITECTURAL EXIT DOOR
                 One realistic architectural Exit Door positioned immediately to the LEFT of
                 the "Pitch Yourself with Authenticity" screen, beside the existing plants,
                 matching the exact visual reference image.
                 ========================================================================== -->
            <div 
              id="wall4ExitDoor" 
              class="wall4-exit-door-wrapper group cursor-pointer flex flex-col items-center justify-center"
              style="
                position: absolute;
                left: 24.4%;
                top: 34.2%;
                width: 9.8%;
                height: 41.7%;
                z-index: 20;
              "
              title="${isDoorEscaped ? 'Spotlight Stage Exit Door (Escaped)' : hasGoldenExitKey ? 'Spotlight Stage Exit Door (Unlock with Golden Key)' : 'Spotlight Stage Exit Door (Locked)'}"
            >
              <!-- Door Aura / Light Glow -->
              <div class="door-aura absolute inset-0 rounded-lg pointer-events-none transition-all duration-300 ${isDoorEscaped ? 'shadow-[0_0_35px_rgba(16,185,129,0.75)]' : hasGoldenExitKey ? 'shadow-[0_0_25px_rgba(255,215,0,0.65)] animate-pulse' : 'group-hover:shadow-[0_0_20px_rgba(212,175,55,0.45)]'}"></div>

              <!-- Architectural Door Image (Burgundy wooden panels, antique-gold carvings, handle bar, illuminated EXIT sign) -->
              <img 
                src="./assets/wall-4-architectural-door.png" 
                alt="Spotlight Stage Architectural Exit Door"
                class="w-full h-full object-contain pointer-events-none drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)] transition-all duration-300 group-hover:scale-[1.015] group-hover:brightness-105"
              />

              <!-- Center Interactive Indicator / Lock / Key / Escaped Status Badge -->
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                ${isDoorEscaped ? `
                  <!-- Escaped Open Glow -->
                  <div class="px-2.5 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400 text-emerald-200 font-mono font-bold text-[9px] shadow-[0_0_18px_rgba(16,185,129,0.85)] flex items-center gap-1 mt-12">
                    <span>🚪</span>
                    <span>ESCAPED</span>
                  </div>
                ` : hasGoldenExitKey ? `
                  <!-- Golden Key Ready to Unlock -->
                  <div class="px-2.5 py-0.5 rounded-full bg-amber-950/90 border-2 border-amber-300 text-amber-200 font-mono font-bold text-[9px] shadow-[0_0_22px_rgba(255,215,0,0.95)] animate-bounce flex items-center gap-1 mt-12">
                    <span>🗝️</span>
                    <span>UNLOCK</span>
                  </div>
                ` : `
                  <!-- Golden Padlock Symbol -->
                  <div class="w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 border border-white/90 shadow-[0_4px_12px_rgba(0,0,0,0.9)] flex items-center justify-center text-xs drop-shadow mt-12">
                    🔒
                  </div>
                `}
              </div>

              <!-- Hover Tooltip -->
              <div class="station-tooltip" style="left: 50%; transform: translateX(-50%);">
                <span class="text-base">${isDoorEscaped ? '🚪' : hasGoldenExitKey ? '🗝️' : '🔒'}</span>
                <span class="font-serif font-bold text-amber-200">Spotlight Exit Door</span>
                <span class="text-amber-400 font-mono text-[10px] ml-1">
                  ${isDoorEscaped ? '✦ Escaped (Click to View Finale) ✦' : hasGoldenExitKey ? '✦ Golden Key Ready - Click to Unlock ✦' : '✦ Locked - Save Final Pitch ✦'}
                </span>
              </div>

            </div>
          ` : ''}

        </div>
      </div>

      <!-- ==========================================================================
           BOTTOM HUD CONTROLS (Ref Image 2)
           ========================================================================== -->
      <footer class="wall-hud-bottom">
        
        <!-- Bottom-Left: INVENTORY ICON (Rounded Card Button with Badge) -->
        <button id="btnOpenInventory" class="hud-card-btn relative" title="Open Inventory & Brand Dossier">
          <div class="relative">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect x="7" y="9" width="14" height="15" rx="3.5" fill="#926239" stroke="#5C3B1E" stroke-width="1.5"/>
              <path d="M10 9V7C10 5.5 11.5 4.5 14 4.5C16.5 4.5 18 5.5 18 7V9" stroke="#5C3B1E" stroke-width="1.5" stroke-linecap="round"/>
              <rect x="9" y="15" width="10" height="7" rx="2" fill="#B48153" stroke="#5C3B1E" stroke-width="1.2"/>
              <line x1="14" y1="15" x2="14" y2="18" stroke="#5C3B1E" stroke-width="1.2"/>
              <circle cx="14" cy="12" r="1" fill="#FFD700"/>
            </svg>
            <span class="inventory-badge" id="inventoryBadgeCount">${completedStations.length}</span>
          </div>
          <span class="hud-card-label">Inventory</span>
        </button>

        <!-- Bottom-Center: 4-DOT WALL PROGRESS INDICATORS -->
        <div class="wall-progress-capsule">
          ${[0, 1, 2, 3].map(idx => `
            <button 
              class="wall-dot-pill ${idx === activeWallIndex ? 'active' : ''}" 
              data-wall="${idx}" 
              title="Jump to Wall ${idx + 1}: ${PAVILIONS_DATA[idx].name}">
            </button>
          `).join('')}
        </div>

        <!-- Bottom-Right: HINT ICON (Rounded Card Button) -->
        <button id="btnOpenHint" class="hud-card-btn" title="Open Carnival Maestro's Hint">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 5C10.686 5 8 7.686 8 11C8 13.08 9.07 14.9 10.7 15.95C11.15 16.24 11.4 16.7 11.4 17.2V18.5C11.4 19.05 11.85 19.5 12.4 19.5H15.6C16.15 19.5 16.6 19.05 16.6 18.5V17.2C16.6 16.7 16.85 16.24 17.3 15.95C18.93 14.9 20 13.08 20 11C20 7.686 17.314 5 14 5Z" fill="#F59E0B" stroke="#D97706" stroke-width="1.2"/>
            <rect x="12" y="20.5" width="4" height="2" rx="1" fill="#9CA3AF"/>
            <line x1="14" y1="8" x2="14" y2="13" stroke="#FFFBEB" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <span class="hud-card-label">Hint</span>
        </button>

      </footer>

      <!-- POPUP MODALS CONTAINER -->
      <div id="activityModalContainer" class="hidden"></div>

    </div>
  `;
}
