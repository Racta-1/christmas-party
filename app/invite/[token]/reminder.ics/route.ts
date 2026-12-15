import { party, rsvpDeadline } from "@/lib/config";
import { getGuest } from "@/lib/party";

export const dynamic = "force-dynamic";

function icsDate(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** A calendar reminder to come back and see the secret gift match. */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const guest = await getGuest(token);
  if (!guest) return new Response("Not found", { status: 404 });

  const link = new URL(`/invite/${token}`, request.url).toString();
  const start = rsvpDeadline();
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//christmas-party//EN",
    "BEGIN:VEVENT",
    `UID:reveal-${token}@christmas-party`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:See who you're buying a Christmas gift for 🎁`,
    `DESCRIPTION:Your secret gift match for the ${party.title} is ready. Open your invite: ${link}`,
    `URL:${link}`,
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Your secret gift match is ready!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gift-match-reminder.ics"',
    },
  });
}
