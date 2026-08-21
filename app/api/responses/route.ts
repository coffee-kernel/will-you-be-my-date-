import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { sendNotificationEmail } from "@/lib/email";
import type { DateResponse } from "@/lib/store";

// Nodemailer requires the Node.js runtime, not the Edge runtime.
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

  const saved: DateResponse = {
    id: randomUUID(),
    submittedAt: new Date().toISOString(),
    dateType,
    cuisine,
    dessert,
    date,
    time,
    note,
  };

  await sendNotificationEmail(saved);

  return NextResponse.json({ ok: true, response: saved }, { status: 201 });
}
