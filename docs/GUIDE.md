# Sound design in OpenSFX

[Return to the project](../README.md) · [Watch the editor walkthrough](showcase.mp4)

## Listen

Pick a category or enter a name. Click a tile to audition it. Use the star on a tile to mark a favorite and the star beside the category selector to filter the library. The list button plays all filtered sounds. Space replays the selected sound when focus is outside a button or input. Escape stops playback.

The large waveform represents the rendered signal. The four lanes show the underlying score. A thin empty line means that voice has no notes. A score tick lasts 1/60 second at 100% tempo. The loop button repeats playback for auditioning. Export always writes one pass, including the echo tail.

## Edit

| Tab | Controls | What changes |
| --- | --- | --- |
| Shape | Pitch, tempo, slide | Transpose by semitones, change tick speed or bend the pitch over the cue. |
| Shape | Attack, decay, transient | Soften the onset, shorten or sustain the tail, or accent the first ticks. |
| Voices | Pulse duty, pulse level | Keep the scored duty or force a narrow, medium or square pulse. |
| Voices | Triangle, noise level | Balance low notes against percussive texture. |
| Voices | Noise pitch, noise mode | Step through clock rates and choose long or metallic noise. |
| Color | Arpeggio, vibrato | Cycle intervals on the pulses or add periodic pitch movement. |
| Color | Warmth, echo | Roll off high frequencies or add three diminishing repeats. |

Changes to inactive voices can be inaudible. If the waveform vanishes, check the voice levels. **Reset** restores factory parameters. **Original** auditions the default without changing the current edit.

## Keep variations

Lock the parameters that define the cue, then use Amount to control the range of random changes. Generation can return fewer than six takes when too few controls are available. Selecting a take applies it immediately. Base returns to the starting point of that batch. Editing a slider or changing a lock clears the batch. Save any take you want to keep before regenerating.

The browser keeps the latest settings for each sound and favorites when local storage is available. Moving the HTML file, changing browsers or clearing site data can lose these settings. Save JSON presets for portable copies. Load restores the sound, its parameters and its locks.

## Try three recipes

- **Gentler menu feedback.** Start with Confirm. Set attack to 6 ms, warmth to 70% and tempo to 115%.
- **Heavier steps.** Start with Stone Step. Try pitch −3, tempo 90% and transient 30%. Lock pitch and use 20% variation for repeat footsteps.
- **Longer healing cue.** Start with Heart Bloom, open Color and set echo to 55%. Compare with Original.

## Bring the result into a game

Use Export WAV for 48 kHz, 16-bit mono PCM. The preview volume is independent of the exported file. Trigger a jump on takeoff, a pickup when collected, and an impact on the hit frame. Preload short cues and route them through your game's effects volume control. Audition several simultaneous events to set mix levels.

For automated rendering, use the [skill](../skills/opensfx/SKILL.md). The controls command gives the numeric ranges, menu indices and internal names. Keep the JSON alongside the WAV if you plan to edit later.
