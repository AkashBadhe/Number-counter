# Count with me!

Simple number games for toddlers. Every number is read aloud, mistakes are gentle (a wiggle and a retry, no score), and there are no timers or ads.

The home screen has one big tile per game, in two sections.

**Numbers 1 to 10**

- **Count the things**: tap each picture (1 to 5) to count it, then see and hear the total.
- **Find the number**: the voice asks "Find 3!" and the child taps it among three numbers. Its settings add **Numbers up to** 5 / 10 / 20 / 50 / 100 (saved). For bigger ranges, the wrong choices are the easy mix-ups (one or ten more or less, swapped digits).
- **How many?**: pick how many pictures there are from two numbers. A wrong answer counts the pictures together out loud.
- **Pop the balloons**: each popped balloon is counted, up to 10.
- **Rocket countdown**: count down from 5 to 1, or from 100 by tens, then blast off.

**Numbers up to 100**

- **Count to 100**: one big number per screen, 1 to 100. Swipe up, tap, or use the arrow keys for the next number. Its settings add **Play (slideshow)** (next number every 3 seconds) and a **Counter** box (0 resets to 1; 1 to 100 jumps there).
- **Count by tens**: each tap adds a carriage of 10 dots, and the voice counts 10, 20 ... 100.
- **Hundred chart**: find the spoken number on a 1 to 100 grid. A wrong tap lights up the right row; after three, the number itself glows.
- **What comes next?**: "27, 28, ?" with three choices. Half the rounds land on a ten (29, 30). After two wrong taps the answer is highlighted.
- **Which is bigger?**: tap the bigger of two numbers, often the same digits swapped (38 / 83). A wrong tap shows both as tens-and-ones blocks.
- **Tens and ones**: alternates between reading a tens-and-ones picture ("How many?") and building a number with +10 and +1 buttons ("Make 34!").
- **Balloons in order**: pop 10 numbered balloons in counting order, usually across a ten (27 to 36).
- **Pop it!**: rainbow "pop it" fidget toys in 7 shapes (bear, heart, star, cat, butterfly, circle, square; 25 to 39 bubbles). ◀ ▶ change the shape, which is remembered. Each press sinks a bubble with a pop and says the count. When all are in, it flips over and the bubbles stand up again (or tap 🔄 any time). Shapes are text grids at the top of `js/games/popit.js`, so adding one is a few lines.
- **Balloon popper**: balloons keep coming with no limit, and every pop is counted out loud past 100. Every ten gets a cheer, every hundred a celebration. ↺ starts again from 0.

**Colors**

- **Tap to color**: pick one of 8 colours (the voice names it) and tap parts of a picture to fill them. 6 pictures: sun, house, fish, car, butterfly, flower.
- **Color by number**: the same pictures with a number on each part and on each colour. A wrong colour wiggles and the voice says which colour that number is.
- **Count and color**: "Color 4 apples!" Each tap colours one picture and counts it.
- **Find the color**: "Find the red balloon!" among three colours.
- **Mix colors**: tap two of red, yellow and blue to see what they make.
- **Finger painting**: free drawing with 8 colours, big or small brush, undo and clear.
- **Scratch to reveal**: rub the grey layer away to find a hidden number and that many stars.
- **Trace the number**: trace each digit 1 to 9 and 0 from the green dot. It fills in when most of it is traced.

The pictures and shapes are drawn in code in `js/paint-kit.js` (no image files). To add a picture, add an entry to `pictures` there.

The gear opens settings for **Dark mode** (follows the device the first time) and **Voice and sounds** (on by default). Both are saved. The house button returns to the home screen, and so does the phone's Back button. Browsers block sound until the first tap, so a "Tap to hear the numbers" note shows in a game until then.

No build step. Open `index.html` in a browser.

## Project layout

- `index.html`, `style.css`: page shell, home screen, settings drawer and all styles.
- `js/app.js`: shared core. Storage, speech and sound adapters, settings, celebration effect and the hash router (`#/find`).
- `js/games/<id>.js`: one file per game. Each calls `App.register({ id, title, emoji, section, mount(view, ctx) })`, where `section` is `'small'` (default) or `'big'`. Timers and listeners added with `ctx.timeout`, `ctx.interval` and `ctx.listen` are cleaned up automatically when the player leaves the game.
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and installing as an app.
- `docs/STORE.md`: how to publish to Google Play and the App Store later.

### Adding a game

1. Create `js/games/<id>.js` that calls `App.register(...)`. Use an existing game as a template.
2. Add its `<script>` tag to `index.html` and its path to `ASSETS` in `sw.js`.
3. Game-only settings: add `<li class="setting-row" data-game="<id>" hidden>` rows to the drawer in `index.html`. They only show inside that game.

## Install as an app (PWA)

The app can be installed and works offline. Install needs https, so use the GitHub Pages URL:

- **Android (Chrome):** menu (three dots) > **Install app** / **Add to Home screen**.
- **iPhone/iPad (Safari):** Share button > **Add to Home Screen**.
- **Desktop (Chrome/Edge):** install icon in the address bar.

When you change files, bump the `?v=` numbers in `index.html`, and `V` and `CACHE` in `sw.js`. Installed copies pick up the new version on the next launch after it has downloaded.

## Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source = GitHub Actions**.
3. The workflow in `.github/workflows/pages.yml` runs on every push to `main` (or run it manually from the Actions tab).
4. Open `https://<user>.github.io/<repo>/`.
