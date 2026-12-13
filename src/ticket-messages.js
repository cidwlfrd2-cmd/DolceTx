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
  formatRobuxOrderDetails,
  formatGcredsOrderDetails,
  formatDiscordOrderDetails,
  formatPremsOrderDetails,
  formatReportForm,
  formatPublicReportForm,
  formatTicketDetails,
};
