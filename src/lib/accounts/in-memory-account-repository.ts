import type { AccountRepository, DemoAccount } from "@/lib/accounts/types";

/**
 * Reads the seeded demo ledger. A database repository can replace this later
 * without changing Clara.
 */
export class InMemoryAccountRepository implements AccountRepository {
  constructor(private readonly accounts: readonly DemoAccount[]) {}

  /**
   * Returns a copy of the account, or null when the id is not seeded.
   */
  async findById(accountId: string): Promise<DemoAccount | null> {
    const found = this.accounts.find((account) => account.accountId === accountId);
    return found ? structuredClone(found) : null;
  }
}
