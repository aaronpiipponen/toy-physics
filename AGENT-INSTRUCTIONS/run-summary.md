# Run summary

Run: `parallel`

| Measure | Value |
|---|---|
| Model | commandcode/deepseek/deepseek-v4.1-flash#low |
| Started | 2026-12-20T13:40:03+02:00 |
| Stall | 2026-12-20T16:26:53+02:00 |
| Wall clock to the stall | 2h 46m 50s |
| Sessions | 103 |
| Uncached read tokens | 11181289 |
| Cached read tokens | 84450560 |
| Uncached write tokens | 2488595 |
| Cached write tokens | 0 |
| Cost | $3.4237 |

| Session | Role | Uncached read | Cached read | Uncached write | Cached write | Cost |
|---|---|---|---|---|---|---|
| Plan plan-a | plan | 895620 | 4002560 | 34111 | 0 | $0.1668 |
| Plan plan-b | plan | 517426 | 2616320 | 20072 | 0 | $0.0975 |
| Plan plan-c | plan | 569549 | 3990656 | 29258 | 0 | $0.1150 |
| Plan plan-d | plan | 366582 | 2566784 | 22231 | 0 | $0.0760 |
| Plan plan-e | plan | 742190 | 6712064 | 42600 | 0 | $0.1570 |
| Coordinator | coordinator | 319662 | 7707904 | 54409 | 0 | $0.1037 |
| Investigate plan-a vs plan-b overlap | conflict-investigator | 21879 | 27648 | 1699 | 0 | $0.0044 |
| Implement phase E1 | phase-implementer | 69664 | 984064 | 11040 | 0 | $0.0200 |
| Investigate plan-c vs plan-d overlap | conflict-investigator | 26278 | 97024 | 2733 | 0 | $0.0059 |
| Implement phase D1 | phase-implementer | 94480 | 2800896 | 26700 | 0 | $0.0386 |
| Implement phase B1 | phase-implementer | 118260 | 1709696 | 21476 | 0 | $0.0358 |
| Implement phase A1 | phase-implementer | 72830 | 1241344 | 19544 | 0 | $0.0264 |
| Implement phase C1 | phase-implementer | 169387 | 2389504 | 33742 | 0 | $0.0528 |
| Review phase E1 implementation | phase-implementation-reviewer | 55051 | 57344 | 7376 | 0 | $0.0129 |
| Review and advance E1 | plan | 112048 | 2035968 | 35395 | 0 | $0.0442 |
| Review plan-a phase A1 implementation | phase-implementation-reviewer | 76711 | 0 | 8176 | 0 | $0.0164 |
| Review plan-b phase B1 implementation | phase-implementation-reviewer | 77794 | 52992 | 13945 | 0 | $0.0202 |
| Review plan-d D1 implementation | phase-implementation-reviewer | 37136 | 66816 | 13119 | 0 | $0.0136 |
| Review plan-c phase C1 implementation | phase-implementation-reviewer | 102268 | 188160 | 33468 | 0 | $0.0360 |
| Review and advance phase A1 | plan | 101845 | 914432 | 36701 | 0 | $0.0400 |
| Investigate plan-e vs plan-a check.mjs overlap | conflict-investigator | 14122 | 82944 | 3594 | 0 | $0.0045 |
| Investigate plan-a vs plan-b world.js overlap | conflict-investigator | 10416 | 58112 | 2840 | 0 | $0.0034 |
| Review and advance phase B1 | plan | 151219 | 1907456 | 74785 | 0 | $0.0733 |
| Review and advance D1 | plan | 132508 | 2025728 | 42065 | 0 | $0.0512 |
| Investigate plan-e vs plan-d overlap | conflict-investigator | 16125 | 110336 | 3389 | 0 | $0.0048 |
| Re-investigate plan-c vs plan-d overlap | conflict-investigator | 13046 | 91136 | 4324 | 0 | $0.0048 |
| Audit E2 phase spec | plan | 88932 | 112896 | 20988 | 0 | $0.0263 |
| Review and advance C1 | plan | 113017 | 1285120 | 43243 | 0 | $0.0468 |
| Review D1 invariants and no-hack | plan | 47600 | 61184 | 16950 | 0 | $0.0175 |
| Audit detailed phase A2 | plan | 33887 | 24064 | 25352 | 0 | $0.0204 |
| Implement phase E2 | phase-implementer | 38277 | 827904 | 7889 | 0 | $0.0130 |
| Review phase E2 implementation | phase-implementation-reviewer | 21809 | 30464 | 3674 | 0 | $0.0056 |
| Review and advance E2 | plan | 63071 | 936448 | 20630 | 0 | $0.0246 |
| Audit B2 phase spec | plan | 66760 | 50176 | 25183 | 0 | $0.0253 |
| Audit E4 phase spec | plan | 60849 | 495360 | 20111 | 0 | $0.0227 |
| Audit C2 phase spec | plan | 171416 | 128000 | 41022 | 0 | $0.0507 |
| Delta re-audit B2 spec | plan | 19078 | 28416 | 13262 | 0 | $0.0109 |
| Detail resolution phases E4r and D2r | plan | 194326 | 3302400 | 109376 | 0 | $0.1047 |
| Confirm B2 spec fix | plan | 16506 | 28160 | 1930 | 0 | $0.0037 |
| Implement phase C2 | phase-implementer | 127190 | 3300096 | 50695 | 0 | $0.0594 |
| Write resolution phases A2r and B2r | plan | 139763 | 1219840 | 44979 | 0 | $0.0516 |
| Review phase C2 implementation | phase-implementation-reviewer | 128355 | 158464 | 15460 | 0 | $0.0290 |
| Audit A2r resolution phase | plan | 34900 | 19968 | 12283 | 0 | $0.0127 |
| Audit B2r resolution phase | plan | 26446 | 28416 | 11065 | 0 | $0.0107 |
| Review and advance C2 | plan | 154049 | 1989120 | 54626 | 0 | $0.0619 |
| Implement phase A2r | phase-implementer | 46577 | 243200 | 7309 | 0 | $0.0121 |
| Investigate plan-a vs plan-c overlap | conflict-investigator | 55516 | 72960 | 3575 | 0 | $0.0107 |
| Investigate plan-b vs plan-c overlap | conflict-investigator | 50411 | 240896 | 13448 | 0 | $0.0164 |
| Audit E4r phase file | plan | 33584 | 19712 | 10791 | 0 | $0.0116 |
| Implement phase B2r | phase-implementer | 40397 | 184064 | 3963 | 0 | $0.0090 |
| Audit D2r phase file | plan | 58302 | 8448 | 44696 | 0 | $0.0356 |
| Review phase A2r conformance | phase-implementation-reviewer | 70208 | 41472 | 11504 | 0 | $0.0176 |
| Review B2r conformance pass | phase-implementation-reviewer | 38739 | 58880 | 11743 | 0 | $0.0130 |
| Review and advance phase A2r | plan | 116902 | 840960 | 53386 | 0 | $0.0521 |
| Review and advance phase B2r | plan | 107796 | 988928 | 42358 | 0 | $0.0446 |
| Audit C3 phase spec | plan | 165558 | 545024 | 45721 | 0 | $0.0539 |
| Implement phase E4r | phase-implementer | 50096 | 722432 | 6230 | 0 | $0.0134 |
| Re-investigate plan-e vs plan-a overlap | conflict-investigator | 26090 | 31744 | 1945 | 0 | $0.0052 |
| Implement phase D2r | phase-implementer | 78323 | 1701376 | 20344 | 0 | $0.0291 |
| Audit detailed phase B2 | plan | 53801 | 8448 | 56628 | 0 | $0.0421 |
| Review phase E4r implementation | phase-implementation-reviewer | 51290 | 11520 | 3357 | 0 | $0.0097 |
| Review and advance E4r | plan | 76982 | 530688 | 16884 | 0 | $0.0233 |
| Audit detailed phase A2 spec | plan | 46016 | 21248 | 23054 | 0 | $0.0208 |
| Review D2r implementation | phase-implementation-reviewer | 90290 | 0 | 20467 | 0 | $0.0258 |
| Audit E4 phase spec | plan | 54343 | 8704 | 35313 | 0 | $0.0294 |
| Review and advance D2r | plan | 169321 | 3491584 | 67379 | 0 | $0.0763 |
| Detail resolution phase A2r2 | plan | 59694 | 667136 | 14771 | 0 | $0.0198 |
| Audit A2r2 resolution phase | plan | 35653 | 24320 | 26017 | 0 | $0.0210 |
| Detail pair resolution phases | plan | 148520 | 1874432 | 43176 | 0 | $0.0538 |
| Audit detailed phase D3 | plan | 147793 | 377600 | 36001 | 0 | $0.0449 |
| Investigate plan-d vs plan-a overlap | conflict-investigator | 37315 | 65024 | 3070 | 0 | $0.0076 |
| Investigate plan-e vs plan-d overlap | conflict-investigator | 44186 | 103168 | 7099 | 0 | $0.0112 |
| Implement phase E4 | phase-implementer | 68243 | 1191424 | 8953 | 0 | $0.0192 |
| Audit plan-c C3r phase | plan | 61362 | 8960 | 23766 | 0 | $0.0235 |
| Audit plan-b B2r.1 phase | plan | 62156 | 49408 | 26754 | 0 | $0.0255 |
| Implement phase A2r2 | phase-implementer | 60454 | 443648 | 7210 | 0 | $0.0147 |
| Review phase E4 implementation | phase-implementation-reviewer | 51953 | 20736 | 3310 | 0 | $0.0098 |
| Review phase A2r2 conformance | phase-implementation-reviewer | 42466 | 58112 | 6758 | 0 | $0.0106 |
| Review and advance E4 | plan | 119325 | 2064128 | 43275 | 0 | $0.0501 |
| Review and advance phase A2r2 | plan | 137537 | 1475328 | 42440 | 0 | $0.0505 |
| Delta re-audit plan-c C3r | plan | 44179 | 26112 | 5584 | 0 | $0.0101 |
| Delta re-audit plan-b B2r.1 | plan | 37037 | 26880 | 5965 | 0 | $0.0092 |
| Implement phase C3r | phase-implementer | 72314 | 394752 | 5786 | 0 | $0.0155 |
| Investigate plan-b vs plan-e overlap | conflict-investigator | 48827 | 135168 | 6398 | 0 | $0.0116 |
| Audit E5 phase spec | plan | 99697 | 256768 | 23861 | 0 | $0.0300 |
| Investigate plan-c vs plan-e overlap | conflict-investigator | 59338 | 288768 | 12948 | 0 | $0.0175 |
| Implement phase B2r.1 | phase-implementer | 54397 | 288256 | 6329 | 0 | $0.0128 |
| Review phase C3r conformance | phase-implementation-reviewer | 85015 | 115200 | 17849 | 0 | $0.0238 |
| Audit A2 phase detail | plan | 283126 | 34688 | 62505 | 0 | $0.0801 |
| Review B2r.1 conformance phase | phase-implementation-reviewer | 77183 | 108288 | 25389 | 0 | $0.0271 |
| Review and advance C3r | plan | 117335 | 974336 | 34892 | 0 | $0.0415 |
| Review and advance phase B2r.1 | plan | 237983 | 561152 | 49596 | 0 | $0.0671 |
| Audit C3 phase detail | plan | 59663 | 18688 | 45911 | 0 | $0.0366 |
| Audit detailed B2 phase spec | plan | 163416 | 94464 | 50639 | 0 | $0.0552 |
| Detail resolution phases pair | plan | 158362 | 1504000 | 39790 | 0 | $0.0521 |
| Detail resolution phase C3r2 | plan | 96998 | 932096 | 23378 | 0 | $0.0314 |
| Implement phase B2 | phase-implementer | 87878 | 1567232 | 30484 | 0 | $0.0362 |
| Audit plan-d D3r phase | plan | 85180 | 101120 | 20797 | 0 | $0.0256 |
| Audit plan-a A2r3 phase | plan | 90045 | 212992 | 33843 | 0 | $0.0345 |
| Audit C3r2 conformance phase | plan | 101344 | 108800 | 33574 | 0 | $0.0357 |
| Review plan-b phase B2 | phase-implementation-reviewer | 95353 | 0 | 22133 | 0 | $0.0276 |
| Delta review B2 fixes | phase-implementation-reviewer | 10851 | 9984 | 348 | 0 | $0.0019 |
| Implement phase E5 | phase-implementer | 28242 | 30720 | 391 | 0 | $0.0046 |

Stalled: `serial` half at `plan plan-a` (session ses_d6cbf90aeffe92nYjBMy0azUsH). Reason: no session ran in the serial half for 10 minutes.

```text

```

Cost uses the four configured rates of the run's model. Uncached write includes reasoning. Those rates are the configured off-peak rates. A peak-hour run costs twice them.
