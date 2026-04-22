# obsidian-timekeeper

A time-tracking system for Obsidian built on Dataview. Log work by project on daily notes, and view a summary timecard spanning current and previous pay periods.

## Requirements

- [Obsidian](https://obsidian.md/)
- [Dataview](https://github.com/blacksmithgu/obsidian-dataview) plugin with **JavaScript queries enabled** (Settings → Dataview → Enable JavaScript Queries)
- [obsidian-cli](https://obsidian.md/help/cli) (for the startup script)

## Setup

1. Copy the contents of this repository into your vault. The expected structure is:

   ```
   your-vault/
   ├── Timecard.md
   ├── Backlog.md              ← you create this (see below)
   └── daily-notes/
       ├── template.md
       └── scripts/
           ├── daily-summary.js
           └── backlog.js
   ```

2. Configure your Daily Notes or Templater plugin to use `daily-notes/template.md` as the template for new daily notes, and set the daily notes folder to `daily-notes/`.

3. Create a `Backlog.md` file in your vault root with a `## Short Backlog` section containing tasks you want surfaced on today's daily note:

   ```markdown
   ## Short Backlog
   - [ ] Some task
   - [ ] Another task
   ```

## Logging time on a daily note

Each time entry is a list item with two inline fields:

```markdown
- Task description [time:: 1h30m] [proj:: ProjectName]
```

- `time` — duration in any format Dataview understands (`1h`, `30m`, `1h30m`, `0.5h`, etc.)
- `proj` — project name (used to group entries in summaries and the timecard)

### Optional: track elapsed time

Add a `start_time` frontmatter field to your daily note to see how much time has gone unaccounted for today:

```markdown
---
start_time: "09:00"
---
```

The daily summary will show elapsed time since `start_time` and warn you if there's more than 30 minutes unaccounted for (or overaccounted).

## Automatic startup

`obsidian-startup.sh` is designed to run when your computer wakes from sleep (e.g. via BetterTouchTool). It:

1. Waits for the `obsidian` CLI and vault to be ready
2. Creates today's daily note if it doesn't already exist
3. Sets the `start_time` frontmatter property to the current time
4. Opens the Timecard on the 1st and 16th of each month (pay period boundaries)
5. Brings Obsidian to the foreground

To use it, point BetterTouchTool's "wake from sleep" trigger at the script (make sure it's executable: `chmod +x obsidian-startup.sh`).

## What each file does

![Daily note view](img/daily-view.png)

### `daily-notes/template.md`

The template for each daily note. It embeds two Dataview scripts:

- **daily-summary** — groups today's logged tasks by project, shows a day total, and (if `start_time` is set) shows elapsed time and any unaccounted gap.
- **backlog** — shows open tasks from the `## Short Backlog` section of `Backlog.md`. Only renders on today's note and the template preview.

![Timecard view](img/timecard-view.png)

### `Timecard.md`

A timecard view covering the **current** and **previous** pay periods. Pay periods are semi-monthly (1st–15th and 16th–end of month).

For each period it shows:
- A matrix of hours by project × day
- Daily and project totals
- Total hours logged vs. expected hours (weekdays × 8h), with a +/− diff
- A breakdown of entries by day and project, with links back to each daily note

## Example daily note

```markdown
---
start_time: "08:30"
---

## Summary
\`\`\`dataviewjs
await dv.view("scripts/daily-summary")
\`\`\`
\`\`\`dataviewjs
await dv.view("scripts/backlog")
\`\`\`

## Work log
- Reviewed PRs [time:: 1h] [proj:: Acme]
- Fixed login bug [time:: 2h30m] [proj:: Acme]
- Weekly sync [time:: 1h] [proj:: Internal]
```
