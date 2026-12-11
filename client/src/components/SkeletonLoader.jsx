export const VendorCardSkeleton = () => (
  <div className="glass-card rounded-2xl overflow-hidden animate-pulse">
    <div className="h-44 bg-slate-200/70" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between items-center">
        <div className="h-5 w-24 rounded-full bg-slate-200" />
        <div className="h-5 w-14 rounded-full bg-slate-200" />
      </div>
      <div className="h-6 w-3/4 rounded bg-slate-200" />
      <div className="h-4 w-full rounded bg-slate-200/70" />
      <div className="h-4 w-2/3 rounded bg-slate-200/70" />
      <div className="pt-2 flex gap-2">
        <div className="h-6 w-24 rounded-lg bg-slate-200" />
        <div className="h-6 w-24 rounded-lg bg-slate-200" />
      </div>
    </div>
  </div>
);

export const MetricCardSkeleton = () => (
  <div className="glass-card rounded-2xl p-5 animate-pulse space-y-3">
    <div className="h-4 w-28 rounded bg-slate-200" />
    <div className="h-8 w-20 rounded bg-slate-200" />
    <div className="h-3 w-32 rounded bg-slate-200/70" />
  </div>
);
