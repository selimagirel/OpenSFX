<div align="center">

# OpenSFX

**A retro sound studio for game developers and their AI agents**

72 sounds · 12 categories · 4 chip voices · 48 kHz WAV

[**Download the editor**](https://raw.githubusercontent.com/selimagirel/OpenSFX/main/index.html) · [**Watch the 30-second demo**](https://github.com/selimagirel/OpenSFX/raw/refs/heads/main/docs/showcase.mp4) · [**User guide**](docs/GUIDE.md) · [**Agent skill**](skills/opensfx/SKILL.md)

[![The OpenSFX editor with the Star Coin waveform, channel lanes, inspector and variation strip](docs/editor.png)](https://github.com/selimagirel/OpenSFX/raw/refs/heads/main/docs/showcase.mp4)

Built by [Selim.py](https://x.com/SelimPy) · [MIT](LICENSE)

</div>

## Make your first sound

Save the editor link above as `index.html` and open it in your browser. If the link displays source text, use **Save link as**. You can also download the repository ZIP, extract it and open the included `index.html`. Everything runs locally.

1. Search **Pulse Carbine** and play the sound.
2. In **Shape**, set pitch to **−7** and tempo to **72%**. Click the lock next to pitch.
3. Set **Amount** to **76%** and click **Generate 6**. Compare takes with **Base** and the factory **Original**.
4. Use **Save preset** to keep an editable JSON file. Choose **Export WAV** for a game asset.

![Pulse Carbine with modified pitch, locked settings and six takes](docs/variations.jpg)

## From tiny clicks to victory music

| Category | Try these | Category | Try these |
| --- | --- | --- | --- |
| Interface | Confirm, Menu Open | Movement | Cloud Hop, Double Jump |
| Combat | Moonblade, Heavy Crit | Weapons | Pulse Carbine, Scattergun |
| Magic | Cinder Orb, Thunderbolt | Pickups | Star Coin, Gem Pickup |
| Player | Heart Bloom, Respawn | Creatures | Slime Bounce, Robot Chirp |
| World | Water Drop, Splash | Destruction | Prism Break, Bomb Blast |
| Sci-Fi | Phase Dash, Warp Drive | Jingles | Extra Life, Crown Up |

Two pulse voices, a triangle voice and clocked noise play short scores. The editor and command line share a chip-inspired synthesizer. It does not emulate a specific console. [Explore every control](docs/GUIDE.md).

## The agent skill

[Download the standalone skill](https://github.com/selimagirel/OpenSFX/raw/refs/heads/main/docs/opensfx-skill.zip) or copy [skills/opensfx](skills/opensfx) with all its files into your agent's skills folder. For Codex, use `~/.codex/skills/opensfx/`. Start a fresh session with Node.js 18 or newer available.

> Use $opensfx to make three short pickup variations for my platformer. Keep the notes in tune, vary the tempo and warmth, and put the WAVs in assets/audio.

You can run the same tools yourself from the repository root.

```sh
node skills/opensfx/scripts/sfx.cjs list movement
node skills/opensfx/scripts/sfx.cjs controls
node skills/opensfx/scripts/sfx.cjs render cloud-hop audio/jump.wav pitch=2 speed=110
node skills/opensfx/scripts/sfx.cjs preset my-preset.json audio/custom.wav
```

The renderer prints the duration and preset as JSON and refuses to overwrite an existing file. See [skill instructions](skills/opensfx/SKILL.md).

## Develop and deploy

The repository includes the compiled page. With Node.js 18+ you can rebuild and test it without downloading packages.

```sh
node build.cjs
node test.cjs
```

The UI lives in [src](src). The shared [engine and scores](skills/opensfx/scripts) power both the app and the portable skill. [Contributing guide](CONTRIBUTING.md)

For Vercel, extract the [static site ZIP](https://github.com/selimagirel/OpenSFX/raw/refs/heads/main/docs/opensfx-vercel.zip) and deploy its contents as a static project. Use the directory containing `index.html` as the root. No build command or environment variables are needed.

## Credits

Original code, scores, graphics and documentation are MIT licensed. Keep the license notice with redistributed copies. Inter and Lucide have their own [license notices](vendor). The [showcase](docs/showcase.mp4) uses editor captures and OpenSFX effects only.
