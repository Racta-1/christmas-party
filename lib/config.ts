export const party = {
  title: "Christmas Party with The Oladeyis'",
  date: "Friday, December 25, 2026",
  time: "12:00 PM",
  address: "2501 Veterans Memorial Pkwy",
  rsvpBy: "Sunday, December 20 at 12 PM",
  revealOn: "Sunday, December 20 after 12 PM",
  giftLimit: "$15",
  timeZone: "America/Chicago",
};

// RSVPs close and the secret draw runs at 12 PM on Dec 20 (Central time),
// so guests can see their match the same afternoon.
const DEFAULT_DEADLINE = "2026-12-20T18:00:00Z";

export function rsvpDeadline(): Date {
  return new Date(process.env.RSVP_DEADLINE || DEFAULT_DEADLINE);
}

export function rsvpClosed(now: Date = new Date()): boolean {
  return now.getTime() >= rsvpDeadline().getTime();
}
