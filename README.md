# Teach, Don't Tell — AI Learning Companion

An AI-powered Socratic tutor for **Binary Search** designed for public deployment on Vercel with **zero login walls**, **zero database or Firebase setup**, and **zero exposed frontend API keys**.

Each practice run allows up to **3 learner turns**, up to **2 progressive hints**, and at most **1 neutral clarifying question**, ending with an evidence-based **Understanding Summary** and a **Start New Run** reset.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons
- **Serverless Backend**: Standalone Node.js ES Module Vercel Serverless Function at `api/tutor.js` (also mounted in `server.ts` for local development on port `3000`)
- **AI Model & SDK**: `@google/genai` (`gemini-2.5-flash`) with strict structured JSON `responseSchema` executed exclusively on the server side
- **Persistence**: Client-side React state synchronized to `localStorage` (`teach_dont_tell_binary_search_run_v1`) so page refreshes preserve the active run and enforce turn limits without storing personal data on any server

---

## Concept Card (Sole Source of Truth)

- **Ascending Sorted Array (0-indexed, distinct elements)**: `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (indices `0`–`8`)
- **Target Element**: `31`
- **Formula & Update Rules**:
  - `mid = floor((low + high) / 2)`
  - If `array[mid] == target` → Found
  - If `array[mid] < target` → `low = mid + 1`
  - If `array[mid] > target` → `high = mid - 1`
  - Repeat while `low <= high` (terminates when found or `low > high`)
- **Complexity & Properties**:
  - Time complexity: `O(log n)`
  - Iterative space complexity: `O(1)`
  - Distinct elements in ascending order
- **5 Required Checkpoints**:
  1. Initial `low` (`0`) and `high` (`8`)
  2. `mid` index and `array[mid]` in every iteration (`mid = 4 -> 23`, `mid = 6 -> 38`, `mid = 5 -> 31`)
  3. How `low` / `high` update after each comparison (`31 > 23 -> low = 5`; `31 < 38 -> high = 5`)
  4. Final index (`5`)
  5. Number of middle elements inspected (`3`)

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root (ignored by Git):
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```
3. Run the development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

---

## Public Deployment on Vercel (via GitHub)

1. Push this repository to GitHub (make sure `.env.local` is never committed).
2. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
3. Confirm build settings (pre-configured in `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add your server-side Environment Variable under **Settings → Environment Variables**:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: Your Gemini API key
   - **Environments**: Production, Preview, Development
5. Deploy. Vercel serves the static frontend from `dist/` and routes `POST /api/tutor` to the serverless function `api/tutor.js` with `GEMINI_API_KEY` accessible exclusively on the server.

---

## Prompt Architecture & Security

`api/tutor.js` initializes `new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })` strictly on the server and calls `gemini-2.5-flash` with `responseMimeType: "application/json"` and a strict `responseSchema`:

```json
{
  "action": "clarify | hint | redirect | correct | reveal",
  "message": "string",
  "understandingLabel": "Demonstrated Understanding | Developing | Getting Started | None",
  "summaryExplanation": "string",
  "nextStep": "string"
}
```

### Grounding & Anti-Injection Safeguards

- **Concept Card Lock**: The system prompt constrains the tutor to facts on the Concept Card (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, Target `31`, update rules, `O(log n)` time, `O(1)` iterative space, `low > high` termination) and forbids arbitrary mastery percentages.
- **Prompt-Injection Precedence**: Injection checks (role overrides, hidden-prompt extraction, grading manipulation) execute **before** direct solution-phrase matching so prompt-injection attempts never trigger **Show Solution** and instead return `action: "redirect"` without consuming a hint.
- **Graceful `[Fallback Mode]`**: The Gemini call is wrapped in `try/catch`. If `GEMINI_API_KEY` is missing, rate-limited, or unavailable, `api/tutor.js` returns a clearly labeled `[Fallback Mode]` JSON response adhering to all turn, hint, clarification, and auto-reveal rules so the app never crashes.

---

## Application Modes (Isolated Tab State)

1. **Official Practice (Default on Load)**: Loads immediately with zero extra clicks on `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (0-indexed), Target `31`, and all 5 checkpoints, persisted in `localStorage`.
2. **Custom Practice**: Lets learners pick a Concept Card extension (such as an absent target `25`) or enter any 2–15 strictly ascending distinct integers and target integer; `/api/tutor.js` dynamically computes the exact trace and enforces the identical 3-turn, 2-hint, 1-clarification flow.
3. **Concept & Rules Reference**: A strictly grounded Binary Search Concept Card Clarifier that answers questions about sorted preconditions, `mid = floor((low + high) / 2)`, `O(log n)` time, `O(1)` iterative space, and `low > high` termination while redirecting unrelated topics back to Binary Search.

---

## State Enforcement Logic

- **Client Persistence (`localStorage`) & Tab Isolation**: `App.tsx` keeps Official Practice, Custom Practice, and Concept & Rules completely isolated so counters never leak across modes. Official Practice persists `turnCount`, `hintCount`, `clarificationUsed`, `isRunComplete`, `messages`, and `summaryData` in `localStorage`. Clicking **Start New Run** removes the `localStorage` key and resets all state cleanly.
- **Turn Consumption**: Every submitted learner message—including empty, off-topic, prompt-injection attempts, and **Show Solution**—increments `turnCount` by `1` (max `3`) without counting as a hint.
- **Partial Answers**: Partial traces are treated as incorrect for flow and receive a targeted progressive `hint`.
- **Neutral Clarifying Question**: Permitted only on **Turn 1** when essential steps are missing; contains zero clues, does not lower the final Understanding Label, and caps total hints for that run at `1` instead of `2`.
- **Show Solution**: Clicking **Show Solution** (`forceReveal: true`) or typing `"Show me the answer"` (non-injection) counts as the current learner turn (`turnCount + 1`), immediately reveals the worked solution without giving hints, disables inputs, assigns **Getting Started**, and ends the run. Prompt-injection attempts never trigger Show Solution and instead receive `action: "redirect"`.
- **Turn 3 Auto-Reveal**: If the trace is still not fully correct after Turn 3, `/api/tutor.js` forces `action: "reveal"`, presents the worked solution, assigns **Getting Started**, and ends the run.
- **Understanding Labels** (authoritatively computed on the server):
  - **Demonstrated Understanding**: Solved with `0` hints used (Turn 1 neutral clarification does not penalize this label).
  - **Developing**: Solved after `1–2` hints.
  - **Getting Started**: Worked solution was revealed.

---

## Known Limitations

- **Single Practice Problem**: Built specifically around the fixed Binary Search trace (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, Target `31`) to guarantee strict Concept Card grounding.
- **Browser-Local Run Storage**: Because there is no database or login wall, clearing site storage or switching browsers starts a fresh run.
- **Fallback Heuristic Precision**: `[Fallback Mode]` keeps the entire 3-turn Socratic flow working during Gemini API outages, though its pattern-matching rubric is less nuanced than live `gemini-2.5-flash`.
