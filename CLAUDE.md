# run-cost-concept: how we work

A small concept prototype: showing what a run costs inside the job, for an AI coworker product (Viktor Jobs). It is a proposal built from Eva's own use of the product. It is not Viktor's product and must never look like it claims to be.

## Roles

- **Eva** makes every product and design decision. Talk to her, in plain language.
- **You** implement, one pull request at a time, from the spec. If the spec is unclear or seems wrong, stop and ask; don't guess and don't add scope.

## Sources of truth

These live in `handoff/`, which is gitignored (working notes, not part of the product):

- `handoff/spec.md`: what to build, every state, every string. Section 8 is the build order.
- `handoff/design-reference.html`: the look. Open it in a browser. Static, no behaviour.
- `handoff/tokens.css`: copy to `src/styles/tokens.css` unchanged. Every colour, size and radius comes from a token.

If they disagree: spec for behaviour and copy, tokens for values, reference for layout.

## Workflow

- Feature branch off `develop` → pull request into `develop`. Never commit directly to `develop` or `main`. Never merge `main` into `develop`.
- One PR per chunk of section 8 that Eva sets (PR 2 covers steps 2–4). PRs are squash-merged. **Stop after each PR and wait for review.** Don't start the next chunk early.
- Release only when Eva says: a release PR `develop` → `main`; `main` deploys to GitHub Pages.
- Before opening a PR: `npm run check` passes (typecheck, lint, format, tests, build), and you have run the flow with the keyboard only.
- PR description: what changed, how to try it, and screenshots at 360px and 1280px wide.
- Commits: small, one idea each. The subject is a plain sentence saying what is now true, e.g. "Stop stays on the composer while a run is active".

## Quality bar

- TypeScript strict. No `any`, no unused code, no copy-pasted blocks, no commented-out code. Small components with meaningful names.
- State changes only in the reducer (`src/run/state.ts`). Components read state and dispatch events.
- Every timer is owned by `useRun` and cleared on stop, pause, reset and unmount.
- Semantic HTML first: real `<button>`, `<select>`, `<details>` or `aria-expanded`. No click handlers on `div` or `span`.
- Visible focus on every control. State changes are announced in one polite live region; milestones only, never every tick.
- Works from 360px to 1440px. Respects `prefers-reduced-motion`.
- Copy comes from `src/copy.ts`, word for word from the spec. Sentence case, no exclamation marks, no emoji.
- Tests for every reducer transition and for `useRun` with fake timers. Playwright runs each flow and axe on every state.

## Hard rules

- No Viktor logo, mascot, wordmark, screenshots or any asset from their app. The banner saying this is a concept by Eva Kutnik, not affiliated with Viktor, is always visible.
- No invented numbers. Every figure comes from `src/run/scenario.ts`, where each is marked `source: "real"` or `source: "illustrative"`, exactly as in spec section 9.
- No network calls, analytics, cookies, environment variables or secrets.
- No runtime dependencies beyond React. Ask before adding any dependency.
- Nothing on the page that the spec doesn't describe. No placeholder text, no dead buttons.
