# PoE2 Leveling Tracker

A fast, class-agnostic route through the **Path of Exile 2** campaign. It shows one zone at a time: what to do there, the landmark that leads you to it, and every reward worth picking up. The Windows app goes further: it **reads your game as you play and moves the route on by itself** every time you change zone.

**[See it online](https://claude.ai/artifact/4csyr9A1T1nSBJdQsTT8n9)** · **[Download the Windows app](https://github.com/mnorbert704/poe2-leveling-tracker/releases/latest)**

![The tracker following the game: the current zone's card, with the auto-track status above it](docs/screenshots/app.png)

### Fast install
Open **Command Prompt** (press Win+R, type `cmd`, press Enter), paste this line and press Enter. It downloads the latest version of the app and installs it:
```
powershell -NoProfile -Command "$ProgressPreference='SilentlyContinue'; $a=(irm https://api.github.com/repos/mnorbert704/poe2-leveling-tracker/releases/latest).assets | ? name -like '*Setup*.exe' | select -First 1; $f=Join-Path $env:TEMP $a.name; iwr $a.browser_download_url -OutFile $f -UseBasicParsing; Start-Process $f -Wait; Remove-Item $f"
```
The download is about 120 MB, so give it a minute. Paste it into Command Prompt, not PowerShell. Prefer to click? Use the [manual install](#install) below.

## What it does

**A route card for every zone (Acts 1–4)**
- **Objective:** what to do in the zone, as short bullet points.
- **Find it:** the landmark or layout pattern that leads to the exit or boss, such as "the locust trail leads to Freythorn".
- **Speed tip:** how to save time, and what to skip.
- **Rewards:** the permanent bonuses (passive points, resistances, Spirit, life), skill and support gems, and the league mechanic reward in that zone.
- **Map & pictures:** a link to that zone's layout map and landmark screenshots.
- **Colour coding:** places, quest items, enemies, skill gems and support gems each have their own colour, so you can scan a card in a second.

**Built to glance at mid-fight**
- One big card that fits your screen without scrolling, or 2–3 cards side by side.
- **Detailed** or **Compact** text: switch between full sentences and the shortest possible version.
- Hide the league rewards or the speed tips if you don't want them.
- Click a card to complete it. **Undo** brings back the last step, and **Clear all** has a 5-second undo.
- **English or Hungarian (Magyar):** the globe button switches the language. Item, zone and boss names and stat terms stay in English, as in the game.
- Your progress is saved automatically.

**Reference below the cards**
- A chart of area levels along the whole route, with your current step marked.
- Level targets for each act boss.
- Speedrun rules and navigation rules that work in any zone.
- A permanent-reward checklist that ticks itself off as you go, and reward tables for every act.

![Compact mode with two cards: the current zone and the next one](docs/screenshots/compact.png)

![The area level chart, navigation rules and level targets](docs/screenshots/reference.png)

## The Windows app: auto-tracking

The app has everything the website has, plus **auto-track**:
- **Follows the game live.** The game writes every zone change to its log file. The app reads it and makes the zone you just entered your current card.
- **Ticks off what you've finished.** Entering a later zone completes the steps you already went through.
- **Never skips anything.** Zones you haven't visited stay open in the guide's order, so playing in a different order can't make you miss a reward.
- **Ignores detours.** Towns, side areas and going back to a finished zone don't move the route.
- **Finds the game by itself.** Steam and standalone installs are both detected; if yours isn't, paste the path to the game's `logs\Client.txt` once.
- **Updates itself.** It checks for a new version when it starts, and the **Check for updates** button checks again. A new version downloads in the background, and the app asks you to restart when it's ready.
- **Private.** It only reads the game's log on your own computer. Nothing is sent anywhere.

### Install
1. Download `PoE2-Leveling-Tracker-Setup-<version>.exe` from the **[latest release](https://github.com/mnorbert704/poe2-leveling-tracker/releases/latest)**.
2. Run it. It installs for your Windows user only and needs no admin rights.
3. Windows may show a SmartScreen warning because the installer isn't code-signed. Click **More info → Run anyway**.
4. Open **PoE2 Leveling Tracker** and press **Auto-track zones**.

Windows only. Auto-track only works in the app: a website isn't allowed to keep reading a file on your computer.

## Coverage
- **Acts 1–4:** complete, from Early Access 0.5.5. Layouts are random but follow patterns, so the landmarks are strong hints, not guarantees.
- **Acts 5–6:** coming. They arrive with version 1.0 (11 December 2026).

Prefer plain text? The same route is in [plan/](plan/) (one file per act) and [checklists/](checklists/).

## Credits
Route and speed tips from the [domistae 0.5.5 leveling guide](https://domistae.github.io/poe2-leveling/poe2_leveling_guide.html). Landmarks, layout maps and screenshots from the [Odealo act walkthroughs](https://odealo.com/articles/path-of-exile-2-campaign-guide-act-1-walkthrough). Act 1 speed tips and reward tables from the [Mobalytics campaign layout guides](https://mobalytics.gg/poe-2/guides/campaign-layout-act-1). Area levels read from the game's own log.

This is a fan project and is not affiliated with or endorsed by Grinding Gear Games.
