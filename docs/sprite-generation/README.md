# Sprite Generation

Weavy workflows and prompt blocks for generating Fatman character sprite frames.

## Files

| File | Purpose |
|------|---------|
| [WEAVY-SPRITE-WORKFLOW.md](WEAVY-SPRITE-WORKFLOW.md) | Node graph setup, generation settings, export contract |
| [PROMPTS-SPRITES.md](PROMPTS-SPRITES.md) | Per-action/phase prompt blocks and character identity |

## Quick start

1. Open the Weavy sprite workflow and set **ActionType** + **PosePhase**.
2. Run the graph (see WEAVY-SPRITE-WORKFLOW for node wiring).
3. Save outputs to `generatedSprites/<action>/` using `<action>_<phase>_<index>.png`.
4. Run `npm run build:sprites` to pack into `public/assets/sprites/`.

## Related

- Stage/background generation: [../stage-generation/](../stage-generation/)
- Sprite selection tracking: [../../generatedSprites/SELECTION.md](../../generatedSprites/SELECTION.md)
