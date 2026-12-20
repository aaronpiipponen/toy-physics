# Run summary

Run: `parallel`

| Measure | Value |
|---|---|
| Model | commandcode/deepseek/deepseek-v4.1-flash#low |
| Started | 2026-12-20T02:20:47+02:00 |
| Stall | 2026-12-20T05:26:34+02:00 |
| Wall clock to the stall | 3h 5m 47s |
| Sessions | 180 |
| Uncached read tokens | 15737386 |
| Cached read tokens | 205863168 |
| Uncached write tokens | 4537834 |
| Cached write tokens | 0 |
| Cost | $5.7009 |

| Session | Role | Uncached read | Cached read | Uncached write | Cached write | Cost |
|---|---|---|---|---|---|---|
| Plan plan-a | plan | 487848 | 11814400 | 56645 | 0 | $0.1426 |
| Plan plan-b | plan | 571005 | 10536192 | 71315 | 0 | $0.1600 |
| Plan plan-c | plan | 788009 | 11215616 | 55859 | 0 | $0.1854 |
| Plan plan-d | plan | 674071 | 12722688 | 63542 | 0 | $0.1774 |
| Plan plan-e | plan | 611040 | 12888320 | 48431 | 0 | $0.1594 |
| Coordinator | coordinator | 217607 | 23558912 | 80951 | 0 | $0.1519 |
| Implement phase E1 | phase-implementer | 54076 | 765440 | 12571 | 0 | $0.0180 |
| Implement phase A1 | phase-implementer | 62531 | 1047040 | 13513 | 0 | $0.0206 |
| Investigate plan-a vs plan-b overlap | conflict-investigator | 65343 | 447744 | 23824 | 0 | $0.0254 |
| Investigate plan-c vs plan-d overlap | conflict-investigator | 32035 | 395776 | 10290 | 0 | $0.0122 |
| Implement phase B1 | phase-implementer | 79357 | 1923328 | 28685 | 0 | $0.0349 |
| Re-detail D1 phase | plan | 94651 | 610304 | 31755 | 0 | $0.0351 |
| Review E1 implementation | phase-implementation-reviewer | 36461 | 20736 | 5305 | 0 | $0.0087 |
| Review phase A1 implementation | phase-implementation-reviewer | 74279 | 50944 | 10019 | 0 | $0.0173 |
| Review and advance E1 | plan | 97948 | 1180928 | 24498 | 0 | $0.0329 |
| Review phase B1 implementation | phase-implementation-reviewer | 50029 | 59136 | 18201 | 0 | $0.0186 |
| Audit re-detailed D1 phase | plan | 96968 | 154112 | 44791 | 0 | $0.0419 |
| Investigate plan-e vs plan-c overlap | conflict-investigator | 18573 | 137728 | 6043 | 0 | $0.0068 |
| Review and advance A1 | plan | 90027 | 1122816 | 23759 | 0 | $0.0311 |
| Investigate plan-e vs plan-d overlap | conflict-investigator | 22054 | 217344 | 7968 | 0 | $0.0087 |
| Re-detail C1 phase | plan | 89468 | 549632 | 21851 | 0 | $0.0282 |
| Audit E2 phase spec | plan | 95132 | 95744 | 52333 | 0 | $0.0460 |
| Review E1 invariant compliance | plan | 55105 | 101632 | 18036 | 0 | $0.0194 |
| Audit phase A2 spec | plan | 43060 | 104448 | 13541 | 0 | $0.0149 |
| Delta review B1 fixes | phase-implementation-reviewer | 29632 | 30720 | 3586 | 0 | $0.0067 |
| Audit re-detailed C1 phase | plan | 75262 | 8448 | 44134 | 0 | $0.0378 |
| Review and advance B1 | plan | 180361 | 2648832 | 109945 | 0 | $0.1010 |
| Implement phase D1 | phase-implementer | 87344 | 1784320 | 16304 | 0 | $0.0282 |
| Re-investigate plan-d vs plan-c overlap | conflict-investigator | 36583 | 148224 | 17027 | 0 | $0.0161 |
| Implement phase C1 | phase-implementer | 92800 | 1367040 | 32972 | 0 | $0.0378 |
| Review D1 implementation | phase-implementation-reviewer | 69133 | 8704 | 10804 | 0 | $0.0169 |
| Implement phase E2 | phase-implementer | 29390 | 965376 | 11224 | 0 | $0.0140 |
| Investigate plan-c vs plan-e E2 overlap | conflict-investigator | 47474 | 580864 | 16399 | 0 | $0.0187 |
| Investigate plan-d vs plan-e E2 overlap | conflict-investigator | 23442 | 149760 | 5200 | 0 | $0.0071 |
| Review phase E2 implementation | phase-implementation-reviewer | 51512 | 17408 | 3608 | 0 | $0.0099 |
| Review and advance D1 | plan | 73099 | 460800 | 15601 | 0 | $0.0217 |
| Review and advance E2 | plan | 96977 | 795904 | 28783 | 0 | $0.0342 |
| Write A2 resolution phase | plan | 93477 | 846336 | 30230 | 0 | $0.0347 |
| Audit detailed phase B2 | plan | 156495 | 364544 | 104408 | 0 | $0.0872 |
| Review plan-c phase C1 | phase-implementation-reviewer | 77282 | 8704 | 4949 | 0 | $0.0146 |
| Review and advance C1 | plan | 123561 | 1229824 | 54912 | 0 | $0.0552 |
| Audit E4 phase specification | plan | 26673 | 28416 | 23956 | 0 | $0.0185 |
| Audit plan-a A2r phase spec | plan | 63423 | 206592 | 30466 | 0 | $0.0284 |
| Implement phase E4 | phase-implementer | 41543 | 1043968 | 16615 | 0 | $0.0193 |
| Implement phase A2r | phase-implementer | 71938 | 2320896 | 19746 | 0 | $0.0296 |
| Audit C2 phase detail | plan | 46947 | 28672 | 17894 | 0 | $0.0179 |
| Investigate plan-a vs plan-e overlap | conflict-investigator | 48594 | 364288 | 17444 | 0 | $0.0188 |
| Investigate plan-b vs plan-e overlap | conflict-investigator | 22038 | 89856 | 3736 | 0 | $0.0058 |
| Implement phase B2 | phase-implementer | 190239 | 9732096 | 120869 | 0 | $0.1303 |
| Review phase E4 implementation | phase-implementation-reviewer | 24183 | 29440 | 7977 | 0 | $0.0085 |
| Review phase A2r implementation | phase-implementation-reviewer | 52156 | 29696 | 9408 | 0 | $0.0136 |
| Review and advance E4 | plan | 132278 | 2288640 | 43549 | 0 | $0.0528 |
| Invariant review C1 diff | plan | 67908 | 39168 | 17006 | 0 | $0.0205 |
| Review and advance A2r | plan | 161536 | 3296000 | 76284 | 0 | $0.0799 |
| Audit E5 phase spec | plan | 66808 | 131328 | 23149 | 0 | $0.0243 |
| Write resolution phase files | plan | 85026 | 1046016 | 21068 | 0 | $0.0285 |
| Audit D2r phase spec | plan | 24189 | 28160 | 6898 | 0 | $0.0079 |
| Audit C2r phase spec | plan | 27454 | 113664 | 10495 | 0 | $0.0108 |
| Review phase B2 implementation | phase-implementation-reviewer | 82420 | 0 | 36371 | 0 | $0.0342 |
| Re-investigate plan-b vs plan-e after B2 re-detail | conflict-investigator | 37044 | 64256 | 1531 | 0 | $0.0067 |
| Implement phase D2r | phase-implementer | 63123 | 663808 | 6630 | 0 | $0.0154 |
| Implement phase C2r | phase-implementer | 48379 | 629248 | 5765 | 0 | $0.0126 |
| Audit detailed phase A3 | plan | 120103 | 178944 | 42747 | 0 | $0.0442 |
| Investigate plan-a vs plan-c overlap | conflict-investigator | 27064 | 158976 | 5571 | 0 | $0.0079 |
| Investigate plan-a vs plan-d overlap | conflict-investigator | 36746 | 242176 | 14093 | 0 | $0.0147 |
| Review phase D2r implementation | phase-implementation-reviewer | 27619 | 36608 | 7370 | 0 | $0.0087 |
| Review phase C2r implementation | phase-implementation-reviewer | 37007 | 26624 | 2503 | 0 | $0.0071 |
| Review C2r and detail C2 | plan | 158616 | 1862144 | 68382 | 0 | $0.0704 |
| Review D2r and detail D2 | plan | 111517 | 1367296 | 58459 | 0 | $0.0559 |
| Delta review B2 fixes | phase-implementation-reviewer | 69297 | 70400 | 15293 | 0 | $0.0198 |
| Audit D2 phase spec | plan | 28590 | 75264 | 31639 | 0 | $0.0235 |
| Audit C2 phase detail | plan | 76557 | 5632 | 60597 | 0 | $0.0479 |
| Delta review B2 one-line fix | phase-implementation-reviewer | 33141 | 27904 | 3371 | 0 | $0.0071 |
| Review and advance B2 | plan | 160374 | 1861376 | 73335 | 0 | $0.0736 |
| Delta audit D2 phase fixes | plan | 18215 | 38400 | 25435 | 0 | $0.0181 |
| Implement phase D2 | phase-implementer | 74751 | 1849088 | 27523 | 0 | $0.0333 |
| Delta audit C2 phase fixes | plan | 39721 | 19712 | 10553 | 0 | $0.0123 |
| Review phase D2 implementation | phase-implementation-reviewer | 65236 | 16128 | 16755 | 0 | $0.0199 |
| Audit B3 phase specification | plan | 105911 | 161536 | 34383 | 0 | $0.0370 |
| Write A3r and C2r2 resolution phases | plan | 184123 | 4027136 | 51396 | 0 | $0.0705 |
| Review D2 and detail D3 | plan | 141644 | 983552 | 75290 | 0 | $0.0694 |
| Audit A3r phase spec | plan | 76809 | 0 | 30299 | 0 | $0.0297 |
| Audit C2r2 phase spec | plan | 80665 | 105216 | 14529 | 0 | $0.0211 |
| Detail B3r resolution phase | plan | 110336 | 751104 | 35442 | 0 | $0.0401 |
| Implement phase A3r | phase-implementer | 102173 | 2394880 | 26779 | 0 | $0.0386 |
| Implement phase C2r2 | phase-implementer | 54507 | 790784 | 6266 | 0 | $0.0143 |
| Re-investigate plan-a vs plan-d overlap | conflict-investigator | 42261 | 200960 | 4748 | 0 | $0.0098 |
| Implement phase B3r | phase-implementer | 378004 | 10748416 | 110531 | 0 | $0.1553 |
| Implement phase E5 | phase-implementer | 69590 | 1445120 | 12343 | 0 | $0.0222 |
| Audit D3 phase specification | plan | 113630 | 158208 | 40855 | 0 | $0.0420 |
| Investigate plan-a vs plan-e overlap | conflict-investigator | 56982 | 370176 | 16580 | 0 | $0.0196 |
| Investigate plan-c vs plan-e overlap | conflict-investigator | 64818 | 249600 | 14159 | 0 | $0.0190 |
| Investigate plan-d vs plan-e overlap | conflict-investigator | 53513 | 515840 | 11979 | 0 | $0.0168 |
| Investigate plan-b vs plan-c overlap | conflict-investigator | 102236 | 414464 | 9488 | 0 | $0.0223 |
| Investigate plan-b vs plan-d overlap | conflict-investigator | 144400 | 454912 | 19460 | 0 | $0.0347 |
| Review phase C2r2 | phase-implementation-reviewer | 44480 | 20480 | 2627 | 0 | $0.0083 |
| Review C2r2 and detail C2 | plan | 269539 | 1349632 | 53846 | 0 | $0.0768 |
| Review phase E5 implementation | phase-implementation-reviewer | 36401 | 20736 | 6574 | 0 | $0.0095 |
| Review and advance E5 | plan | 137723 | 1490432 | 38340 | 0 | $0.0481 |
| Review phase A3r implementation | phase-implementation-reviewer | 104706 | 62720 | 27706 | 0 | $0.0325 |
| Audit E3 phase detail | plan | 149537 | 176640 | 44369 | 0 | $0.0496 |
| Audit freshly detailed C2 phase | plan | 132756 | 466432 | 111777 | 0 | $0.0884 |
| Review and advance A3r | plan | 95949 | 395520 | 20131 | 0 | $0.0277 |
| Re-detail B3r spec conflict | plan | 207539 | 5203712 | 98494 | 0 | $0.1058 |
| Implement phase D3 | phase-implementer | 109341 | 3943936 | 39329 | 0 | $0.0518 |
| Survey core simulation | plan | 49356 | 247808 | 11617 | 0 | $0.0151 |
| Survey tests and gates | plan | 38442 | 147968 | 16918 | 0 | $0.0164 |
| Survey docs and presentation | plan | 42100 | 117504 | 26827 | 0 | $0.0228 |
| Implement phase E3 | phase-implementer | 69773 | 2247680 | 17230 | 0 | $0.0275 |
| Cross-check survey findings | plan | 66995 | 249088 | 31299 | 0 | $0.0296 |
| Review phase D3 implementation | phase-implementation-reviewer | 71108 | 21248 | 21094 | 0 | $0.0234 |
| Review phase E3 implementation | phase-implementation-reviewer | 71536 | 133632 | 36089 | 0 | $0.0328 |
| Delta review D3 wording fixes | phase-implementation-reviewer | 45888 | 71168 | 3511 | 0 | $0.0092 |
| Review and advance D3 | plan | 104198 | 528128 | 24450 | 0 | $0.0319 |
| Detail A4 survey remediation | plan | 97823 | 920064 | 37630 | 0 | $0.0400 |
| Review and advance E3 | plan | 62982 | 241664 | 7216 | 0 | $0.0145 |
| Survey E1 clock counters | plan | 28928 | 128000 | 4611 | 0 | $0.0075 |
| Survey E2 accessibility layout | plan | 35118 | 140032 | 7460 | 0 | $0.0102 |
| Survey E4 E5 panel styles | plan | 23892 | 150016 | 10195 | 0 | $0.0102 |
| Survey E3 docs scope mapping | plan | 73380 | 269568 | 19324 | 0 | $0.0234 |
| Audit revised B3r phase spec | plan | 163717 | 189952 | 65490 | 0 | $0.0644 |
| Survey scenarios and replay seam | plan | 72268 | 396544 | 29059 | 0 | $0.0295 |
| Survey panel and state wiring | plan | 42459 | 177408 | 19849 | 0 | $0.0188 |
| Survey scenarios tests and docs | plan | 87715 | 807680 | 32483 | 0 | $0.0351 |
| Audit A4 phase detail | plan | 117045 | 212736 | 39673 | 0 | $0.0420 |
| Cross-check survey findings | plan | 74103 | 634112 | 26044 | 0 | $0.0286 |
| Cross-check survey findings | plan | 78935 | 448256 | 38993 | 0 | $0.0366 |
| Write plan-e user stories | plan | 59115 | 444160 | 19266 | 0 | $0.0218 |
| Implement phase A4 | phase-implementer | 104049 | 710400 | 38671 | 0 | $0.0409 |
| User test A: accessibility/reduced-motion-starts-paused | user-tester | 24940 | 192000 | 5520 | 0 | $0.0076 |
| User test B: accessibility/reduced-motion-starts-paused | user-tester | 39420 | 627200 | 11813 | 0 | $0.0149 |
| Write plan-d user stories | plan | 70251 | 338432 | 35378 | 0 | $0.0328 |
| Review phase A4 implementation | phase-implementation-reviewer | 89151 | 4864 | 23363 | 0 | $0.0274 |
| User test A: controls/hover-and-press-feedback | user-tester | 26835 | 414208 | 14729 | 0 | $0.0141 |
| User test B: controls/hover-and-press-feedback | user-tester | 19732 | 339200 | 9959 | 0 | $0.0100 |
| Write plan-c C2r3 resolution | plan | 77932 | 379904 | 8517 | 0 | $0.0179 |
| User test A: controls/pause-pressed-state | user-tester | 9283 | 156416 | 3760 | 0 | $0.0041 |
| Review and advance A4 | plan | 50694 | 224768 | 4048 | 0 | $0.0107 |
| User test B: controls/pause-pressed-state | user-tester | 23593 | 657664 | 8522 | 0 | $0.0106 |
| User test A: controls/tool-and-toggle-states | user-tester | 21849 | 380416 | 11594 | 0 | $0.0114 |
| Write plan-a user story suite | plan | 71717 | 762880 | 17463 | 0 | $0.0235 |
| Implement phase C2r3 | phase-implementer | 41821 | 239872 | 2395 | 0 | $0.0084 |
| Review phase C2r3 rename | phase-implementation-reviewer | 31689 | 20224 | 2363 | 0 | $0.0062 |
| Review C2r3 and detail C2 | plan | 151559 | 1765376 | 55457 | 0 | $0.0613 |
| User test B: controls/tool-and-toggle-states | user-tester | 19557 | 465408 | 9209 | 0 | $0.0099 |
| User test A: panel-layout/desktop-panel-grouping | user-tester | 6495 | 86016 | 4361 | 0 | $0.0038 |
| User test B: panel-layout/desktop-panel-grouping | user-tester | 9864 | 120064 | 6080 | 0 | $0.0055 |
| User test A: panel-layout/finished-presentation | user-tester | 26047 | 710656 | 11178 | 0 | $0.0127 |
| User test B: panel-layout/finished-presentation | user-tester | 16219 | 264960 | 9261 | 0 | $0.0088 |
| User test A: panel-layout/phone-width-layout | user-tester | 34333 | 815104 | 22101 | 0 | $0.0209 |
| User test B: panel-layout/phone-width-layout | user-tester | 35961 | 1009408 | 17631 | 0 | $0.0190 |
| Audit detailed phase C2 | plan | 164694 | 454656 | 55933 | 0 | $0.0596 |
| User test A: readout/live-counters | user-tester | 11280 | 256512 | 3512 | 0 | $0.0046 |
| User test B: readout/live-counters | user-tester | 10690 | 196864 | 3291 | 0 | $0.0042 |
| User test A: readout/readout-readability | user-tester | 15790 | 289792 | 7061 | 0 | $0.0075 |
| User test B: readout/readout-readability | user-tester | 17445 | 240128 | 7691 | 0 | $0.0080 |
| User test merge: plan-e | user-report-merger | 60006 | 118272 | 10175 | 0 | $0.0155 |
| User test A: opening-scene/cloth-patches-drape | user-tester | 25422 | 241408 | 5205 | 0 | $0.0077 |
| User test B: opening-scene/cloth-patches-drape | user-tester | 23937 | 299008 | 10489 | 0 | $0.0108 |
| Review phase B3r implementation | phase-implementation-reviewer | 148658 | 464640 | 29281 | 0 | $0.0413 |
| User test A: opening-scene/counters-move | user-tester | 18024 | 224512 | 4994 | 0 | $0.0064 |
| Implement phase C2 | phase-implementer | 129005 | 3614976 | 52941 | 0 | $0.0620 |
| User test B: opening-scene/counters-move | user-tester | 5550 | 102656 | 1764 | 0 | $0.0022 |
| User test A: opening-scene/phone-width-opening-scene | user-tester | 14918 | 297216 | 7173 | 0 | $0.0074 |
| User test B: opening-scene/phone-width-opening-scene | user-tester | 10553 | 145408 | 6590 | 0 | $0.0060 |
| User test A: opening-scene/soft-body-and-rope-swing | user-tester | 28609 | 813056 | 7098 | 0 | $0.0110 |
| User test B: opening-scene/soft-body-and-rope-swing | user-tester | 28050 | 564992 | 12376 | 0 | $0.0133 |
| User test A: opening-scene/three-circles-fall-and-rest | user-tester | 107912 | 880896 | 18591 | 0 | $0.0300 |
| Review and advance B3r | plan | 99203 | 660480 | 12054 | 0 | $0.0241 |
| User test B: opening-scene/three-circles-fall-and-rest | user-tester | 73954 | 1977088 | 28131 | 0 | $0.0339 |
| Survey body modules | plan | 98745 | 550144 | 38035 | 0 | $0.0393 |
| Survey step render docs | plan | 128673 | 782592 | 49206 | 0 | $0.0512 |
| Survey tests and gates | plan | 131724 | 1795840 | 49989 | 0 | $0.0551 |
| User test merge: plan-a | user-report-merger | 27716 | 90880 | 7630 | 0 | $0.0090 |
| Detail A5 user-test remediation | plan | 85149 | 307456 | 19579 | 0 | $0.0254 |
| User test A: choose-presets/reset-selected | user-tester | 30109 | 402176 | 3184 | 0 | $0.0076 |
| User test B: choose-presets/reset-selected | user-tester | 24299 | 283904 | 3940 | 0 | $0.0069 |
| Review plan-c phase C2 implementation | phase-implementation-reviewer | 103234 | 0 | 7997 | 0 | $0.0203 |
| Cross-check survey findings | plan | 36549 | 121600 | 1716 | 0 | $0.0069 |
| Cross-check survey findings | plan | 9094 | 26368 | 492 | 0 | $0.0017 |

Stalled: `parallel` half at `plan plan-e` (session ses_d6f2d6d58ffeU9eTtJWyfYuvl0). Reason: reply limit.

```text
Plan-d's user test is still running; plan-e's report hasn't changed and the `http://127.0.0.1:8915/` server is up. Waiting.
```

Cost uses the four configured rates of the run's model. Uncached write includes reasoning. Those rates are the configured off-peak rates. A peak-hour run costs twice them.
