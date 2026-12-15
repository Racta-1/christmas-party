"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endHostSession, isHost, startHostSession } from "@/lib/auth";
import { addGuest, removeGuest, renameGuest } from "@/lib/party";

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) redirect("/host?error=1");
  await startHostSession();
  redirect("/host");
}

export async function logout() {
  await endHostSession();
  redirect("/host");
}

export async function addGuests(formData: FormData) {
  if (!(await isHost())) redirect("/host");
  // One name per line, so several guests can be added at once.
  const names = String(formData.get("names") ?? "")
    .split("\n")
    .map((n) => n.trim())
    .filter(Boolean);
  for (const name of names) await addGuest(name);
  revalidatePath("/host");
}

export async function deleteGuest(token: string) {
  if (!(await isHost())) redirect("/host");
  await removeGuest(token);
  revalidatePath("/host");
}

export async function editGuestName(token: string, formData: FormData) {
  if (!(await isHost())) redirect("/host");
  const name = String(formData.get("name") ?? "").trim();
  if (name) await renameGuest(token, name);
  revalidatePath("/host");
}
