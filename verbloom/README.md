# Draftwing

[Open the student resume checker](https://verbloom-one.vercel.app/) · A personal portfolio project by Akshith Naik Maloth

Select College, Scholarship or Internship. Choose one of 36 practice checklists or paste an actual application prompt. Paste a draft or upload a document, review the extracted text and open the report. View sample uses a fictional project and preserves existing input.

## What the report measures

- A practice checklist matches six topics. Each topic counts once if any of its listed wordings is present. Click a topic to see the alternatives and matching text.
- Custom prompts compare distinct, case-insensitive terms and ignore common filler and standalone numbers. A match is a wording signal only. The app cannot predict admissions, scholarship awards, hiring or an employer’s screening score.
- The 36 focus areas, writing prompts and before/after examples in catalog.js are original practice material. They do not represent institutional requirements. Never use sample statistics as your own.
- The guided coach relies on rules and templates. A browser with an already installed language model may offer opt-in local AI. Check all edits and replace placeholders with verified details.
- Review happens in the browser. The app does not store resumes or account data. Downloads remain on the device. PDF import needs a readable text layer and file layouts can affect extraction.
- The Plus plan and monthly/yearly switch are an interface concept. There is no sign-up, payment processing, subscription or waitlist.

## Build and test

Use Node 22.13+ on Linux. Run `npm install`, `npm test`, then `npm run build`. To run the optional headless Chromium smoke tests after building, run `npm run test:browser`. The tests use loopback and fictional text. For a local preview run `python3 -m http.server 8080 --bind 127.0.0.1 --directory site`.

Deploy only the contents of `site/` to a static host. Serve .mjs files as JavaScript. PDF.js and the font files are served locally with their licenses under vendor. The build converts the original PNG artwork into WebP. The historical folder name and demo URL are retained for existing links.

Keep private documents, credentials, user data and payment information out of this public repository.
