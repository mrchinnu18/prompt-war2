import { useEffect, useState } from 'react';
import { ConceptCardPanel } from './components/ConceptCardPanel';
import { MetaSidebar } from './components/MetaSidebar';
import { TutorWorkspace } from './components/TutorWorkspace';
import {
  MAX_HINTS,
  MAX_TURNS,
  type ChatMessage,
  type RunSummary,
  type TutorRequestPayload,
  type TutorResponsePayload,
} from './lib/binarySearchDomain';

const STORAGE_KEY = 'teach_dont_tell_binary_search_run_v1';

interface PersistedRunState {
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
  isRunComplete: boolean;
  messages: ChatMessage[];
  summaryData: RunSummary | null;
}

const DEFAULT_RUN_STATE: PersistedRunState = {
  turnCount: 0,
  hintCount: 0,
  clarificationUsed: false,
  isRunComplete: false,
  messages: [],
  summaryData: null,
};

function loadPersistedRunState(): PersistedRunState {
  if (typeof window === 'undefined') {
    return DEFAULT_RUN_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RUN_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedRunState>;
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
    return DEFAULT_RUN_STATE;
  }
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [initialState] = useState<PersistedRunState>(() => loadPersistedRunState());

  // Application-enforced counters and run state persisted in localStorage
  const [turnCount, setTurnCount] = useState<number>(initialState.turnCount);
  const [hintCount, setHintCount] = useState<number>(initialState.hintCount);
  const [clarificationUsed, setClarificationUsed] = useState<boolean>(
    initialState.clarificationUsed
  );
  const [isRunComplete, setIsRunComplete] = useState<boolean>(
    initialState.isRunComplete
  );
  const [messages, setMessages] = useState<ChatMessage[]>(initialState.messages);
  const [summaryData, setSummaryData] = useState<RunSummary | null>(
    initialState.summaryData
  );
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Persist active run to localStorage so page refreshes preserve state and cannot bypass turn limits
  useEffect(() => {
    try {
      const isFresh =
        turnCount === 0 &&
        hintCount === 0 &&
        !clarificationUsed &&
        !isRunComplete &&
        messages.length === 0 &&
        summaryData === null;

      if (isFresh) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        const snapshot: PersistedRunState = {
          turnCount,
          hintCount,
          clarificationUsed,
          isRunComplete,
          messages,
          summaryData,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      }
    } catch {
      // Ignore storage quota or private-browsing errors gracefully
    }
  }, [turnCount, hintCount, clarificationUsed, isRunComplete, messages, summaryData]);

  const handleStartNewRun = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    setTurnCount(0);
    setHintCount(0);
    setClarificationUsed(false);
    setIsRunComplete(false);
    setMessages([]);
    setSummaryData(null);
    setInput('');
    setIsLoading(false);
    setError(null);
  };

  const sendToTutor = async (options: {
    userMessage: string;
    forceReveal?: boolean;
  }) => {
    if (isRunComplete || isLoading) return;

    const { userMessage, forceReveal = false } = options;
    const trimmed = userMessage.trim();
    setError(null);
    setIsLoading(true);

    const optimisticTurn = forceReveal
      ? turnCount
      : Math.min(MAX_TURNS, turnCount + 1);

    const learnerMessage: ChatMessage = {
      id: createId(),
      role: 'learner',
      content: forceReveal
        ? 'Show Solution'
        : trimmed || '(Empty response submitted)',
      turnNumber: forceReveal ? undefined : optimisticTurn,
      isEmptySubmission: !forceReveal && trimmed.length === 0,
    };

    const nextMessagesForApi = forceReveal
      ? messages.map((m) => ({ role: m.role, content: m.content }))
      : [
          ...messages.map((m) => ({ role: m.role, content: m.content })),
          { role: 'learner' as const, content: userMessage },
        ];

    setMessages((prev) => [...prev, learnerMessage]);
    if (!forceReveal) {
      setInput('');
    }

    try {
      const payload: TutorRequestPayload = {
        messages: nextMessagesForApi,
        turnCount,
        hintCount,
        clarificationUsed,
        forceReveal,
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

      setTurnCount(data.nextTurnCount);
      setHintCount(data.nextHintCount);
      setClarificationUsed(data.nextClarificationUsed);
      setIsRunComplete(data.isRunComplete);

      const tutorMessage: ChatMessage = {
        id: createId(),
        role: 'tutor',
        content: data.message,
        action: data.action,
        hintNumber: data.action === 'hint' ? data.nextHintCount : undefined,
        isFallback: data.isFallback,
      };

      setMessages((prev) => [...prev, tutorMessage]);

      if (data.isRunComplete && data.understandingLabel !== 'None') {
        setSummaryData({
          understandingLabel: data.understandingLabel,
          summaryExplanation: data.summaryExplanation,
          nextStep: data.nextStep,
          isFallback: data.isFallback,
        });
      }
    } catch (err) {
      console.error('Tutor request error:', err);
      setError(
        'Could not reach the tutor service. Please check your connection and try again.'
      );
      setMessages((prev) => prev.filter((m) => m.id !== learnerMessage.id));
      if (!forceReveal) {
        setInput(userMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitMessage = () => {
    void sendToTutor({ userMessage: input, forceReveal: false });
  };

  const handleShowSolution = () => {
    void sendToTutor({ userMessage: '', forceReveal: true });
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#0c0c0e] text-[#ececec] lg:overflow-hidden">
      {/* Full-Width Variation 2 Header */}
      <header className="shrink-0 h-[60px] bg-[#0c0c0e] border-b-2 border-[#ececec] px-6 flex items-center justify-between gap-6 z-10">
        <span className="font-display text-lg font-extrabold uppercase tracking-[-0.04em] leading-none text-[#ececec] whitespace-nowrap shrink-0">
          Teach, Don&apos;t Tell
        </span>

        <span className="hidden md:inline font-mono text-[10px] uppercase tracking-[0.15em] text-[#ececec] whitespace-nowrap">
          AI Learning Companion · Binary Search
        </span>

        <button
          type="button"
          onClick={handleStartNewRun}
          disabled={messages.length === 0 && !isRunComplete}
          className="px-4 py-2 bg-transparent border border-[#ececec]/15 hover:border-[#ececec]/45 text-[#ececec] font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
        >
          Start New Run
        </button>
      </header>

      {/* Three-Column Responsive Studio Grid: 320px | 1fr | 300px */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-[300px_1fr_280px] xl:grid-cols-[320px_1fr_300px]">
        <ConceptCardPanel isRunComplete={isRunComplete} />

        <TutorWorkspace
          messages={messages}
          turnCount={turnCount}
          hintCount={hintCount}
          isRunComplete={isRunComplete}
          isLoading={isLoading}
          input={input}
          error={error}
          summary={summaryData}
          onInputChange={setInput}
          onSubmitMessage={handleSubmitMessage}
          onShowSolution={handleShowSolution}
          onStartNewRun={handleStartNewRun}
        />

        <MetaSidebar
          turnCount={turnCount}
          hintCount={hintCount}
          clarificationUsed={clarificationUsed}
        />
      </div>
    </div>
  );
}
