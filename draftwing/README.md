# Draftwing

A browser-based resume checker for students applying to colleges, scholarships and internships. It includes 60 original practice examples and feedback prompts. Scores describe how a draft matches the selected cues or supplied text. They do not estimate admission chances.

## Build locally

Run these commands from the draftwing folder using Node.js 22.13 or higher.

```sh
npm install
npm run build
```

The build checks the catalog and scoring rules, copies the local PDF.js modules and produces three files under `out/`. Running the build does not deploy a site.

- Open `Draftwing.html` to try the full checker offline in a modern browser.
- Open `Draftwing-Studio.html` locally to edit the headline, creator profile, links, picture and plan preview. Use Save edits for a private settings file. Load it in Studio next time. Download site packages a new ZIP.
- `Draftwing-Hostinger.zip` is the initial site with default settings. Extract only the site ZIP into the intended empty website root. Check that index.html, .htaccess and vendor/ are directly inside that folder. Back up previous content before updates.

Keep Studio, private settings and any real student documents out of the public website and repository. Only include a photo or contact link intended to be public. Plans are illustrative. There is no billing, sign-up or payment processing.

## Code

The site source is in `release/`. Edit the examples in catalog.js and run `npm test` to check scoring. Editor controls and the export logic live in editor.html and editor.js. When adding a file, review pack.cjs so that only intended site files get bundled. The bundled fonts include their original licenses. The build includes PDF.js and its license in the site ZIP.
