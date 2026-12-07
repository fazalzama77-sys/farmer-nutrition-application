# Pashu Aahar

[Open the website](https://fazalzama77-sys.github.io/farmer-nutrition-application/) · [Download the Android APK](https://github.com/fazalzama77-sys/farmer-nutrition-application/releases/download/v1.2.0/Pashu-Aahar-v1.2.0.apk)

Pashu Aahar helps farmers and veterinary students check daily rations for adult female cattle, buffaloes, goats and sheep and compare batch mixes for chickens and pigs. The bilingual library has 182 feed entries, with regional names, processing information and species-specific alerts. Enter the current feed, compare a custom mix and see local prices and the actions suggested for any safety concern. The website includes an interactive 400 kg buffalo example. The Android APK bundles the web app for offline use.

The calculations use published reference tables and average feed composition. Independent animal nutrition review and physical Android-device testing are pending. See the [data audit](DATA.md) for the exact values, eligibility limits and sources.

## Project files

- [Web app source](web/)
- [Context and workflow](CONTEXT.md)
- [Feed data, calculations and sources](DATA.md)
- [Android releases](https://github.com/fazalzama77-sys/farmer-nutrition-application/releases)

For local web preview, run `node tools/serve.mjs` or double-click `START-WEB.bat` on Windows, then open [the local preview](http://127.0.0.1:4178/). The context document also describes the original Android development workspace.
