import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { openDatabase, seedDemo } from "../server/db.js";
test("file database survives reopening and backup can be restored", async () => {
  const directory = mkdtempSync(join(tmpdir(), "devdesk-"));
  let db;
  try {
    const path = join(directory, "desk.sqlite");
    db = openDatabase(path);
    seedDemo(db);
    const before = db.prepare("SELECT count(*) n FROM tickets").get().n;
    db.close();
    db = openDatabase(path);
    assert.equal(db.prepare("SELECT count(*) n FROM tickets").get().n, before);
    const destination = join(directory, "backup.sqlite");
    await backup(db, destination);
    const restored = new DatabaseSync(destination);
    assert.equal(
      restored.prepare("SELECT count(*) n FROM tickets").get().n,
      before,
    );
    assert.equal(
      restored.prepare("PRAGMA integrity_check").get().integrity_check,
      "ok",
    );
    restored.close();
  } finally {
    db?.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
