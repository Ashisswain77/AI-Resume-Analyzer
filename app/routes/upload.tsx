import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { BriefcaseBusiness, CircleAlert, FileText, ShieldCheck, Sparkles } from 'lucide-react';
import Workspace from '~/components/Workspace';
import FileUploader from '~/components/FileUploader';
import { usePuterStore } from '~/lib/puter';
import { convertPdfToImage, extractTextFromPdf } from '~/lib/pdf2img';
import { generateUUID } from '~/lib/utils';
import './upload.css';

export const meta = () => [
  { title: 'New review | Resumind' },
  { name: 'description', content: 'Upload a PDF resume and add a job description for tailored feedback.' },
];

const steps = ['Reading your PDF…', 'Analyzing your resume with Gemini…', 'Saving your review…'];

function UploadForm() {
  const { fs, kv } = usePuterStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [length, setLength] = useState(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step || !file) return;

    const form = new FormData(event.currentTarget);
    const companyName = String(form.get('company-name') ?? '').trim();
    const jobTitle = String(form.get('job-title') ?? '').trim();
    const jobDescription = String(form.get('job-description') ?? '').trim();
    if (!companyName || !jobTitle || !jobDescription) {
      setError('Enter the company, job title and job description.');
      return;
    }

    setError('');
    try {
      setStep(1);
      const resumeText = (await extractTextFromPdf(file)).trim();
      if (!resumeText) {
        throw new Error('No readable text found. Please use a PDF with selectable text.');
      }

      setStep(2);
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle, jobDescription, resumeText }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.feedback) {
        throw new Error(result?.error || 'Analysis failed. Please try again.');
      }

      setStep(3);
      const preview = await convertPdfToImage(file);
      if (!preview.file) throw new Error('Unable to create the PDF preview.');
      URL.revokeObjectURL(preview.imageUrl);
      const original = await fs.upload([file]);
      if (!original?.path) throw new Error('Unable to save the PDF.');
      const image = await fs.upload([preview.file]);
      if (!image?.path) throw new Error('Unable to save the preview.');

      const id = generateUUID();
      const review = {
        id, companyName, jobTitle, jobDescription,
        resumePath: original.path,
        imagePath: image.path,
        feedback: result.feedback as Feedback,
      };
      const saved = await kv.set(`resume:${id}`, JSON.stringify(review));
      if (!saved) throw new Error('Unable to save your review.');
      navigate(`/resume/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to finish the review. Please try again.');
      setStep(0);
    }
  }

  return (
    <form id="upload-form" onSubmit={handleSubmit} className="upload-form">
      <section className="review-panel upload-document" aria-labelledby="resume-heading">
        <h2 id="resume-heading"><FileText size={21} /> Resume</h2>
        <FileUploader file={file} disabled={!!step} onFileSelect={next => { setFile(next); setError(''); }} />
        <div className="upload-privacy">
          <ShieldCheck size={19} />
          <div>
            <h3>Before you upload</h3>
            <p>On the Gemini free tier, use only synthetic or fully anonymized resumes and job descriptions. Remove personal, sensitive and confidential information.</p>
            <p>Gemini analyzes the resume text and job details. Puter stores your PDF, preview and review.</p>
          </div>
        </div>
      </section>
      <section className="review-panel upload-job" aria-labelledby="job-heading">
        <h2 id="job-heading"><BriefcaseBusiness size={21} /> Job details</h2>
        <fieldset disabled={!!step}>
          <div>
            <label htmlFor="company-name">Company name</label>
            <input id="company-name" name="company-name" placeholder="e.g. Acme" required />
          </div>
          <div>
            <label htmlFor="job-title">Job title</label>
            <input id="job-title" name="job-title" placeholder="e.g. Frontend Developer" maxLength={300} required />
          </div>
          <div className="upload-description">
            <label htmlFor="job-description">Job description</label>
            <textarea
              id="job-description" name="job-description" rows={8} maxLength={30000}
              placeholder="Paste the responsibilities, requirements and skills from the job posting."
              onChange={event => setLength(event.target.value.length)}
              aria-describedby="description-length" required
            />
            <span id="description-length">{length.toLocaleString('en-US')} / 30,000</span>
          </div>
        </fieldset>
        {error && <p className="review-notice" role="alert"><CircleAlert size={17} />{error}</p>}
        <div className="upload-actions">
          {step ? (
            <div className="upload-progress" role="status">
              <span className="review-spinner" />
              {steps[step - 1]}
              <span>{step} / {steps.length}</span>
            </div>
          ) : (
            <>
              <Link to="/" className="review-btn">Cancel</Link>
              <button className="review-btn review-primary" type="submit" disabled={!file}>
                <Sparkles size={18} /> Analyze resume
              </button>
            </>
          )}
        </div>
      </section>
    </form>
  );
}

export default function Upload() {
  return <Workspace page="upload"><UploadForm /></Workspace>;
}
