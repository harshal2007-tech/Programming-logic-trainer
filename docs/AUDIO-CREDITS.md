# Game Arena Audio Credits

All Game Arena audio in this repository is original work created for Programming
Logic Trainer. The sounds were synthesized from scratch with sine, triangle and
square oscillators plus simple envelopes by `scripts/generate-audio.js`. No
recording, television theme, film theme, sample library, sound-effect pack or
other third-party audio is used.

The generated WAV files are dedicated to the public domain under **CC0 1.0
Universal**. You may copy, modify, redistribute and use them without attribution.
Attribution is appreciated but not required.

## Files

| File | Purpose |
| --- | --- |
| `frontend/v2/audio/start.wav` | Game or daily challenge start |
| `frontend/v2/audio/question.wav` | A new question is shown |
| `frontend/v2/audio/select.wav` | A choice is selected |
| `frontend/v2/audio/correct.wav` | Correct answer or accepted program |
| `frontend/v2/audio/incorrect.wav` | Incorrect answer or failed program |
| `frontend/v2/audio/result.wav` | Result screen without a win |
| `frontend/v2/audio/winner.wav` | Winner or top result |
| `frontend/v2/audio/daily-complete.wav` | Daily Challenge completed |
| `frontend/v2/audio/bgm.wav` | Optional low-volume background loop |

The WAV files are 22,050 Hz, mono, 16-bit PCM. They ship with the static
frontend so the app does not depend on an external audio API or CDN.

## Regeneration

```powershell
node scripts/generate-audio.js
```

The script is deterministic and rewrites the same nine files. If the files are
changed, keep this credit file and the About page acknowledgement in sync.

## Product behaviour

- Sound effects are enabled by default at a low volume.
- Background music is opt-in and off by default.
- Mute and volume preferences are stored in `localStorage` for instant use and
  synced to the signed-in account through `/api/preferences/audio`.
- Audio is created or resumed only after a user gesture, respecting browser
  autoplay rules.
- Leaving the Arena stops music and pending audio timers.

Programming Logic Trainer is not affiliated with any television programme,
broadcaster, music publisher or third-party quiz format.
