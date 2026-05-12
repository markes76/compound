import { describe, expect, test } from "bun:test";

import {
  getInitialTodayCards,
  getNextOnboardingStep,
  getVisibleTabs,
  type UserLevel
} from "./onboarding";

describe("onboarding flow", () => {
  test("moves from splash to the Today tab after the three setup questions", () => {
    expect(getNextOnboardingStep("splash")).toBe("comfort");
    expect(getNextOnboardingStep("comfort")).toBe("agent");
    expect(getNextOnboardingStep("agent")).toBe("watch");
    expect(getNextOnboardingStep("watch")).toBe("done");
  });

  test("keeps the Curious workbench focused on the four beginner tabs", () => {
    expect(getVisibleTabs("curious")).toEqual(["today", "skills", "brain", "grow"]);
  });

  test("adds Hooks for Comfortable users without showing raw internals", () => {
    expect(getVisibleTabs("comfortable")).toEqual([
      "today",
      "skills",
      "hooks",
      "brain",
      "grow"
    ]);
  });

  test("creates the required first Today cards for the selected agent", () => {
    const cards = getInitialTodayCards({
      level: "curious" satisfies UserLevel,
      agent: "codex",
      watchTarget: "codex"
    });

    expect(cards.map((card) => card.title)).toEqual([
      "I'm watching now. Just keep working as usual.",
      "Want me to fetch what's new in Codex CLI today?",
      "Add a source to start your brain. URL, file, or paste."
    ]);
  });
});
