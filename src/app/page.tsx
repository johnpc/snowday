import { Suspense, type ReactElement } from "react";
import { Calculator } from "@/features/calculator/Calculator";

export default function Home(): ReactElement {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
        <Calculator />
      </Suspense>
    </main>
  );
}
