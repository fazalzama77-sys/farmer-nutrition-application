# Pashu Aahar

Pashu Aahar compares the feeds one adult cow, buffalo, goat or ewe eats with reference values for her species and stage. A student can open the same result to see individual feed contributions and source links. Version 1.1.0 uses Hindi and English, with language selection available throughout.

## Using the app

1. Choose a cow, buffalo, goat or sheep. Enter body weight, milk or nursing status, and reproductive stage. Cow and buffalo profiles can use milk yield and fat. The goat and sheep references use stage-specific tables. There is a built-in 400 kg buffalo example.
2. Add the current feeds, their daily as-fed amounts and any batch concerns. Optional prices are rupees per kg.
3. View the nutrient comparison and feed alerts. In **Custom mix**, copy or build a mix and compare its amounts with today's feed. A lab or feed-label entry can replace generic composition for manual comparison.
4. In **Suggested mix**, enter how much of each available feed can be used. Choose closest to today's diet or lowest cost. The output is a candidate for review and includes any changes from the current feed. It can be checked, listened to and saved.
5. Use the feed library to find an ingredient by its English or local name. Open an entry to see the feed form, the reference and any alerts.

## Open or rebuild

- Install `output/Pashu-Aahar-v1.1.0.apk` on Android 7 or later with an up-to-date Android System WebView. The calculations, image, interface, data and storage are packaged locally. The optional Hindi and English read-aloud uses an installed offline Android text-to-speech voice.
- On Windows, double-click `START-WEB.bat` with Node.js installed. It opens the local web app at `http://127.0.0.1:4178`. Keep the launcher window open. The `web/` directory is also ready for a static host.
- Double-click `BUILD-APK.bat` to assemble and verify a signed release with the installed Android SDK, Build Tools 35.0.0 and a Gradle-compatible JDK. The first build can require the Gradle distribution and dependencies. Keep the app's dedicated signing identity at `%LOCALAPPDATA%\PashuAahar\Signing` for compatible APK upgrades. Its password file is protected by Windows DPAPI for the local Windows account.
- Run `node --test tools/nutrition.test.mjs` to check the nutrition model. After changing feed values or constants, run `node tools/generate-data-audit.mjs` and rebuild the APK so it embeds the same version.

## App structure

- `web/index.html`, `web/styles.css`, `web/app.mjs`, `web/strings.mjs` and `web/ui.mjs` form the bilingual HTML, CSS and JavaScript interface.
- `web/data.mjs` holds versioned feed composition, target tables, limits and alerts. `web/nutrition.mjs` applies them. `web/linear.mjs` solves constrained mixtures.
- `app/` is the Android shell. It serves the same files into a local WebView and connects the result to the device's offline speech engine. The web version uses the browser's speech engine if a voice is available.
- Drafts, custom labels and saved rations stay in the device's local app storage. The browser and APK have separate stores. Removing app data clears its saved rations.
- [Buffalo photograph](web/assets/buffalo-farm.webp) comes from the built-in ImageGen tool. The redesign places it alongside the heading on desktop and below the introduction on mobile.

Image prompt:

> Use case: photorealistic-natural. Ultra-wide landscape documentary photograph for the homepage of an Indian dairy feeding app. A healthy black Murrah water buffalo with characteristic short tightly curling horns in the right half, three-quarter face in a modest dairy farm next to fodder fields in western Uttar Pradesh, an authentic rural setting, very soft green dawn light and golden haze. On the left half only deep green softly shaded out-of-focus vegetation and ample dark negative space for white web text that will be added separately. Elegant natural earthy tones (forest green, olive, wheat gold), natural anatomy, approachable animal. Image needs to remain legible after a wide 3:1 crop as well as a tighter mobile crop. No lettering, watermarks, graphic adornments, people, or extra animals.

## Intended coverage

This version uses adult female profiles. Automatic mixtures require known intake and a profile eligible for the reference model. For goats and sheep the app can check rations during pregnancy and lactation. Its automatic mixture feature covers dry, non-pregnant adults with known intake. The macronutrient and selected mineral checks mark incomplete comparisons. Feed safety and batch suitability require measurement and expert review.

See [DATA.md](DATA.md) for the exact data, assumptions, unit conversions and app-specific rules. An independent nutrition review and a farmer usability trial are pending.
