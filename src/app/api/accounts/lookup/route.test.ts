import { describe, expect, it } from "vitest";
import { NOT_FOUND_DEMO_ACCOUNT_ID } from "@/lib/accounts/demo-accounts";
import { POST } from "@/app/api/accounts/lookup/route";

function lookup(accountId: unknown) {
  return POST(
    new Request("http://localhost/api/accounts/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId }),
    }),
  );
}

describe("POST /api/accounts/lookup", () => {
  it("FR11 returns the account for a valid id", async () => {
    const response = await lookup("CC-10482931");
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.status).toBe("found");
    expect(body.account.accountId).toBe("CC-10482931");
    expect(body.account.name).toBe("Alex Morgan");
  });

  it("FR12 returns not found for an unknown id", async () => {
    const response = await lookup(NOT_FOUND_DEMO_ACCOUNT_ID);
    const body = await response.json();
    expect(response.status).toBe(404);
    expect(body.status).toBe("not_found");
    expect(body.accountId).toBe(NOT_FOUND_DEMO_ACCOUNT_ID);
  });

  it("FR14 returns a validation error for bad input", async () => {
    const response = await lookup("CC-1001");
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.status).toBe("invalid");
    expect(body.message).toMatch(/CC-12345678/);
  });
});
