# ClassTrack downloads

The download website for ClassTrack, attendance and parent alerts for coaching institutes and home tutors: https://purnendusinha24-design.github.io/classtrack/

Installers are attached to this repository's [Releases](https://github.com/purnendusinha24-design/classtrack/releases).
The program's source code is kept in a separate private repository; this repository holds only the website and the published installers.

## The website

Plain HTML, CSS and JavaScript with no build step.

- `index.html`: the page.
- `assets/js/platform.js`: device detection and the "wrong download" checks (pure functions).
- `assets/js/site.js`: wires detection, the latest release and the warning dialog into the page.
- `tests/platform.test.mjs`: detection tests over real browser user agents. Run with `node --test tests/*.test.mjs`.

The page reads the latest release from the GitHub API to show the version and file sizes, and disables a download that the release does not contain.
Download links use fixed asset names (`ClassTrack-macOS-AppleSilicon.dmg`, `ClassTrack-macOS-Intel.dmg`, `ClassTrack-Windows-x64-setup.exe`), so publishing a new release updates the site without editing it.

Preview locally:

```bash
python3 -m http.server 8642
```

Pushes to `main` run the tests and deploy to GitHub Pages (`.github/workflows/pages.yml`).

Inter font: SIL Open Font License, see `assets/fonts/OFL.txt`.
