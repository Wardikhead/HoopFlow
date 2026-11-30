# Quality Policy Page, Session Sign-Out Authority, and Quick-Fill Removal

## Goal

Add a public HoopFlow Quality Policy page, restrict "sign out other sessions" to the
account's longest-running session, and remove the quick-fill account buttons from the
sign-in screen.

## 1. Quality Policy page

- Public route `GET /quality-policy`, named `quality-policy`, rendered with the landing
  layout so the landing header and footer stay in place.
- Footer link under the **Product** column in `resources/views/layouts/landing.blade.php`.
- Page content: a header, a policy statement, six commitments (one record, eligibility,
  privacy for minors, matchday reliability, scoped access, quality gates), and a
  reviewed-with-every-release note.
- One small SCSS partial under `resources/css/landing/`, imported from `landing.scss`.
  No new JavaScript.

## 2. Session sign-out authority

- Add a `created_at` timestamp to the `sessions` table. The database fills it when the
  session row is created at login, so every login path is covered.
- The authority is the user's oldest session that is still inside the idle-timeout
  window. If it signs out or expires, the next-oldest session takes over.
- `SessionRegistry` exposes the authority session id and whether the current session is
  the authority. `forUser()` also marks the authority row for display.
- Profile page:
  - Authority row shows a "Signed in longest" chip.
  - Only the authority sees the "Sign out other sessions" button.
  - Other sessions see an explanation instead of the button.
- `ProfileController::destroyOtherSessions` returns 403 when the current session is not
  the authority.
- Password changes keep their existing behaviour of revoking other sessions.
- Existing session rows are backfilled by the migration default; no session is left
  without a timestamp on PostgreSQL.

## 3. Remove quick-fill accounts

- Remove the quick-fill block from `resources/views/auth/login.blade.php`.
- Remove the `demo_accounts` config key, the `DEMO_ACCOUNTS` env and deployment
  references, and the quick-fill CSS.
- Update the login and session security tests. Seeded demo accounts remain for tests
  and demos.

## Tests

- Landing test: footer links to the quality policy; policy page returns 200 with its
  title and statement.
- Session management tests: oldest session is authority; authority transfers when the
  oldest row is removed; non-authority gets 403 and rows are untouched; authority can
  revoke others.
- Login test: page loads without the quick-fill block.
