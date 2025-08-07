import React from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import clsx from 'clsx';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  isClosing?: boolean;
}

interface ToastProps {
  toast: ToastData;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0" />;
      case 'info':
        return <Info className="h-5 w-5 text-blue-500 shrink-0" />;
      default:
        return <Info className="h-5 w-5 text-blue-500 shrink-0" />;
    }
  };

  const getBgColor = () => {
    switch (toast.type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <div
      className={clsx(
        'relative w-full max-w-sm p-4 mb-3 rounded-lg border shadow-lg backdrop-blur-sm',
        'transform transition-all duration-300 ease-in-out',

        getBgColor(),
        {
          'translate-x-full opacity-0': toast.isClosing,
          'translate-x-0 opacity-100': !toast.isClosing,
        },
      )}
    >
      <div className="flex items-start gap-3">
        {getIcon()}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm leading-5">{toast.title}</h4>
          {toast.message && (
            <p className="mt-1 text-sm opacity-90 leading-5">{toast.message}</p>
          )}
        </div>
        <button
          onClick={() => onClose(toast.id)}
          className={clsx(
            'shrink-0 p-1 rounded-full transition-colors duration-200',
          )}
          aria-label="Close notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div
        className={clsx(
          'absolute bottom-0 left-0 right-0 h-1 rounded-b-lg overflow-hidden',
          'bg-black/10',
        )}
      >
        <div
          className={clsx('h-full bg-current opacity-30 animate-progress')}
          style={{
            animation: `progress ${toast.duration || 5000}ms linear forwards`,
          }}
        />
      </div>
    </div>
  );
};

export default Toast;
