import { openDatabaseAsync } from "expo-sqlite";
import raw from "../data/catalog.json";
import { normalize } from "./catalog";
import { init } from "./learning";
async function open() {
  const db = await openDatabaseAsync("skillforge.db");
  await init(db, normalize(raw));
  return db;
}
let cached: ReturnType<typeof open> | undefined;
export function database() {
  return (cached ??= open().catch((e) => {
    cached = undefined;
    throw e;
  }));
}
