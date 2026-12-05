import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ConceptCardPanel } from './components/ConceptCardPanel';
import { MetaSidebar } from './components/MetaSidebar';
import { TutorWorkspace } from './components/TutorWorkspace';
import {
  CUSTOM_PRESETS,
  MAX_HINTS,
  MAX_TURNS,
  SORTED_ARRAY,
  TARGET_VALUE,
  type AppMode,
  type ChatMessage,
  type CustomProblem,
  type RunSummary,
  type TutorRequestPayload,
  type TutorResponsePayload,
} from './lib/binarySearchDomain';

const OFFICIAL_STORAGE_KEY = 'teach_dont_tell_binary_search_run_v1';

interface PracticeRunState {
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
  isRunComplete: boolean;
  messages: ChatMessage[];
  summaryData: RunSummary | null;
}

const EMPTY_RUN_STATE: PracticeRunState = {
  turnCount: 0,
  hintCount: 0,
  clarificationUsed: false,
  isRunComplete: false,
  messages: [],
  summaryData: null,
};

function loadOfficialRunState(): PracticeRunState {
  if (typeof window === 'undefined') {
    return EMPTY_RUN_STATE;
  }
  try {
    const raw = window.localStorage.getItem(OFFICIAL_STORAGE_KEY);
    if (!raw) return EMPTY_RUN_STATE;
    const parsed = JSON.parse(raw) as Partial<PracticeRunState>;
    const clarificationUsed = Boolean(parsed.clarificationUsed);
    const maxHints = clarificationUsed ? 1 : MAX_HINTS;
    const turnCount = Math.max(
      0,
      Math.min(MAX_TURNS, Number(parsed.turnCount) || 0)
    );
    const hintCount = Math.max(
      0,
      Math.min(maxHints, Number(parsed.hintCount) || 0)
    );
    const isRunComplete = Boolean(parsed.isRunComplete);
    const messages = Array.isArray(parsed.messages) ? parsed.messages : [];
    const summaryData =
      parsed.summaryData && typeof parsed.summaryData === 'object'
        ? parsed.summaryData
        : null;

    return {
      turnCount,
      hintCount,
      clarificationUsed,
      isRunComplete,
      messages,
      summaryData,
    };
  } catch {
    return EMPTY_RUN_STATE;
  }
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const MODE_TABS: readonly { id: AppMode; label: string }[] = [
  { id: 'official', label: 'Binary Search: Official Practice' },
  { id: 'custom', label: 'Custom Binary Search' },
  { id: 'other_questions', label: 'Other Questions' },
] as const;

export default function App() {
  // Default active tab MUST be the Official Binary Search Practice problem
  const [activeMode, setActiveMode] = useState<AppMode>('official');

  // Isolated per-mode state so turn/hint counters never leak across tabs
  const [officialRun, setOfficialRun] = useState<PracticeRunState>(() =>
    loadOfficialRunState()
  );
  const [customProblem, setCustomProblem] = useState<CustomProblem>({
    array: [...CUSTOM_PRESETS[0].array],
    target: CUSTOM_PRESETS[0].target,
  });
  const [customRun, setCustomRun] = useState<PracticeRunState>(EMPTY_RUN_STATE);
  const [qaMessages, setQaMessages] = useState<ChatMessage[]>([]);

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Persist Official Practice run in localStorage so refreshes preserve the run and cannot bypass turn limits
  useEffect(() => {
    try {
      const isFresh =
        officialRun.turnCount === 0 &&
        officialRun.hintCount === 0 &&
        !officialRun.clarificationUsed &&
        !officialRun.isRunComplete &&
        officialRun.messages.length === 0 &&
        officialRun.summaryData === null;

      if (isFresh) {
        window.localStorage.removeItem(OFFICIAL_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          OFFICIAL_STORAGE_KEY,
          JSON.stringify(officialRun)
        );
      }
    } catch {
      // Ignore storage access errors gracefully
    }
  }, [officialRun]);

  const currentRun: PracticeRunState =
    activeMode === 'official'
      ? officialRun
      : activeMode === 'custom'
      ? customRun
      : EMPTY_RUN_STATE;

  const currentMessages =
    activeMode === 'other_questions' ? qaMessages : currentRun.messages;

  const activeArray =
    activeMode === 'custom' ? customProblem.array : SORTED_ARRAY;
  const activeTarget =
    activeMode === 'custom' ? customProblem.target : TARGET_VALUE;

  const handleSelectMode = (nextMode: AppMode) => {
    if (nextMode === activeMode || isLoading) return;
    setActiveMode(nextMode);
    setInput('');
    setError(null);
  };

  const handleStartNewRun = () => {
    setInput('');
    setError(null);
    setIsLoading(false);

    if (activeMode === 'official') {
      try {
        window.localStorage.removeItem(OFFICIAL_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setOfficialRun(EMPTY_RUN_STATE);
    } else if (activeMode === 'custom') {
      setCustomRun(EMPTY_RUN_STATE);
    } else {
      setQaMessages([]);
    }
  };

  const handleApplyCustomProblem = (problem: CustomProblem) => {
    setCustomProblem(problem);
    setCustomRun(EMPTY_RUN_STATE);
    setInput('');
    setError(null);
  };

  const sendRequest = async (options: {
    userMessage: string;
    forceReveal?: boolean;
    modeOverride?: AppMode;
  }) => {
    const targetMode = options.modeOverride ?? activeMode;
    const isQa = targetMode === 'other_questions';
    const runState = targetMode === 'official' ? officialRun : customRun;

    if ((!isQa && runState.isRunComplete) || isLoading) return;

    const { userMessage, forceReveal = false } = options;
    const trimmed = userMessage.trim();
    setError(null);
    setIsLoading(true);

    const optimisticTurn = isQa
      ? undefined
      : Math.min(MAX_TURNS, runState.turnCount + 1);

    const learnerMessage: ChatMessage = {
      id: createId(),
      role: 'learner',
      content: forceReveal
        ? 'Show Solution'
        : trimmed || '(Empty response submitted)',
      turnNumber: optimisticTurn,
      isEmptySubmission: !forceReveal && trimmed.length === 0,
    };

    const existingMsgs = isQa ? qaMessages : runState.messages;
    const nextMessagesForApi = forceReveal
      ? existingMsgs.map((m) => ({ role: m.role, content: m.content }))
      : [
          ...existingMsgs.map((m) => ({ role: m.role, content: m.content })),
          { role: 'learner' as const, content: userMessage },
        ];

    if (targetMode === 'official') {
      setOfficialRun((prev) => ({
        ...prev,
        messages: [...prev.messages, learnerMessage],
      }));
    } else if (targetMode === 'custom') {
      setCustomRun((prev) => ({
        ...prev,
        messages: [...prev.messages, learnerMessage],
      }));
    } else {
      setQaMessages((prev) => [...prev, learnerMessage]);
    }

    if (!forceReveal) {
      setInput('');
    }

    try {
      const payload: TutorRequestPayload = {
        mode: targetMode,
        customProblem: targetMode === 'custom' ? customProblem : null,
        messages: nextMessagesForApi,
        turnCount: isQa ? 0 : runState.turnCount,
        hintCount: isQa ? 0 : runState.hintCount,
        clarificationUsed: isQa ? false : runState.clarificationUsed,
        forceReveal: isQa ? false : forceReveal,
      };

      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = (await res.json()) as TutorResponsePayload;

      const tutorMessage: ChatMessage = {
        id: createId(),
        role: 'tutor',
        content: data.message,
        action: data.action,
        hintNumber: data.action === 'hint' ? data.nextHintCount : undefined,
        isFallback: data.isFallback,
      };

      if (targetMode === 'other_questions') {
        setQaMessages((prev) => [...prev, tutorMessage]);
      } else {
        const nextSummary: RunSummary | null =
          data.isRunComplete && data.understandingLabel !== 'None'
            ? {
                understandingLabel: data.understandingLabel,
                summaryExplanation: data.summaryExplanation,
                nextStep: data.nextStep,
                isFallback: data.isFallback,
              }
            : null;

        const updateFn = (prev: PracticeRunState): PracticeRunState => ({
          turnCount: data.nextTurnCount,
          hintCount: data.nextHintCount,
          clarificationUsed: data.nextClarificationUsed,
          isRunComplete: data.isRunComplete,
          messages: [...prev.messages, tutorMessage],
          summaryData: nextSummary ?? prev.summaryData,
        });

        if (targetMode === 'official') {
          setOfficialRun(updateFn);
        } else {
          setCustomRun(updateFn);
        }
      }
    } catch (err) {
      console.error('Tutor request error:', err);
      setError(
        'Could not reach the tutor service. Please check your connection and try again.'
      );
      if (targetMode === 'official') {
        setOfficialRun((prev) => ({
          ...prev,
          messages: prev.messages.filter((m) => m.id !== learnerMessage.id),
        }));
      } else if (targetMode === 'custom') {
        setCustomRun((prev) => ({
          ...prev,
          messages: prev.messages.filter((m) => m.id !== learnerMessage.id),
        }));
      } else {
        setQaMessages((prev) => prev.filter((m) => m.id !== learnerMessage.id));
      }
      if (!forceReveal) {
        setInput(userMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitMessage = () => {
    void sendRequest({ userMessage: input, forceReveal: false });
  };

  const handleShowSolution = () => {
    void sendRequest({ userMessage: '', forceReveal: true });
  };

  const handleSelectConceptQuestion = (question: string) => {
    void sendRequest({
      userMessage: question,
      forceReveal: false,
      modeOverride: 'other_questions',
    });
  };

  const canResetCurrentMode =
    activeMode === 'other_questions'
      ? qaMessages.length > 0
      : currentRun.messages.length > 0 || currentRun.isRunComplete;

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#0c0c0e] text-[#ececec] lg:overflow-hidden">
      {/* Full-Width Single-Row Top Bar: Brand | 3 Mode Tabs | Start New Run */}
      <header className="shrink-0 min-h-[60px] bg-[#0c0c0e] border-b-2 border-[#ececec] px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8 z-10">
        <span className="font-display text-base sm:text-lg font-extrabold uppercase tracking-[-0.04em] leading-none text-[#ececec] whitespace-nowrap shrink-0">
          Teach, Don&apos;t Tell
        </span>

        <nav
          aria-label="Practice and Reference Sections"
          role="tablist"
          className="flex items-center gap-1.5 p-1 bg-[#16161a] border border-[#ececec]/15 overflow-x-auto"
        >
          {MODE_TABS.map((tab) => {
            const active = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={isLoading}
                onClick={() => handleSelectMode(tab.id)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] ${
                  active
                    ? 'bg-[#3b82f6] text-[#0c0c0e] font-bold'
                    : 'text-[#ececec]/75 hover:text-[#ececec] hover:bg-[#ececec]/8'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleStartNewRun}
          disabled={!canResetCurrentMode || isLoading}
          aria-label={activeMode === 'other_questions' ? 'Clear Chat' : 'Start New Run'}
          title={activeMode === 'other_questions' ? 'Clear Chat' : 'Start New Run'}
          className="inline-flex items-center justify-center w-9 h-9 bg-transparent border border-[#ececec]/15 hover:border-[#ececec]/45 text-[#ececec] transition-colors duration-150 shrink-0 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      </header>

      {/* Three-Column Responsive Studio Grid: 320px | 1fr | 300px */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-[300px_1fr_280px] xl:grid-cols-[320px_1fr_300px]">
        <ConceptCardPanel
          mode={activeMode}
          activeArray={activeArray}
          activeTarget={activeTarget}
          isRunComplete={activeMode !== 'other_questions' && currentRun.isRunComplete}
          onApplyCustomProblem={handleApplyCustomProblem}
        />

        <TutorWorkspace
          mode={activeMode}
          activeTarget={activeTarget}
          messages={currentMessages}
          turnCount={currentRun.turnCount}
          hintCount={currentRun.hintCount}
          clarificationUsed={currentRun.clarificationUsed}
          isRunComplete={activeMode !== 'other_questions' && currentRun.isRunComplete}
          isLoading={isLoading}
          input={input}
          error={error}
          summary={activeMode !== 'other_questions' ? currentRun.summaryData : null}
          onInputChange={setInput}
          onSubmitMessage={handleSubmitMessage}
          onShowSolution={handleShowSolution}
          onStartNewRun={handleStartNewRun}
          onSelectConceptQuestion={handleSelectConceptQuestion}
        />

        <MetaSidebar
          mode={activeMode}
          turnCount={currentRun.turnCount}
          hintCount={currentRun.hintCount}
          clarificationUsed={currentRun.clarificationUsed}
          isLoading={isLoading}
          onSelectConceptQuestion={handleSelectConceptQuestion}
        />
      </div>
    </div>
  );
}
