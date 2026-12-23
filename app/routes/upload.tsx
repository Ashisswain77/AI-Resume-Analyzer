import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import Navbar from '~/components/Navbar';
import FileUploader from '~/components/FileUploader';
import { usePuterStore } from '~/lib/puter';
import { convertPdfToImage, extractTextFromPdf } from '~/lib/pdf2img';
import { generateUUID } from '~/lib/utils';

const Upload = () => {
  const { auth, isLoading, fs, kv } = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isProcessing || isLoading || !file) return;
    if (!auth.isAuthenticated) {
      navigate('/auth?next=/upload');
      return;
    }

    const form = new FormData(event.currentTarget);
    const companyName = String(form.get('company-name') ?? '').trim();
    const jobTitle = String(form.get('job-title') ?? '').trim();
    const jobDescription = String(form.get('job-description') ?? '').trim();

    setError('');
    setIsProcessing(true);
    try {
      setStatusText('Reading your resume...');
      const resumeText = (await extractTextFromPdf(file)).trim();
      if (!resumeText) {
        throw new Error('No readable text found. Please use a PDF with selectable text.');
      }

      setStatusText('Analyzing your resume with Gemini 3.5 Flash-Lite...');
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle, jobDescription, resumeText }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.feedback) {
        throw new Error(result?.error || 'Analysis failed. Please try again.');
      }

      setStatusText('Saving your review...');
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
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="bg-gradient min-h-screen relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-pink-400/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <Navbar />

      <section className="main-section relative z-10 w-full max-w-[1400px] mx-auto px-4">
        <div className="page-heading w-full min-w-0 py-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-gradient">
            Smart Feedback for Your Dream Job
          </h1>

          {isProcessing ? (
            <>
              <h2 role="status" className="text-xl mb-6 text-gray-600 animate-in fade-in">{statusText}</h2>
              <img
                src="/images/resume-scan.gif"
                alt="Scanning..."
                className="w-full max-w-md mx-auto rounded-2xl shadow-lg animate-in fade-in"
              />
            </>
          ) : (
            <h2 className="text-lg md:text-xl text-gray-600 font-light mb-8 max-w-2xl mx-auto">
              Drop your resume for an ATS Score and personalized improvement tips
            </h2>
          )}

          {error && <p role="alert" className="text-red-700 font-medium">{error}</p>}
          <div hidden={isProcessing} className="w-full max-w-2xl mx-auto glass-panel p-5 sm:p-10">
            <form
              id="upload-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-6"
            >
              <div className="form-div">
                <label htmlFor="company-name" className="text-sm font-semibold text-gray-700 mb-1 ml-1 uppercase tracking-wider">Company Name</label>
                <input
                  type="text"
                  name="company-name"
                  id="company-name"
                  placeholder="Enter company name"
                  className="transition-all hover:shadow-md focus:shadow-md focus:ring-2 focus:ring-blue-400/50"
                  required
                />
              </div>
              <div className="form-div">
                <label htmlFor="job-title" className="text-sm font-semibold text-gray-700 mb-1 ml-1 uppercase tracking-wider">Job Title</label>
                <input
                  type="text"
                  name="job-title"
                  id="job-title"
                  maxLength={300}
                  placeholder="Enter job title"
                  className="transition-all hover:shadow-md focus:shadow-md focus:ring-2 focus:ring-blue-400/50"
                  required
                />
              </div>
              <div className="form-div">
                <label htmlFor="job-description" className="text-sm font-semibold text-gray-700 mb-1 ml-1 uppercase tracking-wider">Job Description</label>
                <textarea
                  rows={5}
                  name="job-description"
                  id="job-description"
                  maxLength={30000}
                  placeholder="Paste job description here"
                  className="transition-all hover:shadow-md focus:shadow-md focus:ring-2 focus:ring-blue-400/50 resize-none"
                  required
                />
              </div>
              <div className="form-div">
                <label htmlFor="uploader" className="text-sm font-semibold text-gray-700 mb-1 ml-1 uppercase tracking-wider">Upload Resume (PDF)</label>
                <FileUploader onFileSelect={setFile} />
              </div>
              <p className="text-sm text-gray-600">
                Gemini analyzes the extracted resume text and job details. Puter saves your PDF, preview and review.
                On the Gemini free tier, use only synthetic or fully anonymized documents and job descriptions.
                Leave out personal, sensitive and confidential information.
              </p>
              <button
                className="primary-button mt-4 py-3 text-lg font-semibold transition-all hover:primary-gradient-hover"
                type="submit"
                disabled={!file || isProcessing || isLoading}
              >
                Analyze Resume
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Upload;
