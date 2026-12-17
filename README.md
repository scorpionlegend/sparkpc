# SparkPC suite website

**Live site:** <https://scorpionlegend.github.io/sparkpc/>

A static, multi-page GitHub Pages site that connects the SparkPC products:

- **SparkPC Antivirus** - `https://github.com/scorpionlegend/sparkpc-antivirus`
- **SparkPC Tuneup** - `https://github.com/scorpionlegend/sparkpc-tuneup`
- **SparkPC Commander** - `https://github.com/scorpionlegend/sparkpc-commander`

The site has a shared header/footer, product pages, a consolidated downloads page, and a custom 404 page. It is plain HTML, CSS, and a small amount of JavaScript - no build step.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Suite homepage |
| `antivirus.html` | SparkPC Antivirus product page |
| `tuneup.html` | SparkPC Tuneup product page |
| `commander.html` | SparkPC Commander product page |
| `downloads.html` | All download links in one place |
| `404.html` | GitHub Pages fallback page |

## Preview locally

From this folder:

```powershell
py -m http.server 8000
```

Then open <http://localhost:8000>. (Any static server works; the icon sprite and relative links are easiest to test over HTTP.)

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Open **Settings → Pages**.
3. Choose **GitHub Actions** as the source (a deployment workflow is included at `.github/workflows/pages.yml`), or choose **Deploy from a branch** and publish the root of your default branch.
4. The project URL will be `https://<user>.github.io/<repo>/`.

All internal links are relative, so the site works at a project path as well as at a user/organization root.

## Product links used

- Commander product site: <https://scorpionlegend.github.io/sparkpc-commander/>
- Antivirus product site: <https://scorpionlegend.github.io/sparkpc-antivirus/>
- Tuneup docs: <https://github.com/scorpionlegend/sparkpc-tuneup#readme>
- GitHub profile/org: <https://github.com/scorpionlegend>

## Assets

Product icons and screenshots were pulled from the public SparkPC repositories. Copies live in `assets/products/` and `assets/screenshots/` so the site is self-contained.
