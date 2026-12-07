# Pashu Aahar

Pashu Aahar v1.2.0 checks livestock feed in Hindi and English. It compares one adult cow, buffalo, goat or ewe's intake with daily references and screens individual chicken and pig feed batches against stage references. Farmers see any action to take before the nutrient table and price. Students and advisers can open the ingredient breakdown, source links and [data audit](DATA.md).

## Using the app

1. Select the animal. For a ruminant, enter body weight, milk or nursing status and reproductive stage. Cow and buffalo profiles accept milk yield and fat. Use the built-in 400 kg buffalo example to explore the process. For chickens select the broiler or layer stage. For pigs choose growth or breeding stage and enter body weight for the growing-pig reference.
2. Enter the feeds and any concerns about the batch or the animal. Weigh ruminant feed as it is offered per animal-day. For chickens and pigs enter the amounts used in a single batch. Prices are optional and use rupees per kg.
3. Read the feed alerts and compare nutrients. Use **Custom mix** to make a second comparison. Enter label or lab values for the exact feed and unit when available. For chickens and pigs the result shows nutrient concentrations and cost per kg. The first action for a suspect batch is to set it aside and contact a veterinarian for advice. Call a veterinarian immediately for illness or suspected poisoning.
4. Eligible ruminant profiles can use **Suggested mix** with the feeds available on the farm. Choose an amount close to the present ration or the least-cost modelled option. The app lists exclusions and any amount or price changes. Ask a veterinarian or animal nutritionist to review the candidate and the timing of feed changes.
5. Search the feed library by English, Hindi or a common regional name. Choose a species to see its alerts and expand an ingredient for the exact feed form, estimated values and source. The library includes separate forms of rice bran, oilcakes, forage, silage and distillers' grains.

## Open or rebuild

- Install `output/Pashu-Aahar-v1.2.0.apk` on Android 7 or later with an up-to-date Android System WebView. The calculations, image, interface, data and storage are packaged locally. The optional Hindi and English read-aloud uses an installed offline Android text-to-speech voice. [APK download](https://github.com/fazalzama77-sys/farmer-nutrition-application/releases/tag/v1.2.0)
- Open [the website on GitHub Pages](https://fazalzama77-sys.github.io/farmer-nutrition-application/).
- On Windows, double-click `START-WEB.bat` with Node.js installed. It opens the local web app at `http://127.0.0.1:4178`. Keep the launcher window open. The `web/` directory is also ready for a static host.
- Double-click `BUILD-APK.bat` to assemble and verify a signed release with the installed Android SDK, Build Tools 35.0.0 and a Gradle-compatible JDK. The first build can require the Gradle distribution and dependencies. Keep the app's dedicated signing identity at `%LOCALAPPDATA%\PashuAahar\Signing` for compatible APK upgrades. Its password file is protected by Windows DPAPI for the local Windows account.
- Run `node --test tools/nutrition.test.mjs` to check the nutrition model. After changing feed values or constants, run `node tools/generate-data-audit.mjs` and rebuild the APK so it embeds the same version.

## App structure

- `web/index.html`, `web/styles.css`, `web/app.mjs`, `web/strings.mjs`, `web/health-strings.mjs` and `web/ui.mjs` form the bilingual HTML, CSS and JavaScript interface.
- `web/data.mjs` and `web/india-feeds.mjs` hold the feed catalogue and ruminant references. `web/monogastric.mjs` defines chicken and pig comparisons. `web/health.mjs` holds species-specific alert logic and clinical references. `web/nutrition.mjs` applies them and `web/linear.mjs` solves constrained mixtures.
- `app/` is the Android shell. It serves the same files into a local WebView and connects the result to the device's offline speech engine. The web version uses the browser's speech engine if a voice is available.
- Drafts, custom labels and saved rations stay in the device's local app storage. The draft for each species is kept when switching animals. The browser and APK have separate stores. Removing app data clears its saved rations.
- [Buffalo photograph](web/assets/buffalo-farm.webp) comes from the built-in ImageGen tool. The redesign places it alongside the heading on desktop and below the introduction on mobile.

Image prompt:

> Use case: photorealistic-natural. Ultra-wide landscape documentary photograph for the homepage of an Indian dairy feeding app. A healthy black Murrah water buffalo with characteristic short tightly curling horns in the right half, three-quarter face in a modest dairy farm next to fodder fields in western Uttar Pradesh, an authentic rural setting, very soft green dawn light and golden haze. On the left half only deep green softly shaded out-of-focus vegetation and ample dark negative space for white web text that will be added separately. Elegant natural earthy tones (forest green, olive, wheat gold), natural anatomy, approachable animal. Image needs to remain legible after a wide 3:1 crop as well as a tighter mobile crop. No lettering, watermarks, graphic adornments, people, or extra animals.

## Intended coverage

Ruminant references cover adult females. Automatic mixtures require known intake and a profile eligible for the reference model. Goats and sheep can be checked during pregnancy and lactation, with automatic mixtures limited to dry, non-pregnant adults with known intake. Chicken and pig modes compare the user’s mixes and use separate phosphorus and energy fields. Complete formulation, feeding directions, supplement choice and clinical evaluation require expert review. Missing nutrients are marked in the result. The app screens for rumen conditions and possible hazards without measuring rumen pH, nutrient digestibility or toxins in a specific batch.

See [DATA.md](DATA.md) for the exact data, assumptions, unit conversions and app-specific rules. An independent nutrition review and a farmer usability trial are pending.
