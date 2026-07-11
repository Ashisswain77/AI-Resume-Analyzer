import Navbar from '~/components/Navbar';
import { useState, type FormEvent } from 'react';
import FileUploader from '~/components/FileUploader';
import { usePuterStore } from '~/lib/puter';
import {useNavigate} from 'react-router';
import { convertPdfToImage, extractTextFromPdf } from '~/lib/pdf2img';
import { generateUUID } from '~/lib/utils';

const Upload = () => {
  const {auth, isLoading, fs, ai, kv} = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [pendingAnalysis, setPendingAnalysis] = useState<{
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
  } | null>(null);


  const handleFileSelect = (file: File | null) => {
    setFile(file)
  }
  const handleAnalyze = async ({companyName, jobTitle, jobDescription, file} : {companyName: string, jobTitle: string, jobDescription: string, file: File }) => {
    setIsProcessing(true);

    setStatusText('Uploading file...');
    const uploadedFile = await fs.upload([file]);
    if(!uploadedFile) return setStatusText('ERROR: Failed to upload file.');

    setStatusText('Converting to image...');
    const imageFile = await convertPdfToImage(file);
    console.log('[convertPdfToImage] Result:', imageFile);
    if(!imageFile.file) return setStatusText('ERROR: Failed to convert pdf to image.');

    setStatusText('Uploading the image...');
    const uploadedImage = await fs.upload([imageFile.file]);
    if(!uploadedImage) return setStatusText('ERROR: Failed to upload image.');

    setStatusText('Preparing Data...');

    const uuid = generateUUID();
    const data: any = {
      id: uuid,
      resumePath: uploadedFile.path,
      imagePath: uploadedImage.path,
      companyName, jobTitle, jobDescription,
      feedback: '',
    }
    await kv.set( `resume:${uuid}`, JSON.stringify(data));
    setStatusText('Analyzing...');

    try {
      const resumeText = await extractTextFromPdf(file);
      const clientApiKey = await kv.get('NVIDIA_API_KEY');

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle, jobDescription, resumeText, clientApiKey })
      });

      if (!response.ok) {
        const err = await response.json();
        if (err.error && err.error.includes("NVIDIA_API_KEY is not set on the server")) {
          setPendingAnalysis({ companyName, jobTitle, jobDescription, file });
          setShowApiKeyInput(true);
          setIsProcessing(false);
          return;
        }
        throw new Error(err.error || 'Failed to analyze resume');
      }

      const result = await response.json();
      data.feedback = JSON.parse(result.feedback);
    } catch (error: any) {
      console.error(error);
      setIsProcessing(false);
      return setStatusText(`ERROR: ${error.message || 'Failed to analyze resume'}`);
    }

    await kv.set( `resume:${uuid}`, JSON.stringify(data));
    setStatusText('Analysis complete, redirecting...');
    console.log(data);
    navigate(`/resume/${uuid}`);
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget.closest('form');
    if(!form) return;
    const formData = new FormData(form);

    const companyName = formData.get('company-name') as string;
    const jobTitle = formData.get('job-title') as string;
    const jobDescription = formData.get('job-description') as string;

   if(!file) return;

   handleAnalyze({companyName, jobTitle, jobDescription, file });
  };

  const handleSaveApiKey = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const key = formData.get('api-key') as string;
    if (!key) return;

    await kv.set('NVIDIA_API_KEY', key);
    setShowApiKeyInput(false);
    if (pendingAnalysis) {
      handleAnalyze(pendingAnalysis);
    }
  };

  return (
    <main className="bg-gradient min-h-screen relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-pink-400/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <Navbar />

      <section className="main-section relative z-10 w-full max-w-[1400px] mx-auto px-4">
        <div className="page-heading py-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-gradient whitespace-nowrap">
            Smart Feedback for Your Dream Job
          </h1>

          {isProcessing ? (
            <>
              <h2 className="text-xl mb-6 text-gray-600 animate-in fade-in">{statusText}</h2>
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

          {!isProcessing && showApiKeyInput && (
            <div className="w-full max-w-2xl mx-auto glass-panel p-10 animate-in fade-in zoom-in duration-700">
              <form onSubmit={handleSaveApiKey} className="flex flex-col gap-6">
                <div className="text-center flex flex-col gap-2">
                  <h3 className="text-2xl font-bold text-gray-800">Enter NVIDIA API Key</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    This server does not have a global NVIDIA API Key configured. Please enter your personal NVIDIA API Key to analyze your resume. It will be stored securely in your private Puter cloud storage.
                  </p>
                </div>
                <div className="form-div">
                  <label htmlFor="api-key" className="text-sm font-semibold text-gray-700 mb-1 ml-1 uppercase tracking-wider">NVIDIA API Key</label>
                  <input
                    type="password"
                    name="api-key"
                    id="api-key"
                    placeholder="nvapi-..."
                    className="transition-all hover:shadow-md focus:shadow-md focus:ring-2 focus:ring-blue-400/50"
                    required
                  />
                </div>
                <div className="flex gap-4 w-full">
                  <button 
                    type="button"
                    onClick={() => { setShowApiKeyInput(false); setStatusText(''); }}
                    className="secondary-button py-3 text-lg font-semibold w-1/2"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="primary-button py-3 text-lg font-semibold w-1/2 transition-all hover:primary-gradient-hover"
                  >
                    Save & Analyze
                  </button>
                </div>
              </form>
            </div>
          )}

          {!isProcessing && !showApiKeyInput && (
            <div className="w-full max-w-2xl mx-auto glass-panel p-10 animate-in fade-in zoom-in duration-700">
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
                    placeholder="Paste job description here"
                    className="transition-all hover:shadow-md focus:shadow-md focus:ring-2 focus:ring-blue-400/50 resize-none"
                    required
                  />
                </div>
                <div className="form-div">
                  <label htmlFor="uploader" className="text-sm font-semibold text-gray-700 mb-1 ml-1 uppercase tracking-wider">Upload Resume (PDF)</label>
                  <FileUploader onFileSelect={handleFileSelect} />
                </div>
                <button 
                  className="primary-button mt-4 py-3 text-lg font-semibold transition-all hover:primary-gradient-hover"
                  type="submit"
                  disabled={!file}
                >
                  Analyze Resume
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Upload;
