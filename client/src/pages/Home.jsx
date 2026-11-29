import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Alert, Bubble, Loader, QuizCard } from '../components';
import { useAuth } from '../auth';

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState(null), [recent, setRecent] = useState(null), [err, setErr] = useState('');
  useEffect(() => {
    Promise.all([api.get('/quizzes/featured'), api.get('/quizzes?limit=6')])
      .then(([f, r]) => { setFeatured(f.data); setRecent(r.data); }).catch(e => setErr(errMsg(e)));
  }, []);
  return (<>
    <section className="hero">
      <div>
        <h1>Write a quiz in five minutes. Find out what people know.</h1>
        <p>Bubble lets you build multiple-choice quizzes, share them, and take quizzes made by others. You get your score and the right answers the moment you submit.</p>
        <div className="row"><Link className="btn" to="/create">Create a quiz</Link><Link className="btn ghost" to="/quizzes">Take a quiz</Link></div>
        {!user && <p className="small" style={{ marginTop: 14 }}>Free account required to create and take quizzes. <Link to="/register">Sign up</Link></p>}
      </div>
      <div className="sheet" aria-hidden="true">
        <h3>Which planet is closest to the Sun?</h3>
        {['Venus', 'Mercury', 'Mars', 'Earth'].map((o, i) => <div key={o} className={`opt ${i === 1 ? 'sel' : ''}`}><Bubble letter={'ABCD'[i]} state={i === 1 ? 'on' : ''} />{o}</div>)}
      </div>
    </section>
    <Alert>{err}</Alert>
    {!featured && !err && <Loader />}
    {featured && <section className="block"><div className="row between"><h2>Popular right now</h2></div>
      {featured.length ? <div className="grid">{featured.map(q => <QuizCard key={q._id} q={q} />)}</div> : <p className="muted">No quizzes yet. Be the first to publish one.</p>}</section>}
    {recent && recent.length > 0 && <section className="block"><div className="row between"><h2>Recently added</h2><Link to="/quizzes">See all</Link></div>
      <div className="grid">{recent.map(q => <QuizCard key={q._id} q={q} />)}</div></section>}
  </>);
}
