const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const Database = require("better-sqlite3");
const { createDatabase, DEFAULT_PREFIX } = require("../src/database");

test("settings, roles, and tickets persist after reopening the database", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "discord-bot-"));
  const databasePath = path.join(directory, "bot.sqlite");
  let database;
  t.after(() => {
    database?.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  database = createDatabase(databasePath);
  assert.equal(database.ensureGuild("guild-1").prefix, DEFAULT_PREFIX);
  database.setPrefix("guild-1", "?");
  database.setMonitoringChannel("guild-1", "monitoring-channel-1");
  database.setTicketSetup("guild-1", "category-1", "support-1");
  database.addTicketCategory("guild-1", "category-2");
  database.createTicket("guild-1", "channel-1", "member-1");
  database.createTicket("guild-1", "channel-2", "member-1");
  database.close();

  database = createDatabase(databasePath);
  assert.equal(database.getSettings("guild-1").prefix, "?");
  assert.equal(database.getSettings("guild-1").monitoring_channel_id, "monitoring-channel-1");
  assert.equal(database.getSettings("guild-1").ticket_category_id, "category-1");
  assert.equal(database.getSettings("guild-1").support_role_id, "support-1");
  assert.deepEqual(database.listTicketCategories("guild-1"), ["category-1", "category-2"]);
  database.setTicketSetup("guild-1", "category-2", "support-1");
  assert.deepEqual(database.listTicketCategories("guild-1"), ["category-2", "category-1"]);
  assert.equal(database.getTicket("channel-1").opener_id, "member-1");
  assert.equal(database.getTicket("channel-2").opener_id, "member-1");
});

test("migrates existing databases to allow multiple open tickets per member", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "discord-bot-ticket-limit-"));
  const databasePath = path.join(directory, "bot.sqlite");
  let database;
  t.after(() => {
    database?.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const legacyDatabase = new Database(databasePath);
  legacyDatabase.exec(`
    CREATE TABLE guild_settings (
      guild_id TEXT PRIMARY KEY,
      prefix TEXT NOT NULL DEFAULT '!',
      ticket_category_id TEXT,
      support_role_id TEXT
    );
    CREATE TABLE tickets (
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL PRIMARY KEY,
      opener_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('open', 'closed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX one_open_ticket_per_member
      ON tickets (guild_id, opener_id) WHERE status = 'open';
    INSERT INTO guild_settings (guild_id) VALUES ('guild-1');
  `);
  legacyDatabase.close();

  database = createDatabase(databasePath);
  database.createTicket("guild-1", "channel-1", "member-1");
  database.createTicket("guild-1", "channel-2", "member-1");
  assert.equal(database.getTicket("channel-1").status, "open");
  assert.equal(database.getTicket("channel-2").status, "open");
});

test("existing ticket categories are migrated into the overflow category list", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "discord-bot-migration-"));
  const databasePath = path.join(directory, "bot.sqlite");
  let database;
  t.after(() => {
    database?.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const legacyDatabase = new Database(databasePath);
  legacyDatabase.exec(`
    CREATE TABLE guild_settings (
      guild_id TEXT PRIMARY KEY,
      prefix TEXT NOT NULL DEFAULT '!',
      ticket_category_id TEXT,
      support_role_id TEXT
    );
    INSERT INTO guild_settings (guild_id, ticket_category_id)
    VALUES ('guild-1', 'legacy-category');
  `);
  legacyDatabase.close();

  database = createDatabase(databasePath);
  assert.deepEqual(database.listTicketCategories("guild-1"), ["legacy-category"]);
  assert.equal(database.getSettings("guild-1").monitoring_channel_id, null);
});
