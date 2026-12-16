export const VIDEO_BASE = '/videos';

const questions71 = [
  ['Why is it compared to a "GPS" to set an intent before researching?', [
    'Because you need a satellite connection to find data.',
    "It keeps you on the right road so you don't waste time on irrelevant \"scenery.\"",
    'It tells you the exact speed at which you should read.',
    'It helps you find the physical location of libraries.',
  ], 1, "Without a goal, you'll collect random facts that don't solve your specific problem."],
  ['You know you have "enough" information to make a decision when:', [
    'You have read every single article on the internet about the topic.',
    'Your boss tells you to stop.',
    'New information stops changing your mind or revealing new insights.',
    'You have spent at least 40 hours researching.',
  ], 2, 'This is the point of diminishing returns where research becomes a delay tactic.'],
  ['The "Research Trap" happens when:', [
    'You are reading the same points over and over without gaining new value.',
    'Your internet connection goes out.',
    'You find a source that disagrees with you.',
    'You forget to save your bookmarks.',
  ], 0, 'Repeating data is a sign that you have reached the 80% result threshold.'],
  ['Analysis Paralysis is primarily driven by:', [
    'A lack of information.',
    'The fear of making the "wrong" choice and seeking a non-existent "perfect" answer.',
    'Being too tired to think.',
    'Having a computer that is too slow.',
  ], 1, 'Overthinking is often a defense mechanism against the risk of taking action.'],
  ['How does the 80/20 rule apply to information?', [
    'You should believe 80% of what you read.',
    '80% of your results come from the first 20% of the most important data you find.',
    'You should spend 80% of your time thinking and 20% doing.',
    '20% of people do 80% of the research.',
  ], 1, 'Focus on the high-impact "vital few" pieces of data to move faster.'],
  ['What is the best way to beat Analysis Paralysis?', [
    'Research more until the answer is 100% clear.',
    'Ask more people for their opinions.',
    'Set a hard deadline for when research ends and action begins.',
    'Wait for a "gut feeling" to strike.',
  ], 2, 'Deadlines force the brain to move from "collecting" mode to "deciding" mode.'],
];

const questions74 = [
  ['Pattern recognition allows a professional to move from:', ['"Thinking" to "Dreaming."', '"Reacting" to "Preparing."', '"Working" to "Hiring."', '"Data" to "Opinions."'], 1, 'Seeing patterns helps you predict what is coming next based on what has happened before.'],
  ['What is "Noise" in an analytical context?', ['Loud sounds in the office.', "A one-off, random event that doesn't significantly impact your goals.", 'Information that disagrees with your boss.', 'High-volume data.'], 1, "Noise is a distraction that doesn't represent a recurring trend."],
  ['What is a "Signal"?', ['A notification on your phone.', 'A recurring pattern that has a clear cause-and-effect relationship with your goals.', 'A rumor you heard in the breakroom.', 'A gut feeling that something is wrong.'], 1, 'Signals are the important patterns that demand your attention.'],
  ['How can you best train your brain to see patterns?', ['By watching more news.', 'By keeping a log of recurring events and wins/losses.', 'By guessing what will happen next.', 'By working faster.'], 1, 'Documentation reveals trends that the memory might miss.'],
  ['If you see a customer complaint repeat three times, you should treat it as:', ['Noise that can be ignored.', 'An unfortunate coincidence.', 'A signal that requires a fix to prevent future loss.', 'A sign that the customer is wrong.'], 2, 'Three occurrences usually indicate a pattern in service or product failure.'],
  ['Pattern recognition in social media or tech helps you:', ['See where the world is heading before it arrives.', 'Get more followers.', 'Understand how to code.', 'Spend more time online.'], 0, 'Trends are patterns in human behavior that emerge before they become mainstream.'],
];

const questions77 = [
  ['In the context of analytical skills, analysis is a:', ['Substitute for action.', 'Tool for movement.', 'Way to avoid risk entirely.', 'Goal in itself.'], 1, 'Analysis is only useful if it helps you take a better next step.'],
  ['Why is "doing" often better than "thinking" for finding the truth?', ['Because thinking is boring.', 'Thinking gives you a theory; doing gives you real-world data.', "You don't have to think if you are busy doing it.", 'Doing is faster than thinking.'], 1, 'Action provides feedback that analysis alone cannot predict.'],
  ['Treating your actions like "experiments" helps because:', ['It allows you to wear a lab coat.', 'It lowers the pressure of "getting it right" and turns "failure" into useful data.', 'You don\'t have to be responsible for the results.', 'Experiments are always successful.'], 1, 'An experimental mindset focuses on learning rather than perfection.'],
  ['Real-world feedback helps your future analysis by:', ['Proving you were right all along.', 'Replacing guesses with reality-based data.', 'Making the next round of analysis longer.', "Showing you that you shouldn't have acted."], 1, 'Feedback is the "fuel" that makes your next round of thinking sharper.'],
  ['What should an analysis lead directly to?', ['Another meeting.', 'A long report.', 'A clear "next step."', 'A well-deserved break.'], 2, "If an analysis doesn't result in a move, it's just overthinking."],
  ['The faster you act, the faster you:', ['Fail.', 'Learn and grow.', 'Running out of money.', 'Get tired.'], 1, 'Speed of action creates a faster feedback loop, which accelerates growth.'],
];

export const modules = [
  {
    id: 'm71', n: 1, roomId: 'library', wall: "The Investigator's Desk", name: "The Investigator's Compass", boxName: "The Investigator's Compass", title: 'The Purpose & Intent', suitcase: 'Case File 01',
    video: `${VIDEO_BASE}/module-7-1.mp4`, type: 'assessment', questions: questions71,
    learningPoints: ['Define the decision or outcome your research must support.', 'Recognise when new information stops changing your understanding.', 'Use a deadline and the 80/20 principle to avoid analysis paralysis.'],
    reviewPrompts: ['What decision should your current research support?', 'What would tell you that you have enough information?', 'What deadline would help you move from research to action?'],
    hint: ['Before collecting more facts, consider what the investigation needs to decide.', 'Examine the marked research papers and the question written beneath them.', 'Use the decision the research supports to judge which information is relevant.'],
  },
  {
    id: 'm72', n: 2, roomId: 'library', wall: 'The Rumour Board', name: 'The Truth Behind the Evidence', boxName: 'The Truth Behind the Evidence', title: 'Information Trust — Data vs. Assumptions', suitcase: 'Case File 02',
    video: `${VIDEO_BASE}/module-7-2.mp4`, type: 'video',
    learningPoints: ['Separate observable facts from assumptions, opinions, and gut feelings.', 'Check a source’s authority, evidence, and motivation.', 'Triangulate important claims with independent sources before acting.'],
    reviewPrompts: ['Which statement in the file is directly verifiable, and which is an assumption?', 'What evidence would confirm or disprove the central claim?', 'What independent source could help verify it?'],
    hint: ['The statements differ in how they can be checked.', 'Compare the witness, the dated record, and each source’s reason for making a claim.', 'Seek primary evidence and independent confirmation before accepting an explanation.'],
  },
  {
    id: 'm73', n: 3, roomId: 'deconstruction', wall: 'The Blueprint Wall', name: "The Engineer's Journal", boxName: "The Engineer's Journal", title: 'Breaking Big Problems into Small Pieces', suitcase: 'Case File 03',
    video: `${VIDEO_BASE}/module-7-3.mp4`, type: 'activity73',
    learningPoints: ['Use first-principles thinking to identify what must be true.', 'Break a large problem into smaller, manageable parts.', 'Choose one concrete action that can be completed in about 15 minutes.'],
    hint: ['Start by separating the whole problem from its smallest useful parts.', 'Study the blueprint fragments and identify the basic truths it depends on.', 'Choose one truth, break it into small steps, and name a short action you can take.'],
  },
  {
    id: 'm74', n: 4, roomId: 'gallery', wall: 'The Connection Board', name: 'The Pattern Detective', boxName: 'The Pattern Detective', title: 'Pattern Recognition — Connecting the Dots', suitcase: 'Case File 04',
    video: `${VIDEO_BASE}/module-7-4.mp4`, type: 'assessment', questions: questions74,
    learningPoints: ['Log recurring events so memory does not hide trends.', 'Distinguish isolated noise from repeated signals.', 'Use reliable patterns to prepare for what may happen next.'],
    hint: ['A single report may be noise; repeated observations can change its significance.', 'Compare how often the reports occur and whether they share a related circumstance.', 'Look for a recurring signal with a meaningful connection to the outcome.'],
  },
  {
    id: 'm75', n: 5, roomId: 'strategy', wall: 'The Priority Scale', name: "The Master's Priority Ledger", boxName: "The Master's Priority Ledger", title: 'Categorization & Prioritization', suitcase: 'Case File 05',
    video: `${VIDEO_BASE}/module-7-5.mp4`, type: 'activity75',
    learningPoints: ['Group similar tasks before deciding what to do.', 'Prioritise using impact, urgency, and the cost of not acting.', 'Use Must/Should/Could and the two-minute rule to make work manageable.'],
    hint: ['The task list contains different levels of urgency and consequence.', 'Group similar tasks, then compare their impact and the cost of delay.', 'Apply Must/Should/Could, and identify any useful action that takes under two minutes.'],
  },
  {
    id: 'm76', n: 6, roomId: 'saboteur', wall: 'The Chessboard of Failure', name: "The Saboteur's Confession", boxName: "The Saboteur's Confession", title: 'Thinking in Reverse — Inversion Thinking', suitcase: 'Case File 06',
    video: `${VIDEO_BASE}/module-7-6.mp4`, type: 'activity76',
    learningPoints: ['Imagine how a plan could fail before committing to it.', 'Use a critic’s perspective to expose assumptions and weak points.', 'Turn each important risk into a practical prevention step.'],
    hint: ['Consider the plan from the perspective of someone trying to make it fail.', 'Inspect the failure-traps board and the weaknesses recorded beside it.', 'For each credible risk, write a specific safeguard that would reduce it.'],
  },
  {
    id: 'm77', n: 7, roomId: 'execution', wall: 'The Experiment Station', name: 'The Final Experiment', boxName: 'The Final Experiment', title: 'Action After Analysis', suitcase: 'Case File 07',
    video: `${VIDEO_BASE}/module-7-7.mp4`, type: 'assessment', questions: questions77,
    learningPoints: ['Let analysis lead to a concrete next step.', 'Use small experiments to replace predictions with real-world evidence.', 'Collect feedback and update the next decision.'],
    hint: ['The case calls for movement, not an endless search for certainty.', 'Inspect the final papers for the step that produces new evidence.', 'Choose a small experiment, observe its feedback, and use that information to revise your next move.'],
  },
];

export function getModuleStatus(module, progress) {
  if (progress.completedModules?.includes(module.id)) return 'complete';
  if (progress.unlockedKnowledgeBoxes?.includes(module.id)) {
    return progress.videoProgress?.[module.id]?.complete ? 'learning' : 'video';
  }
  if (progress.solvedPuzzles?.includes(module.id)) return 'awaiting-box';
  return 'locked';
}