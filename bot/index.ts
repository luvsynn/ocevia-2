import { Client, Events, GatewayIntentBits, MessageFlags, SlashCommandBuilder } from "discord.js"
const token = process.env.DISCORD_BOT_TOKEN,
  secret = process.env.BOT_SHARED_SECRET,
  base = process.env.OCEVIA_URL
if (!token || !secret || !base?.startsWith("https://"))
  throw Error("Configure Discord, shared secret and HTTPS origin.")
const client = new Client({ intents: [GatewayIntentBits.Guilds] })
const cmd = (name: string, description: string) =>
  new SlashCommandBuilder().setName(name).setDescription(description)
const commands = ["verify", "sync", "activity", "staff"].map((n) =>
  cmd(
    n,
    {
      verify: "Verify your linked Roblox account",
      sync: "Update mapped roles",
      activity: "Check weekly totals",
      staff: "Show your staff profile",
    }[n]!,
  ),
)
const ranking = ["promote", "demote"].map((n) =>
  cmd(n, "Change a Roblox group rank")
    .addStringOption((o) => o.setName("user").setDescription("Roblox user ID").setRequired(true))
    .addIntegerOption((o) =>
      o
        .setName("rank")
        .setDescription("Target rank number")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(254),
    ),
)
const all = [
  ...commands,
  ...ranking,
  cmd("warn", "Record a staff warning")
    .addStringOption((o) => o.setName("user").setDescription("Roblox user ID").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason").setRequired(true)),
  cmd("shift", "Manage shifts").addStringOption((o) =>
    o
      .setName("action")
      .setDescription("Clock in or out")
      .setRequired(true)
      .addChoices({ name: "Start", value: "start" }, { name: "End", value: "end" }),
  ),
  cmd("session", "Host a session")
    .addSubcommand((s) =>
      s
        .setName("schedule")
        .setDescription("Schedule an event")
        .addStringOption((o) => o.setName("title").setDescription("Title").setRequired(true))
        .addStringOption((o) =>
          o
            .setName("time")
            .setDescription("ISO date and time, e.g. 2027-03-10T18:00Z")
            .setRequired(true),
        ),
    )
    .addSubcommand((s) =>
      s
        .setName("attendance")
        .setDescription("Confirm attendance as host")
        .addStringOption((o) =>
          o.setName("id").setDescription("Session ID from dashboard").setRequired(true),
        )
        .addStringOption((o) =>
          o.setName("attendees").setDescription("Comma-separated Roblox IDs").setRequired(true),
        ),
    ),
]
async function call(payload: object) {
  const response = await fetch(base + "/api/ocean", {
    method: "POST",
    headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45000),
  })
  const result = await response.json()
  if ("cursor" in payload && !response.ok) throw Error("Sync failed")
  return result.error || result.message
}
client.once(Events.ClientReady, async (c) => {
  await c.application.commands.set(all.map((x) => x.toJSON()))
  console.log("Ocevia commands ready")
  let cursor = ""
  async function sync() {
    try {
      cursor = (await call({ action: "background", cursor })) || ""
    } catch {
      console.warn("Scheduled sync unavailable.")
      cursor = ""
    }
    setTimeout(sync, cursor ? 15000 : 300000)
  }
  void sync()
})
client.on(Events.InteractionCreate, async (i) => {
  if (!i.isChatInputCommand() || !i.guildId) return
  await i.deferReply({ flags: MessageFlags.Ephemeral })
  const n = i.commandName,
    o = i.options
  const action =
    {
      activity: "read",
      staff: "read",
      warn: "case",
      promote: "rank",
      demote: "rank",
      session: o.getSubcommand(false),
    }[n] || n
  try {
    const message = await call({
      guild: i.guildId,
      discord: i.user.id,
      action,
      direction: n,
      rank: o.getInteger("rank"),
      user: o.getString("user"),
      type: "Warning",
      reason: o.getString("reason"),
      start: o.getString("action") === "start",
      title: o.getString("title"),
      time: Date.parse(o.getString("time") || ""),
      id: o.getString("id"),
      attendees: o
        .getString("attendees")
        ?.split(",")
        .map((x) => x.trim()),
    })
    await i.editReply({ content: message, allowedMentions: { parse: [] } })
  } catch {
    await i.editReply("Ocevia did not confirm this request. Check the workspace before retrying.")
  }
})
void client.login(token)
