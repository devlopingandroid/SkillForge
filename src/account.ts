import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
export const apiBase =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:8000"
    : "http://127.0.0.1:8000");
export async function getApiBase() {
  return Platform.OS === "web"
    ? apiBase
    : (await SecureStore.getItemAsync("server-url")) || apiBase;
}
export async function setApiBase(value: string) {
  if (Platform.OS === "web") throw Error("Use the configured web API address.");
  const url = new URL(value.trim());
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !(
      url.protocol === "https:" ||
      (url.protocol === "http:" &&
        ["127.0.0.1", "localhost", "10.0.2.2"].includes(url.hostname))
    )
  )
    throw Error("Use HTTPS, or localhost for USB/emulator development.");
  const next = url.toString().replace(/\/+$/, "");
  if (next !== (await getApiBase()))
    await SecureStore.deleteItemAsync("account-token");
  await SecureStore.setItemAsync("server-url", next);
}
export async function account(path: string, body?: unknown) {
  const token =
    Platform.OS === "web"
      ? null
      : await SecureStore.getItemAsync("account-token");
  let response: Response;
  try {
    response = await fetch((await getApiBase()) + path, {
      method: body ? "POST" : "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Error(
      "Cannot reach the account server. Check your connection and try again.",
    );
  }
  const data = await response.json().catch(() => ({
    detail: "The account server returned an unreadable response. Please retry.",
  }));
  if (!response.ok)
    throw Error(
      typeof data.detail === "string"
        ? data.detail
        : "Please check your details and try again.",
    );
  if (data.token && Platform.OS !== "web")
    await SecureStore.setItemAsync("account-token", data.token);
  if (path === "/auth/logout" && Platform.OS !== "web")
    await SecureStore.deleteItemAsync("account-token");
  return data;
}
