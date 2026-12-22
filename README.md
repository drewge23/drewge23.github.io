# me

Andrei's personal site. Neo-Brutalism × Memphis with a classical layout. No server, no database.

```bash
npm install
npm run dev       # your own copy, with "Me" mode for editing
npm run go-live   # test, build, commit, push; GitHub Pages rebuilds the site
```

## Where content lives
"Me" mode saves to files on this computer:

| File | What | Published? |
|---|---|---|
| `content/public.json` | texts and everything marked "Everyone" | yes |
| `public/uploads/` | the portrait | yes |
| `private/private.json` | birthdays, everything marked "Only me", unconfirmed skill levels | never: ignored by Git, not read by the build |

`private/` exists only here, so back it up. To keep it in a synced folder (Google Drive, iCloud), create
`.env.local` with `ME_PRIVATE_DIR=/full/path/to/folder` and move `private.json` there.

Git keeps history: something published once stays in the repository's history even after it is made private.

## Calendar
The main page shows the week ahead as free or busy. GitHub reads the calendar twice an hour and publishes only times
inside your meeting hours, never names, places or guests.

1. On the site in "Me" mode, press **Set meeting hours**.
2. Google Calendar on a computer: Settings, your calendar, *Secret address in iCal format*, copy.
   Treat it like a password: it opens your whole calendar. If it leaks, press Reset there.
3. In the GitHub repository: Settings, Secrets and variables, Actions, *New repository secret*,
   name `CALENDAR_ICS_URL`, paste the address.
4. `npm run go-live`.

To see busy times locally too, put `ME_CALENDAR_URL=...` in `.env.local`. GitHub pauses the half-hourly refresh after
60 days without changes to the repository; publishing anything, or pressing *Enable* under Actions, starts it again.

## Extending
- **Add a tab:** write a component and add one entry to `src/modules/registry.ts`. Tabs only for Andrei go in `MINE`.
- **Make something editable:** a text goes in `TEXTS` in `src/content/site.ts` and is shown with `<Text id>`;
  anything bigger calls `useEditor()` with a list of fields.
- **A new content list:** add it to `Content` in `src/core/content.tsx` and to `LISTS` in `tools/me-files.ts`.
- **Quests, levels, cursors:** `src/core/xp.tsx`, `src/ui/cursors.tsx`.
