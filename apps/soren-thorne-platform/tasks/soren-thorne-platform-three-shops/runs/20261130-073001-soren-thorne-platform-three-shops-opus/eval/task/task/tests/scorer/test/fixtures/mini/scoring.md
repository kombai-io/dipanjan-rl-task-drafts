# Scoring (scorer test fixture)

A small rubric for the scorer's tests: 8 checks, 5 guards, 2 gates, 2 clusters and 3 groups, one of
them judging a guard only. It's written by hand and changes only with the tests.

## 1. Points possible

31: 16 from standalone checks, plus 15 from 2 clusters.

## 2. How each item earns

- **A cluster** is worth its largest member's points.
  - **pair** (5): A-1 at 5 points; A-2 at 1. One fact on two surfaces.
  - **clock** (10): B-1A and B-1B, 10 points each. One check per clock.
- **A set check** scores 1 on an exact match, and otherwise its F0.5.

## 3. Guards and gates

- A judged guard that fires is confirmed.

## 4. The score

- **the strict pass:** C-1 met, and G-crit doesn't fire;

## 7.1 The groups

| Group | Checks | Views its calls share |
|---|---|---|
| **1 One** (4) | S-1, S-2, A-1, B-1A | V01, V02 |
| **2 Two** (4) | C-1, N-1, A-2, B-1B | V03 |
| **3 Three** (0) | — | V04 |
