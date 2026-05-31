import { CheckCircle, Loader2, Circle, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import Progress from '../ui/Progress.jsx';

const STATUS_ICON = {
  completed: <CheckCircle className="w-5 h-5 text-green-400" />,
  active: <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />,
  pending: <Circle className="w-5 h-5 text-gray-600" />,
  failed: <XCircle className="w-5 h-5 text-red-400" />,
};

export default function ProgressTracker({ steps, overallProgress }) {
  return (
    <div className="space-y-6">
      <Progress value={overallProgress} max={100} showLabel color="primary" />

      <div className="space-y-3 mt-6">
        {steps.map((step, i) => (
          <div
            key={i}
            className={clsx(
              'flex items-center gap-4 p-4 rounded-xl border transition-all duration-300',
              step.status === 'active' && 'border-primary-500/40 bg-primary-500/5 shadow-sm shadow-primary-900/20',
              step.status === 'completed' && 'border-green-500/20 bg-green-500/5',
              step.status === 'failed' && 'border-red-500/30 bg-red-500/5',
              step.status === 'pending' && 'border-gray-800 bg-gray-900/30 opacity-50'
            )}
          >
            <div className="shrink-0">{STATUS_ICON[step.status]}</div>
            <div className="flex-1">
              <p className={clsx('font-medium text-sm', step.status === 'pending' ? 'text-gray-500' : 'text-white')}>
                {step.label}
              </p>
              {step.detail && step.status === 'active' && (
                <p className="text-xs text-gray-400 mt-0.5">{step.detail}</p>
              )}
            </div>
            {step.status === 'completed' && (
              <span className="text-xs text-green-400 font-medium">Done</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
