# Prototype plan

**Starts from an empty folder. Web only: one link that works on phone and laptop, with no login and no app store.**

## Devi's decisions, Dec 23

These are settled. They win over anything else in this folder, including the assignment rules.

1. **Keep the full first-time journey:** equipment picker, plus a three-part strength score for legs, upper body push and balance.
2. **Keep the timed, guided workout.** The clock leads the figure, reps, breathing and countdown. No camera counting.
3. **Subscription (changed Dec 23, evening):** $24.99 every 12 weeks with 7 days free, or $9.99 a month. No yearly plan. The free version stays.
4. **What subscribers get:** unlimited strength tests, and plan options personalized from the latest one: workout style, reps, weights, breaks and speed. The plan never changes drastically.
5. **Positioning:** made for women, built on published strength guidance, supporting aging well. Reps, breaks and the rest follow research or accepted practice.
6. **Look:** light and bright, subtle plum and pink, never girly. Fitness-app layouts, type and giant numbers.

**Changed late on Dec 23. These replace the older sections below wherever they differ:**

7. **Two starts:** test my strength, or start a free workout. Two short questions first (how active, age group), then safety.
8. **First value is awareness.** Her result sits beside a "good" level for her age group, with one small week 1 goal. Good levels are published averages (chair stands, balance) or our own goal (push-ups), and the screen says which. This replaces "never compared with an age group". Wording stays kind.
9. **She counts and types her number.** Timed test or a plain number field. No camera.
10. **Second value is the standard workout,** the same for everyone, with no sign-in.
11. **Sign-in unlocks one free plan:** her reps, breaks and focus. **Plus** changes it after every session, and adds the kitchen, stairs and back routines. Easier versions after pain are always free.
12. **It should feel like a class:** a voice with cues, plus music, affirmations or science.
13. **Gifts:** 12 weeks for $24.99, never renews. Also for employers giving retirement gifts.
14. **US first, India later.** Only name rivals with significant downloads.
15. **Code and hosting:** a GitHub repo called Shakti-Fitness under devikulkarni4, put online with Vercel from there.
16. **The "good" level for her age group stays.** This replaces the older "never compare her with an age group" rule.
17. **The standard workout is free with no limit,** always the same steps. New workouts are the reason to subscribe. Until then she sees every step of them, locked. New animation for them can wait. The free test stays once every 4 weeks.
18. **Phone layout only.** On a laptop the app sits inside Devi's iPhone frame. Everything for reviewers sits outside it. On a real phone the reviewer notes are below the app.
19. **The voice** is the most natural one already on the device. Devi said no to downloading a speech tool.

**How the score works now:** each part is her number divided by the good level, capped at 100. The total is the average. The part furthest from good is her focus. See `lib/good-level.ts`.

**Settled Dec 24:** the gift stays $24.99. The hardest decision for the Loom is choosing one idea out of 70. The newer app version waits for Devi's yes before it goes on the live site.

**Decided since:** one free recheck every four weeks, the legs result right after the chair test, and the 12-week plan preselected. **Not decided:** "Was this you?" when a score jumps.

**One thing to handle with care:** the assignment rules say progress should move only when she really does the thing. The clock leads this workout, so on screen call them "guided reps". Do not say the app counted or checked them. Her own answers after each set are the real feedback.

---

## 1. The product

**Promise:** Get stronger at home in about 14 minutes, with a chair, a counter and two water bottles.

**For:** women about 45 to 70 who have never followed a strength program. Menopause is context, never a question we ask.

**Why not a chatbot or a free video?** They can explain an exercise. They don't guide her rep by rep, find her weakest area, remember how each set felt and change the next one.

**Still for Devi to answer:** why this idea is close to you. The Microsoft lesson, that asking for help made people feel dependent, is a strong start. Shakti should make her feel capable, not looked after.

---

## 2. The one main journey

| # | Screen | What she does | What she gets | Done when |
|---|---|---|---|---|
| 1 | **Welcome** | Taps one button | The promise, a moving figure, and "Free to start. Plus is $24.99 every 12 weeks" | A new person can say what this is in 10 seconds |
| 2 | **Health check** | Checks four statements | A clear stop or go | Any yes says to check with a doctor first |
| 3 | **Equipment** | Picks bottles, dumbbells, backpack or nothing yet | A plan that uses what she owns | Her choice shows up in the workout |
| 4 | **Strength check** | Chair stands in 30 seconds, wall push-ups, one-leg balance | A test she can pass | Each part can be skipped, repeated or stopped |
| 5 | **Score** | Watches it appear | A total, three bars and her focus area on a body map | It feels like a win at 20 or at 80 |
| 6 | **Workout** | Follows five guided moves | Muscles, pace, breathing, form, countdown | She could follow it without help |
| 7 | **Finish** | Sees what she did | What she trained and what it helps in daily life | Takes under 10 seconds to read |
| 8 | **Paywall** | Compares free and Plus | A plan built around her focus area | She can explain why to pay |
| 9 | **Home** | Sees her week | Next workout and a weekly goal | A missed day resets nothing |
| 10 | **Progress** | Sees week 4 beside week 1 | A reason to come back, labeled sample | It is clear why she stays |

**For reviewers:** a "Use sample result" link on the strength check, a 4× workout speed, and a way to jump between screens. Keep these outside the phone frame on a laptop and below it on a phone.

**First minute:** the full check takes about five minutes, so the Welcome screen has to make the product clear by itself, and "Use sample result" must reach the score within a minute.

### Strength score
```
legs    = chair stands ÷ 20 × 100
push    = wall push-ups ÷ 20 × 100
balance = seconds on one leg ÷ 30 × 100
```
Cap each at 100. The total is the average. The lowest is her focus area and gets 2 extra reps. This is a placeholder, her own starting point only, and never compared with an age group.

---

## 3. The guided workout

This is the experience people pay for. Everything below reads **one clock**.

**On screen:** moving figure, working muscles lit, large countdown, guided reps left, breathing cue, Slow / Steady / Brisk, Pause, and "This hurts".

| Pace | Effort | Hold | Return |
|---|---|---|---|
| Slow | 3s | 1s | 4s |
| Steady | 2s | 1s | 3s |
| Brisk | 1.2s | 0.5s | 1.8s |

Changing pace mid-rep keeps her place in the movement.

| Move | Reps | Works hardest | Helping | Breath | Why it matters |
|---|---|---|---|---|---|
| Chair stand | 8 | Front thighs, buttocks | Back thighs, core | Out as you stand | Stairs, low sofas, getting out of a car |
| Counter push-up | 8 | Chest, back of arms | Shoulders, core | In down, out up | Heavy doors, getting off the floor |
| Supported row | 10, 5 each arm | Upper back | Front of arms, core | Out as you pull | Carrying groceries, sitting taller |
| Stand and press | 6 | Thighs, buttocks, shoulders | Back of arms, core | Out as you stand and press | Lifting a bag onto a shelf |
| Heel raise | 10 | Calves | Core | Out as you rise | Pushing off as you walk |

**Two rounds. 4 seconds to get ready, 30 seconds of rest.** That is about 14 minutes at a steady pace, 16 slow and 10 brisk. Test this whenever reps or timing change, so the promise stays true.

**Tabs during a move:** Muscles, Breathing, Form, Benefits.

**After each set**
1. "Where did you feel that?" The right place, a joint, lower back, not sure. A wrong place gets a tip and an easier version.
2. "How hard was it?" Easy adds 2 reps to that move next round. Too hard removes 2. Stay between 4 and 12.

**"This hurts"** ends the move at once, offers the easier version and never cheers.

> Exercises, reps, score and safety wording need a physiotherapist before real use. Say so on screen and in the deck.

---

## 4. Look and feel

- **Feeling:** capable, warm, unhurried. A good coach in her own kitchen.
- **Avoid:** pastel "senior" design, medical blue, before-and-after pictures, neon gym style.
- **Figure:** a woman in midlife, drawn in code, with natural joints. Two muscle colors, always with text labels.
- **Type:** 17px or larger for reading. Numbers she can read from six feet away during a set.
- **Motion:** only when it explains something. Offer still poses for reduced motion.
- **Sound:** soft countdown tones after her first tap, with an off switch.
- **Reference:** the clickable prototype we already made. Use it for ideas, not code.

**A screen is finished when:** there is one obvious next action, every tap responds at once, nothing clips at 375px, the words sound kind, and the watermark is there.

---

## 5. The money

**$24.99 every 12 weeks with 7 days free, or $9.99 a month.** Mentioned on Welcome, explained on the paywall. Popular paid apps list $12.99 to $24.99 a month (see EVIDENCE.md).

| | Free | Shakti Plus |
|---|---|---|
| Strength check and first score | Yes | Yes |
| Standard workout | No limit | No limit |
| Muscles, pace, breathing, form, safety | Yes | Yes |
| Plan personalized from the latest test, adding weight over time | | Yes |
| Repeat the strength check | Every 4 weeks | Any time |
| Kitchen, stairs and back workouts | Preview of every step | Yes |

**Say plainly on the paywall:** it renews, the price it renews at, a reminder two days before the trial ends, and how to cancel. The payment step is a labeled demo.

**Model for 10,000 visits. Every rate is a guess.** It assumes 70% pick 12 weeks and 30% monthly. Renewals are counted for one year: 12-week plans at 45%, 65%, then 75%; monthly at 57%, 71%, 78%, then 80%.

| Step | Low | Base | High |
|---|---|---|---|
| Visit → start | 25% | 40% | 50% |
| Start → score | 50% | 60% | 70% |
| Score → sees the price | 70% | 80% | 85% |
| Sees it → pays, after any trial | 2% | 5% | 8% |
| **Payers** | about 17 | 96 | 238 |
| **First payments** | $359 | $1,967 | $4,877 |
| **First-year revenue** | $826 | $4,532 | $11,236 |
| **After card fees** | $789 | $4,329 | $10,732 |
| **Worth of one visit, after fees** | $0.08 | $0.43 | $1.07 |

At the base case, 100 payers need about 10,400 visits. A payer brings about $20 at the first payment and $45 in the first year, after card fees of 2.9% + $0.30.

---

## 6. For the deck

- **North star (Devi, Dec 24):** paying women who finished a workout this week. Trials don't count until she pays. First-month target: 60 of the first 100 payers (guess).
- **First month (guesses):** 100 payers, 60% of starters reach a score, 50% of those finish a first workout, 30% return in week one, 10% share.
- **Stop rule, set now:** fewer than 15 of 500 people who see the price end up paying.
- **First 100 buyers:** about 10 creators with a real story, filming "What's your mom's strength score?" with their mothers. Tagged links, paid per sale. Test both buyers: the woman herself, and the daughter who gifts it.
- **Why now to launch:** New Year.
- **Your engineer's first two weeks:** the guided workout, then the free journey with tracking, then subscriptions and cancelling, then the week-four retest.
- **Left out:** accounts, native apps, community, wearables, nutrition, camera counting or form checks, gifting, other languages.

---

## 7. Steps for Claude Code

Claude Code proposes, Devi says yes, then it builds.

**Wednesday night: a working foundation**
1. Setup and a plan everyone agrees on
2. The workout clock, with tests for timing, pause and pace changes
3. The drawn figure doing one chair stand, refined together

**Thursday morning: the part people pay for**

4. The guided workout for one move, tested on a real phone
5. The other four moves, then rest questions and "This hurts"

**Thursday afternoon: the journey and the money**

6. Welcome, health check and equipment
7. Strength check and the score reveal
8. Finish, paywall and demo payment
9. Home and progress at week 4

**Thursday evening**

10. Put it online, after Devi's yes. Watch three people use it. Stay quiet. Write down where they stop.

**Friday morning**

11. Audit every screen, fix only what Devi chooses, then freeze
12. Record the Loom, open every link in a private window, send by midday

**If time runs short, cut in this order:** sound, stand and press, Progress detail, 4× speed. Never cut the score, the guided workout or the paywall.

---

## 8. Tools

| When | Tool | For |
|---|---|---|
| Wed | Claude Code, Node.js, Git | Building and saving versions |
| Thu | An iPhone and an Android phone | The only honest test |
| Thu, after Devi's yes | Vercel | The live link |
| After Devi's yes | GitHub | Sharing code, if you choose to |
| Thu night | Slides | The deck |
| Fri | Loom, camera on | Walkthrough |
