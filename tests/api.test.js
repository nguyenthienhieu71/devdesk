import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { openDatabase, seedDemo } from "../server/db.js";
import { createApp } from "../server/app.js";
function setup(options = {}) {
  const db = openDatabase();
  seedDemo(db);
  const app = createApp({ db, ...options });
  return { db, app };
}
async function login(app, email = "admin@devdesk.local") {
  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/login")
    .send({ email, password: "DevDeskDemo!2026" });
  assert.equal(res.status, 200);
  return { agent, csrf: res.body.csrf, user: res.body.user };
}

test("unauthenticated API is closed; health stays available", async () => {
  const { app, db } = setup();
  assert.equal((await request(app).get("/api/tickets")).status, 401);
  assert.equal((await request(app).get("/api/health")).status, 200);
  db.close();
});
test("login, CSRF, origin check and logout invalidate access", async () => {
  const { app, db } = setup();
  const { agent, csrf } = await login(app);
  assert.equal((await agent.post("/api/auth/logout")).status, 403);
  assert.equal(
    (
      await agent
        .post("/api/auth/logout")
        .set("x-csrf-token", csrf)
        .set("Origin", "https://untrusted.example")
    ).status,
    403,
  );
  assert.equal(
    (await agent.post("/api/auth/logout").set("x-csrf-token", csrf)).status,
    200,
  );
  assert.equal((await agent.get("/api/auth/me")).status, 401);
  db.close();
});
test("requester sees only their tickets; private comments and other tickets are inaccessible", async () => {
  const { app, db } = setup();
  const { agent, csrf, user } = await login(app, "user@devdesk.local");
  const rows = (await agent.get("/api/tickets")).body;
  assert.ok(rows.length);
  assert.ok(rows.every((t) => t.requester_id === user.id));
  assert.equal((await agent.get("/api/tickets/2")).status, 404);
  const detail = (await agent.get("/api/tickets/1")).body;
  assert.ok(detail.comments.every((c) => !c.internal));
  assert.equal(
    (
      await agent
        .patch("/api/tickets/1")
        .set("x-csrf-token", csrf)
        .send({ version: 1, status: "progress" })
    ).status,
    403,
  );
  assert.equal(
    (
      await agent
        .post("/api/tickets/1/comments")
        .set("x-csrf-token", csrf)
        .send({ body: "private note", internal: true })
    ).status,
    403,
  );
  assert.equal((await agent.get("/api/users")).status, 403);
  db.close();
});
test("create ticket, validate input, add public reply", async () => {
  const { app, db } = setup();
  const { agent, csrf } = await login(app, "user@devdesk.local");
  const send = (body) =>
    agent.post("/api/tickets").set("x-csrf-token", csrf).send(body);
  assert.equal((await send({ title: "x" })).status, 400);
  const res = await send({
    title: "Máy tính không nhận bàn phím",
    description: "Tôi đã thử đổi cổng USB nhưng vẫn không nhận thiết bị.",
    category: "hardware",
    priority: "medium",
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.status, "open");
  assert.equal(
    (
      await agent
        .post(`/api/tickets/${res.body.id}/comments`)
        .set("x-csrf-token", csrf)
        .send({ body: "Tôi đã thử khởi động lại." })
    ).status,
    201,
  );
  const detail = (await agent.get("/api/tickets/" + res.body.id)).body;
  assert.equal(detail.comments.length, 1);
  assert.equal(detail.events.length, 1);
  db.close();
});
test("workflow enforces transitions, assignees, optimistic concurrency and audit trail", async () => {
  const { app, db } = setup();
  const { agent, csrf } = await login(app);
  const patch = (body) =>
    agent.patch("/api/tickets/2").set("x-csrf-token", csrf).send(body);
  assert.equal((await patch({ version: 1, status: "closed" })).status, 400);
  assert.equal((await patch({ version: 1, assignee_id: 3 })).status, 400);
  const res = await patch({ version: 1, status: "progress", assignee_id: 2 });
  assert.equal(res.status, 200);
  assert.equal(res.body.version, 2);
  assert.equal((await patch({ version: 1, priority: "high" })).status, 409);
  const done = await patch({ version: 2, status: "resolved" });
  assert.ok(done.body.resolved_at);
  const reopen = await patch({ version: 3, status: "progress" });
  assert.equal(reopen.body.resolved_at, null);
  const detail = (await agent.get("/api/tickets/2")).body;
  assert.equal(detail.events.length, 3);
  db.close();
});
test("admin provisions account; agent cannot; disable immediately invalidates sessions", async () => {
  const { app, db } = setup();
  const admin = await login(app),
    staff = await login(app, "agent@devdesk.local");
  assert.equal(
    (
      await staff.agent
        .post("/api/users")
        .set("x-csrf-token", staff.csrf)
        .send({})
    ).status,
    403,
  );
  const res = await admin.agent
    .post("/api/users")
    .set("x-csrf-token", admin.csrf)
    .send({
      name: "Tester",
      email: "tester@example.com",
      password: "a-long-password123",
      role: "requester",
    });
  assert.equal(res.status, 201);
  assert.equal(
    (
      await admin.agent
        .patch("/api/users/" + admin.user.id)
        .set("x-csrf-token", admin.csrf)
        .send({ active: false })
    ).status,
    400,
  );
  await admin.agent
    .patch("/api/users/" + staff.user.id)
    .set("x-csrf-token", admin.csrf)
    .send({ active: false });
  assert.equal((await staff.agent.get("/api/tickets")).status, 401);
  db.close();
});
test("staff internal notes are visible to staff and hidden from requester", async () => {
  const { app, db } = setup();
  const staff = await login(app, "agent@devdesk.local");
  assert.ok(
    (await staff.agent.get("/api/tickets/1")).body.comments.some(
      (c) => c.internal,
    ),
  );
  const u = await login(app, "user@devdesk.local");
  assert.ok(
    !(await u.agent.get("/api/tickets/1")).body.comments.some(
      (c) => c.internal,
    ),
  );
  db.close();
});
test("AI requires consent, receives only title and description and does not mutate tickets", async () => {
  let sent;
  const { app, db } = setup({
    generate: async (input) => {
      sent = input;
      return {
        summary: "Tóm tắt thử nghiệm",
        category: "network",
        priority: "high",
        reply: "Bạn vui lòng kiểm tra lại kết nối mạng.",
      };
    },
  });
  const { agent, csrf } = await login(app);
  assert.equal(
    (
      await agent
        .post("/api/tickets/1/assist")
        .set("x-csrf-token", csrf)
        .send({})
    ).status,
    400,
  );
  const before = (await agent.get("/api/tickets/1")).body;
  const result = await agent
    .post("/api/tickets/1/assist")
    .set("x-csrf-token", csrf)
    .send({ consent: true });
  assert.equal(result.status, 200);
  assert.deepEqual(Object.keys(sent).sort(), ["description", "title"]);
  assert.equal(
    (await agent.get("/api/tickets/1")).body.version,
    before.version,
  );
  db.close();
});
test("AI malformed result gives error without fabricated fallback", async () => {
  const { app, db } = setup({ generate: async () => ({ summary: "wrong" }) });
  const { agent, csrf } = await login(app);
  assert.equal(
    (
      await agent
        .post("/api/tickets/1/assist")
        .set("x-csrf-token", csrf)
        .send({ consent: true })
    ).status,
    502,
  );
  db.close();
});
test("password change ends all sessions and old password stops working", async () => {
  const { app, db } = setup();
  const { agent, csrf } = await login(app);
  assert.equal(
    (
      await agent
        .post("/api/auth/password")
        .set("x-csrf-token", csrf)
        .send({ current: "wrong", password: "replacement-pass123" })
    ).status,
    400,
  );
  assert.equal(
    (
      await agent
        .post("/api/auth/password")
        .set("x-csrf-token", csrf)
        .send({ current: "DevDeskDemo!2026", password: "replacement-pass123" })
    ).status,
    200,
  );
  assert.equal((await agent.get("/api/tickets")).status, 401);
  assert.equal(
    (
      await agent
        .post("/api/auth/login")
        .send({ email: "admin@devdesk.local", password: "DevDeskDemo!2026" })
    ).status,
    401,
  );
  assert.equal(
    (
      await agent
        .post("/api/auth/login")
        .send({ email: "admin@devdesk.local", password: "replacement-pass123" })
    ).status,
    200,
  );
  db.close();
});
test("production login sets Secure, HttpOnly, SameSite cookie", async () => {
  const { app, db } = setup({
    production: true,
    origin: "https://desk.example.com",
  });
  const res = await request(app)
    .post("/api/auth/login")
    .set("Origin", "https://desk.example.com")
    .send({ email: "admin@devdesk.local", password: "DevDeskDemo!2026" });
  assert.equal(res.status, 200);
  const cookie = res.headers["set-cookie"][0];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Strict/);
  db.close();
});
