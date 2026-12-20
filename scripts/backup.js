import { backup, DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
const source = process.env.DB_PATH || "data/devdesk.sqlite";
if (!existsSync(source))
  throw Error(
    "Chưa có database. Khởi động DevDesk trước hoặc kiểm tra DB_PATH.",
  );
mkdirSync("backups", { recursive: true });
const destination = resolve(
  "backups",
  `devdesk-${new Date().toISOString().replaceAll(":", "-")}.sqlite`,
);
const db = new DatabaseSync(source, { readOnly: true });
try {
  await backup(db, destination);
  console.log("Đã sao lưu:", destination);
} finally {
  db.close();
}
