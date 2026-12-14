# Persistent Discord Bot

A Discord bot with private support tickets. Server settings and ticket records are stored in SQLite.

## Run locally

1. Use Node.js 20 or newer.
2. Copy `.env.example` to `.env` and set `DISCORD_TOKEN` to your bot token.
3. Invite the bot with both the `bot` and `applications.commands` scopes and permissions to view/send messages, manage channels, and use external emojis.
4. Run `npm install`, then `npm start`.

The local database defaults to `./data/bot.sqlite`. Set `DATABASE_PATH` to change it.
Set `DISCORD_GUILD_ID` to your server ID for immediate command registration while testing; without it, commands are registered globally and can take time to appear.

## Deploy on Railway

1. Deploy this repository as a Railway service.
2. Add a Railway Volume to the service and set its mount path to `/data`.
3. In the service variables, set `DISCORD_TOKEN` to the bot token and `DATABASE_PATH` to `/data/bot.sqlite`.
4. Ensure the bot was invited with the `applications.commands` scope. Set `DISCORD_GUILD_ID` to register commands immediately in one server, or leave it unset for global registration.

The volume is essential: Railway's container filesystem is replaced during redeploys. Keeping the SQLite database under `/data` on the mounted volume preserves settings and ticket records when the bot is updated. Do not remove or replace that volume if the data should be retained.

## Slash commands

Commands are registered automatically when the bot starts. The old message prefix is no longer used.

- `/help` — show commands
- `/monitoring channel` — choose where `/sendmonitor` submissions are sent (Manage Channels)
- `/ticket setup category` — choose the category where tickets are created (Manage Channels)
- `/ticket panel` — post the Components V2 ticket panel with five buttons in the current channel (Manage Channels)
- `/ticket support` — set the optional support role; omit the role to clear it
- `/ticket open` and `/ticket close` — open or close a ticket; members may have multiple open tickets
- `/sendmonitor` — submit the monitoring form from an open ticket to `#monitoring`
- `/reportform` — post the report form in the current channel

Run `/ticket setup` and select the category where tickets should be created, then run `/ticket panel` in the channel where you want the panel. The selected category is preferred for new tickets; if it reaches Discord's 50-channel limit, the bot creates and uses overflow categories. The panel is a Components V2 container with one row of five buttons: `robux`, `gcreds`, `discord`, `prems`, or `report`. The `report` button opens a ticket and automatically posts a form for reporting an item issue.

Use `/reportform` to post the styled report template. It reminds members not to share passwords in Discord.

Run `/monitoring channel` and select the text channel that should receive monitoring form submissions.

The `robux` button opens a form for display name, username, quantity, and payment method. The `gcreds` button collects game, IGN, user ID, server ID, and quantity, then asks for the payment method in a second modal because Discord limits each modal to five fields. The `discord` button collects the shop item, delivery method (link, login, or giftbadge), quantity, and payment method. The `prems` button collects the product, `sh/sl profile` or `sh/sl acc`, quantity, and payment method. For these order types, the member receives a private confirmation that remains usable until confirmed or cancelled, or until the bot restarts. Confirmation creates the private ticket and posts the order details as a regular text message.

Robux, Gcreds, Discord, and Prems tickets post the order details first, followed by the terms in a neutral Components V2 container. The ticket owner cannot send messages until they click **I Agree**; support members retain their normal ticket permissions. After agreeing, the owner can select `trudis` or `giyu`; the selection is recorded in the ticket without mentioning or changing access for either person. Either choice displays that handler’s payment rules and receipt image, and the owner can still use the buttons to switch handlers.

When the selected ticket category reaches Discord's 50-channel limit, the bot creates another `Tickets N` category and saves it for future tickets. Overflow categories are tracked in the persistent database.

The bot needs permission to view/send messages, manage channels, and use external emojis. The external-emoji permission is required for emojis hosted by another server.

## Test

Run `npm test` to verify that settings and ticket records survive closing and reopening the database.
