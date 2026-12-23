import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { formatSize } from '~/lib/utils';
import ResumeIllustration from './ResumeIllustration';

interface FileUploaderProps {
  file: File | null;
  disabled: boolean;
  onFileSelect: (file: File | null) => void;
}

export default function FileUploader({ file, disabled, onFileSelect }: FileUploaderProps) {
  const [error, setError] = useState('');
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    disabled,
    multiple: false,
    accept: { 'application/pdf': ['.pdf'] },
    minSize: 1,
    maxSize: 20 * 1024 * 1024,
    onDrop(accepted, rejected) {
      if (rejected.length) {
        const code = rejected[0].errors[0].code;
        setError(code === 'file-too-large' ? 'Choose a PDF smaller than 20 MB.'
          : code === 'file-too-small' ? 'This PDF is empty. Choose another file.'
          : 'Choose one PDF file.');
        return;
      }
      if (accepted.length) {
        setError('');
        onFileSelect(accepted[0]);
      }
    },
  });

  return (
    <div className="upload-picker">
      <input {...getInputProps({ 'aria-hidden': true })} />
      {file ? (
        <div className="upload-selected">
          <button type="button" className="review-icon" aria-label="Remove PDF" title="Remove PDF"
            disabled={disabled} onClick={() => { setError(''); onFileSelect(null); }}>
            <X size={19} />
          </button>
          <CircleCheck size={38} />
          <p>{file.name}</p>
          <span>PDF · {formatSize(file.size)}</span>
          <button type="button" className="review-btn" onClick={open} disabled={disabled}>Change PDF</button>
        </div>
      ) : (
        <div {...getRootProps({
          role: 'button', 'aria-label': 'Choose PDF or drop a resume here, up to 20 MB',
          className: `upload-drop${isDragActive ? ' dragging' : ''}`,
        })}>
          <ResumeIllustration upload />
          <p>{isDragActive ? 'Drop your PDF here' : 'Drag and drop your resume'}</p>
          <span>PDF only · Up to 20 MB</span>
          <span className="review-btn">Choose PDF</span>
        </div>
      )}
      {error && <p className="review-notice" role="alert"><CircleAlert size={17} />{error}</p>}
    </div>
  );
}
