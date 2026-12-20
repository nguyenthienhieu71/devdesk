import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}
export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export function openDatabase(path = ":memory:") {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;",
  );
  db.exec(`CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,password TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('requester','agent','admin')),active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),csrf TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY,title TEXT NOT NULL,description TEXT NOT NULL,category TEXT NOT NULL CHECK(category IN ('hardware','software','network','account','other')),priority TEXT NOT NULL CHECK(priority IN ('low','medium','high','urgent')),status TEXT NOT NULL CHECK(status IN ('open','progress','waiting','resolved','closed')),requester_id INTEGER NOT NULL REFERENCES users(id),assignee_id INTEGER REFERENCES users(id),created_at TEXT NOT NULL,updated_at TEXT NOT NULL,resolved_at TEXT,version INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,ticket_id INTEGER NOT NULL REFERENCES tickets(id),author_id INTEGER NOT NULL REFERENCES users(id),body TEXT NOT NULL,internal INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,ticket_id INTEGER NOT NULL REFERENCES tickets(id),actor_id INTEGER NOT NULL REFERENCES users(id),message TEXT NOT NULL,created_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS idx_ticket_requester ON tickets(requester_id); CREATE INDEX IF NOT EXISTS idx_comment_ticket ON comments(ticket_id);CREATE INDEX IF NOT EXISTS idx_session_expiry ON sessions(expires);
 INSERT OR IGNORE INTO meta VALUES('schema_version','1');`);
  return db;
}
export function addUser(db, { name, email, password, role = "requester" }) {
  return Number(
    db
      .prepare(
        "INSERT INTO users(name,email,password,role,created_at) VALUES(?,?,?,?,?)",
      )
      .run(
        name,
        email.toLowerCase(),
        hashPassword(password),
        role,
        new Date().toISOString(),
      ).lastInsertRowid,
  );
}
export function seedDemo(db) {
  if (db.prepare("SELECT count(*) n FROM users").get().n) return;
  db.prepare("INSERT OR REPLACE INTO meta VALUES('demo','true')").run();
  const admin = addUser(db, {
    name: "Minh Anh",
    email: "admin@devdesk.local",
    password: "DevDeskDemo!2026",
    role: "admin",
  });
  const agent = addUser(db, {
    name: "Hải Nguyễn",
    email: "agent@devdesk.local",
    password: "DevDeskDemo!2026",
    role: "agent",
  });
  const user = addUser(db, {
    name: "Linh Trần",
    email: "user@devdesk.local",
    password: "DevDeskDemo!2026",
  });
  const other = addUser(db, {
    name: "Quang Phạm",
    email: "quang@devdesk.local",
    password: "DevDeskDemo!2026",
  });
  const rows = [
    [
      "Không thể kết nối VPN công ty",
      "Sau khi cập nhật Windows, kết nối VPN báo lỗi xác thực. Đã khởi động lại máy và thử lại.",
      "network",
      "high",
      "progress",
      user,
      agent,
    ],
    [
      "Cấp quyền truy cập kho mã nguồn",
      "Nhờ IT kiểm tra quyền truy cập repository của nhóm thiết kế sản phẩm.",
      "account",
      "medium",
      "open",
      other,
      null,
    ],
    [
      "Màn hình ngoài không nhận tín hiệu",
      "Màn hình kết nối qua USB-C không hiển thị. Đã thử cáp khác.",
      "hardware",
      "medium",
      "waiting",
      user,
      agent,
    ],
    [
      "Cài đặt môi trường phát triển",
      "Cần hỗ trợ cài Node.js và công cụ phát triển cho nhân sự mới.",
      "software",
      "low",
      "resolved",
      other,
      admin,
    ],
    [
      "Wi-Fi phòng họp chập chờn",
      "Cuộc gọi video thường xuyên bị ngắt ở phòng họp tầng 3.",
      "network",
      "urgent",
      "open",
      other,
      null,
    ],
    [
      "Khôi phục truy cập tài khoản",
      "Tôi cần kiểm tra lại quyền đăng nhập sau khi đổi thiết bị.",
      "account",
      "high",
      "closed",
      user,
      agent,
    ],
  ];
  rows.forEach((r, i) => {
    const now = new Date(Date.now() - (i + 1) * 3600000).toISOString();
    const done = ["resolved", "closed"].includes(r[4])
      ? new Date().toISOString()
      : null;
    db.prepare(
      "INSERT INTO tickets(title,description,category,priority,status,requester_id,assignee_id,created_at,updated_at,resolved_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
    ).run(...r, now, now, done);
  });
  db.prepare(
    "INSERT INTO comments(ticket_id,author_id,body,internal,created_at) VALUES(?,?,?,?,?)",
  ).run(
    1,
    agent,
    "Mình đã nhận thông tin. Bạn vui lòng cho biết thời điểm lỗi bắt đầu xuất hiện nhé.",
    0,
    new Date().toISOString(),
  );
  db.prepare(
    "INSERT INTO comments(ticket_id,author_id,body,internal,created_at) VALUES(?,?,?,?,?)",
  ).run(
    1,
    agent,
    "Kiểm tra cấu hình VPN phía gateway trước khi thay đổi thiết bị người dùng.",
    1,
    new Date().toISOString(),
  );
}
