import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Alert, Loader } from '../components';
import { useAuth } from '../auth';

export default function Dashboard() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState(null), [attempts, setAttempts] = useState(null), [tab, setTab] = useState('created'), [err, setErr] = useState(''), [ok, setOk] = useState('');
  useEffect(() => {
    Promise.all([api.get('/quizzes/mine'), api.get('/attempts/mine')]).then(([q, a]) => { setQuizzes(q.data); setAttempts(a.data); }).catch(e => setErr(errMsg(e)));
  }, []);
  const toggle = async q => {
    setErr(''); setOk('');
    try { const { data } = await api.patch(`/quizzes/${q._id}/publish`); setQuizzes(quizzes.map(x => x._id === q._id ? data : x)); setOk(data.published ? 'Published.' : 'Moved back to drafts.'); }
    catch (e) { setErr(errMsg(e)); }
  };
  const remove = async q => {
    if (!window.confirm(`Delete "${q.title}"? This cannot be undone.`)) return;
    setErr(''); setOk('');
    try { await api.delete(`/quizzes/${q._id}`); setQuizzes(quizzes.filter(x => x._id !== q._id)); setOk('Quiz deleted.'); }
    catch (e) { setErr(errMsg(e)); }
  };
  if (!quizzes && !err) return <Loader />;
  const avg = attempts?.length ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length) : 0;
  const recent = (attempts || []).slice(0, 10).reverse();
  return (<>
    <div className="card row between">
      <div><h2 style={{ marginBottom: 2 }}>{user.name}</h2><p className="muted" style={{ margin: 0 }}>{user.email} · Joined {new Date(user.createdAt).toLocaleDateString()}</p></div>
      <Link className="btn" to="/create">New quiz</Link>
    </div>
    <Alert>{err}</Alert><Alert type="success">{ok}</Alert>
    {quizzes && <>
      <div className="stats">
        <div className="stat"><b>{quizzes.length}</b>Quizzes created</div>
        <div className="stat"><b>{attempts.length}</b>Attempts</div>
        <div className="stat"><b>{avg}%</b>Average score</div>
      </div>
      {recent.length > 0 && <div className="card"><h3>Performance history</h3><p className="small">Your last {recent.length} attempts, oldest to newest.</p>
        <div className="bars" style={{ paddingTop: 22 }}>{recent.map(a => <div key={a._id} style={{ height: `${Math.max(a.percentage, 3)}%` }} title={`${a.quizTitle}: ${a.percentage}%`}><span>{a.percentage}</span></div>)}</div></div>}
      <div className="tabs" role="tablist">
        <button role="tab" className={tab === 'created' ? 'on' : ''} onClick={() => setTab('created')}>My quizzes</button>
        <button role="tab" className={tab === 'taken' ? 'on' : ''} onClick={() => setTab('taken')}>Attempts</button>
      </div>
      {tab === 'created' ? (quizzes.length ? <div className="grid">{quizzes.map(q => (
        <article className="card quiz" key={q._id}>
          <span className="chip">{q.published ? 'Published' : 'Draft'}</span>
          <h3>{q.title}</h3><p className="small">{q.category} · {q.questions.length} questions</p>
          <div className="row" style={{ marginTop: 'auto' }}>
            <Link className="btn ghost sm" to={`/quizzes/${q._id}/edit`}>Edit</Link>
            <button className="btn ghost sm" onClick={() => toggle(q)}>{q.published ? 'Unpublish' : 'Publish'}</button>
            <button className="btn danger sm" onClick={() => remove(q)}>Delete</button>
          </div>
        </article>))}</div> : <p className="muted">You haven't created a quiz yet. <Link to="/create">Create your first one.</Link></p>)
      : (attempts.length ? <div className="card tablewrap"><table><thead><tr><th>Quiz</th><th>Score</th><th>Percent</th><th>Date</th><th></th></tr></thead><tbody>
        {attempts.map(a => <tr key={a._id}><td>{a.quizTitle}</td><td>{a.score}/{a.total}</td><td>{a.percentage}%</td><td>{new Date(a.createdAt).toLocaleDateString()}</td><td><Link to={`/results/${a._id}`}>View</Link></td></tr>)}
      </tbody></table></div> : <p className="muted">No attempts yet. <Link to="/quizzes">Find a quiz to take.</Link></p>)}
    </>}
  </>);
}
