# run-cost-concept: how we work

A small concept prototype for an AI coworker product (Viktor Jobs), with two concepts on one page: the terms of a job shown in the job (v2), and what a run costs (v1). Both are proposals built from Eva's own use of the product. This is not Viktor's product and must never look like it claims to be.

## Roles

- **Eva** makes every product and design decision. Talk to her, in plain language.
- **You** implement, one pull request at a time, from the spec. If the spec is unclear or seems wrong, stop and ask; don't guess and don't add scope.

## Sources of truth

These live in `handoff/`, which is gitignored (working notes, not part of the product):

- `handoff/spec-v2.md`: the terms concept. What to build, every state, every string. Section 8 is the build order.
- `handoff/spec.md`: the run-cost concept (v1), and every shared rule: copy, technical rules, visual language, review bar. Where `spec-v2.md` is silent, this applies.
- `handoff/design-reference-v2.html` and `handoff/design-reference.html`: the look. Open them in a browser. Static, no behaviour.
- `src/styles/tokens.css`: every colour, size and radius comes from a token. New tokens are listed in `spec-v2.md` section 7.

If they disagree: spec for behaviour and copy, tokens for values, reference for layout.

## Workflow

- Feature branch off `develop` → pull request into `develop`. Never commit directly to `develop` or `main`. Never merge `main` into `develop`. No exceptions for docs.
- One PR per chunk of `spec-v2.md` section 8 (PR A, then PR B). PRs are squash-merged. **Stop after each PR and wait for review.** Don't start the next chunk early.
- Release only when Eva says: a release PR `develop` → `main`; `main` deploys to GitHub Pages. **The live page stays as it is until then.**
- Before opening a PR: `npm run check` and `npm run test:e2e` pass, and you have run every flow with the keyboard only.
- PR description: what changed, how to try it, and screenshots at 360px and 1280px wide.
- Commits: small, one idea each. The subject is a plain sentence saying what is now true, e.g. "The terms line stays in view while the thread scrolls".

## Quality bar

- TypeScript strict. No `any`, no unused code, no copy-pasted blocks, no commented-out code. Small components with meaningful names.
- State changes only in the reducers (`src/run/state.ts`, `src/terms/state.ts`). Components read state and dispatch events.
- Every timer is owned by `useRun` and cleared on stop, pause, reset and unmount. The terms concept has no timers.
- **v1 doesn't change.** Its reducer, timer and format tests pass with no edits. Its browser tests differ only by opening `#cost`.
- Semantic HTML first: real `<button>`, `<dialog>`, `<dl>`, `<select>`, `<details>`. No click handlers on `div` or `span`.
- Visible focus on every control. State changes are announced in one polite live region; milestones only.
- Works from 360px to 1440px with no horizontal scroll. Respects `prefers-reduced-motion`.
- Copy comes from `src/copy.ts` (v1) and `src/terms/copy.ts` (v2), word for word from the specs. Sentence case, no exclamation marks, no emoji.
- Tests for every reducer event. Playwright runs each flow and axe on every state.

## Hard rules

- No Viktor logo, mascot, wordmark, screenshots or any asset from their app. The banner saying this is a concept by Eva Kutnik, not affiliated with Viktor, is always visible.
- No invented numbers or facts. Every figure comes from `src/run/scenario.ts` or `src/terms/scenario.ts`, where each is marked `source: "real"` or `source: "illustrative"`, exactly as in the specs' section 9.
- No network calls, analytics, cookies, environment variables or secrets.
- No runtime dependencies beyond React. Ask before adding any dependency.
- Nothing on the page that the specs don't describe. No placeholder text, no dead buttons. Nothing in Job details can be edited.
