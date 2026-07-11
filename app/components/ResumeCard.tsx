import { Link } from 'react-router';
import ScoreCircle from '../components/ScoreCircle';
import { useEffect, useState } from 'react';
import { usePuterStore } from '~/lib/puter';

const ResumeCard = ({
                      resume: { id, companyName, jobTitle, feedback, imagePath },
                    }: {
  resume: Resume;
}) => {
  const { fs } = usePuterStore();
  const [resumeUrl, setResumeUrl] =  useState('');


  useEffect(() => {
    const loadResume = async ()=> {
      const blob = await fs.read(imagePath);
      if(!blob) return;
      let url = URL.createObjectURL(blob);
      setResumeUrl(url);
    }
    loadResume();
  }, [imagePath]);

  return (
    <Link
      to={`/resume/${id}`}
      className="glass-panel hover-scale flex flex-col gap-4 w-[350px] lg:w-[430px] xl:w-[490px] p-6 h-full min-h-[500px]"
    >
      <div className="resume-card-header">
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
          <div className="flex-1 w-full relative overflow-hidden rounded-xl border border-gray-100 shadow-inner group">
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
