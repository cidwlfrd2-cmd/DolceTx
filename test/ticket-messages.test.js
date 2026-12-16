const assert = require("node:assert/strict");
const test = require("node:test");
const {
  buildTicketPanel,
  buildTicketHandlerComponents,
  buildTicketTermsContainer,
  buildGiyuPaymentRulesContainer,
  buildTrudisPaymentRulesContainer,
  formatDiscordOrderDetails,
  formatGcredsOrderDetails,
  formatPremsOrderDetails,
  formatPublicReportForm,
  formatReportForm,
  formatRobuxOrderDetails,
  formatTicketDetails,
  ticketTypes,
} = require("../src/ticket-messages");

test("keeps the ticket panel container separate from five buttons in 3/2 rows", () => {
  const [container, firstRow, secondRow] = buildTicketPanel().map((component) => component.toJSON());

  assert.equal(container.type, 17);
  assert.equal(container.accent_color, undefined);
  assert.ok(container.components[0].content.startsWith("_ _ ・・・・・  ๑  <:pinkcookie:1562794411082121347>"));
  assert.ok(container.components[0].content.includes("**𝓣icket  𝓑ooth**"));
  assert.ok(
    container.components[0].content.endsWith(
      "_ _ ・・・・・  ๑  <:pinkcookie:1562794411082121347>  ๑  ・・・・・",
    ),
  );
  assert.ok(container.components[0].content.includes("<:pink_phone:1562813781996998656>"));
  assert.ok(container.components[0].content.includes("<:0cpink_bow:1562803659190829126>"));
  assert.ok(container.components[0].content.includes("<a:vitacheck:1557378165457027072>"));
  assert.deepEqual(
    firstRow.components.map((button) => [button.label, button.custom_id]),
    ticketTypes.slice(0, 3).map((ticketType) => [ticketType, `ticket:${ticketType}`]),
  );
  assert.deepEqual(
    secondRow.components.map((button) => [button.label, button.custom_id]),
    ticketTypes.slice(3).map((ticketType) => [ticketType, `ticket:${ticketType}`]),
  );
  assert.deepEqual(
    [container, firstRow, secondRow].map((component) => component.type),
    [17, 1, 1],
  );
  assert.deepEqual(
    [...firstRow.components, ...secondRow.components].map((button) => button.label),
    ticketTypes,
  );
  assert.ok(
    [...firstRow.components, ...secondRow.components].every((button) => button.style === 2),
  );
});

test("builds Giyu payment rules with the requested bold heading and receipt image", () => {
  const container = buildGiyuPaymentRulesContainer().toJSON();

  assert.equal(container.type, 17);
  assert.equal(container.accent_color, undefined);
  assert.equal(
    container.components[0].content,
    "_ _ ꮺ  <:dolcevita:1567562829001658428>  dσlc𝚎 vιtα’s __𝓟𝒂𝒚𝒎𝒆𝒏𝒕 𝓡𝒖𝒍𝒆𝒔__ ʚଓ\n" +
      "_ _\n" +
      "_ _     Please send a screenshot or picture\n" +
      "_ _     of your receipt as proof of payment,\n" +
      "_ _     downloaded receipt is not accepted.",
  );
  assert.equal(container.components[1].type, 12);
  assert.equal(
    container.components[1].items[0].media.url,
    "https://media.discordapp.net/attachments/1532326997869461545/1579461823336292482/Untitled135_20261026010105.png?ex=6b1fd4f3&is=6b1e8373&hm=67cf3ab611c2c143f86154115a40a122d8151f0be5cda56aa7f9360e6f2e0a0b&format=webp&quality=lossless&width=576&height=768",
  );
});

test("builds Trudis payment rules with the receipt image inside a neutral container", () => {
  const container = buildTrudisPaymentRulesContainer().toJSON();

  assert.equal(container.type, 17);
  assert.equal(container.accent_color, undefined);
  assert.equal(
    container.components[0].content,
    "_ _ ꮺ  <:dolcevita:1567562829001658428>  dσlc𝚎 vιtα’s __𝓟𝒂𝒚𝒎𝒆𝒏𝒕 𝓡𝒖𝒍𝒆𝒔__ ʚଓ\n" +
      "_ _\n" +
      "_ _     Please send a screenshot or picture\n" +
      "_ _     of your receipt as proof of payment,\n" +
      "_ _     downloaded receipt is not accepted.",
  );
  assert.equal(container.components[1].type, 12);
  assert.equal(
    container.components[1].items[0].media.url,
    "https://media.discordapp.net/attachments/1532326997869461545/1579461823873425528/E6BEAC6C-E7D4-4261-ACBC-6CBF437E4CA7.png?ex=6b1fd4f3&is=6b1e8373&hm=731799e530d8c4bd89f7dc665829e11805f09a777c60cd0089d08d40d6b248c9&format=webp&quality=lossless&width=576&height=768",
  );
});

test("builds the ticket handler chooser with buttons outside a neutral container", () => {
  const [container, actionRow] = buildTicketHandlerComponents();
  const containerData = container.toJSON();
  const actionRowData = actionRow.toJSON();

  assert.equal(containerData.type, 17);
  assert.equal(containerData.accent_color, undefined);
  assert.equal(
    containerData.components[0].content,
    "_ _\n_ _  <:dolcevita:1568681633048170636> —  choose who handle your __𝓣icket__\n_ _",
  );
  assert.deepEqual(
    actionRowData.components.map((button) => [button.label, button.custom_id]),
    [
      ["trudis", "ticket:handler:trudis"],
      ["giyu", "ticket:handler:giyu"],
    ],
  );
  assert.ok(actionRowData.components.every((button) => button.style === 1 && !button.disabled));

  const [selectedContainer, disabledActionRow] = buildTicketHandlerComponents("giyu", true);
  assert.ok(selectedContainer.toJSON().components[0].content.includes("**giyu** will handle"));
  assert.ok(disabledActionRow.toJSON().components.every((button) => button.disabled));

  const [changeContainer, changeActionRow] = buildTicketHandlerComponents("trudis");
  assert.ok(changeContainer.toJSON().components[0].content.includes("**trudis** will handle"));
  assert.ok(changeActionRow.toJSON().components.every((button) => !button.disabled));
});

test("builds the order terms as a neutral Components V2 container with an I Agree button", () => {
  const container = buildTicketTermsContainer().toJSON();

  assert.equal(container.type, 17);
  assert.equal(container.accent_color, undefined);
  assert.ok(!container.components[0].content.startsWith("1."));
  assert.ok(container.components[0].content.includes("**dσlc𝚎 vιtα’s**"));
  assert.ok(container.components[0].content.includes("force     refunds    are    not    accepted."));
  assert.equal(container.components[1].components[0].label, "I Agree");
  assert.equal(container.components[1].components[0].style, 2);
  assert.equal(container.components[1].components[0].disabled, false);
  assert.equal(
    buildTicketTermsContainer(true).toJSON().components[1].components[0].disabled,
    true,
  );
});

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

  assert.equal(
    message,
    "## _ _ rσbux⸺tιck𝚎t   (<:pink_phone:1562813781996998656> )\n" +
      "_ _ hello! a staff member will be with\n" +
      "_ _ you   shortly.  please   don’t  spam\n" +
      "_ _ pings,   and   strictly   no   rushing.\n" +
      "_ _\n" +
      "_ _ <:sweets_candy:1561070771093119106>  —  **order  details  !**\n" +
      "_ _\n" +
      "_ _ ` Display Name  `  : Display\n" +
      "_ _ `  Username   `  : buyer123\n" +
      "_ _ ` Quantity `  : 500\n" +
      "_ _ `   mop    `  : Cash App",
  );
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
