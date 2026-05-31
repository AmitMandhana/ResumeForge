import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import { clsx } from 'clsx';

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

export default function DropZone({ file, onFileChange, error }) {
  const onDrop = useCallback(
    (accepted) => {
      if (accepted.length > 0) onFileChange(accepted[0]);
    },
    [onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  if (file) {
    return (
      <div className="flex items-center gap-4 p-5 rounded-xl border border-green-500/40 bg-green-500/5">
        <CheckCircle className="w-8 h-8 text-green-400 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-white font-medium truncate">{file.name}</p>
          <p className="text-gray-400 text-sm">{(file.size / 1024).toFixed(0)} KB</p>
        </div>
        <button
          type="button"
          onClick={() => onFileChange(null)}
          className="p-1.5 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200',
          isDragActive
            ? 'border-primary-500 bg-primary-500/10 scale-[1.02]'
            : 'border-gray-700 hover:border-primary-500/60 hover:bg-gray-800/40',
          error && 'border-red-500/60'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div className={clsx('p-4 rounded-full transition-colors', isDragActive ? 'bg-primary-500/20' : 'bg-gray-800')}>
            <Upload className={clsx('w-8 h-8', isDragActive ? 'text-primary-400' : 'text-gray-400')} />
          </div>
          <div>
            <p className="text-white font-semibold text-lg mb-1">
              {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
            </p>
            <p className="text-gray-400 text-sm">or click to browse</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-gray-800 rounded-lg px-3 py-1.5">
              <FileText className="w-4 h-4 text-red-400" />
              <span className="text-xs text-gray-300">PDF</span>
            </div>
            <div className="flex items-center gap-1.5 bg-gray-800 rounded-lg px-3 py-1.5">
              <FileText className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-gray-300">DOCX</span>
            </div>
          </div>
          <p className="text-xs text-gray-500">Max 10MB</p>
        </div>
      </div>
      {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
    </div>
  );
}
