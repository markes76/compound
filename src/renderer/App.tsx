import * as Tabs from "@radix-ui/react-tabs";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

import {
  agentLabels,
  agentOptions,
  getInitialTodayCards,
  getNextOnboardingStep,
  getVisibleTabs,
  levelOptions,
  type AgentKey,
  type CompoundProfile,
  type OnboardingStep,
  type UserLevel,
  type WatchTarget,
  type WorkbenchTab
} from "../shared/onboarding";

const profileStorageKey = "compound.profile.v1";

const tabLabels: Record<WorkbenchTab, string> = {
  today: "Today",
  skills: "Skills",
  hooks: "Hooks",
  brain: "Brain",
  grow: "Grow"
};

const defaultProfile: CompoundProfile = {
  level: "curious",
  agent: "codex",
  watchTarget: "codex"
};

function isUserLevel(value: unknown): value is UserLevel {
  return levelOptions.some((level) => level.id === value);
}

function isAgentKey(value: unknown): value is AgentKey {
  return agentOptions.some((agent) => agent.id === value);
}

function isWatchTarget(value: unknown): value is WatchTarget {
  return value === "skip" || isAgentKey(value);
}

function readStoredProfile(): CompoundProfile | null {
  try {
    const raw = window.localStorage.getItem(profileStorageKey);
    if (!raw) {
      return null;
    }

    const value = JSON.parse(raw) as Partial<CompoundProfile>;
    if (
      isUserLevel(value.level) &&
      isAgentKey(value.agent) &&
      isWatchTarget(value.watchTarget)
    ) {
      return {
        level: value.level,
        agent: value.agent,
        watchTarget: value.watchTarget
      };
    }
  } catch {
    return null;
  }

  return null;
}

function saveProfile(profile: CompoundProfile): void {
  window.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
}

export function App(): ReactElement {
  const storedProfile = useMemo(() => readStoredProfile(), []);
  const [step, setStep] = useState<OnboardingStep>(storedProfile ? "done" : "splash");
  const [draftProfile, setDraftProfile] = useState<CompoundProfile>(
    storedProfile ?? defaultProfile
  );
  const [profile, setProfile] = useState<CompoundProfile | null>(storedProfile);

  if (step !== "done" || !profile) {
    return (
      <Onboarding
        draftProfile={draftProfile}
        step={step}
        onLevel={(level) => {
          setDraftProfile((current) => ({ ...current, level }));
          setStep(getNextOnboardingStep(step));
        }}
        onAgent={(agent) => {
          setDraftProfile((current) => ({ ...current, agent, watchTarget: agent }));
          setStep(getNextOnboardingStep(step));
        }}
        onStart={() => setStep(getNextOnboardingStep(step))}
        onWatch={(watchTarget) => {
          const nextProfile = { ...draftProfile, watchTarget };
          saveProfile(nextProfile);
          setProfile(nextProfile);
          setStep("done");
        }}
      />
    );
  }

  return <Workbench profile={profile} />;
}

function Onboarding({
  draftProfile,
  onAgent,
  onLevel,
  onStart,
  onWatch,
  step
}: {
  draftProfile: CompoundProfile;
  onAgent: (agent: AgentKey) => void;
  onLevel: (level: UserLevel) => void;
  onStart: () => void;
  onWatch: (watchTarget: WatchTarget) => void;
  step: OnboardingStep;
}): ReactElement {
  if (step === "splash") {
    return (
      <main className="min-h-screen bg-mist text-ink">
        <section className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-8 py-12">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-leaf">
            Open source. Local-first. Yours.
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight">
            Compound. Your AI tools, growing with you.
          </h1>
          <button
            className="mt-10 w-fit rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-leaf focus:outline-none focus:ring-4 focus:ring-flax/50"
            type="button"
            onClick={onStart}
          >
            Begin
          </button>
        </section>
      </main>
    );
  }

  if (step === "comfort") {
    return (
      <QuestionShell
        eyebrow="First setup"
        title="How comfortable are you with AI tools?"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {levelOptions.map((level) => (
            <ChoiceButton
              key={level.id}
              label={level.label}
              description={level.description}
              onClick={() => onLevel(level.id)}
            />
          ))}
        </div>
      </QuestionShell>
    );
  }

  if (step === "agent") {
    return (
      <QuestionShell eyebrow="First setup" title="Which AI agent do you use most?">
        <div className="grid gap-3 sm:grid-cols-2">
          {agentOptions.map((agent) => (
            <ChoiceButton
              key={agent.id}
              label={agent.label}
              description={
                agent.id === "not-sure"
                  ? "Start with the workbench and choose later."
                  : "Start by watching this tool."
              }
              onClick={() => onAgent(agent.id)}
            />
          ))}
        </div>
      </QuestionShell>
    );
  }

  return (
    <QuestionShell eyebrow="First setup" title="Where should Compound watch?">
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceButton
          label={agentLabels[draftProfile.agent]}
          description="Use the agent you picked."
          onClick={() => onWatch(draftProfile.agent)}
        />
        <ChoiceButton
          label="Skip for now"
          description="Open the workbench without watching anything."
          onClick={() => onWatch("skip")}
        />
      </div>
    </QuestionShell>
  );
}

function QuestionShell({
  children,
  eyebrow,
  title
}: {
  children: ReactNode;
  eyebrow: string;
  title: string;
}): ReactElement {
  return (
    <main className="min-h-screen bg-mist text-ink">
      <section className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-8 py-12">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-leaf">
          {eyebrow}
        </p>
        <h1 className="mb-8 max-w-2xl text-4xl font-semibold leading-tight">{title}</h1>
        {children}
      </section>
    </main>
  );
}

function ChoiceButton({
  description,
  label,
  onClick
}: {
  description: string;
  label: string;
  onClick: () => void;
}): ReactElement {
  return (
    <button
      className="rounded-lg border border-ink/10 bg-white p-5 text-left shadow-panel transition hover:border-leaf hover:bg-white focus:outline-none focus:ring-4 focus:ring-flax/50"
      type="button"
      onClick={onClick}
    >
      <span className="block text-lg font-semibold text-ink">{label}</span>
      <span className="mt-2 block text-sm leading-6 text-moss">{description}</span>
    </button>
  );
}

function Workbench({ profile }: { profile: CompoundProfile }): ReactElement {
  const visibleTabs = getVisibleTabs(profile.level);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("today");

  useEffect(() => {
    if (!visibleTabs.includes(activeTab)) {
      setActiveTab(visibleTabs[0]);
    }
  }, [activeTab, visibleTabs]);

  return (
    <Tabs.Root
      className="flex min-h-screen bg-mist text-ink"
      value={activeTab}
      orientation="vertical"
      onValueChange={(value) => setActiveTab(value as WorkbenchTab)}
    >
      <aside className="flex w-64 shrink-0 flex-col border-r border-ink/10 bg-white px-4 py-5">
        <div className="px-2">
          <p className="text-xl font-semibold">Compound</p>
          <p className="mt-1 text-sm text-moss">{agentLabels[profile.agent]}</p>
        </div>
        <Tabs.List className="mt-8 grid gap-1" aria-label="Compound sections">
          {visibleTabs.map((tab) => (
            <Tabs.Trigger
              key={tab}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-moss outline-none transition hover:bg-mist hover:text-ink data-[state=active]:bg-ink data-[state=active]:text-white"
              value={tab}
            >
              {tabLabels[tab]}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="mt-auto rounded-lg border border-ink/10 bg-mist p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-leaf">
            Level
          </p>
          <p className="mt-1 text-sm font-semibold capitalize">{profile.level}</p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <Tabs.Content value="today">
          <TodayTab profile={profile} />
        </Tabs.Content>
        <Tabs.Content value="skills">
          <SkillsTab profile={profile} />
        </Tabs.Content>
        <Tabs.Content value="hooks">
          <HooksTab profile={profile} />
        </Tabs.Content>
        <Tabs.Content value="brain">
          <BrainTab />
        </Tabs.Content>
        <Tabs.Content value="grow">
          <GrowTab profile={profile} />
        </Tabs.Content>
      </main>
    </Tabs.Root>
  );
}

function PageFrame({
  children,
  kicker,
  title
}: {
  children: ReactNode;
  kicker: string;
  title: string;
}): ReactElement {
  return (
    <section className="mx-auto max-w-6xl px-8 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-leaf">{kicker}</p>
      <h2 className="mt-2 text-3xl font-semibold">{title}</h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function TodayTab({ profile }: { profile: CompoundProfile }): ReactElement {
  const cards = getInitialTodayCards(profile);

  return (
    <PageFrame kicker="Today" title="What changed while you worked">
      <div className="grid gap-4 lg:grid-cols-3">
        {cards.map((card) => (
          <article key={card.id} className="rounded-lg border border-ink/10 bg-white p-5">
            <h3 className="text-base font-semibold leading-6">{card.title}</h3>
            <p className="mt-3 text-sm leading-6 text-moss">{card.body}</p>
            {card.action ? (
              <button
                className="mt-5 rounded-lg border border-ink/15 px-3 py-2 text-sm font-semibold transition hover:border-leaf hover:text-leaf"
                type="button"
              >
                {card.action}
              </button>
            ) : null}
          </article>
        ))}
      </div>
      <section className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-lg border border-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold">Recent work</h3>
          <div className="mt-5 divide-y divide-ink/10">
            {["No repeated pattern yet", "No new skill yet", "No lint notes yet"].map(
              (item) => (
                <p key={item} className="py-3 text-sm text-moss">
                  {item}
                </p>
              )
            )}
          </div>
        </div>
        <div className="rounded-lg border border-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold">Watching</h3>
          <p className="mt-4 text-sm leading-6 text-moss">
            {profile.watchTarget === "skip"
              ? "Paused for now."
              : `${agentLabels[profile.agent]} is selected.`}
          </p>
        </div>
      </section>
    </PageFrame>
  );
}

function SkillsTab({ profile }: { profile: CompoundProfile }): ReactElement {
  const canEditTriggers = profile.level !== "curious";

  return (
    <PageFrame kicker="Skills" title="One-click actions Compound remembers">
      <div className="rounded-lg border border-ink/10 bg-white">
        <div className="grid grid-cols-[1.2fr_0.8fr_0.4fr] border-b border-ink/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-moss">
          <span>Name</span>
          <span>Trigger</span>
          <span>Status</span>
        </div>
        <div className="grid grid-cols-[1.2fr_0.8fr_0.4fr] items-center px-5 py-4 text-sm">
          <span className="font-semibold">No skills yet</span>
          <span className="text-moss">
            {canEditTriggers ? "Ready for trigger phrases" : "Hidden until ready"}
          </span>
          <span className="text-moss">Waiting</span>
        </div>
      </div>
    </PageFrame>
  );
}

function HooksTab({ profile }: { profile: CompoundProfile }): ReactElement {
  const capable = profile.level === "capable" || profile.level === "confident";

  return (
    <PageFrame kicker="Hooks" title="When this happens, do that">
      <div className="rounded-lg border border-ink/10 bg-white p-5">
        {capable ? (
          <div className="grid gap-3">
            <label className="text-sm font-semibold" htmlFor="hook-composer">
              New hook
            </label>
            <input
              className="rounded-lg border border-ink/15 px-3 py-3 text-sm outline-none focus:border-leaf focus:ring-4 focus:ring-flax/40"
              id="hook-composer"
              placeholder="When I open my laptop in the morning, summarize what's overdue."
              type="text"
            />
          </div>
        ) : (
          <p className="text-sm leading-6 text-moss">
            Preview only. Compound will offer this after you create a few useful skills.
          </p>
        )}
      </div>
    </PageFrame>
  );
}

function BrainTab(): ReactElement {
  return (
    <PageFrame kicker="Brain" title="Your brain">
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <nav className="rounded-lg border border-ink/10 bg-white p-4">
          {["Inbox", "Sources", "Pages", "Questions"].map((item) => (
            <button
              key={item}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-moss hover:bg-mist hover:text-ink"
              type="button"
            >
              {item}
            </button>
          ))}
        </nav>
        <section className="rounded-lg border border-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold">Add a source</h3>
          <div className="mt-4 flex gap-3">
            <input
              className="min-w-0 flex-1 rounded-lg border border-ink/15 px-3 py-3 text-sm outline-none focus:border-leaf focus:ring-4 focus:ring-flax/40"
              placeholder="Paste a URL, note, or file path"
              type="text"
            />
            <button
              className="rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-leaf"
              type="button"
            >
              Add
            </button>
          </div>
        </section>
      </div>
    </PageFrame>
  );
}

function GrowTab({ profile }: { profile: CompoundProfile }): ReactElement {
  return (
    <PageFrame kicker="Grow" title="What's new in your tools">
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-lg border border-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold">{agentLabels[profile.agent]}</h3>
          <p className="mt-3 text-sm leading-6 text-moss">
            Compound can fetch a short update when you ask.
          </p>
          <button
            className="mt-5 rounded-lg border border-ink/15 px-3 py-2 text-sm font-semibold transition hover:border-leaf hover:text-leaf"
            type="button"
          >
            Check now
          </button>
        </article>
        <article className="rounded-lg border border-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold">Next level</h3>
          <p className="mt-3 text-sm leading-6 text-moss">
            You can change levels any time from settings when that surface exists.
          </p>
        </article>
      </div>
    </PageFrame>
  );
}
