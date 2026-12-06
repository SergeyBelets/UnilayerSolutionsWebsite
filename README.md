# UniLayer Solutions website

Static, bilingual (EN `/en/`, RU `/ru/`) site with a language chooser at `/`. No client-side JavaScript, no browser storage.

## Layout

- `config.js` — the single point of configuration (contacts, ULR parameters, audit links, sources, forbidden phrases).
- `content/en.js`, `content/ru.js` — page content; external values are `{cfg:path}` placeholders.
- `src/styles.css` — styles.
- `scripts/build.mjs` — generator, writes `dist/`.
- `scripts/check.mjs` — verification; `--release` fails on any unset value.
- `scripts/deploy.sh` — S3 sync + CloudFront invalidation; leaves the `old/` prefix alone.

## Commands

    npm run build           # build dist/
    npm run check           # build + checks (unset values show as red markers)
    npm run check:release   # build + checks, fails while any config value is null
    npm run deploy          # release check, then deploy (needs SITE_BUCKET, CLOUDFRONT_DISTRIBUTION_ID)

## Open lines to fill in `config.js` before release

`site.origin`, `contact.email`, `ulr.contractAddress`, `ulr.issueDate`, and for each audit `reportUrl` and `commit`.
