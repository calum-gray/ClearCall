import { parseAccountMention } from "@/lib/accounts/account-id";
import { AccountService, getAccountService } from "@/lib/accounts/account-service";
import type { AccountIdParseResult, AccountLookupResult } from "@/lib/accounts/types";
import { articleFor, DEMO_OUTAGES, nearestStoreTo } from "./knowledge-base";
import { OfflineNluEngine } from "./nlu-engine";
import { AiServiceUnavailableError } from "./errors";
import { logger } from "./logger";
import type { AiReply, AiServiceMeta, IntentId, NluResult, SessionContext } from "./types";
import type { QuickReplyAction } from "./quick-replies";
import { getIntent } from "./intents";

const ACCOUNT_INTENTS = new Set<IntentId>(["check_balance", "billing_enquiry", "sim_swap"]);

/** Anything that can turn a user message + session context into a reply. */
export interface IAiService {
  readonly meta: AiServiceMeta;
  generateReply(
    message: string,
    context: SessionContext,
    quickReply?: QuickReplyAction,
  ): Promise<AiReply>;
}

export class OfflineNluService implements IAiService {
  readonly meta: AiServiceMeta = {
    provider: "offline-nlu",
    model: "clara-keyword-v1",
    offline: true,
  };

  private readonly nlu: OfflineNluEngine;
  private readonly accounts: AccountService;

  constructor(nlu = new OfflineNluEngine(), accounts = getAccountService()) {
    this.nlu = nlu;
    this.accounts = accounts;
  }

  async generateReply(
    message: string,
    context: SessionContext,
    quickReply?: QuickReplyAction,
  ): Promise<AiReply> {
    await new Promise((resolve) => setTimeout(resolve, 15 + Math.random() * 40));

    const parsed = parseAccountMention(message);
    const result = quickReply ? this.fromQuickReply(quickReply) : this.nlu.classify(message);
    const closing = this.isClosing(message, result.intent) && parsed.kind === "absent";
    const lookup = await this.lookupForTurn(message, parsed, result.intent, context, closing);
    const sessionAccount = this.sessionAccountFor(closing, lookup);
    const intent = this.replyIntent(result.intent, parsed, lookup, closing, context);
    const confidence =
      lookup || parsed.kind === "invalid" ? Math.max(result.confidence, 0.9) : result.confidence;
    const text = this.compose({
      intent,
      context,
      entities: result.entities,
      rawMessage: message,
      parsed,
      lookup,
      closing,
    });
    const article = articleFor(intent);

    logger.debug("offline NLU reply", {
      intent,
      confidence,
      entities: result.entities,
      hasAccount: Boolean(sessionAccount),
    });

    return {
      text,
      intent,
      confidence,
      entities: result.entities,
      quickReplies: article.quickReplies,
      escalate: Boolean(getIntent(intent)?.escalate),
      meta: this.meta,
      sessionAccount,
    };
  }

  private fromQuickReply(action: QuickReplyAction): Pick<NluResult, "intent" | "confidence" | "entities"> {
    return { intent: action.intent, confidence: 1, entities: action.entities };
  }

  private isClosing(message: string, intent: IntentId): boolean {
    return message.trim().toLowerCase() === "end chat" || intent === "goodbye";
  }

  private async lookupForTurn(
    message: string,
    parsed: AccountIdParseResult,
    intent: IntentId,
    context: SessionContext,
    closing: boolean,
  ): Promise<AccountLookupResult | undefined> {
    if (closing) return undefined;
    if (parsed.kind === "invalid") return this.accounts.findAccount(message);
    if (parsed.kind === "valid") return this.accounts.findAccount(parsed.accountId);
    if (context.accountNumber && ACCOUNT_INTENTS.has(intent)) {
      return this.accounts.findAccount(context.accountNumber);
    }
    return undefined;
  }

  private sessionAccountFor(
    closing: boolean,
    lookup: AccountLookupResult | undefined,
  ): AiReply["sessionAccount"] {
    if (closing) return null;
    if (lookup?.status === "found") {
      return {
        accountNumber: lookup.account.accountId,
        customerName: lookup.account.name,
      };
    }
    return undefined;
  }

  private replyIntent(
    classified: IntentId,
    parsed: AccountIdParseResult,
    lookup: AccountLookupResult | undefined,
    closing: boolean,
    context: SessionContext,
  ): IntentId {
    if (closing) return "goodbye";
    if (parsed.kind === "invalid") return "check_balance";
    if (lookup && classified !== "billing_enquiry" && classified !== "sim_swap") {
      const priorIntent = context.lastIntent ? getIntent(context.lastIntent) : undefined;
      if (priorIntent?.requiresAccount) return priorIntent.id;
      return "check_balance";
    }
    return classified;
  }

  private compose(input: {
    intent: IntentId;
    context: SessionContext;
    entities: AiReply["entities"];
    rawMessage: string;
    parsed: AccountIdParseResult;
    lookup: AccountLookupResult | undefined;
    closing: boolean;
  }): string {
    const { intent, context, entities, rawMessage, parsed, lookup, closing } = input;
    const postcode = entities.postcode ?? context.postcode;
    const base = articleFor(intent).body;

    if (closing) return articleFor("goodbye").body;
    if (parsed.kind === "invalid") return parsed.message;
    if (lookup?.status === "not_found" || lookup?.status === "unavailable" || lookup?.status === "invalid") {
      return lookup.message;
    }
    if (lookup?.status === "found" && intent === "sim_swap") {
      const accountId = lookup.account.accountId;
      return (
        `SIM replacement started for ${accountId} (${lookup.account.name}). Reference SW-${accountId.slice(-4)}-${Date.now().toString().slice(-4)}. ` +
        `Choose delivery: free standard (2–3 days) or £9.99 same-day courier. Reply with your preference or ask for an advisor.`
      );
    }
    if (lookup?.status === "found" && intent === "billing_enquiry") {
      return (
        `Latest bill preview for ${lookup.account.accountId}:\n` +
        `${this.accounts.describeAccount(lookup.account)}\n\n` +
        `If a line item looks wrong, I can open a billing review or escalate to an advisor.`
      );
    }
    if (lookup?.status === "found") {
      return this.accounts.describeAccount(lookup.account);
    }

    if (intent === "report_outage" && postcode) {
      const key = postcode.replace(/\s+/g, "");
      const known = DEMO_OUTAGES[key];
      if (known) {
        return `Outage check for ${postcode}:\n${known}\n\nWould you like me to text status updates to your registered number?`;
      }
      return (
        `Outage check for ${postcode}: no active ClearCall incidents on record. ` +
        `Please restart your handset or router. If the problem continues for more than 30 minutes, I can escalate.`
      );
    }

    if (intent === "store_locator" && entities.postcode) {
      return (
        `Nearest ClearCall Experience Store to ${entities.postcode}:\n` +
        `• ${nearestStoreTo(entities.postcode)}\n\n` +
        `You can also book a video appointment with an advisor.`
      );
    }

    if (intent === "plan_upgrade" && entities.planName) {
      return (
        `Great choice. ${entities.planName} has been queued as a pending upgrade. ` +
        `It will activate on your next bill cycle with no early-exit fee. ` +
        `Shall I confirm, or would you like to compare another plan?`
      );
    }

    if (intent === "complaint") {
      const detail = rawMessage.length > 40 ? `\n\nLogged summary: "${rawMessage.trim()}"` : "";
      return `${base}${detail}`;
    }

    return base;
  }
}

/**
 * Placeholder for a real external LLM. Not configured — throws so we fall
 * back to offline NLU. Kept so the interface is easy to extend later.
 */
export class ExternalLlmStubService implements IAiService {
  readonly meta: AiServiceMeta = {
    provider: "external-llm-stub",
    model: "external-llm-not-configured",
    offline: false,
  };

  async generateReply(message: string, context: SessionContext): Promise<AiReply> {
    void message;
    void context;
    logger.warn("External LLM stub invoked — falling back required");
    throw new AiServiceUnavailableError(
      "External LLM is not set up. Use OfflineNluService instead.",
    );
  }
}

/**
 * Tries the primary AI service; if it fails, uses offline NLU.
 * Set CLARA_AI_PROVIDER=external to exercise the stub path.
 */
export class ResilientAiService implements IAiService {
  readonly meta: AiServiceMeta;
  private readonly primary: IAiService;
  private readonly fallback: IAiService;

  constructor(primary?: IAiService, fallback?: IAiService) {
    const preferExternal = process.env.CLARA_AI_PROVIDER === "external";
    this.fallback = fallback ?? new OfflineNluService();
    this.primary = primary ?? (preferExternal ? new ExternalLlmStubService() : this.fallback);
    this.meta = this.primary.meta;
  }

  async generateReply(
    message: string,
    context: SessionContext,
    quickReply?: QuickReplyAction,
  ): Promise<AiReply> {
    try {
      return await this.primary.generateReply(message, context, quickReply);
    } catch (error) {
      logger.warn("Primary AI provider failed; using offline NLU", {
        error: error instanceof Error ? error.message : String(error),
      });
      const reply = await this.fallback.generateReply(message, context, quickReply);
      return {
        ...reply,
        text: `${reply.text}\n\n_(Offline reply — the other AI provider wasn’t available.)_`,
      };
    }
  }
}

let singleton: IAiService | null = null;

export function getAiService(): IAiService {
  if (!singleton) {
    singleton = new ResilientAiService();
  }
  return singleton;
}
