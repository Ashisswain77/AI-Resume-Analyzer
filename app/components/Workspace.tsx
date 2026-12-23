import { Fragment, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { usePuterStore } from '~/lib/puter';
import Navbar from './Navbar';

interface WorkspaceProps {
  page: 'dashboard' | 'upload';
  children: ReactNode;
}

export default function Workspace({ page, children }: WorkspaceProps) {
  const { auth, isLoading, error } = usePuterStore();
  const next = page === 'dashboard' ? '/' : '/upload';

  return (
    <main className="review-page">
      <Navbar page={page} />
      <div className={`review-width ${page}-page`}>
        <div className="review-heading">
          <div>
            <h1>{page === 'dashboard' ? 'Dashboard' : 'New review'}</h1>
            <p className="review-context">
              {page === 'dashboard'
                ? 'Compare your resume scores and revisit feedback for each role.'
                : 'Add your resume and the job details to get tailored feedback.'}
            </p>
          </div>
        </div>
        {isLoading ? (
          <div role="status" className="review-state"><span className="review-spinner" /> Connecting…</div>
        ) : error && !auth.isAuthenticated ? (
          <div role="alert" className="review-state">
            We couldn’t connect to your account.
            <button className="review-btn" onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : !auth.isAuthenticated ? (
          <Navigate replace to={`/auth?next=${next}`} />
        ) : <Fragment key={auth.user?.uuid}>{children}</Fragment>}
      </div>
    </main>
  );
}
