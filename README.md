# Abijith: portfolio

A portfolio told as a comic you can step inside. Each project is a scene: Sentinel, AbiLang, Seraph and SHAR.

Unofficial fan tribute. Dune and its images belong to their respective owners.

## Run it

It is a plain site with no build step.

```
cd site
python -m http.server 5178
```

Then open http://localhost:5178.

## What is where

- `site/` is everything that gets published. `plain.html` is the text-only version.
- `blender/` holds the scripts that made the pictures. The renders themselves are not included.
- `tests/` checks the Seraph quote rule, the AbiLang copy and the SHAR game: `node tests/quotes.mjs`, `node tests/tower.mjs`.

The earlier football-themed site is in the `football-portfolio` branch.
