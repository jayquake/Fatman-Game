# Initial Candidate Selection (Pass 1)

This file tracks the first selected frame candidates by action/phase for sprite packing.

See [docs/sprite-generation/](../docs/sprite-generation/) for the Weavy workflow and prompt blocks.

## Selected Files

- `idle`: `idle_loop_01..04.png`
- `run`: `run_start_01.png`, `run_loop_01.png`, `run_stop_01.png`
- `jump`: `jump_takeoff_01.png`, `jump_ascent_01.png`, `jump_apex_01.png`, `jump_fall_01.png`, `jump_land_01.png`
- `climb`: `climb_enter_01.png`, `climb_loop_01.png`, `climb_exit_01.png`
- `attack`: `attack_windup_01.png`, `attack_strike_01.png`, `attack_recovery_01.png`
- `crouch`: `crouch_enter_01.png`, `crouch_hold_01.png`, `crouch_exit_01.png`
- `crawl`: `crawl_start_01.png`, `crawl_loop_01.png`, `crawl_stop_01.png`

## Notes

- This is a bootstrap pass using currently available source art.
- Replace these files with image model outputs using the same folder structure and naming.
- Running `npm run build:sprites` repacks these into `public/assets/sprites/fatman-*.png`.
