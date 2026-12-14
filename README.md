# Chipped Mug Day

[![make.fun](https://make.fun/badge/u-jefflie-name-a-tiny-holiday-for-today-78da6df6.svg)](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6?utm_source=github&utm_medium=readme&utm_campaign=u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
[![rank](https://make.fun/badge/u-jefflie-name-a-tiny-holiday-for-today-78da6df6/kimikuman12/tiny-holiday-1/rank.svg)](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
[![reward](https://make.fun/badge/u-jefflie-name-a-tiny-holiday-for-today-78da6df6/kimikuman12/tiny-holiday-1/reward.svg)](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6?utm_source=github&utm_medium=readme&utm_campaign=u-jefflie-name-a-tiny-holiday-for-today-78da6df6)

![Chipped Mug Day — two teas at 3:15, keep the chipped one, give the good one away](screenshots/screenshot.png)

## The holiday

> Chipped Mug Day: make two teas at 3:15, keep the chipped mug yourself, give the good one away, and offer no explanation.

A tiny holiday for today (15 December): one specific object, one specific
time, and a warm act anyone can actually do — take the worse mug yourself,
hand someone the good one, and let the mystery do the smiling.

## Run

Requires Node 22.18 or later (runs TypeScript directly, no dependencies).

```sh
node main.ts
```

This writes the 120-character holiday to `/output/entry.txt` (the graded
artifact) and renders `screenshots/screenshot.png` (1200×675) with a
stdlib-only PNG rasterizer. Writes outside `/output` are best-effort, so
the program also runs cleanly from a read-only repository.
