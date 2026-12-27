# Mindful Moments (Quoted Journey)

Say what you need, read one line, take a breath. A quiet minute with a quote.

Live at https://mindfulmoments.beinghere.workers.dev

- **What do you need right now?** Calm, courage, kindness, perspective or hope. Asked once a day.
- **A line that fits**, over one random photo, picked each time the app opens. Tap, swipe or use the arrow keys.
- **Breathe:** five slow breaths (4 seconds in, 6 out), about a minute, then read the line again.
- **Keep and write:** save a line and note what it brings up. Everything stays on the device.
- **Your own words:** add your own quotes.
- **Picture:** share or download the quote as an image.
- Installs to a home screen and works offline after the first visit (except the music).

TypeScript in strict mode, built with Vite. No framework, server or account, and nothing extra ships to the browser.

## Commands

| Command         | What it does                                |
| --------------- | ------------------------------------------- |
| `npm install`   | Set up, once                                |
| `npm run dev`   | Run it locally, reloading as you edit       |
| `npm run check` | Formatting, types and tests                 |
| `npm run build` | Check types and build the site into `dist/` |

## Structure

```
index.html        The page
src/
  main.ts         Starts everything
  types.ts        Shared types
  sw.ts           Offline support
  data/           Quotes, needs and photos. Edit these to change content
  core/           Logic without any screen: saved data, kept lines, which quote is next
  ui/             Small shared pieces: finding elements, dialogs, messages, screens
  features/       One file per feature: moment, breathing, keeping, your-moments, picture, music, backdrop
  styles/         One file per area, joined in index.css
tests/            Tests for core/ and data/
public/           Photos, fonts, icons and music, copied as they are
```

`features` use `ui` and `core`, and `core` never touches the page.

- **Add a quote:** edit `src/data/quotes.ts`.
- **Add a photo:** put a `.webp` in `public/photos`, add it to `src/data/photos.ts`, and raise `CACHE` in `src/sw.ts`.
- **Saved data** lives in the browser under `mindful-moments-v1`. Renaming that would lose what people have saved.

## Deploy on Cloudflare

Workers & Pages → Create → Import a repository → pick this repo. Leave the build command empty (`wrangler.jsonc` runs the build) and keep the deploy command `npx wrangler deploy`. After that, every push to `main` goes live.
