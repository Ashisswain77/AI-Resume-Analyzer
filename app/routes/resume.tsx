import { useEffect, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { AlignLeft, BriefcaseBusiness, Eye, FileSearch, X } from 'lucide-react';
import { usePuterStore } from '~/lib/puter';
import Navbar from '~/components/Navbar';
import ResumePreview from '~/components/ResumePreview';
import Summary from '~/components/Summary';
import Details from '~/components/Details';
import ATS from '~/components/ATS';
import { categories, type CategoryKey } from '~/lib/review';
import './resume.css';

export const meta = () => [
  { title: 'Resume review | Resumind' },
  { name: 'description', content: 'Your resume scores and job-specific feedback' },
];

function ReviewState({ message }: { message?: string }) {
  return (
    <div className="review-state" role={message ? 'alert' : 'status'}>
      {message ? (
        <>
          <FileSearch size={34} />
          <h1>Review unavailable</h1>
          <p>{message}</p>
          <button className="review-btn" onClick={() => window.location.reload()}>Try again</button>
        </>
      ) : (
        <>
          <span className="review-spinner" aria-hidden="true" />
          Loading your review…
        </>
      )}
    </div>
  );
}

function ReviewContent({ review }: { review: Resume }) {
  const { jobTitle, companyName, jobDescription, feedback } = review;
  const jobDialog = useRef<HTMLDialogElement>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState<CategoryKey[]>([]);

  function showCategory(key: CategoryKey) {
    setExpanded(open => open.includes(key) ? open : [...open, key]);
    requestAnimationFrame(() => {
      const button = document.getElementById(`review-toggle-${key}`);
      button?.focus({ preventScroll: true });
      button?.scrollIntoView({ block: 'start' });
    });
  }

  return (
    <div className="review-width">
      <div className="review-heading">
        <div>
          <h1>Resume review</h1>
          {(jobTitle || companyName) && (
            <div className="review-context">
              <BriefcaseBusiness size={17} />
              <p>
                {jobTitle}
                {jobTitle && companyName && <span aria-hidden="true"> · </span>}
                {companyName}
              </p>
            </div>
          )}
        </div>
        <div className="review-actions">
          <button className="review-btn review-mobile-preview" onClick={() => previewDialog.current?.showModal()}>
            <Eye size={17} /> View resume
          </button>
          {jobDescription?.trim() && (
            <button className="review-btn" onClick={() => jobDialog.current?.showModal()}>
              <AlignLeft size={17} /> Job description
            </button>
          )}
        </div>
      </div>

      <dialog className="review-dialog review-job" ref={jobDialog} aria-labelledby="job-heading">
        <div className="review-toolbar">
          <h2 id="job-heading">Job description</h2>
          <button className="review-icon" aria-label="Close job description" onClick={() => jobDialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <div className="review-job-body">
          {jobTitle && <h3>{jobTitle}</h3>}
          {companyName && <p>{companyName}</p>}
          <p>{jobDescription}</p>
        </div>
      </dialog>

      <div className="review-grid">
        <ResumePreview review={review} dialogRef={previewDialog} />
        <div className="review-analysis">
          <Summary feedback={feedback} onSelect={showCategory} />
          <ATS {...feedback.ATS} />
          <Details feedback={feedback} expanded={expanded} onChange={setExpanded} />
        </div>
      </div>
    </div>
  );
}

function SavedReview({ id }: { id: string }) {
  const getReview = usePuterStore(state => state.kv.get);
  const [review, setReview] = useState<Resume | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const value = await getReview(`resume:${id}`);
        if (!active) return;
        if (!value) {
          setMessage('This review was removed or belongs to another account.');
          return;
        }
        const record: Resume = JSON.parse(value);
        const data = record.feedback;
        const groups = [data?.ATS, ...categories.map(({ key }) => data?.[key])];
        if (!Number.isFinite(data?.overallScore) ||
          groups.some(group => !Number.isFinite(group?.score) || !Array.isArray(group?.tips))) {
          setMessage('This analysis is incomplete. Start a new review to get your scores.');
          return;
        }
        setReview(record);
      } catch {
        if (active) setMessage('We couldn’t load the saved review. Check your connection and try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [getReview, id]);

  return review ? <ReviewContent review={review} /> : <ReviewState message={message} />;
}

export default function ResumeReview() {
  const { id } = useParams();
  const { auth, isLoading, error } = usePuterStore();
  return (
    <main className="review-page">
      <Navbar page="review" />
      {isLoading ? <ReviewState /> : error && !auth.isAuthenticated ? (
        <ReviewState message="We couldn’t connect to your account. Please try again." />
      ) : !auth.isAuthenticated ? (
        <Navigate replace to={`/auth?next=/resume/${id}`} />
      ) : (
        <SavedReview key={`${auth.user?.uuid}-${id}`} id={id!} />
      )}
    </main>
  );
}
