import { get, writable } from "svelte/store";
import { api, type User } from "../api";

export const user = writable<User | null>(null);

export async function loadUser(): Promise<User | null> {
  let loaded: User | null = null;
  try {
    loaded = (await api.me()).user;
  } catch {
    loaded = null;
  }
  user.set(loaded);
  return loaded;
}

export function can(action: string): boolean {
  return get(user)?.permissions?.includes(action) ?? false;
}
