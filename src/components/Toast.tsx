import React, { useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast, setToast, undoTransaction } = useFinance();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [toast, setToast]);

  if (!toast) return null;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md animate-slide-up">
      <div className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/80 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-sm font-medium text-zinc-100 truncate">{toast.message}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {toast.showUndo && toast.transactionId && (
            <button
              onClick={() => {
                undoTransaction(toast.transactionId!);
              }}
              className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 transition-colors border border-amber-500/30"
            >
              <RotateCcw size={14} />
              Desfazer
            </button>
          )}

          <button
            onClick={() => setToast(null)}
            className="text-zinc-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
