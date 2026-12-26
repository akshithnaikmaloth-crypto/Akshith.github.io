# Verbloom

A personal portfolio project for comparing a resume against a job description. Made by Akshith Naik Maloth.

## Run the demo

[Open the demo](https://verbloom-one.vercel.app) or build locally in the verbloom directory with Node.js 22.13+ or 24. Run `npm install --ignore-scripts --omit=optional`, then `npm run build`. Serve the site directory, for example with `python -m http.server 8080 --bind 127.0.0.1 --directory site`, and open http://127.0.0.1:8080/. Choose Sample report to try the coach without supplying personal information.

## Design

- The checker extracts text from supported documents in the browser. Review the extracted text before using it, especially for multi-column files. Scanned pages need separate OCR.
- Keyword coverage counts distinct job terms found in the resume after filtering common words. Synonyms can be missed. This is a transparent heuristic, not a hiring prediction.
- The coach provides guided edits, interview practice and a cover letter outline. Where supported, it can use an already available on-device language model with explicit opt-in.
- No sign-up, paid checkout, resume database or external AI key is required. All examples are fictional. Never commit personal documents, credentials or API keys here.

The build copies the pinned PDF.js package and its Apache 2.0 license to site/vendor. The site is static. Deploy the site directory without a server runtime. No real resumes, uploaded documents or chat history are included in this project.
