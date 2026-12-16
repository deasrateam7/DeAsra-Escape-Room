import { useState } from 'react';
import { Check, Eye, LockKeyhole } from 'lucide-react';
import Modal from './Modal.jsx';

const clueText = {
  m71: 'The investigator wrote: “Name the decision before you collect the evidence.”',
  m72: 'The note asks: “Who said it? What proves it? Why are they saying it?”',
  m73: 'The blueprint is incomplete. Find its three sections, then rebuild it from foundation to summit.',
  m74: 'A single event may be noise. The repeated reports share a meaningful cause.',
  m75: 'The priority ledger weighs urgency, impact, and the cost of doing nothing.',
  m76: 'The saboteur’s method is to imagine failure first, then prevent it.',
  m77: 'The final experiment follows a loop: analyse, act, get feedback, update analysis.',
};

function Field({ label, value, onChange, options }) {
  return (
    <label className="field-label">{label}
      <select value={value || ''} onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose evidence…</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

export default function PuzzleModal({
  module,
  puzzleState = {},
  clueFound,
  fragments,
  onClose,
  onClue,
  onSave,
  onSolve,
  finalVault = false,
}) {
  const [values, setValues] = useState(puzzleState.values || {});
  const [rub, setRub] = useState(puzzleState.rub || 0);
  const [feedback, setFeedback] = useState('');
  const set = (key, value) => {
    const next = { ...values, [key]: value };
    setValues(next);
    onSave({ values: next });
  };
  const select = (label, key, options) => (
    <Field key={key} label={label} value={values[key]} onChange={(value) => set(key, value)} options={options} />
  );
  const sequenceOptions = ['Analyse', 'Act', 'Get Feedback', 'Update Analysis'].map((value) => ({ value, label: value }));

  const validate = () => {
    if (finalVault) {
      const correct = Array.from({ length: 7 }, (_, index) => values[`fragment${index + 1}`] === String(index + 1)).every(Boolean);
      if (correct && fragments.length === 7) onSolve();
      else setFeedback('Arrange every fragment in the investigator’s sequence, from intent through action and learning.');
      return;
    }

    const correctByModule = {
      1: rub >= 80 && values.word === 'INTENT',
      2: values.authority === 'station' && values.evidence === 'log' && values.motive === 'supplier',
      3: ['A', 'B', 'C'].every((item) => (values.fragments || []).includes(item))
        && values.order1 === 'foothill' && values.order2 === 'slope' && values.order3 === 'summit',
      4: values.pattern === 'delays',
      5: values.insurance === 'MUST' && values.reply === 'COULD' && values.shelf === 'COULD' && values.memo === 'SHOULD' && values.tea === 'COULD',
      6: ['feedback', 'tests', 'budget', 'risks', 'review'].every((key) => values.checked?.[key] && values[key]?.trim()),
      7: values.step1 === 'Analyse' && values.step2 === 'Act' && values.step3 === 'Get Feedback' && values.step4 === 'Update Analysis',
    }[module.n];
    if (correctByModule) onSolve();
    else setFeedback('The mechanism remains locked. Re-examine the clue and try again.');
  };

  const toggleBlueprint = (id) => {
    const current = values.fragments || [];
    const next = current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id];
    set('fragments', next);
  };

  return (
    <Modal
      title={finalVault ? 'The Seven-Piece Case Lock' : module.name}
      eyebrow={finalVault ? 'FINAL VAULT · ASSEMBLE THE EVIDENCE' : `INVESTIGATION 07.${module.n} · ${module.title}`}
      onClose={onClose}
      wide
    >
      {!clueFound && !finalVault ? (
        <div className="clue-reveal">
          <p className="paper-copy">{clueText[module.id]}</p>
          <button className="button button-secondary" onClick={onClue}><Eye size={16} /> Record this clue</button>
        </div>
      ) : (
        <div className="puzzle-form">
          {module?.n === 1 && <>
            <p className="paper-copy">Rub the pencil across the blotter to reveal the word.</p>
            <div className="rubbing-paper"><span style={{ opacity: rub / 100 }}>INTENT</span></div>
            <label className="range-label">Rub the hidden note
              <input type="range" min="0" max="100" value={rub} onChange={(event) => {
                const next = Number(event.target.value);
                setRub(next);
                onSave({ rub: next });
              }} />
            </label>
            {select('Revealed word', 'word', ['INTENT', 'EVIDENCE', 'PATTERN', 'ACTION'].map((value) => ({ value, label: value })))}
          </>}
          {module?.n === 2 && <>
            {select('AUTHORITY · Who can verify this?', 'authority', [
              { value: 'station', label: 'The station clerk signed the official register.' },
              { value: 'neighbor', label: 'A neighbor says the detective seemed nervous.' },
              { value: 'supplier', label: 'A supplier says the package was delivered.' },
            ])}
            {select('EVIDENCE · What can be checked?', 'evidence', [
              { value: 'rumor', label: 'People say the register was changed.' },
              { value: 'log', label: 'The dated station log records the package.' },
              { value: 'mood', label: 'The detective looked worried.' },
            ])}
            {select('MOTIVATION · Who has a conflict?', 'motive', [
              { value: 'clerk', label: 'The clerk has no connection to the case.' },
              { value: 'neighbor', label: 'A neighbor wants attention.' },
              { value: 'supplier', label: 'A supplier is paid only if delivery is confirmed.' },
            ])}
          </>}
          {module?.n === 3 && <>
            <p className="paper-copy">Recover all three blueprint pieces and order the mountain from its foundation to its summit.</p>
            <div className="fragment-row">{['A', 'B', 'C'].map((part) => (
              <button className={`fragment ${(values.fragments || []).includes(part) ? 'fragment-found' : ''}`} key={part} onClick={() => toggleBlueprint(part)}>
                {(values.fragments || []).includes(part) ? <Check size={14} /> : <Eye size={14} />} Fragment {part}
                <small>{(values.fragments || []).includes(part) ? 'Recovered' : `Search area ${part}`}</small>
              </button>
            ))}</div>
            {select('First · Foothill', 'order1', [{ value: 'foothill', label: 'Foothill — wide base' }, { value: 'slope', label: 'Slope — middle section' }, { value: 'summit', label: 'Summit — peak' }])}
            {select('Second · Slope', 'order2', [{ value: 'foothill', label: 'Foothill — wide base' }, { value: 'slope', label: 'Slope — middle section' }, { value: 'summit', label: 'Summit — peak' }])}
            {select('Third · Summit', 'order3', [{ value: 'foothill', label: 'Foothill — wide base' }, { value: 'slope', label: 'Slope — middle section' }, { value: 'summit', label: 'Summit — peak' }])}
          </>}
          {module?.n === 4 && select('Connect the repeated evidence', 'pattern', [
            { value: 'incident', label: 'One isolated report about a broken umbrella.' },
            { value: 'delays', label: 'Similar complaints repeatedly follow a late delivery.' },
            { value: 'portrait', label: 'A portrait appears in every room.' },
            { value: 'noise', label: 'One clipping about a distant storm.' },
          ])}
          {module?.n === 5 && [
            ['insurance', 'File the expiring insurance claim'],
            ['reply', 'Reply to a non-urgent invitation'],
            ['shelf', 'Rearrange the library shelf labels'],
            ['memo', 'Rewrite last month’s meeting memo'],
            ['tea', 'Choose a new tea blend'],
          ].map(([key, label]) => select(label, key, [
            { value: 'MUST', label: 'MUST — urgent and consequential' },
            { value: 'SHOULD', label: 'SHOULD — important but less urgent' },
            { value: 'COULD', label: 'COULD — optional' },
          ]))}
          {module?.n === 6 && <>
            <p className="paper-copy">Select each failure trap and record a practical preventive action.</p>
            <div className="failure-list">{[
              ['feedback', 'Ignore customer feedback'],
              ['tests', 'Never test your idea'],
              ['budget', 'Spend without planning'],
              ['risks', 'Ignore potential risks'],
              ['review', 'Never question your own decisions'],
            ].map(([key, label]) => (
              <label key={key}><input type="checkbox" checked={Boolean(values.checked?.[key])} onChange={(event) => set('checked', { ...(values.checked || {}), [key]: event.target.checked })} />{label}</label>
            ))}</div>
            <div className="reverse-grid"><b>FAILURE ACTION</b><b>PREVENTIVE ACTION</b>{[
              ['Ignore customer feedback', 'feedback'],
              ['Never test your idea', 'tests'],
              ['Spend without planning', 'budget'],
              ['Ignore potential risks', 'risks'],
              ['Never question your own decisions', 'review'],
            ].map(([text, key]) => (
              <div className="reverse-row" key={key}><span>{text}</span><input value={values[key] || ''} onChange={(event) => set(key, event.target.value)} placeholder="Write a safeguard…" /></div>
            ))}</div>
          </>}
          {module?.n === 7 && [1, 2, 3, 4].map((number) => select(
            `Step ${number}`,
            `step${number}`,
            sequenceOptions,
          ))}
          {finalVault && <>
            <p className="paper-copy">Set the seven pieces in the investigator’s final sequence.</p>
            <div className="final-sequence">{[
              'Set a clear intent',
              'Verify information',
              'Break problems down',
              'Recognise patterns',
              'Prioritise',
              'Think backwards',
              'Take action and learn',
            ].map((label, index) => (
              <label className="field-label" key={label}>{label}
                <select value={values[`fragment${index + 1}`] || ''} onChange={(event) => set(`fragment${index + 1}`, event.target.value)}>
                  <option value="">Choose fragment…</option>
                  {fragments.map((fragment, fragmentIndex) => (
                    <option key={fragment.id} value={String(fragmentIndex + 1)}>{fragment.label}</option>
                  ))}
                </select>
              </label>
            ))}</div>
            {fragments.length < 7 && <p className="locked-next"><LockKeyhole size={15} /> Collect all seven case fragments before opening the vault.</p>}
          </>}
          <button className="button button-primary" disabled={finalVault && fragments.length < 7} onClick={validate}>
            {finalVault ? 'Assemble the final truth' : 'Test the mechanism'} <Check size={16} />
          </button>
          {feedback && <p className="feedback">{feedback}</p>}
        </div>
      )}
    </Modal>
  );
}
