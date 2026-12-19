// Every word, link, number and image on the home page, nav and footer lives here,
// followed by the content for every other page (see `pages` at the bottom).

const L = (label: string, href: string) => ({ label, href })

export const site = {
  name: "Ocevia",
  url: "https://ocevia.cc",
  logo: "/ocevia.png",
  meta: {
    title: "Ocevia · A home for your Roblox community",
    description: "Ranks, activity, sessions and moderation for your Roblox community, all in Ocevia.",
  },

  nav: {
    login: L("Log in", "/login"),
    signup: L("Get started", "/signup"),
    social: L("Discord", "/contact"), // replace with your Discord invite URL
    items: [
      {
        label: "Product",
        links: [
          { title: "Workspaces", description: "Staff, roles and permissions", href: "/product/workspaces", icon: "users" },
          { title: "Activity", description: "Shift tracking and weekly goals", href: "/product/activity", icon: "activity" },
          { title: "Sessions", description: "Schedule training and confirm attendance", href: "/product/sessions", icon: "calendar" },
          { title: "Moderation", description: "Manage cases and appeals", href: "/product/moderation", icon: "shield" },
          { title: "Discord bot", description: "Verification and role sync", href: "/product/discord-bot", icon: "message" },
          { title: "Applications", description: "Build forms and review applicants", href: "/product/applications", icon: "clipboard" },
          { title: "Ranking", description: "Change ranks from the web, Discord or in game", href: "/product/ranking", icon: "trophy" },
          { title: "Selling", description: "Open a shop on Ocevia", href: "/product/selling", icon: "store" },
        ],
      },
      {
        label: "Explore",
        links: [
          { title: "Marketplace", description: "Assets and systems for your game", href: "/marketplace", icon: "gift" },
          { title: "Shops", description: "Browse creator storefronts", href: "/shops", icon: "store" },
          { title: "Discovery", description: "Find communities to join", href: "/discovery", icon: "globe" },
          { title: "Reviews", description: "Feedback from community owners", href: "/reviews", icon: "star" },
        ],
      },
      {
        label: "Company",
        links: [
          { title: "Team", description: "Who builds Ocevia", href: "/team", icon: "users" },
          { title: "Careers", description: "Build it with us", href: "/careers", icon: "briefcase" },
          { title: "Communities", description: "Groups that call Ocevia home", href: "/communities", icon: "home" },
          { title: "Feedback", description: "Tell us what to build", href: "/feedback", icon: "message" },
          { title: "Support Ocevia", description: "Help fund development", href: "/support", icon: "heart" },
          { title: "Docs", description: "Setup guides", href: "/docs", icon: "book" },
        ],
      },
      { label: "Pricing", href: "/pricing" },
    ],
  },

  hero: {
    badge: "Built for Roblox communities",
    title: "Your community",
    highlight: "has a home.",
    description: "Ocevia keeps your staff, ranks, sessions and moderation together, so you can spend less time managing and more time building.",
    primary: L("Make it home", "/signup"),
    secondary: L("Look around", "/product/workspaces"),
    note: "Free plan available.",
  },

  marquee: {
    label: "Communities at home on Ocevia",
    secondsPerLoop: 40,
    items: ["2.5K", "1.2K", "860", "540", "320", "275"].map((n, i) => ({
      name: "Ocevia", members: `${n} members`, image: `/placeholders/avatar-${i + 1}.svg`,
    })),
  },

  stats: {
    title: "The tide so far",
    items: [
      { value: "00.0M", label: "Game visits tracked" },
      { value: "000K", label: "Members verified" },
      { value: "00K", label: "Accounts" },
      { value: "0,000", label: "Communities" },
      { value: "00K", label: "Sessions hosted" },
    ],
  },

  showcase: {
    eyebrow: "Inside Ocevia",
    title: "See the whole community at a glance.",
    description: "Who's on, who needs help and what's next, without digging through five different tools.",
    image: { src: "/placeholders/product.svg", alt: "Ocevia dashboard preview", width: 1200, height: 900 },
    callouts: [
      { icon: "users", title: "Know your people", description: "Every member's rank, activity and history on one profile." },
      { icon: "shield", title: "Handle it together", description: "Staff see the same cases and notes, so nothing gets handled twice." },
      { icon: "history", title: "Keep the record", description: "Changes are logged with who made them and when." },
    ],
  },

  features: {
    eyebrow: "What's inside",
    title: "A room for every part of the job.",
    cta: L("See what each plan includes", "/pricing"),
    items: [
      { icon: "activity", title: "Activity", description: "Set what a good week looks like and see who's hitting it.", href: "/product/activity" },
      { icon: "calendar", title: "Sessions", description: "One calendar for shifts, trainings and events.", href: "/product/sessions" },
      { icon: "trophy", title: "Ranking", description: "Promotions that happen as soon as they're earned or bought.", href: "/product/ranking" },
      { icon: "shield", title: "Moderation", description: "Warnings, bans and appeals that stay attached to the right player.", href: "/product/moderation" },
      { icon: "message", title: "Discord bot", description: "Verify members and keep Discord roles in step with Roblox.", href: "/product/discord-bot" },
      { icon: "clipboard", title: "Applications", description: "Take applications in-game and review them on the web.", href: "/product/applications" },
    ],
  },

  cta: {
    title: "Come on in.",
    description: "Set up your workspace, invite your staff and give your community somewhere to belong.",
    primary: L("Create your workspace", "/signup"),
    secondary: L("Talk to us", "/contact"),
  },

  footer: {
    tagline: "A home for Roblox communities.",
    status: L("System status", "/status"),
    columns: [
      { title: "Product", links: [L("Workspaces", "/product/workspaces"), L("Activity", "/product/activity"), L("Sessions", "/product/sessions"), L("Moderation", "/product/moderation"), L("Discord bot", "/product/discord-bot"), L("Applications", "/product/applications"), L("Ranking", "/product/ranking"), L("Selling", "/product/selling")] },
      { title: "Explore", links: [L("Pricing", "/pricing"), L("Marketplace", "/marketplace"), L("Shops", "/shops"), L("Discovery", "/discovery"), L("Reviews", "/reviews")] },
      { title: "Company", links: [L("Team", "/team"), L("Careers", "/careers"), L("Communities", "/communities"), L("Feedback", "/feedback"), L("Support Ocevia", "/support")] },
      { title: "Resources", links: [L("Docs", "/docs"), L("Developer API", "/developers"), L("Status", "/status"), L("Contact", "/contact")] },
      { title: "Legal", links: [L("Terms of Service", "/terms"), L("Privacy Policy", "/privacy"), L("Seller Terms", "/seller-terms"), L("Appeals", "/appeals")] },
    ],
    copyright: "© 2026 Ocevia. All rights reserved.",
    disclaimer: "Not affiliated with Roblox Corporation.",
  },

  notFound: { code: "404", title: "You've drifted a little far.", description: "This page doesn't exist. Let's get you back home.", cta: L("Back to home", "/") },
  formNotice: "This form isn't connected yet, so nothing was sent.",
}

type Card = { title: string; description: string; meta?: string; href?: string }
type Field = { label: string; type: "text" | "email" | "password" | "textarea" }
export type PageData = { title: string; description: string; eyebrow: string } & (
  | { kind: "cards"; cards: Card[]; search?: boolean; note?: string }
  | { kind: "prose"; sections: { heading: string; body: string }[]; note?: string }
  | { kind: "form"; fields: Field[]; submit: string; links?: { label: string; href: string }[] }
  | { kind: "pricing"; plans: { name: string; price: string; description: string; features: string[]; featured?: boolean }[] }
)

const c = (title: string, description: string, meta?: string, href?: string): Card => ({ title, description, meta, href })
const s = (heading: string, body: string) => ({ heading, body })
const product = (title: string, description: string, cards: Card[]): PageData => ({ kind: "cards", eyebrow: "Product", title, description, cards })
const legal = (title: string, sections: [string, string][]): PageData => ({
  kind: "prose", eyebrow: "Legal", title, description: "Draft. Last updated December 16, 2026.",
  note: "This is placeholder text. Replace it with terms reviewed for your business before launch.",
  sections: sections.map(([h, b]) => s(h, b)),
})
const doc = (title: string, description: string, sections: [string, string][]): PageData => ({
  kind: "prose", eyebrow: "Docs", title, description, sections: sections.map(([h, b]) => s(h, b)),
})
const name: Field = { label: "Name", type: "text" }
const email: Field = { label: "Email", type: "email" }
const pw: Field = { label: "Password", type: "password" }

// One entry per page. The key is the URL. Add an entry and the page exists.
export const pages: Record<string, PageData> = {
  "product/workspaces": product("One place for your whole staff", "Bring your group, your team and their permissions together.", [c("Roles", "Decide what each rank of staff can see and do."), c("Rank mappings", "Give each staff role specific permissions."), c("Audit history", "Look back at who changed what.")]),
  "product/activity": product("Know who's showing up", "Track shifts and set goals that fit your community.", [c("Weekly goals", "Set minute targets per role."), c("Leaderboards", "Recognize your most active staff."), c("Attendance", "Hosts confirm who joined each session.")]),
  "product/sessions": product("Plan it once", "Shifts, trainings, interviews and events on one calendar.", [c("Hosts", "Authorized staff schedule sessions."), c("Announcements", "Post sessions in a Discord channel."), c("Attendance", "Record who came and who hosted.")]),
  "product/moderation": product("Fair, visible moderation", "Give staff the tools to act and members a way to be heard.", [c("Cases", "Every warning and suspension with its context."), c("Suspensions", "Pause access to staff tools."), c("Appeals", "Review appeals and lift actions that were wrong.")]),
  "product/discord-bot": product("Roblox and Discord, in step", "Verify members and keep roles correct without doing it by hand.", [c("Verification", "Link a Discord member to their Roblox account."), c("Role binds", "Map group ranks to Discord roles."), c("Commands", "Run common staff tasks from Discord.")]),
  "product/applications": product("Recruit where your players are", "Take applications online and review them in Ocevia.", [c("Custom questions", "Build the form your team needs."), c("Scoring", "Grade answers against your criteria."), c("Review queue", "Decide who moves forward.")]),
  "product/ranking": product("Promotions without the wait", "Change ranks from the dashboard, Discord or an optional game script.", [c("Rank limits", "Keep changes below the acting staff member’s rank."), c("Connected tools", "Use shared permissions across all three platforms."), c("History", "See every promotion and its source.")]),
  "product/selling": product("Open your shop", "Sell your systems, models and assets to other communities.", [c("Storefront", "A page for everything you make."), c("Listings", "Add files, images and pricing."), c("Orders", "Keep track of sales and buyers.")]),

  pricing: { kind: "pricing", eyebrow: "Pricing", title: "Start free. Grow when you're ready.", description: "Planned monthly prices in Robux. Premium plans are currently activated by Ocevia staff.", plans: [
    { name: "Shore", price: "Free", description: "For new communities.", features: ["Staff directory and custom roles", "Activity tracking", "Sessions calendar", "Discord verification"] },
    { name: "Harbor", price: "499 R$", description: "For growing staff teams.", featured: true, features: ["Everything in Shore", "Moderation and appeals", "Applications", "Weekly quotas and analytics", "Discord role sync"] },
    { name: "Open Sea", price: "999 R$", description: "For large communities.", features: ["Everything in Harbor", "Web, Discord and game ranking", "Automatic punishments", "Priority support"] },
  ]},

  marketplace: { kind: "cards", eyebrow: "Explore", title: "Marketplace", description: "Systems, models and assets for your experience.", search: true, note: "Preview listings only. Purchases are unavailable.", cards: [c("Ocevia Training Center", "Sample game template.", "Games"), c("Ocevia Staff UI", "Sample interface kit.", "Interface"), c("Ocevia Cafe Kit", "Sample building pack.", "Models"), c("Ocevia Queue System", "Sample script.", "Scripts"), c("Ocevia Uniform Pack", "Sample clothing set.", "Clothing"), c("Ocevia Logo Pack", "Sample graphics.", "Graphics")] },
  shops: { kind: "cards", eyebrow: "Explore", title: "Shops", description: "Storefronts from creators on Ocevia.", search: true, note: "Example storefronts.", cards: [c("Ocevia", "Sample storefront.", "6 listings", "/marketplace"), c("Ocevia", "Sample storefront.", "4 listings", "/marketplace"), c("Ocevia", "Sample storefront.", "2 listings", "/marketplace")] },
  discovery: { kind: "cards", eyebrow: "Explore", title: "Find your people", description: "Browse Roblox communities that run on Ocevia.", search: true, note: "Example communities.", cards: [c("Ocevia", "Sample cafe community.", "2.5K members"), c("Ocevia", "Sample airline community.", "1.2K members"), c("Ocevia", "Sample retail community.", "860 members"), c("Ocevia", "Sample hotel community.", "540 members"), c("Ocevia", "Sample roleplay community.", "320 members"), c("Ocevia", "Sample training community.", "275 members")] },
  reviews: { kind: "cards", eyebrow: "Explore", title: "In their words", description: "What community owners say about Ocevia.", note: "No published reviews yet.", cards: [c("Share your experience", "Tell us about your community.",undefined,"/feedback")] },

  team: { kind: "cards", eyebrow: "Company", title: "The crew", description: "The people who build and look after Ocevia.", cards: [c("Your name", "Add a short bio.", "Founder"), c("Teammate", "Add a short bio.", "Development"), c("Teammate", "Add a short bio.", "Support")] },
  careers: { kind: "cards", eyebrow: "Company", title: "Build Ocevia with us", description: "Example roles. Contact us to ask about openings.", cards: [c("Developer", "Help build the platform.", "Remote", "/contact"), c("Designer", "Shape how Ocevia looks and feels.", "Remote", "/contact"), c("Community support", "Help owners get set up.", "Remote", "/contact")] },
  communities: { kind: "cards", eyebrow: "Company", title: "At home on Ocevia", description: "Groups that run their community here.", note: "Example groups.", cards: [c("Ocevia", "Sample community.", "2.5K members", "/discovery"), c("Ocevia", "Sample community.", "1.2K members", "/discovery"), c("Ocevia", "Sample community.", "860 members", "/discovery")] },
  feedback: { kind: "form", eyebrow: "Company", title: "What should we build next?", description: "Ideas, bugs and small annoyances are all welcome.", fields: [name, email, { label: "Your idea", type: "textarea" }], submit: "Send feedback" },
  support: { kind: "cards", eyebrow: "Company", title: "Support Ocevia", description: "A few ways to help us keep going.", cards: [c("Upgrade your plan", "Paid plans fund development.", undefined, "/pricing"), c("Share an idea", "Tell us what would make Ocevia better.", undefined, "/feedback"), c("Get in touch", "Sponsorships and partnerships.", undefined, "/contact")] },

  docs: { kind: "cards", eyebrow: "Docs", title: "How can we help?", description: "Short guides for setting up your community.", search: true, cards: [c("Getting started", "Create a workspace and connect your group.", undefined, "/docs/getting-started"), c("Inviting your staff", "Add people and give them roles.", undefined, "/docs/staff"), c("Setting up Discord", "Verification and role binds.", undefined, "/docs/discord"), c("Activity tracking", "Clock in and set goals.", undefined, "/docs/activity")] },
  "docs/getting-started": doc("Getting started", "From sign-up to a working workspace.", [["1. Create an account", "Sign in with Roblox."], ["2. Create a workspace", "Choose a group you own."], ["3. Connect your group", "Link the Roblox group you manage so Ocevia can read its ranks."]]),
  "docs/staff": doc("Inviting your staff", "Get your team in with the right access.", [["Create roles", "Start with the roles you already use, such as Moderator or Trainer."], ["Invite people", "Map ranks and run Sync staff in your directory."], ["Review access", "Check what each role can do before giving it to more people."]]),
  "docs/discord": doc("Setting up Discord", "Keep Discord roles matched to Roblox ranks.", [["Add the bot", "Invite the Ocevia bot to your server."], ["Bind roles", "Pick which Discord role belongs to each group rank."], ["Verify members", "Members link their Roblox account and receive their roles."]]),
  "docs/activity": doc("Activity tracking", "Measure shifts against goals you set.", [["Start a shift", "Clock in from Ocevia or Discord."], ["Set goals", "Choose weekly minutes per role."], ["Review the week", "See who met their weekly goal."]]),
  developers: doc("Developer API", "Build your own tools on top of Ocevia.", [["Status", "API documentation will be published here."], ["Authentication", "Describe how developers get and use an API key."], ["Endpoints", "List the available endpoints, parameters and rate limits."]]),
  status: { kind: "cards", eyebrow: "Resources", title: "System status", description: "Current state of Ocevia services.", note: "Live monitoring is not connected yet.", cards: [c("Website", "Status not reported", "—"), c("Dashboard", "Status not reported", "—"), c("Discord bot", "Status not reported", "—"), c("API", "Status not reported", "—")] },
  contact: { kind: "form", eyebrow: "Resources", title: "Say hello", description: "Questions, partnerships or help getting set up.", fields: [name, email, { label: "Message", type: "textarea" }], submit: "Send message" },

  terms: legal("Terms of Service", [["Using Ocevia", "Describe who may use the service and on what conditions."], ["Accounts", "Describe account responsibilities and security."], ["Acceptable use", "Describe prohibited behavior, including breaking the Roblox Terms of Use."], ["Termination", "Describe when access may be suspended or ended."]]),
  privacy: legal("Privacy Policy", [["What we collect", "List account, Roblox, Discord and usage data you collect."], ["How we use it", "Explain each purpose."], ["Younger users", "Many Roblox users are minors. Explain your age rules and how you comply with laws such as COPPA."], ["Your choices", "Explain how people access or delete their data."]]),
  "seller-terms": legal("Seller Terms", [["Listings", "Describe what may be sold and who owns it."], ["Payments", "Describe fees, payouts and refunds."], ["Removal", "Describe when a listing or shop may be removed."]]),
  appeals: { kind: "form", eyebrow: "Legal", title: "Submit an appeal", description: "Think an action on your account was a mistake? Tell us what happened.", fields: [{ label: "Roblox username", type: "text" }, email, { label: "What happened?", type: "textarea" }], submit: "Submit appeal" },

  login: { kind: "form", eyebrow: "Account", title: "Welcome home", description: "Log in to your Ocevia workspace.", fields: [email, pw], submit: "Log in", links: [L("Forgot your password?", "/forgot-password"), L("New here? Create an account", "/signup")] },
  signup: { kind: "form", eyebrow: "Account", title: "Make yourself at home", description: "Create your Ocevia account.", fields: [name, email, pw], submit: "Create account", links: [L("Already have an account? Log in", "/login")] },
  "forgot-password": { kind: "form", eyebrow: "Account", title: "Reset your password", description: "Enter the email you signed up with.", fields: [email], submit: "Send reset link", links: [L("Back to log in", "/login")] },
}
