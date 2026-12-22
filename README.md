# askconductor.ai

The website for Conductor, an AI assistant for Logic Pro. Static HTML with no build step, served by
Cloudflare. Pushing to `main` deploys it. Files listed in `.assetsignore` aren't deployed.
App downloads are on this repo's [Releases](https://github.com/askconductor/conductor-website/releases).

## Preview locally

Serve the folder; opening the HTML files directly blocks the media from loading:

```
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/. Served locally, the forms post to an API on `127.0.0.1:8000`
(`?port=8001` for another port).

## Files

- `index.html`: the landing page
- `download.html`, `privacy.html`, `terms.html`, `privacy-request.html`: the other pages
- `visit.js`: visit counting, described on the privacy page
- `_redirects`: short links
- `media/`: images; `tools/`: media encoding

Conductor is made by Ask Conductor Inc. Contact: hello@askconductor.ai
