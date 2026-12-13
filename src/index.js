require("dotenv").config();

const { randomUUID } = require("node:crypto");
const path = require("node:path");
const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  Client,
  ContainerBuilder,
  GatewayIntentBits,
  ModalBuilder,
  MessageFlags,
  PermissionFlagsBits,
  REST,
  Routes,
  TextInputBuilder,
  TextInputStyle,
  TextDisplayBuilder,
} = require("discord.js");
const { createDatabase } = require("./database");
const { commands } = require("./commands");
const {
  buildTicketHandlerComponents,
  buildTicketTermsContainer,
  buildGiyuPaymentRulesContainer,
  buildTrudisPaymentRulesContainer,
  formatPublicReportForm,
  formatReportForm,
  formatTicketDetails,
} = require("./ticket-messages");
const { formatMonitoringForm } = require("./monitoring-message");

const token = process.env.DISCORD_TOKEN;
if (!token) {
  throw new Error("DISCORD_TOKEN is required. Set it in the environment or in .env.");
}

const databasePath = path.resolve(process.env.DATABASE_PATH || "./data/bot.sqlite");
const database = createDatabase(databasePath);
const ticketCreationQueues = new Map();
const pendingTicketOrders = new Map();
const ticketTypes = ["robux", "gcreds", "discord", "prems", "report"];
const agreementTicketTypes = new Set(["robux", "gcreds", "discord", "prems"]);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
  ],
});

async function canManage(interaction, permission) {
  const member = await interaction.guild.members.fetch(interaction.user.id);
  return member.permissions.has(permission);
}

async function withTicketCreationLock(guildId, createTicket) {
  const previous = ticketCreationQueues.get(guildId) ?? Promise.resolve();
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  ticketCreationQueues.set(guildId, current);
  await previous;

  try {
    return await createTicket();
  } finally {
    release();
    if (ticketCreationQueues.get(guildId) === current) {
      ticketCreationQueues.delete(guildId);
    }
  }
}

function buildTicketPanel() {
  return new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `_ _ ・・・・・  ๑  <:pinkcookie:1562794411082121347>  ๑  ・・・・・\n` +
          `_ _\n` +
          `_ _                    **𝓣icket  𝓑ooth**\n` +
          `\n` +
          `_ _       ⎯⎯  no   rushing  of  orders.\n` +
          `_ _\n` +
          `_ _       ⚬  must    be    a    sure    buyer.\n` +
          `_ _       ⚬  inactive for 24 hrs = closed.\n` +
          `_ _       ⚬  each    ticket    must    be   a \n` +
          `_ _       different   order.\n` +
          `_ _\n` +
          `_ _      𝓐𝗰𝗰𝗲𝗽𝘁𝗲𝗱  𝓟𝗮𝘆𝗺𝗲𝗻𝘁  𝓜𝗲𝘁𝗵𝗼𝗱:\n` +
          `_ _      ➜    ꒰  <:pink_phone:1562813781996998656>  ꒱    __**CASHG**__\n` +
          `_ _\n` +
          `-# _ _   <:0cpink_bow:1562803659190829126>  **diskord items:** dekor, svbooze, naytro\n` +
          `-# _ _   <:0cpink_bow:1562803659190829126>  **premium items:** entertainment, edu-\n` +
          `-# _ _               cational, music, editing, vi-pn\n` +
          `-# _ _   <:0cpink_bow:1562803659190829126>  **game credits:** mlbb, valo, codm, etc\n` +
          `-# _ _   <:0cpink_bow:1562803659190829126>  **robux:** via ++ only\n` +
          `-# _ _   <:0cpink_bow:1562803659190829126>  **report:** for reporting an item issue\n` +
          `_ _\n` +
          `_ _      by opening a ticket, make sure\n` +
          `_ _      you've    read    the    rules.  <a:vitacheck:1557378165457027072>\n` +
          `_ _\n` +
          `_ _ ・・・・・  ๑  <:pinkcookie:1562794411082121347>  ๑  ・・・・・`,
      ),
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        ...ticketTypes.map((ticketType) =>
          new ButtonBuilder()
            .setCustomId(`ticket:${ticketType}`)
            .setLabel(ticketType)
            .setStyle(ButtonStyle.Primary),
        ),
      ),
    );
}

function buildRobuxOrderModal() {
  return new ModalBuilder()
    .setCustomId("ticket:robux:order")
    .setTitle("Robux order details")
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("display_name")
          .setLabel("Display name?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("username")
          .setLabel("Username?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("quantity")
          .setLabel("Quantity?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(50)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("payment_method")
          .setLabel("Payment Method?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
    );
}

function buildDiscordOrderModal() {
  return new ModalBuilder()
    .setCustomId("ticket:discord:order")
    .setTitle("Discord shop order details")
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("item")
          .setLabel("What item of Discord shop?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("via")
          .setLabel("Via link - via login - via giftbadge")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("quantity")
          .setLabel("Quantity?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(50)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("payment_method")
          .setLabel("Payment Method?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
    );
}

function buildPremsOrderModal() {
  return new ModalBuilder()
    .setCustomId("ticket:prems:order")
    .setTitle("Prems order details")
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("product")
          .setLabel("Product?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("sh_sl")
          .setLabel("sh/sl profile - sh/sl acc")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("quantity")
          .setLabel("Quantity?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(50)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("payment_method")
          .setLabel("Payment Method?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
    );
}

function buildGcredsOrderModal() {
  return new ModalBuilder()
    .setCustomId("ticket:gcreds:order")
    .setTitle("Gcreds order details")
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("game")
          .setLabel("Game?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("ign")
          .setLabel("IGN?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("user_id")
          .setLabel("User ID?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("server_id")
          .setLabel("Server ID?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("quantity")
          .setLabel("Quantity?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(50)
          .setRequired(true),
      ),
    );
}

function buildGcredsPaymentModal(confirmationId) {
  return new ModalBuilder()
    .setCustomId(`ticket:gcreds:payment:${confirmationId}`)
    .setTitle("Gcreds payment method")
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("payment_method")
          .setLabel("Payment Method?")
          .setStyle(TextInputStyle.Short)
          .setMaxLength(100)
          .setRequired(true),
      ),
    );
}

function buildGcredsPaymentStep(order, confirmationId) {
  return {
    content:
      `Please provide your payment method for this Gcreds order:\n\n` +
      `Game: ${order.game}\nIGN: ${order.ign}\nUser ID: ${order.userId}\n` +
      `Server ID: ${order.serverId}\nQuantity: ${order.quantity}`,
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`ticket:gcreds:payment:${confirmationId}`)
          .setLabel("Enter payment method")
          .setStyle(ButtonStyle.Primary),
      ),
    ],
    ephemeral: true,
  };
}

function buildTicketConfirmation(order, confirmationId, ticketType) {
  return {
    content: `Please confirm your ${ticketType} ticket details:\n\n${formatTicketDetails(ticketType, order)}`,
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`ticket:confirm:${confirmationId}`)
          .setLabel("Confirm and create ticket")
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`ticket:cancel:${confirmationId}`)
          .setLabel("Cancel")
          .setStyle(ButtonStyle.Secondary),
      ),
    ],
    ephemeral: true,
  };
}

function savePendingTicketOrder(interaction, ticketType, order) {
  const confirmationId = randomUUID();
  const expiryTimer = setTimeout(
    () => pendingTicketOrders.delete(confirmationId),
    15 * 60 * 1000,
  );
  expiryTimer.unref();
  pendingTicketOrders.set(confirmationId, {
    guildId: interaction.guildId,
    userId: interaction.user.id,
    ticketType,
    order,
    expiryTimer,
  });
  return confirmationId;
}

async function createTicketForUser(guild, user, member, ticketType, respond, order = null) {
  await withTicketCreationLock(guild.id, async () => {
    const settings = database.ensureGuild(guild.id);
    const openTicket = database.getOpenTicket(guild.id, user.id);
    if (openTicket) {
      const channel = guild.channels.cache.get(openTicket.channel_id);
      if (channel) {
        await respond(`You already have an open ticket: ${channel.toString()}`);
        return;
      }
      database.closeTicket(openTicket.channel_id);
    }

    if (!settings.ticket_category_id) {
      await respond("Tickets are not set up yet. Ask an administrator to run `ticket setup`.");
      return;
    }

    const categories = database
      .listTicketCategories(guild.id)
      .map((categoryId) => guild.channels.cache.get(categoryId))
      .filter((channel) => channel?.type === ChannelType.GuildCategory);
    let category = categories.find((candidate) => candidate.children.cache.size < 50);
    if (!category) {
      const categoryNumber = database.listTicketCategories(guild.id).length + 1;
      category = await guild.channels.create({
        name: `Tickets ${categoryNumber}`,
        type: ChannelType.GuildCategory,
      });
      database.addTicketCategory(guild.id, category.id);
    }

    const displayName = member?.displayName ?? user.username;
    const safeName =
      displayName.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 70) ||
      "member";
    const safeTicketType = ticketType.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const requiresAgreement = agreementTicketTypes.has(ticketType);
    const permissionOverwrites = [
      {
        id: guild.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          ...(!requiresAgreement ? [PermissionFlagsBits.SendMessages] : []),
          PermissionFlagsBits.ReadMessageHistory,
        ],
        ...(requiresAgreement ? { deny: [PermissionFlagsBits.SendMessages] } : {}),
      },
    ];
    if (settings.support_role_id) {
      permissionOverwrites.push({
        id: settings.support_role_id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
        ],
      });
    }

    const channel = await guild.channels.create({
      name: `ticket-${safeTicketType}-${safeName}`.slice(0, 100),
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites,
    });
    database.createTicket(guild.id, channel.id, user.id);
    if (requiresAgreement) {
      await channel.send({
        components: [buildTicketTermsContainer()],
        flags: MessageFlags.IsComponentsV2,
      });
    }
    if (order) {
      await channel.send({
        content: formatTicketDetails(ticketType, order),
        allowedMentions: { parse: [] },
      });
    } else if (ticketType === "report") {
      await channel.send({
        content: formatReportForm(),
        allowedMentions: { parse: [] },
      });
    } else {
      await channel.send(
        `${user.toString()} opened a **${ticketType}** ticket. Use \`/ticket close\` to close it.`,
      );
    }
    await respond(`Your ticket is ready: ${channel.toString()}`);
  });
}

async function handleTicketCommand(interaction) {
  const guild = interaction.guild;
  const guildId = guild.id;
  const settings = database.ensureGuild(guildId);
  const subcommand = interaction.options.getSubcommand();
  const respond = (content) => interaction.reply({ content, ephemeral: true });

  if (subcommand === "setup") {
    if (!(await canManage(interaction, PermissionFlagsBits.ManageChannels))) {
      await respond("You need the Manage Channels permission to set up tickets.");
      return;
    }

    const existing = settings.ticket_category_id
      ? guild.channels.cache.get(settings.ticket_category_id)
      : null;
    const category =
      existing?.type === ChannelType.GuildCategory
        ? existing
        : await guild.channels.create({
            name: "Tickets",
            type: ChannelType.GuildCategory,
          });
    database.setTicketSetup(guildId, category.id, settings.support_role_id);
    await respond(`Ticket category set to ${category.toString()}.`);
    return;
  }

  if (subcommand === "panel") {
    if (!(await canManage(interaction, PermissionFlagsBits.ManageChannels))) {
      await respond("You need the Manage Channels permission to post a ticket panel.");
      return;
    }
    if (!settings.ticket_category_id) {
      await respond("Run `/ticket setup` before posting a ticket panel.");
      return;
    }
    await interaction.reply({
      components: [buildTicketPanel()],
      flags: MessageFlags.IsComponentsV2,
    });
    return;
  }

  if (subcommand === "support") {
    if (!(await canManage(interaction, PermissionFlagsBits.ManageChannels))) {
      await respond("You need the Manage Channels permission to configure ticket support.");
      return;
    }
    const role = interaction.options.getRole("role");
    database.setTicketSetup(guildId, settings.ticket_category_id, role?.id ?? null);
    await respond(
      role ? `Ticket support role set to ${role.toString()}.` : "Ticket support role cleared.",
    );
    return;
  }

  if (subcommand === "close") {
    const ticket = database.getTicket(interaction.channelId);
    if (!ticket || ticket.guild_id !== guildId) {
      await respond("This channel is not a ticket.");
      return;
    }
    if (
      ticket.status !== "open" ||
      (ticket.opener_id !== interaction.user.id &&
        !(await canManage(interaction, PermissionFlagsBits.ManageChannels)))
    ) {
      await respond(
        ticket.status !== "open"
          ? "This ticket is already closed."
          : "Only the ticket creator or a member with Manage Channels can close it.",
      );
      return;
    }

    await interaction.channel.permissionOverwrites.edit(ticket.opener_id, {
      ViewChannel: true,
      SendMessages: false,
    });
    await interaction.channel.setName(`closed-${interaction.channel.name}`.slice(0, 100));
    database.closeTicket(interaction.channelId);
    await respond("Ticket closed.");
    return;
  }

  await interaction.deferReply({ ephemeral: true });
  const member = await guild.members.fetch(interaction.user.id);
  await createTicketForUser(guild, interaction.user, member, "report", (content) =>
    interaction.editReply({ content }),
  );
}

async function handleCommand(interaction) {
  if (!interaction.inGuild()) {
    await interaction.reply({ content: "Use this command in a server.", ephemeral: true });
    return;
  }

  if (interaction.commandName === "help") {
    await interaction.reply({
      content: [
        "`/monitoring channel` - choose the destination for monitoring forms",
        "`/ticket setup` - create or restore the ticket category",
        "`/ticket panel` - post the ticket panel in this channel",
        "`/ticket support` - set or clear the support role",
        "`/ticket open` and `/ticket close` - open or close a ticket",
        "`/sendmonitor` - send a monitoring form from the current ticket",
        "`/reportform` - post the report form in this channel",
      ].join("\n"),
      ephemeral: true,
    });
  } else if (interaction.commandName === "monitoring") {
    if (!(await canManage(interaction, PermissionFlagsBits.ManageChannels))) {
      await interaction.reply({
        content: "You need the Manage Channels permission to set the monitoring destination.",
        ephemeral: true,
      });
      return;
    }

    const channel = interaction.options.getChannel("channel", true);
    database.setMonitoringChannel(interaction.guildId, channel.id);
    await interaction.reply({
      content: `Monitoring forms will be sent to ${channel.toString()}.`,
      ephemeral: true,
    });
  } else if (interaction.commandName === "sendmonitor") {
    const ticket = database.getTicket(interaction.channelId);
    if (!ticket || ticket.guild_id !== interaction.guildId || ticket.status !== "open") {
      await interaction.reply({
        content: "Use `/sendmonitor` inside an open ticket.",
        ephemeral: true,
      });
      return;
    }

    const monitoringChannelId = database.getSettings(interaction.guildId)?.monitoring_channel_id;
    if (!monitoringChannelId) {
      await interaction.reply({
        content: "No monitoring destination is set. Ask an admin to run `/monitoring channel`.",
        ephemeral: true,
      });
      return;
    }

    const monitoringChannel = await interaction.guild.channels.fetch(monitoringChannelId).catch(() => null);
    if (!monitoringChannel || monitoringChannel.type !== ChannelType.GuildText) {
      await interaction.reply({
        content: "The monitoring destination is unavailable. Ask an admin to run `/monitoring channel` again.",
        ephemeral: true,
      });
      return;
    }

    const content = formatMonitoringForm({
      displayName: interaction.options.getString("display_name", true),
      dcUsername: interaction.options.getString("dc_username", true),
      itemName: interaction.options.getString("item_name", true),
      device: interaction.options.getString("device", true),
      brand: interaction.options.getString("brand", true),
      location: interaction.options.getString("location", true),
    });
    await monitoringChannel.send({ content, allowedMentions: { parse: [] } });
    await interaction.reply({
      content: `Monitoring form sent to ${monitoringChannel.toString()}.`,
      ephemeral: true,
    });
  } else if (interaction.commandName === "reportform") {
    await interaction.reply({
      content: formatPublicReportForm(),
      allowedMentions: { parse: [] },
    });
  } else if (interaction.commandName === "ticket") {
    await handleTicketCommand(interaction);
  }
}

client.on("interactionCreate", (interaction) => {
  let action;
  if (interaction.isButton() && interaction.customId === "ticket:agree") {
    action = (async () => {
      if (!interaction.inGuild()) {
        await interaction.reply({
          content: "This agreement can only be accepted in a server ticket.",
          ephemeral: true,
        });
        return;
      }

      const ticket = database.getTicket(interaction.channelId);
      if (!ticket || ticket.status !== "open" || ticket.opener_id !== interaction.user.id) {
        await interaction.reply({
          content: "Only the owner of an open ticket can accept this agreement.",
          ephemeral: true,
        });
        return;
      }

      await interaction.deferReply({ ephemeral: true });
      await interaction.channel.permissionOverwrites.edit(interaction.user.id, {
        SendMessages: true,
      });
      await interaction.message.edit({
        components: buildTicketHandlerComponents(),
      });
      await interaction.editReply("Agreement accepted. You can now chat in your ticket.");
    })();
  } else if (
    interaction.isButton() &&
    (interaction.customId === "ticket:handler:trudis" ||
      interaction.customId === "ticket:handler:giyu")
  ) {
    action = (async () => {
      if (!interaction.inGuild()) {
        await interaction.reply({
          content: "A handler can only be chosen in a server ticket.",
          ephemeral: true,
        });
        return;
      }

      const ticket = database.getTicket(interaction.channelId);
      if (!ticket || ticket.status !== "open" || ticket.opener_id !== interaction.user.id) {
        await interaction.reply({
          content: "Only the owner of an open ticket can choose its handler.",
          ephemeral: true,
        });
        return;
      }

      const handler = interaction.customId.slice("ticket:handler:".length);
      if (handler === "trudis") {
        await interaction.update({
          components: [buildTrudisPaymentRulesContainer()],
        });
        return;
      }

      if (handler === "giyu") {
        await interaction.update({
          components: [buildGiyuPaymentRulesContainer()],
        });
        return;
      }

      await interaction.update({
        components: buildTicketHandlerComponents(handler, true),
      });
    })();
  } else if (interaction.isChatInputCommand()) {
    action = handleCommand(interaction);
  } else if (
    interaction.isModalSubmit() &&
    (interaction.customId === "ticket:robux:order" ||
      interaction.customId === "ticket:gcreds:order" ||
      interaction.customId === "ticket:discord:order" ||
      interaction.customId === "ticket:prems:order")
  ) {
    action = (async () => {
      const ticketType = interaction.customId.split(":")[1];
      if (ticketType === "robux") {
        const order = {
          displayName: interaction.fields.getTextInputValue("display_name"),
          username: interaction.fields.getTextInputValue("username"),
          quantity: interaction.fields.getTextInputValue("quantity"),
          paymentMethod: interaction.fields.getTextInputValue("payment_method"),
        };
        const confirmationId = savePendingTicketOrder(interaction, ticketType, order);
        await interaction.reply(buildTicketConfirmation(order, confirmationId, ticketType));
      } else if (ticketType === "discord") {
        const order = {
          item: interaction.fields.getTextInputValue("item"),
          via: interaction.fields.getTextInputValue("via"),
          quantity: interaction.fields.getTextInputValue("quantity"),
          paymentMethod: interaction.fields.getTextInputValue("payment_method"),
        };
        const confirmationId = savePendingTicketOrder(interaction, ticketType, order);
        await interaction.reply(buildTicketConfirmation(order, confirmationId, ticketType));
      } else if (ticketType === "prems") {
        const order = {
          product: interaction.fields.getTextInputValue("product"),
          shSl: interaction.fields.getTextInputValue("sh_sl"),
          quantity: interaction.fields.getTextInputValue("quantity"),
          paymentMethod: interaction.fields.getTextInputValue("payment_method"),
        };
        const confirmationId = savePendingTicketOrder(interaction, ticketType, order);
        await interaction.reply(buildTicketConfirmation(order, confirmationId, ticketType));
      } else {
        const order = {
          game: interaction.fields.getTextInputValue("game"),
          ign: interaction.fields.getTextInputValue("ign"),
          userId: interaction.fields.getTextInputValue("user_id"),
          serverId: interaction.fields.getTextInputValue("server_id"),
          quantity: interaction.fields.getTextInputValue("quantity"),
        };
        const confirmationId = savePendingTicketOrder(interaction, ticketType, order);
        await interaction.reply(buildGcredsPaymentStep(order, confirmationId));
      }
    })();
  } else if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("ticket:gcreds:payment:")
  ) {
    action = (async () => {
      const confirmationId = interaction.customId.slice("ticket:gcreds:payment:".length);
      const pendingOrder = pendingTicketOrders.get(confirmationId);
      if (
        !pendingOrder ||
        pendingOrder.ticketType !== "gcreds" ||
        pendingOrder.userId !== interaction.user.id ||
        pendingOrder.guildId !== interaction.guildId
      ) {
        await interaction.reply({
          content: "This Gcreds form has expired or is not yours. Please start again.",
          ephemeral: true,
        });
        return;
      }

      pendingOrder.order.paymentMethod = interaction.fields.getTextInputValue("payment_method");
      await interaction.reply(
        buildTicketConfirmation(pendingOrder.order, confirmationId, pendingOrder.ticketType),
      );
    })();
  } else if (
    interaction.isButton() &&
    ticketTypes.some((ticketType) => interaction.customId === `ticket:${ticketType}`)
  ) {
    action = (async () => {
      if (!interaction.inGuild()) {
        await interaction.reply({
          content: "Tickets can only be opened in a server.",
          ephemeral: true,
        });
        return;
      }

      const ticketType = interaction.customId.slice("ticket:".length);
      if (ticketType === "robux") {
        await interaction.showModal(buildRobuxOrderModal());
        return;
      }
      if (ticketType === "gcreds") {
        await interaction.showModal(buildGcredsOrderModal());
        return;
      }
      if (ticketType === "discord") {
        await interaction.showModal(buildDiscordOrderModal());
        return;
      }
      if (ticketType === "prems") {
        await interaction.showModal(buildPremsOrderModal());
        return;
      }

      await interaction.deferReply({ ephemeral: true });
      const member = await interaction.guild.members.fetch(interaction.user.id);
      await createTicketForUser(
        interaction.guild,
        interaction.user,
        member,
        ticketType,
        (content) => interaction.editReply({ content }),
      );
    })();
  } else if (
    interaction.isButton() &&
    interaction.customId.startsWith("ticket:gcreds:payment:")
  ) {
    action = (async () => {
      const confirmationId = interaction.customId.slice("ticket:gcreds:payment:".length);
      const pendingOrder = pendingTicketOrders.get(confirmationId);
      if (
        !pendingOrder ||
        pendingOrder.ticketType !== "gcreds" ||
        pendingOrder.userId !== interaction.user.id ||
        pendingOrder.guildId !== interaction.guildId
      ) {
        await interaction.reply({
          content: "This Gcreds form has expired or is not yours. Please start again.",
          ephemeral: true,
        });
        return;
      }
      await interaction.showModal(buildGcredsPaymentModal(confirmationId));
    })();
  } else if (
    interaction.isButton() &&
    (interaction.customId.startsWith("ticket:confirm:") ||
      interaction.customId.startsWith("ticket:cancel:"))
  ) {
    action = (async () => {
      const [, actionName, confirmationId] = interaction.customId.split(":");
      const pendingOrder = pendingTicketOrders.get(confirmationId);
      if (
        !pendingOrder ||
        pendingOrder.userId !== interaction.user.id ||
        pendingOrder.guildId !== interaction.guildId
      ) {
        await interaction.reply({
          content: "This confirmation has expired or is not yours.",
          ephemeral: true,
        });
        return;
      }

      pendingTicketOrders.delete(confirmationId);
      clearTimeout(pendingOrder.expiryTimer);
      if (actionName === "cancel") {
        await interaction.update({
          content: `${pendingOrder.ticketType} ticket cancelled.`,
          components: [],
        });
        return;
      }

      await interaction.deferUpdate();
      const member = await interaction.guild.members.fetch(interaction.user.id);
      await createTicketForUser(
        interaction.guild,
        interaction.user,
        member,
        pendingOrder.ticketType,
        (content) => interaction.editReply({ content, components: [] }),
        pendingOrder.order,
      );
    })();
  } else {
    return;
  }

  action.catch((error) => {
    console.error(`Interaction failed in guild ${interaction.guildId ?? "unknown"}:`, error);
    if (interaction.deferred || interaction.replied) {
      interaction
        .editReply({
          content: "The command failed. Check the bot's permissions and configuration.",
          components: [],
        })
        .catch((replyError) => {
          console.error("Could not send interaction error reply:", replyError);
        });
    } else {
      interaction
        .reply({
          content: "The command failed. Check the bot's permissions and configuration.",
          ephemeral: true,
        })
        .catch((replyError) => {
          console.error("Could not send interaction error reply:", replyError);
        });
    }
  });
});

client.once("ready", () => {
  const guildId = process.env.DISCORD_GUILD_ID;
  const route = guildId
    ? Routes.applicationGuildCommands(client.user.id, guildId)
    : Routes.applicationCommands(client.user.id);
  const rest = new REST({ version: "10" }).setToken(token);

  rest.put(route, { body: commands }).then(
    () => {
      console.log(
        `Registered ${commands.length} slash commands ${guildId ? `in guild ${guildId}` : "globally"}.`,
      );
    },
    (error) => {
      console.error("Slash command registration failed:", error);
      process.exitCode = 1;
      client.destroy();
      database.close();
    },
  );

  console.log(`Logged in as ${client.user.tag}.`);
  console.log(`SQLite database: ${databasePath}`);
});

client.login(token).catch((error) => {
  console.error("Discord login failed:", error);
  process.exitCode = 1;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    client.destroy();
    database.close();
    process.exit(0);
  });
}
