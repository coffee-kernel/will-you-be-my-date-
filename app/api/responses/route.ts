import { NextRequest, NextResponse } from "next/server";
import { saveResponse, listResponses } from "@/lib/store";
import { sendNotificationEmail } from "@/lib/email";

// This route touches the filesystem (local fallback) so it must run on
// Node.js, not the Edge runtime.
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { dateType, cuisine, dessert, date, time, note } = body as {
    dateType?: string;
    cuisine?: string;
    dessert?: string;
    date?: string;
    time?: string;
    note?: string;
  };

  if (!dateType || !cuisine || !dessert || !date) {
    return NextResponse.json(
      { error: "Missing required fields: dateType, cuisine, dessert, date" },
      { status: 400 }
    );
  }

  const saved = await saveResponse({ dateType, cuisine, dessert, date, time, note });

  // Fire-and-forget: email notification failures must never block a
  // successful save, so this is intentionally not awaited-then-thrown.
  await sendNotificationEmail(saved);

  return NextResponse.json({ ok: true, response: saved }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const key = req.headers.get("x-admin-key");
  const expected = process.env.ADMIN_SECRET;

  if (!expected || key !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await listResponses();
  return NextResponse.json({ items });
}
