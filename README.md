# Number Counter

A simple app that teaches toddlers to count from 1 to 100. One big number is shown at a time. Swipe up (or scroll, or press the arrow keys, PageUp or PageDown) to see the next number. The only control on screen is the gear icon at the top right. It opens a settings menu on the right with a light/dark mode switch (saved, and the first visit follows your device setting) and a **Reset counter** button that returns to number 1. A **Voice** switch (on by default, saved) reads each number aloud using the browser's built-in speech; browsers block sound until the first tap, so a "Tap anywhere to hear the numbers" hint shows until then. The row is hidden if the browser has no speech support. Close the menu with the X, the dark backdrop, or Escape. New options can be added as extra `<li class="setting-row">` items in `index.html`.

No build step. Open `index.html` in a browser.

## Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source = GitHub Actions**.
3. The workflow in `.github/workflows/pages.yml` runs on every push to `main` (or run it manually from the Actions tab).
4. Open `https://<user>.github.io/<repo>/`.
