import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Alert, Bubble, Loader } from '../components';

export default function Take() {
  const { id } = useParams(), nav = useNavigate();
  const [quiz, setQuiz] = useState(null), [answers, setAnswers] = useState([]), [i, setI] = useState(0), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    api.get(`/quizzes/${id}`).then(r => { setQuiz(r.data); setAnswers(Array(r.data.questions.length).fill(null)); }).catch(e => setErr(errMsg(e)));
  }, [id]);
  if (err && !quiz) return <Alert>{err}</Alert>;
  if (!quiz) return <Loader />;
  if (!quiz.questions.length) return <Alert>This quiz has no questions.</Alert>;

  const q = quiz.questions[i], n = quiz.questions.length, answered = answers.filter(a => a !== null).length, last = i === n - 1;
  const pick = j => !busy && setAnswers(answers.map((a, k) => k === i ? j : a));
  const submit = async () => {
    setBusy(true); setErr('');
    try { const { data } = await api.post(`/quizzes/${id}/attempts`, { answers }); nav(`/results/${data._id}`, { replace: true }); }
    catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <h2>{quiz.title}</h2>
      <div className="row between small"><span>Question {i + 1} of {n}</span><span>{answered} of {n} answered</span></div>
      <div className="progress" role="progressbar" aria-valuenow={answered} aria-valuemax={n}><i style={{ width: `${(answered / n) * 100}%` }} /></div>
      <div className="card">
        <h3 style={{ fontSize: '1.35rem', marginBottom: 18 }}>{q.text}</h3>
        {q.options.map((o, j) => (
          <button key={j} type="button" className={`opt ${answers[i] === j ? 'sel' : ''}`} onClick={() => pick(j)} aria-pressed={answers[i] === j}>
            <Bubble letter={'ABCDEFGH'[j]} state={answers[i] === j ? 'on' : ''} />{o}
          </button>))}
      </div>
      <Alert>{err}</Alert>
      <div className="row between" style={{ marginTop: 18 }}>
        <button className="btn ghost" disabled={i === 0 || busy} onClick={() => setI(i - 1)}>Previous</button>
        {last ? <button className="btn" disabled={answered < n || busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit quiz'}</button>
          : <button className="btn" onClick={() => setI(i + 1)}>Next</button>}
      </div>
      {last && answered < n && <p className="small" style={{ marginTop: 10 }}>Answer all {n} questions to submit. {n - answered} left.</p>}
      <div className="dots" aria-label="Jump to question">{answers.map((a, k) => <button key={k} onClick={() => setI(k)} className={`${a !== null ? 'done' : ''} ${k === i ? 'cur' : ''}`} aria-label={`Question ${k + 1}`}>{k + 1}</button>)}</div>
    </div>
  );
}
