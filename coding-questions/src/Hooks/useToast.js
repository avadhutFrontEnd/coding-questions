import { useCallback, useState } from "react";

const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const [maxToasts] = useState(5);

  const showToast = useCallback(
    (message, type, duration = 3000) => {
      const id = Date.now() + Math.random();
      const newToast = { id, message, type, duration };

      setToasts((prev) => {
        const updated = [...prev, newToast];

        return updated.length > maxToasts ? updated.slice(-maxToasts) : updated;
      });
    },
    [maxToasts]
  );

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  return {
    toasts,
    showToast,
    removeToast,
    clearAll,
    success: (message, duration) => showToast(message,"success", duration),
    error: (message, duration) => showToast(message,"error", duration),
    warning: (message, duration) => showToast(message,"warning", duration),
    info: (message, duration) => showToast(message,"info", duration),
  };
  
};

export default useToast;
