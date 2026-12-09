# Publishing to the Play Store and App Store (later)

The app is a plain web app (PWA) with no build step. It was structured so the same files
can be wrapped as a store app later without a rewrite:

- **Relative paths and hash routes** (`#/find`), so it runs from any folder or URL, from `file://`, and inside an app wrapper. No server rewrites needed.
- **No network dependencies.** No CDNs, web fonts, analytics or ads. Everything is cached for offline use by `sw.js`.
- **Platform features behind one adapter.** Speech, sound and storage are only used through `App.speech`, `App.sound` and `App.store` in `js/app.js`. To use a native plugin, change those functions and nothing in the games.
- **Phone-ready layout.** Safe-area insets (notches), big tap targets, portrait manifest, and the phone's Back button returns to the home screen.
- **Kid-safe by default.** No links out of the app, no accounts, no data collected.

## Android (Google Play): Trusted Web Activity

This is the simplest path. A Trusted Web Activity (TWA) is a small Android app that opens the live PWA full screen in Chrome. Updates to the website reach the app with no store resubmission. Speech keeps working because Chrome supports the Web Speech API.

1. Generate the Android project with [PWABuilder](https://www.pwabuilder.com/) (paste the site URL) or with Google's [Bubblewrap CLI](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start).
2. **Prove you own the site with Digital Asset Links.** The file must be at `https://<domain>/.well-known/assetlinks.json`, at the root of the domain. Without it, the app shows a browser address bar.
   - On a GitHub Pages project site (`akashbadhe.github.io/Number-counter`), the root belongs to the `akashbadhe.github.io` repository. Either create that repo to hold `.well-known/assetlinks.json`, or move the app to a custom domain (recommended).
3. Create a Google Play developer account (one-time fee).
4. Because the app targets young children, Google Play's **Families policy** applies: declare the target age group, publish a **privacy policy** URL, and don't add ads or analytics SDKs that aren't certified for families.

## iPhone / iPad (App Store): Capacitor

Apple has no TWA equivalent, so the app has to be packaged with a wrapper such as [Capacitor](https://capacitorjs.com/), which bundles these files inside a native app.

- Needs a Mac with Xcode and an Apple Developer account (yearly fee).
- Apple rejects apps that are only a website in a wrapper (guideline 4.2, minimum functionality). The offline games help, but expect to show real app value.
- The Kids category has extra rules: no third-party analytics or ads, and a parental gate before any link out of the app or purchase.
- Test speech in the iOS web view. If it is unreliable, switch `App.speech` to a native text-to-speech plugin (for example `@capacitor-community/text-to-speech`).

Capacitor can also build the Android app. Android's system WebView has **no working Web Speech API**, so with Capacitor on Android, `App.speech` must use a native text-to-speech plugin. This is why TWA is the recommended Android path.

## Before submitting to either store

- Write a privacy policy page (even "we collect nothing" needs a URL).
- Prepare store screenshots, a 512×512 icon (`icons/icon-512.png`) and a short description.
- Consider a custom domain, so the TWA and the website share one stable address.
