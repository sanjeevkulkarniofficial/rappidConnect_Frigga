import { Check, XCircle } from 'lucide-react';

const OrderStatusTracker = ({ status, fulfillmentMethod }) => {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
        <XCircle className="w-4 h-4 shrink-0" />
        <span>Order Cancelled</span>
      </div>
    );
  }

  const finalTransitStep =
    fulfillmentMethod === 'Home Delivery'
      ? 'Out for Delivery'
      : fulfillmentMethod === 'Pick up from Shop'
      ? 'Ready for Pickup'
      : 'Preparing';

  const steps =
    fulfillmentMethod === 'On-Site / Ride'
      ? ['Pending', 'Confirmed', 'Completed']
      : ['Pending', 'Confirmed', 'Preparing', finalTransitStep, 'Completed'];

  const currentIdx = Math.max(0, steps.indexOf(status));

  return (
    <div className="w-full pt-2">
      <div className="flex items-center justify-between gap-1">
        {steps.map((step, idx) => {
          const isDone = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div key={step} className="flex-1 flex flex-col items-center relative">
              {idx > 0 && (
                <div
                  className={`absolute top-3 -left-1/2 w-full h-0.5 transition-colors ${
                    idx <= currentIdx
                      ? 'bg-gradient-to-r from-cyan-500 to-violet-500'
                      : 'bg-slate-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border transition-all ${
                  isDone
                    ? 'bg-gradient-to-br from-cyan-500 to-violet-600 border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.35)]'
                    : 'bg-white border-slate-300 text-slate-400'
                } ${isCurrent && status !== 'Completed' ? 'ring-2 ring-cyan-400/40' : ''}`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`mt-1.5 text-[10px] text-center leading-tight font-medium ${
                  isDone ? 'text-cyan-800' : 'text-slate-400'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderStatusTracker;
