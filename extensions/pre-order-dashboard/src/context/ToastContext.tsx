import React, {
  createContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { ToastData, ToastType } from '../components/Toast';
import ToastContainer from '../components/ToastContainer';

interface ToastContextType {
  addToast: (
    type: ToastType,
    title: string,
    message?: string,
    duration?: number,
  ) => void;
  removeToast: (id: string) => void;
  success: (title: string, message?: string, duration?: number) => void;
  error: (title: string, message?: string, duration?: number) => void;
  warning: (title: string, message?: string, duration?: number) => void;
  info: (title: string, message?: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
  maxToasts?: number;
}

const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxToasts = 5,
}) => {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, isClosing: true } : toast,
      ),
    );

    // Actually remove the toast after animation completes
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 300);
  }, []);

  const addToast = useCallback(
    (type: ToastType, title: string, message?: string, duration = 5000) => {
      const id = window.crypto.randomUUID();
      const newToast: ToastData = {
        id,
        type,
        title,
        message,
        duration,
        isClosing: false,
      };

      setToasts((prev) => {
        const updatedToasts = [newToast, ...prev];
        // Remove oldest toasts if we exceed maxToasts
        return updatedToasts.slice(0, maxToasts);
      });

      // Auto remove after duration
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [maxToasts, removeToast],
  );

  const success = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast('success', title, message, duration);
    },
    [addToast],
  );

  const error = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast('error', title, message, duration);
    },
    [addToast],
  );

  const warning = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast('warning', title, message, duration);
    },
    [addToast],
  );

  const info = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast('info', title, message, duration);
    },
    [addToast],
  );

  const contextValue = {
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
};

export { ToastProvider, ToastContext };
