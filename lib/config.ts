export const party = {
  title: "Christmas Party with The Oladeyi's",
  date: "Friday, December 25, 2026",
  time: "12:00 PM",
  address: "2501 Veterans Memorial Pkwy",
  rsvpBy: "Sunday, December 20",
  giftLimit: "$15",
  timeZone: "America/Chicago",
};

// RSVPs close and the secret draw runs at the end of Dec 20 (Central time).
const DEFAULT_DEADLINE = "2026-12-21T06:00:00Z";

export function rsvpDeadline(): Date {
  return new Date(process.env.RSVP_DEADLINE || DEFAULT_DEADLINE);
}

export function rsvpClosed(now: Date = new Date()): boolean {
  return now.getTime() >= rsvpDeadline().getTime();
}
