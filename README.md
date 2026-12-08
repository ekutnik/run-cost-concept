# Run cost in the job

A concept for Viktor Jobs: show what a run costs inside the job, where the work happens.

**[Try it live](https://ekutnik.github.io/run-cost-concept/)**

A concept prototype by Eva Kutnik, built after one night of using Viktor Jobs on the free plan. It is not made by or affiliated with Viktor, and it uses no Viktor assets.

## What happened

On 8 December 2026 I gave Viktor Jobs a real task: release notes and a changelog for [my own repo](https://github.com/ekutnik/planning-poker). The work was good. The changelog caught two mistakes in my own release notes, and both were real.

Three moments made me hesitate:

1. **A run was spending credits and I couldn't find Stop.** It appears only when you hover over the grey status line.
2. **Setting up my first job used 1,507 credits, about 15% of my free credits.** I found out only by asking. The answer cost 79 credits and pointed me to top-ups my plan can't buy.
3. **When I asked before a run, Viktor estimated 700–1,200 credits. The run used 524.** It knows. It just doesn't say unless you ask, and the estimate alone cost 174.

## The idea

Viktor knows more than it shows. It can estimate a run before it starts. It records what every run used (Settings → Usage). It has a cheaper preset for routine work (Balanced). It has Stop. None of these are on screen in the job while it runs.

This concept moves them into the job and adds nothing else:

| When          | What you see                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before a run  | The estimate as a sentence, with a limit you can change: "This should take 700–1,200 credits of your 8,053. I'll pause and ask if it reaches 1,500." |
| During        | The step, the count and Stop on the message box, where they can't scroll away. A thin line shows the count against the estimate and your limit.      |
| At your limit | Viktor pauses and asks. Nothing is spent while it waits.                                                                                             |
| After         | One line: what the run cost against the estimate. Once, a way to spend less next time.                                                               |

My bet is that this is good for usage as well as trust. With credit pricing, someone who can't predict what a job costs holds back from giving Viktor work. And "here's how to spend less" keeps a user longer than "buy more".

## How I'd test it

Show the estimate and the running count to half of new workspaces for two weeks.

- **Success:** more jobs started per workspace in the first week.
- **Also watch:** fewer runs stopped in their first 30 seconds, and fewer "how many credits do I have" questions.
- **Guardrail:** credits used per workspace must not fall.

## What I left out, on purpose

- **Recurring jobs.** The same sentence belongs on the "every Friday" proposal. That is where the cheaper preset matters most, because switching model mid-thread costs more.
- **A model picker in the estimate.** The model already lives in Viktor's message box.
- **Dollars.** Viktor speaks in credits, so the concept does too.
- **A dark theme.** I have only seen Viktor in light, and I didn't want to guess.
- **A real backend.** The run is scripted. The demo controls under the message box choose how it ends.

## An open question

What should an estimate cost? Asking for one in chat cost 174 credits, a third of the run it estimated. An estimate drawn from past runs of similar jobs might be close to free. That is Viktor's call; the concept only assumes the estimate is worth showing.

## Also noticed

Smaller things from the same night. They aren't in the prototype.

- A one-click answer ("Yes, go with that") can't be edited or taken back. A typed message can.
- When I edited a sent message, the old answer stayed under it and the new answer appeared at the bottom of the thread. Viktor remembered every version when I asked; the screen showed only the latest.
- I sent the same request in the main chat and in a job, and ended up with two Friday schedules. Only one of them is on the Routines page.
- The "+30k" chip doesn't say it means credits until you click it.
- A job's Contents tab lists Skills used, Documents and Links. Runs and their credits would fit there.

## What is real

Every figure on the page is marked in [`src/run/scenario.ts`](src/run/scenario.ts) as real or illustrative.

- **Real,** from my use on 8 December 2026 (Viktor's replies and Settings → Usage): the 10,000 free credits; 1,507 for setup; 79 for a balance question; 174 for the estimate; the 700–1,200 estimate and its 1,500 ceiling; the 8,053 balance; the 524-credit run (Viktor 226, subagents 298); the repo's 10 releases, 96 PRs and 87 commits.
- **Illustrative:** the endings that didn't happen to me. Over the estimate (1,340, with its "4 places"), reaching the limit (1,500, then 1,760), the failed run (210, "after 2 min"), and the 2,000 limit option.

One gap worth knowing: Viktor told me the run used "about 470" credits. Usage shows 524.

## How it's built

- React and strict TypeScript, with no other runtime dependencies. One reducer holds every state of a run ([`src/run/state.ts`](src/run/state.ts)).
- Unit tests cover every transition. Browser tests walk each ending with the keyboard and run axe on every state.
- Colours are sampled from my own screenshots, so the proposal sits in Viktor's product. Type is the system font, as in Viktor.
- One deliberate difference: quiet text is a darker grey than Viktor's status line, which is about 3.3:1 on white. Text needs 4.5:1.
- Built in one night with Claude Code. I used the product, chose the problem and made the product and design calls; the spec, the code and the reviews were done with AI.

## Run it

```sh
npm ci
npm run dev        # the page, locally
npm run check      # types, lint, format, unit tests, build
npm run test:e2e   # browser tests
```

Needs Node 24.
