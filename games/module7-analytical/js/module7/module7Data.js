/**
 * INSPIRE SPL ESCAPE ROOM
 * MODULE 7: THE BLACKWOOD INVESTIGATION — THE MYSTERY OF THE MISSING TRUTH
 * Authoritative Data Definitions & Centralized Layout Configuration
 */

window.MODULE7_POSITIONS = {
  walls: {
    1: {
      primary: { left: '50%', top: '64%', width: '18%', height: '14%' },
      secondary: { left: '68%', top: '55%', width: '14%', height: '22%' }
    },
    2: {
      primary: { left: '34%', top: '52%', width: '10%', height: '8%' },
      secondary: { left: '68%', top: '35%', width: '16%', height: '38%' }
    },
    3: {
      primary: { left: '22%', top: '68%', width: '22%', height: '16%' },
      secondary: { left: '62%', top: '40%', width: '12%', height: '28%' }
    },
    4: {
      primary: { left: '20%', top: '20%', width: '45%', height: '55%' },
      secondary: { left: '72%', top: '65%', width: '14%', height: '18%' }
    },
    5: {
      primary: { left: '40%', top: '38%', width: '12%', height: '24%' },
      secondary: { left: '72%', top: '66%', width: '18%', height: '18%' }
    },
    6: {
      primary: { left: '30%', top: '12%', width: '22%', height: '34%' },
      secondary: { left: '60%', top: '54%', width: '25%', height: '22%' }
    },
    7: {
      primary: { left: '22%', top: '42%', width: '38%', height: '32%' },
      secondary: { left: '62%', top: '62%', width: '14%', height: '18%' },
      exit: { left: '78%', top: '20%', width: '14%', height: '58%' }
    }
  }
};

window.MODULE7_DATA = {
  title: "THE BLACKWOOD INVESTIGATION",
  subtitle: "BLACKWOOD MANOR • Module 7: Analytical Skills",
  backgrounds: {
    walls: [
      new URL('../../assets/images/module7/study_wall1.jpg', import.meta.url).href,
      new URL('../../assets/images/module7/study_wall2.jpg', import.meta.url).href,
      new URL('../../assets/images/module7/study_wall3.jpg', import.meta.url).href,
      new URL('../../assets/images/module7/study_wall4.jpg', import.meta.url).href,
      new URL('../../assets/images/module7/chamber_wall1.png', import.meta.url).href,
      new URL('../../assets/images/module7/chamber_wall2.jpg', import.meta.url).href,
      new URL('../../assets/images/module7/chamber_wall3.png', import.meta.url).href
    ]
  },

  investigations: [
    { id: 1, invNum: '7.1', title: 'The Compass', topic: 'Purpose & Intent', room: 'manor', wall: 1, sealId: 'SEAL_01', sealIcon: '🧭' },
    { id: 2, invNum: '7.2', title: 'The Truth', topic: 'Information Trust', room: 'manor', wall: 2, sealId: 'SEAL_02', sealIcon: '🔍' },
    { id: 3, invNum: '7.3', title: 'The Mountain', topic: 'Breaking Big Problems', room: 'manor', wall: 3, sealId: 'SEAL_03', sealIcon: '⛰️' },
    { id: 4, invNum: '7.4', title: 'The Pattern Wall', topic: 'Pattern Recognition', room: 'manor', wall: 4, sealId: 'SEAL_04', sealIcon: '🕸️' },
    { id: 5, invNum: '7.5', title: 'The Priority Table', topic: 'Categorization & Prioritization', room: 'manor', wall: 5, sealId: 'SEAL_05', sealIcon: '📊' },
    { id: 6, invNum: '7.6', title: "The Saboteur's Desk", topic: 'Thinking in Reverse', room: 'manor', wall: 6, sealId: 'SEAL_06', sealIcon: '🪞' },
    { id: 7, invNum: '7.7', title: 'The Final Move', topic: 'Action After Analysis', room: 'manor', wall: 7, sealId: 'SEAL_07', sealIcon: '🏆' }
  ],

  nestedScenes: {
    1: { title: 'The Compass Case', object: 'Leather dispatch case', clue: 'A folded docket inside the case asks the investigator to state the question before sorting the evidence.', itemName: 'Purpose Docket', itemIcon: '🧭' },
    2: { title: 'The Cabinet of Sources', object: 'Locked evidence cabinet', clue: 'A witness statement is cross-referenced with a signed ledger entry; an unsigned rumour is marked unverified.', itemName: 'Verified Source Note', itemIcon: '📜' },
    3: { title: 'The Bedside Compartment', object: 'Hidden bedside drawer', clue: 'A torn timetable links the three fragments in the trunk to a single sequence of investigative steps.', itemName: 'Sequence Fragment', itemIcon: '🗝️' },
    4: { title: 'The Evidence-Board Drawer', object: 'Concealed board drawer', clue: 'A brass pin joins the repeated access times; a lone heater complaint is filed separately as unrelated.', itemName: 'Pattern Pin', itemIcon: '📌' },
    5: { title: 'The Sealed Table Folio', object: 'Wax-sealed folio', clue: 'The folio records that the witness leaves tomorrow; the stationery order can wait, but the testimony cannot.', itemName: 'Urgent Witness Folio', itemIcon: '🗣️' },
    6: { title: 'The Saboteur’s Notebook', object: 'Hidden notebook behind the portrait', clue: 'The notebook pairs each failure trap with a countermeasure: verify claims, protect the case file, and test evidence.', itemName: 'Inversion Notebook', itemIcon: '📓' },
    7: { title: 'The Final Dispatch', object: 'Secret drawer in the case desk', clue: 'The final page explains that a strong theory must be tested, checked against what happens, and revised when evidence changes.', itemName: 'Final Dispatch', itemIcon: '✉️' }
  },

  inv1: {
    clueRevealText: '"Find the evidence that answers the case. Not every fact matters."',
    caseObjective: 'Who erased the missing truth from Blackwood Manor’s case ledger?',
    evidenceCards: [
      { id: 'e1', text: 'Locker 7533 was opened at 11:42 PM', relevant: true, reason: 'Directly links to the vault access time.' },
      { id: 'e2', text: 'The detective prefers black coffee', relevant: false, reason: 'Personal preference — not case-relevant.' },
      { id: 'e3', text: 'Security footage shows a figure near Wall 4 at 11:40 PM', relevant: true, reason: 'Places a suspect at the scene.' },
      { id: 'e4', text: 'The building was built in 1923', relevant: false, reason: 'Historical fact — no bearing on the theft.' },
      { id: 'e5', text: 'A torn name badge was found near the filing cabinet', relevant: true, reason: 'Physical evidence connecting to a suspect.' },
      { id: 'e6', text: "The lobby receptionist's favourite colour is blue", relevant: false, reason: 'Irrelevant personal detail.' }
    ],
    correctRelevantIds: ['e1', 'e3', 'e5'],
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.1 — THE COMPASS',
      subtitle: 'Module 7.1: The Purpose & Intent',
      lessonSummary: 'Start with a precise question before gathering evidence. Use that question to separate facts that answer the case from unrelated details. In this investigation, the access time, nearby footage, and torn name badge matter; personal preferences and the building age do not.'
    }
  },

  assessment71: {
    title: 'ASSESSMENT 7.1 — THE PURPOSE & INTENT',
    passingScore: 4,
    questions: [
      { id: 'a71_q1', text: 'What is the primary purpose of defining your intent before beginning an investigation?', options: ['To impress the client with a detailed brief', 'To filter relevant evidence from irrelevant noise', 'To ensure the investigation takes longer', 'To generate more paperwork'], correct: 1, feedback: 'Defining intent allows you to filter relevant evidence from noise, keeping your analysis focused.' },
      { id: 'a71_q2', text: 'Which of the following best describes "analytical purpose"?', options: ['Collecting as much data as possible', 'A clear question your analysis is designed to answer', 'The number of tools used in an investigation', 'The final report presented to management'], correct: 1, feedback: 'Analytical purpose is the clear question that guides what data matters and what does not.' },
      { id: 'a71_q3', text: 'An analyst receives 200 data points. Their case question is: "Why did sales drop in Q3?" Which action best demonstrates purpose-driven analysis?', options: ['Analyse all 200 data points equally', 'Focus only on Q3 sales data and its direct causes', 'Ignore data older than one week', 'Delegate the task to a junior analyst'], correct: 1, feedback: 'Purpose-driven analysis filters to only the data directly relevant to answering the specific case question.' },
      { id: 'a71_q4', text: 'What happens when an analyst lacks clear intent?', options: ['The analysis becomes faster and more accurate', 'They risk collecting irrelevant data and drawing unfocused conclusions', 'The client receives a better report', 'The investigation automatically narrows its scope'], correct: 1, feedback: 'Without clear intent, analysts waste time on irrelevant data and produce unfocused, unreliable conclusions.' },
      { id: 'a71_q5', text: 'Which question format best establishes investigative intent?', options: ['"What interesting things can we find in the data?"', '"Why did customer retention fall by 23% in the 18-25 age segment during March?"', '"Can you look at all our data and tell us something useful?"', '"Generate a report about everything that happened last quarter."'], correct: 1, feedback: 'A precise, specific question anchors the investigation and filters out irrelevant data from the start.' },
      { id: 'a71_q6', text: 'The detective found 10 clues but only 3 are relevant to the case. What analytical skill helped identify the relevant 3?', options: ['Luck', 'Pattern recognition alone', 'Clarity of purpose and intent', 'Random selection'], correct: 2, feedback: 'Clarity of purpose acts as a filter — it determines which information is relevant and which is noise.' }
    ]
  },

  inv2: {
    hiddenNote: '"Not all sources are equal. Ask: Who said it? What proves it? Why do they say so?"',
    lockDials: {
      AUTHORITY: { options: ['Anonymous tip', 'Verified witness statement', 'Rumour from hallway'], correct: 1, correctLabel: 'VERIFIED WITNESS' },
      EVIDENCE: { options: ['Gut feeling', 'Documented financial records', 'Overheard conversation'], correct: 1, correctLabel: 'DOCUMENTED RECORDS' },
      MOTIVATION: { options: ['No clear motive', 'Financial gain confirmed by audit trail', 'Personal vendetta (unverified)'], correct: 1, correctLabel: 'CONFIRMED MOTIVE' }
    },
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.2 — THE TRUTH',
      subtitle: 'Module 7.2: Information Trust — Data vs. Assumptions',
      lessonSummary: 'Test every claim by checking who supplied it, what evidence supports it, and why the source might say it. Prefer verifiable records and corroborated statements over anonymous rumours, assumptions, or an untested motive.'
    }
  },

  inv3: {
    fragments: [
      { id: 'f1', text: 'Map known suspects and their access levels', icon: '🗺️' },
      { id: 'f2', text: 'Cross-reference access logs with the time of the theft', icon: '📋' },
      { id: 'f3', text: 'Narrow the list to suspects with vault access that night', icon: '🔎' }
    ],
    correctOrder: ['f1', 'f2', 'f3'],
    trunkCode: '731',
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.3 — THE DECONSTRUCTOR',
      subtitle: 'Module 7.3: Breaking Big Problems into Small Pieces',
      lessonSummary: 'Turn an overwhelming problem into a sequence of smaller questions. Map suspects and access first, compare those facts with the time records next, then narrow the list. Break the next step down again until it is concrete enough to begin.'
    },
    activity: {
      title: 'ACTIVITY 7.3 — THE PROBLEM DECONSTRUCTOR',
      sections: [
        { id: 'mountain', label: 'The Massive Mountain', prompt: 'Describe one large or overwhelming challenge you are currently facing:', placeholder: 'e.g. Launch a new product within 90 days...', minLength: 20 },
        { id: 'principles', label: 'First Principles', prompt: 'List three fundamental truths required for this to work:', inputs: 3, placeholder: 'e.g. Customers must actually want this...', minLength: 10 },
        { id: 'nextfeet', label: 'The Next 10 Feet', prompt: 'Break one truth into three smaller concrete steps:', inputs: 3, placeholder: 'e.g. Interview 5 potential customers...', minLength: 10 },
        { id: 'win15', label: 'The 15-Minute Win', prompt: 'What is the smallest action you can complete in 15 minutes?', placeholder: 'e.g. Write down 5 names to call...', minLength: 10 }
      ]
    }
  },

  inv4: {
    evidenceItems: [
      { id: 'p1', label: 'Monday', text: 'Vault accessed at 11:40 PM', recurring: true, groupId: 'vault_access' },
      { id: 'p2', label: 'Tuesday', text: 'Security camera glitch at 11:38 PM', recurring: true, groupId: 'camera_glitch' },
      { id: 'p3', label: 'Monday', text: 'Cleaning crew signed in at 6 PM', recurring: false, groupId: null },
      { id: 'p4', label: 'Wednesday', text: 'Vault accessed at 11:43 PM', recurring: true, groupId: 'vault_access' },
      { id: 'p5', label: 'Tuesday', text: 'Lobby heater malfunction', recurring: false, groupId: null },
      { id: 'p6', label: 'Thursday', text: 'Security camera glitch at 11:37 PM', recurring: true, groupId: 'camera_glitch' },
      { id: 'p7', label: 'Wednesday', text: 'Water pipe noise complaint', recurring: false, groupId: null },
      { id: 'p8', label: 'Thursday', text: 'Vault accessed at 11:41 PM', recurring: true, groupId: 'vault_access' }
    ],
    recurringGroups: ['vault_access', 'camera_glitch'],
    suitcaseCode: '2847',
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.4 — THE SIGNAL',
      subtitle: 'Module 7.4: Pattern Recognition',
      lessonSummary: 'A useful pattern repeats across observations; a one-off event may be noise. Group recurring events, keep unrelated incidents separate, and investigate whether the repeated signal has a cause before treating it as proof.'
    }
  },

  assessment74: {
    title: 'ASSESSMENT 7.4 — PATTERN RECOGNITION',
    passingScore: 4,
    questions: [
      { id: 'a74_q1', text: 'What is the primary purpose of pattern recognition in analytical thinking?', options: ['To make data visualisations look better', 'To identify recurring structures that reveal underlying causes or trends', 'To reduce the size of datasets', 'To replace statistical analysis'], correct: 1, feedback: 'Pattern recognition uncovers recurring structures that point to root causes, trends, or predictive signals.' },
      { id: 'a74_q2', text: 'A detective notices that every theft occurred on a Tuesday between 10 PM and midnight. What analytical skill is being demonstrated?', options: ['Random guessing', 'Confirmation bias', 'Pattern recognition across time-based data', 'Elimination by exclusion'], correct: 2, feedback: 'Identifying a repeated time-based pattern across incidents is a core application of pattern recognition.' },
      { id: 'a74_q3', text: 'Which of the following is NOT a reliable signal when identifying patterns?', options: ['An event that occurred 5 times in the same context', 'A one-off anomaly with no repetition', 'A sequence that repeats across multiple independent data sources', 'A correlation confirmed by three separate datasets'], correct: 1, feedback: 'A single anomaly with no repetition is noise, not a pattern.' },
      { id: 'a74_q4', text: 'An analyst finds that customer complaints spike every time a software update is released. What should they do next?', options: ['Ignore it as a coincidence', 'Investigate the causal link between updates and complaints', 'Stop releasing software updates immediately', 'Ask customers to submit fewer complaints'], correct: 1, feedback: 'A confirmed pattern is a hypothesis — the next step is investigating the causal mechanism.' },
      { id: 'a74_q5', text: 'What distinguishes a pattern from a coincidence?', options: ['Patterns are always more dramatic', 'Coincidences involve more data points', 'Patterns repeat consistently across multiple independent observations', 'Coincidences require human interpretation'], correct: 2, feedback: 'A pattern repeats reliably and consistently. A coincidence is a single instance that may not recur.' },
      { id: 'a74_q6', text: 'The evidence board shows 8 events. 5 repeat in pairs and 3 are one-offs. Which should an analyst prioritise?', options: ['The 3 one-off events because they are unusual', 'All 8 events equally', 'The 5 repeating events because they form a pattern worth investigating', 'None — patterns are not reliable in small datasets'], correct: 2, feedback: 'Repeating events signal patterns worth investigating.' }
    ]
  },

  inv5: {
    noteText: '"Not every task deserves your time. Identify what costs the most if left undone."',
    taskCards: [
      { id: 't1', text: 'Update the office stationery order', costIfIgnored: 'Low — minor inconvenience', isHighest: false, icon: '✏️' },
      { id: 't2', text: 'Interview the key witness before they leave the country tomorrow', costIfIgnored: 'CRITICAL — case collapses without testimony', isHighest: true, icon: '🗣️' },
      { id: 't3', text: 'Reorganise the evidence room shelves', costIfIgnored: 'Low — cosmetic issue only', isHighest: false, icon: '📦' },
      { id: 't4', text: 'Submit the quarterly expense report by end of day', costIfIgnored: 'Medium — financial delay, manageable', isHighest: false, icon: '💰' },
      { id: 't5', text: "Archive last year's resolved case files", costIfIgnored: 'Low — routine backlog task', isHighest: false, icon: '🗂️' }
    ],
    correctTaskId: 't2',
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.5 — THE PRIORITY FILTER',
      subtitle: 'Module 7.5: Categorization & Prioritization',
      lessonSummary: 'Prioritize by the cost of leaving a task undone, not by how easy or visible it is. The witness who leaves tomorrow is time-critical; routine filing can wait. Sort tasks into must, should, and could, then act on the highest consequence first.'
    },
    activity: {
      title: 'ACTIVITY 7.5 — THE HIGH-IMPACT FILTER',
      sections: [
        { id: 'braindump', label: 'Brain Dump', prompt: 'List five tasks currently on your plate:', taskCount: 5 },
        { id: 'categorize', label: 'Categorization', prompt: 'Assign each task to a bucket:', buckets: ['Bucket A (Urgent/High Impact)', 'Bucket B (Routine/Low Impact)'] },
        { id: 'priorityfilter', label: 'Priority Filter', prompt: 'Label each task:', labels: ['Must', 'Should', 'Could'] },
        { id: 'costofno', label: 'Cost of No', prompt: 'For each Must task, explain what happens if you do NOT complete it today:', placeholder: 'e.g. Client meeting gets postponed...' },
        { id: 'twomin', label: 'Two-Minute Sweep', prompt: 'Which tasks take less than 2 minutes?', placeholder: 'e.g. Reply to one email...' }
      ]
    }
  },

  inv6: {
    notebookRevealText: '"To prevent failure, first imagine it. List everything that would guarantee disaster — then reverse each action."',
    failureActions: [
      { id: 'fa1', text: 'Ignore all incoming evidence and assume the first suspect is guilty', guaranteesFailure: true },
      { id: 'fa2', text: 'Share the case file publicly before the investigation is complete', guaranteesFailure: true },
      { id: 'fa3', text: 'Review all evidence before forming conclusions', guaranteesFailure: false },
      { id: 'fa4', text: 'Dismiss witness statements without verification', guaranteesFailure: true },
      { id: 'fa5', text: 'Document every finding carefully', guaranteesFailure: false }
    ],
    correctFailureIds: ['fa1', 'fa2', 'fa4'],
    inversions: [
      { failureId: 'fa1', reversal: 'Evaluate all evidence objectively before naming a suspect' },
      { failureId: 'fa2', reversal: 'Keep all case information strictly confidential until resolved' },
      { failureId: 'fa4', reversal: 'Verify every witness statement against physical evidence' }
    ],
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.6 — THE SABOTEUR',
      subtitle: 'Module 7.6: Thinking in Reverse',
      lessonSummary: 'Use inversion to prevent failure: imagine how the investigation could be ruined, identify the actions that would cause it, then reverse each one. Verify evidence before judging, protect confidential files, and corroborate witness statements.'
    },
    activity: {
      title: 'ACTIVITY 7.6 — THE INVERSION FRAMEWORK',
      goalScenario: "Your goal: Successfully close the detective's case and deliver a conviction that holds up in court.",
      instructions: 'Step 1: List three actions that would GUARANTEE failure. Step 2: For each failure trap, write its OPPOSITE — the action that prevents it.',
      trapCount: 3
    }
  },

  inv7: {
    handwrittenNote: '"You have analysed the evidence. What will you do next?"',
    cards: [
      { id: 'c1', text: 'ANALYZE', icon: '🔍' },
      { id: 'c2', text: 'ACT', icon: '⚡' },
      { id: 'c3', text: 'GET FEEDBACK', icon: '🔄' },
      { id: 'c4', text: 'UPDATE ANALYSIS', icon: '📝' }
    ],
    correctCardOrder: ['c1', 'c2', 'c3', 'c4'],
    finalChallenge: {
      scenario: 'The investigation has produced a strong theory: the night-shift security officer stole the ledger. The theory is logical and fits most evidence. However, no direct physical proof has confirmed it yet. What should the detective do next?',
      options: [
        { id: 'fc1', text: 'Research more background information about the suspect', correct: false, feedback: 'More background research is useful, but the priority is finding direct, confirmable evidence.' },
        { id: 'fc2', text: 'Ask more witnesses if anyone saw anything', correct: false, feedback: 'Useful, but asking broadly without direction is slow. A targeted experiment will produce faster confirmation.' },
        { id: 'fc3', text: "Run a small, targeted experiment — plant a monitored item near the vault to confirm the suspect's behaviour pattern", correct: true, feedback: '✓ Correct. When a theory cannot be confirmed by existing evidence, the smartest move is a small, controlled experiment that tests the theory directly.' }
      ]
    },
    feedbackLoopStages: [
      { id: 'fl1', text: 'Observe the outcome of your action' },
      { id: 'fl2', text: 'Compare outcome to your prediction' },
      { id: 'fl3', text: 'Identify what changed or surprised you' },
      { id: 'fl4', text: 'Update your analysis and plan the next action' }
    ],
    feedbackLoopOrder: ['fl1', 'fl2', 'fl3', 'fl4'],
    knowledgeBox: {
      title: 'KNOWLEDGE ARCHIVE 7.7 — THE FINAL MOVE',
      subtitle: 'Module 7.7: Action After Analysis',
      lessonSummary: 'Analysis should lead to a deliberate action, not endless delay. Test a well-supported theory with a small, controlled experiment; observe the result, compare it with your prediction, notice surprises, and update the analysis before the next action.'
    }
  },

  assessment77: {
    title: 'ASSESSMENT 7.7 — ACTION AFTER ANALYSIS',
    passingScore: 4,
    questions: [
      { id: 'a77_q1', text: 'What does "analysis paralysis" mean?', options: ['Completing analysis too quickly', 'Being unable to act because of excessive overthinking', 'Ignoring evidence and acting on gut instinct', 'Analysing the wrong set of data'], correct: 1, feedback: 'Analysis paralysis occurs when overthinking prevents action.' },
      { id: 'a77_q2', text: 'After forming a well-supported conclusion, what should an analyst do first?', options: ['Continue collecting more data indefinitely', 'Take a small, deliberate action to test the conclusion', 'Discard the analysis and start from scratch', 'Wait for someone else to validate'], correct: 1, feedback: 'After a well-supported conclusion, the correct move is to act — test the theory with a small action.' },
      { id: 'a77_q3', text: 'What is the correct order of the analytical action loop?', options: ['Act → Analyze → Feedback → Update', 'Feedback → Analyze → Update → Act', 'Analyze → Act → Get Feedback → Update Analysis', 'Update → Feedback → Analyze → Act'], correct: 2, feedback: 'The loop is: Analyze → Act → Get Feedback → Update Analysis.' },
      { id: 'a77_q4', text: 'A detective has a strong theory but no direct evidence. What is the most effective next step?', options: ['File the case as unsolved', 'Announce the theory publicly', 'Design a small, controlled experiment to test the theory', 'Add more suspects to the list'], correct: 2, feedback: 'When direct evidence is missing, a targeted experiment tests the theory efficiently.' },
      { id: 'a77_q5', text: 'Why is feedback essential in the analytical action loop?', options: ['It proves the analyst was always right', 'It provides real-world data that confirms, refines, or overturns the current theory', 'It allows the analyst to blame others', 'It replaces the need for future analysis'], correct: 1, feedback: 'Feedback provides real-world evidence that either confirms or challenges the current theory.' },
      { id: 'a77_q6', text: 'Which behaviour best represents "action after analysis"?', options: ['Waiting until 100% certain before doing anything', 'Acting immediately on gut instinct', 'Taking a deliberate, evidence-based action and learning from the result', 'Delegating all action to others'], correct: 2, feedback: 'Action after analysis means acting decisively on your best current evidence, then using the outcome as feedback.' }
    ]
  },

  hints: {
    manor_1: [
      '🔍 Wall 1 — The Compass: Look at the large pale sheet at the front-center of the desk. A pencil lies across it; click the glowing dot on that pencil, not the papers beside the candle or case.',
      '💡 Click the glowing dot on the pencil resting across the front-center sheet. No dragging is needed: the clue opens in the investigation panel. Then select the three relevant evidence cards.'
    ],
    manor_2: [
      '🔍 Wall 2 — The Truth: The envelope on the desk is hiding something underneath its flap.',
      '💡 After the hidden note, use the three-part lock: authority, evidence, and motivation.'
    ],
    manor_3: [
      '🔍 Wall 3 — The Mountain: Check under the bed. The trunk code is split into fragments.',
      '💡 Arrange the 3 fragments in a logical sequence to discover the trunk code.'
    ],
    manor_4: [
      '🔍 Wall 4 — The Pattern Wall: Light the candle to reveal hidden connections between recurring events.',
      '💡 Connect the recurring event pairs. The pattern reveals the 4-digit suitcase code.'
    ],
    manor_5: [
      '🔍 Wall 5 — Priority Table: Read the note under the candle holder, then find the highest-cost task.',
      '💡 Which task, if left undone, makes everything collapse? That is your priority.'
    ],
    manor_6: [
      '🔍 Wall 6 — Saboteur: Choose actions that sabotage evidence, expose the case file, or dismiss witnesses without checking them. Reviewing evidence and documenting findings are safe actions.',
      '💡 Select: ignore the evidence and assume the first suspect is guilty; share the case file publicly; dismiss witness statements without verification. Then reverse each into a preventive action.'
    ],
    manor_7: [
      '🔍 Wall 7 — Step 1: Arrange the four action-cycle cards in the order a detective should use them. Click each card once; no dragging is needed. Then press VERIFY ACTION SEQUENCE.',
      '💡 Step 2 appears only after Step 1 is correct and you press VERIFY ACTION SEQUENCE. Choose the action that directly tests the detective’s theory. In Step 3, arrange the feedback stages so the result of an experiment helps improve the next plan.'
    ]
  }
};

window.module7DataValidator = {
  validate() {
    const data = window.MODULE7_DATA;
    const errors = [];
    if (!data.investigations || data.investigations.length !== 7) errors.push('Must have 7 investigations');
    if (!data.backgrounds?.walls || data.backgrounds.walls.length !== 7 || new Set(data.backgrounds.walls).size !== 7) errors.push('Must have 7 unique wall backgrounds');
    if (new Set(data.investigations.map(inv => inv.wall)).size !== 7 || data.investigations.some(inv => !window.MODULE7_POSITIONS.walls[inv.wall])) errors.push('Each wall must have an investigation and hotspot positions');
    if (Object.keys(data.nestedScenes || {}).length !== 7) errors.push('Each wall must have a nested evidence scene');
    if (!data.assessment71?.questions || data.assessment71.questions.length !== 6) errors.push('Assessment 7.1 must have 6 questions');
    if (!data.assessment74?.questions || data.assessment74.questions.length !== 6) errors.push('Assessment 7.4 must have 6 questions');
    if (!data.assessment77?.questions || data.assessment77.questions.length !== 6) errors.push('Assessment 7.7 must have 6 questions');
    if (errors.length > 0) console.error('❌ MODULE 7 INTEGRITY CHECK FAILED:', errors);
    else console.log('✅ Module 7 Content Integrity: All checks passed.');
    return errors;
  }
};

window.MODULE7_CONTENT_READY = fetch('./content.json')
  .then(function (response) {
    if (!response.ok) throw new Error('Unable to load Blackwood content (' + response.status + ').');
    return response.json();
  })
  .then(function (content) {
    window.MODULE7_DATA.scoring = content.scoring || window.MODULE7_DATA.scoring;
    ['71', '74', '77'].forEach(function (suffix) {
      var key = 'assessment' + suffix;
      if (content[key]) window.MODULE7_DATA[key] = content[key];
    });
    Object.keys(content.knowledgeBoxes || {}).forEach(function (id) {
      var kb = window.MODULE7_DATA['inv' + id] && window.MODULE7_DATA['inv' + id].knowledgeBox;
      if (kb && content.knowledgeBoxes[id].videoUrl) kb.videoUrl = content.knowledgeBoxes[id].videoUrl;
    });
    return content;
  })
  .catch(function (error) {
    console.warn('Using bundled Blackwood fallback content:', error);
  });
