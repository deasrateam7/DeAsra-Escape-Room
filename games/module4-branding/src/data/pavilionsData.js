/**
 * The Brand Carnival - Comprehensive Station Registry & Activity Payloads
 * Aligned with the High-Resolution Gemini Wall Backdrops:
 * - Pavilion 1: Self-Discovery (Burgundy & Gold)
 * - Pavilion 2: Digital Identity (Emerald Green & Gold)
 * - Pavilion 3: Connection (Navy Blue & Gold)
 * - Pavilion 4: Spotlight Stage (Royal Purple & Gold)
 */

export const PAVILIONS_DATA = [
  {
    id: 'pavilion-1',
    number: 'PAVILION I',
    name: 'Self-Discovery',
    subtitle: 'Core Pillars & Identity Reflection',
    themeColor: '#5A1226',
    accentColor: '#E28B9F',
    icon: '🪞',
    image: './assets/wall-1-self-discovery.jpg',
    description: 'Audit your authentic foundation. Explore your identity through video masterclasses, solve 9 realistic dilemma scenarios, reflect on five "I Am" prompts, and complete the 10-question assessment to earn your Identity Star Badge.',
    stations: [
      {
        id: 'self-videos',
        title: 'Video Theaters: You Are the Brand',
        subtitle: 'Foundational Video Masterclasses',
        icon: '🎬',
        bounds: { left: 9.3, top: 15.0, width: 22.0, height: 18.0 },
        type: 'video-theater',
        description: 'Watch the two cornerstone video lessons on authentic personal branding and inner calibration. You can also paste your own custom video URL into each player.',
        videos: [
          {
            id: 'vid-you-are-the-brand',
            title: 'You Are the Brand',
            duration: '06:45',
            summary: 'Understand why personal branding is not about inventing a corporate persona, but uncovering and magnifying your authentic value proposition.',
            defaultUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            keyTakeaways: [
              'Your reputation precedes your entrance into every room; an intentional brand curates that reputation.',
              'Authenticity is a sustainable competitive advantage; personas crumble under scrutiny.',
              'Every email, meeting, and public statement contributes to your brand mosaic.'
            ]
          },
          {
            id: 'vid-discover-yourself',
            title: 'Discover Yourself',
            duration: '08:12',
            summary: 'A deep dive into identifying your core passions, unfair strengths, non-negotiable values, and distinct professional signature.',
            defaultUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            keyTakeaways: [
              'Distinguish between skills you can do versus strengths that give you boundless energy.',
              'Your non-negotiable core values dictate how you behave when stakes and trade-offs are high.',
              'Self-awareness is the bedrock of credibility and executive presence.'
            ]
          }
        ]
      },
      {
        id: 'self-scenarios',
        title: '3 Scenario Dilemmas: Self-Discovery in Action',
        subtitle: 'Authentic Choices Under Pressure',
        icon: '⭐',
        bounds: { left: 9.3, top: 34.0, width: 30.5, height: 23.5 },
        type: 'scenario-challenges',
        description: 'Navigate 3 realistic carnival dilemmas testing your authentic identity, boundary setting, and professional composure.',
        scenarios: [
          {
            id: 'sc-1',
            title: 'Dilemma 1: The Misaligned Lucrative Offer',
            context: 'A client offers you a lucrative contract paying triple your standard rate, but their core business directly clashes with your publicly stated ethical values.',
            question: 'What is your best strategic move?',
            options: [
              { text: 'Accept the project quietly and keep it off social media.', correct: false, explanation: 'Compromising your core values destroys the trust that anchors your brand.' },
              { text: 'Politely decline, citing your mission and values alignment.', correct: true, explanation: 'Spot on! Great brands are defined by what they say NO to. Integrity compounds long-term equity.' },
              { text: 'Take the money and donate a small percentage to charity.', correct: false, explanation: 'Donations do not offset ethical misalignment in the eyes of your community.' },
              { text: 'Publicly attack the client online to look righteous.', correct: false, explanation: 'Hostility damages your professional reputation as an executive partner.' }
            ]
          },
          {
            id: 'sc-2',
            title: 'Dilemma 2: Reclaiming Stolen Credit with Poise',
            context: 'During an executive meeting, a colleague presents your innovative framework as their own impromptu idea and receives praise from leadership.',
            question: 'How do you handle this with poise?',
            options: [
              { text: 'Interrupt furiously and accuse them of theft in front of everyone.', correct: false, explanation: 'Emotional outbursts make you look reactionary rather than authoritative.' },
              { text: 'Stay silent forever and complain to colleagues afterwards.', correct: false, explanation: 'Passive silence leads to resentment and erases your contribution.' },
              { text: 'Affirm the enthusiasm: "I\'m thrilled you love the framework I built! Building on that, phase two is..."', correct: true, explanation: 'Masterful poise! You claim your authorship with confidence without creating unnecessary friction.' },
              { text: 'Send an angry email after midnight copying all senior executives.', correct: false, explanation: 'Late-night confrontational emails reflect poor impulse control.' }
            ]
          },
          {
            id: 'sc-3',
            title: 'Dilemma 3: Responding to Public Critique',
            context: 'A respected industry veteran leaves a polite but sharp critique on your post pointing out a blind spot in your published data.',
            question: 'What is the optimal brand-building response?',
            options: [
              { text: 'Delete their comment immediately and block them.', correct: false, explanation: 'Fragility and censorship broadcast insecurity to observant lurkers.' },
              { text: 'Thank them for the sharp review, pin their comment, and update the takeaway.', correct: true, explanation: 'Supreme confidence! Intellectual humility and grace under critique signal executive maturity.' },
              { text: 'Post a sarcastic reply mocking their profile and qualifications.', correct: false, explanation: 'Defensiveness turns a minor calculation error into a character issue.' },
              { text: 'Delete the entire post and stop publishing for three months.', correct: false, explanation: 'Overreacting deprives you of learning and momentum.' }
            ]
          }
        ]
      },
      {
        id: 'self-reflections',
        title: 'Three "I Am" Reflection Prompts',
        subtitle: 'The Mirror of Authentic Identity',
        icon: '🪞',
        bounds: { left: 41.0, top: 36.0, width: 22.5, height: 53.0 },
        type: 'reflection-prompts',
        description: 'Complete three short, meaningful declarations in the Grand Mirror. Your answers persist in your Brand Dossier across all sessions.',
        prompts: [
          {
            id: 'prompt-1',
            num: 1,
            label: '1. I AM AT MY BEST WHEN...',
            subtitle: 'Flow State & Energy',
            hint: 'What type of work, challenge, or environment unleashes your highest energy and effortless focus?',
            placeholder: 'e.g., I am at my best when untangling messy problems into clear, visual roadmaps for teams...'
          },
          {
            id: 'prompt-2',
            num: 2,
            label: '2. I AM UNIQUELY EQUIPPED TO SOLVE...',
            subtitle: 'Core Superpower',
            hint: 'What unique intersection of skills makes people naturally seek your guidance?',
            placeholder: 'e.g., I am uniquely equipped to bridge technical software engineering with human-centered product design...'
          },
          {
            id: 'prompt-3',
            num: 3,
            label: '3. I AM GUIDED BY THE CORE VALUES OF...',
            subtitle: 'Ethical Compass',
            hint: 'What 2-3 non-negotiable principles guide your choices when facing high-stakes trade-offs?',
            placeholder: 'e.g., Radical clarity, craft excellence, and deep empathy for the user...'
          }
        ]
      },
      {
        id: 'self-quiz',
        title: '5-Question Quick Brand Assessment',
        subtitle: 'Personal Branding & Self-Discovery Check',
        icon: '🎪',
        bounds: { left: 71.5, top: 39.0, width: 21.5, height: 51.0 },
        type: 'mcq-assessment',
        passingScore: 70, // ≥70% passing threshold (at least 4 out of 5 correct)
        description: 'Complete 5 quick, essential questions on personal branding foundations. Score at least 70% (4/5) to qualify for the Identity Star Badge ⭐.',
        questions: [
          {
            id: 'q-1',
            question: '1. What is your personal brand at its true core?',
            options: [
              'A flashy logo and rehearsed elevator pitch.',
              'The authentic reputation and emotional impression you leave when you exit the room.',
              'The total number of followers you accumulate on social media.',
              'A corporate persona crafted to please everyone.'
            ],
            correct: 1,
            explanation: 'Spot on! Your brand is your total reputation in action: what others say and feel about your value when you leave the room.'
          },
          {
            id: 'q-2',
            question: '2. Where does your greatest professional "superpower" come from?',
            options: [
              'Copying the exact tone and habits of top influencers.',
              'The unique intersection where two of your distinct skills and passions meet.',
              'Pretending you have zero weaknesses in any discipline.',
              'Only taking on assignments with immediate cash bonuses.'
            ],
            correct: 1,
            explanation: 'Exactly! Combining two distinct strengths (e.g. engineering + storytelling) creates an unfair advantage no one can duplicate.'
          },
          {
            id: 'q-3',
            question: '3. What separates authentic branding from noisy self-promotion?',
            options: [
              'Self-promotion is free, whereas personal branding requires spending thousands on ads.',
              'Self-promotion brags about ego; authentic branding generously solves problems for others.',
              'There is no difference; both are about bragging.',
              'Authentic branding requires posting 5 times a day on every channel.'
            ],
            correct: 1,
            explanation: 'Boom! True personal branding is an act of service—sharing frameworks and lessons that create genuine value for your community.'
          },
          {
            id: 'q-4',
            question: '4. How do your non-negotiable core values actually prove themselves?',
            options: [
              'By printing them on your website and business cards.',
              'When you choose to say "No" to lucrative opportunities that clash with your principles.',
              'By reciting them in every job interview.',
              'By avoiding difficult decisions altogether.'
            ],
            correct: 1,
            explanation: 'Right on target! Character is proved when tested by trade-offs. What you decline defines who you are.'
          },
          {
            id: 'q-5',
            question: '5. What should you do as your skills and career interests naturally evolve?',
            options: [
              'Hide the changes so people aren\'t confused.',
              'Openly embrace your learning journey and share your insights as you grow.',
              'Start over from scratch under a secret alias.',
              'Stick rigidly to your first job title forever.'
            ],
            correct: 1,
            explanation: 'Perfect! Iconic leaders are perpetual apprentices. Sharing your growth humanizes your brand and builds deep trust.'
          }
        ]
      }
    ]
  },
  {
    id: 'pavilion-2',
    number: 'PAVILION II',
    name: 'Digital Identity',
    subtitle: 'Platforms, Perceptions & Scenario Trials',
    themeColor: '#0A4232',
    accentColor: '#34D399',
    icon: '📱',
    image: './assets/wall-2-digital-identity.jpg',
    description: 'Build an authentic, high-impact online presence. Master digital footprint fundamentals, match content across LinkedIn, Instagram, and YouTube, bust 5 myths, resolve 2 online dilemmas, and craft your Digital Identity Strategy to earn the Digital Creator Badge.',
    stations: [
      {
        id: 'digital-ecosystem',
        title: 'Digital Identity Intro & Video Theatre',
        subtitle: 'Show Up Online (Responsibly!) & Digital Footprint',
        icon: '🎬',
        bounds: { left: 41.5, top: 27.5, width: 24.5, height: 20.5 },
        type: 'digital-intro-video',
        description: 'Understand the foundations of digital identity, digital footprints, and watch the "Show Up Online (Responsibly!)" video masterclass.',
        intro: {
          concept: 'Your digital identity is the digital shadow you cast across the internet—comprising your profiles, articles, comments, and public work.',
          footprint: 'Every post, like, and comment creates a permanent digital footprint. When curated with care, it becomes a 24/7 advocate opening doors for you.',
          presence: 'Recruiters, clients, and partners evaluate your credibility online before meeting you. Being invisible is a disadvantage, but showing up with intention builds long-term authority.'
        },
        video: {
          id: 'vid-show-up-online',
          title: 'Show Up Online (Responsibly!)',
          duration: '05:30',
          summary: 'A fast-paced guide to building a trusted online presence, managing your digital footprint, and avoiding common social media pitfalls.',
          defaultUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          keyTakeaways: [
            'The Billboard Test: If you wouldn’t be proud to see it on a highway billboard with your face, do not post it.',
            'Lead with Service: Share helpful frameworks, lessons, and insights that solve problems for your community.',
            'Consistent Narrative: Adapt your tone across platforms while keeping your core values and expertise rock-solid.'
          ]
        }
      },
      {
        id: 'digital-platform-matching',
        title: 'Platform Matching Matrix',
        subtitle: '6 Channel Alignment Challenges',
        icon: '🎯',
        bounds: { left: 24.4, top: 40.0, width: 11.5, height: 50.0 },
        type: 'platform-matching',
        description: 'Match 6 diverse content types and career announcements to their optimal digital platform: LinkedIn, Instagram, or YouTube.',
        pairs: [
          {
            id: 'pm-1',
            format: 'A 10-slide breakdown analyzing a recent tech industry case study and strategic business lessons.',
            platform: 'LinkedIn',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            reason: 'LinkedIn is the premier network for B2B strategic insights, case study breakdowns, and professional peer discussions.'
          },
          {
            id: 'pm-2',
            format: 'A 60-second vibrant behind-the-scenes video showing your workspace setup, tools, and creative workflow.',
            platform: 'Instagram',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            reason: 'Instagram excels at visual storytelling, aesthetic reels, and humanizing your craftsmanship.'
          },
          {
            id: 'pm-3',
            format: 'A 45-minute comprehensive beginner-to-advanced coding tutorial with screen recordings and deep-dive code walkthroughs.',
            platform: 'YouTube',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            reason: 'YouTube is an evergreen video search engine ideal for structured long-form education and technical authority.'
          },
          {
            id: 'pm-4',
            format: 'A career announcement celebrating your promotion to team lead, thanking mentors, and sharing leadership takeaways.',
            platform: 'LinkedIn',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            reason: 'Celebrating professional milestones and crediting collaborators strengthens your executive reputation on LinkedIn.'
          },
          {
            id: 'pm-5',
            format: 'A carousel of polished design snapshots showcasing before-and-after brand identity transformations.',
            platform: 'Instagram',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            reason: 'Visual portfolios and before-and-after carousels capture high visual curiosity on Instagram feeds.'
          },
          {
            id: 'pm-6',
            format: 'A monthly video podcast interview series discussing future AI ethics with guest industry specialists.',
            platform: 'YouTube',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            reason: 'Long-form video interviews build deep technical authority and enduring searchable discoverability on YouTube.'
          }
        ]
      },
      {
        id: 'digital-myth-fact',
        title: 'Myth vs Fact Terminal',
        subtitle: '5 Online Presence Truths & Misconceptions',
        icon: '⚖️',
        bounds: { left: 41.0, top: 49.5, width: 26.5, height: 14.5 },
        type: 'myth-fact',
        description: 'Test your discernment on 5 crucial statements about modern digital branding and online presence.',
        cards: [
          {
            id: 'mf-1',
            statement: '"You must post daily on every single social media platform to have a credible digital identity."',
            isMyth: true,
            explanation: 'Focus beats dilution! Dominating 1 or 2 core platforms with high-value depth creates far stronger brand equity than shallow daily posting everywhere.'
          },
          {
            id: 'mf-2',
            statement: '"Building an online presence means you have to share all your private personal life details."',
            isMyth: true,
            explanation: 'Authenticity does not mean zero privacy! You set clear boundaries. Share your professional craft, lessons, and passions without sharing private matters.'
          },
          {
            id: 'mf-3',
            statement: '"Everything you post online contributes to a permanent digital footprint that recruiters and collaborators can discover."',
            isMyth: false,
            explanation: 'Deleted posts can be screenshotted or archived. Always curate your public trail with pride and executive poise.'
          },
          {
            id: 'mf-4',
            statement: '"Having 1,000 engaged, relevant industry connections is vastly more valuable than 100,000 random ghost followers."',
            isMyth: false,
            explanation: 'Quality beats vanity metrics! Meaningful relationships with real decision-makers and peers unlock actual career and business opportunities.'
          },
          {
            id: 'mf-5',
            statement: '"If you are naturally introverted or quiet, you cannot build a successful digital identity."',
            isMyth: true,
            explanation: 'Written essays, thoughtful curation, and deep-dive tutorials allow introverts to build world-class personal brands without ever being loud.'
          }
        ]
      },
      {
        id: 'digital-scenario-podium',
        title: 'Scenario Challenge: Responsible Online Behaviour',
        subtitle: '2 Realistic Professional Presence Dilemmas',
        icon: '⚡',
        bounds: { left: 87.4, top: 34.5, width: 9.0, height: 49.0 },
        type: 'digital-scenarios',
        description: 'Exercise executive judgement across 2 realistic situations testing your online composure and public presence.',
        scenarios: [
          {
            id: 'ds-1',
            title: 'Dilemma 1: The Frustrated Hot-Take Temptation',
            context: 'A vendor severely delays a critical project delivery. In the heat of the moment, you draft an angry public post tagging their CEO to vent your frustration.',
            question: 'What is the responsible, brand-aligned decision?',
            options: [
              { text: 'Post the tweet immediately so your followers see you do not tolerate delays.', correct: false, explanation: 'Public emotional venting damages your reputation as an executive partner and makes others wary of working with you.' },
              { text: 'Delete the draft, take a 24-hour cooling-off period, and resolve the issue directly through private professional email.', correct: true, explanation: 'Spot on! The 24-Hour Cooling-Off Rule preserves your dignity. Private dispute resolution is the hallmark of true executive poise.' },
              { text: 'Ask your personal friends to leave negative 1-star reviews on the vendor\'s profile.', correct: false, explanation: 'Coordinated negative reviews are unprofessional and unethical.' },
              { text: 'Post vague passive-aggressive complaints without mentioning their name.', correct: false, explanation: 'Vague sub-tweeting looks immature and erodes your professional standing.' }
            ]
          },
          {
            id: 'ds-2',
            title: 'Dilemma 2: The Viral Misquote & Public Tag',
            context: 'An online forum takes a sentence from your article out of context, sparking hostile comments and tagging your profile in debate threads.',
            question: 'How do you safeguard your digital presence?',
            options: [
              { text: 'Jump into the thread and argue furiously with every hostile commenter.', correct: false, explanation: 'Feeding flame wars boosts controversial algorithmic reach and drags you into toxic arguments.' },
              { text: 'Post a calm, polite 2-sentence objective clarification on your own profile, then disengage without feeding trolls.', correct: true, explanation: 'Masterful boundary control! You state your position with calm authority on your own home ground, then disengage.' },
              { text: 'Threaten legal action in all-caps across the thread.', correct: false, explanation: 'Overreacting with legal threats creates spectacle and questions your emotional composure.' },
              { text: 'Delete all your social media accounts and vanish completely.', correct: false, explanation: 'Fleeing online spaces allows incorrect narratives to define your legacy.' }
            ]
          }
        ]
      },
      {
        id: 'digital-hashtag-desk',
        title: 'Digital Identity Strategy',
        subtitle: '3-Part Online Presence Strategy & Brand Dossier',
        icon: '💻',
        bounds: { left: 50.8, top: 67.5, width: 24.0, height: 17.0 },
        type: 'digital-strategy',
        description: 'Connect your Wall 1 Self-Discovery foundation into an outward digital presence strategy across 3 actionable prompts.',
        prompts: [
          {
            id: 'strat-1',
            num: 1,
            label: '1. MY MAIN PLATFORM IS...',
            subtitle: 'Primary Distribution Hub',
            hint: 'Choose your primary anchor platform (LinkedIn, Instagram, or YouTube) that best matches where your ideal audience congregates.',
            options: ['LinkedIn', 'Instagram', 'YouTube'],
            placeholder: 'Select your core platform and explain why it fits your skills...'
          },
          {
            id: 'strat-2',
            num: 2,
            label: '2. I WANT TO BE KNOWN FOR...',
            subtitle: 'Core Conviction & Reputation Anchor',
            hint: 'Synthesize the central conviction or problem-solving capability from your Wall 1 Identity Card that you want people to associate with you.',
            placeholder: 'e.g., Practical, honest AI workflow implementation for creative teams...'
          },
          {
            id: 'strat-3',
            num: 3,
            label: '3. I WILL SHARE CONTENT ABOUT...',
            subtitle: '2-3 Core Knowledge Pillars',
            hint: 'List 2 or 3 specific topics, formats, or lessons you will consistently share to provide value to your community.',
            placeholder: 'e.g., Weekly case studies on project management, workflow teardowns, and behind-the-scenes engineering lessons...'
          }
        ]
      }
    ]
  },
  {
    id: 'pavilion-3',
    number: 'PAVILION III',
    name: 'Connection',
    subtitle: 'Relationship Building & Dialogue Mastery',
    themeColor: '#12294A',
    accentColor: '#60A5FA',
    icon: '🤝',
    image: './assets/wall-3-connection.jpg',
    description: 'Immerse yourself in the navy blue networking lounge. Discover the art of meaningful connections, learn from the masterclass video, tackle real-life event situations, architect your 5-step conversation script, and practice communication challenges to earn the Connection Star Badge.',
    stations: [
      {
        id: 'connection-discover',
        title: 'Networking Lounge – Discover',
        subtitle: 'Foundations of Meaningful Connections',
        icon: '🛋️',
        bounds: { left: 24.5, top: 62.0, width: 17.5, height: 25.0 },
        type: 'connection-intro',
        description: 'Understand what networking truly means, why meaningful relationships matter, and how authentic connection accelerates career growth.',
        intro: {
          what: 'Networking is not about handing out business cards or awkward transactional small talk. It is the deliberate practice of building authentic, mutually respectful relationships based on shared curiosity, trust, and common values.',
          why: 'Career opportunities, high-value collaborations, and mentorship travel through trusted human relationships. People choose to collaborate with professionals they know, like, and trust.',
          growth: 'A genuine network serves as your personal advisory board. It provides guidance during career transitions, expands your industry perspective, and acts as champions for your work.'
        },
        question: {
          id: 'cd-q1',
          text: 'What is the primary foundation of genuine, long-term professional networking?',
          options: [
            { text: 'Asking for job referrals and favors immediately after saying hello.', correct: false, explanation: 'Prematurely asking for favors creates transaction fatigue and harms your professional reputation.' },
            { text: 'Approaching people with authentic curiosity, active listening, and offering support before asking for anything.', correct: true, explanation: 'Spot on! Networking thrives on generosity and reciprocity. Leading with value and active listening builds enduring trust.' },
            { text: 'Adding thousands of random strangers on social networks without ever speaking to them.', correct: false, explanation: 'Collecting contacts without real dialogue generates vanity metrics with zero trust.' }
          ]
        }
      },
      {
        id: 'connection-video',
        title: 'Video Theatre – Learn',
        subtitle: 'Build Influence – Share, Meet, Connect',
        icon: '🎬',
        bounds: { left: 23.5, top: 38.0, width: 14.5, height: 23.0 },
        type: 'connection-video',
        description: 'Watch the masterclass on building authentic professional influence, overcoming approach anxiety, and cultivating lasting alliances.',
        video: {
          id: 'vid-build-influence',
          title: 'Build Influence – Share, Meet, Connect',
          duration: '05:45',
          summary: 'A practical masterclass on entering professional rooms with poise, mastering conversational flow, and creating genuine career alliances.',
          defaultUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          keyTakeaways: [
            'The 70/30 Listening Rule: Ask calibrated, open questions and listen twice as much as you speak.',
            'The 5-Minute Favor: Generously share a helpful article, introduction, or tool with zero immediate expectation.',
            'Curate, Don’t Collect: 15 deep, high-trust alliances outperform 5,000 passive, superficial connections.'
          ]
        }
      },
      {
        id: 'connection-situation',
        title: 'Networking Situation – Choose',
        subtitle: 'Approaching a Professional at an Event',
        icon: '⚡',
        bounds: { left: 42.0, top: 71.0, width: 12.0, height: 18.0 },
        type: 'connection-situation',
        description: 'Exercise executive presence and communication etiquette when approaching a senior professional during an event.',
        situation: {
          id: 'cs-sit1',
          title: 'Situation: Approaching a Keynote Speaker at a College Event',
          context: 'You are attending an industry design and tech symposium at college. During the networking break, you see an invited keynote speaker whose presentation on ethical digital products you thoroughly enjoyed standing alone near the refreshment lounge. You wish to initiate a conversation.',
          question: 'What is the most professional and effective way to initiate the conversation?',
          options: [
            {
              text: 'Walk up quickly, hand them your resume immediately, and ask if their company is currently hiring interns.',
              correct: false,
              explanation: 'Approaching with an immediate resume handout feels transactional and aggressive, skipping the essential step of human connection.'
            },
            {
              text: 'Introduce yourself with a warm smile, mention a specific insight from their presentation that resonated with you, and ask a follow-up question about their experience.',
              correct: true,
              explanation: 'Masterful approach! Specific appreciation proves you listened actively, and asking an insightful question opens a natural, enjoyable dialogue.'
            },
            {
              text: 'Hover quietly beside them without speaking until they notice you, hoping they start talking to you first.',
              correct: false,
              explanation: 'Hovering passively creates an awkward atmosphere and often leads to missed opportunities.'
            }
          ]
        }
      },
      {
        id: 'connection-script',
        title: 'Five-Step Conversation Script Builder – Create',
        subtitle: '5-Step Dialogue Architecture',
        icon: '📜',
        bounds: { left: 46.5, top: 35.5, width: 19.5, height: 32.0 },
        type: 'connection-script-builder',
        description: 'Architect your personalized 5-step conversation script to confidently turn any introductory greeting into a high-trust professional relationship.',
        sections: [
          {
            id: 'step-1-greeting',
            num: 1,
            title: '1. Greeting',
            prompt: 'How will I greet the person?',
            hint: 'Choose a warm, confident opening that sets a welcoming and respectful tone.',
            presets: [
              'Hello [Name], good afternoon! It’s an absolute pleasure to meet you.',
              'Hi [Name]! Wonderful to meet you here at today’s event—hope you are enjoying the sessions.',
              'Good morning [Name]! I have been really looking forward to saying hello today.'
            ]
          },
          {
            id: 'step-2-introduction',
            num: 2,
            title: '2. Introduction',
            prompt: 'How will I introduce myself?',
            hint: 'State who you are and the authentic transformation or focus you bring, keeping it conversational.',
            presets: [
              'I’m [My Name], currently focusing on [Specialization] where I love helping teams create clean, human-centered digital experiences.',
              'My name is [My Name], studying [Field] and actively building projects centered on [Core Skill].',
              'I’m [My Name], and I bridge the gap between technical problem-solving and authentic design strategy.'
            ]
          },
          {
            id: 'step-3-common-interest',
            num: 3,
            title: '3. Common Interest',
            prompt: 'What common interest can I discuss?',
            hint: 'Reference a shared topic, recent presentation insight, or mutual passion to build common ground.',
            presets: [
              'I really resonated with your point earlier regarding sustainable design systems and team culture.',
              'I noticed your work on modern AI workflows—it’s an area I follow closely and experiment with daily.',
              'I have been admiring how your team approaches community mentorship, which aligns closely with values I deeply care about.'
            ]
          },
          {
            id: 'step-4-conversation',
            num: 4,
            title: '4. Conversation',
            prompt: 'What meaningful question can I ask?',
            hint: 'Pass the microphone with a calibrated question that invites their perspective and expertise.',
            presets: [
              'What was the biggest unexpected lesson your team encountered when rolling out that initiative?',
              'Where do you see the most exciting growth opportunities emerging in this space over the next year?',
              'For someone deepening their expertise in this domain, what core practice made the biggest difference in your journey?'
            ]
          },
          {
            id: 'step-5-closing',
            num: 5,
            title: '5. Closing',
            prompt: 'How will I end the conversation politely?',
            hint: 'Conclude with gratitude, a clear follow-up bridge, and a graceful exit.',
            presets: [
              'Thank you so much for your generous time and insights, [Name]. May I connect with you on LinkedIn to stay in touch?',
              'I’d love to send you that relevant article we touched upon—could I get your preferred email or connect on LinkedIn?',
              'I know many attendees are eager to speak with you today, so I’ll let you mingle. Thank you for such an inspiring chat!'
            ]
          }
        ]
      },
      {
        id: 'connection-practice',
        title: 'Conversation Challenge – Practise',
        subtitle: '2 Real-Life Professional Scenarios',
        icon: '🌐',
        bounds: { left: 71.5, top: 40.0, width: 16.0, height: 44.0 },
        type: 'connection-practice',
        description: 'Practise navigating real-world communication dilemmas to hone your conversational tact and relationship-building etiquette.',
        scenarios: [
          {
            id: 'cp-sc1',
            title: 'Dilemma 1: The Awkward Group Circle',
            context: 'You join a circle of 3 professionals at an industry mixer. Two of them are discussing internal project jargon and organizational acronyms you do not recognize.',
            question: 'How do you navigate this moment effectively?',
            options: [
              { text: 'Interrupt abruptly and redirect the conversation to your own college background.', correct: false, explanation: 'Abruptly interrupting breaks conversational rapport and appears self-absorbed.' },
              { text: 'Listen attentively with open body language until they conclude their thought, then politely ask a clarifying question about the broader topic.', correct: true, explanation: 'Masterful poise! Active listening combined with a courteous clarifying question demonstrates humility, interest, and executive maturity.' },
              { text: 'Pull out your phone, stare at the screen, and quietly walk away without saying a word.', correct: false, explanation: 'Disengaging into your phone signals disinterest and misses a valuable learning opportunity.' }
            ]
          },
          {
            id: 'cp-sc2',
            title: 'Dilemma 2: The Thoughtful Follow-Up',
            context: 'You had a memorable 5-minute conversation with a guest director at an event. They offered to connect with you on LinkedIn.',
            question: 'What is the most effective follow-up approach?',
            options: [
              { text: 'Send a blank connection request with no note attached, assuming they will remember your face.', correct: false, explanation: 'Senior leaders meet dozens of attendees; a blank request often gets lost in the crowd.' },
              { text: 'Send a personalized note within 24 hours thanking them for their time, referencing a specific topic you discussed, and offering a relevant resource.', correct: true, explanation: 'Spot on! A timely 24-hour note that references a concrete discussion point cements a lasting, high-trust relationship.' },
              { text: 'Immediately message them a 10-page PDF asking if they can review your complete portfolio by tomorrow.', correct: false, explanation: 'Demanding immediate heavy favors damages goodwill and disregards their professional schedule.' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'pavilion-4',
    number: 'PAVILION IV',
    name: 'Spotlight Stage',
    subtitle: 'Authentic Pitching & Reputation Checkpoint',
    themeColor: '#3B1254',
    accentColor: '#C084FC',
    icon: '👑',
    image: './assets/wall-4-spotlight-stage.jpg',
    description: 'Ascend the stepped circular coliseum under theatrical spotlights. Prepare your authentic elevator pitch, pass the Reputation Checkpoint tests, and claim your Brand Champion coronation.',
    stations: [
      {
        id: 'spotlight-backdrop',
        title: 'Spotlight Introduction & Video Theatre',
        subtitle: 'Discover Pitch Principles & Watch "Pitch Yourself – Selling with Authenticity"',
        icon: '🎬',
        bounds: { left: 39.0, top: 33.0, width: 21.0, height: 26.0 },
        type: 'spotlight-intro-video',
        description: 'Understand the foundations of a powerful elevator pitch and watch the masterclass on pitching your skills with poise and authenticity.',
        intro: {
          what: 'A personal pitch is a concise, memorable summary of who you are, what problems you solve, and the authentic value you deliver to the world. It is not an aggressive sales pitch—it is an authentic invitation to meaningful collaboration.',
          why: 'First impressions crystallize in seconds. Confidence in presenting yourself turns brief encounters into career-defining opportunities, inspiring trust and commanding professional respect.',
          how: 'Communicate your strengths authentically by grounding your claims in lived evidence, balancing conviction with humility, and prioritizing clarity over cleverness.'
        },
        reflectionQuestion: {
          id: 'si-q1',
          text: 'What is the key differentiator between an authentic personal pitch and an empty sales pitch?',
          options: [
            { text: 'Overwhelming the listener with exaggerated buzzwords, hype, and claiming to be the absolute best at everything.', correct: false, explanation: 'Inflated hype creates immediate skepticism, sounds transactional, and breaks authentic trust.' },
            { text: 'Grounding your unique strengths in concrete value, humble conviction, and service to the audience.', correct: true, explanation: 'Spot on! Grounding your message in tangible service and authentic value creates enduring credibility and genuine curiosity.' },
            { text: 'Reciting your complete CV and job history in under 60 seconds without pausing for breath.', correct: false, explanation: 'Rushing overwhelms the listener and obscures your core message. Authentic authority never rushes.' }
          ]
        },
        video: {
          id: 'vid-pitch-yourself',
          title: 'Pitch Yourself – Selling with Authenticity',
          duration: '06:15',
          summary: 'A high-impact masterclass on pitching your skills with poise, crafting your authentic value proposition, and commanding the room without feeling salesy.',
          defaultUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          keyTakeaways: [
            'The Hook of Service: Lead with the audience problem you solve, not just an abstract job title.',
            'Evidence over Adjectives: Show concrete project outcomes rather than calling yourself a "guru".',
            'The 60-Second Cadence: Breathe, maintain eye contact, and leave space for reciprocal curiosity.'
          ]
        }
      },
      {
        id: 'spotlight-pitch-prep',
        title: 'Pitch Preparation Board',
        subtitle: 'Identify Your Core Foundations Before Pitching',
        icon: '📋',
        bounds: { left: 65.0, top: 44.0, width: 11.5, height: 33.0 },
        type: 'spotlight-pitch-prep',
        description: 'Identify your strongest qualities, achievements, uniqueness, and value on the preparation board before stepping onto the stage.',
        fields: [
          {
            id: 'qualities',
            label: '1. My Strongest Qualities',
            prompt: 'What core personality and executive traits define your work?',
            placeholder: 'e.g., Empathetic listener, methodical problem solver, resilient in ambiguity...',
            presets: ['Empathetic Problem Solver', 'Methodical System Architect', 'Resilient in Ambiguity', 'Human-Centered Communicator']
          },
          {
            id: 'achievements',
            label: '2. Key Achievements & Experiences',
            prompt: 'What tangible projects, transformations, or milestones have you delivered?',
            placeholder: 'e.g., Designed an end-to-end user onboarding flow, led a student community initiative...',
            presets: ['Led Cross-Disciplinary Project', 'Shipped High-Impact Feature', 'Redesigned User Experience', 'Organized Community Workshop']
          },
          {
            id: 'different',
            label: '3. What Makes Me Different',
            prompt: 'What unique intersection of skills, background, or perspective sets you apart?',
            placeholder: 'e.g., Combining technical coding ability with human-centered storytelling and rapid prototyping...',
            presets: ['Tech Execution + Human Storytelling', 'Strategic Systems + Rapid Prototyping', 'Data-Driven + Empathetic Design', 'Deep Technical Craft + Business Focus']
          },
          {
            id: 'value',
            label: '4. The Value I Offer Others',
            prompt: 'What concrete outcome or positive impact do you bring to a team or organization?',
            placeholder: 'e.g., Bringing clarity to messy problems, shipping fast accessible solutions, and fostering team morale...',
            presets: ['Clarity to Messy Problems', 'Shipping Fast Accessible Solutions', 'Fostering High-Trust Team Morale', 'Actionable Strategic Frameworks']
          }
        ]
      },
      {
        id: 'spotlight-stage-mic',
        title: 'Spotlight Stage – Four-Part Pitch Builder',
        subtitle: 'Architect, Synthesize & Rehearse Your Signature Pitch',
        icon: '🎙️',
        bounds: { left: 30.5, top: 52.0, width: 38.0, height: 35.0 },
        type: 'spotlight-pitch-builder',
        description: 'Synthesize your Wall 1-3 discoveries and preparation board insights into a natural, coherent 60-second authentic personal pitch.',
        sections: [
          {
            id: 'pitch-who',
            num: 1,
            title: '1. Who am I?',
            prompt: 'Introduce yourself with clarity and conviction',
            hint: 'State who you are and the focus area or community you belong to.'
          },
          {
            id: 'pitch-strengths',
            num: 2,
            title: '2. What are my strengths?',
            prompt: 'Describe your key skills and proven capabilities',
            hint: 'Highlight your core competencies and what you execute with distinction.'
          },
          {
            id: 'pitch-unique',
            num: 3,
            title: '3. What makes me unique?',
            prompt: 'Explain what differentiates you from others',
            hint: 'Articulate the distinct perspective or intersection of skills you embody.'
          },
          {
            id: 'pitch-value',
            num: 4,
            title: '4. What value can I offer?',
            prompt: 'Describe how you contribute to results and relationships',
            hint: 'State the concrete outcome or transformation you provide to collaborators.'
          }
        ]
      },
      {
        id: 'spotlight-checkpoint',
        title: 'Reputation Checkpoint',
        subtitle: '3 Critical Decision Tests for Professional Integrity',
        icon: '🛡️',
        bounds: { left: 76.5, top: 43.0, width: 10.5, height: 36.0 },
        type: 'spotlight-checkpoint',
        description: 'Verify your communications against the News Test, Cooling-Off Rule, and Association Check before public broadcast.',
        challenges: [
          {
            id: 'chk-news-test',
            title: 'The News Test',
            rule: 'The Front-Page Transparency Standard',
            concept: 'Before publishing or broadcasting anything online or in public, ask yourself: "Would I be proud if this was published tomorrow as front-page news for my family, mentors, colleagues, and future clients to see?" If not, do not share it.',
            context: 'You discover an unverified leak about a competitor’s impending product outage. You feel a strong temptation to post the leak right away on social media to harvest viral engagement and quick clicks.',
            question: 'What is the most responsible, reputation-aligned decision according to the News Test?',
            options: [
              { text: 'Post the sensational leak immediately with aggressive commentary to claim credit before anyone else.', correct: false, explanation: 'Sensationalizing unverified rumors damages your credibility, exposes you to legal or factual backlash, and signals poor professional ethics.' },
              { text: 'Verify facts through credible sources first, and only share constructive, verified industry perspectives that add thoughtful value with integrity.', correct: true, explanation: 'Masterful integrity! True leaders never trade long-term reputation for fleeting vanity clicks. The News Test safeguards your professional brand equity.' },
              { text: 'Create an anonymous burner account to mock the competitor while protecting your own real name.', correct: false, explanation: 'Cowardly or deceptive behavior violates personal integrity. If you cannot proudly put your name to it, it fails the News Test.' }
            ]
          },
          {
            id: 'chk-cooling-off',
            title: 'The Cooling-Off Rule',
            rule: 'The 24-Hour Emotional Circuit Breaker',
            concept: 'Strong emotions like anger, frustration, or defensiveness trigger reactionary communication that can permanently damage your credibility. Pausing 24 hours gives your rational executive brain time to formulate a calm, constructive response.',
            context: 'An attendee publicly posts a harsh, snide critique on your project showcase, taking a quote out of context and attacking your expertise in front of industry peers.',
            question: 'How should you navigate this emotionally charged moment according to the Cooling-Off Rule?',
            options: [
              { text: 'Fire back instantly with cutting sarcasm and personal insults to defend your pride in front of the audience.', correct: false, explanation: 'Reacting defensively in public escalates conflict, looks unprofessional to outside observers, and magnifies the negative situation.' },
              { text: 'Apply the 24-hour cooling-off rule: take a deep breath, disengage temporarily, assess if there is any genuine feedback, and reply courteously with calm, factual poise.', correct: true, explanation: 'Brilliant composure! A 24-hour pause disarms anger. Responding with calm, objective dignity demonstrates executive presence and earns widespread respect.' },
              { text: 'Rant about the critic on another platform without naming them, inviting your friends to dogpile the comment.', correct: false, explanation: 'Passive-aggressive subtweeting or rallying mob retaliation reflects poorly on your maturity and damages trust.' }
            ]
          },
          {
            id: 'chk-association-check',
            title: 'The Association Check',
            rule: 'The Brand Equity Alignment Filter',
            concept: 'Your personal brand is judged by the company, platforms, sponsors, and organizations you associate with. Align only with partners and causes that reflect your authentic values and 5-year professional vision.',
            context: 'A shady high-risk crypto-gambling website offers you a substantial monetary payout to promote their deceptive referral scheme directly to your college peers and network.',
            question: 'How do you handle this lucrative proposal according to the Association Check?',
            options: [
              { text: 'Accept the money immediately; as long as the payout is high, your audience is responsible for their own financial choices.', correct: false, explanation: 'Promoting exploitative or unethical schemes trades your community’s trust for short-term cash, permanently incinerating your brand equity.' },
              { text: 'Decline the proposal politely and firmly, because endorsing predatory products directly violates your core values and harms your audience’s trust.', correct: true, explanation: 'Spot on! High-caliber personal brands protect their reputation fiercely. Saying "no" to misaligned money preserves your credibility for high-value future opportunities.' },
              { text: 'Accept the sponsorship but hide the partnership disclosure in microscopic font hoping nobody notices.', correct: false, explanation: 'Deceptive disclosure is unethical, destroys audience trust when exposed, and often violates advertising regulations.' }
            ]
          }
        ]
      }
    ]
  }
];

export const CARNIVAL_METADATA = {
  title: 'THE BRAND CARNIVAL',
  subtitle: 'The Ultimate Indoor Personal Branding Experience',
  totalStations: 18,
  maxXP: 2000,
  pavilionBadges: {
    'pavilion-1': {
      id: 'badge-identity-star',
      name: 'Identity Star Badge',
      icon: '⭐',
      pavilion: 'Self-Discovery',
      description: 'Awarded for complete mastery of Self-Discovery: videos watched, 3 dilemmas resolved, 3 "I Am" prompts saved, and scoring ≥70% on the assessment.'
    },
    'pavilion-2': {
      id: 'badge-digital-creator',
      name: 'Digital Creator Badge',
      icon: '📱',
      pavilion: 'Digital Identity',
      description: 'Awarded for complete mastery of Digital Identity: Show Up Online video watched, 6 platform matches solved, 5 myths verified, 2 scenarios resolved, and 3-part Digital Identity Strategy saved.'
    },
    'pavilion-3': {
      id: 'badge-connection-star',
      name: 'Connection Star Badge',
      icon: '🤝',
      pavilion: 'Connection',
      description: 'Awarded for complete mastery of Connection: networking discovered, Build Influence video watched, event approach chosen, 5-step conversation script built and saved, and 2 conversation challenges mastered.'
    },
    'pavilion-4': {
      id: 'badge-brand-champion',
      name: 'Brand Champion Badge',
      icon: '👑',
      pavilion: 'Spotlight Stage',
      description: 'Awarded for complete mastery of Spotlight Stage: Pitch Yourself video watched, Pitch Preparation Board completed, 4-Part Personal Pitch generated and saved, and all 3 Reputation Checkpoints mastered.'
    }
  }
};
