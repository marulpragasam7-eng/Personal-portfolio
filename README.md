# Personal Portfolio (Static)

A fast, responsive personal portfolio using plain HTML, Tailwind CSS via CDN, and vanilla JavaScript. Includes sections for About, Projects, Skills, and a Contact form with dark mode and scroll‑in animations.

## Customize
- Open `index.html` and replace placeholders: name, links, image, resume path, social URLs.
- Update projects inside the `#projects` section.
- Replace the contact `FORM_ENDPOINT` in `script.js` with your Formspree form ID.
- Add your resume to `assets/Your-Resume.pdf` and update the link text.

## Run locally
- No build steps required. Just open `index.html` in your browser.

## Deploy
- Netlify: drag‑and‑drop the folder into the dashboard.
- GitHub Pages: push to a repo and enable Pages (use `main` branch, `/root`).
- Vercel: import the repo as a static site.

## Dark mode
- Uses a toggle with `localStorage` to remember preference, defaulting to system preference.

## Contact form
- Powered by Formspree. Create a form and replace the `FORM_ENDPOINT` constant in `script.js`. 