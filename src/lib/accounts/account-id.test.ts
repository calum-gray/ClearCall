import { describe, expect, it } from "vitest";
import { ACCOUNT_FORMAT_MESSAGE, parseAccountMention } from "@/lib/accounts/account-id";

describe("parseAccountMention", () => {
  it("FR3 normalises a clean account id", () => {
    expect(parseAccountMention("CC-10482931")).toEqual({
      kind: "valid",
      accountId: "CC-10482931",
    });
  });

  it("FR3 normalises messy spacing", () => {
    expect(parseAccountMention("  cc   1048 2931  ")).toEqual({
      kind: "valid",
      accountId: "CC-10482931",
    });
  });

  it("FR3 normalises lowercase", () => {
    expect(parseAccountMention("cc-10482931")).toEqual({
      kind: "valid",
      accountId: "CC-10482931",
    });
  });

  it("FR3 normalises dashes inside the number", () => {
    expect(parseAccountMention("CC-1048-2931")).toEqual({
      kind: "valid",
      accountId: "CC-10482931",
    });
  });

  it("FR3 pulls an id out of a sentence", () => {
    expect(parseAccountMention("my account is CC-10482931 thanks")).toEqual({
      kind: "valid",
      accountId: "CC-10482931",
    });
  });

  it("FR14 rejects an empty string", () => {
    expect(parseAccountMention("   ")).toEqual({
      kind: "invalid",
      message: ACCOUNT_FORMAT_MESSAGE,
    });
  });

  it("FR14 rejects junk input", () => {
    expect(parseAccountMention("asdfgh")).toEqual({
      kind: "invalid",
      message: ACCOUNT_FORMAT_MESSAGE,
    });
  });

  it("FR14 rejects a short account number", () => {
    expect(parseAccountMention("my account is CC-1001 thanks")).toEqual({
      kind: "invalid",
      message: ACCOUNT_FORMAT_MESSAGE,
    });
  });

  it("leaves ordinary chat alone", () => {
    expect(parseAccountMention("what's my balance?")).toEqual({ kind: "absent" });
  });
});
