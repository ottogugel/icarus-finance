# Architecture Decisions

- Responsive behavior is implemented mobile-first in shared layout and UI primitives, with page-specific adaptations only where content structure differs; this keeps every route usable without duplicating viewport logic.
- Sidebar navigation uses the shared Sidebar primitives and sidebar theme tokens, with wallet grouping kept in AppSidebar; this preserves collapse and mobile navigation without changing routes.
- Monthly income forecasts are separate from actual transactions, with salary stored per user/month and meal allowance derived from a national holiday calendar plus explicit local exceptions classified separately; this prevents forecasts from changing bank balances or mislabeling holidays.
- Future income reads use keyed React Query caches, immediate mutation updates and scoped INSERT/UPDATE realtime subscriptions; this keeps monthly navigation and saved values synchronized without polling.
- Supabase availability checks run in an external daily GitHub Actions workflow using only the public availability RPC and anon key; external execution survives database inactivity, but it is not a guarantee against provider pausing.