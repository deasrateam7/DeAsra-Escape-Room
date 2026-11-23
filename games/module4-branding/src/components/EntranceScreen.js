/**
 * Entrance & Welcome Screen Component
 * Renders the initial carnival entrance, grand arch, chandeliers, welcome messaging,
 * introduction card, and glowing START CARNIVAL button.
 */

import { renderArchway } from './Archway.js';
import { renderChandelier } from './Chandelier.js';
import { renderVelvetCurtains } from './VelvetCurtains.js';
import { CARNIVAL_METADATA } from '../data/pavilionsData.js';

export function renderEntranceScreen() {
  return `
    <div id="entranceScreen" class="fade-in-stage relative z-10 flex flex-col items-center justify-between min-h-screen px-4 py-8 pb-20">
      
      <!-- Ambient Chandeliers -->
      ${renderChandelier(1.1, true)}
      <div class="hidden md:block">${renderChandelier(0.7, false)}</div>
      
      <!-- Top Grand Carnival Archway -->
      <div class="w-full max-w-5xl mt-12 md:mt-16 mb-4">
        ${renderArchway()}
      </div>

      <!-- Welcome Messaging & Callout Container -->
      <div class="relative z-20 flex flex-col items-center text-center max-w-4xl mx-auto px-4 -mt-16 sm:-mt-20 md:-mt-24 space-y-6">
        
        <!-- Main Title, Subtitle & Tagline -->
        <div class="space-y-3">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-semibold tracking-widest uppercase shadow-lg">
            <span>✨</span> Grand Educational Premiere <span>✨</span>
          </div>

          <h1 class="text-4xl sm:text-5xl md:text-6xl font-black font-display gold-bevel-text tracking-wider uppercase">
            ${CARNIVAL_METADATA.title}
          </h1>

          <p class="text-lg sm:text-xl md:text-2xl font-serif text-amber-200/95 font-medium tracking-wide">
            ${CARNIVAL_METADATA.subtitle}
          </p>

          <!-- Tagline with Diamond Accents -->
          <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm md:text-base text-amber-400 font-semibold tracking-wider pt-1">
            <span>Discover who you are</span>
            <span class="text-amber-500">◆</span>
            <span>Build your identity</span>
            <span class="text-amber-500">◆</span>
            <span>Connect with others</span>
            <span class="text-amber-500">◆</span>
            <span>Own your spotlight</span>
          </div>
        </div>

        <!-- Opulent Introduction Card with Golden Filigree Frame -->
        <div class="golden-frame-card p-6 sm:p-8 max-w-2xl mx-auto text-center relative overflow-hidden">
          <!-- Corner Filigree Flourishes -->
          <svg class="corner-flourish corner-top-left" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 2h8c0 4.418-3.582 8-8 8V2z" opacity="0.3"/>
            <path d="M2 2v10c1.5 0 4-1 5-3s2-4.5 3-5 2-2 2-2H2z" fill="var(--gold-primary)"/>
          </svg>
          <svg class="corner-flourish corner-top-right" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 2h8c0 4.418-3.582 8-8 8V2z" opacity="0.3"/>
            <path d="M2 2v10c1.5 0 4-1 5-3s2-4.5 3-5 2-2 2-2H2z" fill="var(--gold-primary)"/>
          </svg>
          <svg class="corner-flourish corner-bottom-left" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 2h8c0 4.418-3.582 8-8 8V2z" opacity="0.3"/>
            <path d="M2 2v10c1.5 0 4-1 5-3s2-4.5 3-5 2-2 2-2H2z" fill="var(--gold-primary)"/>
          </svg>
          <svg class="corner-flourish corner-bottom-right" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 2h8c0 4.418-3.582 8-8 8V2z" opacity="0.3"/>
            <path d="M2 2v10c1.5 0 4-1 5-3s2-4.5 3-5 2-2 2-2H2z" fill="var(--gold-primary)"/>
          </svg>

          <!-- Introduction Copy -->
          <p class="text-sm sm:text-base md:text-lg text-rose-100/90 leading-relaxed font-sans font-normal">
            "${CARNIVAL_METADATA.introduction}"
          </p>

          <!-- Pavilion Sneak Peek Badges Aligned with Reference Image -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5 pt-5 border-t border-amber-500/25">
            <div class="flex flex-col items-center p-2 rounded-lg bg-rose-950/60 border border-rose-600/40">
              <span class="text-lg mb-1">🪞</span>
              <span class="text-[10px] sm:text-xs font-bold text-rose-300">I. Self-Discovery</span>
            </div>
            <div class="flex flex-col items-center p-2 rounded-lg bg-emerald-950/60 border border-emerald-600/40">
              <span class="text-lg mb-1">📱</span>
              <span class="text-[10px] sm:text-xs font-bold text-emerald-300">II. Digital Identity</span>
            </div>
            <div class="flex flex-col items-center p-2 rounded-lg bg-slate-900/70 border border-sky-600/40">
              <span class="text-lg mb-1">🤝</span>
              <span class="text-[10px] sm:text-xs font-bold text-sky-300">III. Connection</span>
            </div>
            <div class="flex flex-col items-center p-2 rounded-lg bg-purple-950/60 border border-purple-600/40">
              <span class="text-lg mb-1">👑</span>
              <span class="text-[10px] sm:text-xs font-bold text-purple-300">IV. Spotlight Stage</span>
            </div>
          </div>
        </div>

        <!-- Glowing START CARNIVAL Button -->
        <div class="pt-4 pb-2">
          <button id="btnStartCarnival" class="btn-start-carnival group" title="Enter The Brand Carnival Grounds">
            <span class="text-xl">🎟️</span>
            <span>START CARNIVAL</span>
            <span class="inline-block transition-transform duration-300 group-hover:translate-x-1.5">➔</span>
          </button>
        </div>

        <!-- Subtle hint -->
        <div class="text-xs text-amber-300/70 tracking-widest uppercase font-serif">
          ✦ Step through the gilded arch into the four pavilions ✦
        </div>

      </div>

    </div>
  `;
}
