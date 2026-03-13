# Asset Sources and Usage Notes

This project currently uses three asset categories:

1. **Project-authored assets**
   - Character sprites and stage art created for this project.
   - Includes outputs from local build scripts in `scripts/`.

2. **Generated placeholder assets**
   - Built via `npm run build:style-placeholders`.
   - These are programmatically generated SVG/PNG placeholders committed for development use.
   - They are original to this repository and safe for personal/internal use.

3. **External free packs (integrated)**
   - **Kenney Particle Pack (80+ sprites)**
     - source: [OpenGameArt mirror](https://opengameart.org/content/particle-pack-80-sprites)
     - file used: `kenney_particlePack.zip`
     - license: CC0 1.0
     - attribution: not required, appreciated (`Kenney.nl`)
   - Integrated into: `public/assets/vfx/kenney-particle-pack/PNG/`
   - Runtime keys loaded in `BootScene`: `vfx-smoke-01`, `vfx-smoke-03`, `vfx-light-02`, `vfx-circle-03`, `vfx-spark-03`

4. **Future external packs (optional)**
   - Keep this file updated with:
     - pack name
     - source URL
     - license
     - attribution requirements

## Recommended legal direction for Cuphead-like mood

- Use original or permissive assets inspired by 1930s cartoon aesthetics.
- Avoid direct copies of Cuphead art, animation frames, logos, characters, or trademarks.
- Prefer CC0 / public-domain or clear permissive licenses for any external additions.
