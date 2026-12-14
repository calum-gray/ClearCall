import { describe, expect, it } from "vitest";
import { mkdtemp } from "fs/promises";
import os from "os";
import path from "path";
import { DialogueManager } from "./dialogue-manager";
import { OfflineNluService } from "./ai-service";
import { SessionStore } from "./session-store";
import { KNOWLEDGE_BASE } from "./knowledge-base";
import { resolveQuickReply } from "./quick-replies";
import type { IntentId } from "./types";

const HANDLED_BY_END_CHAT = new Set(["End chat", "Start a new chat"]);

async function createDialogueTestFixture() {
  const sessionStore = new SessionStore(
    await mkdtemp(path.join(os.tmpdir(), "clara-quick-replies-")),
  );
  const dialogueManager = new DialogueManager(new OfflineNluService(), sessionStore);
  return { sessionStore, dialogueManager };
}

async function clickAfter(lastIntent: IntentId, label: string) {
  const { sessionStore, dialogueManager } = await createDialogueTestFixture();
  const { sessionId, context } = await dialogueManager.startSession();
  await sessionStore.updateContext(sessionId, { ...context, lastIntent });
  return dialogueManager.handleMessage(sessionId, label, true);
}

function buttonsOffered() {
  return KNOWLEDGE_BASE.flatMap((article) =>
    (article.quickReplies ?? [])
      .filter((label) => !HANDLED_BY_END_CHAT.has(label))
      .map((label) => ({ after: article.intent, label })),
  );
}

describe("quick-reply buttons", () => {
  it.each(buttonsOffered())("'$label' offered after $after gets a real answer", async ({ after, label }) => {
    const response = await clickAfter(after, label);
    expect(response.nlu.intent).not.toBe("fallback");
  });

  it("every welcome button gets a real answer", async () => {
    const { dialogueManager } = await createDialogueTestFixture();
    const started = await dialogueManager.startSession();
    for (const label of started.reply.quickReplies ?? []) {
      const response = await dialogueManager.handleMessage(started.sessionId, label, true);
      expect(response.nlu.intent, label).not.toBe("fallback");
    }
  });

  it("checks outages for the postcode button after an outage question", async () => {
    const response = await clickAfter("report_outage", "M1 1AE");
    expect(response.nlu.intent).toBe("report_outage");
    expect(response.reply.content).toContain("Outage check for M1 1AE");
  });

  it("finds the nearest store for the postcode button after a store question", async () => {
    const response = await clickAfter("store_locator", "M1 1AE");
    expect(response.nlu.intent).toBe("store_locator");
    expect(response.reply.content).toContain("Manchester Arndale");
  });

  it("shows the balance for the demo account button after a balance question", async () => {
    const response = await clickAfter("check_balance", "Use demo account CC-10482931");
    expect(response.nlu.intent).toBe("check_balance");
    expect(response.reply.content).toContain("Alex Morgan");
  });

  it("previews the bill for the demo account button after a billing question", async () => {
    const response = await clickAfter("billing_enquiry", "Use demo account CC-10482931");
    expect(response.nlu.intent).toBe("billing_enquiry");
    expect(response.reply.content).toContain("Latest bill preview for CC-10482931");
  });

  it("starts a SIM swap for the demo account button after a SIM question", async () => {
    const response = await clickAfter("sim_swap", "Use demo account CC-10482931");
    expect(response.nlu.intent).toBe("sim_swap");
    expect(response.reply.content).toContain("SIM replacement started for CC-10482931");
  });

  it("treats the same text typed by hand as a normal message", async () => {
    const { sessionStore, dialogueManager } = await createDialogueTestFixture();
    const { sessionId, context } = await dialogueManager.startSession();
    await sessionStore.updateContext(sessionId, { ...context, lastIntent: "store_locator" });
    const response = await dialogueManager.handleMessage(sessionId, "Find a store");
    expect(response.nlu.intent).toBe("store_locator");
  });
});

describe("resolveQuickReply", () => {
  it("leaves unknown labels to the NLU", () => {
    expect(resolveQuickReply("something new", "help")).toBeUndefined();
  });

  it("uses the button's own intent when the value doesn't continue the last flow", () => {
    expect(resolveQuickReply("M1 1AE", "plan_upgrade")).toEqual({
      intent: "report_outage",
      entities: { postcode: "M1 1AE" },
    });
  });
});
