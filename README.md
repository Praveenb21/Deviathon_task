# Task 1 — Deviathon 2.0 Hackathon Landing Page

## Overview

A fully responsive, single-page landing site for **Deviathon 2.0** — built from scratch using React with no pre-built UI templates or component libraries.

---

## Approach

The page was designed around a **dark-first, terminal-inspired aesthetic** — fitting for a developer-focused hackathon. The visual language uses monospace type, grid overlays, and glowing accents to create an atmosphere that feels technical and energetic without being generic.

### Tech Stack
- **React** (Create React App)
- **React Router DOM** — for navigation between the landing page and registration form
- **Pure CSS** — all styles written from scratch inside a `<style>` tag as a JS string, scoped to the component
- **Google Fonts** — Bebas Neue (display), Syne (body), JetBrains Mono (labels/code)
- No external UI libraries, no templates

### Structure
The landing page is a single `LandingPage.jsx` component containing all five required sections:

1. **Hero** — Event name, tagline, live countdown timer, and an "Apply Now" CTA that navigates to the registration form at `/register`
2. **About** — Hackathon description with animated stat cards (48H, 500+, ₹2L+, 20+ mentors)
3. **Timeline** — 4 milestones with a scroll-animated vertical line and staggered reveal
4. **Sponsors** — Three sponsor tiers (Title, Gold, Community) with 7 dummy logos
5. **FAQ** — 6 questions in an accordion format with smooth open/close animation

### Bonus Features Implemented
- **Dark / Light mode toggle** — switches CSS custom properties on `<html data-theme>`, persists for the session
- **Scroll reveal animations** — `IntersectionObserver` adds a `.visible` class to elements as they enter the viewport
- **Staggered hero entrance** — each hero element fades up with a CSS `animation-delay`
- **Responsive hamburger menu** — collapses nav links on mobile with a slide-down drawer

---

## Assumptions

- Sponsor logos are placeholder text since no real brand assets were provided; they are styled to look like real logo lockups.
- The countdown target date is set to **June 7, 2025 at 09:00 AM** (the hackathon start date from the timeline). This can be changed by updating the `target` date in the `useEffect` inside `LandingPage.jsx`.
- The "Apply Now" button links to the registration form (`/register`) which is Task 2 of this project — both tasks are combined into one React app.
- No backend or form submission endpoint is connected; the registration API URL is a placeholder.

---

## Challenges Faced

- **CSS scoping in React** — Since styles are injected as a raw string via `<style>{styles}</style>`, there is no automatic scoping. Class names were prefixed (e.g. `.rg-` for register, `.cd-` for countdown) to avoid collisions between the two pages.
- **DOM manipulation in React** — The FAQ accordion, theme toggle, and hamburger rely on direct DOM manipulation via `useEffect`. Care was taken to add and remove all event listeners on cleanup to prevent memory leaks.
- **Countdown display** — The countdown needed to be driven by `setInterval` inside `useEffect` while keeping the interval ref stable across renders. A `useRef` was used to store the interval ID so it could be cleared on unmount.
- **`cat` command issue** — During development, terminal `cat` commands were accidentally written into source files instead of being run in the shell, causing ESLint parse errors. Files had to be manually recreated with clean content.

---

## How to Run

```bash
# Install dependencies
npm install

# Start development server
npm start

# Visit
http://localhost:3000
```

## File Structure

```
src/
├── App.js           # Router — / → LandingPage, /register → Register
├── LandingPage.jsx  # Task 1 — Full hackathon landing page
└── Register.jsx     # Task 2 — Fixed registration form
```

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
