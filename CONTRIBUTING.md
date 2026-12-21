# Contributing

Open an issue with a sound name, the exported preset, browser version, and expected and actual behavior. Include a short clip if helpful and yours to share.

For changes, edit the files under src or skills/opensfx/scripts. The engine and score bank are shared by both clients. Keep existing sound names stable because the editor uses them in presets. A score contains category, name and events. Each event has a start tick and parallel arrays of note, volume and duty. See arrange() for cues with custom phrases.

Run `node build.cjs` and `node test.cjs`. Include the rebuilt index.html in the pull request. For audio changes, compare a factory cue, a variation and a saved JSON round trip. For UI changes, check desktop and phone widths. Describe your checks and include a screenshot or audio example when relevant. Keep third-party notices intact.
