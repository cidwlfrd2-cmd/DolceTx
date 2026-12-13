const assert = require("node:assert/strict");
const test = require("node:test");
const { formatMonitoringForm } = require("../src/monitoring-message");

test("formats all submitted monitoring fields in the form message", () => {
  const message = formatMonitoringForm({
    displayName: "Display",
    dcUsername: "DiscordUser",
    itemName: "Item",
    device: "Phone",
    brand: "Brand",
    location: "Location",
  });

  for (const value of ["Display", "DiscordUser", "Item", "Phone", "Brand", "Location"]) {
    assert.ok(message.includes(value));
  }
  assert.ok(message.includes("**__monitoring form__**"));
  assert.ok(message.includes("submit this within 12 hours inside ticket."));
  assert.ok(message.includes("no vouch/form = no warranty/voided."));
});

test("keeps submitted field values on one line", () => {
  const message = formatMonitoringForm({
    displayName: "Display\nName",
    dcUsername: "Discord\r\nUser",
    itemName: "Item",
    device: "Phone",
    brand: "Brand",
    location: "Location",
  });

  assert.ok(message.includes("display name : Display Name"));
  assert.ok(message.includes("dc username : Discord User"));
});