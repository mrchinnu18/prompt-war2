import {
  CONCEPT_QA_STARTERS,
  MAX_HINTS,
  MAX_TURNS,
  REQUIRED_CHECKPOINTS,
  type AppMode,
} from '../lib/binarySearchDomain';

interface MetaSidebarProps {
  mode: AppMode;
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
  isLoading: boolean;
  onSelectConceptQuestion: (question: string) => void;
}

export function MetaSidebar({
  mode,
  turnCount,
  hintCount,
  clarificationUsed,
  isLoading,
  onSelectConceptQuestion,
}: MetaSidebarProps) {
  return (
    <aside
      aria-label="Session Rules and Progress"
      className="flex flex-col bg-[#16161a] border-t lg:border-t-0 lg:border-l border-[#ececec]/10 lg:h-full lg:overflow-y-auto"
    >
      <div className="p-6 flex flex-col gap-6 flex-1">
        {mode === 'concept_qa' ? (
          <>
            <section aria-labelledby="qa-scope-heading">
              <h3
                id="qa-scope-heading"
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#3b82f6]"
              >
                Strict Concept Scope
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#ececec]/75">
                This clarifier answers questions grounded strictly in the supplied Binary
                Search Concept Card. Unrelated topics or off-topic prompts are
                automatically redirected back to Binary Search.
              </p>
            </section>

            <section aria-labelledby="starter-questions-heading">
              <h3
                id="starter-questions-heading"
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50"
              >
                Concept Card Questions
              </h3>
              <div className="mt-3 flex flex-col gap-2">
                {CONCEPT_QA_STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onSelectConceptQuestion(q)}
                    className="text-left p-2.5 border border-[#ececec]/12 hover:border-[#3b82f6] bg-[#0c0c0e]/40 text-xs leading-snug text-[#ececec]/85 hover:text-[#ececec] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Session Stats — Read-Only Turn & Hints Counters */}
            <section aria-labelledby="session-stats-heading" aria-live="polite">
              <h3
                id="session-stats-heading"
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50"
              >
                Session Stats
              </h3>

              <div className="mt-3 pt-3 border-t border-[#ececec]/10 flex items-baseline justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ececec]/60">
                  Turns:
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums text-[#ececec]">
                  {turnCount} / {MAX_TURNS}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-[#ececec]/10">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ececec]/60">
                    Hints:
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums text-[#ececec]">
                    {hintCount} / {clarificationUsed ? 1 : MAX_HINTS}
                  </span>
                </div>
                {clarificationUsed && (
                  <p className="mt-1.5 font-mono text-[10px] leading-snug text-[#3b82f6]">
                    Turn 1 clarification used (hint cap set to 1)
                  </p>
                )}
              </div>
            </section>

            {/* 5 Required Checkpoints */}
            <section aria-labelledby="checkpoints-heading">
              <h3
                id="checkpoints-heading"
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50"
              >
                5 Checkpoints
              </h3>

              <ol className="mt-3.5 flex flex-col gap-3">
                {REQUIRED_CHECKPOINTS.map((item) => (
                  <li key={item.id} className="text-xs leading-snug">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-[#3b82f6] font-bold shrink-0 tabular-nums">
                        [{item.number}]
                      </span>
                      <span className="font-medium text-[#ececec]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-0.5 pl-8 text-[11px] leading-relaxed text-[#ececec]/55">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {/* Formula, Termination & Complexity Reference */}
        <section aria-labelledby="formula-rules-heading" className="mt-auto pt-2">
          <h3 id="formula-rules-heading" className="sr-only">
            Binary Search Formula, Termination, and Complexity Rules
          </h3>
          <div className="p-3.5 border border-dashed border-[#ececec]/15 font-mono text-[11px] leading-relaxed text-[#ececec]/70 space-y-1">
            <p className="text-[#ececec] font-bold">
              mid = floor((low + high) / 2)
            </p>
            <p>array[mid] == target → found</p>
            <p>array[mid] &lt; target → low = mid + 1</p>
            <p>array[mid] &gt; target → high = mid - 1</p>
            <p className="pt-1 text-[#ececec]/55">
              while low &lt;= high (stops if found or low &gt; high)
            </p>
            <p className="pt-1.5 border-t border-[#ececec]/10 text-[10px] text-[#ececec]/55">
              Time: O(log n) · Space: O(1) · Distinct sorted
            </p>
          </div>
        </section>
      </div>
    </aside>
  );
}
