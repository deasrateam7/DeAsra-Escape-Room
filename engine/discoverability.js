/* Discoverability markers for interactive room objects across all game modules. */
(function () {
  'use strict';

  const SELECTOR = [
    '.wall-scene [onclick]',
    '.wall-scene [role="button"]',
    '.wall-scene [tabindex]',
    '.station-hotspot',
    '.classroom-hotspot-btn',
    '.ai-station-hotspot',
    '.tm-station-hotspot',
    '.tm-kb-hotspot',
    '.tm-console-hotspot',
    '.tm-portal-vortex',
    '.tm-memory-card',
    '.tm-wall-dropzone'
  ].join(',');

  const EXCLUDED = [
    '.wall-nav-dot', '.stage-nav-arrow', '.m5-hint-beacon',
    '.museum-interactive-dot', '.door-focal-dot', '.station-beacon',
    '.tm-hotspot-pill', '.ai-hotspot-pill', '.tm-card-state-badge',
    '.m5-target-indicator', '.m5-hint-dismiss-btn'
  ].join(',');

  const style = document.createElement('style');
  style.id = 'discoverability-marker-styles';
  style.textContent = `
    .discoverable-action {
      isolation: isolate;
    }
    .discoverable-action::before {
      content: "";
      position: absolute;
      z-index: 90;
      top: 50%;
      left: 50%;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #fff9dc 0 18%, #ffd45a 42%, #c58b18 100%);
      border: 1px solid rgba(255,255,255,.92);
      box-shadow: 0 0 0 3px rgba(255,190,45,.18), 0 0 12px 3px rgba(255,190,45,.72);
      transform: translate(-50%, -50%);
      opacity: .88;
      pointer-events: none;
      transition: transform .2s ease, opacity .2s ease, box-shadow .2s ease;
    }
    .discoverable-action:hover::before,
    .discoverable-action:focus-visible::before {
      transform: translate(-50%, -50%) scale(1.65);
      opacity: 1;
      box-shadow: 0 0 0 5px rgba(255,190,45,.2), 0 0 20px 7px rgba(255,190,45,.95);
    }
    .discoverable-action[title]:hover::after,
    .discoverable-action[title]:focus-visible::after {
      content: attr(title);
      position: absolute;
      z-index: 100;
      left: 50%;
      bottom: calc(50% + 17px);
      transform: translateX(-50%);
      max-width: min(260px, 70vw);
      padding: 5px 9px;
      border: 1px solid rgba(255,205,95,.65);
      border-radius: 7px;
      background: rgba(12,16,26,.94);
      color: #fff4d2;
      font: 600 11px/1.35 Arial, sans-serif;
      text-align: center;
      white-space: normal;
      box-shadow: 0 5px 18px rgba(0,0,0,.45);
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .discoverable-action::before { transition: none; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  function markActions(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (scope.matches && scope.matches(SELECTOR)) mark(scope);
    scope.querySelectorAll(SELECTOR).forEach(mark);
  }

  function mark(el) {
    if (!el || el.matches(EXCLUDED) || el.closest(EXCLUDED)) return;
    if (el.getAttribute('aria-disabled') === 'true' || el.disabled) return;
    if (el.dataset.discoverabilityDot === 'off') return;
    if (window.getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('discoverable-action');
  }

  function start() {
    markActions(document);
    const observer = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) markActions(node);
      }));
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();