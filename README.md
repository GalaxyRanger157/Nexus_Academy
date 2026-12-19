# Nexus Academy

A browser-based learning and project-sharing prototype for HTML, CSS, and JavaScript.

## Run locally

Open `index.html` in a browser, or start a local server from the repository folder:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Run on GitHub Pages

https://galaxyranger157.github.io/Nexus_Academy/

## Pages

- `index.html` — Home and an introduction to Nexus Academy
- `browse.html` — Community project gallery, sortable by hot, top, recent, and oldest
- `learn.html` — JavaScript and HTML + CSS course catalog
- `profile.html` — Learner profile, courses in progress, programs, and activity stats
- `editor.html` — Create a webpage or JavaScript program

Individual course lessons, program details and discussions, and local account settings are also available from those pages.

Profiles, course progress, programs, votes, and discussions are stored in the current browser's `localStorage`. This is a front-end prototype, not a secure account system or a shared online database. Data is not synced between browsers or visitors.
