import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, FileText, Trash2 } from 'lucide-react';
import { useAttachment } from '~/lib/useAttachment';
import ScoreCircle from './ScoreCircle';

interface ResumeCardProps {
  resume: Resume;
  onDelete: () => void;
  disabled: boolean;
}

export default function ResumeCard({ resume, onDelete, disabled }: ResumeCardProps) {
  const { id, jobTitle, companyName, feedback, imagePath } = resume;
  const image = useAttachment(imagePath, 'image/png');
  const [failed, setFailed] = useState(false);
  const title = jobTitle || companyName || 'Resume';
  const ats = feedback.ATS.score;

  return (
    <li className="saved-review">
      <Link className="saved-review-link" to={`/resume/${id}`}>
        <div className="saved-job">
          <div className="saved-thumbnail" aria-hidden="true">
            {image && !failed
              ? <img src={image} alt="" onError={() => setFailed(true)} />
              : <FileText size={24} />}
          </div>
          <div>
            <h3>{title}</h3>
            {jobTitle && companyName && <p>{companyName}</p>}
          </div>
        </div>
        <div className="saved-score">
          <ScoreCircle score={feedback.overallScore} />
          <div>
            <span className="saved-label">Overall score</span>
            <strong>{feedback.overallScore}</strong><span> / 100</span>
          </div>
        </div>
        <div className="saved-ats">
          <span className="saved-label">ATS score</span>
          <span className={`review-ats-score ${ats >= 70 ? 'positive' : 'improve'}`}>
            <strong>{ats}</strong>/100
          </span>
        </div>
        <span className="saved-action">View review <ArrowRight size={17} /></span>
      </Link>
      <button className="review-icon saved-delete" aria-label={`Delete review for ${title}`} title="Delete review"
        disabled={disabled} onClick={onDelete}>
        <Trash2 size={17} />
      </button>
    </li>
  );
}

