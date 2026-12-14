const assert = require("node:assert/strict");
const test = require("node:test");
const { ChannelType } = require("discord.js");
const { commands } = require("../src/commands");

test("registers the bot features as Discord slash commands", () => {
  const commandNames = commands.map((command) => command.name).sort();
  assert.deepEqual(commandNames, ["help", "monitoring", "reportform", "sendmonitor", "ticket"]);

  const monitoringSetupCommand = commands.find((command) => command.name === "monitoring");
  assert.deepEqual(monitoringSetupCommand.options.map((option) => option.name), ["channel"]);

  const monitoringCommand = commands.find((command) => command.name === "sendmonitor");
  assert.deepEqual(
    monitoringCommand.options.map((option) => option.name),
    ["display_name", "dc_username", "item_name", "device", "brand", "location"],
  );

  const ticketCommand = commands.find((command) => command.name === "ticket");
  assert.deepEqual(
    ticketCommand.options.map((option) => option.name),
    ["setup", "panel", "support", "open", "close"],
  );
  const setupCommand = ticketCommand.options.find((option) => option.name === "setup");
  assert.equal(setupCommand.options.length, 1);
  assert.equal(setupCommand.options[0].name, "category");
  assert.equal(setupCommand.options[0].required, true);
  assert.deepEqual(setupCommand.options[0].channel_types, [ChannelType.GuildCategory]);
});
