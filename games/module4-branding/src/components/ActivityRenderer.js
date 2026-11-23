/**
 * The Brand Carnival - Interactive Activity & Modal Engine
 * Provides fully working educational activities, quizzes, video theaters,
 * reflection journals, scenario dilemmas, XP awards, and badge unlocking.
 */

import { PAVILIONS_DATA } from '../data/pavilionsData.js';

export function renderStationActivityModal(stationId, state) {
  // Find station across pavilions
  let targetStation = null;
  let targetPavilion = null;

  for (const p of PAVILIONS_DATA) {
    const s = p.stations.find(st => st.id === stationId);
    if (s) {
      targetStation = s;
      targetPavilion = p;
      break;
    }
  }

  if (!targetStation) return '';

  const isCompleted = (state.completedStations || []).includes(stationId);

  return `
    <div class="activity-modal-overlay" id="stationModalOverlay">
      <div class="activity-card-container">
        
        <!-- Modal Header -->
        <div class="flex items-start justify-between pb-4 border-b border-amber-500/30 mb-5">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border border-amber-500/40 shadow-inner" style="background-color: ${targetPavilion.themeColor};">
              ${targetStation.icon}
            </div>
            <div>
              <div class="text-[11px] font-mono uppercase tracking-widest font-bold" style="color: ${targetPavilion.accentColor};">
                ${targetPavilion.name} • Station Activity
              </div>
              <h2 class="text-xl font-bold font-serif text-white">
                ${targetStation.title}
              </h2>
            </div>
          </div>

          <button id="btnCloseActivityModal" class="text-amber-400 hover:text-white text-2xl font-bold p-1 leading-none" title="Close Station">
            ✕
          </button>
        </div>

        <!-- Description -->
        <p class="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
          ${targetStation.description}
        </p>

        <!-- Dynamic Activity Body -->
        <div class="mb-6" id="activityDynamicBody">
          ${renderSpecificActivityBody(targetStation, isCompleted)}
        </div>

        <!-- Station Footer & Completion Status -->
        <div class="pt-4 border-t border-amber-500/25 flex items-center justify-between text-xs" id="activityModalFooter">
          <div class="flex items-center gap-2" id="stationStatusBadgeContainer">
            ${isCompleted ? `
              <span class="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold">
                ✓ Station Completed
              </span>
            ` : `
              <span class="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 font-mono">
                ✦ Interactive Challenge Ready
              </span>
            `}
          </div>

          <button id="btnCompleteActivity" class="activity-btn-primary" data-station="${targetStation.id}">
            <span>${isCompleted ? 'Update Response' : 'Complete Challenge & Claim XP'}</span>
            <span>➔</span>
          </button>
        </div>

      </div>
    </div>
  `;
}

function renderSpecificActivityBody(station, isCompleted) {
  switch (station.type) {
    // =========================================================================
    // 1. VIDEO THEATERS: "You Are the Brand" & "Discover Yourself"
    // =========================================================================
    case 'video-theater': {
      let savedUrls = {};
      try {
        savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
      } catch (e) {}

      let watchedVideos = [];
      try {
        watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
      } catch (e) {}

      const activeVidIdx = 0; // Default to first video
      const vid0 = station.videos[0];
      const vid1 = station.videos[1];
      const url0 = savedUrls[vid0.id] || vid0.defaultUrl;
      const url1 = savedUrls[vid1.id] || vid1.defaultUrl;

      return `
        <div class="video-theater-module space-y-4" id="videoTheaterContainer" data-active-idx="0">
          
          <!-- Video Selector Tabs -->
          <div class="flex rounded-xl bg-black/60 p-1 border border-amber-500/30 gap-1">
            <button id="tabVideo0" class="video-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow">
              <span>🎬 1. ${vid0.title}</span>
              <span class="text-[10px] opacity-80">(${vid0.duration})</span>
              ${watchedVideos.includes(vid0.id) ? '<span class="text-xs">✓</span>' : ''}
            </button>
            <button id="tabVideo1" class="video-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-amber-300 hover:bg-amber-500/20">
              <span>🎬 2. ${vid1.title}</span>
              <span class="text-[10px] opacity-80">(${vid1.duration})</span>
              ${watchedVideos.includes(vid1.id) ? '<span class="text-xs">✓</span>' : ''}
            </button>
          </div>

          <!-- Active Video Player Area -->
          <div class="p-3 rounded-xl bg-black/80 border border-amber-500/30 space-y-3">
            <div class="relative aspect-video rounded-lg overflow-hidden bg-black border border-amber-500/20 shadow-2xl flex items-center justify-center">
              <video 
                id="carnivalActiveVideoPlayer" 
                controls 
                playsinline 
                preload="metadata"
                class="w-full h-full object-contain"
                src="${url0}">
                Your browser does not support HTML5 video playback.
              </video>
            </div>

            <!-- Video Info & Summary -->
            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <h3 id="activeVideoTitle" class="text-sm font-bold font-serif text-amber-200">${vid0.title}</h3>
                <span id="activeVideoDuration" class="text-[10px] font-mono text-amber-400">${vid0.duration} Masterclass</span>
              </div>
              <p id="activeVideoSummary" class="text-xs text-slate-300 leading-relaxed">${vid0.summary}</p>
            </div>

            <!-- Key Takeaways -->
            <div class="p-3 rounded-lg bg-amber-950/30 border border-amber-500/20">
              <div class="text-[11px] font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                <span>✦</span> Core Lesson Takeaways:
              </div>
              <ul id="activeVideoTakeaways" class="text-[11px] text-slate-200 space-y-1 pl-4 list-disc">
                ${vid0.keyTakeaways.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>

            <!-- Editable Video Source URL Box (Custom Placeholder) -->
            <div class="pt-2 border-t border-amber-500/20 space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                  <span>⚙️</span> Editable Video Source URL (Placeholder):
                </label>
                <span class="text-[10px] text-slate-400 font-mono">Custom MP4 / WebM / Stream</span>
              </div>
              <div class="flex gap-2">
                <input 
                  type="text" 
                  id="inputVideoSourceUrl" 
                  class="activity-input-box text-xs py-1.5 flex-1 font-mono" 
                  value="${url0}" 
                  placeholder="https://your-domain.com/path-to-video.mp4" 
                />
                <button id="btnSaveVideoUrl" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition shrink-0">
                  Save Source
                </button>
              </div>
              <div id="videoSourceSavedToast" class="text-[10px] text-emerald-400 hidden font-semibold">
                ✓ Video source link updated and saved to local settings!
              </div>
            </div>

            <!-- Mark as Watched Button -->
            <div class="pt-2 flex items-center justify-between">
              <span id="videoWatchStatusText" class="text-xs ${watchedVideos.includes(vid0.id) ? 'text-emerald-400 font-bold' : 'text-slate-400'}">
                ${watchedVideos.includes(vid0.id) ? '✓ Watched & Verified' : 'Status: Ready to Watch'}
              </span>
              <button id="btnMarkVideoWatched" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5">
                <span>✓</span>
                <span>Mark as Watched</span>
              </button>
            </div>

          </div>

        </div>
      `;
    }

    // =========================================================================
    // 2. THREE SCENARIO-BASED QUESTIONS
    // =========================================================================
    case 'scenario-challenges': {
      let scenarioAnswers = {};
      try {
        scenarioAnswers = JSON.parse(localStorage.getItem('carnival_scenario_progress') || '{}');
      } catch (e) {}

      const sc0 = station.scenarios[0];
      const solvedCount = Object.keys(scenarioAnswers).length;

      return `
        <div class="scenario-module space-y-4" id="scenarioContainer" data-active-idx="0">
          
          <!-- Stepper Navigation Pills -->
          <div class="flex items-center justify-between pb-2 border-b border-amber-500/20">
            <div class="text-xs font-serif font-bold text-amber-300">
              Dilemmas (<span id="scenarioSolvedCount">${solvedCount}</span>/${station.scenarios.length} Resolved)
            </div>
            <div class="flex gap-1 overflow-x-auto py-1">
              ${station.scenarios.map((sc, i) => {
                const isAnswered = scenarioAnswers[sc.id] !== undefined;
                return `
                  <button 
                    class="scenario-nav-pill w-7 h-7 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center ${i === 0 ? 'bg-amber-400 text-black shadow-lg scale-105' : isAnswered ? 'bg-emerald-900/80 border border-emerald-400 text-emerald-200' : 'bg-black/60 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20'}"
                    data-sc-idx="${i}"
                    title="${sc.title}"
                  >
                    ${i + 1}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Active Scenario Card -->
          <div class="p-4 rounded-xl bg-black/80 border border-amber-500/30 space-y-3" id="activeScenarioCard">
            
            <div class="flex items-center justify-between">
              <span id="scCardBadge" class="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-bold uppercase">
                Scenario 1 of ${station.scenarios.length}
              </span>
              <span class="text-[11px] text-slate-400 font-serif">Executive Ethics & Alignment</span>
            </div>

            <!-- Scenario Context -->
            <div class="p-3 rounded-lg bg-rose-950/30 border border-rose-500/20">
              <h4 id="scTitle" class="text-xs font-bold text-amber-200 mb-1">${sc0.title}</h4>
              <p id="scContext" class="text-xs text-slate-200 leading-relaxed italic">
                "${sc0.context}"
              </p>
            </div>

            <!-- Dilemma Question -->
            <div class="text-xs font-bold text-amber-300" id="scQuestion">
              ${sc0.question}
            </div>

            <!-- Options List -->
            <div class="space-y-2" id="scOptionsList">
              ${sc0.options.map((opt, optIdx) => {
                const userChoice = scenarioAnswers[sc0.id];
                const isSelected = userChoice === optIdx;
                let cardStyle = 'bg-black/60 border-amber-500/20 text-slate-200 hover:border-amber-400';
                
                if (isSelected) {
                  cardStyle = opt.correct 
                    ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100 shadow-md' 
                    : 'bg-rose-950/80 border-rose-400 text-rose-100 shadow-md';
                }

                return `
                  <button 
                    class="sc-option-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${cardStyle}"
                    data-sc-id="${sc0.id}"
                    data-opt-idx="${optIdx}"
                  >
                    <span class="w-5 h-5 rounded-full border border-amber-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isSelected ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : 'bg-rose-500 text-white font-bold') : 'bg-black/80 text-amber-300'}">
                      ${isSelected ? (opt.correct ? '✓' : '✕') : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${opt.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Feedback & Explanation Box -->
            <div id="scFeedbackBox" class="${scenarioAnswers[sc0.id] !== undefined ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed">
              <!-- Dynamically populated -->
            </div>

            <!-- Scenario Navigation Controls -->
            <div class="pt-2 flex items-center justify-between border-t border-amber-500/20">
              <button id="btnPrevScenario" class="px-3 py-1.5 rounded-lg bg-black/60 border border-amber-500/30 text-xs text-amber-300 hover:bg-amber-500/20 font-bold transition">
                ‹ Previous
              </button>
              <div class="text-[11px] text-slate-400 font-mono" id="scPaginationText">
                1 / ${station.scenarios.length}
              </div>
              <button id="btnNextScenario" class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold hover:scale-102 transition shadow">
                Next Dilemma ➔
              </button>
            </div>

          </div>

        </div>
      `;
    }

    // =========================================================================
    // 3. THREE "I AM" REFLECTION PROMPTS
    // =========================================================================
    case 'reflection-prompts': {
      let savedReflections = {};
      try {
        savedReflections = JSON.parse(localStorage.getItem('carnival_self_reflections') || '{}');
      } catch (e) {}

      return `
        <div class="reflections-module space-y-4" id="reflectionsContainer">
          
          <div class="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-3">
            <span class="text-2xl shrink-0">🪞</span>
            <div class="text-xs text-slate-200 leading-relaxed">
              <span class="font-bold text-amber-300 font-serif">The Illuminated Mirror of Identity:</span>
              Declare your three authentic brand pillars. Your responses automatically persist in your candidate Brand Dossier across all sessions.
            </div>
          </div>

          <div class="space-y-3.5">
            ${station.prompts.map(p => {
              const val = savedReflections[p.id] || '';
              return `
                <div class="p-3.5 rounded-xl bg-black/80 border border-amber-500/30 space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold font-serif text-amber-200">${p.label}</span>
                    <span class="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">${p.subtitle}</span>
                  </div>
                  <p class="text-[11px] text-slate-300 leading-relaxed">${p.hint}</p>
                  <textarea 
                    class="activity-input-box text-xs w-full mt-1 font-sans reflection-input" 
                    rows="2" 
                    data-prompt-id="${p.id}" 
                    placeholder="${p.placeholder}">${val}</textarea>
                  <div class="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>Authentic Candidate Declaration</span>
                    <span id="charCount_${p.id}">${val.length} chars</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Save All Reflections Button & Toast -->
          <div class="p-3 rounded-xl bg-black/60 border border-amber-500/30 flex items-center justify-between">
            <div>
              <div id="reflectionSaveToast" class="text-xs text-emerald-400 font-bold hidden flex items-center gap-1.5">
                <span>✓</span> Reflections securely saved to Brand Dossier!
              </div>
              <div id="reflectionHelpText" class="text-[11px] text-slate-400">
                Click save to update your persistent candidate dossier.
              </div>
            </div>
            <button id="btnSaveAllReflections" class="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold hover:scale-103 transition shadow flex items-center gap-2">
              <span>💾</span>
              <span>Save All Reflections</span>
            </button>
          </div>

        </div>
      `;
    }

    // =========================================================================
    // 4. 5-QUESTION QUICK BRAND ASSESSMENT (70% Passing Requirement)
    // =========================================================================
    case 'mcq-assessment': {
      let userAnswers = {};
      try {
        userAnswers = JSON.parse(localStorage.getItem('carnival_mcq_answers') || '{}');
      } catch (e) {}

      let pastScore = null;
      try {
        pastScore = JSON.parse(localStorage.getItem('carnival_mcq_score') || 'null');
      } catch (e) {}

      const q0 = station.questions[0];
      const passingReqCount = Math.ceil(station.questions.length * 0.7);

      return `
        <div class="mcq-module space-y-4" id="mcqContainer" data-active-q="0">
          
          <!-- Requirement Banner -->
          <div class="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-center justify-between">
            <div class="flex items-center gap-2 text-xs">
              <span class="text-xl">🏆</span>
              <div>
                <span class="font-bold text-amber-200">Passing Requirement: 70% (${passingReqCount}/${station.questions.length} Correct)</span>
                <div class="text-[11px] text-slate-300">Required to qualify for the Identity Star Badge ⭐</div>
              </div>
            </div>
            <div id="mcqScoreBadge" class="text-xs font-mono font-bold px-3 py-1 rounded-full ${pastScore && pastScore.passed ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-amber-500/30 text-amber-300'}">
              ${pastScore ? `Last Score: ${pastScore.score}/${station.questions.length} (${pastScore.percent}%)` : 'Ready to Start'}
            </div>
          </div>

          <!-- Question Tracker Nav Pills -->
          <div class="flex items-center justify-between gap-1 pb-2 border-b border-amber-500/20 overflow-x-auto py-1">
            ${station.questions.map((q, i) => {
              const answered = userAnswers[q.id] !== undefined;
              const isCorrect = answered && userAnswers[q.id] === q.correct;
              return `
                <button 
                  class="mcq-nav-pill w-8 h-8 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center ${i === 0 ? 'bg-amber-400 text-black shadow-lg scale-105' : answered ? (isCorrect ? 'bg-emerald-900/80 border border-emerald-400 text-emerald-200' : 'bg-rose-950/80 border border-rose-400 text-rose-200') : 'bg-black/60 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20'}"
                  data-q-idx="${i}"
                  title="Question ${i + 1}"
                >
                  ${i + 1}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Active Question Card -->
          <div class="p-4 rounded-xl bg-black/80 border border-amber-500/30 space-y-3" id="activeQuestionCard">
            
            <div class="flex items-center justify-between">
              <span id="mcqCardBadge" class="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-bold uppercase">
                Question 1 of ${station.questions.length}
              </span>
              <span class="text-[11px] text-slate-400 font-mono" id="mcqCategoryTag">Self-Discovery Essentials</span>
            </div>

            <!-- Question Text -->
            <h3 id="mcqQuestionText" class="text-xs sm:text-sm font-bold font-serif text-amber-200 leading-relaxed">
              ${q0.question}
            </h3>

            <!-- 4 Answer Options -->
            <div class="space-y-2" id="mcqOptionsList">
              ${q0.options.map((optText, optIdx) => {
                const userChoice = userAnswers[q0.id];
                const isSelected = userChoice === optIdx;
                const isAnswered = userChoice !== undefined;
                let cardStyle = 'bg-black/60 border-amber-500/20 text-slate-200 hover:border-amber-400';
                
                if (isAnswered) {
                  if (optIdx === q0.correct) {
                    cardStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
                  } else if (isSelected) {
                    cardStyle = 'bg-rose-950/90 border-rose-400 text-rose-100 shadow-md';
                  }
                }

                return `
                  <button 
                    class="mcq-option-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${cardStyle}"
                    data-q-id="${q0.id}"
                    data-opt-idx="${optIdx}"
                  >
                    <span class="w-5 h-5 rounded-full border border-amber-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (optIdx === q0.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-amber-300'}">
                      ${isAnswered ? (optIdx === q0.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${optText}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Instant Feedback & Pedagogical Explanation Box -->
            <div id="mcqFeedbackBox" class="${userAnswers[q0.id] !== undefined ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed">
              <!-- Dynamically populated -->
            </div>

            <!-- Question Navigation Controls -->
            <div class="pt-2 flex items-center justify-between border-t border-amber-500/20">
              <button id="btnPrevQuestion" class="px-3 py-1.5 rounded-lg bg-black/60 border border-amber-500/30 text-xs text-amber-300 hover:bg-amber-500/20 font-bold transition">
                ‹ Previous
              </button>
              <div class="text-[11px] text-slate-400 font-mono" id="mcqPaginationText">
                1 / 10
              </div>
              <button id="btnNextQuestion" class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold hover:scale-102 transition shadow">
                Next Question ➔
              </button>
            </div>

          </div>

          <!-- Final Score Summary Plaque (Rendered dynamically when 10 answered) -->
          <div id="mcqFinalScoreBoard" class="hidden p-4 rounded-xl border space-y-3 text-center">
            <!-- Dynamic final assessment card -->
          </div>

        </div>
      `;
    }

    // =========================================================================
    // WALL 2: DIGITAL IDENTITY STATIONS
    // =========================================================================
    case 'digital-intro-video': {
      let savedUrls = {};
      try {
        savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
      } catch (e) {}

      let watchedVideos = [];
      try {
        watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
      } catch (e) {}

      const vid = station.video;
      const activeUrl = savedUrls[vid.id] || vid.defaultUrl;
      const isWatched = watchedVideos.includes(vid.id);

      return `
        <div class="digital-intro-module space-y-4" id="digitalIntroContainer">
          
          <!-- Tab Switcher: Concept Guide vs Video Masterclass -->
          <div class="flex rounded-xl bg-black/60 p-1 border border-emerald-500/30 gap-1">
            <button id="tabDigitalIntro" class="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow">
              <span>📖 1. Digital Identity & Footprint</span>
            </button>
            <button id="tabDigitalVideo" class="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-emerald-300 hover:bg-emerald-500/20">
              <span>🎬 2. Video: ${vid.title}</span>
              ${isWatched ? '<span class="text-xs text-emerald-400">✓</span>' : ''}
            </button>
          </div>

          <!-- Section A: Concept Guide -->
          <div id="viewDigitalIntro" class="space-y-3">
            <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-2">
              <div class="flex items-center gap-2 text-emerald-300 font-bold text-xs font-serif">
                <span>🌐</span> The Concept of Digital Identity
              </div>
              <p class="text-xs text-slate-200 leading-relaxed">
                ${station.intro.concept}
              </p>
            </div>

            <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-2">
              <div class="flex items-center gap-2 text-emerald-300 font-bold text-xs font-serif">
                <span>👣</span> Your Digital Footprint: Accidental vs. Intentional
              </div>
              <p class="text-xs text-slate-200 leading-relaxed">
                ${station.intro.footprint}
              </p>
            </div>

            <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-2">
              <div class="flex items-center gap-2 text-emerald-300 font-bold text-xs font-serif">
                <span>🎯</span> Why Online Presence Matters
              </div>
              <p class="text-xs text-slate-200 leading-relaxed">
                ${station.intro.presence}
              </p>
            </div>

            <div class="text-right pt-1">
              <button id="btnProceedToVideo" class="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 text-black text-xs font-bold hover:scale-102 transition shadow">
                Watch Video Masterclass ➔
              </button>
            </div>
          </div>

          <!-- Section B: Video Player (Hidden by default or toggled) -->
          <div id="viewDigitalVideo" class="hidden space-y-3 p-3 rounded-xl bg-black/80 border border-emerald-500/30">
            <div class="relative aspect-video rounded-lg overflow-hidden bg-black border border-emerald-500/20 shadow-2xl flex items-center justify-center">
              <video 
                id="carnivalDigitalVideoPlayer" 
                controls 
                playsinline 
                preload="metadata"
                class="w-full h-full object-contain"
                src="${activeUrl}">
                Your browser does not support HTML5 video playback.
              </video>
            </div>

            <!-- Video Info & Summary -->
            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold font-serif text-emerald-200">${vid.title}</h3>
                <span class="text-[10px] font-mono text-emerald-400">${vid.duration} Masterclass</span>
              </div>
              <p class="text-xs text-slate-300 leading-relaxed">${vid.summary}</p>
            </div>

            <!-- Key Takeaways -->
            <div class="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/20">
              <div class="text-[11px] font-bold text-emerald-300 mb-1 flex items-center gap-1.5">
                <span>✦</span> Core Lesson Takeaways:
              </div>
              <ul class="text-[11px] text-slate-200 space-y-1 pl-4 list-disc">
                ${vid.keyTakeaways.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>

            <!-- Editable Video Source URL Box -->
            <div class="pt-2 border-t border-emerald-500/20 space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                  <span>⚙️</span> Editable Video Source URL (Placeholder):
                </label>
                <span class="text-[10px] text-slate-400 font-mono">Custom MP4 / WebM / Stream</span>
              </div>
              <div class="flex gap-2">
                <input 
                  type="text" 
                  id="inputDigitalVideoUrl" 
                  class="activity-input-box text-xs py-1.5 flex-1 font-mono" 
                  value="${activeUrl}" 
                  placeholder="https://your-domain.com/path-to-video.mp4" 
                />
                <button id="btnSaveDigitalVideoUrl" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition shrink-0">
                  Save Source
                </button>
              </div>
              <div id="digitalVideoSavedToast" class="text-[10px] text-emerald-400 hidden font-semibold">
                ✓ Video link updated and stored locally!
              </div>
            </div>

            <!-- Mark as Watched Button -->
            <div class="pt-2 flex items-center justify-between">
              <span id="digitalWatchStatusText" class="text-xs ${isWatched ? 'text-emerald-400 font-bold' : 'text-slate-400'}">
                ${isWatched ? '✓ Watched & Verified' : 'Status: Ready to Watch'}
              </span>
              <button id="btnMarkDigitalVideoWatched" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5">
                <span>✓</span>
                <span>Mark as Watched & Claim XP</span>
              </button>
            </div>
          </div>

        </div>
      `;
    }

    case 'platform-matching': {
      let savedMatches = {};
      try {
        savedMatches = JSON.parse(localStorage.getItem('carnival_platform_matching') || '{}');
      } catch (e) {}

      let solvedCount = 0;
      station.pairs.forEach(p => {
        const val = savedMatches[p.id];
        const plat = typeof val === 'object' ? val.platform : val;
        if (plat === p.platform) solvedCount++;
      });

      return `
        <div class="platform-matching-module space-y-4" id="platformMatchingContainer">
          
          <!-- Header Banner -->
          <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between shadow-lg">
            <div>
              <div class="text-xs sm:text-sm font-bold text-emerald-200 flex items-center gap-2">
                <span>🎯</span>
                <span>Platform Alignment Matrix (6 Challenges)</span>
              </div>
              <div class="text-[11px] text-slate-300 mt-0.5">Select the optimal platform for each content format, then confirm alignment</div>
            </div>
            <div id="matchingScoreBadge" class="text-xs font-mono font-bold px-3 py-1.5 rounded-full ${solvedCount === station.pairs.length ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-emerald-500/30 text-amber-300'}">
              ${solvedCount === station.pairs.length ? `${solvedCount}/${station.pairs.length} Completed ⭐` : `${solvedCount}/${station.pairs.length} Matched`}
            </div>
          </div>

          <!-- Challenges List -->
          <div class="space-y-3.5" id="matchingPairsList">
            ${station.pairs.map((p, i) => {
              const val = savedMatches[p.id];
              const selectedPlatform = typeof val === 'object' ? val.platform : val;
              const isConfirmedCorrect = selectedPlatform === p.platform;

              return `
                <div 
                  class="matching-pair-card p-4 rounded-xl bg-black/80 border ${isConfirmedCorrect ? 'border-emerald-500/60 bg-emerald-950/30' : 'border-emerald-500/25'} space-y-3 transition-all"
                  data-pair-card="${p.id}"
                >
                  <!-- Challenge Header -->
                  <div class="flex items-start gap-3">
                    <span class="w-6 h-6 rounded-full ${isConfirmedCorrect ? 'bg-emerald-500/30 border border-emerald-400 text-emerald-300' : 'bg-amber-500/20 border border-amber-400 text-amber-300'} font-mono text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                      ${i + 1}
                    </span>
                    <div class="flex-1">
                      <div class="text-xs sm:text-sm text-white font-medium leading-relaxed">
                        ${p.format}
                      </div>
                    </div>
                  </div>

                  <!-- 3 Platform Option Buttons -->
                  <div class="pl-9 space-y-2.5">
                    <div class="text-[11px] text-emerald-300 font-semibold tracking-wide uppercase flex items-center gap-1.5">
                      <span>⚡</span> Select Platform:
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                      ${p.options.map(opt => {
                        const icon = opt === 'LinkedIn' ? '💼' : opt === 'Instagram' ? '📸' : '▶️';
                        let btnStyle = 'bg-black/60 border-emerald-500/30 text-slate-300 hover:border-amber-400/60';
                        let badgeHtml = '';

                        if (isConfirmedCorrect) {
                          if (opt === p.platform) {
                            btnStyle = 'bg-emerald-900/90 border-emerald-400 text-emerald-100 shadow-md font-bold';
                            badgeHtml = '<span class="text-emerald-300 font-bold ml-1">✓</span>';
                          } else {
                            btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50 cursor-not-allowed';
                          }
                        }

                        return `
                          <button 
                            type="button"
                            class="platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${btnStyle}"
                            data-pair-id="${p.id}"
                            data-platform="${opt}"
                            ${isConfirmedCorrect ? 'disabled' : ''}
                          >
                            <span class="text-base">${icon}</span>
                            <span>${opt}</span>
                            ${badgeHtml}
                          </button>
                        `;
                      }).join('')}
                    </div>

                    <!-- Confirm Action Row -->
                    <div class="flex items-center justify-between pt-1">
                      <div class="matching-status-note text-[11px] ${isConfirmedCorrect ? 'text-emerald-300 font-bold' : 'text-slate-400'}">
                        ${isConfirmedCorrect ? '✓ Verified Platform Alignment' : 'Click a platform above to select your answer.'}
                      </div>

                      ${isConfirmedCorrect ? `
                        <span class="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-bold flex items-center gap-1">
                          <span>✓</span> Matched Successfully
                        </span>
                      ` : `
                        <button 
                          type="button" 
                          class="btn-confirm-match px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 bg-black/60 border border-slate-700 text-slate-400 cursor-not-allowed opacity-60"
                          data-pair-id="${p.id}"
                          disabled
                        >
                          <span>Select Platform First</span>
                          <span>➔</span>
                        </button>
                      `}
                    </div>

                    <!-- Rationale & Pedagogical Feedback Box -->
                    <div class="matching-feedback-box ${isConfirmedCorrect ? '' : 'hidden'} p-3 rounded-lg border ${isConfirmedCorrect ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'} text-xs leading-relaxed">
                      ${isConfirmedCorrect ? `
                        <div class="font-bold text-emerald-300 flex items-center gap-1.5 mb-1">
                          <span>✓ Correct Platform Alignment!</span>
                        </div>
                        <div class="text-slate-200">${p.reason}</div>
                      ` : ''}
                    </div>

                  </div>
                </div>
              `;
            }).join('')}
          </div>

        </div>
      `;
    }

    case 'myth-fact': {
      let savedMythAnswers = {};
      try {
        savedMythAnswers = JSON.parse(localStorage.getItem('carnival_myth_fact') || '{}');
      } catch (e) {}

      const solvedCount = Object.keys(savedMythAnswers).length;

      return `
        <div class="myth-fact-module space-y-4" id="mythFactContainer">
          
          <!-- Header Banner -->
          <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-emerald-200">Myth vs Fact Terminal (5 Statements)</div>
              <div class="text-[11px] text-slate-300">Decide if each statement is an online myth or verified fact</div>
            </div>
            <div id="mythFactScoreBadge" class="text-xs font-mono font-bold px-3 py-1 rounded-full ${solvedCount === station.cards.length ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-emerald-500/30 text-amber-300'}">
              ${solvedCount}/${station.cards.length} Verified
            </div>
          </div>

          <!-- Cards List -->
          <div class="space-y-3">
            ${station.cards.map((c, i) => {
              const userChoice = savedMythAnswers[c.id]; // boolean: true for myth, false for fact
              const isAnswered = userChoice !== undefined;
              const isCorrect = userChoice === c.isMyth;

              return `
                <div class="myth-fact-card p-3.5 rounded-xl bg-black/80 border ${isAnswered ? (isCorrect ? 'border-emerald-500/40' : 'border-rose-500/40') : 'border-emerald-500/25'} space-y-2.5" data-card-id="${c.id}">
                  <div class="flex items-start gap-2">
                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      ${i + 1}
                    </span>
                    <div class="text-xs text-white leading-relaxed font-medium">
                      ${c.statement}
                    </div>
                  </div>

                  <!-- Myth vs Fact Buttons -->
                  <div class="flex gap-2 pl-7">
                    <button 
                      class="myth-btn px-4 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 ${isAnswered && userChoice === true ? (c.isMyth ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow' : 'bg-rose-950/90 border-rose-400 text-rose-200 shadow') : 'bg-black/60 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'}"
                      data-card-id="${c.id}"
                      data-choice="myth"
                    >
                      <span>🚫</span>
                      <span>MYTH</span>
                      ${isAnswered && userChoice === true ? (c.isMyth ? '✓' : '✕') : ''}
                    </button>

                    <button 
                      class="myth-btn px-4 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 ${isAnswered && userChoice === false ? (!c.isMyth ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow' : 'bg-rose-950/90 border-rose-400 text-rose-200 shadow') : 'bg-black/60 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'}"
                      data-card-id="${c.id}"
                      data-choice="fact"
                    >
                      <span>✓</span>
                      <span>FACT</span>
                      ${isAnswered && userChoice === false ? (!c.isMyth ? '✓' : '✕') : ''}
                    </button>
                  </div>

                  <!-- Immediate Explanation -->
                  <div class="pl-7 ${isAnswered ? '' : 'hidden'} text-[11px] leading-relaxed pt-1 border-t border-emerald-500/20 ${isCorrect ? 'text-emerald-300' : 'text-rose-300'}">
                    <span class="font-bold">${isCorrect ? '✓ Correct!' : '✕ Not quite:'}</span> ${c.explanation}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

        </div>
      `;
    }

    case 'digital-scenarios': {
      let savedScenarios = {};
      try {
        savedScenarios = JSON.parse(localStorage.getItem('carnival_digital_scenarios') || '{}');
      } catch (e) {}

      const sc0 = station.scenarios[0];
      const solvedCount = Object.keys(savedScenarios).length;

      return `
        <div class="digital-scenario-module space-y-4" id="digitalScenarioContainer" data-active-idx="0">
          
          <!-- Stepper Navigation Pills -->
          <div class="flex items-center justify-between pb-2 border-b border-emerald-500/20">
            <div class="text-xs font-serif font-bold text-emerald-300">
              Responsible Behaviour Dilemmas (<span id="digitalScSolvedCount">${solvedCount}</span>/${station.scenarios.length} Resolved)
            </div>
            <div class="flex gap-1.5">
              ${station.scenarios.map((sc, i) => {
                const isAnswered = savedScenarios[sc.id] !== undefined;
                return `
                  <button 
                    class="digital-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center ${i === 0 ? 'bg-emerald-400 text-black shadow-lg scale-105' : isAnswered ? 'bg-emerald-900/80 border border-emerald-400 text-emerald-200' : 'bg-black/60 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'}"
                    data-sc-idx="${i}"
                    title="${sc.title}"
                  >
                    Dilemma ${i + 1}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Active Scenario Card -->
          <div class="p-4 rounded-xl bg-black/80 border border-emerald-500/30 space-y-3" id="activeDigitalScCard">
            
            <div class="flex items-center justify-between">
              <span id="digitalScCardBadge" class="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold uppercase">
                Dilemma 1 of ${station.scenarios.length}
              </span>
              <span class="text-[11px] text-slate-400 font-serif">Executive Poise & Boundaries</span>
            </div>

            <!-- Scenario Context -->
            <div class="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/20">
              <h4 id="digitalScTitle" class="text-xs font-bold text-emerald-200 mb-1">${sc0.title}</h4>
              <p id="digitalScContext" class="text-xs text-slate-200 leading-relaxed italic">
                "${sc0.context}"
              </p>
            </div>

            <!-- Dilemma Question -->
            <div class="text-xs font-bold text-emerald-300" id="digitalScQuestion">
              ${sc0.question}
            </div>

            <!-- Options List -->
            <div class="space-y-2" id="digitalScOptionsList">
              ${sc0.options.map((opt, optIdx) => {
                const userChoice = savedScenarios[sc0.id];
                const isSelected = userChoice === optIdx;
                let cardStyle = 'bg-black/60 border-emerald-500/20 text-slate-200 hover:border-emerald-400';
                
                if (isSelected) {
                  cardStyle = opt.correct 
                    ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100 shadow-md' 
                    : 'bg-rose-950/80 border-rose-400 text-rose-100 shadow-md';
                }

                return `
                  <button 
                    class="digital-sc-option-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${cardStyle}"
                    data-sc-id="${sc0.id}"
                    data-opt-idx="${optIdx}"
                  >
                    <span class="w-5 h-5 rounded-full border border-emerald-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isSelected ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : 'bg-rose-500 text-white font-bold') : 'bg-black/80 text-emerald-300'}">
                      ${isSelected ? (opt.correct ? '✓' : '✕') : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${opt.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Feedback & Explanation Box -->
            <div id="digitalScFeedbackBox" class="${savedScenarios[sc0.id] !== undefined ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed">
              <!-- Dynamically populated -->
            </div>

            <!-- Scenario Navigation Controls -->
            <div class="pt-2 flex items-center justify-between border-t border-emerald-500/20">
              <button id="btnPrevDigitalSc" class="px-3 py-1.5 rounded-lg bg-black/60 border border-emerald-500/30 text-xs text-emerald-300 hover:bg-emerald-500/20 font-bold transition">
                ‹ Previous
              </button>
              <div class="text-[11px] text-slate-400 font-mono" id="digitalScPaginationText">
                1 / ${station.scenarios.length}
              </div>
              <button id="btnNextDigitalSc" class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 text-black text-xs font-bold hover:scale-102 transition shadow">
                Next Dilemma ➔
              </button>
            </div>

          </div>

        </div>
      `;
    }

    case 'digital-strategy': {
      let savedStrategy = {};
      try {
        savedStrategy = JSON.parse(localStorage.getItem('carnival_digital_strategy') || '{}');
      } catch (e) {}

      let savedReflections = {};
      try {
        savedReflections = JSON.parse(localStorage.getItem('carnival_self_reflections') || '{}');
      } catch (e) {}

      const hasWall1Anchor = savedReflections['prompt-2'] || savedReflections['prompt-1'] || '';

      return `
        <div class="digital-strategy-module space-y-4" id="digitalStrategyContainer">
          
          <!-- Connection to Wall 1 Personal Identity Card -->
          <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-1.5">
            <div class="flex items-center gap-2 text-xs font-bold text-emerald-200">
              <span>🪞 ➔ 📱</span> Bridge From Wall 1: Your Identity Anchor
            </div>
            <p class="text-xs text-slate-300 leading-relaxed">
              ${hasWall1Anchor ? `
                <span class="text-emerald-300 font-medium">Your Wall 1 Superpower:</span> "${hasWall1Anchor.slice(0, 120)}..."
              ` : `
                In Wall 1, you defined who you are. Now, establish how you project that authentic foundation across digital channels.
              `}
            </p>
          </div>

          <!-- 3 Strategy Prompts -->
          <div class="space-y-3.5">
            
            <!-- Prompt 1: Main Platform -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-emerald-500/30 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-emerald-200">1. MY MAIN PLATFORM IS...</span>
                <span class="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Primary Hub</span>
              </div>
              <p class="text-[11px] text-slate-300">Choose your core distribution anchor and state why it fits your skills:</p>
              
              <!-- Quick Select Buttons -->
              <div class="flex gap-2">
                ${['LinkedIn', 'Instagram', 'YouTube'].map(p => {
                  const isCur = (savedStrategy['strat-1-platform'] || 'LinkedIn') === p;
                  return `
                    <button 
                      type="button"
                      class="strat-platform-pill px-3 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1 ${isCur ? 'bg-emerald-500 text-black border-emerald-300 shadow' : 'bg-black/60 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'}"
                      data-plat="${p}"
                    >
                      <span>${p === 'LinkedIn' ? '💼' : p === 'Instagram' ? '📸' : '▶️'}</span>
                      <span>${p}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <textarea 
                id="stratReasonInput" 
                class="activity-input-box text-xs w-full mt-1 font-sans" 
                rows="2" 
                placeholder="e.g., LinkedIn, because my target audience is B2B decision-makers seeking practical workflow frameworks...">${savedStrategy['strat-1-reason'] || ''}</textarea>
            </div>

            <!-- Prompt 2: I Want to Be Known For -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-emerald-500/30 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-emerald-200">2. I WANT TO BE KNOWN FOR...</span>
                <span class="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Core Conviction</span>
              </div>
              <p class="text-[11px] text-slate-300">The single clear impression you want associated with your name:</p>
              <textarea 
                id="stratKnownForInput" 
                class="activity-input-box text-xs w-full mt-1 font-sans" 
                rows="2" 
                placeholder="e.g., Practical, honest AI workflow implementation for creative teams without corporate jargon...">${savedStrategy['strat-2'] || ''}</textarea>
            </div>

            <!-- Prompt 3: Content Pillars -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-emerald-500/30 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-emerald-200">3. I WILL SHARE CONTENT ABOUT...</span>
                <span class="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">2-3 Content Pillars</span>
              </div>
              <p class="text-[11px] text-slate-300">2 to 3 specific topics or formats you will consistently deliver to your audience:</p>
              <textarea 
                id="stratContentInput" 
                class="activity-input-box text-xs w-full mt-1 font-sans" 
                rows="2" 
                placeholder="e.g., Weekly case studies on project teardowns, behind-the-scenes mistakes, and actionable design checklists...">${savedStrategy['strat-3'] || ''}</textarea>
            </div>

          </div>

          <!-- Save Strategy Button & Toast -->
          <div class="p-3 rounded-xl bg-black/60 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <div id="stratSaveToast" class="text-xs text-emerald-400 font-bold hidden flex items-center gap-1.5">
                <span>✓</span> Digital Identity Strategy securely saved to Brand Dossier!
              </div>
              <div id="stratHelpText" class="text-[11px] text-slate-400">
                Click save to update your persistent digital strategy roadmap.
              </div>
            </div>
            <button id="btnSaveDigitalStrategy" class="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 text-black text-xs font-bold hover:scale-103 transition shadow flex items-center gap-2">
              <span>💾</span>
              <span>Save Digital Strategy</span>
            </button>
          </div>

        </div>
      `;
    }

    // =========================================================================
    // WALL 3: CONNECTION PAVILION STATIONS
    // =========================================================================

    // 1. Networking Lounge – Discover
    case 'connection-intro': {
      let savedAnswer = null;
      try {
        const data = JSON.parse(localStorage.getItem('carnival_connection_discover') || 'null');
        if (data && data.choice !== undefined) savedAnswer = data.choice;
      } catch (e) {}

      const q = station.question;
      const isAnswered = savedAnswer !== null;

      return `
        <div class="connection-intro-module space-y-4" id="connectionIntroContainer">
          
          <!-- Concept Foundations Grid -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div class="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 space-y-1.5">
              <div class="flex items-center gap-1.5 text-blue-300 font-bold text-xs font-serif">
                <span>🌐</span> What is Networking?
              </div>
              <p class="text-[11px] text-slate-200 leading-relaxed">
                ${station.intro.what}
              </p>
            </div>

            <div class="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 space-y-1.5">
              <div class="flex items-center gap-1.5 text-blue-300 font-bold text-xs font-serif">
                <span>💎</span> Why Connections Matter
              </div>
              <p class="text-[11px] text-slate-200 leading-relaxed">
                ${station.intro.why}
              </p>
            </div>

            <div class="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 space-y-1.5">
              <div class="flex items-center gap-1.5 text-blue-300 font-bold text-xs font-serif">
                <span>🚀</span> Career Growth Impact
              </div>
              <p class="text-[11px] text-slate-200 leading-relaxed">
                ${station.intro.growth}
              </p>
            </div>
          </div>

          <!-- Interactive Question Section -->
          <div class="p-4 rounded-xl bg-black/80 border border-blue-500/40 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 border border-blue-400 text-blue-300 font-bold uppercase">
                Introductory Reflection
              </span>
              <span id="connIntroStatusText" class="text-[11px] ${isAnswered ? 'text-emerald-400 font-bold' : 'text-slate-400 font-mono'}">
                ${isAnswered ? '✓ Completed' : 'Select an Answer Below'}
              </span>
            </div>

            <h3 class="text-xs sm:text-sm font-bold font-serif text-blue-200 leading-relaxed">
              ${q.text}
            </h3>

            <!-- 3 Response Options -->
            <div class="space-y-2" id="connIntroOptionsList">
              ${q.options.map((opt, optIdx) => {
                const isSelected = savedAnswer === optIdx;
                let btnStyle = 'bg-black/60 border-blue-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

                if (isAnswered) {
                  if (opt.correct) {
                    btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
                  } else {
                    btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50 cursor-not-allowed';
                  }
                }

                return `
                  <button 
                    type="button"
                    class="conn-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
                    data-opt-idx="${optIdx}"
                    ${isAnswered && opt.correct ? 'disabled' : ''}
                  >
                    <span class="w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-blue-300'}">
                      ${isAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${opt.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Feedback Box -->
            <div id="connIntroFeedbackBox" class="${isAnswered ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed ${isAnswered && q.options[savedAnswer]?.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}">
              ${isAnswered ? `
                <div class="font-bold flex items-center gap-1.5 mb-1 ${q.options[savedAnswer]?.correct ? 'text-emerald-300' : 'text-rose-300'}">
                  <span>${q.options[savedAnswer]?.correct ? '✓ Strategic Choice:' : '✕ Misalignment:'}</span>
                </div>
                <div class="text-slate-200">${q.options[savedAnswer]?.explanation}</div>
              ` : ''}
            </div>

          </div>

        </div>
      `;
    }

    // 2. Video Theatre – Learn
    case 'connection-video': {
      let savedUrls = {};
      try {
        savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
      } catch (e) {}

      let watchedVideos = [];
      try {
        watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
      } catch (e) {}

      const vid = station.video;
      const activeUrl = savedUrls[vid.id] || vid.defaultUrl;
      const isWatched = watchedVideos.includes(vid.id);

      return `
        <div class="connection-video-module space-y-4" id="connectionVideoContainer">
          
          <div class="p-3 rounded-xl bg-black/80 border border-blue-500/30 space-y-3">
            <!-- HTML5 Video Player -->
            <div class="relative aspect-video rounded-lg overflow-hidden bg-black border border-blue-500/20 shadow-2xl flex items-center justify-center">
              <video 
                id="carnivalConnectionVideoPlayer" 
                controls 
                playsinline 
                preload="metadata"
                class="w-full h-full object-contain"
                src="${activeUrl}">
                Your browser does not support HTML5 video playback.
              </video>
            </div>

            <!-- Video Info & Summary -->
            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold font-serif text-blue-200">${vid.title}</h3>
                <span class="text-[10px] font-mono text-blue-400">${vid.duration} Masterclass</span>
              </div>
              <p class="text-xs text-slate-300 leading-relaxed">${vid.summary}</p>
            </div>

            <!-- Key Takeaways -->
            <div class="p-3 rounded-lg bg-blue-950/30 border border-blue-500/20">
              <div class="text-[11px] font-bold text-blue-300 mb-1 flex items-center gap-1.5">
                <span>✦</span> Core Lesson Takeaways:
              </div>
              <ul class="text-[11px] text-slate-200 space-y-1 pl-4 list-disc">
                ${vid.keyTakeaways.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>

            <!-- Editable Video Source URL Placeholder -->
            <div class="pt-2 border-t border-blue-500/20 space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-bold text-blue-300 flex items-center gap-1">
                  <span>⚙️</span> Editable Video Source URL (Placeholder):
                </label>
                <span class="text-[10px] text-slate-400 font-mono">Custom MP4 / WebM / Stream</span>
              </div>
              <div class="flex gap-2">
                <input 
                  type="text" 
                  id="inputConnectionVideoUrl" 
                  class="activity-input-box text-xs py-1.5 flex-1 font-mono" 
                  value="${activeUrl}" 
                  placeholder="https://your-domain.com/path-to-video.mp4" 
                />
                <button id="btnSaveConnectionVideoUrl" class="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-xs font-bold transition shrink-0">
                  Save Source
                </button>
              </div>
              <div id="connectionVideoSavedToast" class="text-[10px] text-emerald-400 hidden font-semibold">
                ✓ Video link updated and stored locally!
              </div>
            </div>

            <!-- Mark as Watched Button -->
            <div class="pt-2 flex items-center justify-between">
              <span id="connectionWatchStatusText" class="text-xs ${isWatched ? 'text-emerald-400 font-bold' : 'text-slate-400'}">
                ${isWatched ? '✓ Watched & Verified' : 'Status: Ready to Watch'}
              </span>
              <button id="btnMarkConnectionVideoWatched" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5">
                <span>✓</span>
                <span>Mark as Watched & Claim XP</span>
              </button>
            </div>
          </div>

        </div>
      `;
    }

    // 3. Networking Situation – Choose
    case 'connection-situation': {
      let savedSituation = null;
      try {
        const data = JSON.parse(localStorage.getItem('carnival_connection_situation') || 'null');
        if (data && data.choice !== undefined) savedSituation = data.choice;
      } catch (e) {}

      const sit = station.situation;
      const isAnswered = savedSituation !== null;

      return `
        <div class="connection-situation-module space-y-4" id="connectionSituationContainer">
          
          <div class="p-4 rounded-xl bg-black/80 border border-blue-500/40 space-y-3.5">
            <!-- Header Tag -->
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-bold uppercase">
                Event Approach Trial
              </span>
              <span id="connSitStatusBadge" class="text-[11px] ${isAnswered ? 'text-emerald-400 font-bold' : 'text-slate-400 font-mono'}">
                ${isAnswered ? '✓ Situation Resolved' : 'Select Optimal Approach'}
              </span>
            </div>

            <!-- Context Card -->
            <div class="p-3 rounded-lg bg-blue-950/40 border border-blue-500/30">
              <div class="text-[11px] font-bold text-blue-300 mb-1 flex items-center gap-1.5">
                <span>🏛️</span> College Event Context:
              </div>
              <p class="text-xs text-slate-200 leading-relaxed italic">
                "${sit.context}"
              </p>
            </div>

            <!-- Question -->
            <h3 class="text-xs sm:text-sm font-bold font-serif text-blue-200 leading-relaxed">
              ${sit.question}
            </h3>

            <!-- 3 Options -->
            <div class="space-y-2.5" id="connSitOptionsList">
              ${sit.options.map((opt, optIdx) => {
                const isSelected = savedSituation === optIdx;
                let btnStyle = 'bg-black/60 border-blue-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

                if (isAnswered) {
                  if (opt.correct) {
                    btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
                  } else {
                    btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50';
                  }
                }

                return `
                  <button 
                    type="button"
                    class="conn-sit-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
                    data-opt-idx="${optIdx}"
                    ${isAnswered && opt.correct ? 'disabled' : ''}
                  >
                    <span class="w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-blue-300'}">
                      ${isAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${opt.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Feedback Box -->
            <div id="connSitFeedbackBox" class="${isAnswered ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed ${isAnswered && sit.options[savedSituation]?.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}">
              ${isAnswered ? `
                <div class="font-bold flex items-center gap-1.5 mb-1 ${sit.options[savedSituation]?.correct ? 'text-emerald-300' : 'text-rose-300'}">
                  <span>${sit.options[savedSituation]?.correct ? '✓ Masterful Approach Confirmed:' : '✕ Ineffective Approach:'}</span>
                </div>
                <div class="text-slate-200">${sit.options[savedSituation]?.explanation}</div>
              ` : ''}
            </div>

          </div>

        </div>
      `;
    }

    // 4. Five-Step Conversation Script Builder – Create
    case 'connection-script-builder': {
      let savedScriptData = {};
      try {
        savedScriptData = JSON.parse(localStorage.getItem('carnival_connection_script') || '{}');
      } catch (e) {}

      // Get saved or default responses for all 5 sections
      const step1 = savedScriptData.step1 || station.sections[0].presets[0];
      const step2 = savedScriptData.step2 || station.sections[1].presets[0];
      const step3 = savedScriptData.step3 || station.sections[2].presets[0];
      const step4 = savedScriptData.step4 || station.sections[3].presets[0];
      const step5 = savedScriptData.step5 || station.sections[4].presets[0];
      const fullScript = savedScriptData.finalScript || `${step1} ${step2} ${step3} ${step4} ${step5}`;
      const isSaved = savedScriptData.saved === true;

      return `
        <div class="connection-script-module space-y-4" id="connectionScriptContainer">
          
          <!-- Architecture Banner -->
          <div class="p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/30 flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-blue-200 flex items-center gap-2">
                <span>📜</span> 5-Step Dialogue Architecture
              </div>
              <div class="text-[11px] text-slate-300 mt-0.5">Select presets or type custom responses for each section, then generate your complete script</div>
            </div>
            <span id="scriptSavedBadge" class="text-xs font-mono font-bold px-3 py-1 rounded-full ${isSaved ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-blue-500/30 text-amber-300'}">
              ${isSaved ? '✓ Script Saved' : 'Drafting Script'}
            </span>
          </div>

          <!-- 5 Accordion / Input Sections -->
          <div class="space-y-3" id="scriptSectionsList">
            ${station.sections.map((sec, secIdx) => {
              const currentVal = savedScriptData[`step${secIdx + 1}`] || sec.presets[0];

              return `
                <div class="p-3.5 rounded-xl bg-black/80 border border-blue-500/25 space-y-2.5" data-sec-idx="${secIdx + 1}">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <span class="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-400 text-blue-300 font-mono text-[10px] flex items-center justify-center font-bold">
                        ${sec.num}
                      </span>
                      <span class="text-xs font-bold text-amber-200 font-serif">${sec.title}</span>
                    </div>
                    <span class="text-[10px] text-slate-400 font-mono">${sec.prompt}</span>
                  </div>

                  <!-- Preset Choice Buttons -->
                  <div class="flex flex-wrap gap-1.5">
                    ${sec.presets.map((preset, pIdx) => {
                      const isChosen = currentVal === preset;
                      return `
                        <button 
                          type="button"
                          class="script-preset-btn px-2.5 py-1 rounded-lg border text-[11px] transition text-left cursor-pointer ${isChosen ? 'bg-blue-600 border-blue-300 text-white font-semibold shadow' : 'bg-black/60 border-blue-500/30 text-slate-300 hover:border-amber-400/60'}"
                          data-sec="${secIdx + 1}"
                          data-preset-idx="${pIdx}"
                        >
                          ${preset.slice(0, 36)}...
                        </button>
                      `;
                    }).join('')}
                  </div>

                  <!-- Editable Input for this section -->
                  <textarea 
                    class="script-section-input activity-input-box text-xs w-full font-sans" 
                    rows="2"
                    data-sec="${secIdx + 1}"
                    placeholder="${sec.prompt}"
                  >${currentVal}</textarea>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Complete Generated Script Box -->
          <div class="p-4 rounded-xl bg-gradient-to-b from-blue-950/80 to-black/90 border border-blue-400/40 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-base">✨</span>
                <span class="text-xs font-bold text-amber-300 font-serif">Complete Generated Conversation Script:</span>
              </div>
              <span class="text-[10px] text-blue-300 font-mono">Live Personalized Preview</span>
            </div>

            <!-- Editable Full Script Box -->
            <textarea 
              id="finalGeneratedScriptArea" 
              class="activity-input-box text-xs w-full font-sans leading-relaxed text-slate-100 border-blue-400/50 bg-black/60" 
              rows="4"
              placeholder="Your complete networking conversation script will generate here..."
            >${fullScript}</textarea>

            <div class="flex items-center justify-between pt-1">
              <div id="scriptSaveToast" class="text-xs text-emerald-400 font-bold hidden flex items-center gap-1.5">
                <span>✓</span> Conversation script saved to Brand Dossier!
              </div>
              <div id="scriptHelpText" class="text-[11px] text-slate-400">
                You can fine-tune the generated script above before saving.
              </div>
              <button 
                type="button" 
                id="btnSaveConversationScript" 
                class="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-400 text-black text-xs font-bold hover:scale-102 transition shadow-lg flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <span>💾</span>
                <span>Save Script to Brand Dossier</span>
              </button>
            </div>
          </div>

        </div>
      `;
    }

    // 5. Conversation Challenge – Practise
    case 'connection-practice': {
      let savedPractices = {};
      try {
        savedPractices = JSON.parse(localStorage.getItem('carnival_connection_practice') || '{}');
      } catch (e) {}

      const sc0 = station.scenarios[0];
      const solvedCount = Object.keys(savedPractices).length;

      return `
        <div class="connection-practice-module space-y-4" id="connectionPracticeContainer" data-active-sc="0">
          
          <!-- Stepper Header -->
          <div class="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-base">🤝</span>
              <div>
                <div class="text-xs font-bold text-blue-200">Conversation Challenge (2 Scenarios)</div>
                <div class="text-[11px] text-slate-300">Test your conversational poise across real-world networking moments</div>
              </div>
            </div>
            <div id="connPracticeScoreBadge" class="text-xs font-mono font-bold px-3 py-1 rounded-full ${solvedCount === station.scenarios.length ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-blue-500/30 text-amber-300'}">
              ${solvedCount}/${station.scenarios.length} Solved
            </div>
          </div>

          <!-- Scenario Stepper Pills -->
          <div class="flex items-center justify-between pb-2 border-b border-blue-500/20">
            <div class="flex items-center gap-2">
              ${station.scenarios.map((sc, i) => {
                const isAnswered = savedPractices[sc.id] !== undefined;
                return `
                  <button 
                    type="button"
                    class="conn-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer ${i === 0 ? 'bg-blue-500 text-black shadow-lg scale-105' : isAnswered ? 'bg-emerald-900/80 border border-emerald-400 text-emerald-200' : 'bg-black/60 border border-blue-500/30 text-blue-300 hover:bg-blue-500/20'}"
                    data-sc-idx="${i}"
                  >
                    Scenario ${i + 1}
                  </button>
                `;
              }).join('')}
            </div>
            <span class="text-xs font-mono text-slate-400" id="connScPaginationText">1 / ${station.scenarios.length}</span>
          </div>

          <!-- Active Scenario Card -->
          <div class="p-4 rounded-xl bg-black/80 border border-blue-500/40 space-y-3.5" id="activeConnScCard">
            
            <div class="flex items-center justify-between">
              <span id="connScCardBadge" class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 border border-blue-400 text-blue-300 font-bold uppercase">
                Dilemma 1 of ${station.scenarios.length}
              </span>
              <span class="text-xs font-serif font-bold text-amber-300" id="connScTitle">
                ${sc0.title}
              </span>
            </div>

            <!-- Context Quote -->
            <div class="p-3 rounded-lg bg-blue-950/40 border border-blue-500/30">
              <div class="text-[10px] font-bold text-blue-300 mb-1">Situation Context:</div>
              <p id="connScContext" class="text-xs text-slate-200 leading-relaxed italic">
                "${sc0.context}"
              </p>
            </div>

            <!-- Question -->
            <h3 id="connScQuestion" class="text-xs sm:text-sm font-bold font-serif text-blue-200 leading-relaxed">
              ${sc0.question}
            </h3>

            <!-- Options -->
            <div class="space-y-2.5" id="connScOptionsList">
              ${sc0.options.map((opt, optIdx) => {
                const userChoice = savedPractices[sc0.id];
                const isSelected = userChoice === optIdx;
                const isAnswered = userChoice !== undefined;
                let btnStyle = 'bg-black/60 border-blue-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

                if (isAnswered) {
                  if (opt.correct) {
                    btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
                  } else {
                    btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50';
                  }
                }

                return `
                  <button 
                    type="button"
                    class="conn-practice-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
                    data-sc-id="${sc0.id}"
                    data-opt-idx="${optIdx}"
                  >
                    <span class="w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-blue-300'}">
                      ${isAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${opt.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Feedback Box -->
            <div id="connScFeedbackBox" class="${savedPractices[sc0.id] !== undefined ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed ${savedPractices[sc0.id] !== undefined && sc0.options[savedPractices[sc0.id]]?.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}">
              ${savedPractices[sc0.id] !== undefined ? `
                <div class="font-bold flex items-center gap-1.5 mb-1 ${sc0.options[savedPractices[sc0.id]]?.correct ? 'text-emerald-300' : 'text-rose-300'}">
                  <span>${sc0.options[savedPractices[sc0.id]]?.correct ? '✓ Strategic Decision:' : '✕ Misalignment:'}</span>
                </div>
                <div class="text-slate-200">${sc0.options[savedPractices[sc0.id]]?.explanation}</div>
              ` : ''}
            </div>

            <!-- Stepper Controls -->
            <div class="flex items-center justify-between pt-2 border-t border-blue-500/20">
              <button type="button" id="btnPrevConnSc" class="px-3 py-1.5 rounded-lg border border-blue-500/30 text-xs font-bold text-blue-300 hover:bg-blue-500/20 transition cursor-pointer">
                ◀ Previous Scenario
              </button>
              <button type="button" id="btnNextConnSc" class="px-4 py-1.5 rounded-lg bg-blue-500 text-black text-xs font-bold hover:bg-blue-400 transition cursor-pointer">
                Next Scenario ▶
              </button>
            </div>

          </div>

        </div>
      `;
    }

    // =========================================================================
    // WALL 4: SPOTLIGHT STAGE PAVILION STATIONS
    // =========================================================================

    // 1. Spotlight Introduction – Discover & Video Theatre
    case 'spotlight-intro-video': {
      let savedUrls = {};
      try {
        savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
      } catch (e) {}

      let watchedVideos = [];
      try {
        watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
      } catch (e) {}

      let savedIntroAnswer = null;
      try {
        const introData = JSON.parse(localStorage.getItem('carnival_spotlight_intro') || 'null');
        if (introData && introData.choice !== undefined) savedIntroAnswer = introData.choice;
      } catch (e) {}

      const vid = station.video;
      const activeUrl = savedUrls[vid.id] || vid.defaultUrl;
      const isWatched = watchedVideos.includes(vid.id);
      const isIntroAnswered = savedIntroAnswer !== null;

      return `
        <div class="spotlight-intro-video-module space-y-4" id="spotlightIntroVideoContainer">
          
          <!-- Tab Navigation: 1. Discover Intro vs 2. Learn Video -->
          <div class="flex items-center gap-2 p-1.5 rounded-xl bg-purple-950/60 border border-purple-500/30">
            <button 
              id="tabSpotlightIntro" 
              type="button"
              class="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-amber-400 text-black shadow cursor-pointer"
            >
              <span>🎙️</span>
              <span>1. Spotlight Introduction – Discover</span>
            </button>
            <button 
              id="tabSpotlightVideo" 
              type="button"
              class="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-purple-200 hover:bg-purple-500/20 cursor-pointer"
            >
              <span>🎬</span>
              <span>2. Video Theatre – Learn</span>
            </button>
          </div>

          <!-- TAB 1 VIEW: INTRODUCTION & DISCOVER -->
          <div id="viewSpotlightIntro" class="space-y-4">
            
            <!-- 3 Concept Cards Grid -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div class="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 space-y-1.5">
                <div class="flex items-center gap-1.5 text-amber-300 font-bold text-xs font-serif">
                  <span>🎙️</span> What is a Personal Pitch?
                </div>
                <p class="text-[11px] text-slate-200 leading-relaxed">
                  ${station.intro.what}
                </p>
              </div>

              <div class="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 space-y-1.5">
                <div class="flex items-center gap-1.5 text-amber-300 font-bold text-xs font-serif">
                  <span>⚡</span> Why Presenting Confidently Matters
                </div>
                <p class="text-[11px] text-slate-200 leading-relaxed">
                  ${station.intro.why}
                </p>
              </div>

              <div class="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 space-y-1.5">
                <div class="flex items-center gap-1.5 text-amber-300 font-bold text-xs font-serif">
                  <span>💎</span> Communicating Strengths Authentically
                </div>
                <p class="text-[11px] text-slate-200 leading-relaxed">
                  ${station.intro.how}
                </p>
              </div>
            </div>

            <!-- Foundational Reflection Check -->
            <div class="p-4 rounded-xl bg-black/80 border border-purple-500/40 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400 text-purple-300 font-bold uppercase">
                  Foundational Reflection Check
                </span>
                <span id="spotlightIntroStatusText" class="text-[11px] ${isIntroAnswered ? 'text-emerald-400 font-bold' : 'text-slate-400 font-mono'}">
                  ${isIntroAnswered ? '✓ Completed' : 'Select an Answer Below'}
                </span>
              </div>

              <h3 class="text-xs sm:text-sm font-bold font-serif text-purple-200 leading-relaxed">
                ${station.reflectionQuestion.text}
              </h3>

              <div class="space-y-2" id="spotlightIntroOptionsList">
                ${station.reflectionQuestion.options.map((opt, optIdx) => {
                  const isSelected = savedIntroAnswer === optIdx;
                  let btnStyle = 'bg-black/60 border-purple-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

                  if (isIntroAnswered) {
                    if (opt.correct) {
                      btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
                    } else {
                      btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50 cursor-not-allowed';
                    }
                  }

                  return `
                    <button 
                      type="button"
                      class="spotlight-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
                      data-opt-idx="${optIdx}"
                      ${isIntroAnswered && opt.correct ? 'disabled' : ''}
                    >
                      <span class="w-5 h-5 rounded-full border border-purple-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isIntroAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-purple-300'}">
                        ${isIntroAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
                      </span>
                      <span class="leading-relaxed flex-1">${opt.text}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <!-- Instant Feedback -->
              <div id="spotlightIntroFeedbackBox" class="${isIntroAnswered ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed ${isIntroAnswered && station.reflectionQuestion.options[savedIntroAnswer]?.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}">
                ${isIntroAnswered ? `
                  <div class="font-bold flex items-center gap-1.5 mb-1 ${station.reflectionQuestion.options[savedIntroAnswer]?.correct ? 'text-emerald-300' : 'text-rose-300'}">
                    <span>${station.reflectionQuestion.options[savedIntroAnswer]?.correct ? '✓ Pitch Poise Confirmed:' : '✕ Misalignment:'}</span>
                  </div>
                  <div class="text-slate-200">${station.reflectionQuestion.options[savedIntroAnswer]?.explanation}</div>
                ` : ''}
              </div>
            </div>

            <!-- Action: Proceed to Video -->
            <div class="flex items-center justify-end">
              <button 
                id="btnProceedToPitchVideo" 
                type="button" 
                class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-amber-400 text-black text-xs font-bold hover:scale-102 transition shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <span>Proceed to Video Theatre</span>
                <span>➔</span>
              </button>
            </div>
          </div>

          <!-- TAB 2 VIEW: VIDEO THEATRE -->
          <div id="viewSpotlightVideo" class="hidden space-y-4">
            <div class="p-4 rounded-xl bg-black/80 border border-purple-500/30 space-y-3">
              
              <!-- Video Player -->
              <div class="relative aspect-video rounded-lg overflow-hidden bg-black border border-purple-500/20 shadow-2xl flex items-center justify-center">
                <video 
                  id="carnivalSpotlightVideoPlayer" 
                  controls 
                  playsinline 
                  preload="metadata"
                  class="w-full h-full object-contain"
                  src="${activeUrl}">
                  Your browser does not support HTML5 video playback.
                </video>
              </div>

              <!-- Video Info -->
              <div class="space-y-1">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-bold font-serif text-purple-200">${vid.title}</h3>
                  <span class="text-[10px] font-mono text-amber-300">${vid.duration} Masterclass</span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${vid.summary}</p>
              </div>

              <!-- Takeaways -->
              <div class="p-3 rounded-lg bg-purple-950/30 border border-purple-500/20">
                <div class="text-[11px] font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                  <span>✦</span> Core Pitching Takeaways:
                </div>
                <ul class="text-[11px] text-slate-200 space-y-1 pl-4 list-disc">
                  ${vid.keyTakeaways.map(t => `<li>${t}</li>`).join('')}
                </ul>
              </div>

              <!-- Editable Video URL Input -->
              <div class="pt-2 border-t border-purple-500/20 space-y-1.5">
                <div class="flex items-center justify-between">
                  <label class="text-[11px] font-bold text-purple-300 flex items-center gap-1">
                    <span>⚙️</span> Editable Video Source URL (Placeholder):
                  </label>
                  <span class="text-[10px] text-slate-400 font-mono">Custom MP4 / WebM / Stream</span>
                </div>
                <div class="flex gap-2">
                  <input 
                    type="text" 
                    id="inputSpotlightVideoUrl" 
                    class="activity-input-box text-xs py-1.5 flex-1 font-mono" 
                    value="${activeUrl}" 
                    placeholder="https://your-domain.com/path-to-video.mp4" 
                  />
                  <button id="btnSaveSpotlightVideoUrl" class="px-3 py-1.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-black text-xs font-bold transition shrink-0 cursor-pointer">
                    Save Source
                  </button>
                </div>
                <div id="spotlightVideoSavedToast" class="text-[10px] text-emerald-400 hidden font-semibold">
                  ✓ Video link updated and stored locally!
                </div>
              </div>

              <!-- Mark Watched Button -->
              <div class="pt-2 flex items-center justify-between">
                <span id="spotlightWatchStatusText" class="text-xs ${isWatched ? 'text-emerald-400 font-bold' : 'text-slate-400'}">
                  ${isWatched ? '✓ Watched & Verified' : 'Status: Ready to Watch'}
                </span>
                <button id="btnMarkSpotlightVideoWatched" class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                  <span>✓</span>
                  <span>Mark as Watched & Claim XP</span>
                </button>
              </div>

            </div>
          </div>

        </div>
      `;
    }

    // 2. Pitch Preparation Board
    case 'spotlight-pitch-prep': {
      let savedPrep = {};
      try {
        savedPrep = JSON.parse(localStorage.getItem('carnival_spotlight_prep') || '{}');
      } catch (e) {}

      const isSaved = savedPrep.saved === true;

      return `
        <div class="spotlight-pitch-prep-module space-y-4" id="spotlightPitchPrepContainer">
          
          <div class="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-amber-200 flex items-center gap-2">
                <span>📋</span> Pitch Preparation Board
              </div>
              <div class="text-[11px] text-slate-300 mt-0.5">Identify your core qualities, achievements, uniqueness, and value before stepping onto the stage</div>
            </div>
            <span id="prepSavedBadge" class="text-xs font-mono font-bold px-3 py-1 rounded-full ${isSaved ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-purple-500/30 text-amber-300'}">
              ${isSaved ? '✓ Board Saved' : 'Drafting Board'}
            </span>
          </div>

          <!-- 4 Preparation Cards -->
          <div class="space-y-3" id="prepFieldsList">
            ${station.fields.map(field => {
              const currentVal = savedPrep[field.id] || '';
              return `
                <div class="p-3.5 rounded-xl bg-black/80 border border-purple-500/30 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold font-serif text-amber-300">${field.label}</span>
                    <span class="text-[10px] text-purple-300 font-mono">${field.prompt}</span>
                  </div>

                  <!-- Preset Inspiration Chips -->
                  <div class="flex flex-wrap gap-1.5">
                    ${field.presets.map(preset => `
                      <button 
                        type="button" 
                        class="prep-chip px-2.5 py-1 rounded-lg border border-purple-500/30 bg-purple-950/40 hover:bg-purple-500/20 text-[11px] text-purple-200 transition cursor-pointer"
                        data-field="${field.id}"
                        data-val="${preset}"
                      >
                        + ${preset}
                      </button>
                    `).join('')}
                  </div>

                  <textarea 
                    id="prep_${field.id}"
                    class="prep-input-box activity-input-box text-xs w-full font-sans"
                    rows="2"
                    placeholder="${field.placeholder}"
                  >${currentVal}</textarea>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Save Button & Toast -->
          <div class="p-3.5 rounded-xl bg-black/60 border border-purple-500/30 flex items-center justify-between">
            <div>
              <div id="prepSaveToast" class="text-xs text-emerald-400 font-bold hidden flex items-center gap-1.5">
                <span>✓</span> Pitch preparation board saved! Responses ready for Pitch Builder.
              </div>
              <div id="prepHelpText" class="text-[11px] text-slate-400">
                Click save to preserve your preparation responses. They will prefill the Pitch Builder.
              </div>
            </div>
            <button 
              id="btnSavePitchPrep" 
              type="button"
              class="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-500 via-indigo-500 to-amber-400 text-black text-xs font-bold hover:scale-102 transition shadow-lg flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>💾</span>
              <span>Save Preparation Board</span>
            </button>
          </div>

        </div>
      `;
    }

    // 3. Spotlight Stage – Four-Part Pitch Builder
    case 'spotlight-pitch-builder': {
      let savedPitch = {};
      try {
        savedPitch = JSON.parse(localStorage.getItem('carnival_spotlight_pitch') || '{}');
      } catch (e) {}

      // Check prep board data for autofill
      let savedPrep = {};
      try {
        savedPrep = JSON.parse(localStorage.getItem('carnival_spotlight_prep') || '{}');
      } catch (e) {}

      const whoVal = savedPitch.whoAmI || '';
      const strengthsVal = savedPitch.strengths || (savedPrep.qualities || '');
      const uniqueVal = savedPitch.unique || (savedPrep.different || '');
      const valueVal = savedPitch.value || (savedPrep.value || '');
      const finalPitchVal = savedPitch.finalPitch || '';
      const isSaved = savedPitch.saved === true;

      return `
        <div class="spotlight-pitch-builder-module space-y-4" id="spotlightPitchBuilderContainer">
          
          <div class="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-amber-200 flex items-center gap-2">
                <span>🎙️</span> Spotlight Stage – Four-Part Pitch Builder
              </div>
              <div class="text-[11px] text-slate-300 mt-0.5">Synthesize who you are, your strengths, uniqueness, and value into a 60-second pitch</div>
            </div>
            <div class="flex items-center gap-2.5">
              <button 
                id="btnDraftNewPitch" 
                type="button" 
                class="px-3 py-1.5 rounded-lg bg-purple-900/60 border border-purple-400 text-purple-200 hover:text-white text-[11px] font-bold hover:bg-purple-800 transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                title="Create a new personal pitch from scratch"
              >
                <span>✍️</span>
                <span>Draft Your Pitch</span>
              </button>
              <button 
                id="btnPrefillPitchData" 
                type="button" 
                class="px-3 py-1.5 rounded-lg bg-purple-900/60 border border-purple-400 text-amber-300 hover:text-amber-200 text-[11px] font-bold hover:bg-purple-800 transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                title="Autofill from Wall 1-3 & Prep Board"
              >
                <span>✨</span>
                <span>Prefill from Dossier</span>
              </button>
            </div>
          </div>

          <!-- 4 Pitch Sections -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="pitchSectionsGrid">
            
            <!-- Section 1: Who am I? -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-purple-500/30 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-amber-300">1. Who am I?</span>
                <span class="text-[10px] text-purple-300 font-mono">Introduce Yourself</span>
              </div>
              <p class="text-[10px] text-slate-400">State who you are and the focus area or community you belong to:</p>
              <textarea 
                id="pitchWhoInput" 
                class="activity-input-box text-xs w-full font-sans" 
                rows="2" 
                placeholder="e.g., I'm Alex Carter, an aspiring design technologist specializing in accessible human-centered interfaces...">${whoVal}</textarea>
            </div>

            <!-- Section 2: What are my strengths? -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-purple-500/30 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-amber-300">2. What are my strengths?</span>
                <span class="text-[10px] text-purple-300 font-mono">Skills & Execution</span>
              </div>
              <p class="text-[10px] text-slate-400">Describe your key capabilities and what you execute with distinction:</p>
              <textarea 
                id="pitchStrengthsInput" 
                class="activity-input-box text-xs w-full font-sans" 
                rows="2" 
                placeholder="e.g., My core strengths are methodical systems thinking, rapid interactive prototyping, and cross-functional communication...">${strengthsVal}</textarea>
            </div>

            <!-- Section 3: What makes me unique? -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-purple-500/30 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-amber-300">3. What makes me unique?</span>
                <span class="text-[10px] text-purple-300 font-mono">Distinct Differentiator</span>
              </div>
              <p class="text-[10px] text-slate-400">Explain the unique intersection of perspectives that sets you apart:</p>
              <textarea 
                id="pitchUniqueInput" 
                class="activity-input-box text-xs w-full font-sans" 
                rows="2" 
                placeholder="e.g., What makes me unique is bridging deep technical coding with empathetic design research, ensuring beautiful ideas actually ship...">${uniqueVal}</textarea>
            </div>

            <!-- Section 4: What value can I offer? -->
            <div class="p-3.5 rounded-xl bg-black/80 border border-purple-500/30 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-serif text-amber-300">4. What value can I offer?</span>
                <span class="text-[10px] text-purple-300 font-mono">Concrete Contribution</span>
              </div>
              <p class="text-[10px] text-slate-400">Describe the tangible transformation or impact you deliver to collaborators:</p>
              <textarea 
                id="pitchValueInput" 
                class="activity-input-box text-xs w-full font-sans" 
                rows="2" 
                placeholder="e.g., I bring clarity to messy technical problems, accelerate team shipping velocity, and build inclusive digital experiences...">${valueVal}</textarea>
            </div>

          </div>

          <!-- Generate Action Button -->
          <div class="text-center">
            <button 
              id="btnGeneratePersonalPitch" 
              type="button" 
              class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-black text-xs font-bold hover:scale-103 transition shadow-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <span>✨</span>
              <span>Generate My Personal Pitch</span>
              <span>➔</span>
            </button>
          </div>

          <!-- Live Generated Pitch Area (Editable) -->
          <div class="p-4 rounded-xl bg-gradient-to-b from-purple-950/80 to-black/90 border border-purple-400/40 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-base">🎙️</span>
                <span class="text-xs font-bold text-amber-300 font-serif">Complete Generated 60-Second Personal Pitch:</span>
              </div>
              <span class="text-[10px] text-purple-300 font-mono">Live Editable Script</span>
            </div>

            <textarea 
              id="finalPersonalPitchArea" 
              class="activity-input-box text-xs w-full font-sans leading-relaxed text-slate-100 border-purple-400/50 bg-black/70" 
              rows="5"
              placeholder="Click 'Generate My Personal Pitch' above or type your pitch directly here..."
            >${finalPitchVal}</textarea>

            <div class="flex items-center justify-between pt-1">
              <div>
                <div id="pitchSaveToast" class="text-xs text-emerald-400 font-bold hidden flex items-center gap-1.5">
                  <span>✓</span> Personal pitch securely saved to Brand Dossier!
                </div>
                <div id="pitchHelpText" class="text-[11px] text-slate-400">
                  You can edit and fine-tune your synthesized pitch directly before saving.
                </div>
              </div>
              <button 
                id="btnSavePersonalPitch" 
                type="button" 
                class="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-500 via-indigo-500 to-amber-400 text-black text-xs font-bold hover:scale-102 transition shadow-lg flex items-center gap-2 cursor-pointer shrink-0"
              >
                <span>💾</span>
                <span>Save My Pitch to Brand Dossier</span>
              </button>
            </div>
          </div>

        </div>
      `;
    }

    // 4. Reputation Checkpoint (3 Decision Challenges)
    case 'spotlight-checkpoint': {
      let savedCheckpoints = {};
      try {
        savedCheckpoints = JSON.parse(localStorage.getItem('carnival_reputation_checkpoints') || '{}');
      } catch (e) {}

      const sc0 = station.challenges[0];
      const solvedCount = Object.keys(savedCheckpoints).length;

      return `
        <div class="spotlight-checkpoint-module space-y-4" id="spotlightCheckpointContainer" data-active-chk="0">
          
          <div class="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-base">🛡️</span>
              <div>
                <div class="text-xs font-bold text-amber-200">Reputation Checkpoint (3 Critical Tests)</div>
                <div class="text-[11px] text-slate-300">The News Test • The Cooling-Off Rule • The Association Check</div>
              </div>
            </div>
            <div id="chkScoreBadge" class="text-xs font-mono font-bold px-3 py-1 rounded-full ${solvedCount === station.challenges.length ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-black/60 border border-purple-500/30 text-amber-300'}">
              ${solvedCount}/${station.challenges.length} Passed
            </div>
          </div>

          <!-- Stepper Pills -->
          <div class="flex items-center justify-between pb-2 border-b border-purple-500/20">
            <div class="flex items-center gap-2">
              ${station.challenges.map((ch, i) => {
                const isAnswered = savedCheckpoints[ch.id] !== undefined;
                return `
                  <button 
                    type="button" 
                    class="chk-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer ${i === 0 ? 'bg-purple-500 text-black shadow-lg scale-105' : isAnswered ? 'bg-emerald-900/80 border border-emerald-400 text-emerald-200' : 'bg-black/60 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20'}"
                    data-chk-idx="${i}"
                  >
                    ${ch.title}
                  </button>
                `;
              }).join('')}
            </div>
            <span class="text-xs font-mono text-slate-400" id="chkPaginationText">1 / ${station.challenges.length}</span>
          </div>

          <!-- Active Challenge Card -->
          <div class="p-4 rounded-xl bg-black/80 border border-purple-500/40 space-y-3.5" id="activeChkCard">
            
            <div class="flex items-center justify-between">
              <span id="chkCardBadge" class="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400 text-purple-300 font-bold uppercase">
                ${sc0.title}
              </span>
              <span class="text-xs font-serif font-bold text-amber-300" id="chkRuleTag">
                ${sc0.rule}
              </span>
            </div>

            <!-- Concept Card -->
            <div class="p-3 rounded-lg bg-purple-950/40 border border-purple-500/30 space-y-1">
              <div class="text-[10px] font-bold text-amber-300 flex items-center gap-1.5">
                <span>📖</span> Rule Principle:
              </div>
              <p id="chkConceptText" class="text-xs text-slate-200 leading-relaxed">
                ${sc0.concept}
              </p>
            </div>

            <!-- Situation Context -->
            <div class="p-3 rounded-lg bg-black/60 border border-purple-500/25">
              <div class="text-[10px] font-bold text-purple-300 mb-1">Dilemma Situation:</div>
              <p id="chkContextText" class="text-xs text-slate-200 leading-relaxed italic">
                "${sc0.context}"
              </p>
            </div>

            <!-- Question -->
            <h3 id="chkQuestionText" class="text-xs sm:text-sm font-bold font-serif text-purple-200 leading-relaxed">
              ${sc0.question}
            </h3>

            <!-- 3 Options -->
            <div class="space-y-2.5" id="chkOptionsList">
              ${sc0.options.map((opt, optIdx) => {
                const userChoice = savedCheckpoints[sc0.id];
                const isSelected = userChoice === optIdx;
                const isAnswered = userChoice !== undefined;
                let btnStyle = 'bg-black/60 border-purple-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

                if (isAnswered) {
                  if (opt.correct) {
                    btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
                  } else {
                    btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50';
                  }
                }

                return `
                  <button 
                    type="button" 
                    class="chk-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
                    data-chk-id="${sc0.id}"
                    data-opt-idx="${optIdx}"
                  >
                    <span class="w-5 h-5 rounded-full border border-purple-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-purple-300'}">
                      ${isAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span class="leading-relaxed flex-1">${opt.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Feedback Box -->
            <div id="chkFeedbackBox" class="${savedCheckpoints[sc0.id] !== undefined ? '' : 'hidden'} p-3 rounded-lg border text-xs leading-relaxed ${savedCheckpoints[sc0.id] !== undefined && sc0.options[savedCheckpoints[sc0.id]]?.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}">
              ${savedCheckpoints[sc0.id] !== undefined ? `
                <div class="font-bold flex items-center gap-1.5 mb-1 ${sc0.options[savedCheckpoints[sc0.id]]?.correct ? 'text-emerald-300' : 'text-rose-300'}">
                  <span>${sc0.options[savedCheckpoints[sc0.id]]?.correct ? '✓ Integrity Verified:' : '✕ Reputation Risk:'}</span>
                </div>
                <div class="text-slate-200">${sc0.options[savedCheckpoints[sc0.id]]?.explanation}</div>
              ` : ''}
            </div>

            <!-- Stepper Controls -->
            <div class="flex items-center justify-between pt-2 border-t border-purple-500/20">
              <button type="button" id="btnPrevCheckpoint" class="px-3 py-1.5 rounded-lg border border-purple-500/30 text-xs font-bold text-purple-300 hover:bg-purple-500/20 transition cursor-pointer">
                ◀ Previous Test
              </button>
              <button type="button" id="btnNextCheckpoint" class="px-4 py-1.5 rounded-lg bg-purple-500 text-black text-xs font-bold hover:bg-purple-400 transition cursor-pointer">
                Next Test ▶
              </button>
            </div>

          </div>

        </div>
      `;
    }

    default:
      return `<p class="text-xs text-slate-300">Interactive activity module ready.</p>`;
  }
}

/**
 * Attaches active interactive listeners for the opened station modal
 */
export function initStationModalInteractions(stationId, appInstance) {
  // 1. VIDEO THEATER INTERACTIONS
  if (stationId === 'self-videos') {
    const p1 = PAVILIONS_DATA.find(p => p.id === 'pavilion-1');
    const station = p1 ? p1.stations.find(s => s.id === 'self-videos') : null;
    if (!station) return;

    let currentVidIdx = 0;
    const tab0 = document.getElementById('tabVideo0');
    const tab1 = document.getElementById('tabVideo1');
    const player = document.getElementById('carnivalActiveVideoPlayer');
    const titleEl = document.getElementById('activeVideoTitle');
    const durationEl = document.getElementById('activeVideoDuration');
    const summaryEl = document.getElementById('activeVideoSummary');
    const takeawaysEl = document.getElementById('activeVideoTakeaways');
    const urlInput = document.getElementById('inputVideoSourceUrl');
    const saveBtn = document.getElementById('btnSaveVideoUrl');
    const toast = document.getElementById('videoSourceSavedToast');
    const watchBtn = document.getElementById('btnMarkVideoWatched');
    const statusText = document.getElementById('videoWatchStatusText');

    let savedUrls = {};
    try {
      savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
    } catch (e) {}

    let watchedVideos = [];
    try {
      watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
    } catch (e) {}

    const updateVideoView = (idx) => {
      currentVidIdx = idx;
      const vid = station.videos[idx];
      const activeUrl = savedUrls[vid.id] || vid.defaultUrl;

      // Update tabs UI
      if (idx === 0) {
        tab0.className = 'video-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow';
        tab1.className = 'video-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-amber-300 hover:bg-amber-500/20';
      } else {
        tab1.className = 'video-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow';
        tab0.className = 'video-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-amber-300 hover:bg-amber-500/20';
      }

      titleEl.textContent = vid.title;
      durationEl.textContent = `${vid.duration} Masterclass`;
      summaryEl.textContent = vid.summary;
      takeawaysEl.innerHTML = vid.keyTakeaways.map(t => `<li>${t}</li>`).join('');
      urlInput.value = activeUrl;

      if (player) {
        player.src = activeUrl;
        player.load();
      }

      if (watchedVideos.includes(vid.id)) {
        statusText.textContent = '✓ Watched & Verified';
        statusText.className = 'text-xs text-emerald-400 font-bold';
      } else {
        statusText.textContent = 'Status: Ready to Watch';
        statusText.className = 'text-xs text-slate-400';
      }
    };

    if (tab0) tab0.onclick = () => updateVideoView(0);
    if (tab1) tab1.onclick = () => updateVideoView(1);

    if (saveBtn) {
      saveBtn.onclick = () => {
        const vid = station.videos[currentVidIdx];
        const newUrl = (urlInput.value || '').trim();
        if (newUrl) {
          savedUrls[vid.id] = newUrl;
          localStorage.setItem('carnival_video_sources', JSON.stringify(savedUrls));
          if (player) {
            player.src = newUrl;
            player.load();
          }
          if (toast) {
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.add('hidden'), 3500);
          }
        }
      };
    }

    if (watchBtn) {
      watchBtn.onclick = () => {
        const vid = station.videos[currentVidIdx];
        if (!watchedVideos.includes(vid.id)) {
          watchedVideos.push(vid.id);
          localStorage.setItem('carnival_watched_videos', JSON.stringify(watchedVideos));
        }

        statusText.textContent = '✓ Watched & Verified';
        statusText.className = 'text-xs text-emerald-400 font-bold';

        // Check if both videos are watched
        const allWatched = station.videos.every(v => watchedVideos.includes(v.id));
        if (allWatched) {
          appInstance.completeStation('self-videos');
        } else {
          appInstance.triggerNotification('Video 1 Watched! Watch Video 2 to complete station.');
        }
      };
    }
  }

  // 2. SCENARIO CHALLENGES INTERACTIONS
  if (stationId === 'self-scenarios') {
    const p1 = PAVILIONS_DATA.find(p => p.id === 'pavilion-1');
    const station = p1 ? p1.stations.find(s => s.id === 'self-scenarios') : null;
    if (!station) return;

    let currentScIdx = 0;
    let scenarioAnswers = {};
    try {
      scenarioAnswers = JSON.parse(localStorage.getItem('carnival_scenario_progress') || '{}');
    } catch (e) {}

    const updateScenarioView = (idx) => {
      currentScIdx = idx;
      const sc = station.scenarios[idx];
      const scBadge = document.getElementById('scCardBadge');
      const scTitle = document.getElementById('scTitle');
      const scContext = document.getElementById('scContext');
      const scQuestion = document.getElementById('scQuestion');
      const scOptionsList = document.getElementById('scOptionsList');
      const scFeedbackBox = document.getElementById('scFeedbackBox');
      const scPaginationText = document.getElementById('scPaginationText');
      const solvedCountEl = document.getElementById('scenarioSolvedCount');

      if (scBadge) scBadge.textContent = `Scenario ${idx + 1} of ${station.scenarios.length}`;
      if (scTitle) scTitle.textContent = sc.title;
      if (scContext) scContext.textContent = `"${sc.context}"`;
      if (scQuestion) scQuestion.textContent = sc.question;
      if (scPaginationText) scPaginationText.textContent = `${idx + 1} / ${station.scenarios.length}`;

      const solvedCount = Object.keys(scenarioAnswers).length;
      if (solvedCountEl) solvedCountEl.textContent = solvedCount;

      // Update pills
      document.querySelectorAll('.scenario-nav-pill').forEach(pill => {
        const pIdx = parseInt(pill.getAttribute('data-sc-idx'), 10);
        const pSc = station.scenarios[pIdx];
        const isAnswered = scenarioAnswers[pSc.id] !== undefined;
        if (pIdx === idx) {
          pill.className = 'scenario-nav-pill w-7 h-7 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-amber-400 text-black shadow-lg scale-105';
        } else if (isAnswered) {
          pill.className = 'scenario-nav-pill w-7 h-7 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-emerald-900/80 border border-emerald-400 text-emerald-200';
        } else {
          pill.className = 'scenario-nav-pill w-7 h-7 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-black/60 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20';
        }
      });

      // Render options
      const userChoice = scenarioAnswers[sc.id];
      const isAnswered = userChoice !== undefined;

      if (scOptionsList) {
        scOptionsList.innerHTML = sc.options.map((opt, optIdx) => {
          const isSelected = userChoice === optIdx;
          let cardStyle = 'bg-black/60 border-amber-500/20 text-slate-200 hover:border-amber-400 cursor-pointer';

          if (isAnswered) {
            if (isSelected) {
              cardStyle = opt.correct 
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100 shadow-md' 
                : 'bg-rose-950/80 border-rose-400 text-rose-100 shadow-md';
            } else if (opt.correct) {
              cardStyle = 'bg-emerald-950/40 border-emerald-500/50 text-slate-300';
            }
          }

          return `
            <button 
              class="sc-option-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${cardStyle}"
              data-sc-id="${sc.id}"
              data-opt-idx="${optIdx}"
            >
              <span class="w-5 h-5 rounded-full border border-amber-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isSelected ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : 'bg-rose-500 text-white font-bold') : 'bg-black/80 text-amber-300'}">
                ${isSelected ? (opt.correct ? '✓' : '✕') : String.fromCharCode(65 + optIdx)}
              </span>
              <span class="leading-relaxed flex-1">${opt.text}</span>
            </button>
          `;
        }).join('');

        // Wire option clicks
        scOptionsList.querySelectorAll('.sc-option-btn').forEach(btn => {
          btn.onclick = () => {
            const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            scenarioAnswers[sc.id] = optIdx;
            localStorage.setItem('carnival_scenario_progress', JSON.stringify(scenarioAnswers));
            updateScenarioView(idx);

            // If all 9 completed, mark station complete
            if (station.scenarios.every(s => scenarioAnswers[s.id] !== undefined)) {
              appInstance.completeStation('self-scenarios');
            }
          };
        });
      }

      // Render feedback box
      if (scFeedbackBox) {
        if (isAnswered) {
          const chosenOpt = sc.options[userChoice];
          scFeedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${chosenOpt.correct ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/50 border-rose-500/40 text-rose-200'}`;
          scFeedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${chosenOpt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${chosenOpt.correct ? '✓ Strategic Choice Confirmed:' : '✕ Brand Misalignment Warning:'}</span>
            </div>
            <div>${chosenOpt.explanation}</div>
          `;
          scFeedbackBox.classList.remove('hidden');
        } else {
          scFeedbackBox.classList.add('hidden');
        }
      }
    };

    // Wire stepper navigation
    document.querySelectorAll('.scenario-nav-pill').forEach(pill => {
      pill.onclick = () => {
        const idx = parseInt(pill.getAttribute('data-sc-idx'), 10);
        updateScenarioView(idx);
      };
    });

    const prevBtn = document.getElementById('btnPrevScenario');
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (currentScIdx > 0) updateScenarioView(currentScIdx - 1);
      };
    }

    const nextBtn = document.getElementById('btnNextScenario');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (currentScIdx < station.scenarios.length - 1) {
          updateScenarioView(currentScIdx + 1);
        } else {
          updateScenarioView(0);
        }
      };
    }

    updateScenarioView(0);
  }

  // 3. REFLECTIONS INTERACTIONS
  if (stationId === 'self-reflections') {
    const textareas = document.querySelectorAll('.reflection-input');
    const saveBtn = document.getElementById('btnSaveAllReflections');
    const toast = document.getElementById('reflectionSaveToast');
    const helpText = document.getElementById('reflectionHelpText');

    let savedReflections = {};
    try {
      savedReflections = JSON.parse(localStorage.getItem('carnival_self_reflections') || '{}');
    } catch (e) {}

    textareas.forEach(ta => {
      const promptId = ta.getAttribute('data-prompt-id');
      const countEl = document.getElementById(`charCount_${promptId}`);

      ta.oninput = () => {
        if (countEl) countEl.textContent = `${ta.value.length} chars`;
      };
    });

    if (saveBtn) {
      saveBtn.onclick = () => {
        let hasContent = false;
        textareas.forEach(ta => {
          const promptId = ta.getAttribute('data-prompt-id');
          savedReflections[promptId] = ta.value;
          if (ta.value.trim().length > 0) hasContent = true;
        });

        localStorage.setItem('carnival_self_reflections', JSON.stringify(savedReflections));

        if (toast && helpText) {
          toast.classList.remove('hidden');
          helpText.classList.add('hidden');
          setTimeout(() => {
            toast.classList.add('hidden');
            helpText.classList.remove('hidden');
          }, 3500);
        }

        if (hasContent) {
          appInstance.completeStation('self-reflections');
        }
      };
    }
  }

  // 4. MCQ ASSESSMENT INTERACTIONS (70% Passing Rule)
  if (stationId === 'self-quiz') {
    const p1 = PAVILIONS_DATA.find(p => p.id === 'pavilion-1');
    const station = p1 ? p1.stations.find(s => s.id === 'self-quiz') : null;
    if (!station) return;

    let currentQIdx = 0;
    let userAnswers = {};
    try {
      userAnswers = JSON.parse(localStorage.getItem('carnival_mcq_answers') || '{}');
    } catch (e) {}

    const updateQuestionView = (idx) => {
      currentQIdx = idx;
      const q = station.questions[idx];
      const qBadge = document.getElementById('mcqCardBadge');
      const qText = document.getElementById('mcqQuestionText');
      const optionsList = document.getElementById('mcqOptionsList');
      const feedbackBox = document.getElementById('mcqFeedbackBox');
      const paginationText = document.getElementById('mcqPaginationText');
      const scoreBadge = document.getElementById('mcqScoreBadge');
      const finalScoreBoard = document.getElementById('mcqFinalScoreBoard');

      if (qBadge) qBadge.textContent = `Question ${idx + 1} of ${station.questions.length}`;
      if (qText) qText.textContent = q.question;
      if (paginationText) paginationText.textContent = `${idx + 1} / ${station.questions.length}`;

      // Update Question tracker pills
      document.querySelectorAll('.mcq-nav-pill').forEach(pill => {
        const pIdx = parseInt(pill.getAttribute('data-q-idx'), 10);
        const pQ = station.questions[pIdx];
        const answered = userAnswers[pQ.id] !== undefined;
        const isCorrect = answered && userAnswers[pQ.id] === pQ.correct;

        if (pIdx === idx) {
          pill.className = 'mcq-nav-pill w-8 h-8 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-amber-400 text-black shadow-lg scale-105';
        } else if (answered) {
          pill.className = isCorrect 
            ? 'mcq-nav-pill w-8 h-8 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-emerald-900/80 border border-emerald-400 text-emerald-200' 
            : 'mcq-nav-pill w-8 h-8 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-rose-950/80 border border-rose-400 text-rose-200';
        } else {
          pill.className = 'mcq-nav-pill w-8 h-8 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-black/60 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20';
        }
      });

      // Render 4 options with instant feedback
      const userChoice = userAnswers[q.id];
      const isAnswered = userChoice !== undefined;

      if (optionsList) {
        optionsList.innerHTML = q.options.map((optText, optIdx) => {
          const isSelected = userChoice === optIdx;
          let cardStyle = 'bg-black/60 border-amber-500/20 text-slate-200 hover:border-amber-400 cursor-pointer';

          if (isAnswered) {
            if (optIdx === q.correct) {
              cardStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
            } else if (isSelected) {
              cardStyle = 'bg-rose-950/90 border-rose-400 text-rose-100 shadow-md';
            }
          }

          return `
            <button 
              class="mcq-option-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${cardStyle}"
              data-q-id="${q.id}"
              data-opt-idx="${optIdx}"
            >
              <span class="w-5 h-5 rounded-full border border-amber-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (optIdx === q.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-amber-300'}">
                ${isAnswered ? (optIdx === q.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
              </span>
              <span class="leading-relaxed flex-1">${optText}</span>
            </button>
          `;
        }).join('');

        // Wire option click
        optionsList.querySelectorAll('.mcq-option-btn').forEach(btn => {
          btn.onclick = () => {
            const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            userAnswers[q.id] = optIdx;
            localStorage.setItem('carnival_mcq_answers', JSON.stringify(userAnswers));
            updateQuestionView(idx);
            checkAssessmentCompletion();
          };
        });
      }

      // Render instant explanation box
      if (feedbackBox) {
        if (isAnswered) {
          const isCorrect = userChoice === q.correct;
          feedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${isCorrect ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'}`;
          feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${isCorrect ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${isCorrect ? '✓ Correct Answer!' : '✕ Incorrect:'}</span>
            </div>
            <div>${q.explanation}</div>
          `;
          feedbackBox.classList.remove('hidden');
        } else {
          feedbackBox.classList.add('hidden');
        }
      }
    };

    const checkAssessmentCompletion = () => {
      const answeredCount = Object.keys(userAnswers).length;
      if (answeredCount === station.questions.length) {
        // Calculate total score
        let correctCount = 0;
        station.questions.forEach(q => {
          if (userAnswers[q.id] === q.correct) correctCount++;
        });

        const percent = Math.round((correctCount / station.questions.length) * 100);
        const passed = percent >= station.passingScore; // >= 70%

        const scoreObj = { score: correctCount, total: station.questions.length, percent, passed };
        localStorage.setItem('carnival_mcq_score', JSON.stringify(scoreObj));

        const scoreBadge = document.getElementById('mcqScoreBadge');
        if (scoreBadge) {
          scoreBadge.textContent = `Score: ${correctCount}/${station.questions.length} (${percent}%)`;
          scoreBadge.className = `text-xs font-mono font-bold px-3 py-1 rounded-full ${passed ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'bg-rose-500/20 border border-rose-400 text-rose-300'}`;
        }

        const scoreBoard = document.getElementById('mcqFinalScoreBoard');
        if (scoreBoard) {
          scoreBoard.classList.remove('hidden');
          const minRequired = Math.ceil(station.questions.length * 0.7);
          if (passed) {
            scoreBoard.className = 'p-4 rounded-xl border border-emerald-400 bg-emerald-950/80 space-y-3 text-center shadow-xl';
            scoreBoard.innerHTML = `
              <div class="text-3xl">⭐</div>
              <h4 class="text-base font-bold font-serif text-emerald-200">ASSESSMENT PASSED: ${correctCount}/${station.questions.length} (${percent}%)</h4>
              <p class="text-xs text-slate-200 leading-relaxed">
                Congratulations! You met the 70% passing threshold and demonstrated executive mastery in personal branding fundamentals. You are officially qualified for the <strong>Identity Star Badge</strong>.
              </p>
              <button id="btnClaimQuizPass" class="activity-btn-primary mx-auto">
                <span>Claim Quiz Pass & Badge Qualification</span>
                <span>➔</span>
              </button>
            `;
            const claimBtn = document.getElementById('btnClaimQuizPass');
            if (claimBtn) {
              claimBtn.onclick = () => {
                appInstance.completeStation('self-quiz');
              };
            }
            // Automatically complete station after brief score display so badge award triggers immediately
            setTimeout(() => {
              if (document.getElementById('btnClaimQuizPass')) {
                appInstance.completeStation('self-quiz');
              }
            }, 1800);
          } else {
            scoreBoard.className = 'p-4 rounded-xl border border-rose-500 bg-rose-950/80 space-y-3 text-center shadow-xl';
            scoreBoard.innerHTML = `
              <div class="text-3xl">⚠️</div>
              <h4 class="text-base font-bold font-serif text-rose-200">ASSESSMENT NOT PASSED: ${correctCount}/${station.questions.length} (${percent}%)</h4>
              <p class="text-xs text-slate-200 leading-relaxed">
                The minimum passing threshold is <strong>70% (${minRequired} out of ${station.questions.length})</strong>. Review the pedagogical explanations above to reinforce your understanding, then retake the assessment to earn your badge.
              </p>
              <button id="btnRetakeAssessment" class="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg transition">
                🔄 Retake Assessment
              </button>
            `;
            const retakeBtn = document.getElementById('btnRetakeAssessment');
            if (retakeBtn) {
              retakeBtn.onclick = () => {
                userAnswers = {};
                localStorage.removeItem('carnival_mcq_answers');
                localStorage.removeItem('carnival_mcq_score');
                scoreBoard.classList.add('hidden');
                updateQuestionView(0);
              };
            }
          }
        }
      }
    };

    // Wire Question nav buttons
    document.querySelectorAll('.mcq-nav-pill').forEach(pill => {
      pill.onclick = () => {
        const idx = parseInt(pill.getAttribute('data-q-idx'), 10);
        updateQuestionView(idx);
      };
    });

    const prevBtn = document.getElementById('btnPrevQuestion');
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (currentQIdx > 0) updateQuestionView(currentQIdx - 1);
      };
    }

    const nextBtn = document.getElementById('btnNextQuestion');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (currentQIdx < station.questions.length - 1) {
          updateQuestionView(currentQIdx + 1);
        } else {
          updateQuestionView(0);
        }
      };
    }

    updateQuestionView(0);
    checkAssessmentCompletion();
  }

  // =========================================================================
  // WALL 2: DIGITAL IDENTITY INTERACTION HANDLERS
  // =========================================================================

  // 1. DIGITAL IDENTITY INTRO & VIDEO THEATRE
  if (stationId === 'digital-ecosystem') {
    const p2 = PAVILIONS_DATA.find(p => p.id === 'pavilion-2');
    const station = p2 ? p2.stations.find(s => s.id === 'digital-ecosystem') : null;
    if (!station) return;

    const tabIntro = document.getElementById('tabDigitalIntro');
    const tabVideo = document.getElementById('tabDigitalVideo');
    const viewIntro = document.getElementById('viewDigitalIntro');
    const viewVideo = document.getElementById('viewDigitalVideo');
    const btnProceed = document.getElementById('btnProceedToVideo');
    const player = document.getElementById('carnivalDigitalVideoPlayer');
    const urlInput = document.getElementById('inputDigitalVideoUrl');
    const saveBtn = document.getElementById('btnSaveDigitalVideoUrl');
    const toast = document.getElementById('digitalVideoSavedToast');
    const watchBtn = document.getElementById('btnMarkDigitalVideoWatched');
    const statusText = document.getElementById('digitalWatchStatusText');

    let savedUrls = {};
    try {
      savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
    } catch (e) {}

    let watchedVideos = [];
    try {
      watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
    } catch (e) {}

    const showIntroTab = () => {
      tabIntro.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow';
      tabVideo.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-emerald-300 hover:bg-emerald-500/20';
      viewIntro.classList.remove('hidden');
      viewVideo.classList.add('hidden');
    };

    const showVideoTab = () => {
      tabVideo.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow';
      tabIntro.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-emerald-300 hover:bg-emerald-500/20';
      viewVideo.classList.remove('hidden');
      viewIntro.classList.add('hidden');
    };

    if (tabIntro) tabIntro.onclick = showIntroTab;
    if (tabVideo) tabVideo.onclick = showVideoTab;
    if (btnProceed) btnProceed.onclick = showVideoTab;

    if (saveBtn) {
      saveBtn.onclick = () => {
        const newUrl = (urlInput.value || '').trim();
        if (newUrl) {
          savedUrls[station.video.id] = newUrl;
          localStorage.setItem('carnival_video_sources', JSON.stringify(savedUrls));
          if (player) {
            player.src = newUrl;
            player.load();
          }
          if (toast) {
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.add('hidden'), 3500);
          }
        }
      };
    }

    if (watchBtn) {
      watchBtn.onclick = () => {
        if (!watchedVideos.includes(station.video.id)) {
          watchedVideos.push(station.video.id);
          localStorage.setItem('carnival_watched_videos', JSON.stringify(watchedVideos));
        }
        if (statusText) {
          statusText.textContent = '✓ Watched & Verified';
          statusText.className = 'text-xs text-emerald-400 font-bold';
        }
        appInstance.completeStation('digital-ecosystem');
      };
    }
  }

  // 2. PLATFORM MATCHING MATRIX (6 Challenges)
  if (stationId === 'digital-platform-matching') {
    const p2 = PAVILIONS_DATA.find(p => p.id === 'pavilion-2');
    const station = p2 ? p2.stations.find(s => s.id === 'digital-platform-matching') : null;
    if (!station) return;

    let savedMatches = {};
    try {
      savedMatches = JSON.parse(localStorage.getItem('carnival_platform_matching') || '{}');
    } catch (e) {}

    // Track active selection per card before confirmation: { [pairId]: chosenPlatform }
    const pendingSelections = {};

    const getSolvedCount = () => {
      let count = 0;
      station.pairs.forEach(p => {
        const val = savedMatches[p.id];
        const plat = typeof val === 'object' ? val.platform : val;
        if (plat === p.platform) count++;
      });
      return count;
    };

    const updateScoreBadge = () => {
      const solved = getSolvedCount();
      const badge = document.getElementById('matchingScoreBadge');
      if (badge) {
        if (solved === station.pairs.length) {
          badge.textContent = `${solved}/${station.pairs.length} Completed ⭐`;
          badge.className = 'text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300';
        } else {
          badge.textContent = `${solved}/${station.pairs.length} Matched`;
          badge.className = 'text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-black/60 border border-emerald-500/30 text-amber-300';
        }
      }
    };

    document.querySelectorAll('.matching-pair-card').forEach(cardEl => {
      const pairId = cardEl.getAttribute('data-pair-card');
      const pair = station.pairs.find(p => p.id === pairId);
      if (!pair) return;

      const optionButtons = cardEl.querySelectorAll('.platform-match-btn');
      let confirmBtn = cardEl.querySelector('.btn-confirm-match');
      const statusNote = cardEl.querySelector('.matching-status-note');
      const feedbackBox = cardEl.querySelector('.matching-feedback-box');

      // Check if already correctly matched
      const existingVal = savedMatches[pairId];
      const existingPlat = typeof existingVal === 'object' ? existingVal.platform : existingVal;
      if (existingPlat === pair.platform) {
        // Already verified correct
        return;
      }

      // Wire clicking on each of the 3 platform options
      optionButtons.forEach(btn => {
        btn.onclick = (e) => {
          e.preventDefault();
          const plat = btn.getAttribute('data-platform');
          pendingSelections[pairId] = plat;

          // Visibly highlight the selected option on this card
          optionButtons.forEach(b => {
            const bPlat = b.getAttribute('data-platform');
            const icon = bPlat === 'LinkedIn' ? '💼' : bPlat === 'Instagram' ? '📸' : '▶️';
            if (bPlat === plat) {
              b.className = 'platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 cursor-pointer bg-amber-500/20 border-amber-400 text-amber-200 ring-2 ring-amber-400/50 shadow-lg scale-102';
              b.innerHTML = `<span>${icon}</span><span>${bPlat}</span><span class="text-amber-300 font-bold ml-1">●</span>`;
            } else {
              b.className = 'platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 cursor-pointer bg-black/60 border-emerald-500/30 text-slate-300 hover:border-amber-400/60';
              b.innerHTML = `<span>${icon}</span><span>${bPlat}</span>`;
            }
          });

          // Enable confirm button
          if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.className = 'btn-confirm-match px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:scale-102 shadow cursor-pointer';
            confirmBtn.innerHTML = `<span>Confirm Alignment</span><span>➔</span>`;
          }

          if (statusNote) {
            statusNote.textContent = `Selected: ${plat}. Click Confirm Alignment to check.`;
            statusNote.className = 'matching-status-note text-[11px] text-amber-300 font-medium';
          }
        };
      });

      // Wire confirm match button
      if (confirmBtn) {
        confirmBtn.onclick = (e) => {
          e.preventDefault();
          const chosen = pendingSelections[pairId];
          if (!chosen) return;

          const isCorrect = chosen === pair.platform;

          if (isCorrect) {
            // 1. Correct Match
            savedMatches[pairId] = chosen;
            localStorage.setItem('carnival_platform_matching', JSON.stringify(savedMatches));

            // Card highlight
            cardEl.className = 'matching-pair-card p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/60 space-y-3 transition-all';

            // Lock in buttons
            optionButtons.forEach(b => {
              const bPlat = b.getAttribute('data-platform');
              const icon = bPlat === 'LinkedIn' ? '💼' : bPlat === 'Instagram' ? '📸' : '▶️';
              b.disabled = true;
              if (bPlat === chosen) {
                b.className = 'platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 bg-emerald-900/90 border-emerald-400 text-emerald-100 shadow-md';
                b.innerHTML = `<span>${icon}</span><span>${bPlat}</span><span class="text-emerald-300 font-bold ml-1">✓</span>`;
              } else {
                b.className = 'platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 bg-black/40 border-slate-700/50 text-slate-500 opacity-50 cursor-not-allowed';
                b.innerHTML = `<span>${icon}</span><span>${bPlat}</span>`;
              }
            });

            // Replace confirm button with badge
            confirmBtn.outerHTML = `<span class="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-bold flex items-center gap-1"><span>✓</span> Matched Successfully</span>`;

            if (statusNote) {
              statusNote.textContent = '✓ Verified Platform Alignment';
              statusNote.className = 'matching-status-note text-[11px] text-emerald-300 font-bold';
            }

            if (feedbackBox) {
              feedbackBox.className = 'matching-feedback-box p-3 rounded-lg border border-emerald-500/40 bg-emerald-950/60 text-xs leading-relaxed text-emerald-200';
              feedbackBox.innerHTML = `
                <div class="font-bold text-emerald-300 flex items-center gap-1.5 mb-1">
                  <span>✓ Correct Platform Alignment!</span>
                </div>
                <div class="text-slate-200">${pair.reason}</div>
              `;
              feedbackBox.classList.remove('hidden');
            }

            audioEngine.playChime();
            updateScoreBadge();

            // Check if all 6 challenges are solved
            const solvedCount = getSolvedCount();
            if (solvedCount === station.pairs.length) {
              appInstance.completeStation('digital-platform-matching');
              audioEngine.playStartCarnivalFanfare();
              appInstance.triggerNotification('All 6 Platform Alignments Solved! Station Complete +200 XP');
            }
          } else {
            // 2. Incorrect Match
            cardEl.className = 'matching-pair-card p-4 rounded-xl bg-rose-950/20 border border-rose-500/50 space-y-3 transition-all';

            optionButtons.forEach(b => {
              const bPlat = b.getAttribute('data-platform');
              const icon = bPlat === 'LinkedIn' ? '💼' : bPlat === 'Instagram' ? '📸' : '▶️';
              if (bPlat === chosen) {
                b.className = 'platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 cursor-pointer bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
                b.innerHTML = `<span>${icon}</span><span>${bPlat}</span><span class="text-rose-300 font-bold ml-1">✕</span>`;
              } else {
                b.className = 'platform-match-btn px-3.5 py-2 rounded-lg border text-xs font-bold transition flex items-center gap-2 cursor-pointer bg-black/60 border-emerald-500/30 text-slate-300 hover:border-amber-400/60';
                b.innerHTML = `<span>${icon}</span><span>${bPlat}</span>`;
              }
            });

            confirmBtn.innerHTML = `<span>🔄 Try Again</span>`;
            confirmBtn.className = 'btn-confirm-match px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 bg-rose-700 hover:bg-rose-600 text-white shadow cursor-pointer';

            if (statusNote) {
              statusNote.textContent = '✕ That channel is less optimal for this format. Review hint below and try another platform.';
              statusNote.className = 'matching-status-note text-[11px] text-rose-300 font-semibold';
            }

            if (feedbackBox) {
              feedbackBox.className = 'matching-feedback-box p-3 rounded-lg border border-rose-500/40 bg-rose-950/60 text-xs leading-relaxed text-rose-200';
              feedbackBox.innerHTML = `
                <div class="font-bold text-rose-300 flex items-center gap-1.5 mb-1">
                  <span>✕ Channel Mismatch:</span>
                </div>
                <div class="text-slate-300">That channel is less optimal for this format. <span class="text-amber-200 font-semibold">Hint: ${pair.reason}</span></div>
              `;
              feedbackBox.classList.remove('hidden');
            }
          }
        };
      }
    });

    updateScoreBadge();
  }

  // 3. MYTH VS FACT TERMINAL (5 Statements)
  if (stationId === 'digital-myth-fact') {
    const p2 = PAVILIONS_DATA.find(p => p.id === 'pavilion-2');
    const station = p2 ? p2.stations.find(s => s.id === 'digital-myth-fact') : null;
    if (!station) return;

    let savedMythAnswers = {};
    try {
      savedMythAnswers = JSON.parse(localStorage.getItem('carnival_myth_fact') || '{}');
    } catch (e) {}

    const mythButtons = document.querySelectorAll('.myth-btn');
    mythButtons.forEach(btn => {
      btn.onclick = () => {
        const cardId = btn.getAttribute('data-card-id');
        const choice = btn.getAttribute('data-choice'); // 'myth' or 'fact'
        const isMythChoice = choice === 'myth';
        const card = station.cards.find(c => c.id === cardId);
        if (!card) return;

        savedMythAnswers[cardId] = isMythChoice;
        localStorage.setItem('carnival_myth_fact', JSON.stringify(savedMythAnswers));

        const cardContainer = btn.closest('.myth-fact-card');
        if (cardContainer) {
          const isCorrect = isMythChoice === card.isMyth;
          cardContainer.className = `myth-fact-card p-3.5 rounded-xl bg-black/80 border ${isCorrect ? 'border-emerald-500/40' : 'border-rose-500/40'} space-y-2.5`;

          cardContainer.querySelectorAll('.myth-btn').forEach(b => {
            const bChoice = b.getAttribute('data-choice');
            const isThisMyth = bChoice === 'myth';
            if (bChoice === choice) {
              b.className = `myth-btn px-4 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 ${isCorrect ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow' : 'bg-rose-950/90 border-rose-400 text-rose-200 shadow'}`;
              b.innerHTML = `<span>${isThisMyth ? '🚫' : '✓'}</span><span>${isThisMyth ? 'MYTH' : 'FACT'}</span><span>${isCorrect ? '✓' : '✕'}</span>`;
            } else {
              b.className = `myth-btn px-4 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 bg-black/60 border-emerald-500/30 text-slate-300 hover:bg-emerald-500/20`;
              b.innerHTML = `<span>${isThisMyth ? '🚫' : '✓'}</span><span>${isThisMyth ? 'MYTH' : 'FACT'}</span>`;
            }
          });

          // Show explanation
          let expEl = cardContainer.querySelector('.text-\\[11px\\]');
          if (!expEl) {
            expEl = document.createElement('div');
            cardContainer.appendChild(expEl);
          }
          expEl.className = `pl-7 text-[11px] leading-relaxed pt-1 border-t border-emerald-500/20 ${isCorrect ? 'text-emerald-300' : 'text-rose-300'}`;
          expEl.innerHTML = `<span class="font-bold">${isCorrect ? '✓ Correct!' : '✕ Not quite:'}</span> ${card.explanation}`;
        }

        // Update score badge
        const solvedCount = Object.keys(savedMythAnswers).length;
        const badge = document.getElementById('mythFactScoreBadge');
        if (badge) {
          badge.textContent = `${solvedCount}/${station.cards.length} Verified`;
          if (solvedCount === station.cards.length) {
            badge.className = 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300';
          }
        }

        // If all 5 answered, complete station
        if (station.cards.every(c => savedMythAnswers[c.id] !== undefined)) {
          appInstance.completeStation('digital-myth-fact');
        }
      };
    });
  }

  // 4. DIGITAL SCENARIOS (2 Realistic Situations)
  if (stationId === 'digital-scenario-podium') {
    const p2 = PAVILIONS_DATA.find(p => p.id === 'pavilion-2');
    const station = p2 ? p2.stations.find(s => s.id === 'digital-scenario-podium') : null;
    if (!station) return;

    let currentIdx = 0;
    let savedScenarios = {};
    try {
      savedScenarios = JSON.parse(localStorage.getItem('carnival_digital_scenarios') || '{}');
    } catch (e) {}

    const updateView = (idx) => {
      currentIdx = idx;
      const sc = station.scenarios[idx];
      const badge = document.getElementById('digitalScCardBadge');
      const title = document.getElementById('digitalScTitle');
      const context = document.getElementById('digitalScContext');
      const question = document.getElementById('digitalScQuestion');
      const optionsList = document.getElementById('digitalScOptionsList');
      const feedbackBox = document.getElementById('digitalScFeedbackBox');
      const paginationText = document.getElementById('digitalScPaginationText');
      const solvedCountEl = document.getElementById('digitalScSolvedCount');

      if (badge) badge.textContent = `Dilemma ${idx + 1} of ${station.scenarios.length}`;
      if (title) title.textContent = sc.title;
      if (context) context.textContent = `"${sc.context}"`;
      if (question) question.textContent = sc.question;
      if (paginationText) paginationText.textContent = `${idx + 1} / ${station.scenarios.length}`;

      const solvedCount = Object.keys(savedScenarios).length;
      if (solvedCountEl) solvedCountEl.textContent = solvedCount;

      // Update pills
      document.querySelectorAll('.digital-sc-pill').forEach(pill => {
        const pIdx = parseInt(pill.getAttribute('data-sc-idx'), 10);
        const pSc = station.scenarios[pIdx];
        const isAnswered = savedScenarios[pSc.id] !== undefined;
        if (pIdx === idx) {
          pill.className = 'digital-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-emerald-400 text-black shadow-lg scale-105';
        } else if (isAnswered) {
          pill.className = 'digital-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-emerald-900/80 border border-emerald-400 text-emerald-200';
        } else {
          pill.className = 'digital-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center bg-black/60 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20';
        }
      });

      // Render options
      const userChoice = savedScenarios[sc.id];
      const isAnswered = userChoice !== undefined;

      if (optionsList) {
        optionsList.innerHTML = sc.options.map((opt, optIdx) => {
          const isSelected = userChoice === optIdx;
          let cardStyle = 'bg-black/60 border-emerald-500/20 text-slate-200 hover:border-emerald-400 cursor-pointer';

          if (isAnswered) {
            if (isSelected) {
              cardStyle = opt.correct 
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100 shadow-md' 
                : 'bg-rose-950/80 border-rose-400 text-rose-100 shadow-md';
            } else if (opt.correct) {
              cardStyle = 'bg-emerald-950/40 border-emerald-500/50 text-slate-300';
            }
          }

          return `
            <button 
              class="digital-sc-option-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 ${cardStyle}"
              data-sc-id="${sc.id}"
              data-opt-idx="${optIdx}"
            >
              <span class="w-5 h-5 rounded-full border border-emerald-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isSelected ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : 'bg-rose-500 text-white font-bold') : 'bg-black/80 text-emerald-300'}">
                ${isSelected ? (opt.correct ? '✓' : '✕') : String.fromCharCode(65 + optIdx)}
              </span>
              <span class="leading-relaxed flex-1">${opt.text}</span>
            </button>
          `;
        }).join('');

        optionsList.querySelectorAll('.digital-sc-option-btn').forEach(btn => {
          btn.onclick = () => {
            const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            savedScenarios[sc.id] = optIdx;
            localStorage.setItem('carnival_digital_scenarios', JSON.stringify(savedScenarios));
            updateView(idx);

            if (station.scenarios.every(s => savedScenarios[s.id] !== undefined)) {
              appInstance.completeStation('digital-scenario-podium');
            }
          };
        });
      }

      if (feedbackBox) {
        if (isAnswered) {
          const chosenOpt = sc.options[userChoice];
          feedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${chosenOpt.correct ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'}`;
          feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${chosenOpt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${chosenOpt.correct ? '✓ Responsible Decision:' : '✕ Reputation Risk:'}</span>
            </div>
            <div>${chosenOpt.explanation}</div>
          `;
          feedbackBox.classList.remove('hidden');
        } else {
          feedbackBox.classList.add('hidden');
        }
      }
    };

    document.querySelectorAll('.digital-sc-pill').forEach(pill => {
      pill.onclick = () => {
        const idx = parseInt(pill.getAttribute('data-sc-idx'), 10);
        updateView(idx);
      };
    });

    const prevBtn = document.getElementById('btnPrevDigitalSc');
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (currentIdx > 0) updateView(currentIdx - 1);
      };
    }

    const nextBtn = document.getElementById('btnNextDigitalSc');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (currentIdx < station.scenarios.length - 1) {
          updateView(currentIdx + 1);
        } else {
          updateView(0);
        }
      };
    }

    updateView(0);
  }

  // 5. DIGITAL STRATEGY (3 Prompts)
  if (stationId === 'digital-hashtag-desk') {
    let savedStrategy = {};
    try {
      savedStrategy = JSON.parse(localStorage.getItem('carnival_digital_strategy') || '{}');
    } catch (e) {}

    let selectedPlatform = savedStrategy['strat-1-platform'] || 'LinkedIn';
    const platPills = document.querySelectorAll('.strat-platform-pill');
    platPills.forEach(pill => {
      pill.onclick = () => {
        selectedPlatform = pill.getAttribute('data-plat');
        platPills.forEach(p => {
          if (p.getAttribute('data-plat') === selectedPlatform) {
            p.className = 'strat-platform-pill px-3 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1 bg-emerald-500 text-black border-emerald-300 shadow';
          } else {
            p.className = 'strat-platform-pill px-3 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1 bg-black/60 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20';
          }
        });
      };
    });

    const saveBtn = document.getElementById('btnSaveDigitalStrategy');
    const toast = document.getElementById('stratSaveToast');
    const help = document.getElementById('stratHelpText');
    const reasonInput = document.getElementById('stratReasonInput');
    const knownForInput = document.getElementById('stratKnownForInput');
    const contentInput = document.getElementById('stratContentInput');

    if (saveBtn) {
      saveBtn.onclick = () => {
        savedStrategy['strat-1-platform'] = selectedPlatform;
        savedStrategy['strat-1-reason'] = (reasonInput ? reasonInput.value : '').trim();
        savedStrategy['strat-2'] = (knownForInput ? knownForInput.value : '').trim();
        savedStrategy['strat-3'] = (contentInput ? contentInput.value : '').trim();

        localStorage.setItem('carnival_digital_strategy', JSON.stringify(savedStrategy));

        if (toast && help) {
          toast.classList.remove('hidden');
          help.classList.add('hidden');
          setTimeout(() => {
            toast.classList.add('hidden');
            help.classList.remove('hidden');
          }, 3500);
        }

        const hasValues = savedStrategy['strat-2'].length > 0 || savedStrategy['strat-3'].length > 0;
        if (hasValues) {
          appInstance.completeStation('digital-hashtag-desk');
        }
      };
    }
  }

  // =========================================================================
  // WALL 3: CONNECTION PAVILION INTERACTION HANDLERS
  // =========================================================================

  // 1. NETWORKING LOUNGE – DISCOVER
  if (stationId === 'connection-discover') {
    const p3 = PAVILIONS_DATA.find(p => p.id === 'pavilion-3');
    const station = p3 ? p3.stations.find(s => s.id === 'connection-discover') : null;
    if (!station) return;

    let savedAnswer = null;
    try {
      const data = JSON.parse(localStorage.getItem('carnival_connection_discover') || 'null');
      if (data && data.choice !== undefined) savedAnswer = data.choice;
    } catch (e) {}

    const optionButtons = document.querySelectorAll('.conn-intro-opt-btn');
    const feedbackBox = document.getElementById('connIntroFeedbackBox');
    const statusText = document.getElementById('connIntroStatusText');

    optionButtons.forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
        const opt = station.question.options[optIdx];
        if (!opt) return;

        savedAnswer = optIdx;
        localStorage.setItem('carnival_connection_discover', JSON.stringify({
          choice: optIdx,
          correct: opt.correct
        }));

        // Update button styles
        optionButtons.forEach(b => {
          const bIdx = parseInt(b.getAttribute('data-opt-idx'), 10);
          const bOpt = station.question.options[bIdx];
          const bIsSelected = bIdx === optIdx;
          const iconSpan = b.querySelector('span:first-child');

          if (bOpt.correct) {
            b.className = 'conn-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-emerald-500 text-black font-bold';
              iconSpan.textContent = '✓';
            }
          } else if (bIsSelected) {
            b.className = 'conn-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-rose-500 text-white font-bold';
              iconSpan.textContent = '✕';
            }
          } else {
            b.className = 'conn-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 bg-black/40 border-slate-700/50 text-slate-500 opacity-50 cursor-not-allowed';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-black/80 text-slate-400';
              iconSpan.textContent = String.fromCharCode(65 + bIdx);
            }
          }
        });

        // Show feedback
        if (feedbackBox) {
          feedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${opt.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}`;
          feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${opt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${opt.correct ? '✓ Strategic Choice:' : '✕ Misalignment:'}</span>
            </div>
            <div class="text-slate-200">${opt.explanation}</div>
          `;
          feedbackBox.classList.remove('hidden');
        }

        if (statusText) {
          statusText.textContent = opt.correct ? '✓ Completed' : 'Review Feedback and Select Correct Option';
          statusText.className = opt.correct ? 'text-[11px] text-emerald-400 font-bold' : 'text-[11px] text-amber-300 font-medium';
        }

        if (opt.correct) {
          audioEngine.playChime();
          appInstance.completeStation('connection-discover');
        }
      };
    });
  }

  // 2. VIDEO THEATRE – LEARN
  if (stationId === 'connection-video') {
    const p3 = PAVILIONS_DATA.find(p => p.id === 'pavilion-3');
    const station = p3 ? p3.stations.find(s => s.id === 'connection-video') : null;
    if (!station) return;

    const player = document.getElementById('carnivalConnectionVideoPlayer');
    const urlInput = document.getElementById('inputConnectionVideoUrl');
    const saveBtn = document.getElementById('btnSaveConnectionVideoUrl');
    const toast = document.getElementById('connectionVideoSavedToast');
    const watchBtn = document.getElementById('btnMarkConnectionVideoWatched');
    const statusText = document.getElementById('connectionWatchStatusText');

    let savedUrls = {};
    try {
      savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
    } catch (e) {}

    let watchedVideos = [];
    try {
      watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
    } catch (e) {}

    if (saveBtn) {
      saveBtn.onclick = () => {
        const newUrl = (urlInput.value || '').trim();
        if (newUrl) {
          savedUrls[station.video.id] = newUrl;
          localStorage.setItem('carnival_video_sources', JSON.stringify(savedUrls));
          if (player) {
            player.src = newUrl;
            player.load();
          }
          if (toast) {
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.add('hidden'), 3500);
          }
        }
      };
    }

    if (watchBtn) {
      watchBtn.onclick = () => {
        if (!watchedVideos.includes(station.video.id)) {
          watchedVideos.push(station.video.id);
          localStorage.setItem('carnival_watched_videos', JSON.stringify(watchedVideos));
        }
        if (statusText) {
          statusText.textContent = '✓ Watched & Verified';
          statusText.className = 'text-xs text-emerald-400 font-bold';
        }
        appInstance.completeStation('connection-video');
      };
    }
  }

  // 3. NETWORKING SITUATION – CHOOSE
  if (stationId === 'connection-situation') {
    const p3 = PAVILIONS_DATA.find(p => p.id === 'pavilion-3');
    const station = p3 ? p3.stations.find(s => s.id === 'connection-situation') : null;
    if (!station) return;

    let savedSituation = null;
    try {
      const data = JSON.parse(localStorage.getItem('carnival_connection_situation') || 'null');
      if (data && data.choice !== undefined) savedSituation = data.choice;
    } catch (e) {}

    const sitButtons = document.querySelectorAll('.conn-sit-opt-btn');
    const feedbackBox = document.getElementById('connSitFeedbackBox');
    const statusBadge = document.getElementById('connSitStatusBadge');

    sitButtons.forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
        const opt = station.situation.options[optIdx];
        if (!opt) return;

        savedSituation = optIdx;
        localStorage.setItem('carnival_connection_situation', JSON.stringify({
          choice: optIdx,
          correct: opt.correct
        }));

        sitButtons.forEach(b => {
          const bIdx = parseInt(b.getAttribute('data-opt-idx'), 10);
          const bOpt = station.situation.options[bIdx];
          const bIsSelected = bIdx === optIdx;
          const iconSpan = b.querySelector('span:first-child');

          if (bOpt.correct) {
            b.className = 'conn-sit-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-emerald-500 text-black font-bold';
              iconSpan.textContent = '✓';
            }
          } else if (bIsSelected) {
            b.className = 'conn-sit-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-rose-500 text-white font-bold';
              iconSpan.textContent = '✕';
            }
          } else {
            b.className = 'conn-sit-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 bg-black/40 border-slate-700/50 text-slate-500 opacity-50';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-black/80 text-slate-400';
              iconSpan.textContent = String.fromCharCode(65 + bIdx);
            }
          }
        });

        if (feedbackBox) {
          feedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${opt.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}`;
          feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${opt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${opt.correct ? '✓ Masterful Approach Confirmed:' : '✕ Ineffective Approach:'}</span>
            </div>
            <div class="text-slate-200">${opt.explanation}</div>
          `;
          feedbackBox.classList.remove('hidden');
        }

        if (statusBadge) {
          statusBadge.textContent = opt.correct ? '✓ Situation Resolved' : 'Try Again';
          statusBadge.className = opt.correct ? 'text-[11px] text-emerald-400 font-bold' : 'text-[11px] text-rose-300 font-medium';
        }

        if (opt.correct) {
          audioEngine.playChime();
          appInstance.completeStation('connection-situation');
        }
      };
    });
  }

  // 4. FIVE-STEP CONVERSATION SCRIPT BUILDER – CREATE
  if (stationId === 'connection-script') {
    const p3 = PAVILIONS_DATA.find(p => p.id === 'pavilion-3');
    const station = p3 ? p3.stations.find(s => s.id === 'connection-script') : null;
    if (!station) return;

    let savedScriptData = {};
    try {
      savedScriptData = JSON.parse(localStorage.getItem('carnival_connection_script') || '{}');
    } catch (e) {}

    const finalScriptArea = document.getElementById('finalGeneratedScriptArea');
    const saveBtn = document.getElementById('btnSaveConversationScript');
    const toast = document.getElementById('scriptSaveToast');
    const helpText = document.getElementById('scriptHelpText');
    const savedBadge = document.getElementById('scriptSavedBadge');

    const updateLiveScript = () => {
      const parts = [];
      for (let i = 1; i <= 5; i++) {
        const inputEl = document.querySelector(`.script-section-input[data-sec="${i}"]`);
        if (inputEl) {
          const val = inputEl.value.trim();
          if (val) parts.push(val);
        }
      }
      if (finalScriptArea && parts.length > 0) {
        finalScriptArea.value = parts.join(' ');
      }
    };

    // Wire presets
    document.querySelectorAll('.script-preset-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const secNum = btn.getAttribute('data-sec');
        const pIdx = parseInt(btn.getAttribute('data-preset-idx'), 10);
        const sec = station.sections[parseInt(secNum, 10) - 1];
        if (!sec || !sec.presets[pIdx]) return;

        const chosenPreset = sec.presets[pIdx];

        // Update corresponding input
        const inputEl = document.querySelector(`.script-section-input[data-sec="${secNum}"]`);
        if (inputEl) {
          inputEl.value = chosenPreset;
        }

        // Highlight preset buttons for this section
        document.querySelectorAll(`.script-preset-btn[data-sec="${secNum}"]`).forEach(b => {
          const bIdx = parseInt(b.getAttribute('data-preset-idx'), 10);
          if (bIdx === pIdx) {
            b.className = 'script-preset-btn px-2.5 py-1 rounded-lg border text-[11px] transition text-left cursor-pointer bg-blue-600 border-blue-300 text-white font-semibold shadow';
          } else {
            b.className = 'script-preset-btn px-2.5 py-1 rounded-lg border text-[11px] transition text-left cursor-pointer bg-black/60 border-blue-500/30 text-slate-300 hover:border-amber-400/60';
          }
        });

        updateLiveScript();
      };
    });

    // Wire input changes to update live preview
    document.querySelectorAll('.script-section-input').forEach(inputEl => {
      inputEl.oninput = () => {
        updateLiveScript();
      };
    });

    if (saveBtn) {
      saveBtn.onclick = () => {
        const step1 = (document.querySelector('.script-section-input[data-sec="1"]')?.value || '').trim();
        const step2 = (document.querySelector('.script-section-input[data-sec="2"]')?.value || '').trim();
        const step3 = (document.querySelector('.script-section-input[data-sec="3"]')?.value || '').trim();
        const step4 = (document.querySelector('.script-section-input[data-sec="4"]')?.value || '').trim();
        const step5 = (document.querySelector('.script-section-input[data-sec="5"]')?.value || '').trim();
        const finalScript = (finalScriptArea?.value || '').trim();

        const dataToSave = {
          step1,
          step2,
          step3,
          step4,
          step5,
          finalScript,
          saved: true
        };

        localStorage.setItem('carnival_connection_script', JSON.stringify(dataToSave));

        if (savedBadge) {
          savedBadge.textContent = '✓ Script Saved';
          savedBadge.className = 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300';
        }

        if (toast && helpText) {
          toast.classList.remove('hidden');
          helpText.classList.add('hidden');
          setTimeout(() => {
            toast.classList.add('hidden');
            helpText.classList.remove('hidden');
          }, 3500);
        }

        audioEngine.playChime();
        appInstance.completeStation('connection-script');
      };
    }
  }

  // 5. CONVERSATION CHALLENGE – PRACTISE
  if (stationId === 'connection-practice') {
    const p3 = PAVILIONS_DATA.find(p => p.id === 'pavilion-3');
    const station = p3 ? p3.stations.find(s => s.id === 'connection-practice') : null;
    if (!station) return;

    let currentIdx = 0;
    let savedPractices = {};
    try {
      savedPractices = JSON.parse(localStorage.getItem('carnival_connection_practice') || '{}');
    } catch (e) {}

    const updatePracticeView = (idx) => {
      currentIdx = idx;
      const sc = station.scenarios[idx];
      const badge = document.getElementById('connScCardBadge');
      const title = document.getElementById('connScTitle');
      const context = document.getElementById('connScContext');
      const question = document.getElementById('connScQuestion');
      const optionsList = document.getElementById('connScOptionsList');
      const feedbackBox = document.getElementById('connScFeedbackBox');
      const paginationText = document.getElementById('connScPaginationText');
      const scoreBadge = document.getElementById('connPracticeScoreBadge');

      if (badge) badge.textContent = `Dilemma ${idx + 1} of ${station.scenarios.length}`;
      if (title) title.textContent = sc.title;
      if (context) context.textContent = `"${sc.context}"`;
      if (question) question.textContent = sc.question;
      if (paginationText) paginationText.textContent = `${idx + 1} / ${station.scenarios.length}`;

      const solvedCount = Object.keys(savedPractices).length;
      if (scoreBadge) {
        scoreBadge.textContent = `${solvedCount}/${station.scenarios.length} Solved`;
        scoreBadge.className = solvedCount === station.scenarios.length
          ? 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300'
          : 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-black/60 border border-blue-500/30 text-amber-300';
      }

      // Update Stepper pills
      document.querySelectorAll('.conn-sc-pill').forEach(pill => {
        const pIdx = parseInt(pill.getAttribute('data-sc-idx'), 10);
        const pSc = station.scenarios[pIdx];
        const isAnswered = savedPractices[pSc.id] !== undefined;
        if (pIdx === idx) {
          pill.className = 'conn-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer bg-blue-500 text-black shadow-lg scale-105';
        } else if (isAnswered) {
          pill.className = 'conn-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer bg-emerald-900/80 border border-emerald-400 text-emerald-200';
        } else {
          pill.className = 'conn-sc-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer bg-black/60 border border-blue-500/30 text-blue-300 hover:bg-blue-500/20';
        }
      });

      // Render options
      const userChoice = savedPractices[sc.id];
      const isAnswered = userChoice !== undefined;

      if (optionsList) {
        optionsList.innerHTML = sc.options.map((opt, optIdx) => {
          const isSelected = userChoice === optIdx;
          let btnStyle = 'bg-black/60 border-blue-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

          if (isAnswered) {
            if (opt.correct) {
              btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
            } else if (isSelected) {
              btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
            } else {
              btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50';
            }
          }

          return `
            <button 
              type="button"
              class="conn-practice-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
              data-sc-id="${sc.id}"
              data-opt-idx="${optIdx}"
            >
              <span class="w-5 h-5 rounded-full border border-blue-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-blue-300'}">
                ${isAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
              </span>
              <span class="leading-relaxed flex-1">${opt.text}</span>
            </button>
          `;
        }).join('');

        optionsList.querySelectorAll('.conn-practice-opt-btn').forEach(btn => {
          btn.onclick = (e) => {
            e.preventDefault();
            const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            savedPractices[sc.id] = optIdx;
            localStorage.setItem('carnival_connection_practice', JSON.stringify(savedPractices));
            updatePracticeView(idx);

            // Check if all dilemmas are solved
            const allDone = station.scenarios.every(s => {
              const ch = savedPractices[s.id];
              return ch !== undefined && s.options[ch]?.correct === true;
            });
            if (allDone) {
              audioEngine.playChime();
              appInstance.completeStation('connection-practice');
            }
          };
        });
      }

      if (feedbackBox) {
        if (isAnswered) {
          const chosenOpt = sc.options[userChoice];
          feedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${chosenOpt.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}`;
          feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${chosenOpt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${chosenOpt.correct ? '✓ Strategic Decision:' : '✕ Misalignment:'}</span>
            </div>
            <div class="text-slate-200">${chosenOpt.explanation}</div>
          `;
          feedbackBox.classList.remove('hidden');
        } else {
          feedbackBox.classList.add('hidden');
        }
      }
    };

    document.querySelectorAll('.conn-sc-pill').forEach(pill => {
      pill.onclick = () => {
        const idx = parseInt(pill.getAttribute('data-sc-idx'), 10);
        updatePracticeView(idx);
      };
    });

    const prevBtn = document.getElementById('btnPrevConnSc');
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (currentIdx > 0) updatePracticeView(currentIdx - 1);
      };
    }

    const nextBtn = document.getElementById('btnNextConnSc');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (currentIdx < station.scenarios.length - 1) {
          updatePracticeView(currentIdx + 1);
        } else {
          updatePracticeView(0);
        }
      };
    }

    updatePracticeView(0);
  }

  // =========================================================================
  // WALL 4: SPOTLIGHT STAGE INTERACTION HANDLERS
  // =========================================================================

  // 1. SPOTLIGHT INTRODUCTION & VIDEO THEATRE
  if (stationId === 'spotlight-backdrop') {
    const p4 = PAVILIONS_DATA.find(p => p.id === 'pavilion-4');
    const station = p4 ? p4.stations.find(s => s.id === 'spotlight-backdrop') : null;
    if (!station) return;

    const tabIntro = document.getElementById('tabSpotlightIntro');
    const tabVideo = document.getElementById('tabSpotlightVideo');
    const viewIntro = document.getElementById('viewSpotlightIntro');
    const viewVideo = document.getElementById('viewSpotlightVideo');
    const btnProceed = document.getElementById('btnProceedToPitchVideo');
    const player = document.getElementById('carnivalSpotlightVideoPlayer');
    const urlInput = document.getElementById('inputSpotlightVideoUrl');
    const saveBtn = document.getElementById('btnSaveSpotlightVideoUrl');
    const toast = document.getElementById('spotlightVideoSavedToast');
    const watchBtn = document.getElementById('btnMarkSpotlightVideoWatched');
    const statusText = document.getElementById('spotlightWatchStatusText');

    let savedUrls = {};
    try {
      savedUrls = JSON.parse(localStorage.getItem('carnival_video_sources') || '{}');
    } catch (e) {}

    let watchedVideos = [];
    try {
      watchedVideos = JSON.parse(localStorage.getItem('carnival_watched_videos') || '[]');
    } catch (e) {}

    const showIntroTab = () => {
      if (tabIntro && tabVideo && viewIntro && viewVideo) {
        tabIntro.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-amber-400 text-black shadow cursor-pointer';
        tabVideo.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-purple-200 hover:bg-purple-500/20 cursor-pointer';
        viewIntro.classList.remove('hidden');
        viewVideo.classList.add('hidden');
      }
    };

    const showVideoTab = () => {
      if (tabIntro && tabVideo && viewIntro && viewVideo) {
        tabVideo.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-amber-400 text-black shadow cursor-pointer';
        tabIntro.className = 'flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 bg-black/40 text-purple-200 hover:bg-purple-500/20 cursor-pointer';
        viewVideo.classList.remove('hidden');
        viewIntro.classList.add('hidden');
      }
    };

    if (tabIntro) tabIntro.onclick = showIntroTab;
    if (tabVideo) tabVideo.onclick = showVideoTab;
    if (btnProceed) btnProceed.onclick = showVideoTab;

    // Reflection check question
    let savedIntroAnswer = null;
    try {
      const introData = JSON.parse(localStorage.getItem('carnival_spotlight_intro') || 'null');
      if (introData && introData.choice !== undefined) savedIntroAnswer = introData.choice;
    } catch (e) {}

    const introOptionButtons = document.querySelectorAll('.spotlight-intro-opt-btn');
    const introFeedbackBox = document.getElementById('spotlightIntroFeedbackBox');
    const introStatusText = document.getElementById('spotlightIntroStatusText');

    introOptionButtons.forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
        const opt = station.reflectionQuestion.options[optIdx];
        if (!opt) return;

        savedIntroAnswer = optIdx;
        localStorage.setItem('carnival_spotlight_intro', JSON.stringify({
          choice: optIdx,
          correct: opt.correct
        }));

        introOptionButtons.forEach(b => {
          const bIdx = parseInt(b.getAttribute('data-opt-idx'), 10);
          const bOpt = station.reflectionQuestion.options[bIdx];
          const bIsSelected = bIdx === optIdx;
          const iconSpan = b.querySelector('span:first-child');

          if (bOpt.correct) {
            b.className = 'spotlight-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-purple-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-emerald-500 text-black font-bold';
              iconSpan.textContent = '✓';
            }
          } else if (bIsSelected) {
            b.className = 'spotlight-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-purple-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-rose-500 text-white font-bold';
              iconSpan.textContent = '✕';
            }
          } else {
            b.className = 'spotlight-intro-opt-btn w-full text-left p-3 rounded-xl border transition text-xs flex items-start gap-2.5 bg-black/40 border-slate-700/50 text-slate-500 opacity-50 cursor-not-allowed';
            if (iconSpan) {
              iconSpan.className = 'w-5 h-5 rounded-full border border-purple-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 bg-black/80 text-slate-400';
              iconSpan.textContent = String.fromCharCode(65 + bIdx);
            }
          }
        });

        if (introFeedbackBox) {
          introFeedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${opt.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}`;
          introFeedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${opt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${opt.correct ? '✓ Pitch Poise Confirmed:' : '✕ Misalignment:'}</span>
            </div>
            <div class="text-slate-200">${opt.explanation}</div>
          `;
          introFeedbackBox.classList.remove('hidden');
        }

        if (introStatusText) {
          introStatusText.textContent = opt.correct ? '✓ Completed' : 'Review Feedback and Try Again';
          introStatusText.className = opt.correct ? 'text-[11px] text-emerald-400 font-bold' : 'text-[11px] text-rose-300 font-medium';
        }

        if (opt.correct) {
          audioEngine.playChime();
        }
      };
    });

    if (saveBtn) {
      saveBtn.onclick = () => {
        const newUrl = (urlInput.value || '').trim();
        if (newUrl) {
          savedUrls[station.video.id] = newUrl;
          localStorage.setItem('carnival_video_sources', JSON.stringify(savedUrls));
          if (player) {
            player.src = newUrl;
            player.load();
          }
          if (toast) {
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.add('hidden'), 3500);
          }
        }
      };
    }

    if (watchBtn) {
      watchBtn.onclick = () => {
        if (!watchedVideos.includes(station.video.id)) {
          watchedVideos.push(station.video.id);
          localStorage.setItem('carnival_watched_videos', JSON.stringify(watchedVideos));
        }
        if (statusText) {
          statusText.textContent = '✓ Watched & Verified';
          statusText.className = 'text-xs text-emerald-400 font-bold';
        }
        appInstance.completeStation('spotlight-backdrop');
      };
    }
  }

  // 2. PITCH PREPARATION BOARD
  if (stationId === 'spotlight-pitch-prep') {
    const p4 = PAVILIONS_DATA.find(p => p.id === 'pavilion-4');
    const station = p4 ? p4.stations.find(s => s.id === 'spotlight-pitch-prep') : null;
    if (!station) return;

    let savedPrep = {};
    try {
      savedPrep = JSON.parse(localStorage.getItem('carnival_spotlight_prep') || '{}');
    } catch (e) {}

    // Wire preset chips
    document.querySelectorAll('.prep-chip').forEach(chip => {
      chip.onclick = (e) => {
        e.preventDefault();
        const fieldId = chip.getAttribute('data-field');
        const val = chip.getAttribute('data-val');
        const inputEl = document.getElementById(`prep_${fieldId}`);
        if (inputEl) {
          const current = inputEl.value.trim();
          if (current) {
            inputEl.value = current.includes(val) ? current : `${current}, ${val}`;
          } else {
            inputEl.value = val;
          }
        }
      };
    });

    const saveBtn = document.getElementById('btnSavePitchPrep');
    const toast = document.getElementById('prepSaveToast');
    const help = document.getElementById('prepHelpText');
    const savedBadge = document.getElementById('prepSavedBadge');

    if (saveBtn) {
      saveBtn.onclick = () => {
        const qualities = (document.getElementById('prep_qualities')?.value || '').trim();
        const achievements = (document.getElementById('prep_achievements')?.value || '').trim();
        const different = (document.getElementById('prep_different')?.value || '').trim();
        const value = (document.getElementById('prep_value')?.value || '').trim();

        savedPrep = {
          qualities,
          achievements,
          different,
          value,
          saved: true
        };

        localStorage.setItem('carnival_spotlight_prep', JSON.stringify(savedPrep));

        if (savedBadge) {
          savedBadge.textContent = '✓ Board Saved';
          savedBadge.className = 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300';
        }

        if (toast && help) {
          toast.classList.remove('hidden');
          help.classList.add('hidden');
          setTimeout(() => {
            toast.classList.add('hidden');
            help.classList.remove('hidden');
          }, 3500);
        }

        audioEngine.playChime();
        appInstance.completeStation('spotlight-pitch-prep');
      };
    }
  }

  // 3. SPOTLIGHT STAGE – FOUR-PART PITCH BUILDER
  if (stationId === 'spotlight-stage-mic') {
    let savedPitch = {};
    try {
      savedPitch = JSON.parse(localStorage.getItem('carnival_spotlight_pitch') || '{}');
    } catch (e) {}

    const whoInput = document.getElementById('pitchWhoInput');
    const strengthsInput = document.getElementById('pitchStrengthsInput');
    const uniqueInput = document.getElementById('pitchUniqueInput');
    const valueInput = document.getElementById('pitchValueInput');
    const finalPitchArea = document.getElementById('finalPersonalPitchArea');
    const draftBtn = document.getElementById('btnDraftNewPitch');
    const prefillBtn = document.getElementById('btnPrefillPitchData');
    const generateBtn = document.getElementById('btnGeneratePersonalPitch');
    const saveBtn = document.getElementById('btnSavePersonalPitch');
    const toast = document.getElementById('pitchSaveToast');
    const help = document.getElementById('pitchHelpText');
    const savedBadge = document.getElementById('pitchSavedBadge');

    // 1. Draft Your Pitch - Start completely fresh from scratch
    if (draftBtn) {
      draftBtn.onclick = () => {
        // Clear the four input fields and pitch preview without deleting saved Brand Dossier in localStorage
        if (whoInput) whoInput.value = '';
        if (strengthsInput) strengthsInput.value = '';
        if (uniqueInput) uniqueInput.value = '';
        if (valueInput) valueInput.value = '';
        if (finalPitchArea) finalPitchArea.value = '';

        if (whoInput) whoInput.focus();

        if (help) {
          help.textContent = 'Start creating your personal pitch from scratch!';
          help.className = 'text-[11px] text-amber-300 font-semibold';
        }

        audioEngine.playChime();
        appInstance.triggerNotification('Start creating your personal pitch from scratch!');
      };
    }

    // 2. Prefill from Dossier - Retrieve and populate from previous walls & prep board
    if (prefillBtn) {
      prefillBtn.onclick = () => {
        // Read-only retrieval from earlier modules without altering original stores
        let prep = {};
        try {
          prep = JSON.parse(localStorage.getItem('carnival_spotlight_prep') || '{}');
        } catch (e) {}

        let reflections = {};
        try {
          reflections = JSON.parse(localStorage.getItem('carnival_self_reflections') || '{}');
        } catch (e) {}

        let strat = {};
        try {
          strat = JSON.parse(localStorage.getItem('carnival_digital_strategy') || '{}');
        } catch (e) {}

        let script = {};
        try {
          script = JSON.parse(localStorage.getItem('carnival_connection_script') || '{}');
        } catch (e) {}

        if (whoInput) {
          const candidateWho = script.step2 || reflections['ref-1'] || '';
          whoInput.value = candidateWho || "I am an innovative practitioner dedicated to building impactful, human-centered solutions.";
        }

        if (strengthsInput) {
          const candidateStrengths = prep.qualities || prep.achievements || reflections['ref-2'] || '';
          strengthsInput.value = candidateStrengths || "Methodical system design, rapid prototyping, and cross-functional leadership.";
        }

        if (uniqueInput) {
          const candidateUnique = prep.different || strat['strat-2'] || reflections['ref-3'] || '';
          uniqueInput.value = candidateUnique || "Bridging deep technical execution with empathetic user storytelling.";
        }

        if (valueInput) {
          const candidateValue = prep.value || strat['strat-3'] || '';
          valueInput.value = candidateValue || "Delivering reliable, accessible results that unlock meaningful growth for my collaborators.";
        }

        if (help) {
          help.textContent = 'Dossier & Prep insights prefilled! All four sections remain fully editable.';
          help.className = 'text-[11px] text-purple-200';
        }

        audioEngine.playChime();
        appInstance.triggerNotification('Dossier & Prep insights prefilled into Pitch Builder!');
      };
    }

    // Generate Natural Coherent Pitch
    if (generateBtn) {
      generateBtn.onclick = () => {
        const who = (whoInput?.value || '').trim() || "I am a dedicated personal branding specialist.";
        const strengths = (strengthsInput?.value || '').trim() || "creative strategy and execution excellence.";
        const unique = (uniqueInput?.value || '').trim() || "combining analytical rigour with genuine empathy.";
        const value = (valueInput?.value || '').trim() || "delivering measurable value and lasting collaboration.";

        // Synthesize natural 60s pitch narrative
        const coherentPitch = `Hello! ${who.replace(/\.$/, '')}. In my work, my primary strengths are centered on ${strengths.replace(/\.$/, '')}. What truly sets my perspective apart is ${unique.replace(/\.$/, '')}. Ultimately, I am passionate about ${value.replace(/\.$/, '')}, and I would love to explore how we can collaborate together!`;

        if (finalPitchArea) {
          finalPitchArea.value = coherentPitch;
        }

        audioEngine.playChime();
        appInstance.triggerNotification('Personal Pitch successfully generated! You can fine-tune it below.');
      };
    }

    // Save Pitch Action
    if (saveBtn) {
      saveBtn.onclick = () => {
        const whoAmI = (whoInput?.value || '').trim();
        const strengths = (strengthsInput?.value || '').trim();
        const unique = (uniqueInput?.value || '').trim();
        const value = (valueInput?.value || '').trim();
        const finalPitch = (finalPitchArea?.value || '').trim();

        savedPitch = {
          whoAmI,
          strengths,
          unique,
          value,
          finalPitch,
          saved: true,
          savedAt: Date.now()
        };

        localStorage.setItem('carnival_spotlight_pitch', JSON.stringify(savedPitch));

        if (savedBadge) {
          savedBadge.textContent = '✓ Pitch Saved';
          savedBadge.className = 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300';
        }

        if (toast && help) {
          toast.classList.remove('hidden');
          help.classList.add('hidden');
          setTimeout(() => {
            toast.classList.add('hidden');
            help.classList.remove('hidden');
          }, 3500);
        }

        // Award Golden Exit Key strictly when the final pitch is successfully saved!
        if (appInstance && typeof appInstance.awardGoldenExitKey === 'function') {
          appInstance.awardGoldenExitKey();
        }

        audioEngine.playChime();
        appInstance.completeStation('spotlight-stage-mic');
      };
    }
  }

  // 4. REPUTATION CHECKPOINT (3 Decision Challenges)
  if (stationId === 'spotlight-checkpoint') {
    const p4 = PAVILIONS_DATA.find(p => p.id === 'pavilion-4');
    const station = p4 ? p4.stations.find(s => s.id === 'spotlight-checkpoint') : null;
    if (!station) return;

    let currentIdx = 0;
    let savedCheckpoints = {};
    try {
      savedCheckpoints = JSON.parse(localStorage.getItem('carnival_reputation_checkpoints') || '{}');
    } catch (e) {}

    const updateCheckpointView = (idx) => {
      currentIdx = idx;
      const ch = station.challenges[idx];
      const cardBadge = document.getElementById('chkCardBadge');
      const ruleTag = document.getElementById('chkRuleTag');
      const conceptText = document.getElementById('chkConceptText');
      const contextText = document.getElementById('chkContextText');
      const questionText = document.getElementById('chkQuestionText');
      const optionsList = document.getElementById('chkOptionsList');
      const feedbackBox = document.getElementById('chkFeedbackBox');
      const paginationText = document.getElementById('chkPaginationText');
      const scoreBadge = document.getElementById('chkScoreBadge');

      if (cardBadge) cardBadge.textContent = ch.title;
      if (ruleTag) ruleTag.textContent = ch.rule;
      if (conceptText) conceptText.textContent = ch.concept;
      if (contextText) contextText.textContent = `"${ch.context}"`;
      if (questionText) questionText.textContent = ch.question;
      if (paginationText) paginationText.textContent = `${idx + 1} / ${station.challenges.length}`;

      const solvedCount = Object.keys(savedCheckpoints).length;
      if (scoreBadge) {
        scoreBadge.textContent = `${solvedCount}/${station.challenges.length} Passed`;
        scoreBadge.className = solvedCount === station.challenges.length
          ? 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300'
          : 'text-xs font-mono font-bold px-3 py-1 rounded-full bg-black/60 border border-purple-500/30 text-amber-300';
      }

      // Update pills
      document.querySelectorAll('.chk-pill').forEach(pill => {
        const pIdx = parseInt(pill.getAttribute('data-chk-idx'), 10);
        const pCh = station.challenges[pIdx];
        const isAnswered = savedCheckpoints[pCh.id] !== undefined;

        if (pIdx === idx) {
          pill.className = 'chk-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer bg-purple-500 text-black shadow-lg scale-105';
        } else if (isAnswered) {
          pill.className = 'chk-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer bg-emerald-900/80 border border-emerald-400 text-emerald-200';
        } else {
          pill.className = 'chk-pill px-3 py-1 rounded-lg text-xs font-bold font-mono transition flex items-center justify-center cursor-pointer bg-black/60 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20';
        }
      });

      // Render options
      const userChoice = savedCheckpoints[ch.id];
      const isAnswered = userChoice !== undefined;

      if (optionsList) {
        optionsList.innerHTML = ch.options.map((opt, optIdx) => {
          const isSelected = userChoice === optIdx;
          let btnStyle = 'bg-black/60 border-purple-500/30 text-slate-200 hover:border-amber-400/60 cursor-pointer';

          if (isAnswered) {
            if (opt.correct) {
              btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-md';
            } else if (isSelected) {
              btnStyle = 'bg-rose-950/90 border-rose-400 text-rose-200 shadow-md';
            } else {
              btnStyle = 'bg-black/40 border-slate-700/50 text-slate-500 opacity-50';
            }
          }

          return `
            <button 
              type="button" 
              class="chk-opt-btn w-full text-left p-3.5 rounded-xl border transition text-xs flex items-start gap-2.5 ${btnStyle}"
              data-chk-id="${ch.id}"
              data-opt-idx="${optIdx}"
            >
              <span class="w-5 h-5 rounded-full border border-purple-400/50 flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${isAnswered ? (opt.correct ? 'bg-emerald-500 text-black font-bold' : isSelected ? 'bg-rose-500 text-white font-bold' : 'bg-black/80 text-slate-400') : 'bg-black/80 text-purple-300'}">
                ${isAnswered ? (opt.correct ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx)}
              </span>
              <span class="leading-relaxed flex-1">${opt.text}</span>
            </button>
          `;
        }).join('');

        optionsList.querySelectorAll('.chk-opt-btn').forEach(btn => {
          btn.onclick = (e) => {
            e.preventDefault();
            const optIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            savedCheckpoints[ch.id] = optIdx;
            localStorage.setItem('carnival_reputation_checkpoints', JSON.stringify(savedCheckpoints));
            updateCheckpointView(idx);

            const allDone = station.challenges.every(c => {
              const chChoice = savedCheckpoints[c.id];
              return chChoice !== undefined && c.options[chChoice]?.correct === true;
            });

            if (allDone) {
              audioEngine.playChime();
              appInstance.completeStation('spotlight-checkpoint');
            }
          };
        });
      }

      if (feedbackBox) {
        if (isAnswered) {
          const chosenOpt = ch.options[userChoice];
          feedbackBox.className = `p-3 rounded-lg border text-xs leading-relaxed ${chosenOpt.correct ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200' : 'border-rose-500/40 bg-rose-950/60 text-rose-200'}`;
          feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5 mb-1 ${chosenOpt.correct ? 'text-emerald-300' : 'text-rose-300'}">
              <span>${chosenOpt.correct ? '✓ Integrity Verified:' : '✕ Reputation Risk:'}</span>
            </div>
            <div class="text-slate-200">${chosenOpt.explanation}</div>
          `;
          feedbackBox.classList.remove('hidden');
        } else {
          feedbackBox.classList.add('hidden');
        }
      }
    };

    document.querySelectorAll('.chk-pill').forEach(pill => {
      pill.onclick = () => {
        const idx = parseInt(pill.getAttribute('data-chk-idx'), 10);
        updateCheckpointView(idx);
      };
    });

    const prevBtn = document.getElementById('btnPrevCheckpoint');
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (currentIdx > 0) updateCheckpointView(currentIdx - 1);
      };
    }

    const nextBtn = document.getElementById('btnNextCheckpoint');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (currentIdx < station.challenges.length - 1) {
          updateCheckpointView(currentIdx + 1);
        } else {
          updateCheckpointView(0);
        }
      };
    }

    updateCheckpointView(0);
  }
}
