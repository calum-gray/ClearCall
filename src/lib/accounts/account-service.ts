import { ACCOUNT_FORMAT_MESSAGE, parseAccountMention } from "@/lib/accounts/account-id";
import { describeAccount as formatAccountSummary } from "@/lib/accounts/account-summary";
import { DEMO_ACCOUNTS } from "@/lib/accounts/demo-accounts";
import { InMemoryAccountRepository } from "@/lib/accounts/in-memory-account-repository";
import type { AccountLookupResult, AccountRepository, DemoAccount } from "@/lib/accounts/types";
import { logger } from "@/lib/chatbot/logger";

export const ACCOUNT_LOOKUP_TIMEOUT_MS = 500;

export const ACCOUNT_NOT_FOUND_MESSAGE = (accountId: string) =>
  `I couldn't find a ClearCall account for ${accountId}. Check the number, or try demo account CC-10482931.`;

export const ACCOUNT_UNAVAILABLE_MESSAGE =
  "I couldn't look that account up just now. Please try again in a moment.";

/**
 * Looks up demo accounts. The chat code calls this instead of reading the ledger.
 */
export class AccountService {
  constructor(
    private readonly repository: AccountRepository,
    private readonly timeoutMs = ACCOUNT_LOOKUP_TIMEOUT_MS,
  ) {}

  /**
   * Normalises free text and returns found, not found, invalid, or unavailable.
   * Those outcomes are results, not thrown errors.
   */
  async findAccount(raw: string): Promise<AccountLookupResult> {
    const parsed = parseAccountMention(raw);
    if (parsed.kind !== "valid") {
      logger.info("account lookup", { outcome: "invalid" });
      return {
        status: "invalid",
        message: parsed.kind === "invalid" ? parsed.message : ACCOUNT_FORMAT_MESSAGE,
      };
    }

    try {
      const account = await this.withTimeout(this.repository.findById(parsed.accountId));
      if (!account) {
        logger.info("account lookup", { outcome: "not_found", accountId: parsed.accountId });
        return {
          status: "not_found",
          accountId: parsed.accountId,
          message: ACCOUNT_NOT_FOUND_MESSAGE(parsed.accountId),
        };
      }
      logger.info("account lookup", { outcome: "found", accountId: parsed.accountId });
      return { status: "found", account };
    } catch (error) {
      logger.warn("account lookup", {
        outcome: "unavailable",
        accountId: parsed.accountId,
        error: error instanceof Error ? error.message : String(error),
      });
      return { status: "unavailable", message: ACCOUNT_UNAVAILABLE_MESSAGE };
    }
  }

  /**
   * Builds the reply Clara reads back: plan, balance, status, tickets, and services.
   */
  describeAccount(account: DemoAccount): string {
    return formatAccountSummary(account);
  }

  private withTimeout<T>(work: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error("Account lookup timed out"));
      }, this.timeoutMs);
    });

    return Promise.race([work, timeout]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }
}

let singleton: AccountService | null = null;

export function getAccountService(): AccountService {
  if (!singleton) {
    singleton = new AccountService(new InMemoryAccountRepository(DEMO_ACCOUNTS));
  }
  return singleton;
}
