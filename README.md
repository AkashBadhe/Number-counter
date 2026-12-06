# Number Counter

A simple app that teaches toddlers to count from 1 to 100. One big number is shown at a time. Swipe up (or scroll, or press the arrow keys, PageUp or PageDown) to see the next number. The only control on screen is the gear icon at the top right. It opens a settings menu on the right with a light/dark mode switch (saved, and the first visit follows your device setting) and a **Counter** box with a **Go** button. The box defaults to 0, which resets to number 1; enter 1 to 100 to jump to that number. A **Voice** switch (on by default, saved) reads each number aloud using the browser's built-in speech; browsers block sound until the first tap, so a "Tap anywhere to hear the numbers" hint shows until then. The row is hidden if the browser has no speech support. A **Play (slideshow)** switch moves to the next number every 3 seconds (spoken if Voice is on) and stops at 100. You can also tap a number to go to the next one. Close the menu with the X, the dark backdrop, or Escape. New options can be added as extra `<li class="setting-row">` items in `index.html`.

No build step. Open `index.html` in a browser.

## Install as an app (PWA)

The app can be installed and works offline (`manifest.webmanifest`, `sw.js`, `icons/`). Install needs https, so use the GitHub Pages URL:

- **Android (Chrome):** menu (three dots) > **Install app** / **Add to Home screen**.
- **iPhone/iPad (Safari):** Share button > **Add to Home Screen**.
- **Desktop (Chrome/Edge):** install icon in the address bar.

When you change files, bump the `?v=` numbers in `index.html` and `CACHE` plus the matching file names in `sw.js`. Installed copies pick up the new version on the next launch after it has downloaded.

## Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source = GitHub Actions**.
3. The workflow in `.github/workflows/pages.yml` runs on every push to `main` (or run it manually from the Actions tab).
4. Open `https://<user>.github.io/<repo>/`.
