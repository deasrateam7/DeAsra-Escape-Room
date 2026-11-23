window.profileReportModuleHint = function (state) {
  if (window.relationshipJourney?.isActive()) {
    const journey = window.relationshipJourney;
    const wall = window.vintageRoomEngine?.currentWall || 1;
    let text = journey.objectiveText();
    if (wall === 2 && journey.state.boxes[2].completed && !journey.state.boxes[3].completed) {
      text = 'On Wall 2, click the atom-like holographic panel opposite the Crew Network Panel to start Module 5.3.';
    } else if (wall === 2 && !journey.state.boxes[2].completed) {
      text = 'On Wall 2, click the Crew Network Panel hologram to start Module 5.2.';
    } else if (wall === 3 && journey.state.boxes[4].completed && !journey.state.boxes[5].completed) {
      text = 'On Wall 3, click the Signal Repair Hub panel to start the final Module 5.5.';
    } else if (wall === 3 && !journey.state.boxes[4].completed) {
      text = journey.isBoxAvailable(4)
        ? 'On Wall 3, click the Crew Vital Monitor to start Module 5.4.'
        : 'Complete Modules 5.1, 5.2 and 5.3 before entering the Crew Vital Monitor boundary.';
    }
    return { title: `RELATIONSHIP SKILLS • WALL ${wall}`, text: text };
  }

  const isM5 = state.currentRoomId === 5 ||
    document.getElementById('walls-master-stage')?.classList.contains('room-mode-module5');
  if (!isM5) return null;
  const wall = window.vintageRoomEngine?.currentWall || 1;
  const hints = window.MODULE5_DATA?.hints?.[wall] || [];
  const text = hints[state.hintsUsed % (hints.length || 1)] ||
    `Investigate Wall ${wall} for Trust Network clues.`;
  return { title: `MODULE 5 • WALL ${wall} HINT`, text: text };
};
