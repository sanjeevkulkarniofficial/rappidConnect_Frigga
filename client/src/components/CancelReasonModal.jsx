import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';

const CancelReasonModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  policyNotice,
  presetReasons = [],
  onConfirm,
  submitting = false,
}) => {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason(presetReasons[0] || '');
    }
  }, [isOpen, presetReasons]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 5) return;
    onConfirm(trimmed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="glass-panel w-full max-w-md rounded-2xl p-6 relative bg-white"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-lg font-display font-bold text-slate-900">{title}</h3>
            </div>
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}

            {policyNotice && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 leading-relaxed">
                {policyNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {presetReasons.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                    Select a Reason
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {presetReasons.map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        onClick={() => setReason(preset)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs border text-left transition-colors ${
                          reason === preset
                            ? 'bg-rose-50 border-rose-300 text-rose-800 font-medium'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Reason Details (min 5 characters)
                </label>
                <textarea
                  rows={3}
                  minLength={5}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Provide a clear reason for transparency..."
                  className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-100"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={submitting || reason.trim().length < 5}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white"
                >
                  {submitting ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CancelReasonModal;
