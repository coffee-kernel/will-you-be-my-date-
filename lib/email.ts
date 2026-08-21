import nodemailer from "nodemailer";
import { siteConfig } from "@/lib/siteConfig";
import type { DateResponse } from "@/lib/store";

function labelFor(stepId: string, value?: string) {
  const step = siteConfig.quizSteps.find((s) => s.id === stepId);
  return step?.options.find((o) => o.value === value)?.label ?? value ?? "-";
}

/**
 * Sends a notification email (via Gmail SMTP, using your own Gmail account)
 * every time someone submits the date form. Requires GMAIL_USER +
 * GMAIL_APP_PASSWORD env vars — see README for the 2-minute setup.
 *
 * This never throws: if email env vars are missing or sending fails, it logs
 * a warning and resolves quietly so a broken mail setup never blocks a
 * successful save to the database.
 */
export async function sendNotificationEmail(entry: DateResponse): Promise<void> {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  const notifyTo = process.env.NOTIFY_EMAIL || gmailUser;

  if (!gmailUser || !gmailAppPassword || !notifyTo) {
    console.warn(
      "[email] Skipped — set GMAIL_USER, GMAIL_APP_PASSWORD, and NOTIFY_EMAIL to enable notifications."
    );
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    const subject = `💌 New answer on "${siteConfig.heroQuestion}"`;

    const text = [
      `Someone said yes and filled out the date plan!`,
      ``,
      `Date type: ${labelFor("dateType", entry.dateType)}`,
      `Cuisine:   ${labelFor("cuisine", entry.cuisine)}`,
      `Dessert:   ${labelFor("dessert", entry.dessert)}`,
      `When:      ${entry.date}${entry.time ? ` at ${entry.time}` : ""}`,
      `Note:      ${entry.note || "-"}`,
      ``,
      `Submitted at: ${new Date(entry.submittedAt).toLocaleString()}`,
      `Response ID:  ${entry.id}`,
    ].join("\n");

    const html = `
      <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#6D28D9;">💌 New answer on "${escapeHtml(
          siteConfig.heroQuestion
        )}"</h2>
        <table style="width:100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding:6px 0; color:#666;">Date type</td><td style="padding:6px 0; font-weight:600;">${escapeHtml(
            labelFor("dateType", entry.dateType)
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#666;">Cuisine</td><td style="padding:6px 0; font-weight:600;">${escapeHtml(
            labelFor("cuisine", entry.cuisine)
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#666;">Dessert</td><td style="padding:6px 0; font-weight:600;">${escapeHtml(
            labelFor("dessert", entry.dessert)
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#666;">When</td><td style="padding:6px 0; font-weight:600;">${escapeHtml(
            entry.date
          )}${entry.time ? ` at ${escapeHtml(entry.time)}` : ""}</td></tr>
          ${
            entry.note
              ? `<tr><td style="padding:6px 0; color:#666; vertical-align:top;">Note</td><td style="padding:6px 0;">${escapeHtml(
                  entry.note
                )}</td></tr>`
              : ""
          }
        </table>
        <p style="color:#999; font-size:12px; margin-top:16px;">
          Submitted ${new Date(entry.submittedAt).toLocaleString()} · ID: ${entry.id}
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: `"${siteConfig.siteTitle}" <${gmailUser}>`,
      to: notifyTo,
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error("[email] Failed to send notification:", err);
  }
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
