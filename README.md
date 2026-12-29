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
| `public/uploads/` | the portrait and photos marked "Everyone" | yes |
| `private/private.json` | your calendar's ID, birthdays, projects, drafts, everything marked "Only me" | never: ignored by Git, not read by the build |
| `private/photos/` | photos marked "Only me"; deleted ones move to `removed/` inside it | never |

`private/` exists only here, so back it up. To keep it in a synced folder (Google Drive, iCloud), create
`.env.local` with `ME_PRIVATE_DIR=/full/path/to/folder` and move everything from `private/` there.

Items marked *draft* are suggestions nobody approved yet. Pressing **Only me** or saving an edit approves them.

Git keeps history: something published once stays in the repository's history even after it is made private.

## Your book
Poetry, “My book”: visitors see it once there is a link to the file. GitHub refuses files over 100 MB in the site itself, so either
make the PDF smaller and put it in `public/uploads/` (link: `/uploads/name.pdf`), or attach the big one to a release of the
repository on GitHub and paste that link. A Google Drive link works too. The button opens the link in a new tab.

## Calendar
Two Google frames on the main page, both set with **Calendar settings** in "Me" mode:

- **You** see your own Google Calendar. It needs this browser to be signed in to Google; the calendar can stay private.
  Its ID (usually your email) is kept in `private/private.json` and never published.
  The week starts yesterday and the day runs from 8:00 to 20:00, with a scroll (`FIRST_HOUR`, `LAST_HOUR` and `SEEN` in `src/modules/calendar/MyWeek.tsx`).
- **Visitors** see your booking page, cropped to seven days of free times. If you change how far ahead people can book, change "Weeks people can book" in Calendar settings too. Hours, meeting length and questions are set in Google Calendar, and changes there
  show at once, without publishing the site.

Nothing inside Google's frames can be changed from here, only their size and which part is visible. The measurements are at
the top of `Booking.tsx` and `MyWeek.tsx`; if Google changes its layout, adjust them there.

## Extending
- **Add a tab:** write a component and add one entry to `src/modules/registry.ts`. Tabs only for Andrei go in `MINE`.
- **Languages:** `src/core/i18n.tsx`. Everything visitors read is in all four languages: add `he: '…'` and `fr: '…'` next to `en` and `ru`; without them
  English is shown. `tools/texts.test.ts` fails if a text or an exercise lacks a language. What only "Me" mode shows is in English and Russian. Poems stay Russian only.
  A Hebrew line has to begin with a Hebrew word, or it is laid out from the left. The first visit opens in the language of the browser.
- **Make something editable:** a text goes in `TEXTS` in `src/content/site.ts` and is shown with `<Text id>`;
  anything bigger calls `useEditor()` with a list of fields.
- **A new content list:** add it to `Content`, `START` and `forVisitor` in `src/core/content.tsx`, and in `tools/me-files.ts` to
  `LISTS` (can be published) or `NEVER` (always private). `useList('name')` gives add, change, move, delete and undo; `<Mover>` in `src/ui/entries.tsx` shows the two arrows (skills and poems have them).
- **A new kind of exercise:** add a player in `src/modules/exercises/players.tsx` and a kind in `Exercises.tsx`.
- **Tags on “Exercises & books”:** `src/modules/practice/groups.ts`. Each tag has its own address (`/exercises#math`). An exercise is shown under the tag chosen in its edit window; games are listed per tag in `Practice.tsx`. Visitors don't see empty tags.
- **People helped, hours:** press the pencil under “Find me” on the overview. Visitors see a number once it is filled in.
- **The cupboard on the Books card:** `src/modules/books/Cupboard.tsx`; it gets fuller with the number of books.
- **Year of a book:** when it first came out, not the edition. It can be words, such as “c. 1220”.
- **Book tags:** typed in a book's edit window, separated by commas; the ones with a translation are in `src/modules/books/tags.ts`. The pile opens on one tag (`FIRST` in `Books.tsx`); “All” shows the rest.
- **Methods on “Mindfulness & well-being”:** only in “Me” mode, never published (`NEVER` in `tools/me-files.ts`). A name, one or more tags (separated by commas) and a description, plus a book, its author and year if there are any. Tags with a translation are in `src/modules/methods/tags.ts`. The section opens on one tag (`FIRST` in `Methods.tsx`), “All” shows the rest.
- **Questionnaires on the same tab:** `src/modules/quiz`; the counting is in `quiz.ts`, the wording is editable in “Me” mode, one item per line. The order matters: `REVERSED` goes by line number. The statements are retold, not the original wording. Unfinished answers and results stay in the visitor's browser (`me.quiz.drafts`, `me.quiz.results`).
- **What the photo says:** press the pencil on the photo; one tip or fact per line.
- **Achievements for visitors:** `src/modules/achievements/data.ts`; their names are texts, editable in "Me" mode. Progress stays in
  the visitor's browser. Things that happen away from the site (a session, a subscription) are ticked by the visitor.
- **Cursors:** each tab in the registry has `cursor: 'arrow'` or `'ball'` (changes colour); both have an echo; see `src/ui/cursors.tsx`.

## Games
Small games, chess puzzles, a terminal and a sparrow, all in `src/games` (rules in the `.ts` files, what you see in the `.tsx` files, tests in `tools/games.test.ts`, `chess.test.ts`, `algebra.test.ts` and `words.test.ts`). The games load only on their own tab and use no libraries.

- **Mate in two and three:** in “Me” mode press the pencil under the board and paste positions in FEN, one per line, with `| a few words` after it if you like. Each is checked to be a forced mate in two or three. Practice positions (`PRACTICE` in `chess.ts`) fill the list up to ten.
- **Find x** (`algebra.ts`): fifteen problems from easy to hard, in MathML. Add one to `PROBLEMS`, with a hint and a solution; `near` holds replies to typical wrong answers.
- **Fill the gap, False friends** (`languages.ts`) and **What will it print?** (`output.ts`): questions with three answers, the right one written first; they are shuffled on the page (`Choice.tsx`).
- **Write a function** (`functions.ts`): each task has tests, a hint and a solution. The visitor's code runs in a separate worker of their own browser and is stopped after two seconds.
- **Sparrow:** comes after 25 seconds without a move (`QUIET` in `Sparrow.tsx`) and leaves when the visitor scrolls or types. `sparrow` in the terminal (Overview, among the skills) calls it at once, or sends it away if it is there. Solved positions and the sparrow's trust are kept in the visitor's browser.

- **404:** an address without a page, or a private tab opened by a visitor, shows `NotFound.tsx` with a ball-and-bar game (`lost.ts`). The ball can be dropped as often as you like. Both texts are editable in “Me” mode.
- **Badminton** and the terminal open from their skills, the math and chess links too; which skill is which is in `src/modules/skills/play.ts`, so they can be renamed.
- **The globe** shows every country whose flag emoji is in a title, a place or a photo caption in About me. It opens with the tab; the photos are under it. In “Me” mode, choose a country to add pictures from it; without a year they are shown only there. Jobs, studies, records and the rest are listed under the globe in “Me” mode; visitors see the ones with a flag, on the globe. A bubble grows with the number of stories and pictures. The map is drawn by hand in `earth.ts`.
- **Hold the board** follows chess rules; prices, the twelve waves (`PLAN`) and the chess set that limits the player (`SET`) are at the top of `defense.ts`. The test plays 60 games to see that it can still be won.
- **Word magnets** use the words in `words.ts`, plus words from published poems in Russian. The beginnings with gaps are `STARTS` in the same file. Words are offered six at a time (`SIX`), so a gap needs 6 or 12 of them; each has to agree with every choice in the other gaps.
- **Loose shapes** can be dragged, thrown and piled up on every tab.
