import { useEffect, useState } from 'react';
import api, { errMsg, CATEGORIES } from '../api';
import { Alert, Loader, QuizCard } from '../components';

export default function Quizzes() {
  const [search, setSearch] = useState(''), [category, setCategory] = useState(''), [list, setList] = useState(null), [err, setErr] = useState('');
  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/quizzes', { params: { search, category } }).then(r => { setList(r.data); setErr(''); }).catch(e => setErr(errMsg(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [search, category]);
  return (<>
    <h1 style={{ fontSize: '2.4rem' }}>Browse quizzes</h1>
    <div className="row" style={{ margin: '18px 0 24px' }}>
      <input style={{ flex: '2 1 240px' }} placeholder="Search by title" aria-label="Search by title" value={search} onChange={e => setSearch(e.target.value)} />
      <select style={{ flex: '1 1 160px' }} aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All categories</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}
      </select>
    </div>
    <Alert>{err}</Alert>
    {!list && !err && <Loader />}
    {list && (list.length ? <div className="grid">{list.map(q => <QuizCard key={q._id} q={q} />)}</div>
      : <p className="muted">No quizzes match. Try a different title or category.</p>)}
  </>);
}
