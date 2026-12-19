# Ocevia

This repository contains the Next.js site, group dashboard, platform administration, Discord worker, Supabase migration and optional Roblox ranking command.

Use Node 22 or later. Run `npm ci`, then `npm run dev`. Open [the website](http://localhost:3000) or [the interactive demo](http://localhost:3000/demo). Demo changes stay in memory and reset on reload. The demo does not call external services.

- `npm test` runs permission, workflow and service tests.
- `npm run lint` checks the source.
- `npm run build` builds the web app and type-checks the repository.
- `npm run start` serves the production build.
- `npm run bot` starts the Discord worker with the worker environment configured.

See [the launch guide](docs/launch.md) for OAuth callbacks, data storage, access checks, deployment, and outstanding live tests. Keep test and production credentials separate.
