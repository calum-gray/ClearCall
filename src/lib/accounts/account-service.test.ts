import { describe, expect, it } from "vitest";
import { AccountService } from "@/lib/accounts/account-service";
import { DEMO_ACCOUNTS, NOT_FOUND_DEMO_ACCOUNT_ID } from "@/lib/accounts/demo-accounts";
import { InMemoryAccountRepository } from "@/lib/accounts/in-memory-account-repository";
import type { AccountRepository, DemoAccount } from "@/lib/accounts/types";
import { logger } from "@/lib/chatbot/logger";

function latestLookup() {
  return logger
    .recent()
    .filter((entry) => entry.message === "account lookup")
    .at(-1);
}

describe("AccountService", () => {
  const service = new AccountService(new InMemoryAccountRepository(DEMO_ACCOUNTS));

  it.each(DEMO_ACCOUNTS.map((account) => [account.accountId, account.name] as const))(
    "FR11 finds seeded account %s",
    async (accountId, name) => {
      const result = await service.findAccount(`please check ${accountId}`);
      expect(result.status).toBe("found");
      if (result.status === "found") {
        expect(result.account.name).toBe(name);
        expect(result.account.accountId).toBe(accountId);
      }
    },
  );

  it("FR11 describes each demo scenario", () => {
    const byId = (accountId: string) => {
      const account = DEMO_ACCOUNTS.find((item) => item.accountId === accountId);
      if (!account) throw new Error(`Missing ${accountId}`);
      return service.describeAccount(account);
    };

    expect(byId("CC-10482931")).toContain("31.4");
    expect(byId("CC-31827465")).toMatch(/Overdue balance/);
    expect(byId("CC-42716580")).toContain("TCK-3188");
    expect(byId("CC-53091827")).toMatch(/Suspended/);
    expect(byId("CC-64102739")).toMatch(/Closed/);
    expect(byId("CC-20918344")).toMatch(/Fibre 500/);
    expect(byId("CC-20918344")).toMatch(/Handset finance/);
  });

  it("FR12 returns not found for the missing demo id", async () => {
    const result = await service.findAccount(NOT_FOUND_DEMO_ACCOUNT_ID);
    expect(result.status).toBe("not_found");
    if (result.status === "not_found") {
      expect(result.accountId).toBe(NOT_FOUND_DEMO_ACCOUNT_ID);
      expect(result.message).toMatch(/couldn't find/i);
    }
  });

  it("FR14 returns invalid for junk and a short id", async () => {
    const junk = await service.findAccount("asdfgh");
    const shortId = await service.findAccount("CC-1001");
    expect(junk.status).toBe("invalid");
    expect(shortId.status).toBe("invalid");
    if (junk.status === "invalid") {
      expect(junk.message).toMatch(/CC-12345678/);
    }
  });

  it("NFR9 resolves a local lookup in under 500ms", async () => {
    const started = Date.now();
    const result = await service.findAccount("CC-10482931");
    expect(result.status).toBe("found");
    expect(Date.now() - started).toBeLessThan(500);
  });

  it("NFR9 logs the outcome and id without personal fields", async () => {
    await service.findAccount("CC-10482931");
    const entry = latestLookup();
    expect(entry?.context).toMatchObject({ outcome: "found", accountId: "CC-10482931" });
    expect(entry?.context).not.toHaveProperty("name");
    expect(JSON.stringify(entry?.context)).not.toMatch(/Alex|Morgan|balance|ticket/i);
  });

  it("NFR9 returns unavailable when the repository does not respond", async () => {
    const hanging: AccountRepository = {
      findById: () => new Promise<DemoAccount | null>(() => undefined),
    };
    const slow = new AccountService(hanging, 20);
    const result = await slow.findAccount("CC-10482931");
    expect(result.status).toBe("unavailable");
    if (result.status === "unavailable") {
      expect(result.message).toMatch(/try again/i);
    }
  });
});
