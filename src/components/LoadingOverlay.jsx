import React from 'react';
import { createPortal } from 'react-dom';

export const LoadingSpinner = ({ className = 'w-4 h-4' }) => (
  <span
    className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
    aria-hidden="true"
  />
);

const LoadingOverlay = ({
  isOpen,
  title = 'Updating...',
  subtitle = 'Please wait while we process your request and sync with the server.',
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 !m-0 z-[10002] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in select-none"
    >
      <div className="w-full max-w-sm rounded-2xl border border-brand-border bg-brand-card p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-scale-up">
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary border-r-secondary animate-spin" />
          <div className="w-3 h-3 rounded-full bg-gradient-to-tr from-primary to-secondary animate-pulse" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-extrabold text-brand-text tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-brand-text-muted leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-primary to-secondary animate-pulse" />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LoadingOverlay;
