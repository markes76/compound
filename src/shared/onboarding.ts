export type UserLevel = "curious" | "comfortable" | "capable" | "confident";

export type AgentKey = "codex" | "claude" | "cowork" | "cursor" | "not-sure";

export type WatchTarget = AgentKey | "skip";

export type OnboardingStep = "splash" | "comfort" | "agent" | "watch" | "done";

export type WorkbenchTab = "today" | "skills" | "hooks" | "brain" | "grow";

export interface CompoundProfile {
  level: UserLevel;
  agent: AgentKey;
  watchTarget: WatchTarget;
}

export interface TodayCard {
  id: string;
  title: string;
  body: string;
  action?: string;
}

export const levelOptions: Array<{
  id: UserLevel;
  label: string;
  description: string;
}> = [
  {
    id: "curious",
    label: "Curious",
    description: "Keep it simple and show only what matters."
  },
  {
    id: "comfortable",
    label: "Comfortable",
    description: "Show the basics and let me adjust small things."
  },
  {
    id: "capable",
    label: "Capable",
    description: "I can review details when they matter."
  },
  {
    id: "confident",
    label: "Confident",
    description: "Let me see how things work."
  }
];

export const agentOptions: Array<{
  id: AgentKey;
  label: string;
}> = [
  { id: "codex", label: "Codex CLI" },
  { id: "claude", label: "Claude Code" },
  { id: "cowork", label: "Cowork" },
  { id: "cursor", label: "Cursor" },
  { id: "not-sure", label: "I'm not sure yet" }
];

export const agentLabels: Record<AgentKey, string> = {
  codex: "Codex CLI",
  claude: "Claude Code",
  cowork: "Cowork",
  cursor: "Cursor",
  "not-sure": "your tools"
};

export function getNextOnboardingStep(step: OnboardingStep): OnboardingStep {
  const order: OnboardingStep[] = ["splash", "comfort", "agent", "watch", "done"];
  return order[Math.min(order.indexOf(step) + 1, order.length - 1)];
}

export function getVisibleTabs(level: UserLevel): WorkbenchTab[] {
  if (level === "curious") {
    return ["today", "skills", "brain", "grow"];
  }

  return ["today", "skills", "hooks", "brain", "grow"];
}

export function getInitialTodayCards(profile: CompoundProfile): TodayCard[] {
  const agentLabel = agentLabels[profile.agent];
  const watchingBody =
    profile.watchTarget === "skip"
      ? "Nothing is being watched yet. You can turn that on when you are ready."
      : `${agentLabel} is selected. Compound will keep the first pass quiet.`;

  return [
    {
      id: "watching",
      title: "I'm watching now. Just keep working as usual.",
      body: watchingBody
    },
    {
      id: "whats-new",
      title: `Want me to fetch what's new in ${agentLabel} today?`,
      body: "A short note will appear here when there is something useful to try.",
      action: "Fetch updates"
    },
    {
      id: "add-source",
      title: "Add a source to start your brain. URL, file, or paste.",
      body: "Compound will turn it into pages you can browse later.",
      action: "Add source"
    }
  ];
}
