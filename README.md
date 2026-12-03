<p align="center">
  <img src="docs/screenshots/main.jpg" width="300" alt="Krishna new tab page showing a search bar and four shortcut tiles over a coastal wallpaper">
</p>

<h1 align="center">Krishna</h1>

<p align="center">
  A quiet, fast new-tab page for the web.
</p>

<p align="center">
  <a href="https://viyoga.github.io/krishna/"><strong>Live demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/viyoga/krishna/issues">Issues</a>
  &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a>
</p>

Krishna replaces the browser's default new-tab page with one search field, a
small grid of the sites you actually use, and five rotating wallpapers. The
customization sheet is translucent and stays out of the way. There is no build
step, no framework, no account, and no analytics.

## Features

- **Search or navigate.** Type a query and Krishna searches the web; type a
  domain and it opens the site directly.
- **Four shortcut tiles.** Add, remove, and undo from the edit sheet. Tiles use
  bundled monochrome icons, with a favicon or letter fallback.
- **Five wallpapers, shuffled.** A scene is chosen at random on every load and
  revealed with a random fade, zoom, or slide transition.
- **Your own images.** Add a wallpaper from your device. It is downscaled and
  stored locally, then joins the rotation.
- **Glass that stays quiet.** Square corners, translucent tiles, a blurred
  sheet, and a dark-only palette that ignores forced-dark extensions.
- **Made for phones and keyboards.** Triple-tap anywhere to open the panel, or
  type `/` or `/edit` and press Enter. Safe-area insets and the visual viewport
  are handled.
- **Tiny and dependency-free.** Vanilla HTML, CSS, and JavaScript. No framework,
  no package manager, and no build step.
- **Instant repeat launches.** A small service worker caches wallpapers, fonts,
  and icons after the first request. The app itself stays network-first, so
  updates still land on the next load.

## A closer look

| Wallpapers | Shortcuts | New shortcut |
| :---: | :---: | :---: |
| <img src="docs/screenshots/wallpapers.jpg" width="240" alt="Wallpaper picker with five thumbnails and an Add image button"> | <img src="docs/screenshots/shortcuts.jpg" width="240" alt="Shortcut list with glass icons and a new-shortcut form"> | <img src="docs/screenshots/new-shortcut.jpg" width="240" alt="New shortcut form with name and address fields"> |
| Shuffle the five built-in scenes or add your own. | Remove a shortcut instantly, with an undo toast. | Name and address fields save automatically. |

## Using it

### Search

Type a normal query to search with Google. If the text looks like a domain
(for example `github.com`), Krishna opens it directly instead.

### Customize

Open the edit sheet by typing `/` or `/edit` in the search field and pressing
Enter, or by triple-tapping anywhere on a touch screen. Tap the dimmed area to
close it.

- **Background:** pick one of the five wallpapers, or tap **Add image** to add
  your own. Custom images are resized to a maximum side of 1400 px and stored in
  `localStorage`.
- **Shortcuts:** tap the trash icon to remove a shortcut. An undo toast stays
  open for five seconds.
- **New shortcut:** enter a name and an address such as `reddit.com`. The
  address is normalized to `https://` automatically.

Everything saves as you go. There is no save button.

## Design notes

- **Square corners.** `border-radius: 0` is applied deliberately across the
  page. The glass panels rely on edges and hairlines, not pills.
- **Glass, not glare.** Tiles and the edit sheet use low-opacity fills and
  backdrop blur. The panel background is intentionally left alone so the
  wallpaper stays readable.
- **Dark only.** `color-scheme: dark` and `<meta name="darkreader-lock">` keep
  browser themes and Dark Reader from recoloring the glass.
- **Wallpaper transitions.** Two stacked background layers crossfade with one of
  seven motion presets: fade, zoom in, zoom out, slide left, slide right, rise,
  and fall. Effects are chosen at random and never repeat back to back.
- **Reduced motion.** CSS transitions are disabled when the operating system
  asks for reduced motion.

## Under the hood

| Path | Purpose |
| --- | --- |
| `index.html` | Page shell, search form, tiles, and edit sheet |
| `style.css` | Design tokens, glass surfaces, layout, and motion |
| `script.js` | State, shortcuts, wallpaper engine, and panel behavior |
| `sw.js` | Cache-first static assets for fast repeat launches |
| `walls/` | Five full wallpapers and five small thumbnails |
| `icons/` | Monochrome SVG shortcut icons |
| `fonts/` | Self-hosted Iosevka Nerd Font Mono (regular and bold) |

State lives in two `localStorage` keys:

- `sp_state` — the shortcut list
- `sp_imgs` — custom wallpapers, stored as data URLs

A legacy `sp_img` value is migrated automatically.

## Run locally

```bash
git clone https://github.com/viyoga/krishna.git
cd krishna
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

No packages, bundler, or environment variables are required.

## Deploy

Krishna is a static bundle. Upload the repository root to GitHub Pages,
Netlify, Vercel, Cloudflare Pages, or any other static host.

Keep `.nojekyll` when deploying to GitHub Pages so the `walls/` and `fonts/`
folders are served as-is.

## Privacy

There is no backend, no account, and no analytics. Shortcuts and custom
wallpapers stay in your browser's local storage. Shortcuts without a bundled
icon request a favicon from DuckDuckGo, and searches are sent to Google. All
other assets are served from the same origin.

## Credits

- Typeface: [Iosevka Nerd Font Mono](https://github.com/be5invis/Iosevka),
  self-hosted as a subset.
- Wallpapers and icons are bundled with the project.
