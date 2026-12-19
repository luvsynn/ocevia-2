# Ocevia launch guide

## What works without credentials

Run the website with Node 22 or later. The public site and /demo do not require secrets. The demo uses the same local rules for shifts, attendance, roles, reviews and moderation as the web API. It simulates ranking. File uploads, Discord and Roblox calls require a connected workspace.

## Connect a test environment

1. Use a separate Supabase test project. Apply [the migration](../supabase/migrations/202612190001_ocevia.sql) once in the SQL editor. Check the private ocevia-evidence bucket and row level security on each ocevia_ table. No browser database credentials are needed.
2. Copy [.env.example](../.env.example) to .env.local for local development or configure the Vercel preview environment. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server. Generate independent random values of at least 32 bytes for AUTH_SECRET and BOT_SHARED_SECRET. Do not use a NEXT_PUBLIC prefix.
3. Set OAUTH_BASE_URL to the exact origin without a trailing slash. Register /api/auth/roblox/callback and /api/auth/discord/callback under that origin in the respective OAuth apps. Set both client IDs and secrets. Roblox login uses openid and profile. Discord uses identify. Approval of sign-in alone does not grant ranking access.
4. Set ADMIN_DISCORD_IDS to the platform owner's Discord user ID first. Additional comma-separated IDs are also trusted administrators. Only the first ID can grant or revoke database administrators in /admin/platform. Remove environment grants in Vercel. A Discord guild role alone never grants platform access.
5. Keep KV_REST_API_URL and KV_REST_API_TOKEN for the existing team directory, announcements and original admin logs. DISCORD_GUILD_ID is the internal server used for team lookups. The customer workspace server ID is stored separately. Test /admin before switching from any previous Discord-based access rule.
6. Add the web repository root to Vercel using the Next.js preset. Build with npm run build. Keep the preview separate from production. Test all callbacks on a stable origin.

## Workspace trial

Sign in as a group owner at /login, connect a group in /workspaces, then map Roblox rank numbers under Settings. Run Sync staff from Staff. Test an ordinary member, a mapped staff account and a second unrelated group. A user without a mapped staff role may apply and review their own submissions. If ownership changes, the workspace closes until ownership can be reconciled.

Use /admin/platform to grant Harbor or Open Sea with an optional UTC expiration. Shore is free. The planned prices are 499 and 999 Robux per month. Purchasing and recurring charges are disabled. Confirm a permitted payment model before introducing checkout. Expiration and downgrade preserve saved records. Recheck role assignments manually after disconnecting a server or removing a role mapping.

The admin inbox receives signed-in contact, feedback and platform appeal submissions. It does not send email. The team and announcement controls remain at /admin.

## Discord on Fly.io

Use a dedicated Discord application. The worker registers its command list globally on startup, replacing existing commands for that application. Set the same DISCORD_BOT_TOKEN and BOT_SHARED_SECRET on Vercel and Fly.io. Set OCEVIA_URL on Fly.io to the HTTPS origin of the web app. Never give the worker the Supabase service key.

Create the Fly app and set its secrets, then run `fly deploy --app YOUR_APP --config bot/fly.toml` from the repository root. Run one worker. The worker does not expose an HTTP service. Verify the startup log and the commands in a test guild. The existing internal team lookup may require Server Members Intent.

Link the Discord owner account from the workspace picker. In Integrations, invite the bot, save the Discord server ID and optional announcement channel ID. This implementation requires the same linked account to own the Discord server and the Roblox group. Place the bot role above the non-administrative roles it manages. Use dedicated roles. Enter role IDs in Settings. Check /verify, /sync, /shift, /activity, /staff, /session, /warn, /promote and /demote. Use a session ID from the dashboard and comma-separated Roblox IDs for attendance. Background sync processes small batches. Recheck Discord roles if a user unlinks, a server disconnects or permissions change.

## Roblox ranking

Group lookup uses Roblox group endpoints. Hidden membership, missing permissions and rate limits can prevent lookup. Ranking uses a separate, server-side Open Cloud credential restricted to the test group. Use ROBLOX_GROUP_KEY_ followed by the numeric group ID in Vercel. Do not put this credential in a game or browser. Confirm the membership filter, role update and permissions against a disposable test role after approval. A failed or interrupted external write can require reconciliation. Check Roblox and the administrative audit before retrying.

Only in-game ranking needs [the server script](../roblox/Ocevia.server.luau). Set the group ID and HTTPS endpoint. In Integrations generate a game key, then store it as OCEVIA_RANK_KEY in the experience's secrets store restricted to that exact domain. Enable HTTP requests. Install the script under ServerScriptService with TextChatService enabled. Test /rank ROBLOX_USER_ID RANK_NUMBER. The actor must have signed into Ocevia, have ranking permission and outrank both the target and new rank. Rotate the game key if exposed. Game operators with access to the server secret are trusted to identify the caller.

## Release checks and limits

- Run npm test, npm run lint and npm run build. Open /demo on a phone and desktop. Verify the production sign-in redirects separately.
- Check two real groups for isolation. Confirm the wrong owner cannot create a workspace. Test staff role removal and concurrent edits. Verify a shift spanning Monday midnight UTC, host confirmation, private evidence, appeal reversal and a graded application.
- Check all tiers and disabled features. Verify actual Discord delivery and role changes as well as Roblox ranking on each surface before enabling them for customers.
- Workspace records are versioned JSONB snapshots in Postgres. This simplifies conflict detection for small teams. Edits that collide require a refresh. Split long histories into paginated tables before heavy usage. Platform lists currently use the project's API row limit. Test data retention and purge orphaned evidence before launch.
- Moderation demotions are records. Use Ranking to change a live Roblox rank. Suspension and termination restrict Ocevia staff access. They do not remove Roblox members. Automatic enforcement currently supports a strike threshold for suspension.
- Set a retention policy for staff records, applications and private evidence. Review existing legal text, sample storefronts and support commitments before public launch. The public status page has no live monitoring feed.
- Back up Supabase and Redis before deployment. If checks fail, stop the worker, revert Vercel to the preceding release and leave the additive tables intact. Reconcile external role changes separately. Never drop customer data to roll back a web deployment.
