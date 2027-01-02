# NODE 1 web app

Dashboard for NODE 1 sockets, built with React and Vite.

## Setup

You need Node.js 22.12 or newer.

1. Install the packages:

```bash
npm ci
```

2. Copy `.env.example` to `.env` and fill in your keys. Git ignores `.env`.
3. In Firebase, turn on **Google** and **Anonymous** sign-in and create a Realtime Database. Sockets use the anonymous login.
4. Start the app:

```bash
npm run dev
```

> [!IMPORTANT]
> Everything in `.env` is built into the public website. Use an MQTT login that can only publish and subscribe.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Start a development server |
| `npm run lint` | Check the code |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Preview the built site |
| `npm run test:rules` | Test the database rules locally (needs the Firebase CLI and Java) |

On Windows, the database emulator can keep running after `npm run test:rules`. If port 9000 is then reported as taken, end the leftover `java.exe` process in Task Manager.

## Deploy

```bash
npm run build
firebase deploy --only hosting
```

Publish the database rules after changing `database.rules.json`:

```bash
firebase deploy --only database
```

If the Firebase CLI gives an error about a missing site name, log in again with `firebase login --reauth`.

## Structure

| Path | Contents |
|---|---|
| `src/components/` | Pages and dashboard cards |
| `src/hooks/` | Device presence, toggles, schedules and server connection |
| `src/services/` | Firebase, MQTT and weather |
| `src/utils/` | Schedule rules, matching the firmware |
| `database.rules.json` | Who can read and write what in the database |
| `tests/` | Database rules tests |
