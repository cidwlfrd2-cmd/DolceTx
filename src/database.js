const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

const DEFAULT_PREFIX = "!";

function createDatabase(databasePath) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  const db = new Database(databasePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS guild_settings (
      guild_id TEXT PRIMARY KEY,
      prefix TEXT NOT NULL DEFAULT '${DEFAULT_PREFIX}',
      ticket_category_id TEXT,
      support_role_id TEXT,
      monitoring_channel_id TEXT
    );

    CREATE TABLE IF NOT EXISTS ticket_categories (
      guild_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (guild_id, category_id),
      FOREIGN KEY (guild_id) REFERENCES guild_settings(guild_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tickets (
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL PRIMARY KEY,
      opener_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('open', 'closed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (guild_id) REFERENCES guild_settings(guild_id) ON DELETE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS one_open_ticket_per_member
      ON tickets (guild_id, opener_id) WHERE status = 'open';

    INSERT OR IGNORE INTO ticket_categories (guild_id, category_id)
    SELECT guild_id, ticket_category_id
    FROM guild_settings
    WHERE ticket_category_id IS NOT NULL;
  `);

  const guildSettingsColumns = db.pragma("table_info(guild_settings)");
  if (!guildSettingsColumns.some((column) => column.name === "monitoring_channel_id")) {
    db.exec("ALTER TABLE guild_settings ADD COLUMN monitoring_channel_id TEXT");
  }

  const ensureGuild = db.prepare(`
    INSERT INTO guild_settings (guild_id) VALUES (?)
    ON CONFLICT (guild_id) DO NOTHING
  `);
  const getSettings = db.prepare("SELECT * FROM guild_settings WHERE guild_id = ?");
  const setPrefix = db.prepare("UPDATE guild_settings SET prefix = ? WHERE guild_id = ?");
  const setMonitoringChannel = db.prepare(
    "UPDATE guild_settings SET monitoring_channel_id = ? WHERE guild_id = ?",
  );
  const saveTicketSetup = db.prepare(`
    UPDATE guild_settings
    SET ticket_category_id = ?, support_role_id = ?
    WHERE guild_id = ?
  `);
  const addTicketCategoryStatement = db.prepare(
    "INSERT OR IGNORE INTO ticket_categories (guild_id, category_id) VALUES (?, ?)",
  );
  const listTicketCategories = db.prepare(`
    SELECT category_id FROM ticket_categories
    WHERE guild_id = ?
    ORDER BY created_at, rowid
  `);
  const getOpenTicket = db.prepare(`
    SELECT * FROM tickets WHERE guild_id = ? AND opener_id = ? AND status = 'open'
  `);
  const getTicket = db.prepare("SELECT * FROM tickets WHERE channel_id = ?");
  const createTicket = db.prepare(`
    INSERT INTO tickets (guild_id, channel_id, opener_id, status)
    VALUES (?, ?, ?, 'open')
  `);
  const closeTicket = db.prepare(
    "UPDATE tickets SET status = 'closed' WHERE channel_id = ? AND status = 'open'",
  );

  return {
    ensureGuild(guildId) {
      ensureGuild.run(guildId);
      return getSettings.get(guildId);
    },
    getSettings(guildId) {
      return getSettings.get(guildId);
    },
    setPrefix(guildId, prefix) {
      ensureGuild.run(guildId);
      setPrefix.run(prefix, guildId);
    },
    setMonitoringChannel(guildId, channelId) {
      ensureGuild.run(guildId);
      setMonitoringChannel.run(channelId, guildId);
    },
    setTicketSetup(guildId, categoryId, supportRoleId) {
      ensureGuild.run(guildId);
      saveTicketSetup.run(categoryId, supportRoleId, guildId);
      if (categoryId) addTicketCategoryStatement.run(guildId, categoryId);
    },
    listTicketCategories(guildId) {
      return listTicketCategories.all(guildId).map((row) => row.category_id);
    },
    addTicketCategory(guildId, categoryId) {
      ensureGuild.run(guildId);
      addTicketCategoryStatement.run(guildId, categoryId);
    },
    getOpenTicket(guildId, openerId) {
      return getOpenTicket.get(guildId, openerId);
    },
    getTicket(channelId) {
      return getTicket.get(channelId);
    },
    createTicket(guildId, channelId, openerId) {
      createTicket.run(guildId, channelId, openerId);
    },
    closeTicket(channelId) {
      closeTicket.run(channelId);
    },
    close() {
      db.close();
    },
  };
}

module.exports = { createDatabase, DEFAULT_PREFIX };
