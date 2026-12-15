import { randomBytes } from "node:crypto";
import { makeDraw } from "./draw.ts";
import { rsvpClosed } from "./config.ts";
import { getStore } from "./store.ts";

export type Rsvp = "yes" | "no" | null;

export interface Guest {
  token: string;
  name: string;
  rsvp: Rsvp;
  respondedAt: string | null;
  addedAt: string;
}

interface DrawRecord {
  ranAt: string;
  pairs: Record<string, string>;
}

const GUESTS = "party:guests";
const DRAW = "party:draw";

function parseGuest(raw: string | null): Guest | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Guest;
  } catch {
    return null;
  }
}

export async function listGuests(): Promise<Guest[]> {
  const all = await getStore().hgetall(GUESTS);
  return Object.values(all)
    .map(parseGuest)
    .filter((g): g is Guest => g !== null)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getGuest(token: string): Promise<Guest | null> {
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(token)) return null;
  return parseGuest(await getStore().hget(GUESTS, token));
}

export async function addGuest(name: string): Promise<Guest> {
  const guest: Guest = {
    token: randomBytes(9).toString("base64url"),
    name: name.trim().slice(0, 80),
    rsvp: null,
    respondedAt: null,
    addedAt: new Date().toISOString(),
  };
  await getStore().hset(GUESTS, guest.token, JSON.stringify(guest));
  return guest;
}

export async function renameGuest(token: string, name: string): Promise<void> {
  const clean = name.trim().slice(0, 80);
  if (!clean) throw new Error("Name can't be empty.");
  const guest = await getGuest(token);
  if (!guest) throw new Error("Unknown guest.");
  guest.name = clean;
  await getStore().hset(GUESTS, token, JSON.stringify(guest));
}

export async function removeGuest(token: string): Promise<void> {
  if (await getDraw()) throw new Error("The draw has already run.");
  await getStore().hdel(GUESTS, token);
}

export async function setRsvp(token: string, rsvp: "yes" | "no"): Promise<void> {
  if (rsvpClosed()) throw new Error("RSVPs are closed.");
  const guest = await getGuest(token);
  if (!guest) throw new Error("Unknown invite.");
  guest.rsvp = rsvp;
  guest.respondedAt = new Date().toISOString();
  await getStore().hset(GUESTS, token, JSON.stringify(guest));
}

/**
 * Returns the draw, running it first if RSVPs have closed and it hasn't run yet.
 * The draw only includes guests who said yes. It is saved once and never changes,
 * even if two visitors trigger it at the same moment.
 */
export async function getDraw(): Promise<DrawRecord | null> {
  if (!rsvpClosed()) return null;
  const store = getStore();
  const existing = await store.get(DRAW);
  if (existing) return JSON.parse(existing) as DrawRecord;

  const yes = (await listGuests()).filter((g) => g.rsvp === "yes");
  const record: DrawRecord = {
    ranAt: new Date().toISOString(),
    pairs: makeDraw(yes.map((g) => g.token)),
  };
  await store.setnx(DRAW, JSON.stringify(record));
  return JSON.parse((await store.get(DRAW))!) as DrawRecord;
}

/** The guest this person is buying a gift for, or null. */
export async function getMatch(token: string): Promise<Guest | null> {
  const draw = await getDraw();
  const receiver = draw?.pairs[token];
  return receiver ? getGuest(receiver) : null;
}
