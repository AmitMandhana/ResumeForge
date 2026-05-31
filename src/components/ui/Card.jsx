import { clsx } from 'clsx';

export default function Card({ children, className = '', hover = false, glow = false }) {
  return (
    <div
      className={clsx(
        'rounded-xl border bg-gray-900/60 border-gray-800 p-6',
        hover && 'transition-all duration-300 hover:border-primary-500/50 hover:shadow-lg hover:shadow-primary-900/20 hover:scale-[1.01]',
        glow && 'shadow-primary-900/20 shadow-lg',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={clsx('mb-4', className)}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={clsx('text-lg font-semibold text-white', className)}>{children}</h3>;
}

export function CardContent({ children, className = '' }) {
  return <div className={clsx('', className)}>{children}</div>;
}
