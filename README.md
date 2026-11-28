# Vishal Bharti — Portfolio

Live at **https://vishal-20264.github.io/NewPortfolio/**

The latest portfolio, with all the projects, images and videos.

A static site (HTML, CSS and JavaScript, no build step), hosted on GitHub Pages.

## Where things are

| What | File |
|---|---|
| Home page (sections, intro, contact, tool tags) | `index.html` |
| **Project content** — titles, taglines, descriptions, tags, credits, photos, videos | `projects.js` |
| Code that builds each project page | `project.js` (page: `project.html?id=<project-id>`) |
| Home page behaviour (project cards, menus) | `script.js` |
| Tools of My Trade sandbox | `tools.js` (tags live in `index.html`) |
| What I Do hanging cards | `whatido.js` |
| Styles | `styles.css`, `themes.css` (colours), `workshop.css` (project pages) |
| Resume | `assets/resume/Vishal-Bharti-Resume.pdf` |
| Images and videos | `assets/` — one folder per project in `assets/projects/` |

## Writing project text (`projects.js`)

- `**words**` makes words bold.
- `[words](https://…)` makes a link.
- A credit name can be `'Name'` or `{ name: 'Name', url: 'https://…' }`.
- The `tagline` is shown under the title and as the headline on the home page card.

## Updating the site

Edit the files, then commit and push to `main`. GitHub Pages republishes in a minute or two.
Keep every file under 100 MB (GitHub's limit); compress videos before adding them.

## Preview locally

```
python -m http.server 5517
```

Then open http://localhost:5517.
