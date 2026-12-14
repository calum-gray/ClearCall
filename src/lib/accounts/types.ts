export type AccountStatus = "active" | "overdue" | "suspended" | "closed";

export type ServiceKind = "mobile" | "broadband" | "handset";

export interface AccountServiceLine {
  kind: ServiceKind;
  name: string;
  monthlyGbp: number;
}

export interface AccountTicket {
  id: string;
  kind: "fault" | "billing";
  summary: string;
  openedOn: string;
}

export interface DemoAccount {
  accountId: string;
  name: string;
  status: AccountStatus;
  balanceGbp: number;
  plan: string;
  services: AccountServiceLine[];
  openTickets: AccountTicket[];
  contractEnd: string;
  dataLeftGb: number;
  minutesLeft: number;
  nextBillGbp: number;
}

export type AccountLookupStatus = "found" | "not_found" | "invalid" | "unavailable";

export type AccountLookupResult =
  | { status: "found"; account: DemoAccount }
  | { status: "not_found"; accountId: string; message: string }
  | { status: "invalid"; message: string }
  | { status: "unavailable"; message: string };

export interface AccountRepository {
  findById(accountId: string): Promise<DemoAccount | null>;
}

export type AccountIdParseResult =
  | { kind: "valid"; accountId: string }
  | { kind: "invalid"; message: string }
  | { kind: "absent" };

export interface IdentifiedCustomer {
  accountNumber: string;
  customerName: string;
}
