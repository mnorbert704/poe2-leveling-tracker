# PoE2 leveling plan (general, any class)

A campaign route for Path of Exile 2 that uses **landmarks and layout patterns** to find each zone's objective fast, plus a checklist so you never miss a permanent reward.

## Browser version
Open [site/index.html](site/index.html) in any browser, or use the online page: https://claude.ai/artifact/4csyr9A1T1nSBJdQsTT8n9

### Auto-track (the route moves on when you change zone)
The game writes every zone change to `logs/Client.txt` in its install folder, as `[SCENE] Set Source [Zone name]`. The zone you are in becomes the Now card. Entering a zone later in the route completes the earlier steps you have been in. Steps you never entered stay open in the guide's order, so the Next cards always show the guide's earliest open step and playing in a different order never skips a zone. The guide's order is the intended route; it is not changed to match how you play. Towns, side zones and going back into a finished zone change nothing.

Test: `cd tools; npm install; node replay-log.mjs ..\site\index.html "<path to Client.txt>"` replays a real log through the page's own code. Add `--trace N` to follow run N. On the 0.5 log (11 runs, 643 route-zone entries) it gives 0 early marks and 0 wrong Now cards.
Auto-track works only in the desktop app. In a browser the tracking controls are hidden, since a browser can only read the log once and can't follow it. The app copy opened in a browser shows just an *Install as app* button.
- **Desktop app:** the private copy at https://claude.ai/artifact/PqquUTTNNxYoLqY3VgDNbo. Install it as an app from the Claude desktop app, then press *Auto-track zones* and allow full access. It finds Client.txt by itself: first a path you typed in, then the install folders in the Windows registry (Steam and standalone uninstall entries, Grinding Gear Games' key, every Steam library; see [tools/find-poe2.ps1](tools/find-poe2.ps1)), then a scan of the usual folders. With several installs, the most recently written log wins. `node tools/check-findlog.mjs site/index.html` runs that finder on this PC.

`site/index.html` is the full source; the tools test it. Two builds come from it:
- **Public page:** `site/public/index.html`, built by [site/build-public.ps1](site/build-public.ps1). It drops everything marked app-only (`/*app*/ … /*/app*/` in CSS and JS, `<!--app--> … <!--/app-->` in HTML), since a browser never runs auto-track. Mark any new app-only code the same way; the build stops if tracking code is left over.
- **App copy:** `site/app/index.html`, built by [site/build-app.ps1](site/build-app.ps1). Public artifacts can't ask for full access, so it is a separate private artifact.

## How to use
1. Read [plan/00-navigation-rules.md](plan/00-navigation-rules.md) once. It works in every zone.
2. Skim [plan/01-leveling-rules.md](plan/01-leveling-rules.md) for XP, gear and level targets.
3. While playing, keep [checklists/quick-reference.md](checklists/quick-reference.md) open, or the act file for detail.
4. Tick off [checklists/permanent-rewards.md](checklists/permanent-rewards.md) as you go.

## Folder layout
```
poe2-leveling-plan/
├── README.md                  ← you are here
├── docs/plan.md               ← project plan, phases, status
├── research/
│   ├── findings.md            ← what we learned, 1.0 changes
│   └── sources.md             ← links
├── plan/
│   ├── 00-navigation-rules.md
│   ├── 01-leveling-rules.md
│   └── acts/act-1.md … act-4.md, act-5-6.md (placeholder)
└── checklists/
    ├── permanent-rewards.md
    └── quick-reference.md
```

## Status
- Acts 1–4: written from 0.5.5 data. **Check the landmarks on your first run.**
- Acts 5–6: PoE2 1.0 launches **11 Dec 2026**. Fill these in after launch. See [docs/plan.md](docs/plan.md).
