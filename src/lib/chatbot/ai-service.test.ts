import { describe, expect, it } from "vitest";
import { OfflineNluService, ExternalLlmStubService, ResilientAiService } from "./ai-service";
import { AiServiceUnavailableError } from "./errors";

describe("OfflineNluService", () => {
  const service = new OfflineNluService();

  it("FR11 keeps a bare account number above the confidence floor", async () => {
    const reply = await service.generateReply("CC-10482931", { turnCount: 0 });
    expect(reply.text).toContain("Alex Morgan");
    expect(reply.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("returns a balance summary for the demo account", async () => {
    const reply = await service.generateReply("check my balance CC-10482931", {
      turnCount: 0,
    });
    expect(reply.intent).toBe("check_balance");
    expect(reply.text).toContain("Alex Morgan");
    expect(reply.meta.offline).toBe(true);
  });

  it("returns outage information for a known postcode", async () => {
    const reply = await service.generateReply("report outage at M1 1AE", {
      turnCount: 1,
    });
    expect(reply.intent).toBe("report_outage");
    expect(reply.text.toLowerCase()).toContain("manchester");
  });

  it("resumes check_balance when user replies with the demo account quick reply", async () => {
    const reply = await service.generateReply("Use demo account CC-10482931", {
      turnCount: 1,
      lastIntent: "check_balance",
    });
    expect(reply.intent).toBe("check_balance");
    expect(reply.text).toContain("Alex Morgan");
    expect(reply.text).toContain("31.4 GB");
  });

  it("resumes billing_enquiry when user replies with a demo account number", async () => {
    const reply = await service.generateReply("CC-20918344", {
      turnCount: 1,
      lastIntent: "billing_enquiry",
    });
    expect(reply.intent).toBe("billing_enquiry");
    expect(reply.text).toContain("Jordan Patel");
    expect(reply.text).toContain("£32.00");
  });

  it("resumes sim_swap when user replies with a demo account number", async () => {
    const reply = await service.generateReply("Use demo account CC-10482931", {
      turnCount: 1,
      lastIntent: "sim_swap",
    });
    expect(reply.intent).toBe("sim_swap");
    expect(reply.text).toContain("SIM replacement started for CC-10482931 (Alex Morgan)");
  });

  it("defaults to check_balance when only a demo account number is sent", async () => {
    const reply = await service.generateReply("CC-10482931", {
      turnCount: 0,
    });
    expect(reply.intent).toBe("check_balance");
    expect(reply.text).toContain("Alex Morgan");
  });

  it("suggests demo accounts when an unknown account is used for billing or sim swap", async () => {
    const billing = await service.generateReply("CC-99999999", {
      turnCount: 1,
      lastIntent: "billing_enquiry",
    });
    expect(billing.intent).toBe("billing_enquiry");
    expect(billing.text).toContain("CC-10482931");

    const simSwap = await service.generateReply("CC-99999999", {
      turnCount: 1,
      lastIntent: "sim_swap",
    });
    expect(simSwap.intent).toBe("sim_swap");
    expect(simSwap.text).toContain("CC-10482931");
  });
});

describe("ExternalLlmStubService", () => {
  it("fails closed when no real AI is configured", async () => {
    const stub = new ExternalLlmStubService();
    await expect(stub.generateReply("hello", { turnCount: 0 })).rejects.toBeInstanceOf(
      AiServiceUnavailableError,
    );
  });
});

describe("ResilientAiService", () => {
  it("falls back to offline NLU when primary fails", async () => {
    const resilient = new ResilientAiService(new ExternalLlmStubService(), new OfflineNluService());
    const reply = await resilient.generateReply("hello", { turnCount: 0 });
    expect(reply.intent).toBe("greeting");
    expect(reply.text).toMatch(/offline reply/i);
  });
});
