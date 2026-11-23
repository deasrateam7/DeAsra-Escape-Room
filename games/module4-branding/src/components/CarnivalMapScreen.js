/**
 * The Brand Carnival - 3D Interactive Room Concourse
 * Structure, Architecture & Perspective derived from Reference Image 1:
 * - Enclosed 3D physical room with left angled wall, main back wall, right angled wall
 * - Foreground projecting 3D interactive console angled toward the player
 * - Wall-mounted interactive displays, consoles, and architectural boiserie
 * - Four dedicated walls corresponding to the 4 pavilions:
 *     Wall 0: Self-Discovery (Burgundy & Gold)
 *     Wall 1: Digital Identity (Emerald Green & Gold)
 *     Wall 2: Connection (Navy Blue & Gold)
 *     Wall 3: Spotlight Stage (Royal Purple Velvet & Gold)
 * - Clean, continuous polished marble floor with natural reflections (NO floor logo)
 */

import { PAVILIONS_DATA } from '../data/pavilionsData.js';

export function renderCarnivalMapScreen(activeWallIndex = 0) {
  const pavilion = PAVILIONS_DATA[activeWallIndex] || PAVILIONS_DATA[0];

  const themeClasses = [
    'theme-self-discovery',
    'theme-digital-identity',
    'theme-connection',
    'theme-spotlight-stage'
  ];
  const currentTheme = themeClasses[activeWallIndex] || themeClasses[0];

  const objectives = [
    '🎯 CURRENT OBJECTIVE: Wall 1: Gaze into the Grand Mirror of Self & match your 5 Brand Pillars on the console!',
    '🎯 CURRENT OBJECTIVE: Wall 2: Audit your social presence on the Ecosystem Wall & solve the Myth vs Fact terminal!',
    '🎯 CURRENT OBJECTIVE: Wall 3: Master the 5-Step Conversation Script & explore global networks at the Antique Globe!',
    '🎯 CURRENT OBJECTIVE: Wall 4: Ascend the Spotlight Stage, calibrate your Elevator Pitch & verify the Reputation Checkpoints!'
  ];

  return `
    <div id="carnivalMapScreen" class="fade-in-stage relative z-10 w-full h-screen overflow-hidden ${currentTheme}">
      
      <!-- TOP HUD BAR (Matching Reference Image 1) -->
      <header class="room-hud-top">
        <div class="flex items-center gap-3">
          <button id="btnOpenMapModal" class="hud-pill-btn" title="View Carnival Concourse Blueprint">
            <span class="text-base">🗺️</span>
            <span>Maps</span>
          </button>

          <button id="btnBackToEntrance" class="hud-pill-btn" title="Return to Grand Welcome Arch">
            <span>‹</span>
            <span>Entrance</span>
          </button>
        </div>

        <!-- Center Objective Capsule -->
        <div class="objective-capsule">
          <span class="text-xs sm:text-sm font-semibold text-amber-200 tracking-wide truncate">
            ${objectives[activeWallIndex]}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button id="btnOpenSettingsModal" class="hud-pill-btn" title="Settings & Guide">
            <span>⚙️</span>
            <span class="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      <!-- WALL NAVIGATION CHEVRONS (Left & Right Edges) -->
      <button id="btnPrevWall" class="nav-wall-btn nav-wall-left" title="Previous Pavilion Wall (Left Arrow)">
        <span>‹</span>
      </button>

      <button id="btnNextWall" class="nav-wall-btn nav-wall-right" title="Next Pavilion Wall (Right Arrow)">
        <span>›</span>
      </button>

      <!-- THE 3D ROOM VIEWPORT & PHYSICAL ARCHITECTURE -->
      <div class="room-viewport">
        <div class="room-3d-space">
          
          <!-- Ceiling with Beams and Ambient Downlights -->
          <div class="room-ceiling">
            <div class="ceiling-beam" style="left: 20%;"></div>
            <div class="ceiling-beam" style="left: 45%;"></div>
            <div class="ceiling-beam" style="left: 70%;"></div>
            <div class="ceiling-downlight" style="left: 28%;"></div>
            <div class="ceiling-downlight" style="left: 52%;"></div>
            <div class="ceiling-downlight" style="left: 76%;"></div>
          </div>

          <!-- Continuous Clean Polished Veined Marble Floor (NO Floor Logo) -->
          <div class="room-floor">
            <div class="floor-specular-reflection"></div>
          </div>

          <!-- ==========================================
               LEFT ANGLED WALL (Receding in 3D Perspective)
               ========================================== -->
          <aside class="room-wall-left">
            ${renderLeftWallContent(activeWallIndex)}
          </aside>

          <!-- ==========================================
               MAIN BACK WALL (Front-Facing Perspective Center)
               ========================================== -->
          <section class="room-wall-center">
            ${renderCenterWallContent(activeWallIndex, pavilion)}
          </section>

          <!-- ==========================================
               RIGHT ANGLED WALL (Receding in 3D Perspective)
               ========================================== -->
          <aside class="room-wall-right">
            ${renderRightWallContent(activeWallIndex)}
          </aside>

          <!-- ==========================================
               FOREGROUND 3D PROJECTING CONSOLE (Matching Ref Image 1)
               Tilted in physical perspective with interactive controls
               ========================================== -->
          <div class="foreground-3d-console" id="foregroundConsole">
            ${renderForegroundConsole(activeWallIndex)}
          </div>

        </div>
      </div>

      <!-- BOTTOM HUD BAR (4-Dot Indicators & Action Buttons) -->
      <footer class="room-hud-bottom">
        <div class="flex items-center justify-between w-full max-w-6xl px-6">
          
          <!-- Left: Dossier / Inventory Pill -->
          <button id="btnOpenDossier" class="hud-pill-btn" title="View Brand Dossier & Unlocks">
            <span>🎒</span>
            <span class="hidden sm:inline">Brand Dossier</span>
          </button>

          <!-- Center: 4 Wall Indicator Dots (Corresponding to the 4 Pavilions) -->
          <div class="wall-dots-container">
            <div class="text-[11px] font-mono text-amber-300 mr-2 uppercase tracking-wider hidden sm:block">
              Wall ${activeWallIndex + 1} of 4:
            </div>
            ${[0, 1, 2, 3].map(idx => `
              <button 
                class="wall-dot ${idx === activeWallIndex ? 'active' : ''}" 
                data-wall="${idx}" 
                title="Switch to Wall ${idx + 1}: ${PAVILIONS_DATA[idx].name}">
              </button>
            `).join('')}
          </div>

          <!-- Right: Hint / Guide Pill -->
          <button id="btnOpenHint" class="hud-pill-btn" title="Get Carnival Hint">
            <span>💡</span>
            <span class="hidden sm:inline">Hint</span>
          </button>

        </div>
      </footer>

      <!-- POPUP MODALS (Maps Blueprint, Dossier, Hint) -->
      <div id="modalContainer" class="hidden"></div>

    </div>
  `;
}

/* ==========================================================================
   WALL CONTENT RENDERERS BY PAVILION
   ========================================================================== */

function renderLeftWallContent(wallIndex) {
  if (wallIndex === 0) {
    // Wall 1: Self-Discovery (Burgundy) - The 5 Core Pillars Board
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-amber-300 uppercase tracking-widest">Core Pillars Board</span>
          <span class="text-xs">🪞</span>
        </div>
        <p class="text-[11px] text-rose-200/80 mb-3">Audit your authentic foundation across the 5 signature brand pillars:</p>
        <div class="space-y-2">
          ${[
            { name: '1. Passions', desc: 'What sparks your natural energy & curiosity' },
            { name: '2. Strengths', desc: 'Your unfair advantages & repeatable mastery' },
            { name: '3. Values', desc: 'Non-negotiable ethical compass & operating principles' },
            { name: '4. Fulfillment', desc: 'Work that delivers purpose beyond vanity metrics' },
            { name: '5. Improvement', desc: 'Deliberate growth edge for consistent evolution' }
          ].map(p => `
            <div class="p-2 rounded bg-rose-950/60 border border-amber-500/25 hover:border-amber-400 cursor-pointer transition-all">
              <div class="text-xs font-bold text-amber-300">${p.name}</div>
              <div class="text-[10px] text-slate-300 leading-tight">${p.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (wallIndex === 1) {
    // Wall 2: Digital Identity (Emerald Green) - Platform Architecture Board
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-emerald-300 uppercase tracking-widest">Platform Matching</span>
          <span class="text-xs">📱</span>
        </div>
        <p class="text-[11px] text-emerald-200/80 mb-3">Align your brand voice with the optimal ecosystem:</p>
        <div class="space-y-2">
          <div class="p-2.5 rounded bg-emerald-950/60 border border-emerald-500/30">
            <div class="flex items-center gap-2 text-xs font-bold text-sky-400">
              <span>💼 LinkedIn</span>
            </div>
            <div class="text-[10px] text-slate-300 mt-0.5">High-trust authority, industry insights, and career capital.</div>
          </div>
          <div class="p-2.5 rounded bg-emerald-950/60 border border-emerald-500/30">
            <div class="flex items-center gap-2 text-xs font-bold text-pink-400">
              <span>📸 Instagram</span>
            </div>
            <div class="text-[10px] text-slate-300 mt-0.5">Visual aesthetic, authentic behind-the-scenes, community culture.</div>
          </div>
          <div class="p-2.5 rounded bg-emerald-950/60 border border-emerald-500/30">
            <div class="flex items-center gap-2 text-xs font-bold text-red-400">
              <span>▶️ YouTube</span>
            </div>
            <div class="text-[10px] text-slate-300 mt-0.5">Long-form mastery, deep-dive education, evergreen presence.</div>
          </div>
        </div>
      </div>
    `;
  } else if (wallIndex === 2) {
    // Wall 3: Connection (Navy Blue) - Networking Lounge Area
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-sky-300 uppercase tracking-widest">Networking Lounge</span>
          <span class="text-xs">🤝</span>
        </div>
        <p class="text-[11px] text-sky-200/80 mb-2">High-trust dialogue atmosphere & scenario screen:</p>
        <div class="h-28 rounded-lg overflow-hidden border border-amber-500/30 bg-black/50 relative flex items-center justify-center p-2 text-center">
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
          <div class="relative z-10 text-[11px] text-amber-200 font-serif">
            "Your network is not who you know, but who trusts what you stand for."
          </div>
        </div>
        <div class="mt-3 text-[10px] text-slate-300 space-y-1">
          <div>🛋️ 2 Luxury Armchairs & Dialogue Setting</div>
          <div>☕ Reciprocity Coffee & Discussion Table</div>
        </div>
      </div>
    `;
  } else {
    // Wall 4: Spotlight Stage (Royal Purple) - Pitch Preparation Station
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-purple-300 uppercase tracking-widest">Pitch Preparation</span>
          <span class="text-xs">🎤</span>
        </div>
        <p class="text-[11px] text-purple-200/80 mb-2">Structure your 60-second signature showcase:</p>
        <div class="space-y-2">
          <div class="p-2 rounded bg-purple-950/60 border border-purple-500/30 text-[11px]">
            <span class="font-bold text-amber-300">1. The Hook:</span>
            <div class="text-[10px] text-slate-300">The counter-intuitive problem you solve.</div>
          </div>
          <div class="p-2 rounded bg-purple-950/60 border border-purple-500/30 text-[11px]">
            <span class="font-bold text-amber-300">2. Proven Proof:</span>
            <div class="text-[10px] text-slate-300">Concrete measurable impact & credibility.</div>
          </div>
          <div class="p-2 rounded bg-purple-950/60 border border-purple-500/30 text-[11px]">
            <span class="font-bold text-amber-300">3. The Invitation:</span>
            <div class="text-[10px] text-slate-300">Clear, friction-free collaboration call-to-action.</div>
          </div>
        </div>
      </div>
    `;
  }
}

function renderCenterWallContent(wallIndex, pavilion) {
  if (wallIndex === 0) {
    // Wall 1: Self-Discovery - Illuminated Grand Mirror of Self
    return `
      <div class="center-feature-mount">
        <!-- Station Header Banner -->
        <div class="station-header-plaque w-full max-w-lg mb-2">
          <div class="text-center w-full">
            <h3 class="text-lg font-black font-display text-amber-300 uppercase tracking-widest">
              PAVILION I: SELF-DISCOVERY
            </h3>
            <p class="text-[11px] text-amber-200/80">The Grand Illuminated Mirror of Identity</p>
          </div>
        </div>

        <!-- The Grand Vanity Arch Mirror with 16 Marquee Bulbs & Stepped Dais -->
        <div class="relative w-80 sm:w-96 h-96 flex flex-col items-center justify-center">
          
          <!-- Outer Arch with Glowing Bulbs -->
          <svg class="w-full h-full drop-shadow-2xl" viewBox="0 0 320 380" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="mirrorGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFF2B2" />
                <stop offset="50%" stop-color="#D4AF37" />
                <stop offset="100%" stop-color="#8C6710" />
              </linearGradient>
              <radialGradient id="mirrorReflection" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stop-color="#FFF8E7" stop-opacity="0.3" />
                <stop offset="40%" stop-color="#FFEAA7" stop-opacity="0.15" />
                <stop offset="100%" stop-color="#140207" stop-opacity="0.8" />
              </radialGradient>
            </defs>

            <!-- Arch Frame -->
            <path d="M40 380 V160 C40 80 280 80 280 160 V380 Z" fill="#24050F" stroke="url(#mirrorGold)" stroke-width="8" />
            <path d="M54 380 V160 C54 95 266 95 266 160 V380 Z" fill="url(#mirrorReflection)" stroke="url(#mirrorGold)" stroke-width="2" />
            
            <!-- Stepped Bronze Dais at base -->
            <ellipse cx="160" cy="360" rx="140" ry="24" fill="url(#mirrorGold)" stroke="#66460C" stroke-width="2" />
            <ellipse cx="160" cy="355" rx="120" ry="18" fill="#420A1C" />

            <!-- 16 Glowing Marquee Bulbs around mirror arch -->
            ${[
              {x: 48, y: 320}, {x: 48, y: 260}, {x: 48, y: 200}, {x: 58, y: 150},
              {x: 82, y: 110}, {x: 120, y: 84}, {x: 160, y: 76}, {x: 200, y: 84},
              {x: 238, y: 110}, {x: 262, y: 150}, {x: 272, y: 200}, {x: 272, y: 260},
              {x: 272, y: 320}
            ].map(b => `
              <circle cx="${b.x}" cy="${b.y}" r="6" fill="#FFFBEB" stroke="#D4AF37" stroke-width="1.5" class="marquee-bulb" />
            `).join('')}
          </svg>

          <!-- Inside the Mirror: Interactive Self-Audit Prompt Overlay -->
          <div class="absolute inset-x-12 top-28 bottom-24 flex flex-col items-center justify-center text-center p-4">
            <span class="text-3xl mb-1">✨</span>
            <div class="text-xs font-serif font-bold text-amber-200 uppercase tracking-widest mb-1">
              Who are you when no one is watching?
            </div>
            <p class="text-[10px] text-rose-100/80 mb-3 leading-tight">
              Your personal brand is not a costume; it is the truth of your character magnified.
            </p>
            <div class="px-3 py-1 bg-amber-500/20 border border-amber-400/50 rounded-full text-[10px] font-mono text-amber-300">
              Touch Console to Calibrate
            </div>
          </div>
        </div>

        <!-- Velvet Ottoman Reflection Seat -->
        <div class="text-center mt-1">
          <span class="text-xs text-amber-300/80 font-serif">🛋️ Plush Burgundy Velvet Ottoman & Dais</span>
        </div>
      </div>
    `;
  } else if (wallIndex === 1) {
    // Wall 2: Digital Identity - Social Ecosystem Wall
    return `
      <div class="center-feature-mount">
        <div class="station-header-plaque w-full max-w-lg mb-2">
          <div class="text-center w-full">
            <h3 class="text-lg font-black font-display text-emerald-300 uppercase tracking-widest">
              PAVILION II: DIGITAL IDENTITY
            </h3>
            <p class="text-[11px] text-emerald-200/80">The Social Ecosystem Wall & Platform Terminal</p>
          </div>
        </div>

        <!-- Master Social Ecosystem Architectural Display Screen -->
        <div class="w-full max-w-xl p-5 rounded-2xl bg-emerald-950/80 border-2 border-emerald-500/50 shadow-2xl relative">
          <div class="flex items-center justify-between pb-3 border-b border-emerald-500/30 mb-4">
            <span class="text-xs font-bold text-emerald-300 uppercase font-mono">Channel Architecture Matrix</span>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">Active Audit</span>
          </div>

          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="p-3 rounded-xl bg-black/40 border border-sky-500/40 hover:bg-sky-950/40 cursor-pointer transition-all">
              <span class="text-2xl mb-1 block">💼</span>
              <div class="text-xs font-bold text-sky-400">LinkedIn</div>
              <div class="text-[9px] text-slate-300 mt-1">Professional Capital</div>
              <div class="mt-2 text-[10px] font-mono text-emerald-300 bg-black/50 py-0.5 rounded">Trust: 94%</div>
            </div>

            <div class="p-3 rounded-xl bg-black/40 border border-pink-500/40 hover:bg-pink-950/40 cursor-pointer transition-all">
              <span class="text-2xl mb-1 block">📸</span>
              <div class="text-xs font-bold text-pink-400">Instagram</div>
              <div class="text-[9px] text-slate-300 mt-1">Culture & Voice</div>
              <div class="mt-2 text-[10px] font-mono text-emerald-300 bg-black/50 py-0.5 rounded">Reach: 88%</div>
            </div>

            <div class="p-3 rounded-xl bg-black/40 border border-red-500/40 hover:bg-red-950/40 cursor-pointer transition-all">
              <span class="text-2xl mb-1 block">▶️</span>
              <div class="text-xs font-bold text-red-400">YouTube</div>
              <div class="text-[9px] text-slate-300 mt-1">Evergreen Authority</div>
              <div class="mt-2 text-[10px] font-mono text-emerald-300 bg-black/50 py-0.5 rounded">Depth: 96%</div>
            </div>
          </div>

          <div class="mt-4 p-2.5 rounded-lg bg-black/60 border border-emerald-500/30 text-center">
            <span class="text-[11px] text-emerald-200">
              ✨ Match your core brand narrative uniformly across all 3 platforms.
            </span>
          </div>
        </div>

        <div class="text-center mt-3">
          <span class="text-xs text-emerald-300/80 font-serif">💻 Executive Hashtag (#) Desk Terminal Ready</span>
        </div>
      </div>
    `;
  } else if (wallIndex === 2) {
    // Wall 3: Connection - 5-Step Conversation Script Board
    return `
      <div class="center-feature-mount">
        <div class="station-header-plaque w-full max-w-lg mb-2">
          <div class="text-center w-full">
            <h3 class="text-lg font-black font-display text-sky-300 uppercase tracking-widest">
              PAVILION III: CONNECTION
            </h3>
            <p class="text-[11px] text-sky-200/80">The 5-Step Conversation Script Architecture</p>
          </div>
        </div>

        <div class="w-full max-w-xl p-5 rounded-2xl bg-slate-900/85 border-2 border-sky-500/50 shadow-2xl">
          <div class="space-y-2.5">
            ${[
              { num: '1', title: 'Introduce Yourself', desc: 'State who you serve and the specific problem you solve (15s).' },
              { num: '2', title: 'Share Your Interests', desc: 'Reveal authentic passions that ignite genuine mutual curiosity.' },
              { num: '3', title: 'Highlight Your Skills', desc: 'Share unique expertise through a concrete, humble story.' },
              { num: '4', title: 'Ask an Insightful Question', desc: 'Pass the conversational baton and practice active listening.' },
              { num: '5', title: 'Find a Common Ground', desc: 'Anchor the relationship in shared values, not transactional asks.' }
            ].map(step => `
              <div class="flex items-center gap-3 p-2.5 rounded-lg bg-black/40 border border-sky-500/25 hover:border-amber-400 cursor-pointer transition-all">
                <span class="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0">
                  ${step.num}
                </span>
                <div class="text-left">
                  <div class="text-xs font-bold text-sky-300">${step.title}</div>
                  <div class="text-[10px] text-slate-300 leading-tight">${step.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="text-center mt-3">
          <span class="text-xs text-sky-300/80 font-serif">🌐 Antique Standing Brass Globe on Pedestal</span>
        </div>
      </div>
    `;
  } else {
    // Wall 4: Spotlight Stage - The Authenticity Coliseum
    return `
      <div class="center-feature-mount">
        <div class="station-header-plaque w-full max-w-lg mb-2">
          <div class="text-center w-full">
            <h3 class="text-lg font-black font-display text-purple-300 uppercase tracking-widest">
              PAVILION IV: SPOTLIGHT STAGE
            </h3>
            <p class="text-[11px] text-purple-200/80">The Authentic Showcase Coliseum & Coronation</p>
          </div>
        </div>

        <!-- Elevated Circular Stage with Stepped Brass Risers & Vintage Mic -->
        <div class="relative w-80 sm:w-96 h-80 flex flex-col items-center justify-center">
          
          <!-- Large Backdrop Screen: "Pitch Yourself with Authenticity" -->
          <div class="absolute top-2 w-72 sm:w-80 p-4 rounded-xl bg-purple-950/90 border-2 border-purple-400/60 text-center shadow-xl">
            <div class="text-sm font-display font-black text-amber-300 uppercase tracking-wider">
              Pitch Yourself with Authenticity
            </div>
            <div class="text-lg text-amber-400 mt-1">★ ★ ★ ★ ★</div>
            <p class="text-[10px] text-purple-200/80 mt-1">When your voice aligns with your truth, you become undeniable.</p>
          </div>

          <!-- Stepped Circular Brass Risers & Illuminated Rings -->
          <div class="absolute bottom-6 w-72 h-20 rounded-full border-4 border-amber-500/80 bg-gradient-to-r from-purple-900 via-amber-700/50 to-purple-900 shadow-2xl flex items-center justify-center">
            <div class="w-56 h-14 rounded-full border-2 border-purple-300/70 bg-purple-950/80 flex items-center justify-center">
              <span class="text-2xl animate-bounce">🎙️</span>
            </div>
          </div>
        </div>

        <div class="text-center mt-2">
          <span class="text-xs text-purple-300/80 font-serif">👑 Claim Your Personal Brand Champion Coronation</span>
        </div>
      </div>
    `;
  }
}

function renderRightWallContent(wallIndex) {
  if (wallIndex === 0) {
    // Wall 1: Self-Discovery - Quiz Booth & Identity Card Kiosk
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-amber-300 uppercase tracking-widest">Quiz Booth</span>
          <span class="text-xs">🎪</span>
        </div>
        <div class="p-3 rounded-lg bg-rose-950/60 border border-amber-500/30 text-center mb-3">
          <div class="text-2xl mb-1">❓</div>
          <div class="text-xs font-bold text-amber-200">"I Am..." Identity Assessment</div>
          <div class="text-[10px] text-slate-300 mt-1">Complete 3 reflection prompts to generate your Brand Persona ID.</div>
        </div>
        <div class="space-y-1.5 text-[10px] text-slate-300">
          <div>🏛️ Antique Portrait Gallery</div>
          <div>🌿 White Ceramic Potted Palms</div>
        </div>
      </div>
    `;
  } else if (wallIndex === 1) {
    // Wall 2: Digital Identity - Myth vs Fact Terminal
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-emerald-300 uppercase tracking-widest">Myth vs Fact</span>
          <span class="text-xs">⚖️</span>
        </div>
        <div class="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-center mb-3">
          <div class="text-xs font-semibold text-emerald-200 mb-2">
            "Personal branding means boasting about accomplishments."
          </div>
          <div class="grid grid-cols-2 gap-2 mt-2">
            <button class="py-1 px-2 rounded bg-rose-800 text-white text-[10px] font-bold hover:bg-rose-700 transition">
              MYTH
            </button>
            <button class="py-1 px-2 rounded bg-emerald-700 text-white text-[10px] font-bold hover:bg-emerald-600 transition">
              FACT
            </button>
          </div>
        </div>
        <div class="text-[10px] text-slate-300">
          <div>🏆 Scenario Challenge Podium</div>
          <div>🪟 Arched Sunlit Garden Window</div>
        </div>
      </div>
    `;
  } else if (wallIndex === 2) {
    // Wall 3: Connection - Connection Reception Desk
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-sky-300 uppercase tracking-widest">Reception Kiosk</span>
          <span class="text-xs">👥</span>
        </div>
        <div class="p-3 rounded-lg bg-slate-900/60 border border-sky-500/30 text-center mb-3">
          <div class="text-2xl mb-1">🤝</div>
          <div class="text-xs font-bold text-sky-200">Strategic Reciprocity</div>
          <div class="text-[10px] text-slate-300 mt-1">Always enter every professional conversation with an intent to provide value first.</div>
        </div>
        <div class="text-[10px] text-slate-300">
          <div>📜 Wall-mounted Dialogue Scroll</div>
          <div>💡 Warm Frosted Globe Sconces</div>
        </div>
      </div>
    `;
  } else {
    // Wall 4: Spotlight Stage - Reputation Checkpoint Board
    return `
      <div class="wall-display-frame">
        <div class="station-header-plaque">
          <span class="text-xs font-bold font-serif text-purple-300 uppercase tracking-widest">Reputation Checkpoint</span>
          <span class="text-xs">🛡️</span>
        </div>
        <p class="text-[11px] text-purple-200/80 mb-2">The 3 Essential Brand Filters:</p>
        <div class="space-y-2 text-[10px] text-slate-200">
          <div class="flex items-start gap-2 p-2 rounded bg-purple-950/60 border border-purple-500/30">
            <span class="text-emerald-400 font-bold">✓</span>
            <div>
              <span class="font-bold text-amber-300">The News Test:</span>
              <div>Would you be proud if your message was tomorrow's headline?</div>
            </div>
          </div>
          <div class="flex items-start gap-2 p-2 rounded bg-purple-950/60 border border-purple-500/30">
            <span class="text-emerald-400 font-bold">✓</span>
            <div>
              <span class="font-bold text-amber-300">The Cooling-Off Rule:</span>
              <div>Pause 24 hours before responding to public controversy.</div>
            </div>
          </div>
          <div class="flex items-start gap-2 p-2 rounded bg-purple-950/60 border border-purple-500/30">
            <span class="text-emerald-400 font-bold">✓</span>
            <div>
              <span class="font-bold text-amber-300">The Association Check:</span>
              <div>Ensure partnerships reinforce, not dilute, your brand equity.</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

/* ==========================================================================
   FOREGROUND 3D CONSOLE CONTENT RENDERER
   Tilted in perspective at bottom-left (Directly matching Ref Image 1)
   ========================================================================== */

function renderForegroundConsole(wallIndex) {
  if (wallIndex === 0) {
    // Self-Discovery Console: Scan & Match Identity Pillars
    return `
      <div class="console-bezel-screen">
        <div class="flex items-center justify-between pb-2 border-b border-amber-500/30 mb-3">
          <span class="text-xs font-bold text-amber-300 font-mono tracking-wider">SCAN & MATCH • PILLARS</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">ONLINE</span>
        </div>
        <p class="text-[10px] text-rose-200/90 mb-3">Select your dominant personal branding archetype:</p>
        <div class="space-y-2">
          <button class="w-full text-left p-2 rounded bg-black/60 border border-amber-500/30 hover:border-amber-400 text-[11px] text-amber-200 flex items-center justify-between transition">
            <span>✨ The Visionary Architect</span>
            <span class="text-amber-400">Select</span>
          </button>
          <button class="w-full text-left p-2 rounded bg-black/60 border border-amber-500/30 hover:border-amber-400 text-[11px] text-amber-200 flex items-center justify-between transition">
            <span>🤝 The Community Catalyst</span>
            <span class="text-amber-400">Select</span>
          </button>
          <button class="w-full text-left p-2 rounded bg-black/60 border border-amber-500/30 hover:border-amber-400 text-[11px] text-amber-200 flex items-center justify-between transition">
            <span>🔬 The Deep Master & Craftsman</span>
            <span class="text-amber-400">Select</span>
          </button>
        </div>
        <div class="mt-3 pt-2 border-t border-amber-500/20 flex justify-end">
          <button class="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold hover:scale-105 transition shadow-lg">
            SUBMIT SCAN
          </button>
        </div>
      </div>
    `;
  } else if (wallIndex === 1) {
    // Digital Identity Console: Platform Ecosystem Audit
    return `
      <div class="console-bezel-screen">
        <div class="flex items-center justify-between pb-2 border-b border-emerald-500/30 mb-3">
          <span class="text-xs font-bold text-emerald-300 font-mono tracking-wider">DIGITAL PROFILE AUDITOR</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">ONLINE</span>
        </div>
        <p class="text-[10px] text-emerald-200/90 mb-2">Target Audience Alignment:</p>
        <div class="space-y-2">
          <div class="flex items-center justify-between p-2 rounded bg-black/60 border border-emerald-500/30 text-[11px]">
            <span class="text-emerald-300">Executive & B2B Stakeholders</span>
            <span class="font-bold text-sky-400">LinkedIn Priority</span>
          </div>
          <div class="flex items-center justify-between p-2 rounded bg-black/60 border border-emerald-500/30 text-[11px]">
            <span class="text-emerald-300">Creative & Visual Community</span>
            <span class="font-bold text-pink-400">Instagram Priority</span>
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-emerald-500/20 flex justify-end">
          <button class="px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 text-black text-xs font-bold hover:scale-105 transition shadow-lg">
            AUDIT CHANNELS
          </button>
        </div>
      </div>
    `;
  } else if (wallIndex === 2) {
    // Connection Console: Conversation Simulator
    return `
      <div class="console-bezel-screen">
        <div class="flex items-center justify-between pb-2 border-b border-sky-500/30 mb-3">
          <span class="text-xs font-bold text-sky-300 font-mono tracking-wider">CONVERSATION SIMULATOR</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">ONLINE</span>
        </div>
        <p class="text-[10px] text-sky-200/90 mb-2">Craft your opening conversation hook:</p>
        <input type="text" placeholder="e.g. I help founders scale without burnout..." class="w-full p-2 rounded bg-black/70 border border-sky-500/30 text-[11px] text-sky-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 mb-2">
        <div class="mt-2 pt-2 border-t border-sky-500/20 flex justify-end">
          <button class="px-4 py-1.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-400 text-black text-xs font-bold hover:scale-105 transition shadow-lg">
            PRACTICE DIALOGUE
          </button>
        </div>
      </div>
    `;
  } else {
    // Spotlight Stage Console: Elevator Pitch Launcher
    return `
      <div class="console-bezel-screen">
        <div class="flex items-center justify-between pb-2 border-b border-purple-500/30 mb-3">
          <span class="text-xs font-bold text-purple-300 font-mono tracking-wider">ELEVATOR PITCH LAUNCHER</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">ONLINE</span>
        </div>
        <p class="text-[10px] text-purple-200/90 mb-2">Test your 30s spotlight presentation:</p>
        <div class="p-2.5 rounded bg-black/60 border border-purple-500/30 text-[11px] text-purple-200">
          "I am [Name], and I empower [Audience] to achieve [Transformation] through [Unique Approach]."
        </div>
        <div class="mt-3 pt-2 border-t border-purple-500/20 flex justify-end">
          <button class="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-purple-400 text-black text-xs font-bold hover:scale-105 transition shadow-lg">
            TAKE THE STAGE 🎤
          </button>
        </div>
      </div>
    `;
  }
}
