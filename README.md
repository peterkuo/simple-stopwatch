# webSimpleStopwatch

**[Open webSimpleStopwatch](https://peterkuo.github.io/webSimpleStopwatch/)**

A two-button stopwatch for iPhone, iPad, Android phones and tablets, and desktop browsers. The fixed white digits show **minutes and seconds**. The digits fill the available width in portrait and expand in landscape. Reset turns coral red when available. Start is green and Pause is amber. The icons and labels also identify the actions. In landscape, the buttons sit near the lower corners for two-thumb use.

- Press **Start** to begin, **Pause** to hold the time and **Start** again to resume.
- **Reset** works only while stopped. The display stops at **99:59** and holds that time until you reset.
- A screen lock or app switch may suspend the display. When you return, elapsed time is recalculated from the device clock. Changing the system time can affect the result. The app requests a screen wake lock while running when available.

## Manual updates and offline use

Once cached, the website and Home Screen app keep the installed version. Choose **? → Check for updates and install** to check for and install a newer version. If the stopwatch is running or has a saved reading, the update takes effect on the next launch. Clearing browser data or losing the cache can load the newest release.

To keep a version, download its offline HTML before updating. The saved file stays on that version even when connected to the internet. Keep the old file and download a new copy after updating the website.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen. Launch once online over HTTPS to cache the app. Local network HTTP previews are for layout and controls.

Open **?** to select a language. Automatic uses the browser’s primary language or English if unsupported. Choose from 18 languages. The language preference, elapsed time and start timestamp stay in local browser storage when available. Clearing site data removes them. The HTML download contains no saved readings. The app has no analytics or third-party requests. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) logs visitor IP addresses for security.

[English](https://peterkuo.github.io/webSimpleStopwatch/?lang=en) · [繁體中文](https://peterkuo.github.io/webSimpleStopwatch/?lang=zh-TW) · [简体中文](https://peterkuo.github.io/webSimpleStopwatch/?lang=zh-CN) · [日本語](https://peterkuo.github.io/webSimpleStopwatch/?lang=ja) · [한국어](https://peterkuo.github.io/webSimpleStopwatch/?lang=ko) · [Español](https://peterkuo.github.io/webSimpleStopwatch/?lang=es) · [Português](https://peterkuo.github.io/webSimpleStopwatch/?lang=pt) · [Français](https://peterkuo.github.io/webSimpleStopwatch/?lang=fr) · [Deutsch](https://peterkuo.github.io/webSimpleStopwatch/?lang=de) · [Italiano](https://peterkuo.github.io/webSimpleStopwatch/?lang=it) · [Русский](https://peterkuo.github.io/webSimpleStopwatch/?lang=ru) · [Türkçe](https://peterkuo.github.io/webSimpleStopwatch/?lang=tr) · [العربية](https://peterkuo.github.io/webSimpleStopwatch/?lang=ar) · [हिन्दी](https://peterkuo.github.io/webSimpleStopwatch/?lang=hi) · [বাংলা](https://peterkuo.github.io/webSimpleStopwatch/?lang=bn) · [Bahasa Indonesia](https://peterkuo.github.io/webSimpleStopwatch/?lang=id) · [Tiếng Việt](https://peterkuo.github.io/webSimpleStopwatch/?lang=vi) · [ไทย](https://peterkuo.github.io/webSimpleStopwatch/?lang=th)

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4198
```

Open [the local preview](http://127.0.0.1:4198/). Use a fresh port for development if a previous version is cached. Run `node tools/icons.mjs` to regenerate the three PNG icons. After release authorization, use `node tools/publish.mjs` on clean main with the confirmed origin. Verify Pages separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
