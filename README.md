# Oluwatobi Melvyn Mayungbo — Portfolio

Personal site of a machine learning engineer working on time-series and sequence models for fraud detection, payments and risk.

A single static page: plain HTML, CSS and JavaScript, no build step and no dependencies.

## What's on the page

- **Hero** with an interactive card comparing the fraud model before and after adversarial drift
- **Selected work**: four projects, each with a hand-drawn illustration, key results and links
- **Approach**, **Journey** and **Toolkit**
- **Contact**, closing with a favourite quote

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy with GitHub Pages

1. On GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Pick the `main` branch and the `/ (root)` folder, then **Save**.

The site goes live at `https://<username>.github.io/<repository>/` within a minute or two.

## Structure

```
index.html                     page content and project illustrations (inline SVG)
assets/css/styles.css          layout, colours and type
assets/js/main.js              embedding plot, drift toggle, scroll reveals
assets/files/                  CV (PDF)
assets/favicon.svg
```

Colours: sage `#9CAF88`, off-white `#F7F5EF`, tomato `#E8412C`, ink `#1F2A1E`.
Fonts: Instrument Serif, Inter and JetBrains Mono (Google Fonts).
