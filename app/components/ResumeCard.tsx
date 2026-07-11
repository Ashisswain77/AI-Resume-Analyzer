import { Link } from 'react-router';
import ScoreCircle from '../components/ScoreCircle';
import { useEffect, useState } from 'react';
import { usePuterStore } from '~/lib/puter';

interface ResumeCardProps {
  resume: Resume;
  onDelete: (id: string) => void;
}

const ResumeCard = ({
  resume: { id, companyName, jobTitle, feedback, imagePath, resumePath },
  onDelete,
}: ResumeCardProps) => {
  const { fs, kv } = usePuterStore();
  const [resumeUrl, setResumeUrl] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadResume = async () => {
      const blob = await fs.read(imagePath);
      if (!blob) return;
      let url = URL.createObjectURL(blob);
      setResumeUrl(url);
    };
    loadResume();
  }, [imagePath]);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (confirm("Are you sure you want to delete this resume review? This action cannot be undone.")) {
      setIsDeleting(true);
      try {
        // Delete key-value record using kv.delete instead of invalid kv.del
        await kv.delete(`resume:${id}`);
        // Delete original resume and rendering image from Puter Filesystem
        if (resumePath) await fs.delete(resumePath);
        if (imagePath) await fs.delete(imagePath);
      } catch (err) {
        console.error("Failed to delete files during clean up:", err);
      } finally {
        setIsDeleting(false);
        onDelete(id);
      }
    }
  };

  return (
    <Link
      to={`/resume/${id}`}
      className="glass-panel hover-scale flex flex-col gap-4 w-[350px] lg:w-[430px] xl:w-[490px] p-6 h-full min-h-[500px] relative group"
    >
      {/* Delete button absolutely positioned inside the card */}
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:border-red-100 transition-all shadow-sm md:opacity-0 md:group-hover:opacity-100 duration-200 hover:scale-110 cursor-pointer disabled:opacity-50"
        title="Delete Review"
      >
        {isDeleting ? (
          <svg className="animate-spin h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        )}
      </button>

      <div className="resume-card-header pr-10">
        <div className="flex flex-col gap-2">
          {companyName && <h2 className="text-black font-bold break-words">{companyName}</h2>}
          {jobTitle && <h3 className="text-lg break-words text-gray-500">{jobTitle}</h3>}
          {!companyName && !jobTitle && <h2 className="text-black font-bold">Resume</h2>}
        </div>
        <div className="flex-shrink-0">
          <ScoreCircle score={feedback.overallScore} />
        </div>
      </div>
      
      {resumeUrl && (
        <div className="flex-1 w-full relative overflow-hidden rounded-xl border border-gray-100 shadow-inner">
          <img
            src={resumeUrl}
            alt="resume"
            className="w-full h-full min-h-[380px] object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent pointer-events-none"></div>
        </div>
      )}
    </Link>
  );
};

export default ResumeCard;

