/**
 * Builds a minimal .ics (iCalendar) file client-side so the user can add
 * the confirmed date straight to their calendar app — no backend needed.
 */
export function buildIcsFile(opts: {
  title: string;
  description: string;
  date: string; // yyyy-mm-dd
  time?: string; // HH:mm, optional
}): Blob {
  const { title, description, date, time } = opts;

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = (time || "18:00").split(":").map(Number);

  const start = new Date(year, (month || 1) - 1, day || 1, hour || 18, minute || 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // 2-hour default

  const format = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
      d.getHours()
    )}${pad(d.getMinutes())}00`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//will-you-date-me//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@will-you-date-me`,
    `DTSTAMP:${format(new Date())}`,
    `DTSTART:${format(start)}`,
    `DTEND:${format(end)}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Blob([ics], { type: "text/calendar;charset=utf-8" });
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function escapeIcs(text: string) {
  return text.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
}
