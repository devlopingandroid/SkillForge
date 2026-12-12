import type { CodingRecord } from "./coding";
export function codingStats(
  records: Record<string, CodingRecord>,
  now = new Date(),
) {
  const values = Object.values(records);
  const dates = new Set(
    values
      .filter((x) => x.solved && x.solvedAt)
      .map((x) => new Date(x.solvedAt!).toDateString()),
  );
  const cursor = new Date(now);
  let streak = 0;
  if (!dates.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
  while (dates.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    solved: values.filter((x) => x.solved).length,
    bookmarks: values.filter((x) => x.bookmark).length,
    streak,
  };
}
