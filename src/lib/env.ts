const e = process.env
export const isProd = e.NODE_ENV === "production"

export const env = {
  authSecret: () => e.AUTH_SECRET ?? "",
  clientId: () => e.DISCORD_CLIENT_ID ?? "",
  clientSecret: () => e.DISCORD_CLIENT_SECRET ?? "",
  guildId: () => e.DISCORD_GUILD_ID ?? "",
  botToken: () => e.DISCORD_BOT_TOKEN ?? "",
  adminIds: () => (e.ADMIN_DISCORD_IDS ?? "").split(",").map(s => s.trim()).filter(Boolean),
  discordApi: () => e.DISCORD_API_BASE ?? "https://discord.com/api/v10",
  discordAuthorize: () => e.DISCORD_AUTHORIZE_URL ?? "https://discord.com/oauth2/authorize",
  discordCdn: () => e.DISCORD_CDN_BASE ?? "https://cdn.discordapp.com",
  robloxUsers: () => e.ROBLOX_USERS_BASE ?? "https://users.roblox.com",
  robloxThumbs: () => e.ROBLOX_THUMBS_BASE ?? "https://thumbnails.roblox.com",
  robloxClientId: () => e.ROBLOX_CLIENT_ID ?? "",
  robloxClientSecret: () => e.ROBLOX_CLIENT_SECRET ?? "",
  robloxOauth: () => e.ROBLOX_OAUTH_BASE ?? "https://apis.roblox.com/oauth/v1",
  oauthBase: () => e.OAUTH_BASE_URL ?? "",
  kvUrl: () => e.KV_REST_API_URL ?? e.UPSTASH_REDIS_REST_URL ?? "",
  kvToken: () => e.KV_REST_API_TOKEN ?? e.UPSTASH_REDIS_REST_TOKEN ?? "",
  fileStore: () => e.ALLOW_FILE_STORE === "1" || !isProd,
}

export const loginConfigured = () => !!(env.clientId() && env.clientSecret() && env.authSecret().length >= 32)
export const adminRuleConfigured = () => !!env.adminIds().length

export const robloxLoginConfigured = () => !!(env.robloxClientId() && env.robloxClientSecret() && env.authSecret().length >= 32)
