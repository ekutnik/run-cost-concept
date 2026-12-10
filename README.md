# The terms of the job, on screen

Two concepts for Viktor Jobs, built from my own use of it. **Version 2** shows what you and Viktor agreed about a job, inside the job. **Version 1** shows what a run costs.

**[Try it live](https://ekutnik.github.io/run-cost-concept/)**

A concept prototype by Eva Kutnik, built after using Viktor Jobs on the free plan. It is not made by or affiliated with Viktor, and it uses no Viktor assets.

## What changed in version 2, and why

Version 1 (8 December 2026) was about one thing: what a run costs. Two things have happened since.

**Viktor launched Jobs on Product Hunt, and I read the thread.** One question there was about limits: "Is it just writing it in plain words, or is there a settings screen?" The reply in the thread was plain words: a sentence such as asking Viktor to check in before it spends money. ([The thread](https://www.producthunt.com/products/viktor))

**I went back to my own job after two days away** and wanted to check what Viktor and I had agreed. I had to ask.

Both pointed at something wider than cost. Cost is one term of a job. The schedule, what Viktor asks before doing and what it does alone are the others. None of them is on a screen.

## What happened

On 8 December I gave Viktor a job in one message: draft release notes for [my own repo](https://github.com/ekutnik/planning-poker) every Friday, and post them only after I approve. On 9 December I came back to it.

1. **I had to ask what we had agreed.** Viktor listed everything in one answer: the outcome, the schedule, three things it asks before doing, what it does without asking, and about 150–300 credits a run. It knew all of it. None of it is on a screen, and asking cost 225 credits. Viktor expects a whole weekly run to cost about 150–300.
2. **Two runs were set for Friday.** I had sent the request in two places, so there was a routine at 11:00 and the job's own check-in at 15:00. Only the routine is on the Routines page. Both stay on until I choose.
3. **Two of Viktor's questions were still open.** Viktor's Catch up chip took me straight to each one, and that works well. What it can't show is which part of the job stays unsettled until I answer.

## Why I think this matters to Viktor

I have my own job, one question in a launch thread and one older review. That isn't much, so I also read what Viktor itself says.

- Viktor describes a job as an outcome, a deadline and limits ([Jobs](https://viktor.com/jobs)).
- Viktor's guide on review says "Autonomy is earned per task." It recommends writing the rule and the date into the task's instructions, because the dated decision matters later. It says plainly that these rules are not product settings: Viktor follows them because they are in the instructions ([When to let your AI employee act without review](https://viktor.com/blog/when-to-let-your-ai-employee-act-without-review)).
- Viktor's guide on approvals says the controls are set per tool, and that a limit written into an assignment is "an instruction he follows, not a lock" ([How to keep a human in the loop](https://viktor.com/blog/how-to-keep-a-human-in-the-loop-with-your-ai-employee)). The lock is the tool's own approval setting. The [approvals docs](https://viktor.com/docs/approvals) describe levels per tool and nothing per job.
- A customer's [Product Hunt review](https://www.producthunt.com/products/viktor/reviews) from eight months ago asks for the same thing from the other side: "clearer insight into when and why Viktor is taking certain actions", and more precise control over when scheduled automations run, to avoid unexpected credit use.

So the rule lives in the task, in plain words. I think that is the right way in. What's missing is the way back: once you've said it, nowhere shows what Viktor took from it.

A routine comes closest. It has an Instructions tab with the full prompt, which in my case Viktor wrote. My approval rule is in there, inside a long prompt. That is the text Viktor reads, not a summary for me, and it covers the routine only. A job has no such page: Job details holds Access, Model and Mute, and my job's own Friday check-in isn't a routine.

## The idea

A read-back, not a settings screen.

| Where                          | What you see                                                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One line under the job's title | "Fridays 15:00 · Asks before posting · About 150–300 credits a run". Always in view. The only part in colour is the part that isn't settled.              |
| Job details                    | Viktor already has this window, with Access, Model and Mute. The terms go on top: each one, where it came from (my request, or added by Viktor) and when. |
| An unsettled term              | Viktor's question buttons are right there, so you can answer without leaving. It is the same answer as in the thread. Catch up stays as it is.            |
| Changing a term                | You tell Viktor, in a click or a sentence. The line changes when Viktor confirms. Job details has no settings: no fields, no toggles.                     |

Try the sentence the message box suggests. It is the kind of sentence the launch thread recommended, and it becomes a dated term on screen.

## How I'd test it

**First, before building anything:** count how often people ask Viktor to restate a job's schedule, rules or cost. I asked twice in two days. If almost nobody else does, this is my problem and not a common one.

**Then** show the line on half of new jobs for two weeks.

- **Success:** more of Viktor's questions answered within a day, so jobs unblock sooner.
- **Also watch:** fewer "what did we agree" and "when do you run" questions, and more recurring jobs per workspace.
- **Guardrail:** jobs created per workspace must not fall.

## What I left out, on purpose

- **Editing terms in Job details.** Fields and toggles would make it the settings screen. Terms change the way they were set: by telling Viktor. Answering Viktor's own question there is the one thing you can do.
- **Locks and instructions.** Viktor's guide separates a tool's approval setting from a sentence in the task. Job details could mark each rule as one or the other. I don't know enough about how each is enforced to draw that line.
- **Catch up's stepper.** It's Viktor's and it works. The prototype has only the chip.
- **Access, Model and Mute.** They stay as they are, so I didn't redraw them.
- **Questions left for a long time.** I've seen two days. I don't know what happens after two weeks.

## What I don't know

- **How common this is.** One user, one job, two days, one question in a launch thread and one review.
- **Whether something like this is already planned.**

## What is real in version 2

Every fact in the terms concept is marked in [`src/terms/scenario.ts`](src/terms/scenario.ts) as real or illustrative.

- **Real,** from my use on 8 and 9 December 2026: my request and Viktor's "Locked in" reply, word for word; the two Friday runs and their times; the two open questions (shortened) and their buttons; the three rules Viktor asks about first and the four things it does without asking; which rule came from my request and which Viktor added; about 150–300 credits a run (Viktor's own estimate); 1,291 credits used so far (as Viktor reported); Slack not being connected. That nothing is spent while Viktor waits is from Viktor's Jobs page, and my total stayed at 3,198 credits for the two days. The 225 credits for the answer is its row in Settings → Usage (9 December, 20:42).
- **Illustrative:** every reply after a click, the 300-credit limit, and the "today" times.

One gap worth knowing: over the same two hours my account total moved by 148 credits, from 3,198 to 3,346, with nothing else run. I don't know why the row and the total differ.

## Version 1: what a run costs (8 December 2026)

The first concept, unchanged. In the prototype it is under "What a run costs".

### What happened

On 8 December 2026 I gave Viktor Jobs a real task: release notes and a changelog for [my own repo](https://github.com/ekutnik/planning-poker). The work was good. The changelog caught two mistakes in my own release notes, and both were real.

Three moments made me hesitate:

1. **A run was spending credits and I couldn't find Stop.** It appears only when you hover over the grey status line.
2. **Setting up my first job used 1,507 credits, about 15% of my free credits.** I found out only by asking. The answer cost 79 credits and pointed me to top-ups my plan can't buy.
3. **When I asked before a run, Viktor estimated 700–1,200 credits. The run used 524.** It knows. It just doesn't say unless you ask, and the estimate alone cost 174.

### The idea

Viktor knows more than it shows. It can estimate a run before it starts. It records what every run used (Settings → Usage). It has a cheaper preset for routine work (Balanced). It has Stop. None of these are on screen in the job while it runs.

This concept moves them into the job and adds nothing else:

| When          | What you see                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before a run  | The estimate as a sentence, with a limit you can change: "This should take 700–1,200 credits of your 8,053. I'll pause and ask if it reaches 1,500." |
| During        | The step, the count and Stop on the message box, where they can't scroll away. A thin line shows the count against the estimate and your limit.      |
| At your limit | Viktor pauses and asks. Nothing is spent while it waits.                                                                                             |
| After         | One line: what the run cost against the estimate. Once, a way to spend less next time.                                                               |

My bet is that this is good for usage as well as trust. With credit pricing, someone who can't predict what a job costs holds back from giving Viktor work. And "here's how to spend less" keeps a user longer than "buy more".

### How I'd test it

Show the estimate and the running count to half of new workspaces for two weeks.

- **Success:** more jobs started per workspace in the first week.
- **Also watch:** fewer runs stopped in their first 30 seconds, and fewer "how many credits do I have" questions.
- **Guardrail:** credits used per workspace must not fall.

### What I left out, on purpose

- **Recurring jobs.** The same sentence belongs on the "every Friday" proposal. That is where the cheaper preset matters most, because switching model mid-thread costs more.
- **A model picker in the estimate.** The model already lives in Viktor's message box.
- **Dollars.** Viktor speaks in credits, so the concept does too.
- **A dark theme.** I have only seen Viktor in light, and I didn't want to guess.
- **A real backend.** The run is scripted. The demo controls under the message box choose how it ends.

### An open question

What should an estimate cost? Asking for one in chat cost 174 credits, a third of the run it estimated. An estimate drawn from past runs of similar jobs might be close to free. That is Viktor's call; the concept only assumes the estimate is worth showing.

### Also noticed

Smaller things from the same night. They aren't in the prototype.

- A one-click answer ("Yes, go with that") can't be edited or taken back. A typed message can.
- When I edited a sent message, the old answer stayed under it and the new answer appeared at the bottom of the thread. Viktor remembered every version when I asked; the screen showed only the latest.
- I sent the same request in the main chat and in a job, and ended up with two Friday schedules. Only one of them is on the Routines page.
- The "+30k" chip doesn't say it means credits until you click it.
- A job's Contents tab lists Skills used, Documents and Links. Runs and their credits would fit there.

### What is real

Every figure on the page is marked in [`src/run/scenario.ts`](src/run/scenario.ts) as real or illustrative.

- **Real,** from my use on 8 December 2026 (Viktor's replies and Settings → Usage): the 10,000 free credits; 1,507 for setup; 79 for a balance question; 174 for the estimate; the 700–1,200 estimate and its 1,500 ceiling; the 8,053 balance; the 524-credit run (Viktor 226, subagents 298); the repo's 10 releases, 96 PRs and 87 commits.
- **Illustrative:** the endings that didn't happen to me. Over the estimate (1,340, with its "4 places"), reaching the limit (1,500, then 1,760), the failed run (210, "after 2 min"), and the 2,000 limit option.

One gap worth knowing: Viktor told me the run used "about 470" credits. Usage shows 524.

## How it's built

- React and strict TypeScript, with no other runtime dependencies. One reducer holds the terms of the job ([`src/terms/state.ts`](src/terms/state.ts)) and one holds every state of a run ([`src/run/state.ts`](src/run/state.ts)).
- Unit tests cover every transition. Browser tests walk every answer and every ending with the keyboard and run axe on every state.
- Colours are sampled from my own screenshots, so the proposal sits in Viktor's product. Type is the system font, as in Viktor.
- One deliberate difference: quiet text is a darker grey than Viktor's status line, which is about 3.3:1 on white. Text needs 4.5:1.
- Built with Claude Code: version 1 in one night, version 2 in one more. I used the product, chose the problems and made the product and design calls; the specs, the code and the reviews were done with AI.

## Run it

```sh
npm ci
npm run dev        # the page, locally
npm run check      # types, lint, format, unit tests, build
npm run test:e2e   # browser tests
```

Needs Node 24.
