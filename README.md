# Shakti

*noun.* 1. strength 2. power 3. something you already have

Guided strength training at home for women about 45 to 70. She takes a short strength test, sees her result beside a good level for her age, and follows a guided workout with a chair, a counter and two water bottles.

This is a working web prototype, not a finished product. It opens on a phone or a laptop with no app store. On a laptop the app sits inside a phone frame, with a panel for reviewers beside it.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer. There are no keys, accounts or databases to set up.

```bash
git clone https://github.com/devikulkarni4/Shakti-Fitness.git
cd Shakti-Fitness
npm ci
npm run dev
```

Open http://localhost:3000. To try it on a phone on the same Wi-Fi, open the "Network" address the terminal shows.

| Command | Does |
| --- | --- |
| `npm run dev` | Runs the site while you edit |
| `npm test` | Runs the unit tests |
| `npm run build`, then `npm start` | Builds and runs the finished version |

**Only one copy runs at a time.** If it says another server is already running, open the address it prints.

## Look around quickly

On a laptop the reviewer panel is a live map of her journey: it follows the phone and says what each screen is for. It jumps to any screen, runs the workout and the strength test at 4× speed and starts over. "Result" loads a labeled sample score, so you can skip the test.

## How it works

- **Next.js, React and TypeScript,** with plain CSS in one file. No backend.
- **One clock drives the workout:** the figure, countdown, reps, breathing and sound all read `lib/workout-clock.ts`. The clock leads; the app does not count or check her reps.
- **The figure is drawn in code,** in `components/figure.tsx` and `components/poses.ts`.
- **Her answers stay in the browser tab** and are gone when it closes. Nothing is sent anywhere.
- **The score** is her number divided by a good level, capped at 100, then averaged. See `lib/good-level.ts`.

| Folder | Holds |
| --- | --- |
| `app/` | One folder per screen, and the styles |
| `components/` | What each screen shows |
| `lib/` | The rules: clock, score, plan, prices, sound. Tests sit beside them. |
| `public/` | The phone frame |

`PROTOTYPE_PLAN.md` holds the product decisions. `EVIDENCE.md` holds the sources, and says which were opened.

## What is not real yet

- Sign-in, payment, emails and gifts are demos. Nothing is charged or sent.
- Sample results are labeled on screen.
- The health questions, exercises, reps and good levels are drafts. A physiotherapist must review them before real use. This is not medical advice.

## Rights

© 2026 Devi Kulkarni. Made for 8x's hiring review only. All rights reserved: you may read the code, not reuse it.
