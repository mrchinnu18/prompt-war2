import {
  MAX_HINTS,
  MAX_TURNS,
  REQUIRED_CHECKPOINTS,
} from '../lib/binarySearchDomain';

interface MetaSidebarProps {
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
}

export function MetaSidebar({
  turnCount,
  hintCount,
  clarificationUsed,
}: MetaSidebarProps) {
  return (
    <aside
      aria-label="Session Rules and Progress"
      className="flex flex-col bg-[#16161a] border-t lg:border-t-0 lg:border-l border-[#ececec]/10 lg:h-full lg:overflow-y-auto"
    >
      <div className="p-6 flex flex-col gap-6 flex-1">
        {/* Session Stats — Live Turn & Hints Badges */}
        <section aria-labelledby="session-stats-heading" aria-live="polite">
          <h3
            id="session-stats-heading"
            className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec]/50"
          >
            Session Stats
          </h3>

          <div className="mt-3 pt-3 border-t border-[#ececec]/10 flex items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ececec]/60">
              Turn:
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-[#ececec]">
              {turnCount} / {MAX_TURNS}
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-[#ececec]/10">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ececec]/60">
                Hints Used:
              </span>
              <span className="font-mono text-2xl font-bold tabular-nums text-[#ececec]">
                {hintCount} / {MAX_HINTS}
              </span>
            </div>
            {clarificationUsed && (
              <p className="mt-1.5 font-mono text-[10px] leading-snug text-[#3b82f6]">
                Clarifying question used (max 1 hint this run)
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

        {/* Formula, Termination & Complexity Reference */}
        <section
          aria-labelledby="formula-rules-heading"
          className="mt-auto pt-2"
        >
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
