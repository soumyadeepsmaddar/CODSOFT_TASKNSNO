import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Alert, Bubble, Loader } from '../components';

const feedback = p => p === 100 ? 'Perfect score. Nothing slipped past you.' : p >= 80 ? 'Excellent work. You clearly know this topic.' : p >= 50 ? 'Good effort. Review the missed questions below.' : 'Keep practicing. Check the correct answers below and try again.';

export default function Result() {
  const { id } = useParams(), [a, setA] = useState(null), [err, setErr] = useState('');
  useEffect(() => { api.get(`/attempts/${id}`).then(r => setA(r.data)).catch(e => setErr(errMsg(e))); }, [id]);
  if (err) return <Alert>{err}</Alert>;
  if (!a) return <Loader />;
  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <p className="muted">{a.quizTitle}</p>
        <div className="score">{a.percentage}%</div>
        <p style={{ fontWeight: 700, marginTop: 10 }}>{feedback(a.percentage)}</p>
        <div className="stats">
          <div className="stat"><b>{a.score} / {a.total}</b>Score</div>
          <div className="stat"><b>{a.score}</b>Correct</div>
          <div className="stat"><b>{a.total - a.score}</b>Incorrect</div>
          <div className="stat"><b>{a.total}</b>Questions</div>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn" to={`/quizzes/${a.quiz}/take`}>Retake quiz</Link>
          <Link className="btn ghost" to="/dashboard">Dashboard</Link>
        </div>
      </div>
      <h2 style={{ marginTop: 34 }}>Your answers</h2>
      {a.review.map((r, i) => (
        <div className="card" style={{ marginBottom: 14 }} key={i}>
          <h3>{i + 1}. {r.text}</h3>
          {r.options.map((o, j) => {
            const cls = j === r.correctIndex ? 'ok' : j === r.selected ? 'bad' : '';
            return <div key={j} className={`opt ${cls}`} style={{ cursor: 'default' }}><Bubble letter={'ABCDEFGH'[j]} state={cls} />
              <span style={{ flex: 1 }}>{o}</span>
              {j === r.correctIndex && <b>Correct answer</b>}{j === r.selected && j !== r.correctIndex && <b>Your answer</b>}</div>;
          })}
          {r.explanation && <p className="small">{r.explanation}</p>}
        </div>))}
    </div>
  );
}
