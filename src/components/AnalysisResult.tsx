import { useState } from "react";
import {
  AlertOctagon,
  Check,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";

export interface ScamAnalysis {
  riskLevel: "Low" | "Medium" | "High";
  verdictTitle: string;
  summary: string;
  redFlags: Array<{
    title: string;
    explanation: string;
  }>;
  safeActions: Array<{
    step: string;
    detail: string;
  }>;
}

interface AnalysisResultProps {
  analysis: ScamAnalysis | null;
  isLoading: boolean;
  error: string | null;
}

const RISK_STYLES = {
  Low: {
    container: "bg-emerald-50 border-emerald-200",
    label: "text-emerald-800",
    heading: "text-emerald-950",
    body: "text-emerald-900",
    iconColor: "text-emerald-700",
    Icon: ShieldCheck,
    badgeText: "Low Risk",
  },
  Medium: {
    container: "bg-amber-50 border-amber-200",
    label: "text-amber-800",
    heading: "text-amber-950",
    body: "text-amber-900",
    iconColor: "text-amber-700",
    Icon: ShieldAlert,
    badgeText: "Medium Risk",
  },
  High: {
    container: "bg-red-50 border-red-200",
    label: "text-red-800",
    heading: "text-red-950",
    body: "text-red-900",
    iconColor: "text-red-700",
    Icon: AlertOctagon,
    badgeText: "High Risk",
  },
} as const;

export function AnalysisResult({ analysis, isLoading, error }: AnalysisResultProps) {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        aria-label="Analyzing submission"
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="p-4 rounded-xl bg-slate-100 animate-pulse space-y-2.5">
          <div className="h-4 w-24 bg-slate-200 rounded" />
          <div className="h-6 w-2/3 bg-slate-200 rounded" />
          <div className="h-4 w-full bg-slate-200 rounded" />
        </div>
        <div className="space-y-3">
          <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
          <div className="h-14 w-full bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-14 w-full bg-slate-100 rounded-xl animate-pulse" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="bg-red-50 border border-red-200 rounded-2xl p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <AlertOctagon className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-red-950">
              Unable to complete check
            </h2>
            <p className="text-sm text-red-800 mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (!analysis) {
    return (
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center">
        <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
          <ShieldQuestion className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 mt-4">
          Your safety report will appear here
        </h2>
        <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
          Paste a text message, email, or link on the left and tap Check to see its
          risk level, red flags in plain language, and safe next steps.
        </p>
      </section>
    );
  }

  const style = RISK_STYLES[analysis.riskLevel];
  const RiskIcon = style.Icon;

  return (
    <section
      aria-live="polite"
      aria-label="Scam analysis report"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6"
    >
      {/* 1. Risk Level Banner */}
      <div className={`border rounded-xl p-4 sm:p-5 ${style.container}`}>
        <div className="flex items-start gap-3.5">
          <RiskIcon
            className={`w-6 h-6 shrink-0 mt-0.5 ${style.iconColor}`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className={`text-sm font-bold tracking-tight ${style.label}`}>
              {style.badgeText}
            </div>
            <h2 className={`text-xl font-bold mt-1 tracking-tight ${style.heading}`}>
              {analysis.verdictTitle}
            </h2>
            <p className={`text-sm mt-1.5 leading-relaxed ${style.body}`}>
              {analysis.summary}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Red Flags */}
      <div>
        <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
          {analysis.riskLevel === "Low" ? "What we checked" : "Why it looks risky"}
        </h3>
        {analysis.redFlags.length === 0 ? (
          <p className="text-sm text-slate-500 pt-3">
            No obvious red flags were highlighted in this message.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {analysis.redFlags.map((flag, idx) => (
              <li key={`${flag.title}-${idx}`} className="py-3.5 first:pt-3.5 last:pb-0">
                <div className="text-sm font-semibold text-slate-900">
                  {flag.title}
                </div>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  {flag.explanation}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 3. Clear Step-by-Step Safe Actions */}
      <div>
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-900">
            Step-by-step safe actions
          </h3>
          <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
            Tap to check off
          </span>
        </div>

        <ol className="mt-3 space-y-2.5">
          {analysis.safeActions.map((action, idx) => {
            const checked = Boolean(completedSteps[idx]);
            return (
              <li key={`${action.step}-${idx}`}>
                <button
                  type="button"
                  onClick={() => toggleStep(idx)}
                  aria-pressed={checked}
                  className={`w-full text-left flex items-start gap-3.5 p-3.5 rounded-xl border transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    checked
                      ? "bg-slate-50 border-slate-200 opacity-75"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold font-mono tabular-nums shrink-0 mt-0.5 transition-colors ${
                      checked
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    {checked ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold ${
                        checked ? "line-through text-slate-500" : "text-slate-900"
                      }`}
                    >
                      {action.step}
                    </div>
                    <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {action.detail}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
