<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game rules
- Characters are keyed by (user_id, slot), max 2 slots; creation runs once per slot via the `create_character` SQL function, which re-validates race, class, item prices and starting gold; clients have no insert/update grant on `characters` so gold can't be forged. Keep item prices in `src/game/data.ts` and that function in sync.
- Player settings (volumes, language) live in browser storage via src/game/settings.ts; they are device preferences, not game data.
- Load the Phaser kingdom engine only through a browser-side dynamic import; its canvas, pathfinding grid and collision corridors use the map model's logical coordinates so SSR remains browser-safe and navigation is testable.
- Exploration positions and visited locations are session-only until authenticated world-progress persistence is implemented; never write game currency from the exploration client.
- Appearance is cosmetic JSON validated by create_character; keep race palettes and style bounds in appearance.ts and SQL aligned, and use sprite-model.ts for both SVG previews and Phaser to render the same saved layers without importing React into the engine.
- The city uses city-layout.ts for terrain bounds and obstacles and city-art.ts for original token-colored pixel layers, shared by the Phaser texture and SVG atlas so drawn buildings and navigation stay aligned.
- XP, level, stat points, trained stats, equipment and visited quest locations are written only by SECURITY DEFINER RPCs (complete_location, spend_stat_point, equip_item); src/game/progression.ts mirrors their rules for the UI and tests — keep both in sync.
- Equipment stat bonuses live on each item's `stats` in src/game/data.ts and are summed for display only (equipmentStats); weapons, shields, gauntlets and totems go in the left or right hand slot, and equip_item in SQL must list the same hand items. Why: one item catalog keeps UI and server validation aligned.
- Exploration quests are grouped by region (kingdom, forest): each new point gives 100 XP and finishing a region's points gives that region's own 1000 XP bonus; complete_location and progression.ts must share the same location ids. Why: regions must not trigger each other's bonus.
