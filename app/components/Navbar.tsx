import { Link, useNavigate } from 'react-router';
import { ArrowLeft, LogOut, Plus } from 'lucide-react';
import { usePuterStore } from '~/lib/puter';
import './workspace.css';

export default function Navbar({ page }: { page: 'dashboard' | 'upload' | 'review' }) {
  const { auth, isLoading } = usePuterStore();
  const navigate = useNavigate();

  async function signOut() {
    await auth.signOut();
    if (!usePuterStore.getState().error) navigate('/auth?logout=true', { replace: true });
  }

  return (
    <header className="review-header">
      <nav className="review-width" aria-label="Main navigation">
        <Link to="/" className="review-brand" aria-label="Resumind home">
          <svg viewBox="0 0 36 36" width="34" height="34" fill="none" aria-hidden="true">
            <path fill="#aaa3ff" d="M4 9.5 17 2a2 2 0 0 1 2 0l13 7.5v5L18 23 4 14.5z" />
            <path fill="#776bf5" d="m4 9.5 14 8 14-8v8l-14 8-14-8z" />
            <path fill="currentColor" d="m4 20 14 8 14-8v6.5L19 34a2 2 0 0 1-2 0L4 26.5z" />
          </svg>
          <span>Resumind</span>
        </Link>
        {page !== 'dashboard' && (
          <Link to="/" className="review-back"><ArrowLeft size={17} /> Dashboard</Link>
        )}
        {page !== 'upload' && (
          <Link to="/upload" className="review-btn review-primary"><Plus size={18} /> New review</Link>
        )}
        {page !== 'review' && auth.isAuthenticated && (
          <button className="review-logout" aria-label="Log out" title="Log out" disabled={isLoading} onClick={signOut}>
            <LogOut size={18} /> <span>Log out</span>
          </button>
        )}
      </nav>
    </header>
  );
}
