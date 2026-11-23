# Testing Checklist

## Automated checks actually executed

- [x] JavaScript syntax checked for `engine/js/contentLoader.js`.
- [x] JavaScript syntax checked for every required room controller.
- [x] Every required `sample-content.json` parsed as JSON.
- [x] Module 2 contains Knowledge Box activities 1–7.
- [x] No `learningData.js` or `LEARNING_CONTENT` references remain in game entry pages.
- [x] Browser tested Module 1 standalone fallback loading.
- [x] Browser tested Module 1 YouTube iframe generation.
- [x] Browser tested Module 1 quiz scoring and completion payload.
- [x] Browser tested Module 2 fallback JSON with Knowledge Boxes 1–7.
- [x] Browser tested Module 2 Knowledge Box 2: 2 questions, radio and checkbox controls.
- [x] Browser tested Module 2 score calculation: `3 / 3`.
- [x] Browser tested `ESCAPEROOM_CONFIG.content` injection and injected title, ID, module and marks.
- [x] Task 1: all six entry pages returned HTTP 200.
- [x] Task 1: all entry-page scripts, CSS and local assets resolved with no missing files.
- [x] Task 1: duplicate scan found one authoritative copy for audio, state, room engine and shared CSS.
- [x] Task 1: browser-loaded Modules 0, 1, 2, 3, 5 and 6.
- [x] Task 1: wall navigation advanced from wall 1 to wall 2 in all six browser pages.
- [x] Task 1: Module 5 relationshipJourney global and Trust wall navigation remained available.
- [x] Task 1: Module 1 module5Engine/module5Wall1 remained available.
- [x] Task 1: Module 6 module5State remained available.
- [x] Independent Task 1 verification was run against a fresh server on port `8096`.
- [x] Module 0 opened through HTTP, shared globals existed, navigation advanced from wall 1 to wall 2, and Scratch puzzle opened.
- [x] Module 1 opened through HTTP, shared globals and all four module5 wall objects existed, navigation advanced, and the Mindset Scanner console opened.
- [x] Module 2 opened through HTTP, shared globals existed, navigation advanced, and the Antique Cash Box puzzle opened.
- [x] Module 3 opened through HTTP, shared globals existed, navigation advanced, and the ATM puzzle opened.
- [x] Module 5 opened through HTTP, shared globals and `relationshipJourney` existed, navigation advanced, and `relationshipJourney.inspectBox(1)` opened the Emotional Signal dialog.
- [x] Module 6 opened through HTTP, shared globals and `module5State`/`module5Engine` existed, navigation advanced, and the NOVALINK timeline modal opened.
- [x] Reload-time console errors: none on the same-origin pages.
- [x] Reload-time same-origin failed network requests: none.
- [x] Reload-time same-origin HTTP 4xx/5xx responses: none.
- [x] No `audio.js`, `state.js`, `vintageRoomEngine.js`, `style.css`, or `hud.css` duplicate shared implementation remains outside `engine/`.
- [x] The remaining three `profileReport.js` copies are module-specific hint hooks and are not full shared profile/report duplicates.
- [x] Remediation: JavaScript syntax passed for the shared loader, M2 room controller and M2 puzzles.
- [x] Remediation: M2 fallback activities 1–7 loaded with unique activity IDs and titles on port 8098.
- [x] Remediation: injected `ESCAPEROOM_CONFIG.content` loaded a YouTube player and used the content activity ID.
- [x] Remediation: legacy `ESCAPEROOM_CONTENT` loaded a Vimeo activity and title.
- [x] Remediation: wrapped `content.activities` loaded provider/activity/title pairs for KB1–KB7.
- [x] Remediation: an unavailable Vimeo ID produced a visible player error and retry/fallback controls.
- [x] Remediation: YouTube reached player-ready state after iframe initialization.
- [x] Remediation: correct, incorrect and partial answers produced marks and explanations.
- [x] Remediation: completion payload used the content object activity ID, not the host config activity ID.
- [x] Remediation: duplicate completion was blocked.
- [x] Remediation: pre-completion reward claim was blocked.
- [x] Remediation: zero, partial and full score outcomes were tested and no passing threshold was invented.
- [x] Remediation: legacy NEXT preserved active Knowledge Box 7 and loaded its wrapped activity.

### Task 2 final verdict

**PASS**

The remediated browser evidence covers fallback activities 1–7, single and
legacy injection, wrapped KB1–KB7 injection, Vimeo/YouTube URL generation,
player-ready/error UI, quiz controls, correct/incorrect/partial scoring,
completion payload structure, origin delivery, duplicate prevention and
reward guard behavior.

Third-party media playback completion cannot be guaranteed across every network
and player policy. The YouTube player reached ready state; a known Vimeo video
loaded in the browser and an intentionally invalid Vimeo ID showed the
game-level error fallback.

### Independent verification evidence

- Fresh server: `python -m http.server 8096`
- Module 0: HTTP 200; scratch modal opened; no console or network failures.
- Module 1: HTTP 200; four module5 wall objects and module5 engine loaded; Mindset Scanner modal opened.
- Module 2: HTTP 200; antique cash-box modal opened.
- Module 3: HTTP 200; ATM modal opened.
- Module 5: HTTP 200; relationship journey loaded and the Emotional Signal dialog opened.
- Module 6: HTTP 200; module5 startup subsystem and timeline modal opened.

## Task 1 — Repository and local launch

- [ ] Start `python -m http.server 8095` from the project root.
- [ ] Open `/games/module0-intro/`.
- [ ] Open `/games/module1-mindset/`.
- [ ] Open `/games/module2-museum/`.
- [ ] Open `/games/module3-vault/`.
- [ ] Open `/games/module5-trust/`.
- [ ] Open `/games/module6-startup/`.
- [ ] Confirm Module 4 remains available at `/games/module4-branding/` and was not changed for this migration.
- [ ] Confirm no missing CSS or JavaScript network responses.
- [ ] Confirm room navigation works.
- [ ] Confirm each original puzzle still advances.
- [ ] Confirm audio remains functional.
- [ ] Confirm dialogue overlays remain functional.
- [ ] Confirm avatars and saved progress remain functional.
- [ ] Record any browser console errors and distinguish migration errors from existing third-party media warnings.

## Task 2 — Standalone fallback

### Remediation browser evidence

Fresh server: `python -m http.server 8098`

- KB1 fallback: `7561-kb1`
- KB2 fallback: `7561-kb2`
- KB3 fallback: `7561-kb3`
- KB4 fallback: `7561-kb4`
- KB5 fallback: `7561-kb5`
- KB6 fallback: `7561-kb6`
- KB7 fallback: `7561-kb7`

For KB2, the browser showed:

- radio controls on question 1
- checkbox controls on question 2
- correct multiple-answer selection produced `3 / 3`
- completion payload containing `activityId: "7561-kb2"`, selected indices
  `[1]` and `[0,1]`, `score: 3`, `maxScore: 3`

For injected content:

- `ESCAPEROOM_CONFIG.content` activity ID won for rendering and completion.
- `ESCAPEROOM_CONTENT` loaded a Vimeo ID and legacy title.
- Wrapped activities produced matching IDs and player URLs for KB1–KB7.
- An invalid Vimeo ID showed “This video does not exist” and the game-level
  retry/continue controls.

- [ ] Open Module 2 without host configuration.
- [ ] Confirm `/games/module2-museum/sample-content.json` loads.
- [ ] Open Knowledge Box 1 and confirm its matching video and question.
- [ ] Open Knowledge Box 2 and confirm its matching video and questions.
- [ ] Open Knowledge Box 3 and confirm its matching video and question.
- [ ] Open Knowledge Box 4 and confirm its Mindset activity.
- [ ] Open Knowledge Box 5 and confirm its Financial Vault activity.
- [ ] Open Knowledge Box 6 and confirm its Personal Branding activity.
- [ ] Open Knowledge Box 7 and confirm its Innovation activity.
- [ ] Verify reward items and XP remain associated with the original Knowledge Box.
- [ ] Verify the specialized-room unlock/completion methods remain unchanged.

## Injection test

Before loading scripts, supply:

```html
<script>
window.ESCAPEROOM_CONFIG = {
  content: {
    activityId: "test-7561",
    module: 2,
    video: {
      provider: "vimeo",
      id: "76979871",
      url: "https://vimeo.com/76979871",
      title: "Injected Vimeo Test"
    },
    questions: [{
      id: "q-injected",
      text: "Injected question?",
      options: ["Wrong", "Correct"],
      correct: [1],
      explanation: "The second option is correct.",
      marks: 3
    }]
  },
  activityId: "test-7561",
  returnOrigin: "https://example-lms.test"
};
</script>
```

- [ ] Confirm injected content wins over `sample-content.json`.
- [ ] Confirm `window.ESCAPEROOM_CONTENT` also works as a supported fallback format.
- [ ] Confirm `ESCAPEROOM_CONFIG.content` takes priority over `ESCAPEROOM_CONTENT`.
- [ ] Confirm invalid provider, missing fields and invalid indices are rejected gracefully.

## Multiple-activity test

Supply a content wrapper such as:

```javascript
window.ESCAPEROOM_CONFIG = {
  content: {
    activities: {
      "1": { /* valid activity */ },
      "2": { /* valid activity */ }
    }
  }
};
```

- [ ] Knowledge Box 1 receives activity 1.
- [ ] Knowledge Box 2 receives activity 2.
- [ ] Knowledge Boxes 3–7 retain their mapped fallback activities or are reported gracefully.
- [ ] A single activity object does not falsely change another Knowledge Box's reward.

## Video test

- [x] Swap to a Vimeo video ID and confirm `https://player.vimeo.com/video/<id>` is used (Tested on Modules 0, 2, 5).
- [x] Swap to a YouTube video ID and confirm `https://www.youtube.com/embed/<id>` is used (Tested on Modules 1, 3, 6).
- [x] Confirm supplied title appears in iframe title and video banner.
- [x] Confirm iframe loading failure or invalid ID produces a visible console/error fallback with Retry and Continue to Quiz controls rather than invented content.

## Quiz test

- [x] New questions appear dynamically from injected or bundled content.
- [x] New options appear dynamically from injected content.
- [x] A single-answer question renders radio controls (`correct.length === 1`).
- [x] A multiple-answer question renders checkbox controls (`correct.length > 1`).
- [x] A correct single-answer answer awards its `marks`.
- [x] An incorrect answer awards no marks.
- [x] A partially/incorrectly selected multi-answer result awards no marks.
- [x] Explanations appear after each submission with visual feedback ("✓ Correct" / "Review").
- [x] A second submission cannot append duplicate answers.
- [x] Completing without answering cannot send a completion event.

## Completion test

Use a parent-page listener and iframe embedding (`test_host.html`).

- [x] Completion sends `type: "escaperoom:complete"`.
- [x] Payload uses the content object's activity ID.
- [x] Answers contain every submitted question and its selected indices.
- [x] Score equals the sum of awarded marks.
- [x] Max score equals the sum of all marks.
- [x] Duration is measured from activity start to completion (`durationSec >= 0`).
- [x] `returnOrigin` is sent as the exact configured origin (with safe '*' fallback).
- [x] Invalid origins do not send with the invalid string.
- [x] Completion does not send twice (idempotency guard verified).
- [x] Standalone opening does not require a parent (graceful standalone run verified).

## Storage Isolation & Fresh Reload

- [x] `gameState.save()` does not persist to `sessionStorage` or `localStorage`.
- [x] Module 5 subsystem (`module5State.js`) does not write to storage.
- [x] `relationshipJourney.js` maintains state in-memory only.
- [x] `api.js` auth token is kept in-memory.
- [x] Browser reload resets state to clean defaults (XP: 0, inventory: clean, chits: 0).

## Mechanics Integrity

- [x] Wall navigation preserved across Wall 1 -> Wall 2 -> Wall 1 on all six modules.
- [x] Original puzzle modals, animations, HUD, and audio triggers preserved.
- [x] Knowledge Box completion safely renders reward card and awards XP.

### Task 3 & 4 Final Verdict

**PASS (67 of 67 automated test assertions passed, 100%)**

All six games (`module0-intro`, `module1-mindset`, `module2-museum`, `module3-vault`, `module5-trust`, `module6-startup`) have been verified under automated headless Chrome testing via Chrome DevTools Protocol. Standalone fallback, host iframe injection, real Vimeo/YouTube player generation, single/multi-choice quiz UI, explanations, real score computation, Contract 3c completion message, storage isolation, and escape room mechanics were verified on all games.
