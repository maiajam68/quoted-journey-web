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

Plain HTML, CSS and JavaScript. No framework, build step, server or account.

## Files

- `public/js/quotes.js`: the quotes, grouped by need
- `public/js/app.js`: the app. The photo list is near the top
- `public/app.css`: styles. Type and buttons follow AWAKE (Literata, Lora, Figtree)
- `public/sw.js`: offline support. Raise `VERSION` when a photo, font or icon changes
- `wrangler.jsonc`: Cloudflare settings

## Run it

`npx serve public`

## Deploy on Cloudflare

Workers & Pages → Create → Import a repository → pick this repo. Leave the build command empty and keep the deploy command `npx wrangler deploy`. After that, every push to `main` goes live.
