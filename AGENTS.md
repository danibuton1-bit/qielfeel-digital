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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Gift data is private: all gift/reply reads and writes go through server functions in `src/lib/gifts.functions.ts` (service client in `gifts.server.ts`); never add anon table policies. Why: gifts hold lock answers and edit tokens.
- Admin server functions (`src/lib/admin.functions.ts`) use `requireSupabaseAuth` + RLS admin policies via `context.supabase`. Why: the secret admin URL is not a security boundary.
- Gift photos live in the private `gift-photos` bucket as paths; URLs are signed on read. Why: public buckets are blocked.
- Templates are code (`src/lib/templates.ts` + intro in `src/components/gift/intros.tsx`); the database stores only which are hidden. Why: each template has its own animation.
- Gift colours come from `.gt-*` theme classes and `g-*` tokens in `src/styles.css`. Why: any template works with any theme.
