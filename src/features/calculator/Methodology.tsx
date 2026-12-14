import type { ReactElement } from "react";

export function Methodology(): ReactElement {
  return (
    <section
      className="space-y-3 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400"
      data-testid="methodology"
    >
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Methodology, in full</h2>
      <p>
        <strong>Window.</strong> A superintendent decides between 4 and 6 AM looking at what fell overnight and what is still coming. We
        score 6 PM the evening before through 9 AM on the school day. Wind chill is judged only during bus runs, 5 to 9 AM. A day is skipped
        if it is a weekend or a common US break; after 6 AM local time we move on to the next school day.
      </p>
      <p>
        <strong>Model.</strong> Logistic regression with hand-set weights, not fitted ones. Each factor contributes points to the log-odds;
        the base rate sets the intercept. The snow slope is derived from the district&apos;s &ldquo;coin-flip inches&rdquo; so that exactly
        that much snow, alone, yields 50%. Weights for ice, wind chill, alerts and the rest are our judgment from how Michigan districts
        actually behave, and they are printed next to every line so you can argue with them.
      </p>
      <p>
        <strong>What it does not know.</strong> Your district&apos;s actual calendar, road-crew staffing, whether the superintendent got
        burned last week, and anything the NWS grid does not forecast. Display is clamped to 1%–95% because one person makes this call and
        people are not forecasts.
      </p>
      <p>
        Source on GitHub:{" "}
        <a className="text-sky-700 underline dark:text-sky-400" href="https://github.com/johnpc/snowday">
          johnpc/snowday
        </a>
        .
      </p>
    </section>
  );
}
