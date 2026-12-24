import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const wrapperClass = fullScreen
    ? 'flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6'
    : 'flex flex-col items-center justify-center py-12';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      {label && <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>}
    </div>
  );
}
