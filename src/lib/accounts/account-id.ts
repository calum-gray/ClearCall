import type { AccountIdParseResult } from "@/lib/accounts/types";

export const ACCOUNT_FORMAT_MESSAGE =
  "That doesn't look like a ClearCall account number. They look like CC-12345678.";

const CC_WITH_DIGITS = /CC((?:[\s-]*\d)+)/gi;

const CASUAL_WORDS = new Set([
  "hi",
  "hello",
  "hey",
  "help",
  "bye",
  "thanks",
  "thank",
  "cheers",
  "menu",
  "ok",
  "yes",
  "no",
]);

/**
 * Pulls a ClearCall account id out of free text.
 * Valid ids become CC- plus 8 digits. A malformed attempt is invalid.
 * Ordinary chat with no account attempt is absent.
 */
export function parseAccountMention(input: string): AccountIdParseResult {
  if (typeof input !== "string" || input.trim().length === 0) {
    return { kind: "invalid", message: ACCOUNT_FORMAT_MESSAGE };
  }

  const text = input.trim();
  const matches = [...text.matchAll(CC_WITH_DIGITS)];
  if (matches.length > 0) {
    for (const match of matches) {
      const digits = match[1].replace(/\D/g, "");
      if (digits.length === 8) {
        return { kind: "valid", accountId: `CC-${digits}` };
      }
    }
    return { kind: "invalid", message: ACCOUNT_FORMAT_MESSAGE };
  }

  if (mentionsAccountValue(text) || isJunkInput(text)) {
    return { kind: "invalid", message: ACCOUNT_FORMAT_MESSAGE };
  }

  return { kind: "absent" };
}

function mentionsAccountValue(text: string): boolean {
  return /\baccounts?\b/i.test(text) && /\b(is|number|no\.?|#)\b/i.test(text);
}

function isJunkInput(text: string): boolean {
  const words = text.toLowerCase().match(/[a-z]{2,}/g) ?? [];
  if (words.length === 0) return true;
  const tokens = text.trim().split(/\s+/);
  if (tokens.length === 1 && words.length === 1 && !CASUAL_WORDS.has(words[0])) {
    return true;
  }
  return false;
}
