export const SORTED_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;
export const TARGET_VALUE = 31;
export const MAX_TURNS = 3;
export const MAX_HINTS = 2;
export const MAX_CLARIFICATIONS = 1;

export type AppMode = 'official' | 'custom' | 'other_questions';

export type TutorAction =
  | 'clarify'
  | 'hint'
  | 'redirect'
  | 'correct'
  | 'reveal'
  | 'answer';

export type UnderstandingLabel =
  | 'Demonstrated Understanding'
  | 'Developing'
  | 'Getting Started';

export type ApiUnderstandingLabel = UnderstandingLabel | 'None';

export interface CustomProblem {
  array: number[];
  target: number;
}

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
  mode: AppMode;
  customProblem: CustomProblem | null;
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
    detail: 'Explain how low or high changes after comparing array[mid] with target.',
  },
  {
    id: 'final-index',
    number: '04',
    title: 'Final result',
    detail: 'Identify the 0-based index where found, or confirm low > high if absent.',
  },
  {
    id: 'inspected-count',
    number: '05',
    title: 'Middle elements inspected',
    detail: 'Count how many middle elements were checked before stopping.',
  },
] as const;

export interface CustomPreset {
  id: string;
  label: string;
  array: number[];
  target: number;
}

export const CUSTOM_PRESETS: readonly CustomPreset[] = [
  {
    id: 'target-absent',
    label: 'Target Absent',
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 25,
  },
  {
    id: 'single-element',
    label: 'Single Element',
    array: [15],
    target: 15,
  },
  {
    id: 'left-boundary',
    label: 'Left Boundary',
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 3,
  },
] as const;

export const CONCEPT_QA_STARTERS: readonly string[] = [
  'Why does Binary Search require a sorted array?',
  'How does Merge Sort compare to Quick Sort?',
  'Explain Big-O notation with simple examples',
  'What is the difference between a stack and a queue?',
  'How is mid calculated in Binary Search?',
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
  terminatedAbsent?: boolean;
}

export function buildReplaySteps(
  array: readonly number[],
  target: number
): TraceReplayStep[] {
  const steps: TraceReplayStep[] = [
    {
      id: 'init',
      label: 'Init',
      low: 0,
      high: array.length - 1,
      mid: null,
      midValue: null,
      formula: `low = 0, high = ${array.length - 1}`,
      comparison: `Search spans indices 0 through ${array.length - 1} (${array.length} distinct element${array.length === 1 ? '' : 's'}).`,
      update: `Enter loop because low (0) <= high (${array.length - 1}).`,
      found: false,
    },
  ];

  let low = 0;
  let high = array.length - 1;
  let iter = 0;
  let found = false;
  const inspected: number[] = [];

  while (low <= high) {
    iter += 1;
    const mid = Math.floor((low + high) / 2);
    const midValue = array[mid];
    inspected.push(midValue);

    if (midValue === target) {
      steps.push({
        id: `iter-${iter}`,
        label: `Iter ${iter}`,
        low,
        high,
        mid,
        midValue,
        formula: `mid = floor((${low} + ${high}) / 2) = ${mid}`,
        comparison: `array[${mid}] = ${midValue} == ${target} (exact match)`,
        update: `Found at index ${mid} after inspecting ${iter} middle element${iter === 1 ? '' : 's'} (${inspected.join(', ')}).`,
        found: true,
      });
      found = true;
      break;
    } else if (midValue < target) {
      const nextLow = mid + 1;
      steps.push({
        id: `iter-${iter}`,
        label: `Iter ${iter}`,
        low,
        high,
        mid,
        midValue,
        formula: `mid = floor((${low} + ${high}) / 2) = ${mid}`,
        comparison: `array[${mid}] = ${midValue} < ${target} (search right half)`,
        update: `Update low = mid + 1 = ${nextLow} (high stays ${high}).`,
        found: false,
      });
      low = nextLow;
    } else {
      const nextHigh = mid - 1;
      steps.push({
        id: `iter-${iter}`,
        label: `Iter ${iter}`,
        low,
        high,
        mid,
        midValue,
        formula: `mid = floor((${low} + ${high}) / 2) = ${mid}`,
        comparison: `array[${mid}] = ${midValue} > ${target} (search left half)`,
        update: `Update high = mid - 1 = ${nextHigh} (low stays ${low}).`,
        found: false,
      });
      high = nextHigh;
    }
  }

  if (!found) {
    steps.push({
      id: 'stop',
      label: 'Stop',
      low,
      high,
      mid: null,
      midValue: null,
      formula: `low = ${low}, high = ${high} (low > high)`,
      comparison: `Interval is empty — target ${target} is not in the array.`,
      update: `Terminated after inspecting ${iter} middle element${iter === 1 ? '' : 's'} (${inspected.join(', ')}).`,
      found: false,
      terminatedAbsent: true,
    });
  }

  return steps;
}

export function parseCustomProblemInput(
  arrayText: string,
  targetText: string
): { problem: CustomProblem | null; error: string | null } {
  const parts = arrayText
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length < 1 || parts.length > 15) {
    return {
      problem: null,
      error: 'Enter between 1 and 15 integers separated by commas.',
    };
  }

  const nums: number[] = [];
  for (const part of parts) {
    if (!/^-?\d+$/.test(part)) {
      return {
        problem: null,
        error: `"${part}" is not a valid integer.`,
      };
    }
    nums.push(Number(part));
  }

  for (let i = 1; i < nums.length; i += 1) {
    if (nums[i] <= nums[i - 1]) {
      return {
        problem: null,
        error: 'Array elements must be distinct and sorted in strictly ascending order.',
      };
    }
  }

  const trimmedTarget = targetText.trim();
  if (!/^-?\d+$/.test(trimmedTarget)) {
    return {
      problem: null,
      error: 'Target must be a valid integer.',
    };
  }

  return {
    problem: { array: nums, target: Number(trimmedTarget) },
    error: null,
  };
}
