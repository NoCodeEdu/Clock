# Clock

Fullscreen clock pages for a Windows 11 single-app kiosk (Microsoft Edge kiosk mode), hosted on GitHub Pages.

## Styles

| Style | Address |
|---|---|
| Minimal | `https://nocodeedu.github.io/Clock/minimal/` |
| Minimal (inverted) | `https://nocodeedu.github.io/Clock/minimal-light/` |
| Amber LED | `https://nocodeedu.github.io/Clock/led/` |
| Tiles | `https://nocodeedu.github.io/Clock/tiles/` |
| Daylight | `https://nocodeedu.github.io/Clock/daylight/` |

`https://nocodeedu.github.io/Clock/` is a menu of all styles.

### Address options

- `?24h=1`: 24-hour time (AM/PM hidden)
- `?refresh=off`: turn off the daily 3:00 AM update check
- `?drift=off`: turn off the burn-in drift

Combine with `&`, e.g. `.../led/?24h=1&refresh=off`.

## How it works

- Time, date and time zone come from the Windows clock. No time server is contacted by the page.
- Each style is designed on a 1280 × 720 stage that scales to fit any screen.
- To protect OLED screens from burn-in, the clock glides slowly (up to ~16 px from centre, under 0.1 px per second) along a looping path.
- Fonts load from Google Fonts. If they can't load, a built-in Windows font is used.
- Once a day between 3:00 and 3:04 AM the page checks it can reach GitHub and reloads, so pushed changes reach the kiosk. If offline, it keeps running.

## Adding a style

1. Copy an existing style folder, e.g. `minimal/`, to a new folder name (lowercase, no spaces).
2. Edit its `index.html`: the `<style>` block for the look, the markup inside `<main class="stage">`, and the `Clock.start(...)` function for what text goes where.
3. Add a link to it in the root `index.html` and a row in the table above.

Shared code lives in `assets/clock.js` (timing, scaling, options) and `assets/clock.css` (base layout).
