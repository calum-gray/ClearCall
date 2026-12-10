import type { ExtractedEntities, IntentId } from "./types";

export interface QuickReplyAction {
  intent: IntentId;
  entities: ExtractedEntities;
}

interface QuickReplyRoute {
  intent: IntentId;
  entities?: ExtractedEntities;
  continuesFrom?: IntentId[];
}

const ACCOUNT_FLOWS: IntentId[] = ["check_balance", "billing_enquiry", "sim_swap"];
const POSTCODE_FLOWS: IntentId[] = ["report_outage", "store_locator"];

const QUICK_REPLY_ROUTES: Record<string, QuickReplyRoute> = {
  "Check my account": { intent: "check_balance" },
  "Check my balance": { intent: "check_balance" },
  "Billing help": { intent: "billing_enquiry" },
  "Report an outage": { intent: "report_outage" },
  "Roaming abroad": { intent: "data_roaming" },
  "Upgrade my plan": { intent: "plan_upgrade" },
  "Unlimited Plus": { intent: "plan_upgrade", entities: { planName: "Unlimited Plus" } },
  "Raise a complaint": { intent: "complaint" },
  "Find a store": { intent: "store_locator" },
  "Speak to an agent": { intent: "speak_to_agent" },
  Help: { intent: "help" },
  "Use demo account CC-10482931": {
    intent: "check_balance",
    entities: { accountNumber: "CC-10482931" },
    continuesFrom: ACCOUNT_FLOWS,
  },
  "M1 1AE": {
    intent: "report_outage",
    entities: { postcode: "M1 1AE" },
    continuesFrom: POSTCODE_FLOWS,
  },
};

export function resolveQuickReply(
  label: string,
  lastIntent: IntentId | undefined,
): QuickReplyAction | undefined {
  const route = QUICK_REPLY_ROUTES[label];
  if (!route) return undefined;

  const continuesFlow = lastIntent !== undefined && route.continuesFrom?.includes(lastIntent);
  return {
    intent: continuesFlow ? lastIntent : route.intent,
    entities: route.entities ?? {},
  };
}
