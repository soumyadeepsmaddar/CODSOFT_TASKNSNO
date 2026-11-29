import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';

export const Loader = ({ text = 'Loading…' }) => <div className="center" role="status"><div className="spinner" /><p>{text}</p></div>;
export const Alert = ({ type = 'error', children }) => children ? <div className={`alert ${type}`} role="alert">{children}</div> : null;
export const Bubble = ({ letter, state }) => <span className={`bubble ${state || ''}`} aria-hidden="true">{letter}</span>;

export function Nav() {
  const { user, logout } = useAuth(), nav = useNavigate();
  return (
    <header className="nav"><div className="wrap row">
      <Link to="/" className="brand"><Bubble letter="B" state="on" /> Bubble</Link>
      <nav className="row links">
        <NavLink to="/quizzes">Browse</NavLink>
        {user && <NavLink to="/create">Create</NavLink>}
        {user ? <>
          <NavLink to="/dashboard">{user.name.split(' ')[0]}</NavLink>
          <button className="btn ghost sm" onClick={() => { logout(); nav('/'); }}>Log out</button>
        </> : <>
          <NavLink to="/login">Log in</NavLink>
          <Link to="/register" className="btn sm">Sign up</Link>
        </>}
      </nav>
    </div></header>
  );
}

export const QuizCard = ({ q }) => (
  <article className="card quiz">
    <span className="chip">{q.category}</span>
    <h3>{q.title}</h3>
    <p className="muted">{q.description || 'No description.'}</p>
    <p className="small">By {q.creator || 'Unknown'} · {q.questionCount} question{q.questionCount === 1 ? '' : 's'}</p>
    <Link className="btn" to={`/quizzes/${q._id}/take`}>Take quiz</Link>
  </article>
);
