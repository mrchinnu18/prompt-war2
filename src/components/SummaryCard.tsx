import { BookOpen, CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { MAX_HINTS, MAX_TURNS, type RunSummary, type UnderstandingLabel } from '../lib/binarySearchDomain';

interface SummaryCardProps {
  summary: RunSummary;
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
  onStartNewRun: () => void;
}

function getLabelPresentation(label: UnderstandingLabel) {
  switch (label) {
    case 'Demonstrated Understanding':
      return {
        Icon: CheckCircle2,
        container: 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200',
        iconColor: 'text-emerald-400',
        caption: 'Solved independently with zero hints',
      };
    case 'Developing':
      return {
        Icon: Compass,
        container: 'bg-[#3b82f6]/15 border-[#3b82f6]/50 text-[#bfdbfe]',
        iconColor: 'text-[#3b82f6]',
        caption: 'Solved after progressive Socratic hints',
      };
    case 'Getting Started':
    default:
      return {
        Icon: BookOpen,
        container: 'bg-amber-500/10 border-amber-400/40 text-amber-200',
        iconColor: 'text-amber-400',
        caption: 'Worked solution revealed for review',
      };
  }
}

export function SummaryCard({
  summary,
  turnCount,
  hintCount,
  clarificationUsed,
  onStartNewRun,
}: SummaryCardProps) {
  const { Icon, container, iconColor, caption } = getLabelPresentation(
    summary.understandingLabel
  );
  const effectiveMaxHints = clarificationUsed ? 1 : MAX_HINTS;

  return (
    <section
      aria-labelledby="understanding-summary-heading"
      className="bg-[#16161a] border border-[#ececec]/20 p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6]">
            End-of-Run Understanding Summary
          </p>
          <h3
            id="understanding-summary-heading"
            className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.04em] leading-none text-[#ececec]"
          >
            Session Complete
          </h3>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#ececec]/60">
          Turns: {turnCount} / {MAX_TURNS} · Hints: {hintCount} / {effectiveMaxHints}
        </div>
      </div>

      {/* Dual-coded Understanding Label */}
      <div className={`border px-4 py-3.5 flex items-start gap-3 ${container}`}>
        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-mono text-sm font-bold uppercase tracking-wide leading-snug">
            {summary.understandingLabel}
          </p>
          <p className="text-xs opacity-85 mt-1">{caption}</p>
        </div>
      </div>

      {/* Evidence-based explanation & Next-step recommendation */}
      <div className="grid gap-5 sm:grid-cols-2 pt-1">
        <div className="space-y-1.5">
          <h4 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
            Evidence from Your Trace
          </h4>
          <p className="text-sm leading-relaxed text-[#ececec]/85">
            {summary.summaryExplanation}
          </p>
        </div>

        <div className="space-y-1.5">
          <h4 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
            Next-Step Recommendation
          </h4>
          <p className="text-sm leading-relaxed text-[#ececec]/85">
            {summary.nextStep}
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-[#ececec]/10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#ececec]/55">
          Use Trace Replay in the left panel to inspect each iteration, or start fresh.
        </p>
        <button
          type="button"
          onClick={onStartNewRun}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#ececec] hover:bg-white text-[#0c0c0e] font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Start New Run
        </button>
      </div>
    </section>
  );
}
