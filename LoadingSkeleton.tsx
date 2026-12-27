import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Hero Card Skeleton */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-8 backdrop-blur-md">
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div className="space-y-3 w-full max-w-sm">
            <div className="h-4 bg-slate-800 rounded w-28" />
            <div className="h-10 bg-slate-800 rounded w-56" />
            <div className="h-4 bg-slate-800 rounded w-36" />
            <div className="pt-2 flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-800 rounded-xl" />
              <div className="space-y-1.5 flex-1">
                <div className="h-5 bg-slate-800 rounded w-32" />
                <div className="h-3 bg-slate-800 rounded w-48" />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3">
            <div className="h-20 bg-slate-800 rounded w-40" />
            <div className="h-4 bg-slate-800 rounded w-28" />
            <div className="h-4 bg-slate-800 rounded w-32" />
          </div>
        </div>
      </div>

      {/* Hourly Strip Skeleton */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <div className="h-4 bg-slate-800 rounded w-32 mb-4" />
        <div className="flex gap-3 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="min-w-[76px] h-28 bg-slate-800/60 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Grid Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <div className="h-4 bg-slate-800 rounded w-36 mb-4" />
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-800/40 rounded-xl" />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-36 bg-slate-900/40 rounded-2xl border border-slate-800" />
          <div className="h-36 bg-slate-900/40 rounded-2xl border border-slate-800" />
        </div>
      </div>
    </div>
  );
};
