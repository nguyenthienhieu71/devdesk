import express from "express";
import { z } from "zod";
import { resolve } from "node:path";
import { openDatabase, seedDemo, addUser } from "./db.js";
import { createApp } from "./app.js";
const production = process.env.NODE_ENV === "production",
  host = process.env.HOST || "127.0.0.1",
  port = Number(process.env.PORT || 3002);
if (!production && !["127.0.0.1", "localhost", "::1"].includes(host))
  throw Error(
    "Demo chỉ chạy trên loopback. Dùng NODE_ENV=production để triển khai.",
  );
if (production && !process.env.APP_ORIGIN?.startsWith("https://"))
  throw Error("Production cần APP_ORIGIN=https://ten-mien-cua-ban");
const db = openDatabase(process.env.DB_PATH || "data/devdesk.sqlite");
if (production) {
  if (
    db.prepare("SELECT value FROM meta WHERE key='demo'").get()?.value ===
    "true"
  )
    throw Error(
      "Không được dùng database demo cho production. Đặt DB_PATH vào database mới.",
    );
  if (!db.prepare("SELECT count(*) n FROM users").get().n) {
    if (
      !z.email().max(200).safeParse(process.env.ADMIN_EMAIL).success ||
      !z.string().min(12).max(128).safeParse(process.env.ADMIN_PASSWORD).success
    )
      throw Error(
        "Lần đầu cần ADMIN_EMAIL và ADMIN_PASSWORD 12–128 ký tự, email hợp lệ.",
      );
    addUser(db, {
      name: "Quản trị viên",
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: "admin",
    });
  }
} else seedDemo(db);
const app = createApp({
  db,
  production,
  origin: process.env.APP_ORIGIN || "http://127.0.0.1:5176",
  aiKey: process.env.OPENAI_API_KEY,
  aiModel: process.env.OPENAI_MODEL,
});
if (production) {
  app.use(express.static(resolve("dist")));
  app.get("/", (_, res) => res.sendFile(resolve("dist/index.html")));
}
app.listen(port, host, () =>
  console.log(
    `DevDesk API: http://${host}:${port} | ${production ? "production" : "demo local; website http://127.0.0.1:5176"}`,
  ),
);
