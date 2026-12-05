import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { BookOpen, SendHorizontal } from 'lucide-react';
import {
  CONCEPT_QA_STARTERS,
  MAX_HINTS,
  MAX_TURNS,
  type AppMode,
  type ChatMessage,
  type RunSummary,
  type TutorAction,
} from '../lib/binarySearchDomain';
import { SummaryCard } from './SummaryCard';

interface TutorWorkspaceProps {
  mode: AppMode;
  activeTarget: number;
  messages: ChatMessage[];
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
  isRunComplete: boolean;
  isLoading: boolean;
  input: string;
  error: string | null;
  summary: RunSummary | null;
  onInputChange: (value: string) => void;
  onSubmitMessage: () => void;
  onShowSolution: () => void;
  onStartNewRun: () => void;
  onSelectConceptQuestion: (question: string) => void;
}

function getTutorActionLabel(msg: ChatMessage, mode: AppMode): string {
  if (mode === 'other_questions') {
    return msg.action === 'redirect' ? 'Security Notice' : 'Direct Answer';
  }

  const action: TutorAction | undefined = msg.action;
  switch (action) {
    case 'clarify':
      return 'Clarifying Question';
    case 'hint':
      return msg.hintNumber ? `Hint ${msg.hintNumber}` : 'Targeted Hint';
    case 'redirect':
      return 'Refocus';
    case 'correct':
      return 'Trace Verified';
    case 'reveal':
      return 'Worked Solution';
    case 'answer':
      return 'Direct Answer';
    default:
      return 'Guidance';
  }
}

export function TutorWorkspace({
  mode,
  activeTarget,
  messages,
  turnCount,
  hintCount,
  clarificationUsed,
  isRunComplete,
  isLoading,
  input,
  error,
  summary,
  onInputChange,
  onSubmitMessage,
  onShowSolution,
  onStartNewRun,
  onSelectConceptQuestion,
}: TutorWorkspaceProps) {
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, summary]);

  const isQaMode = mode === 'other_questions';
  const effectiveMaxHints = clarificationUsed ? 1 : MAX_HINTS;
  const isLocked = !isQaMode && (isRunComplete || turnCount >= MAX_TURNS);
  const inputDisabled = isLocked || isLoading;

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (inputDisabled) return;
    onSubmitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!inputDisabled) {
        onSubmitMessage();
      }
    }
  };

  return (
    <main className="workspace-grid-bg flex flex-col min-h-[520px] lg:h-full lg:min-h-0">
      {/* Clean Read-Only Top Status Bar (Practice Modes) / Clear Chat Bar (Other Questions) */}
      {!isQaMode ? (
        <div
          className="shrink-0 bg-[#16161a]/95 border-b border-[#ececec]/10 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tabular-nums">
            <span className="px-2.5 py-1 bg-[#0c0c0e] border border-[#ececec]/15 text-[#ececec]">
              Turns: <strong className="text-[#3b82f6]">{turnCount} / {MAX_TURNS}</strong>
            </span>
            <span className="px-2.5 py-1 bg-[#0c0c0e] border border-[#ececec]/15 text-[#ececec]">
              Hints: <strong className="text-[#3b82f6]">{hintCount} / {effectiveMaxHints}</strong>
            </span>
            {clarificationUsed && (
              <span className="text-[10px] uppercase tracking-[0.1em] text-[#ececec]/55">
                · Turn 1 clarification used
              </span>
            )}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ececec]/45">
            {isLocked ? 'Run Complete' : 'Socratic Mode Active'}
          </span>
        </div>
      ) : (
        <div className="shrink-0 bg-[#16161a]/95 border-b border-[#ececec]/10 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ececec]/60">
            Open Q&amp;A · Ask About Any Topic (No Turn Limits)
          </span>
          <button
            type="button"
            onClick={onStartNewRun}
            disabled={messages.length === 0 || isLoading}
            className="px-3 py-1 bg-transparent border border-[#ececec]/20 hover:border-[#ececec]/50 text-[#ececec] font-mono text-[10px] font-bold uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          >
            Clear Chat
          </button>
        </div>
      )}

      {/* Scrollable Chat Area */}
      <div
        className="flex-1 overflow-y-auto px-6 sm:px-10 lg:px-12 py-8 sm:py-10 flex flex-col"
        role="log"
        aria-live="polite"
        aria-label="Tutor conversation feed"
      >
        {messages.length === 0 ? (
          isQaMode ? (
            <div className="mt-auto max-w-2xl space-y-6">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6] mb-3">
                  Other Questions · Open Q&amp;A
                </span>
                <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.4rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-[#ececec] text-balance mb-5">
                  Ask Any Question.
                </h1>
                <p className="text-base sm:text-[1.02rem] leading-relaxed text-[#ececec]/88 max-w-xl">
                  Ask anything—Binary Search follow-ups, other algorithms and data
                  structures, general programming, math, or study topics—and get clear,
                  direct answers without the 3-turn Socratic restriction.
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
                  Try a Quick Question
                </span>
                <div className="flex flex-wrap gap-2">
                  {CONCEPT_QA_STARTERS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isLoading}
                      onClick={() => onSelectConceptQuestion(q)}
                      className="px-3 py-2 bg-[#16161a] border border-[#ececec]/18 hover:border-[#3b82f6] hover:text-[#ececec] text-xs text-[#ececec]/85 text-left transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-auto max-w-2xl space-y-6">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6] mb-3">
                  {mode === 'official'
                    ? `Official Practice · Turn 1 of ${MAX_TURNS}`
                    : `Custom Practice · Turn 1 of ${MAX_TURNS}`}
                </span>
                <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.75rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-[#ececec] text-balance mb-5">
                  The Trace Begins.
                </h1>
                <p className="text-base sm:text-[1.05rem] leading-relaxed text-[#ececec]/88 max-w-xl">
                  Walk through your Binary Search trace for target{' '}
                  <span className="font-mono font-bold text-[#ececec]">
                    {activeTarget}
                  </span>
                  . Rather than giving away the answer right away, I will read your
                  reasoning and guide you with targeted hints if anything is off.
                </p>
              </div>

              <div className="bg-[#3b82f6] px-4 py-3.5 text-[#0c0c0e] text-xs sm:text-[0.82rem] font-bold leading-relaxed">
                TIP: Write out your starting low and high, each mid index and array value,
                bound updates, final result (index or low &gt; high), and total middle
                elements inspected.
              </div>
            </div>
          )
        ) : (
          <div className="max-w-2xl w-full mx-auto space-y-6 my-auto pt-2">
            {messages.map((msg) => {
              const isLearner = msg.role === 'learner';

              if (isLearner) {
                return (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50 tabular-nums">
                      You{msg.turnNumber ? ` · Turn ${msg.turnNumber}` : ''}
                    </div>
                    <div className="max-w-[88%] bg-[#ececec] text-[#0c0c0e] px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap break-words font-medium">
                      {msg.isEmptySubmission ? (
                        <span className="italic opacity-65">
                          (Empty response submitted)
                        </span>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                );
              }

              const actionLabel = getTutorActionLabel(msg, mode);

              return (
                <div key={msg.id} className="flex flex-col items-start">
                  <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em]">
                    <span className="text-[#ececec]/60">
                      {isQaMode ? 'AI Assistant' : 'AI Tutor'}
                    </span>
                    <span className="text-[#ececec]/30" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        msg.action === 'correct'
                          ? 'text-emerald-400 font-bold'
                          : msg.action === 'hint' || msg.action === 'answer'
                          ? 'text-[#3b82f6] font-bold'
                          : msg.action === 'reveal'
                          ? 'text-amber-400 font-bold'
                          : 'text-[#ececec]/70'
                      }
                    >
                      {actionLabel}
                    </span>
                    {msg.isFallback && (
                      <>
                        <span className="text-[#ececec]/30" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#ececec]/50">Fallback Mode</span>
                      </>
                    )}
                  </div>
                  <div className="max-w-[94%] bg-[#16161a] border border-[#ececec]/15 px-5 py-4 text-sm leading-relaxed text-[#ececec]/90 whitespace-pre-wrap break-words">
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex flex-col items-start" role="status">
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6]">
                  {isQaMode ? 'AI Assistant' : 'AI Tutor'}
                </div>
                <div className="bg-[#16161a] border border-[#ececec]/15 px-5 py-3.5 text-sm text-[#ececec]/70 flex items-center gap-2.5">
                  <span>
                    {isQaMode
                      ? 'Preparing your answer'
                      : 'Reviewing your Binary Search trace'}
                  </span>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-bounce" />
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="bg-red-500/10 border border-red-400/40 px-4 py-3 text-sm text-red-200"
              >
                {error}
              </div>
            )}

            {!isQaMode && isRunComplete && summary && (
              <div className="pt-2">
                <SummaryCard
                  summary={summary}
                  turnCount={turnCount}
                  hintCount={hintCount}
                  clarificationUsed={clarificationUsed}
                  onStartNewRun={onStartNewRun}
                />
              </div>
            )}
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Pinned Input Box */}
      <div className="shrink-0 bg-[#16161a] border-t border-[#ececec]/10 p-5 sm:p-6">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <label htmlFor="trace-input" className="sr-only">
            {isQaMode
              ? 'Ask any question'
              : 'Enter your Binary Search trace explanation'}
          </label>
          <textarea
            id="trace-input"
            ref={textareaRef}
            rows={3}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={inputDisabled}
            placeholder={
              isQaMode
                ? 'Ask any question (e.g., How does Merge Sort compare to Quick Sort? or Explain Big-O notation)'
                : isRunComplete
                ? 'This run is complete. Click "Start New Run" to practice again.'
                : 'Write your step-by-step Binary Search trace (e.g., low = 0, high = 8, Iter 1: mid = ...)'
            }
            className="w-full resize-none rounded bg-black/25 border border-[#ececec]/12 px-4 py-3 text-sm leading-relaxed text-[#ececec] placeholder:text-[#ececec]/35 focus:border-[#3b82f6] focus:outline-none disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50">
              {!isQaMode && isRunComplete
                ? 'Run complete · Inputs locked'
                : 'Press Enter to send · Shift+Enter for new line'}
            </span>

            <div className="flex items-center gap-3">
              {!isQaMode && (
                <button
                  type="button"
                  onClick={onShowSolution}
                  disabled={inputDisabled}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border border-amber-400/50 hover:bg-amber-500/20 hover:border-amber-400 text-amber-200 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  Show Solution
                </button>
              )}

              <button
                type="submit"
                disabled={inputDisabled}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ececec] hover:bg-white text-[#0c0c0e] font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
              >
                <SendHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                {isQaMode ? 'Ask Question' : 'Send'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
