# AthleteAid Mobile

## You are probably running the wrong project

If the app shows **"Body map" / "Smart triage"** cards and **teal dot circles** for the body, that is the **old bundle** — not this folder.

This project shows:

| Screen | What you must see |
|--------|-------------------|
| Home | Title **Explore**, peach gradient, badge **BUILD 2026-05-18-wireframe-v3** |
| Body map | **Black** full-width panel, **white mesh** photo, **WIREFRAME** badge |

## Run (only from this directory)

```bash
cd /Users/manav/Dev/diagnose-it/apps/mobile
./scripts/verify-project.sh
npm install
npx expo start -c
```

Press **`i`** for iOS Simulator.

### If Expo Go still shows the old UI

1. **Quit Expo Go** completely on the simulator (swipe up).
2. Stop Metro (Ctrl+C).
3. Run `npx expo start -c` again from `apps/mobile`.
4. Press `i` to open a **fresh** install — do not reopen an old "Recent" project in Expo Go.
5. Reload: **Cmd+R** in the simulator.

### Slug

`app.json` uses slug `athleteaid-diagnose-it` so it does not collide with an older `athleteaid` project in Expo Go.

## API

`EXPO_PUBLIC_API_BASE_URL=http://localhost:8000` in root or `apps/mobile/.env` for the simulator.
