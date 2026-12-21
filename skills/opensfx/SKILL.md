---
name: opensfx
description: Find, customize and render OpenSFX retro chip sounds for games. Use for game audio requests such as UI bleeps, jumps, weapon impacts, pickups, spell effects, short jingles or integrating these cues into an existing game.
---

# OpenSFX

Run the included Node 18+ script by its path relative to this skill. Resolve the destination relative to the target game. No server, browser, network or npm install is required.

```sh
node scripts/sfx.cjs list
node scripts/sfx.cjs list pickups
node scripts/sfx.cjs controls
node scripts/sfx.cjs render star-coin audio/coin.wav pitch=2 speed=112
node scripts/sfx.cjs preset saved.json audio/custom.wav
```

1. Inspect the game's audio folder, naming convention and existing event hooks. Pick a sound ID from the catalog. Use `list` without a filter if a phrase finds nothing.
2. Start with the factory sound. For variants, render named siblings with small integer differences such as pitch=-2, pitch=0 and pitch=2. For heavier hits, lower pitch and adjust punch. Preserve pitch for melodic rewards in a fixed key. The controls command prints each label, inclusive limits and unit or menu choices. Menu indices start at zero. Changes to absent voices have no effect.
3. The renderer creates parent directories and refuses to overwrite files. Use a fresh path. It returns JSON with duration and a preset object. Save just that object as JSON for the editor's Load action. WAVs are mono 48 kHz 16-bit PCM. Include the bundled MIT notice when distributing the assets.
4. When integration is requested, reuse the existing sound mixer and mute controls. Trigger one-shots on state transitions, such as pickup confirmation or jump initiation. For frequent events, rotate takes and avoid stacking repeated frame triggers.
5. Verify the WAVs and the game event if available. Report paths, tweaks, and what was tested. Distinguish measured output from listener feedback.
