import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowUpDown, ChartNoAxesColumn, ChevronDown, CircleAlert, Files, Plus, ScanLine, Search, Trash2 } from 'lucide-react';
import ResumeCard from '~/components/ResumeCard';
import ResumeIllustration from '~/components/ResumeIllustration';
import Workspace from '~/components/Workspace';
import { usePuterStore } from '~/lib/puter';
import './home.css';

export const meta = () => [
  { title: 'Dashboard | Resumind' },
  { name: 'description', content: 'Your saved resume reviews and ATS scores.' },
];

function Overview({ reviews }: { reviews: Resume[] }) {
  const average = (score: (review: Resume) => number) =>
    Math.round(reviews.reduce((sum, review) => sum + score(review), 0) / reviews.length);

  return (
    <dl className="dashboard-stats">
      <div className="review-panel">
        <dt><Files size={23} /> Total reviews</dt>
        <dd>{reviews.length}</dd>
      </div>
      <div className="review-panel">
        <dt><ChartNoAxesColumn size={23} /> Average score</dt>
        <dd>{average(r => r.feedback.overallScore)} <span>/ 100</span></dd>
      </div>
      <div className="review-panel">
        <dt><ScanLine size={23} /> Average ATS</dt>
        <dd>{average(r => r.feedback.ATS.score)} <span>/ 100</span></dd>
      </div>
    </dl>
  );
}

function parseReview(item: KVItem | string): Resume[] {
  if (typeof item === 'string') return [];
  try {
    const record: Resume = JSON.parse(item.value);
    if (!record?.id || item.key !== `resume:${record.id}` ||
        !Number.isFinite(record.feedback?.overallScore) || !Number.isFinite(record.feedback?.ATS?.score) ||
        typeof (record.jobTitle ?? '') !== 'string' || typeof (record.companyName ?? '') !== 'string') return [];
    return [record];
  } catch {
    return [];
  }
}

function SavedReviews() {
  const { kv, fs } = usePuterStore();
  const [reviews, setReviews] = useState<Resume[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('default');
  const [limit, setLimit] = useState(10);
  const [selection, setSelection] = useState<Resume[]>([]);
  const [deleting, setDeleting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const items = await kv.list('resume:*', true);
        if (!active) return;
        if (!items) throw new Error();
        const saved = items.flatMap(parseReview);
        if (saved.length < items.length) setError('Some saved reviews could not be read.');
        setReviews(saved);
      } catch {
        if (active) setError('We couldn’t load your reviews. Check your connection and try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [kv]);

  function confirmDelete(items: Resume[]) {
    setSelection(items);
    dialog.current?.showModal();
  }

  async function deleteSelected() {
    dialog.current?.close();
    setDeleting(true);
    let failed = false;
    const removed = new Set<string>();
    for (const review of selection) {
      try {
        if (!(await kv.delete(`resume:${review.id}`))) throw new Error();
        removed.add(review.id);
        const paths = [review.resumePath, review.imagePath].filter(Boolean);
        const files = await Promise.allSettled(paths.map(path => fs.delete(path)));
        if (files.some(file => file.status === 'rejected')) failed = true;
      } catch {
        failed = true;
      }
    }
    setReviews(current => current?.filter(item => !removed.has(item.id)) ?? []);
    if (failed) setError('Some reviews or files could not be deleted. Check your Puter storage.');
    setDeleting(false);
    setSelection([]);
  }

  if (!reviews) {
    return (
      <div className="review-state" role={error ? 'alert' : 'status'}>
        {error || <><span className="review-spinner" /> Loading reviews…</>}
        {error && <button className="review-btn" onClick={() => window.location.reload()}>Try again</button>}
      </div>
    );
  }

  const term = query.trim().toLowerCase();
  const matches = reviews.filter(({ jobTitle, companyName }) =>
    `${jobTitle || ''} ${companyName || ''}`.toLowerCase().includes(term));
  if (sort === 'score') matches.sort((a, b) => b.feedback.overallScore - a.feedback.overallScore);
  if (sort === 'ats') matches.sort((a, b) => b.feedback.ATS.score - a.feedback.ATS.score);
  if (sort === 'role') matches.sort((a, b) => (a.jobTitle || '').localeCompare(b.jobTitle || ''));

  return (
    <>
      {error && <p className="review-notice" role="alert"><CircleAlert size={17} />{error}</p>}
      {!reviews.length ? (
        <section className="review-panel dashboard-empty">
          <ResumeIllustration />
          <h2>{error ? 'No reviews to display' : 'Get your first resume review'}</h2>
          <p>Upload a PDF and add a job description to see your scores and suggestions here.</p>
          <Link to="/upload" className="review-btn review-primary"><Plus size={18} /> New review</Link>
        </section>
      ) : (
        <>
          <Overview reviews={reviews} />
          <section className="review-panel dashboard-library" aria-labelledby="reviews-heading">
            <div className="dashboard-tools">
              <h2 id="reviews-heading">Saved reviews</h2>
              <label className="dashboard-search">
                <Search size={17} />
                <input type="search" aria-label="Search by role or company" placeholder="Role or company"
                  value={query} onChange={event => { setQuery(event.target.value); setLimit(10); }} />
              </label>
              <label className="dashboard-sort">
                <ArrowUpDown size={16} />
                <select className="review-btn" aria-label="Sort reviews" value={sort}
                  onChange={event => { setSort(event.target.value); setLimit(10); }}>
                  <option value="default">Sort by</option>
                  <option value="score">Highest score</option>
                  <option value="ats">Highest ATS</option>
                  <option value="role">Role A–Z</option>
                </select>
                <ChevronDown size={15} />
              </label>
            </div>
            {matches.length ? (
              <ul>
                {matches.slice(0, limit).map(review => (
                  <ResumeCard key={review.id} resume={review} disabled={deleting} onDelete={() => confirmDelete([review])} />
                ))}
              </ul>
            ) : (
              <div className="dashboard-empty" role="status">
                <Search size={26} />
                <h3>No matching reviews</h3>
                <button className="review-btn" onClick={() => setQuery('')}>Clear search</button>
              </div>
            )}
            {matches.length > limit && (
              <button className="review-btn dashboard-more" onClick={() => setLimit(limit + 10)}>Show more reviews</button>
            )}
          </section>
          {deleting ? <p role="status" className="dashboard-clear">Deleting…</p> : !term && reviews.length > 1 && (
            <button className="dashboard-clear" onClick={() => confirmDelete(reviews)}>
              <Trash2 size={15} /> Delete all reviews
            </button>
          )}
          <dialog className="review-dialog dashboard-dialog" ref={dialog} aria-labelledby="delete-title" aria-describedby="delete-body">
            <h2 id="delete-title">{selection.length > 1 ? `Delete all ${selection.length} reviews?` : 'Delete this review?'}</h2>
            <p id="delete-body">
              {selection.length > 1
                ? 'This permanently removes all listed reviews, PDFs and previews from Puter.'
                : 'This permanently removes the review, PDF and preview from Puter.'}
              {' '}You can’t undo this action.
            </p>
            <div>
              <button className="review-btn" onClick={() => dialog.current?.close()}>Cancel</button>
              <button className="review-btn" onClick={deleteSelected}>Delete</button>
            </div>
          </dialog>
        </>
      )}
    </>
  );
}

export default function Home() {
  return <Workspace page="dashboard"><SavedReviews /></Workspace>;
}
