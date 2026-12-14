---
description: Everything I learn, in one place. Cheatsheets, checklists and findings.
---

# Pentesting notes

This site is generated from plain markdown files. Write in any editor (Obsidian works great), run `npm run dev`, done.

## How the folders map to the sidebar

- A top level folder becomes a **group heading** in the sidebar.
- A folder inside it becomes an **expandable page**, and its `index.md` is the page you land on.
- Prefix names with numbers (`01-`, `02-`) to control the order. The prefix is removed from the URL and title.
- Files or folders starting with `_` or `.` are ignored, so `_drafts/` stays private.

## What you can use in your markdown

Callouts use the same syntax as Obsidian and GitHub:

> [!TIP]
> `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!DANGER]` and `[!FINDING]` are all supported. Add text after the marker to set a custom title.

Console blocks hide the prompt when you copy, so you only get the command:

```console
$ nmap -sC -sV -oA scans/initial 10.10.10.10
Starting Nmap 7.94 ( https://nmap.org )
```

Checklists are interactive and remember their state in your browser (only in your browser, nothing is sent anywhere):

- [x] Write the first note
- [ ] Read [[Linux privilege escalation]] and tick things off
- [ ] Add your own cheatsheets

Links to other notes work as normal markdown links (`[text](other-note.md)`) and as `[[wikilinks]]`.
