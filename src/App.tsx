import { useMemo, useRef, useState } from "react";
import { ClipboardPaste, Loader2, RotateCcw, SearchCheck, ShieldCheck } from "lucide-react";
import { AnalysisResult, type ScamAnalysis } from "./components/AnalysisResult.tsx";
import { QuickChecksPanel } from "./components/QuickChecksPanel.tsx";
import { runQuickChecks, sanitizeInput } from "./lib/quickChecks.ts";

interface SampleMessage {
  id: string;
  title: string;
  channel: string;
  text: string;
}

const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: "bank-otp",
    title: "Urgent bank alert",
    channel: "SMS",
    text: "ALERT: Unauthorized login detected on your Chase account. Your access has been suspended. Verify immediately within 2 hours at http://chase-verify-security-alert.xyz/login and reply with your 6-digit OTP code to stop permanent closure.",
  },
  {
    id: "delivery-fee",
    title: "Parcel redelivery link",
    channel: "Text message",
    text: "USPS Notice: Your package could not be delivered due to an unpaid $2.99 customs fee. Update your address and card details today to avoid return: https://bit.ly/3xUspsFee",
  },
  {
    id: "safe-receipt",
    title: "Normal appointment note",
    channel: "Email",
    text: "Hi Alex, this is a friendly reminder about your dental cleaning tomorrow at 10:30 AM with Oakridge Dental. If you need to reschedule, please call our front desk at (555) 234-8910.",
  },
];

const MAX_CHARS = 8000;

export default function App() {
  const [inputText, setInputText] = useState("");
  const [analysis, setAnalysis] = useState<ScamAnalysis | null>(null);
  const [resultKey, setResultKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const resultAnchorRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const trimmedInput = sanitizeInput(inputText);
  const hasInput = trimmedInput.length > 0;

  const liveQuickChecks = useMemo(() => runQuickChecks(inputText), [inputText]);

  const handleAnalyze = async (textOverride?: string) => {
    const raw = typeof textOverride === "string" ? textOverride : inputText;
    const cleaned = sanitizeInput(raw);

    if (cleaned.length < 3) {
      setError("Please paste a message, email, or link first (at least 3 characters).");
      return;
    }

    setIsLoading(true);
    setError(null);
    setPasteNotice(null);

    if (window.innerWidth < 1024) {
      setTimeout(() => {
        resultAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    }

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: cleaned }),
      });

      const payload = (await response.json()) as {
        analysis?: ScamAnalysis;
        error?: string;
      };

      if (!response.ok || !payload.analysis) {
        throw new Error(payload.error || "Could not analyze this submission right now.");
      }

      setAnalysis(payload.analysis);
      setResultKey((prev) => prev + 1);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Network error while checking your message. Please try again.";
      setError(msg);
      setAnalysis(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaste = async () => {
    setPasteNotice(null);
    try {
      if (!navigator.clipboard?.readText) {
        setPasteNotice("Tap inside the box and paste using your device menu.");
        textareaRef.current?.focus();
        return;
      }
      const clip = await navigator.clipboard.readText();
      if (!clip.trim()) {
        setPasteNotice("Your clipboard appears empty.");
        return;
      }
      setInputText(clip.slice(0, MAX_CHARS));
      setError(null);
    } catch {
      setPasteNotice("Clipboard access was blocked. Tap the box and paste directly.");
      textareaRef.current?.focus();
    }
  };

  const handleClear = () => {
    setInputText("");
    setAnalysis(null);
    setError(null);
    setPasteNotice(null);
    textareaRef.current?.focus();
  };

  const handleLoadSample = (sample: SampleMessage) => {
    setInputText(sample.text);
    setError(null);
    setPasteNotice(null);
    void handleAnalyze(sample.text);
  };

  const handleTopAction = () => {
    if (hasInput || analysis || error) {
      handleClear();
    } else {
      handleLoadSample(SAMPLE_MESSAGES[0]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Sticky Top Navigation Bar (<= 56px, 3-zone contract) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <a
            href="#checker"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
            <span>ScamShield</span>
          </a>

          <nav
            aria-label="Page sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#checker"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Message Checker
            </a>
            <a
              href="#quick-checks"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Quick Checks
            </a>
            <a
              href="#examples"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sample Tests
            </a>
          </nav>

          <button
            type="button"
            onClick={handleTopAction}
            className="px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {hasInput || analysis || error ? "New Check" : "Try Sample"}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Hero Intro */}
        <div className="max-w-2xl mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Check any suspicious message, email, or link
          </h1>
          <p className="text-base text-slate-600 mt-2.5 leading-relaxed">
            Paste what you received below to get a clear risk level, plain-language red
            flags, and safe step-by-step actions before you tap or reply.
          </p>
        </div>

        {/* Responsive Workspace Grid: Mobile stacks Input -> Result -> Quick Checks -> Samples */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* 1. Single Text Box + Check Action */}
          <section
            id="checker"
            aria-labelledby="checker-heading"
            className="order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
          >
            <div className="flex items-baseline justify-between gap-4 mb-3">
              <label
                id="checker-heading"
                htmlFor="suspicious-input"
                className="text-base font-semibold text-slate-900"
              >
                Message, email, or link
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-400 whitespace-nowrap shrink-0">
                {inputText.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              </span>
            </div>

            <textarea
              ref={textareaRef}
              id="suspicious-input"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value.slice(0, MAX_CHARS));
                if (error) setError(null);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isLoading) {
                  void handleAnalyze();
                }
              }}
              placeholder="Paste a text message, email body, or website link here..."
              rows={7}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 resize-y min-h-[180px] leading-relaxed"
            />

            {pasteNotice && (
              <p className="text-xs text-slate-600 mt-2">{pasteNotice}</p>
            )}

            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleAnalyze()}
                disabled={isLoading}
                className="sm:flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <SearchCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Check</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handlePaste()}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <ClipboardPaste className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Paste</span>
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!hasInput && !analysis && !error}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <RotateCcw className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          </section>

          {/* 2. AI Analysis Result (Right column on desktop, directly below Check on mobile) */}
          <div
            ref={resultAnchorRef}
            className="order-2 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-3 lg:sticky lg:top-20"
          >
            <AnalysisResult
              key={resultKey}
              analysis={analysis}
              isLoading={isLoading}
              error={error}
            />
          </div>

          {/* 3. Built-in Quick Checks */}
          <div className="order-3 lg:col-span-6 lg:col-start-1 lg:row-start-2">
            <QuickChecksPanel quickChecks={liveQuickChecks} hasInput={hasInput} />
          </div>

          {/* 4. Quick Sample Messages */}
          <section
            id="examples"
            aria-labelledby="examples-heading"
            className="order-4 lg:col-span-6 lg:col-start-1 lg:row-start-3 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
          >
            <div className="pb-3 border-b border-slate-100">
              <h2
                id="examples-heading"
                className="text-base font-semibold text-slate-900"
              >
                Try a sample message
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tap any example to test how ScamShield evaluates common scenarios
              </p>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {SAMPLE_MESSAGES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  disabled={isLoading}
                  className="w-full text-left py-3 first:pt-2 last:pb-1 flex items-center justify-between gap-4 hover:bg-slate-50/80 rounded-lg px-2 -mx-2 transition-colors min-h-[44px] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900">
                      {sample.title}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {sample.channel} · {sample.text}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0">
                    Test
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>ScamShield · Automated scam screening and safety guidance</span>
          <span>Always verify urgent requests directly through an official app or phone number.</span>
        </div>
      </footer>
    </div>
  );
}
