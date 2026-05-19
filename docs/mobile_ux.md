# Mobile UX

## Screen flow

```
Home → Body map → Symptoms → Photo (optional) → Review → Result
                    ↘ Sessions list
```

## Body map (interactive explorer)

- **Overview**: full-body silhouette in a viewport
- **Zoom**: tapping a region (e.g. leg) animates a spring zoom into that area
- **Rotate**: in detail mode, drag horizontally to blend front → side → back views (pseudo-3D with perspective)
- **Hotspots**: tap muscle areas on the zoomed model (hamstring, calf, etc.) or use the card grid below
- **Zoom out**: returns to full body

Future: replace layered SVG with a true GLB 3D body model (`expo-gl` + Three.js).

## Symptom intake

- Free-text field strongly influences the educational report
- Step badges, bento-style cards on home

## Photo upload

- Optional; not used for diagnosis in MVP

## Result presentation

- Disclaimer, red-flag banner, possible categories (educational patterns e.g. DOMS)

## Accessibility

- Labels on cards and hotspots
- Safe area via `SafeAreaProvider`
