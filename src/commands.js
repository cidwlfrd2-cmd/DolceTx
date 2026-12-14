const { ChannelType, SlashCommandBuilder } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show the bot's commands"),
  new SlashCommandBuilder()
    .setName("monitoring")
    .setDescription("Choose where monitoring forms are sent")
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("Destination for /sendmonitor submissions")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true),
    ),
  new SlashCommandBuilder()
    .setName("sendmonitor")
    .setDescription("Send a monitoring form from the current ticket")
    .addStringOption((option) =>
      option
        .setName("display_name")
        .setDescription("Display name")
        .setMaxLength(100)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("dc_username")
        .setDescription("Discord username")
        .setMaxLength(100)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("item_name")
        .setDescription("Item name")
        .setMaxLength(100)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option.setName("device").setDescription("Device").setMaxLength(100).setRequired(true),
    )
    .addStringOption((option) =>
      option.setName("brand").setDescription("Brand").setMaxLength(100).setRequired(true),
    )
    .addStringOption((option) =>
      option.setName("location").setDescription("Location").setMaxLength(100).setRequired(true),
    ),
  new SlashCommandBuilder()
    .setName("reportform")
    .setDescription("Post the report form in this channel"),
  new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Configure and manage support tickets")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("setup")
        .setDescription("Choose the category where tickets are created")
        .addChannelOption((option) =>
          option
            .setName("category")
            .setDescription("Category where new tickets will be created")
            .addChannelTypes(ChannelType.GuildCategory)
            .setRequired(true),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("panel").setDescription("Post the Components V2 ticket panel here"),
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("support")
        .setDescription("Set or clear the ticket support role")
        .addRoleOption((option) =>
          option.setName("role").setDescription("Support role; omit to clear it"),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("open").setDescription("Open a private support ticket"),
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("close").setDescription("Close this ticket"),
    ),
].map((command) => command.toJSON());

module.exports = { commands };
