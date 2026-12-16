/**
 * MODULE 9 – AI PROTOTYPE STUDIO
 * Videos (Google Drive Configurable), All 16 Official MCQs & Interactive Activities
 */

// Paste your Google Drive File IDs (or direct .mp4 URLs) here when ready:
// Example Google Drive ID: '1AbCDefGhIjKlMnOpQrStUvWxYz'
const MODULE9_VIDEO_CONFIG = {
  1: { driveFileId: '', directMp4Url: '' }, // Module 9.1 – Information & Data
  2: { driveFileId: '', directMp4Url: '' }, // Module 9.2 – To Use or Not to Use?
  3: { driveFileId: '', directMp4Url: '' }, // Module 9.3 – Fighting Hallucinations
  4: { driveFileId: '', directMp4Url: '' }  // Module 9.4 – Ethics & Originality
};

const MODULE9_CONTENT = {
  videos: {
    1: {
      id: 1,
      boxName: 'Knowledge Box 9.1',
      videoTitle: 'Module 9.1: Information & Data',
      videoTopic: 'WALL 1 • PROMPT ENGINEERING STUDIO',
      durationSec: 6,
      slides: [
        { icon: '🔐', title: '1. Protect Personal & Project Data', text: 'Your personal data is your digital identity. Keep confidential client and project secrets offline rather than pasting them into public AI.' },
        { icon: '⏱️', title: '2. Live Data vs Stagnant AI Data', text: 'AI models have knowledge cutoffs and may return outdated facts, whereas live data reflects the real-time world.' },
        { icon: '🔍', title: '3. Verify Before Trusting', text: 'Cross-check names, dates, quotes, and supporting sources. Combine tech-savviness with healthy data caution.' }
      ]
    },
    2: {
      id: 2,
      boxName: 'Knowledge Box 9.2',
      videoTitle: 'Module 9.2: To Use or Not to Use?',
      videoTopic: 'WALL 2 • PROTOTYPE DESIGN STUDIO',
      durationSec: 6,
      slides: [
        { icon: '💡', title: '1. Human-First Thinking', text: 'Always outline your own original ideas before asking AI for help so AI does not flatten or steer your initial perspective.' },
        { icon: '⚖️', title: '2. Meaningful vs Mundane Audit', text: 'Delegate mundane tasks (formatting, summarizing) to AI, while keeping meaningful human work (strategy, ethics, empathy) with you.' },
        { icon: '🧠', title: '3. Avoid AI Dependency', text: 'Over-relying on AI weakens critical thinking and leads to generic, low-quality prototypes.' }
      ]
    },
    3: {
      id: 3,
      boxName: 'Knowledge Box 9.3',
      videoTitle: 'Module 9.3: Fighting Hallucinations',
      videoTopic: 'WALL 3 • DEBUGGING & VERIFICATION LAB',
      durationSec: 6,
      slides: [
        { icon: '🚨', title: '1. Spot AI Hallucinations', text: 'AI can confidently fabricate facts, citations, or fixes. Fluency does not equal accuracy.' },
        { icon: '🧑‍💼', title: '2. Treat AI Like a Junior Assistant', text: 'Give clear instructions, review every draft, and remember your name is on the final communication.' },
        { icon: '✅', title: '3. Run a Verification Checklist', text: 'Verify numbers, names, links, sources, and logical sense before shipping any prototype or report.' }
      ]
    },
    4: {
      id: 4,
      boxName: 'Knowledge Box 9.4',
      videoTitle: 'Module 9.4: Ethics & Originality',
      videoTopic: 'WALL 4 • FINAL LAUNCH STUDIO',
      durationSec: 6,
      slides: [
        { icon: '✨', title: '1. Your Unique Perspective Matters', text: 'AI only remixes existing patterns. Your lived experiences and originality are what make your work stand out.' },
        { icon: '🤝', title: '2. Transparency Builds Trust', text: 'Be honest about how AI assisted your work, and ask whether content genuinely helps people or merely chases clicks.' },
        { icon: '🚀', title: '3. Creator in Command', text: 'You are the creator; AI is your assistant. Think. Prompt. Create. Verify. Launch.' }
      ]
    }
  },

  keys: {
    1: { id: 'key_1', name: 'Data Guardian Key', icon: '🔑', desc: 'Wall 1 Master Key — Earned by protecting project data and verifying AI facts.', badge: 'badge_data', nextWall: 2 },
    2: { id: 'key_2', name: 'Productivity Builder Key', icon: '🔑', desc: 'Wall 2 Master Key — Earned by applying Human-First Design & Meaningful vs Mundane.', badge: 'badge_design', nextWall: 3 },
    3: { id: 'key_3', name: 'Verification Key', icon: '🔑', desc: 'Wall 3 Master Key — Earned by catching hallucinations and completing verification.', badge: 'badge_verify', nextWall: 4 },
    4: { id: 'key_4', name: 'AI Creator Key', icon: '🔑', desc: 'Wall 4 Master Key — Earned by upholding Ethics, Transparency & Originality.', badge: 'badge_ethics', nextWall: null }
  },

  // Wall 1 Activities & MCQs (Module 9.1)
  wall1DataItems: [
    { id: 'd1', text: 'Client bank details & passwords', zone: 'private' },
    { id: 'd2', text: 'Confidential startup launch roadmap', zone: 'private' },
    { id: 'd3', text: 'General game genre ideas', zone: 'safe' },
    { id: 'd4', text: 'Public UI color palette brainstorm', zone: 'safe' }
  ],

  wall1MCQs: {
    1: {
      challenge: 'Challenge 1 – Protect the Project Data',
      question: 'Q1. Why should we treat personal data as a matter of self-respect when using AI?',
      options: [
        'Because AI needs all personal information.',
        'Because personal data is our digital identity, and we may lose control over it when sharing it with public AI.',
        'Because sharing more information always gives better results.',
        'Because personal data has no value.'
      ],
      correct: 1,
      feedback: 'Personal data is your digital identity — once shared with public AI, you can lose control over where it goes.'
    },
    2: {
      challenge: 'Challenge 2 – The Outdated Information Trap',
      question: 'Q2. What is the difference between live data and stagnant AI information?',
      options: [
        'Live data is always incorrect.',
        'Stagnant AI information is always more reliable.',
        'Live data reflects current information, while AI information may be limited by its cutoff date.',
        'Both are always updated automatically.'
      ],
      correct: 2,
      feedback: 'Live data reflects current real-world updates, while static AI training data is bounded by its knowledge cutoff.'
    },
    3: {
      challenge: 'Challenge 3 – Spot the Fake Information',
      question: 'Q3. How can we identify AI-generated fake information?',
      options: [
        'Trust everything that sounds professional.',
        'Check only the formatting.',
        'Cross-check names, dates, quotes and supporting sources.',
        'Ignore all information generated by AI.'
      ],
      correct: 2,
      feedback: 'Always cross-check specific names, dates, quotes, and primary sources rather than judging by tone.'
    },
    4: {
      challenge: 'Challenge 4 – Digital Safety Check',
      question: 'Q4. How can learners balance being tech-savvy with being data-cautious?',
      options: [
        'Share all personal and client information with AI.',
        'Avoid using every AI tool.',
        'Use AI for inspiration, keep sensitive details offline and review privacy settings.',
        'Allow AI to access all personal files.'
      ],
      correct: 2,
      feedback: 'Use AI for inspiration and structure while keeping sensitive personal/client details offline and reviewing privacy controls.'
    }
  },

  // Wall 2 Activities & MCQs (Module 9.2)
  wall2Tasks: [
    { id: 't1', text: 'Formatting & summarizing meeting notes', zone: 'ai' },
    { id: 't2', text: 'Generating starter boilerplate tables', zone: 'ai' },
    { id: 't3', text: 'Defining ethical rules & core user empathy', zone: 'human' },
    { id: 't4', text: 'Setting original creative direction & values', zone: 'human' }
  ],

  wall2MCQs: {
    1: {
      challenge: 'Challenge 1 – Human-First Thinking',
      question: 'Q1. Why should we outline our ideas before asking AI for help?',
      options: [
        'AI cannot generate ideas.',
        'Starting with our own ideas helps preserve our original thinking and prevents AI from influencing our initial perspective.',
        'AI should always decide the project direction.',
        'It saves us from doing any work.'
      ],
      correct: 1,
      feedback: 'Outlining your own ideas first protects your authentic thinking before AI shapes your direction.'
    },
    2: {
      challenge: 'Challenge 2 – Human vs AI Task Sorting',
      question: 'Q2. Which of the following is a mundane task that can be assisted by AI?',
      options: [
        'Making ethical decisions.',
        "Understanding someone's emotions.",
        'Formatting and summarizing documents.',
        'Defining personal values.'
      ],
      correct: 2,
      feedback: 'Formatting and summarizing documents is a mundane task AI speeds up, while ethics, empathy, and values remain human.'
    },
    3: {
      challenge: 'Challenge 3 – The AI Dependency Trap',
      question: 'Q3. Can over-relying on AI make us less productive in the long run?',
      options: [
        'No, AI always improves critical thinking.',
        'Yes, because over-reliance can reduce critical thinking and encourage us to accept low-quality work.',
        'No, because AI can make every decision.',
        'Yes, because AI cannot perform repetitive tasks.'
      ],
      correct: 1,
      feedback: 'Over-reliance erodes critical thinking and makes us settle for generic, lower-quality outputs.'
    },
    4: {
      challenge: 'Challenge 4 – Productivity Audit',
      question: 'Q4. What is the Meaningful vs Mundane audit?',
      options: [
        'Assigning all tasks to AI.',
        'Avoiding all repetitive tasks.',
        'Identifying tasks as Human Required or AI Assisted and focusing human effort on meaningful work.',
        'Completing tasks without planning.'
      ],
      correct: 2,
      feedback: 'Categorizing tasks into Human Required vs AI Assisted lets you invest your best energy in meaningful work.'
    }
  },

  // Wall 3 Activities & MCQs (Module 9.3)
  wall3Bugs: [
    { id: 'b1', text: 'Broken prototype navigation link (/launch-404)' },
    { id: 'b2', text: 'Invented research citation ("Dr. Z. Vance, 2099")' },
    { id: 'b3', text: 'Wrong score calculation formula in quiz handler' }
  ],

  wall3ChecklistItems: [
    { id: 'c1', text: 'Verify all numbers and statistics' },
    { id: 'c2', text: 'Confirm names, quotes, and attributions' },
    { id: 'c3', text: 'Test every link and interactive button' },
    { id: 'c4', text: 'Check primary sources & overall logic' }
  ],

  wall3MCQs: {
    1: {
      challenge: 'Challenge 1 – Identify the AI Hallucination',
      question: 'Q1. What does it mean when AI is hallucinating?',
      options: [
        'AI is processing information quickly.',
        'AI confidently provides incorrect information or makes up facts.',
        'AI is generating images.',
        'AI is searching the internet.'
      ],
      correct: 1,
      feedback: 'An AI hallucination occurs when a model confidently generates false facts, quotes, or citations.'
    },
    2: {
      challenge: 'Challenge 2 – Take Responsibility',
      question: 'Q2. Why are you responsible for a post or email even if AI wrote it?',
      options: [
        'AI is always responsible for its output.',
        'The user is responsible because their name is attached to the final communication.',
        'AI-generated emails cannot contain mistakes.',
        'The client should verify everything.'
      ],
      correct: 1,
      feedback: 'Your name, reputation, and accountability are attached to anything you send or publish.'
    },
    3: {
      challenge: 'Challenge 3 – Treat AI Like a Junior Assistant',
      question: 'Q3. How should we treat AI like a Junior Assistant?',
      options: [
        'Accept every answer without checking.',
        'Give unclear instructions.',
        'Provide clear instructions and review the AI-generated draft before using it.',
        'Allow AI to make all final decisions.'
      ],
      correct: 2,
      feedback: 'Just like with a junior assistant, give crisp instructions and carefully review every draft.'
    },
    4: {
      challenge: 'Challenge 4 – Verification Checklist',
      question: 'Q4. What should be included in a verification checklist for AI-generated work?',
      options: [
        'Check only spelling and formatting.',
        'Check numbers, names, links, sources and whether the information makes sense.',
        'Accept the output if it looks professional.',
        'Avoid reviewing AI-generated work.'
      ],
      correct: 1,
      feedback: 'Check numbers, names, links, sources, and logical coherence before accepting AI work.'
    }
  },

  // Wall 4 MCQs (Module 9.4)
  wall4MCQs: {
    1: {
      challenge: 'Challenge 1 – The Originality Test',
      question: 'Q1. Why is your unique perspective more valuable now that everyone has AI?',
      options: [
        'AI can completely replace human experiences.',
        'AI can only remix existing information, while personal experiences and perspectives make human work unique.',
        'Originality is no longer important.',
        'Everyone should create identical content.'
      ],
      correct: 1,
      feedback: 'Since AI remixes existing data, your personal experiences and original viewpoint are your true differentiator.'
    },
    2: {
      challenge: 'Challenge 2 – Transparency Check',
      question: 'Q2. Why is it important to be honest about using AI in your work?',
      options: [
        'It makes the work look less professional.',
        'Transparency builds trust with audiences and customers.',
        'AI usage should always be hidden.',
        'It removes human responsibility.'
      ],
      correct: 1,
      feedback: 'Openly acknowledging AI assistance strengthens credibility and trust with audiences and clients.'
    },
    3: {
      challenge: 'Challenge 3 – Question the Content',
      question: 'Q3. How should we question the purpose of digital content?',
      options: [
        'Check only the number of words.',
        'Ask whether it is genuinely informing people or simply trying to get clicks.',
        'Trust content that sounds too perfect.',
        'Publish everything immediately.'
      ],
      correct: 1,
      feedback: 'Look past polished phrasing and ask whether the content genuinely serves people rather than chasing clicks.'
    },
    4: {
      challenge: 'Challenge 4 – The Future of Human Creativity',
      question: 'Q4. How does staying original help in a future job market full of AI?',
      options: [
        'It makes human skills unnecessary.',
        'It helps people stand out through unique perspectives and ideas that cannot simply be copied.',
        'It removes the need to learn new skills.',
        'It encourages everyone to use identical AI-generated content.'
      ],
      correct: 1,
      feedback: 'Original perspectives and human judgment help you stand out in a world flooded with identical AI outputs.'
    }
  }
};

window.MODULE9_VIDEO_CONFIG = MODULE9_VIDEO_CONFIG;
window.MODULE9_CONTENT = MODULE9_CONTENT;

window.MODULE9_CONTENT_READY = fetch('./content.json')
  .then(function (response) {
    if (!response.ok) throw new Error('Unable to load AI Productivity content (' + response.status + ').');
    return response.json();
  })
  .then(function (content) {
    window.MODULE9_CONTENT = content;
    for (var wallId = 1; wallId <= 4; wallId++) {
      var video = content.videos && content.videos[wallId];
      window.MODULE9_VIDEO_CONFIG[wallId] = video && video.directMp4Url
        ? { driveFileId: '', directMp4Url: video.directMp4Url }
        : { driveFileId: '', directMp4Url: '' };
    }
    return content;
  })
  .catch(function (error) {
    console.warn('Using bundled AI Productivity fallback content:', error);
  });
