# Satyam Tripathi — Portfolio Universe

A retro-futurist, single-page portfolio built as a **full-3D universe**: scrolling
*flies the camera deeper into space*, parking at each section like a station on a
voyage — past a sun and a black hole, a floating astronaut, ringed planets with
moons, an asteroid belt, a pulsar, comets, and finally a wormhole at Contact.
Hand-coded, **zero build step, zero frameworks** (Three.js loads from a CDN) —
just open it and it runs.

Theme: *Perplexity-retro / cosmic* · Palette: black · orange · purple · blue/cyan · yellow · white.

---

## The 3D warp experience

- **Scroll = travel.** Each section is a floating station; scrolling warps you to
  the next one with warp-streaks, an FOV kick and a banking companion spaceship.
  Long sections (Projects, Skills…) scroll internally while you're parked.
- **Stations are scenery.** Hero: sun + black hole with live accretion disk ·
  About: nebula + drifting astronaut · Experience: ringed planet with two moons ·
  Research: ice planet + data crystals · Projects: asteroid belt + 7 project
  worlds · Skills: mini solar system · Education: gas giant + artificial
  satellite · Certs: golden star cluster · Awards: pulsar · Beyond: comets ·
  Contact: wormhole portal.
- **HUD + station rail.** Bottom-left shows your sector and depth (in light
  years); the dot rail on the right warps straight to any station. The navbar
  links warp too.
- **Graceful fallback.** No WebGL, `prefers-reduced-motion`, or the Three.js CDN
  being unreachable → the site automatically renders as the classic 2D version
  (`js/background.js`). Nothing breaks offline.

All of the 3D engine lives in `js/space3d.js` + `css/space3d.css`.

---

## Run it

**Option A — just open the file**
Double-click `index.html`. Everything works offline (fonts load from Google Fonts when online).

**Option B — local server (recommended, needed for the YouTube/Vimeo video to autoplay reliably)**

```bash
# from inside the portfolio_website folder
python -m http.server 8080
# then visit  http://localhost:8080
```

or with Node:

```bash
npx serve .
```

---

## The ONLY file you edit: `js/config.js`

All your content and links live in one place. Search the file for **`TODO`** to find
every placeholder you said you'd fill in later.

### 1. The landing "About Me" video (autoplays, muted)
In `config.js` → `aboutMe`:

```js
aboutMe: {
  type: "youtube",          // "youtube" | "vimeo" | "file"
  video: "",                // <-- paste your link or ID here
  poster: "",               // optional thumbnail
  caption: "TRANSMISSION // ABOUT ME",
}
```

- **YouTube:** paste the full URL (`https://youtu.be/XXXX`, `https://www.youtube.com/watch?v=XXXX`) or just the ID. Set `type: "youtube"`.
- **Vimeo:** paste the URL or numeric ID. Set `type: "vimeo"`.
- **Local file:** drop an `.mp4` into `assests/`, set `type: "file"` and `video: "assests/about_me.mp4"`.

Until you add a link, a styled "Signal locking…" CRT placeholder shows in its place.
> Browsers only autoplay **muted** video — that's handled for you.

### 2. The 7 project "Watch Demo" links
In `config.js` → `projects[]`, each project has `demo: ""`. Paste each video link there.
Empty demos show a **"SOON"** badge automatically; filled ones become live buttons.

### 3. Social links
`config.js` → `socials`: GitHub is set. Paste your full **LinkedIn**, **Hugging Face**,
and **Kaggle** URLs (marked `TODO`).

### 4. Your CV / résumé
`config.js` → `resume` points to `assests/CVAI (4).pdf`. Replace the filename if you
upload a newer CV. The **Download CV** buttons use it automatically.

---

## What's inside (the 6+ animations)

1. **Black hole** — event horizon, glowing photon ring, and a spiralling accretion disk (`background.js`).
2. **Parallax starfield** — depth layers that drift with your mouse and twinkle; nearby stars bend toward the black hole's gravity.
3. **Shooting stars / comets** — streak across the sky on a timer.
4. **Constellation cursor** — move the mouse and bright stars wire themselves into a live network (GitHub-stars vibe).
5. **Skills solar system** — 4 colored planets, skills orbiting as satellites on two rings; hover a system to pause it.
6. **Apple-style scroll** — reveal-on-scroll, hero parallax, a glitch name, a typing role rotator, a synthwave grid floor, a CRT scanline overlay, and 3D-tilt project cards.

Respects `prefers-reduced-motion` for accessibility.

---

## File map

```
portfolio_website/
├── index.html            # structure (+ 3D-mode bootstrap)
├── css/
│   ├── style.css         # the whole theme
│   └── space3d.css       # 3D-mode panels, HUD, station rail
├── js/
│   ├── config.js         # <-- YOUR CONTENT + LINKS (edit this)
│   ├── space3d.js        # the 3D warp engine + WebGL universe
│   ├── background.js     # classic 2D universe (automatic fallback)
│   ├── skills.js         # the solar-system builder
│   └── main.js           # renders content + all interactions
└── assests/
    └── CVAI (4).pdf      # your CV (downloadable)
```

---

## Deploy to GitHub Pages

1. Push the `portfolio_website` contents to a repo (e.g. `SKT799/portfolio`).
2. Repo → **Settings → Pages** → Source: `main` branch, `/root`.
3. Your site goes live at `https://SKT799.github.io/portfolio/`.

> Tip: a custom domain can be added in the same Pages settings.
