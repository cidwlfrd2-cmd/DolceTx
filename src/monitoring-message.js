function formatMonitoringForm({ displayName, dcUsername, itemName, device, brand, location }) {
  const clean = (value) => value.replace(/[\r\n]+/g, " ").trim();

  return `_ _\n` +
    `# _ _      <:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868><:dolcevita:1577428633927028868>\n` +
    `_ _\n` +
    `_ _             𝓓σlc𝚎 𝓥ιtα’s  ʚଓ ,  <:dolcevita:1577428734124752896><:dolcevita:1577428734124752896><:dolcevita:1577428734124752896>  \n` +
    `_ _           ʚ꩜ɞ ⋆ ⑅ ˚ ₊    **__monitoring form__** \n` +
    `_ _\n` +
    `_ _      <:0cpink_bow:1562803659190829126>   display name : ${clean(displayName)}\n` +
    `_ _      <:0cpink_bow:1562803659190829126>   dc username : ${clean(dcUsername)}\n` +
    ` _ _     <:0cpink_bow:1562803659190829126>   item name : ${clean(itemName)}\n` +
    ` _ _     <:0cpink_bow:1562803659190829126>   device : ${clean(device)}\n` +
    ` _ _     <:0cpink_bow:1562803659190829126>   brand : ${clean(brand)}\n` +
    ` _ _     <:0cpink_bow:1562803659190829126>   location : ${clean(location)}\n` +
    `_ _\n` +
    `-#        _       _ submit this within 12 hours inside ticket.\n` +
    `-# _    _     no vouch/form = no warranty/voided.`;
}

module.exports = { formatMonitoringForm };