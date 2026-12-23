import { useEffect, useState, type RefObject } from 'react';
import { Download, ExternalLink, FileText, Maximize2, Minus, Plus, X } from 'lucide-react';
import { usePuterStore } from '~/lib/puter';

function useAttachment(path: string, mimeType: string) {
  const read = usePuterStore(state => state.fs.read);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    async function load() {
      setUrl(null);
      try {
        const blob = path && await read(path);
        if (!active) return;
        if (blob) objectUrl = URL.createObjectURL(blob.slice(0, blob.size, mimeType));
      } catch {
        // The rest of the review is still usable when an attachment is missing.
      }
      if (active) setUrl(objectUrl);
    }
    load();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [read, path, mimeType]);

  return url;
}

interface PreviewProps {
  review: Resume;
  dialogRef: RefObject<HTMLDialogElement | null>;
}

export default function ResumePreview({ review, dialogRef }: PreviewProps) {
  const image = useAttachment(review.imagePath, 'image/png');
  const pdf = useAttachment(review.resumePath, 'application/pdf');
  const [zoom, setZoom] = useState(100);
  const [imageFailed, setImageFailed] = useState(false);
  const filename = review.resumePath?.split('/').pop() || 'resume.pdf';

  function viewer(expanded: boolean) {
    const hasImage = image && !imageFailed;
    return (
      <>
        <div className="review-toolbar">
          <h2><FileText size={20} className="review-accent" /> Resume preview</h2>
          <div className="review-tools">
            {hasImage && (
              <>
                <button className="review-icon" aria-label="Zoom out" title="Zoom out" disabled={zoom <= 75} onClick={() => setZoom(zoom - 25)}>
                  <Minus size={16} />
                </button>
                <button className="review-icon review-zoom" title="Reset zoom" aria-label={`Reset zoom, currently ${zoom}%`} onClick={() => setZoom(100)}>
                  {zoom}%
                </button>
                <button className="review-icon" aria-label="Zoom in" title="Zoom in" disabled={zoom >= 200} onClick={() => setZoom(zoom + 25)}>
                  <Plus size={16} />
                </button>
                <span className="review-divider" />
              </>
            )}
            {pdf && (
              <a className="review-icon" download={filename} href={pdf} title="Download original PDF" aria-label="Download original PDF">
                <Download size={17} />
              </a>
            )}
            {expanded ? (
              <button className="review-icon" aria-label="Close preview" title="Close preview" onClick={() => dialogRef.current?.close()}>
                <X size={20} />
              </button>
            ) : (
              <button className="review-icon" aria-label="Expand preview" title="Expand preview" onClick={() => dialogRef.current?.showModal()}>
                <Maximize2 size={17} />
              </button>
            )}
          </div>
        </div>
        <div className="review-canvas" tabIndex={0} role="region" aria-label="Resume first page">
          {hasImage ? (
            <img
              src={image}
              alt="First page of the submitted resume"
              style={{ width: `${zoom}%` }}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <p role="status">{image === null ? 'Loading preview…' : 'Preview unavailable'}</p>
          )}
        </div>
        <div className="review-file">
          <span>Page 1</span>
          {pdf ? (
            <a href={pdf} target="_blank" rel="noopener noreferrer">
              Open full PDF <ExternalLink size={14} />
            </a>
          ) : <span>{pdf === null ? 'Loading PDF…' : 'PDF unavailable'}</span>}
        </div>
      </>
    );
  }

  return (
    <>
      <aside aria-label="Resume document" className="review-panel review-preview">
        {viewer(false)}
      </aside>
      <dialog ref={dialogRef} aria-label="Expanded resume preview" className="review-dialog review-preview">
        {viewer(true)}
      </dialog>
    </>
  );
}
