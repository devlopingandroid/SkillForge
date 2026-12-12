import { normalize } from "../src/catalog.ts";
import fs from "node:fs";
const rows = normalize(
  JSON.parse(fs.readFileSync(process.argv[2] || "data/sample.json", "utf8")),
);
fs.writeFileSync("data/catalog.json", JSON.stringify(rows, null, 2) + "\n");
console.log(rows.length, "validated samples");
