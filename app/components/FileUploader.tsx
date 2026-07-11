import {useState, useCallback} from "react";
import {useDropzone} from 'react-dropzone';
import { formatSize } from '~/lib/utils';

interface FileUploaderProps {
  onFileSelect?: (file: File | null) => void;
}

const FileUploader = ({onFileSelect}: FileUploaderProps) => {

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file  = acceptedFiles[0] || null;

    onFileSelect?.(file);
  }, [onFileSelect]);

  const maxFileSize = 20 * 1024 * 1024;

  const {getRootProps, getInputProps, isDragActive, acceptedFiles} = useDropzone({
    onDrop,
    multiple: false,
    accept: {'application/pdf': ['.pdf']},
    maxSize: maxFileSize,
  })

  const file = acceptedFiles[0] || null;
    return (
        <div className="w-full relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-[24px] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div {...getRootProps()} className={`relative w-full bg-white/60 backdrop-blur-md border-2 border-dashed rounded-[20px] transition-all duration-300 p-8 text-center cursor-pointer ${isDragActive ? 'border-blue-500 bg-blue-50/50' : 'border-gray-300 hover:border-blue-400'}`}>
            <input {...getInputProps()} />
            <div className="space-y-6">
              {file ? (
                <div className="uploader-selected-file" onClick={(e) => {e.stopPropagation();} }>

                  <img src="/images/pdf.png" alt="pdf" className="size-10" />
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700 truncate max-w-xs">{file.name}</p>
                      <p className="text-sm text-gray-500">{formatSize(file.size)}</p>
                    </div>
                  </div>
                  <button className="p-2 cursor-pointer" onClick={(e) => {
                    onFileSelect?.(null);
                  }}>
                    <img src="/icons/cross.svg" alt="remove" className="w-4 h-4" />
                  </button>
                </div>
              ): (
                <div>
                  <div className="mx-auto w-16 h-16 flex items-center justify-center mb-4 bg-blue-100 rounded-full group-hover:scale-110 transition-transform duration-500">
                    <img src="/icons/info.svg" alt="upload" className="w-8 h-8 opacity-70" />
                  </div>
                    <p className="text-lg text-gray-700">
                      <span className="font-semibold text-blue-600">
                        Click to upload
                      </span> or drag and drop
                    </p>
                  <p className="text-sm text-gray-500 mt-2">PDF (MAX {formatSize(maxFileSize)})</p>
                </div>
              )}
            </div>
          </div>
        </div>
    );
};

export default FileUploader;
