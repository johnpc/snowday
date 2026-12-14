import type { ReactElement, ReactNode } from "react";

interface Props {
  isLoading: boolean;
  error: Error | null;
  children: ReactNode;
  loadingLabel?: string;
}

export function LoadState({ isLoading, error, children, loadingLabel = "Loading forecast…" }: Props): ReactElement {
  if (isLoading) {
    return (
      <div role="status" className="rounded-xl border border-slate-200 p-6 text-slate-500 dark:border-slate-800">
        {loadingLabel}
      </div>
    );
  }
  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-6 text-red-800 dark:bg-red-950 dark:text-red-200">
        Could not load data: {error.message}
      </div>
    );
  }
  return <>{children}</>;
}
