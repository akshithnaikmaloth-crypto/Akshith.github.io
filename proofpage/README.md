# Proofpage

[Open Proofpage](https://proofpage-students.vercel.app/) · [Application planner](https://proofpage-students.vercel.app/#planner)

Students can turn projects into resume bullets, review a draft, compare versions, and save a checklist or a calendar reminder for an application deadline. The 60 examples illustrate how to describe real contributions. The subscription comparison is a preview. There is no paid checkout.

## Build locally

From the repository root with Node.js 22.13+ or 24 and npm installed, run

```sh
cd proofpage
npm install
npm run build
```

Serve the generated `dist` directory over HTTP. For example, with Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and open [localhost](http://127.0.0.1:8000/).

## Project layout

- `source/` contains the website, fonts, and font licenses.
- `build.cjs` checks the examples, page links, and planner interactions before copying the site and PDF.js browser files into `dist/`.
- `vercel.json` defines the HTTP headers. For a separate Vercel deployment use `proofpage` as the root, `npm run build` as the build command and `dist` as the output directory.

The site processes drafts in the browser. Keep personal resumes and credentials out of this public repository.
