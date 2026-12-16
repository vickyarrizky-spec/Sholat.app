<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep camera practice isolated in `/kamera`, with movement data/evaluation in a browser-safe module; this preserves existing learning routes and allows later evaluators without changing camera capture.
- Load MediaPipe only on camera start, use an asset pointer for its large WASM and a bundled lite model, and run inference locally; this avoids SSR browser imports and repository size limits without uploading student imagery.
- Camera sessions own their tracks, detector, and frame loop; release all on stop, hidden page, or unmount and invalidate pending starts to prevent leaked camera access.
- Keep adventure isolated at `/petualangan` (client-only), with pure rules in `src/game/sim` and versioned local saves separate from legacy progress; this preserves camera and learning behavior without requiring accounts.
- Advance adventure input and movement in one stepper; scene components only draw player refs, so per-frame movement does not rerender React.
- Reuse normalized, cloned CC0 models through asset pointers and semantic CSS scene palette tokens; this prevents shared-model mutation and external runtime model dependencies.
- Adventure debug hooks are development-only: `window.__game.state`, `.approach(mission)`, `.sim(seconds)`, with `[data-scene-ready]` after loaded assets draw; these make browser verification deterministic without bypassing production level locks.
- Render the seven-realm exploration as the default `/petualangan` experience and retain AdventureGame behind the legacy-missions selector; this preserves prior question progress without coupling the new checkpoint rules to the old bank.
- Keep exploration checkpoints/quality in the versioned realms local save, separate from both older saves; this avoids silently converting educational completion into exploration completion.
- Use one negative-priority realm stepper for camera-relative input, river collision and jump integration before rendering; share the river/bridge boundary with pure rule tests.
- Realm debug hooks use `window.__game.state` (realm, save, player, renderer stats), `.approach(target)` (0 companion, 1 checkpoint, 2 portal) and `.sim(seconds)` only in development; the production map always enforces checkpoint locks.
