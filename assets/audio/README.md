# Audio assets

## Pokémon cries
Cries are loaded live from **PokéAPI** when you tap the cry board. A local fallback exists:

- `pikachu-cry.mp3` (copied from Voicy_Pikachu.mp3)

## Battle themes & ambience
The Audio Studio generates **procedural music** and **ambient soundscapes** in the browser using the Web Audio API (`assets/js/audio-engine.js`). No MP3 files required for:

- Eon Flute / Cynthia / Ghetsis / Red themes
- Forest, ocean, mountain, rain ambience

## Optional local MP3s
If you add these files, the player will use them instead of synthesis:

| File | Purpose |
|------|---------|
| `eon-flute-melodies.mp3` | Main hero track |
| `cynthia-encounter.mp3` | Playlist |
| `ghetsis-theme.mp3` | Playlist |
| `reds-theme.mp3` | Playlist |
