import type { DemoAccount } from "@/lib/accounts/types";

/**
 * Synthetic test data for the ClearCall coursework demo.
 * These records are fictional. They are not real customers, and they must not be replaced with live personal data.
 */
export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    accountId: "CC-10482931",
    name: "Alex Morgan",
    status: "active",
    balanceGbp: 0,
    plan: "Everyday 50",
    services: [{ kind: "mobile", name: "Everyday 50", monthlyGbp: 24 }],
    openTickets: [],
    contractEnd: "2027-03-14",
    dataLeftGb: 31.4,
    minutesLeft: 9999,
    nextBillGbp: 24,
  },
  {
    accountId: "CC-31827465",
    name: "Samira Cole",
    status: "overdue",
    balanceGbp: 48.5,
    plan: "Essential 20",
    services: [{ kind: "mobile", name: "Essential 20", monthlyGbp: 18 }],
    openTickets: [
      {
        id: "TCK-2201",
        kind: "billing",
        summary: "March bill unpaid",
        openedOn: "2026-03-12",
      },
    ],
    contractEnd: "2026-11-01",
    dataLeftGb: 12.2,
    minutesLeft: 400,
    nextBillGbp: 18,
  },
  {
    accountId: "CC-42716580",
    name: "Elliot Fraser",
    status: "active",
    balanceGbp: 0,
    plan: "Fibre 150",
    services: [{ kind: "broadband", name: "Fibre 150", monthlyGbp: 30 }],
    openTickets: [
      {
        id: "TCK-3188",
        kind: "fault",
        summary: "No broadband sync since Tuesday",
        openedOn: "2026-04-02",
      },
    ],
    contractEnd: "2027-01-20",
    dataLeftGb: 0,
    minutesLeft: 0,
    nextBillGbp: 30,
  },
  {
    accountId: "CC-53091827",
    name: "Noah Bennett",
    status: "suspended",
    balanceGbp: 36,
    plan: "Everyday 50",
    services: [{ kind: "mobile", name: "Everyday 50", monthlyGbp: 24 }],
    openTickets: [],
    contractEnd: "2026-08-09",
    dataLeftGb: 0,
    minutesLeft: 0,
    nextBillGbp: 24,
  },
  {
    accountId: "CC-64102739",
    name: "Harper Singh",
    status: "closed",
    balanceGbp: 0,
    plan: "Essential 20",
    services: [{ kind: "mobile", name: "Essential 20", monthlyGbp: 18 }],
    openTickets: [],
    contractEnd: "2025-12-01",
    dataLeftGb: 0,
    minutesLeft: 0,
    nextBillGbp: 0,
  },
  {
    accountId: "CC-20918344",
    name: "Jordan Patel",
    status: "active",
    balanceGbp: 0,
    plan: "Unlimited Plus + Fibre 500",
    services: [
      { kind: "mobile", name: "Unlimited Plus", monthlyGbp: 32 },
      { kind: "broadband", name: "Fibre 500", monthlyGbp: 40 },
      { kind: "handset", name: "Handset finance", monthlyGbp: 12 },
    ],
    openTickets: [],
    contractEnd: "2027-06-30",
    dataLeftGb: 999,
    minutesLeft: 9999,
    nextBillGbp: 32,
  },
];

/** Valid format, deliberately missing from the ledger. Used for the not-found demo. */
export const NOT_FOUND_DEMO_ACCOUNT_ID = "CC-99999999";
