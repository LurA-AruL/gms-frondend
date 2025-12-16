import React, { createContext, useContext, useState, useCallback } from "react";
import { X } from "lucide-react";

const ToastContext = createContext(null);

let toastCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (message, type = "success", ttl = 3000) => {
      const id = ++toastCounter;
      setToasts((prev) => [{ id, message, type }, ...prev]);
      if (ttl && ttl > 0) setTimeout(() => remove(id), ttl);
      return id;
    },
    [remove]
  );

  const ctx = { showToast: show, removeToast: remove };

  return (
    <ToastContext.Provider value={ctx}>
      {children}

      {/* Toaster UI */}
      <div className="fixed right-4 top-4 z-50 flex flex-col gap-3 items-end pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto w-96 max-w-full shadow-lg rounded-lg overflow-hidden border bg-white dark:bg-gray-800 flex items-start gap-3 p-3 border-gray-100`}
          >
            <div
              className={`flex-1 text-sm ${
                t.type === "error" ? "text-red-700" : "text-green-700"
              }`}
            >
              <div className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {t.type === "error" ? "Error" : "Success"}
              </div>
              <div className="text-xs text-gray-700 dark:text-gray-200">
                {t.message}
              </div>
            </div>
            <button
              onClick={() => remove(t.id)}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

export default ToastProvider;
