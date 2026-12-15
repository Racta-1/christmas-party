"use server";

import { revalidatePath } from "next/cache";
import { setRsvp } from "@/lib/party";

export async function respond(token: string, answer: "yes" | "no") {
  await setRsvp(token, answer);
  revalidatePath(`/invite/${token}`);
}
