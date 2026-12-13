const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  TextDisplayBuilder,
} = require("discord.js");

const PAYMENT_RECEIPT_IMAGE_URL =
  "https://media.discordapp.net/attachments/1532326997869461545/1579461823873425528/E6BEAC6C-E7D4-4261-ACBC-6CBF437E4CA7.png?ex=6b1fd4f3&is=6b1e8373&hm=731799e530d8c4bd89f7dc665829e11805f09a777c60cd0089d08d40d6b248c9&format=webp&quality=lossless&width=576&height=768";
const GIYU_PAYMENT_RECEIPT_IMAGE_URL =
  "https://media.discordapp.net/attachments/1532326997869461545/1579461823336292482/Untitled135_20261026010105.png?ex=6b1fd4f3&is=6b1e8373&hm=67cf3ab611c2c143f86154115a40a122d8151f0be5cda56aa7f9360e6f2e0a0b&format=webp&quality=lossless&width=576&height=768";

const TICKET_TERMS =
  "1. * *\n" +
  "* * ` 🧁 `  **dσlc𝚎 vιtα’s** t𝚎rm σf s𝚎rvιc𝚎  ʚଓ\n" +
  "* * αll   sweeties   bought   αre   finαl   αnd\n" +
  "* * cαnnot    be    refunded.\n" +
  "* *\n" +
  "* * ─ ─ ─ ─ ─ ─ ─ ─    ⪩𓋰⪨    ─ ─ ─ ─ ─ ─ ─ ─\n" +
  "* *\n" +
  "* * ⚬  0-1d proc, please no rushing of orders.\n" +
  "* * ⚬  force     refunds    are    not    accepted.\n" +
  "* * ⚬  once   order   is   being   processed,  no\n" +
  "* * cancellation   or   refund   request.\n" +
  "* *";

function buildTicketTermsContainer(disabled = false) {
  return new ContainerBuilder()
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(TICKET_TERMS))
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("ticket:agree")
          .setLabel("I Agree")
          .setStyle(ButtonStyle.Primary)
          .setDisabled(disabled),
      ),
    );
}

function buildTicketHandlerComponents(selectedHandler = null, disabled = false) {
  const prompt = selectedHandler
    ? `_ _\n_ _  <:dolcevita:1568681633048170636> —  **${selectedHandler}** will handle your __𝓣icket__\n_ _`
    : `_ _\n_ _  <:dolcevita:1568681633048170636> —  choose who handle your __𝓣icket__\n_ _`;

  return [
    new ContainerBuilder().addTextDisplayComponents(new TextDisplayBuilder().setContent(prompt)),
    new ActionRowBuilder().addComponents(
      ...["trudis", "giyu"].map((handler) =>
        new ButtonBuilder()
          .setCustomId(`ticket:handler:${handler}`)
          .setLabel(handler)
          .setStyle(ButtonStyle.Primary)
          .setDisabled(disabled),
      ),
    ),
  ];
}

function buildPaymentRulesContainer(heading, imageUrl) {
  return new ContainerBuilder().addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `${heading}\n` +
        `_ _\n` +
        `_ _     Please send a screenshot or picture\n` +
        `_ _     of your receipt as proof of payment,\n` +
        `_ _     downloaded receipt is not accepted.`,
    ),
  ).addMediaGalleryComponents(
    new MediaGalleryBuilder().addItems(
      new MediaGalleryItemBuilder()
        .setURL(imageUrl)
        .setDescription("Payment receipt proof example"),
    ),
  );
}

function buildTrudisPaymentRulesContainer() {
  return buildPaymentRulesContainer(
    "_ _ ꮺ  <:dolcevita:1568681307184173258>  dσlc𝚎 vιtα’s __𝓟𝒂𝒚𝒎𝒆𝒏𝒕 𝓡𝒖𝒍𝒆𝒔__ ʚଓ",
    PAYMENT_RECEIPT_IMAGE_URL,
  );
}

function buildGiyuPaymentRulesContainer() {
  return buildPaymentRulesContainer(
    "_ _ ꮺ <:dolcevita:1568681307184173258> dσlc𝚎 vιtα’s **𝓟𝒂𝒚𝒎𝒆𝒏𝒕 𝓡𝒖𝒍𝒆𝒔** ʚଓ",
    GIYU_PAYMENT_RECEIPT_IMAGE_URL,
  );
}

function formatRobuxOrderDetails(order) {
  return (
    `## _ _ rσbux⸺tιck𝚎t   (<:pink_phone:1562813781996998656>)\n` +
    `_ _ hello! a staff member will be with\n` +
    `_ _ you   shortly.  please   don’t  spam\n` +
    `_ _ pings,   and   strictly   no   rushing.\n` +
    `_ _\n` +
    `_ _ :sweets_candy:  —  **order  details  !**\n` +
    `_ _\n` +
    `_ _ \` Display Name  \`  : ${order.displayName}\n` +
    `_ _ \`  Username   \`  : ${order.username}\n` +
    `_ _ \` Quantity \`  : ${order.quantity}\n` +
    `_ _ \`   mop    \`  : ${order.paymentMethod}`
  );
}

function formatGcredsOrderDetails(order) {
  return (
    `## _ _ rσbux⸺tιck𝚎t   (<:pink_phone:1562813781996998656>)\n` +
    `_ _ hello! a staff member will be with\n` +
    `_ _ you   shortly.  please   don’t  spam\n` +
    `_ _ pings,   and   strictly   no   rushing.\n` +
    `_ _\n` +
    `_ _ :sweets_candy:  —  **order  details  !**\n` +
    `_ _\n` +
    `_ _ \`  Game   \`  :  ${order.game}\n` +
    `_ _ \` Ign \`  :  ${order.ign}\n` +
    `_ _ \`  User ID   \`  :  ${order.userId}\n` +
    `_ _ \`  Server ID   \`  :  ${order.serverId}\n` +
    `_ _ \` Quantity \`  :  ${order.quantity}\n` +
    `_ _ \`   mop    \`  :  ${order.paymentMethod}`
  );
}

function formatDiscordOrderDetails(order) {
  return (
    `## _ _ σrd𝚎r⸺tιck𝚎t   (<:pink_phone:1562813781996998656>)\n` +
    `_ _ hello! a staff member will be with\n` +
    `_ _ you   shortly.  please   don’t  spam\n` +
    `_ _ pings,   and   strictly   no   rushing.\n` +
    `_ _\n` +
    `_ _ :sweets_candy:  —  **order  details  !**\n` +
    `_ _\n` +
    `_ _ \` item  \`  : ${order.item}\n` +
    `_ _ \`  via   \`  : ${order.via}\n` +
    `_ _ \` quantity \`  : ${order.quantity}\n` +
    `_ _ \`   mop    \`  : ${order.paymentMethod}`
  );
}

function formatPremsOrderDetails(order) {
  return (
    `## _ _ σrd𝚎r⸺tιck𝚎t   (<:pink_phone:1562813781996998656>)\n` +
    `_ _ hello! a staff member will be with\n` +
    `_ _ you   shortly.  please   don’t  spam\n` +
    `_ _ pings,   and   strictly   no   rushing.\n` +
    `_ _\n` +
    `_ _ :sweets_candy:  —  **order  details  !**\n` +
    `_ _\n` +
    `_ _ \` product  \`  :  ${order.product}\n` +
    `_ _ \`  sh/sl   \`  :  ${order.shSl}\n` +
    `_ _ \` quantity \`  :  ${order.quantity}\n` +
    `_ _ \`   mop    \`  :  ${order.paymentMethod}`
  );
}

function formatReportForm() {
  const prompt = "![:dolcevita~12:](https://cdn.discordapp.com/emojis/1568681633048170636.webp?size=44)";
  return (
    "Please complete this form to report any issues or concerns regarding our shop.\n\n" +
    `${prompt} What item would you like to report?\n\n` +
    `${prompt} Please state the item-related concern/issue.\n\n` +
    `${prompt} Please provide supporting evidence (a screenshot of the item).\n\n` +
    "Please wait for Trudis or Giyu to review it.\n" +
    "Thank you for your patience!\n\n" +
    "Reports submitted without a vouch will be considered valid."
  );
}

function formatPublicReportForm() {
  return (
    "_ _\n" +
    "# _ _      <:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868>\n" +
    "_ _\n" +
    "_ _             𝓓σlc𝚎 𝓥ιtα’s  ʚଓ ,  <:dolcevita:1577428734124752896><:dolcevita:1577428734124752896><:dolcevita:1577428734124752896>\n" +
    "_ _               ʚ꩜ɞ ⋆ ⑅ ˚ ₊    **__Report Form__**\n" +
    "_ _\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   dc username :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   item name :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   price paid :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   month/s :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   solo/shared :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   email :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   password : Do not share passwords in Discord.\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   date purchased :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   remaining days :\n" +
    "_ _      <:0cpink_bow:1562803659190829126>   proof of vouch (photo) :\n" +
    "\n_ _\n" +
    "-#        _       _ submit this within 12 hours inside ticket.\n" +
    "-# _    _     no vouch/form = no warranty/voided."
  );
}

function formatTicketDetails(ticketType, order) {
  if (ticketType === "robux") return formatRobuxOrderDetails(order);
  if (ticketType === "gcreds") return formatGcredsOrderDetails(order);
  if (ticketType === "discord") return formatDiscordOrderDetails(order);
  if (ticketType === "prems") return formatPremsOrderDetails(order);
  throw new Error(`No order message formatter is defined for ticket type "${ticketType}".`);
}

module.exports = {
  buildTicketHandlerComponents,
  buildTicketTermsContainer,
  buildGiyuPaymentRulesContainer,
  buildTrudisPaymentRulesContainer,
  formatRobuxOrderDetails,
  formatGcredsOrderDetails,
  formatDiscordOrderDetails,
  formatPremsOrderDetails,
  formatReportForm,
  formatPublicReportForm,
  formatTicketDetails,
};
