window.profileReportModuleHint = function (state) {
  const isM5 = state.currentRoomId === 5 ||
    document.getElementById('walls-master-stage')?.classList.contains('room-mode-module5');
  if (!isM5) return null;
  const wall = window.vintageRoomEngine?.currentWall || 1;
  const hints = window.MODULE5_DATA?.hints?.[wall] || [];
  const text = hints[state.hintsUsed % (hints.length || 1)] ||
    `Investigate Wall ${wall} for Broken Startup clues.`;
  return { title: `MODULE 6 • WALL ${wall} HINT`, text: text };
};
