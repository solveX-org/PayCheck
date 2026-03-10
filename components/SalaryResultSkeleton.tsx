// Loading skeleton for SalaryResult component

export default function SalaryResultSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Verdict card skeleton */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl shadow-primary/5 overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="h-1 bg-slate-200 dark:bg-slate-700" />
        <div className="p-8 md:p-12 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full mb-6" />
          <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-lg max-w-md mx-auto mb-4" />
          <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-xl mx-auto" />
        </div>
      </div>

      {/* Market comparison bar skeleton */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-lg w-48 mb-6" />
        <div className="relative pt-10 pb-8">
          <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800" />
          <div className="relative mt-5 h-9 flex justify-between">
            <div className="w-20 h-12 bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="w-20 h-12 bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="w-20 h-12 bg-slate-100 dark:bg-slate-800 rounded" />
          </div>
        </div>
        <div className="mt-4 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-lg mb-2" />
          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-lg w-3/4" />
        </div>
      </div>

      {/* Confidence skeleton */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-lg w-40 mb-3" />
        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-lg w-full" />
      </div>

      {/* Experience breakdown skeleton */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-lg w-52 mb-4" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-32" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-24" />
            </div>
          ))}
        </div>
      </div>

      {/* Action button skeleton */}
      <div className="flex justify-center">
        <div className="h-14 bg-slate-200 dark:bg-slate-700 rounded-lg w-64" />
      </div>
    </div>
  );
}
