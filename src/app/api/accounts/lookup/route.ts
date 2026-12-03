import { NextResponse } from "next/server";
import { ACCOUNT_FORMAT_MESSAGE } from "@/lib/accounts/account-id";
import { ACCOUNT_UNAVAILABLE_MESSAGE, getAccountService } from "@/lib/accounts/account-service";
import { logger } from "@/lib/chatbot/logger";
import { z } from "zod";

export const runtime = "nodejs";

const lookupRequestSchema = z.object({
  accountId: z.string(),
});

function statusFor(outcome: "found" | "not_found" | "invalid" | "unavailable"): number {
  switch (outcome) {
    case "found":
      return 200;
    case "not_found":
      return 404;
    case "invalid":
      return 400;
    case "unavailable":
      return 503;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = lookupRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { status: "invalid", message: ACCOUNT_FORMAT_MESSAGE },
        { status: 400 },
      );
    }

    const result = await getAccountService().findAccount(parsed.data.accountId);
    return NextResponse.json(result, { status: statusFor(result.status) });
  } catch (error) {
    logger.error("POST /api/accounts/lookup failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { status: "unavailable", message: ACCOUNT_UNAVAILABLE_MESSAGE },
      { status: 503 },
    );
  }
}
