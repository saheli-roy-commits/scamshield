import { AlertTriangle, CheckCircle2, Link2, ShieldAlert } from "lucide-react";
import type { QuickCheckResult } from "../lib/quickChecks.ts";

interface QuickChecksPanelProps {
  quickChecks: QuickCheckResult;
  hasInput: boolean;
}

export function QuickChecksPanel({ quickChecks, hasInput }: QuickChecksPanelProps) {
  return (
    <section
      id="quick-checks"
      aria-labelledby="quick-checks-heading"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2
            id="quick-checks-heading"
            className="text-lg font-semibold text-slate-900 tracking-tight"
          >
            Built-in Quick Checks
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Instant pattern scan for common scam signals
          </p>
        </div>
        <span className="text-xs font-medium font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
          {hasInput
            ? `${quickChecks.triggeredCount} of ${quickChecks.checks.length} flagged`
            : "Waiting for text"}
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {quickChecks.checks.map((check) => {
          const flagged = hasInput && check.triggered;
          return (
            <div
              key={check.id}
              className="py-3.5 first:pt-4 last:pb-1 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 shrink-0" aria-hidden="true">
                  {flagged ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  ) : hasInput ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-slate-300" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">
                    {check.label}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                    {check.description}
                  </p>
                  {flagged && check.matches.length > 0 && (
                    <p className="mt-1.5 text-xs font-mono text-amber-800 break-words">
                      Detected: {check.matches.join(" · ")}
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`text-xs font-semibold whitespace-nowrap shrink-0 pt-0.5 ${
                  flagged
                    ? "text-amber-700"
                    : hasInput
                      ? "text-emerald-700"
                      : "text-slate-400"
                }`}
              >
                {flagged ? "Flagged" : hasInput ? "None found" : "Ready"}
              </span>
            </div>
          );
        })}
      </div>

      {hasInput && quickChecks.extractedLinks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Link2 className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>
              Links Found ({quickChecks.extractedLinks.length}) · Disabled for safety
            </span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {quickChecks.extractedLinks.map((link) => (
              <li
                key={link}
                className="text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 break-all select-all"
              >
                {link}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
