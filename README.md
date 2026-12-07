# Pashu Aahar

[Open the website](https://fazalzama77-sys.github.io/farmer-nutrition-application/) · [Download the Android APK](https://github.com/fazalzama77-sys/farmer-nutrition-application/releases/download/v1.3.0/Pashu-Aahar-v1.3.0.apk)

Pashu Aahar helps farmers and veterinary students check feed for cattle, buffaloes, goats, sheep, chickens and pigs. Results show nutrient bars, estimated cost and a concise feed alert with details on tap. Ruminant profiles include females, intact males and castrated males, with nutrient comparisons where suitable references are available. The Hindi and English library includes 182 feeds. Try the built-in 400 kg buffalo example or enter your own feeds. The Android APK works offline.

The calculations use published reference tables and average feed composition. Independent animal nutrition review and physical Android-device testing are pending. See the [data audit](DATA.md) for the exact values, eligibility limits and sources.

## Project files

- [Web app source](web/)
- [Context and workflow](CONTEXT.md)
- [Feed data, calculations and sources](DATA.md)
- [Android releases](https://github.com/fazalzama77-sys/farmer-nutrition-application/releases)

For local web preview, run `node tools/serve.mjs` or double-click `START-WEB.bat` on Windows, then open [the local preview](http://127.0.0.1:4178/). The context document also describes the original Android development workspace.
