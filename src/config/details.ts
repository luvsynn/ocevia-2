// Extra copy for the home page and the product pages. Edit freely.
// This describes what the product is meant to do. Make sure it matches what you actually ship.

export type Faq = { q: string; a: string }

export const home = {
  steps: {
    eyebrow: "How it works",
    title: "From empty workspace to running community.",
    description: "Most communities are set up in one sitting. Here is what that looks like.",
    items: [
      { title: "Create your workspace", description: "Sign in with Roblox and choose a group you own." },
      { title: "Bring in your staff", description: "Invite your team and give each role exactly the access it needs, no more." },
      { title: "Run it day to day", description: "Track activity, host sessions, handle cases and promote people from one place." },
    ],
  },
  faq: {
    eyebrow: "Questions",
    title: "Good to know before you start.",
    items: [
      { q: "Do I need to be the group owner?", a: "Yes. Only the owner can connect a group. They can delegate staff permissions after setup." },
      { q: "Does it work with Discord?", a: "Yes. The Discord bot verifies members and keeps Discord roles in step with their Roblox rank." },
      { q: "Can my staff only see what they should?", a: "Yes. Custom roles control which actions each person can take, and every change is logged." },
      { q: "Is there a free plan?", a: "Yes. Start on Shore for free and move up when your team needs more. See the pricing page for what each plan includes." },
      { q: "Is Ocevia affiliated with Roblox?", a: "No. Ocevia is an independent tool for people who run communities on Roblox." },
    ] as Faq[],
  },
}

type Point = { title: string; description: string }
export const productDetails: Record<string, { points: Point[]; faq: Faq[] }> = {
  "product/workspaces": {
    points: [
      { title: "Roles that match your group", description: "Start from your existing ranks and adjust what each one can do." },
      { title: "Custom permissions", description: "Delegate moderation, hosting and application review." },
      { title: "Sync your directory", description: "Match staff to roles using Roblox ranks." },
      { title: "Audit trail", description: "See who changed a role, a rule or a setting, and when." },
    ],
    faq: [
      { q: "How many workspaces can I have?", a: "Connect each group you own as a separate workspace." },
      { q: "Can I remove someone's access instantly?", a: "Yes. Removing a person or role takes effect straight away." },
    ],
  },
  "product/activity": {
    points: [
      { title: "Minutes per person", description: "Shift time is tracked per staff member against the goal for their role." },
      { title: "Goals by role", description: "Set a different weekly target for trainers, moderators and managers." },
      { title: "Attendance", description: "Hosts confirm attendance after a session starts." },
      { title: "Leaderboards", description: "Recognize who showed up most, this week." },
    ],
    faq: [
      { q: "How is shift time measured?", a: "Clock in and out from your dashboard or Discord. No game script is needed." },
      { q: "Can members see each other's numbers?", a: "Staff members can view the weekly leaderboard." },
    ],
  },
  "product/sessions": {
    points: [
      { title: "One shared calendar", description: "Shifts, trainings, interviews and events together instead of across five channels." },
      { title: "Host permissions", description: "Choose the ranks that can schedule sessions." },
      { title: "Announcements", description: "Post new sessions to a connected channel." },
      { title: "Attendance", description: "Record who hosted and who came, then use it for activity and promotions." },
    ],
    faq: [
      { q: "Can sessions repeat?", a: "Schedule each session separately." },
      { q: "What about time zones?", a: "Everyone sees session times in their own time zone." },
    ],
  },
  "product/moderation": {
    points: [
      { title: "Cases, not scattered notes", description: "Every warning, strike and suspension sits on the player it belongs to." },
      { title: "Suspensions", description: "Pause workspace access while a case is reviewed." },
      { title: "Appeals", description: "Players appeal through a form and staff review them with the full history." },
      { title: "Audit log", description: "A record of every action and who took it." },
    ],
    faq: [
      { q: "Can an appeal undo a suspension?", a: "Yes. An approved appeal lifts the action and records why." },
      { q: "Who can see a player's history?", a: "Only staff whose role allows it." },
    ],
  },
  "product/discord-bot": {
    points: [
      { title: "Verification", description: "Members link their Discord account to their Roblox account once." },
      { title: "Role binds", description: "Each group rank maps to a Discord role and updates when the rank changes." },
      { title: "Staff commands", description: "Run common tasks without leaving Discord." },
      { title: "Announcements", description: "Post sessions in a dedicated channel." },
    ],
    faq: [
      { q: "Will the bot change roles I set by hand?", a: "Only roles you've bound to a rank." },
      { q: "What if someone changes their Roblox name?", a: "Verification follows the account, not the name." },
    ],
  },
  "product/applications": {
    points: [
      { title: "Build your own form", description: "Ask the questions that matter for each role you hire." },
      { title: "Written responses", description: "Add open questions alongside multiple choice." },
      { title: "Scoring", description: "Answers are graded against your criteria so reviewers start with a shortlist." },
      { title: "Manual review", description: "Reviewers make the final decision." },
    ],
    faq: [
      { q: "Can I limit who applies?", a: "Close a form or add a cooldown between submissions." },
      { q: "Do I have to grade everything myself?", a: "No. Set the criteria and only review what needs a person." },
    ],
  },
  "product/ranking": {
    points: [
      { title: "Dashboard ranking", description: "Select a member and choose a new rank." },
      { title: "Discord commands", description: "Promote or demote members from your server." },
      { title: "Optional game script", description: "Run ranking commands in your experience." },
      { title: "Full history", description: "See every promotion and what caused it." },
    ],
    faq: [
      { q: "Is game installation required?", a: "Only if you want to change ranks in your game." },
      { q: "Who can promote manually?", a: "Roles you choose, and every change is logged." },
    ],
  },
  "product/selling": {
    points: [
      { title: "Your own storefront", description: "One page for everything you make." },
      { title: "Simple listings", description: "Add files, images and a price in a couple of minutes." },
      { title: "Order tracking", description: "Keep track of sales and who bought what." },
      { title: "Seller terms", description: "Clear rules for what can be sold and how payouts work." },
    ],
    faq: [
      { q: "What can I sell?", a: "Systems, models, scripts and other assets you own the rights to." },
      { q: "How do payouts work?", a: "See the Seller Terms page for fees and payout timing." },
    ],
  },
}
