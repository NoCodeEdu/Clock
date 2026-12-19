# Clock

A fullscreen digital clock for a Windows 11 kiosk. Each clock style is a simple web page hosted free on GitHub Pages. The kiosk's Microsoft Edge opens the page for the style you choose and shows it full screen.

There's nothing to install or save on the kiosk. The style and settings are chosen by the web address, so they survive restarts and cache clearing.

## Clock styles

| Style | Look | Address |
|---|---|---|
| Minimal | Large time on a near-black background | https://nocodeedu.github.io/Clock/minimal/ |
| Minimal (inverted) | Black time on a white background | https://nocodeedu.github.io/Clock/minimal-light/ |
| Amber LED | Glowing amber digits, like an LED display | https://nocodeedu.github.io/Clock/led/ |
| Tiles | Each digit on its own card, like a flip clock | https://nocodeedu.github.io/Clock/tiles/ |
| Daylight | Light background with a greeting ("Good morning") | https://nocodeedu.github.io/Clock/daylight/ |

Every style shows the time, AM/PM, seconds and the date.

https://nocodeedu.github.io/Clock/ is a menu of all the styles, useful for previewing them. Point the kiosk at a style's own address, not the menu.

> The address is case-sensitive: use `/Clock/` with a capital C.

## Options

Add options to the end of a style's address. Start the first one with `?` and join more with `&`.

| Option | What it does | Default |
|---|---|---|
| `?24h=1` | Shows 24-hour time (e.g. 14:30) and hides AM/PM | 12-hour time |
| `?drift=off` | Turns off the burn-in drift (see below) | On |
| `?refresh=off` | Turns off the nightly update check (see below) | On |

Examples:

- `https://nocodeedu.github.io/Clock/led/?24h=1`
- `https://nocodeedu.github.io/Clock/minimal/?24h=1&drift=off`

## How it behaves

- **Time and date** come from the computer's own clock and time zone, so set those correctly in Windows. The page never asks the internet for the time. The date's language and format follow the Windows region settings.
- **Fits any screen.** Each style is designed at 16:9 and scales to fill the display. On other screen shapes the leftover edges are filled with the style's background colour.
- **Burn-in drift.** To protect OLED screens, the clock glides very slowly (up to about 16 px from centre) so no part stays on the same pixels. The movement is too slow to notice. Turn it off with `?drift=off`.
- **Nightly update check.** Between 3:00 and 3:04 AM the page checks it can reach GitHub and, if so, reloads, so any changes pushed to this repo reach the kiosk without a restart. If the internet is down it skips the reload and keeps running.
- **Hidden mouse pointer** on the clock pages.

## Internet use

- Loading the page from GitHub Pages.
- Fonts from Google Fonts (Inter, JetBrains Mono, Space Grotesk). If they can't load, a built-in Windows font is used instead and the clock still works.
- The nightly update check above.

Once loaded, the clock keeps running without internet.

## Adding a new style

1. Copy a style folder (e.g. `minimal/`) to a new folder with a lowercase name and no spaces.
2. Edit its `index.html`: the `<style>` section sets the look, the content inside `<main class="stage">` sets the layout, and the `Clock.start(...)` function sets what text appears where.
3. Add a link to it in the root `index.html` and a row in the table above.

Shared code: `assets/clock.js` (timing, screen fit, drift, options) and `assets/clock.css` (base layout).
