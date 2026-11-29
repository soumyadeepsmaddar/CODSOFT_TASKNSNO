import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg, CATEGORIES } from '../api';
import { Alert, Bubble, Loader } from '../components';

const blank = () => ({ text: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' });

export default function Editor() {
  const { id } = useParams(), nav = useNavigate();
  const [quiz, setQuiz] = useState({ title: '', description: '', category: 'General', published: false, questions: [blank()] });
  const [loading, setLoading] = useState(!!id), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { if (id) api.get(`/quizzes/${id}/edit`).then(r => setQuiz(r.data)).catch(e => setErr(errMsg(e))).finally(() => setLoading(false)); }, [id]);

  const up = patch => setQuiz(q => ({ ...q, ...patch }));
  const upQ = (i, patch) => up({ questions: quiz.questions.map((q, k) => k === i ? { ...q, ...patch } : q) });
  const upO = (i, j, v) => upQ(i, { options: quiz.questions[i].options.map((o, k) => k === j ? v : o) });
  const addO = i => upQ(i, { options: [...quiz.questions[i].options, ''] });
  const delO = (i, j) => { const q = quiz.questions[i]; upQ(i, { options: q.options.filter((_, k) => k !== j), correctIndex: q.correctIndex === j ? 0 : q.correctIndex > j ? q.correctIndex - 1 : q.correctIndex }); };
  const delQ = i => window.confirm(`Delete question ${i + 1}?`) && up({ questions: quiz.questions.filter((_, k) => k !== i) });

  const save = async publish => {
    setErr('');
    if (!quiz.title.trim()) return setErr('Give your quiz a title.');
    setBusy(true);
    const body = { title: quiz.title, description: quiz.description, category: quiz.category, questions: quiz.questions, published: publish };
    try { id ? await api.put(`/quizzes/${id}`, body) : await api.post('/quizzes', body); nav('/dashboard'); }
    catch (e) { setErr(errMsg(e)); setBusy(false); window.scrollTo(0, 0); }
  };
  if (loading) return <Loader />;
  return (<>
    <h1 style={{ fontSize: '2.4rem' }}>{id ? 'Edit quiz' : 'Create a quiz'}</h1>
    <Alert>{err}</Alert>
    <div className="card">
      <label htmlFor="t" style={{ marginTop: 0 }}>Title</label><input id="t" value={quiz.title} onChange={e => up({ title: e.target.value })} maxLength={120} />
      <label htmlFor="d">Description</label><textarea id="d" rows={2} value={quiz.description} onChange={e => up({ description: e.target.value })} />
      <label htmlFor="c">Category</label><select id="c" value={quiz.category} onChange={e => up({ category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
    </div>
    {quiz.questions.map((q, i) => (
      <div className="card qedit" key={i}>
        <div className="row between"><h3>Question {i + 1}</h3><button type="button" className="btn danger sm" onClick={() => delQ(i)}>Delete question</button></div>
        <label htmlFor={`q${i}`} style={{ marginTop: 0 }}>Question text</label><input id={`q${i}`} value={q.text} onChange={e => upQ(i, { text: e.target.value })} />
        <label>Options — select the correct answer</label>
        {q.options.map((o, j) => (
          <div className="optrow" key={j}>
            <input type="radio" name={`c${i}`} checked={q.correctIndex === j} onChange={() => upQ(i, { correctIndex: j })} aria-label={`Option ${'ABCDEFGH'[j]} is correct`} />
            <Bubble letter={'ABCDEFGH'[j]} state={q.correctIndex === j ? 'ok' : ''} />
            <input type="text" value={o} placeholder={`Option ${'ABCDEFGH'[j]}`} aria-label={`Option ${'ABCDEFGH'[j]}`} onChange={e => upO(i, j, e.target.value)} />
            {q.options.length > 2 && <button type="button" className="btn ghost sm" onClick={() => delO(i, j)} aria-label="Remove option">✕</button>}
          </div>))}
        {q.options.length < 8 && <button type="button" className="btn ghost sm" onClick={() => addO(i)}>Add option</button>}
        <label htmlFor={`x${i}`}>Explanation (shown after submitting, optional)</label><input id={`x${i}`} value={q.explanation} onChange={e => upQ(i, { explanation: e.target.value })} />
      </div>))}
    <div className="row" style={{ marginTop: 20 }}>
      <button type="button" className="btn ghost" onClick={() => up({ questions: [...quiz.questions, blank()] })}>Add question</button>
      <span style={{ flex: 1 }} />
      <button type="button" className="btn ghost" disabled={busy} onClick={() => save(false)}>Save as draft</button>
      <button type="button" className="btn" disabled={busy} onClick={() => save(true)}>{busy ? 'Saving…' : 'Publish'}</button>
    </div>
  </>);
}
