# Task 2 — Debug & Fix Registration Form

## Approach

I audited the original broken component against the 5 listed issues, applied targeted fixes directly in the source, then added a polished UI layer on top.

---

## Bugs Fixed

| # | Bug | Fix Applied |
|---|-----|-------------|
| 1 | **State overwrite** — `setForm({ name: e.target.value })` wiped `email` and `phone` on every keystroke | Spread previous state: `setForm(prev => ({ ...prev, name: e.target.value }))` |
| 2 | **Missing `await`** — `const response = fetch(...)` stores a `Promise`, not a `Response`; `response.ok` is always `undefined` | Added `await` before `fetch(...)` |
| 3 | **Missing `Content-Type` header** — server can't parse the JSON body without it | Added `headers: { "Content-Type": "application/json" }` to the fetch options |
| 4 | **No validation** — form could be submitted empty or with invalid data | Added `validate()` helper with: empty-field checks, email regex, phone format regex; errors shown inline per field |
| 5 | **No error handling** — crashes silently on network failure; raw `response.ok` check ignores server error messages | Wrapped call in `try/catch`; surfaces HTTP error codes and server-provided `message` fields; shows a friendly network-error message on connection failure |

---

## Assumptions

- The API endpoint (`https://example.com/api/register`) returns JSON with an optional `message` field on errors.
- Phone numbers can be in international or local format; a permissive regex is used (`7–15 digits`, optional `+`, spaces, dashes, parentheses).
- No auth token is required for the API (none was present in the original).

---

## Challenges

- **State shape on partial updates** — React's `useState` with objects doesn't auto-merge like `this.setState`; every handler must manually spread the previous state.
- **Awaiting fetch vs. awaiting `.json()`** — two separate async steps; the original code missed the first one entirely.
- **Graceful error messaging** — distinguishing network failures (caught by `catch`) from server-side failures (non-2xx `response.ok === false`) requires different handling paths.

---

## File

`Register.jsx` — single self-contained React component, no external dependencies beyond React itself and Google Fonts (loaded via CSS `@import`).
