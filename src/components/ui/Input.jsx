import { clsx } from 'clsx';

export default function Input({ label, error, hint, className = '', inputClassName = '', ...props }) {
  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      {label && (
        <label className="text-sm font-medium text-gray-300">
          {label}
          {props.required && <span className="text-primary-400 ml-1">*</span>}
        </label>
      )}
      <input
        className={clsx(
          'w-full rounded-lg bg-gray-800/80 border border-gray-700 px-4 py-2.5 text-sm text-white',
          'placeholder-gray-500 transition-colors',
          'focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          inputClassName
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, className = '', rows = 4, ...props }) {
  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      {label && (
        <label className="text-sm font-medium text-gray-300">
          {label}
          {props.required && <span className="text-primary-400 ml-1">*</span>}
        </label>
      )}
      <textarea
        rows={rows}
        className={clsx(
          'w-full rounded-lg bg-gray-800/80 border border-gray-700 px-4 py-2.5 text-sm text-white',
          'placeholder-gray-500 transition-colors resize-none',
          'focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500',
          error && 'border-red-500'
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
