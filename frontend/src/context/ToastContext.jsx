import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa';
import './Toast.css';

const ToastContext = createContext(() => {});
const DURATION_MS = 3500;

// Brief confirmations ("Flight saved") in the corner; announced to screen readers.
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = ++nextId.current;
      setToasts((list) => [...list.slice(-2), { id, message, type }]);
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map(({ id, message, type }) => {
          const Icon = type === 'error' ? FaExclamationCircle : FaCheckCircle;
          return (
            <div key={id} className={`toast toast-${type}`}>
              <Icon aria-hidden="true" className="toast-icon" />
              <span>{message}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => dismiss(id)}
                aria-label="Dismiss"
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
