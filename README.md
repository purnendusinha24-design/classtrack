# ClassTrack downloads (moved)

ClassTrack moved to https://shivermare-art.github.io/classtrack/ (repository: https://github.com/shivermare-art/classtrack).
This repository's website only forwards visitors to the new address; its releases stay available for old links.

The old installers remain attached to this repository's [Releases](https://github.com/purnendusinha24-design/classtrack/releases), so direct download links published before the move keep working.

## The website

Plain HTML with no build step, served at https://purnendusinha24-design.github.io/classtrack/.

- `index.html`: forwards to the new website.
- `connect/index.html`: forwards to the new website's `connect/` page, where a phone types the 8-character phone code shown by ClassTrack 1.2.0 under **Connect phones**.

Each page forwards with a meta refresh and with `location.replace`, which keeps the query string and hash, and shows a plain link in case neither runs.
Both are marked `noindex` and name the new address as canonical.

`assets/` and `tests/` are what the website used before the move.
The forwarding pages do not load them; they stay so the workflow's tests and deploy step keep passing.

Run the tests with `node --test tests/*.test.mjs`.

Preview locally:

```bash
python3 -m http.server 8642
```

Pushes to `main` run the tests and deploy to GitHub Pages (`.github/workflows/pages.yml`).

Inter font: SIL Open Font License, see `assets/fonts/OFL.txt`.
