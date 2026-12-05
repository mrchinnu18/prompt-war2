import { useEffect, useState } from 'react';
import {
  SORTED_ARRAY,
  TARGET_VALUE,
  WORKED_SOLUTION_STEPS,
} from '../lib/binarySearchDomain';

interface ConceptCardPanelProps {
  isRunComplete: boolean;
}

export function ConceptCardPanel({ isRunComplete }: ConceptCardPanelProps) {
  const [replayIndex, setReplayIndex] = useState<number>(3);

  useEffect(() => {
    if (isRunComplete) {
      setReplayIndex(3);
    }
  }, [isRunComplete]);

  const activeStep = isRunComplete ? WORKED_SOLUTION_STEPS[replayIndex] : null;

  return (
    <aside
      aria-label="Binary Search Problem Context"
      className="flex flex-col bg-[#16161a] border-b lg:border-b-0 lg:border-r border-[#ececec]/10 lg:h-full lg:overflow-y-auto"
    >
      <div className="p-6 flex flex-col gap-7">
        {/* Exercise Heading */}
        <section aria-labelledby="concept-card-heading">
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
            Exercise 01
          </span>
          <h2
            id="concept-card-heading"
            className="mt-2 font-display text-[2.35rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-[#ececec] text-balance"
          >
            Binary Trace
          </h2>
        </section>

        {/* Target Element */}
        <section aria-label="Target element">
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
            Target Element
          </span>
          <div className="mt-1 font-mono text-5xl font-bold tabular-nums leading-none text-[#3b82f6]">
            {TARGET_VALUE}
          </div>
        </section>

        {/* Instructions */}
        <section aria-labelledby="instructions-heading">
          <p
            id="instructions-heading"
            className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50 mb-2"
          >
            Instructions
          </p>
          <p className="text-[0.85rem] leading-relaxed text-[#ececec]/80">
            Trace how Binary Search locates{' '}
            <span className="font-mono font-bold text-[#ececec]">{TARGET_VALUE}</span> in
            the 0-indexed ascending array of distinct elements below, explaining each step
            in your own words.
          </p>
        </section>

        {/* 0-Indexed Sorted Array Visual */}
        <section aria-labelledby="sorted-array-heading">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3
              id="sorted-array-heading"
              className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50"
            >
              Sorted Array (0–{SORTED_ARRAY.length - 1})
            </h3>
            <span className="font-mono text-[10px] tabular-nums text-[#ececec]/40">
              n={SORTED_ARRAY.length}
            </span>
          </div>

          <div
            className="grid grid-cols-9 gap-1"
            role="list"
            aria-label="Sorted array elements from index 0 to 8"
          >
            {SORTED_ARRAY.map((value, idx) => {
              const inRange = activeStep
                ? idx >= activeStep.low && idx <= activeStep.high
                : true;
              const isMid = activeStep?.mid === idx;
              const isLow = activeStep?.low === idx;
              const isHigh = activeStep?.high === idx;
              const isFoundCell = Boolean(activeStep?.found && isMid);

              const pointerLabels: string[] = [];
              if (isLow) pointerLabels.push('L');
              if (isMid) pointerLabels.push('M');
              if (isHigh) pointerLabels.push('H');

              let cellClasses =
                'border-[#ececec]/12 bg-[#0c0c0e]/40 text-[#ececec] hover:border-[#3b82f6] hover:text-[#3b82f6]';
              if (activeStep) {
                if (isFoundCell) {
                  cellClasses =
                    'border-emerald-400 bg-emerald-500/15 text-emerald-300';
                } else if (isMid) {
                  cellClasses = 'border-[#3b82f6] bg-[#3b82f6]/20 text-[#93c5fd]';
                } else if (inRange) {
                  cellClasses = 'border-[#ececec]/30 bg-[#0c0c0e]/60 text-[#ececec]';
                } else {
                  cellClasses =
                    'border-[#ececec]/8 bg-transparent text-[#ececec]/30 opacity-45';
                }
              }

              return (
                <div
                  key={idx}
                  role="listitem"
                  className="flex flex-col items-center"
                >
                  <div
                    className={`w-full aspect-square flex flex-col items-center justify-center border transition-colors duration-150 ${cellClasses}`}
                  >
                    <span className="font-mono text-[8px] leading-none text-[#ececec]/45 tabular-nums mb-0.5">
                      {idx}
                    </span>
                    <span className="font-mono text-[11px] font-bold leading-none tabular-nums">
                      {value}
                    </span>
                  </div>
                  <div className="mt-1 h-3.5 flex items-center justify-center">
                    {pointerLabels.length > 0 && (
                      <span
                        className={`font-mono text-[9px] font-bold tracking-tight ${
                          isFoundCell
                            ? 'text-emerald-400'
                            : isMid
                            ? 'text-[#3b82f6]'
                            : 'text-[#ececec]/75'
                        }`}
                        title={pointerLabels
                          .map((p) => (p === 'L' ? 'low' : p === 'M' ? 'mid' : 'high'))
                          .join(', ')}
                      >
                        {pointerLabels.join('·')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Post-Completion Interactive Trace Replay */}
          {isRunComplete && activeStep && (
            <div className="mt-4 pt-4 border-t border-[#ececec]/10">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6]">
                  Trace Replay
                </span>
                <span className="font-mono text-[10px] text-[#ececec]/50">
                  L·M·H
                </span>
              </div>

              <div
                className="grid grid-cols-4 gap-1 p-1 bg-[#0c0c0e] border border-[#ececec]/10"
                role="tablist"
                aria-label="Binary Search iteration steps"
              >
                {WORKED_SOLUTION_STEPS.map((step, i) => {
                  const active = i === replayIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setReplayIndex(i)}
                      className={`px-1.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] ${
                        active
                          ? 'bg-[#3b82f6] text-[#0c0c0e]'
                          : 'text-[#ececec]/65 hover:text-[#ececec]'
                      }`}
                    >
                      {step.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#ececec]/80">
                <p className="font-mono font-bold text-[#ececec]">
                  {activeStep.formula}
                </p>
                <p>{activeStep.comparison}</p>
                <p
                  className={
                    activeStep.found
                      ? 'font-medium text-emerald-400'
                      : 'text-[#ececec]/65'
                  }
                >
                  {activeStep.update}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
