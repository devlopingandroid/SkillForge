export const interviewRoles = [
  "Frontend developer",
  "Backend developer",
  "Full stack developer",
  "React Native developer",
  "DSA",
  "HR",
] as const;
export type InterviewPrompt = {
  id: string;
  prompt: string;
  rubric: string;
  type?: string;
  options?: string[];
};
export const interviewPrompts: InterviewPrompt[] = [
  {
    id: "tradeoff",
    prompt:
      "Describe a technical decision in your project and a trade-off you considered.",
    rubric:
      "Explain the goal, alternatives, your decision and one measurable consequence.",
  },
  {
    id: "debug",
    prompt: "An API sometimes returns stale data. How would you investigate?",
    rubric:
      "Reproduce the issue, inspect requests/cache headers and server logs, isolate a cause and verify the fix.",
  },
  {
    id: "state",
    prompt:
      "How would you prevent duplicate submissions and show a useful error in a form?",
    rubric:
      "Discuss validation, pending state, server idempotency, readable error feedback and retry.",
  },
  {
    id: "data",
    prompt:
      "How would you protect one learner’s private progress from other users?",
    rubric:
      "Authenticate the caller and enforce record ownership at the trusted API/database boundary.",
  },
  {
    id: "test",
    prompt:
      "Explain how you would verify an offline learning app saves progress reliably.",
    rubric:
      "Test interruption/reopen, schema migrations, repeated writes and error recovery.",
  },
  {
    id: "coding",
    type: "coding",
    prompt:
      "Write a function that finds two distinct indices whose values sum to a target. Discuss duplicate values.",
    rubric:
      "Explain index handling, a hash-map approach, time/space complexity and edge cases.",
  },
  {
    id: "debugging",
    type: "debugging",
    prompt:
      "const original = {nested:{x:1}}; const copy={...original}; copy.nested.x=3; Why did original change?",
    rubric:
      "Object spread is shallow. Explain nested references and a safe immutable update.",
  },
  {
    id: "mcq",
    type: "mcq",
    prompt:
      "Which test checks that an unauthenticated caller cannot read private records?",
    options: [
      "A color contrast check",
      "A 401 response assertion",
      "A bundle size check",
      "A successful login only",
    ],
    rubric:
      "A 401 assertion tests the authentication boundary. Ownership requires an additional cross-user authorization test.",
  },
  {
    id: "complexity",
    type: "technical",
    prompt: "When is binary search appropriate and what is its complexity?",
    rubric:
      "Explain the sorted search-space requirement and O(log n) search iterations.",
  },
  {
    id: "teamwork",
    type: "behavioral",
    prompt:
      "Describe a disagreement in a project and how you helped resolve it.",
    rubric:
      "Use a concrete situation, your actions, the outcome and what you learned.",
  },
];
