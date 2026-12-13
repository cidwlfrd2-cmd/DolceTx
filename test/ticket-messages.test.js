const assert = require("node:assert/strict");
const test = require("node:test");
const {
  formatDiscordOrderDetails,
  formatGcredsOrderDetails,
  formatPremsOrderDetails,
  formatPublicReportForm,
  formatReportForm,
  formatRobuxOrderDetails,
  formatTicketDetails,
} = require("../src/ticket-messages");

test("formats the public report form without requesting a password", () => {
  const message = formatPublicReportForm();
  assert.ok(message.includes("**__Report Form__**"));
  assert.ok(message.includes("dc username :"));
  assert.ok(message.includes("item name :"));
  assert.ok(message.includes("proof of vouch (photo) :"));
  assert.ok(message.includes("submit this within 12 hours inside ticket."));
  assert.ok(message.includes("no vouch/form = no warranty/voided."));
  assert.ok(message.includes("Do not share passwords in Discord."));
});

test("formats the report form with corrected item wording", () => {
  const prompt = "![:dolcevita~12:](https://cdn.discordapp.com/emojis/1568681633048170636.webp?size=44)";
  assert.equal(
    formatReportForm(),
    `Please complete this form to report any issues or concerns regarding our shop.\n\n` +
      `${prompt} What item would you like to report?\n\n` +
      `${prompt} Please state the item-related concern/issue.\n\n` +
      `${prompt} Please provide supporting evidence (a screenshot of the item).\n\n` +
      "Please wait for Trudis or Giyu to review it.\n" +
      "Thank you for your patience!\n\n" +
      "Reports submitted without a vouch will be considered valid.",
  );
});

test("formats Robux order details as a regular text message", () => {
  const message = formatRobuxOrderDetails({
    displayName: "Display",
    username: "buyer123",
    quantity: "500",
    paymentMethod: "Cash App",
  });

  assert.ok(message.startsWith("## _ _ rσbux⸺tιck𝚎t"));
  assert.ok(message.includes("` Display Name  `  : Display"));
  assert.ok(message.includes("`  Username   `  : buyer123"));
  assert.ok(message.includes("` Quantity `  : 500"));
  assert.ok(message.includes("`   mop    `  : Cash App"));
});

test("formats Gcreds order details as a regular text message", () => {
  const message = formatGcredsOrderDetails({
    game: "Game",
    ign: "Player",
    userId: "user-123",
    serverId: "server-456",
    quantity: "250",
    paymentMethod: "Cash App",
  });

  assert.ok(message.startsWith("## _ _ rσbux⸺tιck𝚎t"));
  assert.ok(message.includes("`  Game   `  :  Game"));
  assert.ok(message.includes("` Ign `  :  Player"));
  assert.ok(message.includes("`  User ID   `  :  user-123"));
  assert.ok(message.includes("`  Server ID   `  :  server-456"));
  assert.ok(message.includes("` Quantity `  :  250"));
  assert.ok(message.includes("`   mop    `  :  Cash App"));
});

test("formats Discord shop order details as a regular text message", () => {
  const order = {
    item: "Nitro",
    via: "giftbadge",
    quantity: "2",
    paymentMethod: "Cash App",
  };
  const message = formatDiscordOrderDetails(order);

  assert.ok(message.startsWith("## _ _ σrd𝚎r⸺tιck𝚎t"));
  assert.ok(message.includes("` item  `  : Nitro"));
  assert.ok(message.includes("`  via   `  : giftbadge"));
  assert.ok(message.includes("` quantity `  : 2"));
  assert.ok(message.includes("`   mop    `  : Cash App"));
  assert.equal(formatTicketDetails("discord", order), message);
});

test("formats Prems order details as a regular text message", () => {
  const order = {
    product: "Nitro",
    shSl: "sh/sl profile",
    quantity: "2",
    paymentMethod: "Cash App",
  };
  const message = formatPremsOrderDetails(order);

  assert.ok(message.startsWith("## _ _ σrd𝚎r⸺tιck𝚎t"));
  assert.ok(message.includes("` product  `  :  Nitro"));
  assert.ok(message.includes("`  sh/sl   `  :  sh/sl profile"));
  assert.ok(message.includes("` quantity `  :  2"));
  assert.ok(message.includes("`   mop    `  :  Cash App"));
  assert.equal(formatTicketDetails("prems", order), message);
});
