/**
 * The Last Bell - Context-Aware Hint System
 * Provides tiered, context-specific hints based on the player's active wall
 * and unfinished activities without giving away answers immediately.
 */

import { gameState } from '../state/gameState.js';
import { audioEngine } from '../audio/audioEngine.js';

export class HintModal {
  constructor() {
    this.modalEl = null;
    this.revealedTiers = {}; // tracks how deep the player has unlocked hints for each topic
  }

  getCurrentContextHint() {
    const wallId = gameState.getCurrentWall().id;
    const completed = gameState.state.completedStations[wallId] || [];

    // --- WALL 4: THE PRINCIPAL'S OFFICE ---
    if (wallId === 'wall-4') {
      if (!completed.includes('progress-tracker')) {
        return {
          topic: 'Progress Tracker Board',
          icon: '📊',
          tier1: 'Examine the large wooden blackboard on the left wall under the windows.',
          tier2: 'The board lists 4 key objectives: Complete 7 Videos, Finish Activities, Earn 1500+ XP, and Unlock Final Exit.',
          solution: 'Click the Progress Tracker to audit your entire journey and track your completion milestones!'
        };
      }

      if (!completed.includes('tv-videos')) {
        return {
          topic: 'Knowledge Box TV: Videos 9.6 & 9.7',
          icon: '📺',
          tier1: 'Look at the widescreen TV mounted in the center credenza beneath the "Knowledge Box" sign.',
          tier2: 'Watch Video 9.6: "Tracking Progress" first, then continue to Video 9.7: "Planning for Problems".',
          solution: 'Watch both compulsory videos to understand execution tracking metrics and contingency planning!'
        };
      }

      if (!completed.includes('plan-b')) {
        return {
          topic: 'Plan B Noticeboard',
          icon: '💡',
          tier1: 'Inspect the corkboard on the right center titled "Plan B: When Things Don\'t Go as Planned...".',
          tier2: 'Follow the 4 phases: Pause & Breathe, Reassess Your Plan, Try a New Approach, and Execute Plan B.',
          solution: 'Complete the contingency planning scenario to earn the Plan B Resilience Token!'
        };
      }

      if (!completed.includes('assessment')) {
        return {
          topic: 'Module 9 Final Assessment',
          icon: '🎓',
          tier1: 'Click the blackboard sign below Plan B titled "Assessment Area: Test Your Understanding".',
          tier2: 'Answer 5 capstone questions synthesizing everything learned in Module 9.',
          solution: 'Pass the final exam with flying colors to unlock the Module 9 Honours Credential!'
        };
      }

      if (!completed.includes('reward-cabinet')) {
        return {
          topic: "Principal's Reward Cabinet",
          icon: '🔐',
          tier1: 'The illuminated glass cabinet on the right holds academic trophies and the master reward.',
          tier2: 'Complete Videos 9.6 & 9.7, Plan B activity, and the Final Assessment to open the lock.',
          solution: 'Click the cabinet to open it and collect the Golden Exit Key!'
        };
      }

      if (!completed.includes('exit-door')) {
        return {
          topic: 'Final Exit Door',
          icon: '🚪',
          tier1: 'The glowing golden archway with the shield and star emblem is your escape route from the academy.',
          tier2: 'The door remains locked until you collect the Golden Exit Key from the Reward Cabinet.',
          solution: 'Retrieve the Golden Exit Key from the Reward Cabinet, then click the door to unlock your escape!'
        };
      }

      return {
        topic: 'Escape Complete!',
        icon: '🏆',
        tier1: 'You have conquered all 4 chambers and mastered the discipline to execute.',
        tier2: 'The final exit door is wide open and the Last Bell has rung.',
        solution: 'Celebrate your graduation and lifelong commitment to daily execution!'
      };
    }

    // --- WALL 3: THE MODERN SCHOOL LIBRARY ---
    if (wallId === 'wall-3') {
      if (!completed.includes('tv-videos')) {
        return {
          topic: 'Knowledge Box: Videos 9.4 & 9.5',
          icon: '📺',
          tier1: 'Look at the large widescreen television in the center under the "Knowledge Box" sign.',
          tier2: 'Watch Video 9.4: "Systems to Save Your Brain" to unlock Video 9.5: "Mastering Focus".',
          solution: 'Complete both compulsory video lectures in sequence to learn attentional shielding and systemized habits!'
        };
      }

      if (!completed.includes('focus-pod')) {
        return {
          topic: 'Focus Study Pod Challenge',
          icon: '🎧',
          tier1: 'Step toward the blue arched booth on the right center titled "Focus Study Pod".',
          tier2: 'Read the motto "Focus • Breathe • Achieve" on the back wall.',
          solution: 'Enter the pod to test your concentration stamina and dismiss popping distractions during a focus sprint!'
        };
      }

      if (!completed.includes('task-cards')) {
        return {
          topic: 'Task Cards Station',
          icon: '🗂️',
          tier1: 'Look at the wooden card station on the front-left study table.',
          tier2: 'The cards read "Solve • Learn • Unlock".',
          solution: 'Click the Task Cards box to break an overwhelming term paper into logical, ordered steps!'
        };
      }

      if (!completed.includes('beat-distractions')) {
        return {
          topic: 'Beat Distractions Station',
          icon: '📵',
          tier1: 'Inspect the round wooden table in the front right foreground.',
          tier2: 'Notice the black over-ear headphones and smartphone showing the red crossed-out distraction badge.',
          solution: 'Click the station to configure your sensory isolation and phone boundary protocol!'
        };
      }

      if (!completed.includes('reward-cabinet')) {
        return {
          topic: 'Library Reward Cabinet',
          icon: '🔐',
          tier1: 'The illuminated golden cabinet on the far right holds trophies, medals, and the Wall 3 reward.',
          tier2: 'Verify that both compulsory videos and all 3 library activities (Focus Pod, Task Cards, Beat Distractions) are complete.',
          solution: 'Click the cabinet to retrieve the Library Deep Focus Key and unlock Wall 4 (The Principal\'s Office)!'
        };
      }

      return {
        topic: 'Library Mastered!',
        icon: '🏆',
        tier1: 'Exceptional discipline! You have mastered deep work systems and shielded your attention.',
        tier2: 'The Library Deep Focus Key has unlocked Wall 4: The Principal\'s Office.',
        solution: 'Use the right navigation arrow or Maps modal to proceed to Wall 4!'
      };
    }

    // --- WALL 2: THE MODERN SCHOOL CANTEEN ---
    if (wallId === 'wall-2') {
      if (!completed.includes('tv-videos')) {
        return {
          topic: 'Knowledge Box: Videos 9.2 & 9.3',
          icon: '📺',
          tier1: 'Turn on the blue CRT TV on the wooden cabinet beside the drink refrigerator.',
          tier2: 'Watch Video 9.2: "Living a Disciplined Life" to unlock Video 9.3: "How to Just Start".',
          solution: 'Complete both compulsory videos in sequence to master momentum and unlock the next chamber requirements!'
        };
      }

      if (!completed.includes('healthy-habits')) {
        return {
          topic: 'Healthy Habits Noticeboard',
          icon: '📌',
          tier1: 'Look at the cork noticeboard on the far right wall titled "Healthy Habits".',
          tier2: 'Examine the 5 colorful sticky notes: Drink Water, Eat Well, Sleep Enough, Be Active, Stay Positive.',
          solution: 'Click the noticeboard to align your daily physical and mental stamina protocols and earn the Healthy Habits Badge!'
        };
      }

      if (!completed.includes('two-minute-rule')) {
        return {
          topic: 'Two-Minute Rule Workshop',
          icon: '⏱️',
          tier1: 'Look down at the wooden study table in the foreground on the bottom right.',
          tier2: 'Inspect the black notebook "Small Steps Big Changes" and colorful sticky notes.',
          solution: 'Solve the 3 starter friction scenarios by choosing the immediate <120s action to claim the Two-Minute Momentum Token!'
        };
      }

      if (!completed.includes('reward-cabinet')) {
        return {
          topic: 'Canteen Reward Cabinet',
          icon: '🔐',
          tier1: 'The wooden cabinet beneath the CRT TV is secured with a reward lock.',
          tier2: 'Ensure you have completed both compulsory TV videos and the Two-Minute Rule workshop.',
          solution: 'Click the locked cabinet to claim the Canteen Momentum Flask and unlock Wall 3!'
        };
      }

      return {
        topic: 'Canteen Mastered!',
        icon: '🏆',
        tier1: 'Congratulations! You have mastered energy management and starting momentum.',
        tier2: 'The Canteen Momentum Flask has unlocked Wall 3: The Modern School Library.',
        solution: 'Use the right navigation arrow or Maps modal to enter Wall 3!'
      };
    }

    // --- WALL 1: THE FORGOTTEN CLASSROOM ---
    if (!completed.includes('chalkboard')) {
      return {
        topic: 'The Chalkboard Manifesto',
        icon: '📋',
        tier1: 'Start by examining the chalkboard in the center of the front wall.',
        tier2: 'Read the handwritten message about starting when you feel overwhelmed.',
        solution: 'Click the chalkboard to open the Discipline Manifesto and claim your first piece of wisdom.'
      };
    }

    if (!completed.includes('timetable')) {
      return {
        topic: 'The Timetable Focus Board',
        icon: '📅',
        tier1: 'Inspect the wooden bulletin board to the right of the chalkboard with the yellow sticky note.',
        tier2: 'Think about high-energy vs. low-energy tasks. Use the Eisenhower Matrix (Urgent vs. Important).',
        solution: 'Sort high-priority tasks into "Do First" and "Schedule", and eliminate time wasters to earn the Time Master Badge!'
      };
    }

    if (!completed.includes('tv')) {
      return {
        topic: 'Knowledge Box: Vintage CRT TV',
        icon: '📺',
        tier1: 'Turn on the vintage TV set resting on top of the wooden storage cabinet.',
        tier2: 'Watch the lecture on the Two-Minute Rule and Habit Stacking.',
        solution: 'Watch all slides to unlock core execution principles and boost your XP.'
      };
    }

    if (!completed.includes('desk')) {
      return {
        topic: 'Desk Distraction Audit',
        icon: '✏️',
        tier1: 'Look down at the student desk in the foreground with notebooks and stationery.',
        tier2: 'A focused environment requires removing friction and digital distractions.',
        solution: 'Audit the study space: remove buzzing phones and messy tabs while keeping your hydration bottle and notebook!'
      };
    }

    if (!completed.includes('cabinet')) {
      return {
        topic: 'The Clock & Cabinet Padlock',
        icon: '🔐',
        tier1: 'The lower wooden cabinet is secured with a 4-digit padlock. You need the Clock Key inside it!',
        tier2: 'Look up at the large analog wall clock above the chalkboard. Where are the hour and minute hands pointing?',
        solution: 'The clock hands are pointing directly to 10 and 2 (10:10). Enter the 4-digit code "1010" on the padlock dials!'
      };
    }

    if (!completed.includes('assessment')) {
      return {
        topic: 'Mastery Assessment & Certificate',
        icon: '🎓',
        tier1: 'You have collected the Antique Clock Key and mastered Wall 1 principles!',
        tier2: 'Approach the teacher desk laptop terminal in the front of the classroom.',
        solution: 'Answer the 3 discipline checkpoint questions and insert your Clock Key to earn your certificate and unlock Wall 2!'
      };
    }

    return {
      topic: 'Chamber Completed!',
      icon: '🏆',
      tier1: 'Congratulations! You have completed all objectives for The Forgotten Classroom.',
      tier2: 'Open your Maps (top-left) to review your progress.',
      solution: 'Advance to Wall 2: The Modern School Canteen!'
    };
  }

  open() {
    this.close();

    const hintData = this.getCurrentContextHint();
    const hintKey = hintData.topic;
    const tier = this.revealedTiers[hintKey] || 1;

    this.modalEl = document.createElement('div');
    this.modalEl.className = 'modal-backdrop';
    this.modalEl.innerHTML = `
      <div class="modal-card hint-modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-badge-tag">💡 MENTOR GUIDANCE</span>
            <h2 class="modal-title">Activity Hint</h2>
          </div>
          <button class="modal-close-btn" id="btnCloseHint" aria-label="Close">&times;</button>
        </div>

        <div class="modal-body hint-body">
          <div class="hint-topic-header">
            <span class="hint-icon">${hintData.icon}</span>
            <div>
              <h3>${hintData.topic}</h3>
              <span class="hint-subtitle">${gameState.getCurrentWall().title}</span>
            </div>
          </div>

          <div class="hint-cards-stack">
            <!-- Tier 1: Gentle Nudge -->
            <div class="hint-step-box step-revealed">
              <span class="step-num">Hint 1: Direction</span>
              <p>${hintData.tier1}</p>
            </div>

            <!-- Tier 2: Deeper Guidance -->
            <div class="hint-step-box ${tier >= 2 ? 'step-revealed' : 'step-locked'}" id="hintBoxTier2">
              <span class="step-num">Hint 2: Methodology</span>
              <p>${tier >= 2 ? hintData.tier2 : 'Need more help? Click below to unlock deeper guidance.'}</p>
            </div>

            <!-- Tier 3: Direct Solution Clue -->
            <div class="hint-step-box ${tier >= 3 ? 'step-revealed' : 'step-locked'}" id="hintBoxTier3">
              <span class="step-num">Hint 3: Actionable Clue</span>
              <p>${tier >= 3 ? hintData.solution : 'Unlock direct action steps if you are stuck.'}</p>
            </div>
          </div>
        </div>

        <div class="modal-footer hint-footer">
          ${tier < 3 ? `
            <button class="btn-secondary-action" id="btnRevealNextHint">
              Unlock Next Clue (${3 - tier} remaining) ➔
            </button>
          ` : `
            <span class="all-hints-unlocked-text">✓ Full guidance revealed</span>
          `}
          <button class="btn-primary-action" id="btnResumeHint">Got It!</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modalEl);
    this.bindEvents(hintData, hintKey);
  }

  bindEvents(hintData, hintKey) {
    const btnClose = this.modalEl.querySelector('#btnCloseHint');
    const btnResume = this.modalEl.querySelector('#btnResumeHint');
    const btnReveal = this.modalEl.querySelector('#btnRevealNextHint');

    const handleClose = () => {
      audioEngine.playClick();
      this.close();
    };

    if (btnClose) btnClose.onclick = handleClose;
    if (btnResume) btnResume.onclick = handleClose;

    if (btnReveal) {
      btnReveal.onclick = () => {
        const currentTier = this.revealedTiers[hintKey] || 1;
        this.revealedTiers[hintKey] = Math.min(3, currentTier + 1);
        gameState.state.stats.hintsUsed++;
        audioEngine.playInspect();
        this.open(); // re-render with revealed tier
      };
    }

    this.modalEl.onclick = e => {
      if (e.target === this.modalEl) {
        handleClose();
      }
    };
  }

  close() {
    if (this.modalEl) {
      this.modalEl.remove();
      this.modalEl = null;
    }
  }
}
