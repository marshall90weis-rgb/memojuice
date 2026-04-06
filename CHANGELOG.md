# Changelog

## [0.1.1.0] - 2026-04-06

### Added
- **Flash Validation Demo** — `/record` now opens directly to text input (no sign-up required). All three AI partners (Christal, Jason, Marshall) are available for users to choose and compare.
- **Analytics** — every generation records `session_id`, `persona`, `input_length`, `output_length`, and `api_duration_ms` in Supabase, enabling one-week validation experiment to identify which persona resonates most.
- **Cookie-based rate limiting** — Upstash sliding window (10 requests/session/day) prevents cost abuse during public demo. Gracefully disabled when Upstash env vars are not set.
- **Test framework** — Vitest with happy-dom bootstrapped. Initial unit tests cover session ID generation, persona validation, and analytics field types.

### Changed
- `/record` defaults to text-first mode; voice recording hidden during validation period.
- "Try another partner" buttons now correctly pass persona ID to prevent race condition with stale state.
- Jason persona validated before OpenAI client init; returns 503 if `OPENAI_API_KEY` is missing.
- Tavily fetch now has 5-second timeout to prevent hanging Vercel functions.

### Fixed
- `ANTHROPIC_API_KEY` missing returns 503 instead of empty-string SDK auth failure.
- Internal error details no longer exposed to clients; full errors logged server-side.
- Input length capped at 5000 characters to prevent token cost abuse.
- JSON.parse errors return generic 502 instead of leaking AI response content.
- Session cookie not set on 429 responses (prevents locking new visitors to exhausted sessions).
- Cookie `secure` flag set to `true` in production.
- URL `?persona=` param validated against whitelist before use.
