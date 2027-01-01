import { useEffect, useRef, useState } from 'react';
import { Check, FileVideo, LockKeyhole } from 'lucide-react';
import Modal from './Modal.jsx';

const boxNames = {
  m71: 'The Investigator’s Compass',
  m72: 'The Truth Behind the Evidence',
  m73: 'The Engineer’s Journal',
  m74: 'The Pattern Detective',
  m75: 'The Master’s Priority Ledger',
  m76: 'The Saboteur’s Confession',
  m77: 'The Final Experiment',
};

function ActivityFields({ module, values, onChange }) {
  const set = (key, value) => onChange({ ...values, [key]: value });
  const text = (label, key, placeholder = 'Record your finding…', multiline = false) => (
    <label className="field-label" key={key}>{label}
      {multiline
        ? <textarea rows={3} value={values[key] || ''} placeholder={placeholder} onChange={(event) => set(key, event.target.value)} />
        : <input value={values[key] || ''} placeholder={placeholder} onChange={(event) => set(key, event.target.value)} />}
    </label>
  );
  const section = (tag, title, prompt, children) => (
    <section className="activity-section" key={tag}>
      <div className="activity-section-title"><span>{tag}</span><b>{title}</b></div>
      <p>{prompt}</p>{children}
    </section>
  );

  if (module.n === 3) return <>
    {section('A', 'THE MASSIVE MOUNTAIN', 'What big project or problem feels overwhelming?', text('Your mountain', 'mountain', 'Describe the problem…', true))}
    {section('B', 'STRIP IT DOWN', 'Identify three basic truths the project depends on.', <div className="three-fields">{text('Truth 1', 'truth1')}{text('Truth 2', 'truth2')}{text('Truth 3', 'truth3')}</div>)}
    {section('C', 'THE NEXT 10 FEET', 'Break one truth into three tiny steps.', <div className="three-fields">{text('Tiny step 1', 'step1')}{text('Tiny step 2', 'step2')}{text('Tiny step 3', 'step3')}</div>)}
    {section('D', 'THE 15-MINUTE WIN', 'Name one achievable action you can take in the next 15 minutes.', text('Smallest next move', 'win', 'One action you can take now…', true))}
  </>;

  if (module.n === 5) return <>
    {section('A', 'THE BRAIN DUMP', 'List five tasks currently on your mind.', <div className="task-inputs">{Array.from({ length: 5 }, (_, index) => (
      <label className="field-label" key={index}>Task {index + 1}
        <input value={values.tasks?.[index] || ''} placeholder="One task…" onChange={(event) => {
          const tasks = [...(values.tasks || Array(5).fill(''))];
          tasks[index] = event.target.value;
          set('tasks', tasks);
        }} />
      </label>
    ))}</div>)}
    {section('B', 'THE CATEGORIZATION', 'Name two buckets and sort all five tasks into them.', <div className="bucket-fields">
      <label className="field-label">Bucket one<input value={values.bucket1 || ''} onChange={(event) => set('bucket1', event.target.value)} /></label>
      <label className="field-label">Bucket two<input value={values.bucket2 || ''} onChange={(event) => set('bucket2', event.target.value)} /></label>
      <div className="task-inputs">{Array.from({ length: 5 }, (_, index) => (
        <label className="field-label" key={index}>{values.tasks?.[index] || `Task ${index + 1}`}
          <select value={values.buckets?.[index] || ''} onChange={(event) => {
            const buckets = [...(values.buckets || Array(5).fill(''))];
            buckets[index] = event.target.value;
            set('buckets', buckets);
          }}>
            <option value="">Choose a bucket…</option><option value="one">{values.bucket1 || 'Bucket one'}</option><option value="two">{values.bucket2 || 'Bucket two'}</option>
          </select>
        </label>
      ))}</div>
    </div>)}
    {section('C', 'THE PRIORITY FILTER', 'Mark each task Must, Should, or Could.', <div className="task-inputs">{Array.from({ length: 5 }, (_, index) => (
      <label className="field-label" key={index}>{values.tasks?.[index] || `Task ${index + 1}`}
        <select value={values.priorities?.[index] || ''} onChange={(event) => {
          const priorities = [...(values.priorities || Array(5).fill(''))];
          priorities[index] = event.target.value;
          set('priorities', priorities);
        }}>
          <option value="">Assign priority…</option><option value="MUST">MUST — Non-negotiable</option><option value="SHOULD">SHOULD — Important but not urgent</option><option value="COULD">COULD — Nice to do</option>
        </select>
      </label>
    ))}</div>)}
    {section('D', 'THE COST OF NO', 'Consider the cost of not completing each task.', <div className="task-inputs">{Array.from({ length: 5 }, (_, index) => text(values.tasks?.[index] || `Task ${index + 1}`, `cost${index}`, 'What is the cost of not doing this?'))}</div>)}
    {section('E', 'THE TWO-MINUTE RULE', 'Identify tasks that can be completed in under two minutes.', text('Two-minute sweep', 'sweep', 'Name them, or write “none”.'))}
  </>;

  if (module.n === 6) return <>
    {section('1', 'CHOOSE A GOAL', 'Select a hypothetical goal or project.', text('Goal or project', 'goal', 'The outcome I am working toward…'))}
    {section('2', 'GUARANTEE FAILURE', 'How could the plan be made certain to fail?', text('Failure actions', 'failure', 'List actions that could make failure certain…', true))}
    {section('3', 'IDENTIFY WEAKNESSES', 'What would a competitor or critic identify as the weakest points?', text('Critic’s perspective', 'critic', 'Describe the weaknesses they might point out…', true))}
    {section('4', 'PREVENT THE FAILURE', 'Turn the risks into practical prevention steps.', text('Prevention plan', 'prevention', 'For each risk, name a concrete safeguard…', true))}
  </>;

  return null;
}

export default function KnowledgeBox({
  module,
  videoState = {},
  progress = {},
  onClose,
  onVideoProgress,
  onSaveAssessment,
  onSaveActivity,
  onComplete,
}) {
  const [mediaMissing, setMediaMissing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState(progress.selected ?? null);
  const videoRef = useRef(null);
  const lastVideoTime = useRef(0);
  const lastSavedPercent = useRef(videoState.percent || 0);
  const activityValues = progress.values || {};
  const contentUnlocked = Boolean(videoState.complete);
  useEffect(() => {
    const container = videoRef.current;
    if (!container || !window.Vimeo || !module.video) return undefined;
    const match = module.video.match(/vimeo\\.com\\/(\\d+)/);
    const videoId = match ? match[1] : '76979871';
    const iframe = document.createElement('iframe');
    iframe.src = 'https://player.vimeo.com/video/' + videoId + '?title=0&byline=0&portrait=0&dnt=1';
    iframe.title = 'Module 7.' + module.n + ' lesson video';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.style.width = '100%'; iframe.style.height = '100%'; iframe.style.border = '0';
    container.replaceChildren(iframe);
    const player = new window.Vimeo.Player(iframe);
    let lastTime = 0; let savedPercent = videoState.percent || 0;
    player.ready().then(async () => {
      try {
        const duration = await player.getDuration();
        if (videoState.percent > 0 && duration > 0) {
          const resumeAt = Math.min(duration * videoState.percent / 100, duration - 1);
          await player.setCurrentTime(resumeAt); lastTime = resumeAt;
        }
      } catch (_) {}
    }).catch(() => { setMediaMissing(true); onVideoProgress({ ...videoState, missing: true }); });
    player.on('timeupdate', (event) => {
      const seconds = Number(event.seconds), duration = Number(event.duration);
      if (!Number.isFinite(seconds) || !Number.isFinite(duration) || duration <= 0) return;
      if (seconds > lastTime + 2.2) { player.setCurrentTime(lastTime).catch(() => {}); return; }
      lastTime = seconds;
      const percent = Math.min(99, Math.floor(seconds / duration * 100));
      if (percent > savedPercent) { savedPercent = percent; onVideoProgress({ ...videoState, percent }); }
    });
    player.on('ended', () => onVideoProgress({ ...videoState, percent: 100, complete: true }));
    player.on('error', () => { setMediaMissing(true); onVideoProgress({ ...videoState, missing: true }); });
    return () => { player.destroy().catch(() => {}); };
  }, [module.video]);

  const questions = module.questions || [];
  const questionIndex = progress.index || 0;
  const assessmentComplete = questions.length > 0 && questionIndex >= questions.length;

  const updateActivity = (values) => onSaveActivity({ ...progress, values });
  const submitAnswer = () => {
    if (selectedAnswer === null) {
      setFeedback('Choose one answer before filing your response.');
      return;
    }
    const question = questions[questionIndex];
    if (!question || selectedAnswer !== question[2]) {
      setFeedback('Not quite. Re-read the evidence and try again.');
      return;
    }
    const answers = [...(progress.answers || []), selectedAnswer];
    const nextIndex = questionIndex + 1;
    onSaveAssessment({ ...progress, index: nextIndex, answers, selected: null });
    setSelectedAnswer(null);
    setFeedback(`Correct. ${question[3]}`);
    if (nextIndex === questions.length) onComplete();
  };
  const finishReflections = () => {
    const prompts = module.reviewPrompts || [];
    if (prompts.some((_, index) => !activityValues[`reflection${index + 1}`]?.trim())) {
      setFeedback('Complete all three reflection notes before filing this case.');
      return;
    }
    onComplete();
  };
  const finishActivity = () => {
    const required = module.n === 3
      ? ['mountain', 'truth1', 'truth2', 'truth3', 'step1', 'step2', 'step3', 'win']
      : module.n === 6
        ? ['goal', 'failure', 'critic', 'prevention']
        : [];
    let valid = required.every((key) => activityValues[key]?.trim());
    if (module.n === 5) {
      valid = activityValues.tasks?.length === 5 && activityValues.tasks.every((item) => item?.trim())
        && activityValues.bucket1?.trim() && activityValues.bucket2?.trim()
        && activityValues.buckets?.length === 5 && activityValues.buckets.every(Boolean)
        && activityValues.priorities?.length === 5 && activityValues.priorities.every(Boolean)
        && Array.from({ length: 5 }, (_, index) => activityValues[`cost${index}`]?.trim()).every(Boolean)
        && activityValues.sweep?.trim();
    }
    if (!valid) {
      setFeedback('Complete every part of this fieldwork before filing it.');
      return;
    }
    onSaveActivity({ ...progress, complete: true });
    onComplete();
  };

  return (
    <Modal title={module.title} eyebrow={`KNOWLEDGE BOX · ${boxNames[module.id]}`} onClose={onClose} wide>
      <div className="knowledge-meta">
        <span>INSPIRE SPL · MODULE 7.{module.n}</span>
        <span>{contentUnlocked ? 'RECORDING COMPLETE' : `${videoState.percent || 0}% WATCHED`}</span>
      </div>
      <p className="modal-intro">{module.title}. Watch the complete field recording before filing the assessment or activity.</p>
      <div className="recording-label"><span className="record-dot" /> FIELD RECORDING <code>{module.video}</code></div>
      {mediaMissing ? (
        <div className="video-empty" role="status">
          <FileVideo size={28} />
          <b>Recording not supplied</b>
          <span>Expected file: <code>public{module.video}</code>. Add the authorised Module 7 recording to enable this unit’s activity. No video completion is recorded.</span>
        </div>
      ) : (
        <div className="video-frame">
          <div ref={videoRef} aria-label={"Module 7." + module.n + " Vimeo lesson player"} style={{ width: '100%', aspectRatio: '16 / 9', background: '#000' }} />
        </div>
      )}
      <div className="progress-track"><span style={{ width: `${videoState.complete ? 100 : videoState.percent || 0}%` }} /></div>
      <div className="video-foot"><span>{videoState.complete ? 'Recording complete.' : 'The activity stays locked until this recording has been watched completely.'}</span><span>{videoState.complete ? 100 : videoState.percent || 0}%</span></div>
      <section className="learning-paper">
        <div className="section-heading"><span>KEY LEARNING</span><span>MODULE 7.{module.n}</span></div>
        <ul className="learning-points">{module.learningPoints?.map((point) => <li key={point}>{point}</li>)}</ul>
        <p className="curriculum-gap">Podcast transcripts and expert-pointer notes were not supplied. No source material has been invented.</p>
      </section>
      {!contentUnlocked && (
        <div className="locked-next"><LockKeyhole size={15} /> Assessments and activities remain locked until the video is complete.</div>
      )}
      {contentUnlocked && questions.length > 0 && (
        <section className="learning-paper">
          <div className="section-heading"><span>ASSESSMENT · {assessmentComplete ? 'COMPLETE' : `QUESTION ${questionIndex + 1} OF ${questions.length}`}</span><span>{Math.round(questionIndex / questions.length * 100)}% FILED</span></div>
          <div className="quiz-progress"><span style={{ width: `${questionIndex / questions.length * 100}%` }} /></div>
          {assessmentComplete ? <p className="feedback feedback-good"><Check size={15} /> Assessment complete.</p> : <>
            <h3>{questions[questionIndex][0]}</h3>
            <div className="answer-list">{questions[questionIndex][1].map((option, index) => (
              <label className={`answer-option ${selectedAnswer === index ? 'answer-selected' : ''}`} key={option}>
                <input type="radio" name={`q-${module.id}`} checked={selectedAnswer === index} onChange={() => {
                  setSelectedAnswer(index);
                  onSaveAssessment({ ...progress, selected: index });
                  setFeedback('');
                }} />
                <span className="answer-letter">{String.fromCharCode(65 + index)}</span>{option}
              </label>
            ))}</div>
            <button className="button button-primary" onClick={submitAnswer}>Submit answer</button>
            {feedback && <p className={`feedback ${feedback.startsWith('Correct') ? 'feedback-good' : ''}`}>{feedback}</p>}
          </>}
        </section>
      )}
      {contentUnlocked && module.n === 2 && module.reviewPrompts?.length > 0 && (
        <section className="learning-paper">
          <div className="section-heading"><span>REFLECTION NOTES</span><span>SAVED AUTOMATICALLY</span></div>
          {module.reviewPrompts.map((prompt, index) => (
            <label className="field-label" key={prompt}>{prompt}
              <textarea rows={2} value={activityValues[`reflection${index + 1}`] || ''} onChange={(event) => {
                updateActivity({ ...activityValues, [`reflection${index + 1}`]: event.target.value });
              }} />
            </label>
          ))}
          <button className="button button-primary" onClick={finishReflections}>File reflection notes</button>
          {feedback && <p className="feedback">{feedback}</p>}
        </section>
      )}
      {contentUnlocked && module.type.startsWith('activity') && (
        <section className="learning-paper activity-paper">
          <div className="section-heading"><span>FIELDWORK · MODULE 7.{module.n}</span><span>NOTES SAVE AUTOMATICALLY</span></div>
          <ActivityFields module={module} values={activityValues} onChange={updateActivity} />
          <div className="activity-actions"><button className="button button-primary" onClick={finishActivity}>Save and complete activity <Check size={16} /></button></div>
          {feedback && <p className="feedback">{feedback}</p>}
        </section>
      )}
      {progress.complete && <p className="completion-note"><Check size={16} /> This learning unit is filed and remains saved.</p>}
    </Modal>
  );
}
