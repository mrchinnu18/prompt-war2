import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CUSTOM_PRESETS,
  SORTED_ARRAY,
  TARGET_VALUE,
  buildReplaySteps,
  parseCustomProblemInput,
  type AppMode,
  type CustomProblem,
} from '../lib/binarySearchDomain';

interface ConceptCardPanelProps {
  mode: AppMode;
  activeArray: readonly number[];
  activeTarget: number;
  isRunComplete: boolean;
  onApplyCustomProblem: (problem: CustomProblem) => void;
}

export function ConceptCardPanel({
  mode,
  activeArray,
  activeTarget,
  isRunComplete,
  onApplyCustomProblem,
}: ConceptCardPanelProps) {
  const replaySteps = useMemo(
    () => buildReplaySteps(activeArray, activeTarget),
    [activeArray, activeTarget]
  );

  const [replayIndex, setReplayIndex] = useState<number>(replaySteps.length - 1);
  const [arrayInput, setArrayInput] = useState<string>(activeArray.join(', '));
  const [targetInput, setTargetInput] = useState<string>(String(activeTarget));
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setReplayIndex(replaySteps.length - 1);
  }, [isRunComplete, replaySteps.length]);

  useEffect(() => {
    if (mode === 'custom') {
      setArrayInput(activeArray.join(', '));
      setTargetInput(String(activeTarget));
      setFormError(null);
    }
  }, [mode, activeArray, activeTarget]);

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    const { problem, error } = parseCustomProblemInput(arrayInput, targetInput);
    if (error || !problem) {
      setFormError(error ?? 'Invalid custom problem.');
      return;
    }
    setFormError(null);
    onApplyCustomProblem(problem);
  };

  if (mode === 'other_questions') {
    return (
      <aside
        aria-label="Open Q&A and Binary Search Quick Reference"
        className="flex flex-col bg-[#16161a] border-b lg:border-b-0 lg:border-r border-[#ececec]/10 lg:h-full lg:overflow-y-auto"
      >
        <div className="p-6 flex flex-col gap-6">
          <section aria-labelledby="concept-ref-heading">
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6]">
              Open Study Assistant
            </span>
            <h2
              id="concept-ref-heading"
              className="mt-2 font-display text-[2.1rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-[#ececec] text-balance"
            >
              Other Questions
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#ececec]/75">
              Ask anything here—Binary Search follow-ups, other algorithms &amp; data
              structures, programming, math, or general study topics—with direct answers
              and no turn or hint limits.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#ececec]/10 pt-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
              Binary Search Quick Card
            </h3>
            <p className="text-xs leading-relaxed text-[#ececec]/75">
              Tabs 1 and 2 remain strictly locked to the official Binary Search Socratic
              rules (3 turns, 2 hints, 1 clarification).
            </p>
          </section>

          <section className="space-y-2 border-t border-[#ececec]/10 pt-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
              Algorithm & Termination
            </h3>
            <div className="font-mono text-[11px] leading-relaxed text-[#ececec]/80 space-y-1.5 bg-[#0c0c0e]/60 border border-[#ececec]/10 p-3">
              <p className="text-[#ececec] font-bold">low = 0, high = n - 1</p>
              <p className="text-[#3b82f6] font-bold">while (low &lt;= high)</p>
              <p className="pl-2">mid = floor((low + high) / 2)</p>
              <p className="pl-2">if array[mid] == target → found</p>
              <p className="pl-2">if array[mid] &lt; target → low = mid + 1</p>
              <p className="pl-2">if array[mid] &gt; target → high = mid - 1</p>
              <p className="pt-1 text-[#ececec]/55">Stops when found or low &gt; high</p>
            </div>
          </section>

          <section className="space-y-2 border-t border-[#ececec]/10 pt-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
              Complexity Bounds
            </h3>
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="border border-[#ececec]/10 bg-[#0c0c0e]/50 p-2.5">
                <span className="block text-[9px] uppercase tracking-[0.12em] text-[#ececec]/50">
                  Time
                </span>
                <span className="text-base font-bold text-[#3b82f6]">O(log n)</span>
              </div>
              <div className="border border-[#ececec]/10 bg-[#0c0c0e]/50 p-2.5">
                <span className="block text-[9px] uppercase tracking-[0.12em] text-[#ececec]/50">
                  Iterative Space
                </span>
                <span className="text-base font-bold text-[#ececec]">O(1)</span>
              </div>
            </div>
          </section>

          <section className="space-y-2 border-t border-[#ececec]/10 pt-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
              Official Reference Array (Target {TARGET_VALUE})
            </span>
            <div className="grid grid-cols-9 gap-1">
              {SORTED_ARRAY.map((value, idx) => (
                <div
                  key={idx}
                  className="aspect-square flex flex-col items-center justify-center border border-[#ececec]/12 bg-[#0c0c0e]/40"
                >
                  <span className="font-mono text-[8px] text-[#ececec]/45 leading-none mb-0.5 tabular-nums">
                    {idx}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#ececec] leading-none tabular-nums">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>
    );
  }

  const activeStep = isRunComplete
    ? replaySteps[Math.min(replayIndex, replaySteps.length - 1)]
    : null;
  const gridColsClass =
    activeArray.length <= 9 ? 'grid-cols-9' : 'grid-cols-5';

  return (
    <aside
      aria-label="Binary Search Problem Context"
      className="flex flex-col bg-[#16161a] border-b lg:border-b-0 lg:border-r border-[#ececec]/10 lg:h-full lg:overflow-y-auto"
    >
      <div className="p-6 flex flex-col gap-6">
        {/* Exercise Heading */}
        <section aria-labelledby="concept-card-heading">
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
            {mode === 'official'
              ? 'Official Practice · Exercise 01'
              : 'Custom Practice · Concept Extension'}
          </span>
          <h2
            id="concept-card-heading"
            className="mt-2 font-display text-[2.2rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-[#ececec] text-balance"
          >
            {mode === 'official' ? 'Binary Trace' : 'Custom Trace'}
          </h2>
        </section>

        {/* Custom Problem Builder (Only in Custom Mode) */}
        {mode === 'custom' && (
          <section
            aria-label="Configure custom Binary Search problem"
            className="border-t border-b border-[#ececec]/10 py-4 space-y-3"
          >
            <div className="flex flex-wrap gap-1.5">
              {CUSTOM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setArrayInput(preset.array.join(', '));
                    setTargetInput(String(preset.target));
                    setFormError(null);
                    onApplyCustomProblem({
                      array: preset.array,
                      target: preset.target,
                    });
                  }}
                  className="px-2 py-1 border border-[#ececec]/15 hover:border-[#3b82f6] text-[10px] font-mono text-[#ececec]/80 hover:text-[#ececec] transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-2.5">
              <div>
                <label
                  htmlFor="custom-array-input"
                  className="block font-mono text-[9px] uppercase tracking-[0.15em] text-[#ececec]/50 mb-1"
                >
                  Ascending Distinct Array (1–15 ints)
                </label>
                <input
                  id="custom-array-input"
                  type="text"
                  value={arrayInput}
                  onChange={(e) => setArrayInput(e.target.value)}
                  className="w-full bg-black/30 border border-[#ececec]/15 px-2.5 py-1.5 font-mono text-xs text-[#ececec] focus:border-[#3b82f6] focus:outline-none"
                />
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="custom-target-input"
                    className="block font-mono text-[9px] uppercase tracking-[0.15em] text-[#ececec]/50 mb-1"
                  >
                    Target Integer
                  </label>
                  <input
                    id="custom-target-input"
                    type="text"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    className="w-full bg-black/30 border border-[#ececec]/15 px-2.5 py-1.5 font-mono text-xs text-[#ececec] focus:border-[#3b82f6] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#ececec] hover:bg-white text-[#0c0c0e] font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0"
                >
                  Apply & Reset
                </button>
              </div>

              {formError && (
                <p role="alert" className="text-[11px] text-red-300 leading-snug">
                  {formError}
                </p>
              )}
            </form>
          </section>
        )}

        {/* Target Element */}
        <section aria-label="Target element">
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
            Target Element
          </span>
          <div className="mt-1 font-mono text-5xl font-bold tabular-nums leading-none text-[#3b82f6]">
            {activeTarget}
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
          <p className="text-[0.84rem] leading-relaxed text-[#ececec]/80">
            Trace how Binary Search locates{' '}
            <span className="font-mono font-bold text-[#ececec]">{activeTarget}</span> in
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
              Sorted Array (0–{activeArray.length - 1})
            </h3>
            <span className="font-mono text-[10px] tabular-nums text-[#ececec]/40">
              n={activeArray.length}
            </span>
          </div>

          <div
            className={`grid ${gridColsClass} gap-1`}
            role="list"
            aria-label={`Sorted array elements from index 0 to ${activeArray.length - 1}`}
          >
            {activeArray.map((value, idx) => {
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
                } else if (inRange && !activeStep.terminatedAbsent) {
                  cellClasses = 'border-[#ececec]/30 bg-[#0c0c0e]/60 text-[#ececec]';
                } else {
                  cellClasses =
                    'border-[#ececec]/8 bg-transparent text-[#ececec]/30 opacity-45';
                }
              }

              return (
                <div key={idx} role="listitem" className="flex flex-col items-center">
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
                className="flex flex-wrap gap-1 p-1 bg-[#0c0c0e] border border-[#ececec]/10"
                role="tablist"
                aria-label="Binary Search iteration steps"
              >
                {replaySteps.map((step, i) => {
                  const active = i === replayIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setReplayIndex(i)}
                      className={`flex-1 min-w-[44px] px-1.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] ${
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
                      : activeStep.terminatedAbsent
                      ? 'font-medium text-amber-300'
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
