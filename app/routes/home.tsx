import type { Route } from "./+types/home";
import Navbar from '~/components/Navbar';
import ResumeCard from "../components/ResumeCard";
import { usePuterStore } from '~/lib/puter';
import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind" },
    { name: "description", content: "Smart analyzer for your Dream Job" },
  ];
}

export default function Home() {
  const { auth, kv, fs } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);


  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate('/auth?next=/');
    }
  }, [auth.isAuthenticated]);

  useEffect(() => {
    const loadResumes = async () => {
      setLoadingResumes(true);

      const resumes = (await kv.list('resume:*', true)) as KVItem[];

      const parsedResumes = resumes?.map((resume) => (
        JSON.parse(resume.value) as Resume
      ))

      console.log("parsedResumes", parsedResumes);
      setResumes(parsedResumes || []);
      setLoadingResumes(false);
    }
    loadResumes();
  }, []);

  const handleDelete = (id: string) => {
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  const handleDeleteAll = async () => {
    if (confirm("Are you sure you want to permanently delete ALL resume reviews? This will also delete all uploaded resume files. This action cannot be undone.")) {
      setLoadingResumes(true);
      try {
        for (const resume of resumes) {
          await kv.delete(`resume:${resume.id}`);
          if (resume.resumePath) {
            try { await fs.delete(resume.resumePath); } catch {}
          }
          if (resume.imagePath) {
            try { await fs.delete(resume.imagePath); } catch {}
          }
        }
        setResumes([]);
      } catch (err) {
        console.error("Failed to delete all resumes:", err);
      } finally {
        setLoadingResumes(false);
      }
    }
  };

  return (
    <main className="bg-gradient min-h-screen relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-pink-400/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <Navbar />

      <section className="main-section relative z-10 w-full max-w-[1400px] mx-auto px-4">
        <div className="page-heading py-20 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight text-gradient">
            Track Your Applications
            <br className="hidden md:block" /> & Resume Ratings
          </h1>
          {!loadingResumes && resumes?.length === 0 ? (
            <h2 className="text-xl md:text-2xl text-gray-600 font-light max-w-2xl mx-auto">
              No resumes found. Start your journey by uploading your first resume to get AI-powered feedback.
            </h2>
          ): (
            <h2 className="text-xl md:text-2xl text-gray-600 font-light max-w-2xl mx-auto">
              Review your submissions and unlock actionable insights with AI.
            </h2>
          )}
        </div>
        {loadingResumes && (
          <div className="flex flex-col items-center justify-center">
            <img src="/images/resume-scan-2.gif" alt="loading" className="w-[200px]" />
          </div>
        )}

        {!loadingResumes && resumes.length > 0 && (
          <div className="w-full flex flex-col gap-4 animate-in fade-in duration-700">
            <div className="flex justify-end w-full max-w-[1400px] mx-auto px-4">
              <button
                onClick={handleDeleteAll}
                className="logout-button hover-scale text-sm font-semibold py-2.5 px-6 flex items-center gap-2"
              >
                <span>Delete All Reviews</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 justify-items-center w-full mt-6">
              {resumes.map((resume, index) => (
                <div key={resume.id} style={{ animationDelay: `${index * 100}ms` }} className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both w-full flex justify-center">
                  <ResumeCard resume={resume} onDelete={handleDelete} />
                </div>
              ))}
            </div>
          </div>
        )}

        {!loadingResumes && resumes?.length === 0 && (
          <div className="flex flex-col items-center justify-center mt-12 gap-8 animate-in fade-in zoom-in duration-700">
            <div className="glass-panel p-12 text-center max-w-lg flex flex-col items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800">Ready to boost your resume?</h3>
              <p className="text-gray-500">Upload your PDF resume to receive a comprehensive ATS score and formatting tips.</p>
              <Link to="/upload" className="primary-button hover-scale text-lg font-semibold mt-4 px-8 py-3">
                Upload Resume Now
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
