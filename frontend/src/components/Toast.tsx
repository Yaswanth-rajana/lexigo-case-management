import React from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  return (
    <div 
      className={`fixed bottom-6 right-6 z-[200] px-4 py-3 rounded-lg shadow-2xl flex items-center justify-between min-w-[280px] border animate-in slide-in-from-bottom-5 duration-200 transition-all ${
        type === 'error' ? 'bg-red-600/10 border-red-500/50 text-red-500' : 'bg-green-600/10 border-green-500/50 text-green-500'
      }`}
    >
      <div className="flex items-center gap-2">
        {type === 'error' ? (
          <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ) : (
          <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        <p className="font-bold text-xs uppercase tracking-widest leading-none">{message}</p>
      </div>
      <button 
        onClick={onClose} 
        className="ml-4 opacity-50 hover:opacity-100 p-1 rounded transition-colors"
        aria-label="Close"
      >
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export default Toast;
