import type { DemoAccount } from "@/lib/accounts/types";

/**
 * Builds the reply Clara reads back: plan, balance, status, tickets, and services.
 */
export function describeAccount(account: DemoAccount): string {
  const minutes = account.minutesLeft >= 9999 ? "Unlimited" : String(account.minutesLeft);
  const services = account.services
    .map((service) => `• ${service.name} (${service.kind}): £${service.monthlyGbp.toFixed(2)} per month`)
    .join("\n");
  const tickets = account.openTickets.length
    ? account.openTickets
        .map((ticket) => `• ${ticket.id} (${ticket.kind}): ${ticket.summary}`)
        .join("\n")
    : "• None";

  return [
    `Account ${account.accountId} (${account.name}), ${account.plan}.`,
    `• Status: ${statusLine(account)}`,
    `• Balance: £${account.balanceGbp.toFixed(2)}`,
    `• Data remaining: ${account.dataLeftGb} GB`,
    `• Minutes: ${minutes}`,
    `• Next bill: £${account.nextBillGbp.toFixed(2)}`,
    `• Contract ends: ${account.contractEnd}`,
    "Services:",
    services,
    "Open tickets:",
    tickets,
  ].join("\n");
}

function statusLine(account: DemoAccount): string {
  switch (account.status) {
    case "active":
      return "Active";
    case "overdue":
      return `Overdue balance of £${account.balanceGbp.toFixed(2)}`;
    case "suspended":
      return "Suspended. Service is paused until the account is reactivated";
    case "closed":
      return "Closed. This account is no longer active";
  }
}
