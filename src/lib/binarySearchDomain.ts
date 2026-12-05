export const SORTED_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;
export const TARGET_VALUE = 31;
export const MAX_TURNS = 3;
export const MAX_HINTS = 2;
export const MAX_CLARIFICATIONS = 1;

export type TutorAction = 'clarify' | 'hint' | 'redirect' | 'correct' | 'reveal';

export type UnderstandingLabel =
  | 'Demonstrated Understanding'
  | 'Developing'
  | 'Getting Started';

export type ApiUnderstandingLabel = UnderstandingLabel | 'None';

export interface ChatMessage {
  id: string;
  role: 'learner' | 'tutor';
  content: string;
  action?: TutorAction;
  turnNumber?: number;
  hintNumber?: number;
  isFallback?: boolean;
  isEmptySubmission?: boolean;
}

export interface RunSummary {
  understandingLabel: UnderstandingLabel;
  summaryExplanation: string;
  nextStep: string;
  isFallback?: boolean;
}

export interface TutorRequestPayload {
  messages: Array<{
    role: 'learner' | 'tutor';
    content: string;
  }>;
  turnCount: number;
  hintCount: number;
  clarificationUsed: boolean;
  forceReveal: boolean;
}

export interface TutorResponsePayload {
  action: TutorAction;
  message: string;
  understandingLabel: ApiUnderstandingLabel;
  summaryExplanation: string;
  nextStep: string;
  nextTurnCount: number;
  nextHintCount: number;
  nextClarificationUsed: boolean;
  isRunComplete: boolean;
  isFallback: boolean;
}

export interface CheckpointItem {
  id: string;
  number: string;
  title: string;
  detail: string;
}

export const REQUIRED_CHECKPOINTS: readonly CheckpointItem[] = [
  {
    id: 'init',
    number: '01',
    title: 'Initial bounds',
    detail: 'State the starting low and high indices for the 0-indexed array.',
  },
  {
    id: 'mid',
    number: '02',
    title: 'Each middle element',
    detail: 'Compute the mid index and name array[mid] in every iteration.',
  },
  {
    id: 'updates',
    number: '03',
    title: 'Bound updates',
    detail: 'Explain how low or high changes after comparing array[mid] with 31.',
  },
  {
    id: 'final-index',
    number: '04',
    title: 'Final index',
    detail: 'Identify the exact 0-based index where the target is located.',
  },
  {
    id: 'inspected-count',
    number: '05',
    title: 'Middle elements inspected',
    detail: 'Count how many middle elements were checked before stopping.',
  },
] as const;

export interface TraceReplayStep {
  id: string;
  label: string;
  low: number;
  high: number;
  mid: number | null;
  midValue: number | null;
  formula: string;
  comparison: string;
  update: string;
  found: boolean;
}

export const WORKED_SOLUTION_STEPS: readonly TraceReplayStep[] = [
  {
    id: 'init',
    label: 'Init',
    low: 0,
    high: 8,
    mid: null,
    midValue: null,
    formula: 'low = 0, high = 8',
    comparison: 'Search spans indices 0 through 8 (9 distinct elements).',
    update: 'Enter loop because low (0) <= high (8).',
    found: false,
  },
  {
    id: 'iter-1',
    label: 'Iter 1',
    low: 0,
    high: 8,
    mid: 4,
    midValue: 23,
    formula: 'mid = floor((0 + 8) / 2) = 4',
    comparison: 'array[4] = 23 < 31 (target is in the right half)',
    update: 'Update low = mid + 1 = 5 (high stays 8).',
    found: false,
  },
  {
    id: 'iter-2',
    label: 'Iter 2',
    low: 5,
    high: 8,
    mid: 6,
    midValue: 38,
    formula: 'mid = floor((5 + 8) / 2) = 6',
    comparison: 'array[6] = 38 > 31 (target is in the left half)',
    update: 'Update high = mid - 1 = 5 (low stays 5).',
    found: false,
  },
  {
    id: 'iter-3',
    label: 'Iter 3',
    low: 5,
    high: 5,
    mid: 5,
    midValue: 31,
    formula: 'mid = floor((5 + 5) / 2) = 5',
    comparison: 'array[5] = 31 == 31 (exact match)',
    update: 'Found at index 5 after inspecting 3 middle elements (23, 38, 31).',
    found: true,
  },
] as const;
