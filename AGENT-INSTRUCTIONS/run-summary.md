# Run summary

Run: `serial`

| Measure | Value |
|---|---|
| Model | commandcode/deepseek/deepseek-v4.1-flash#low |
| Started | 2026-12-20T18:22:50+02:00 |
| Hotfix complete | 2026-12-21T12:41:14+02:00 |
| Wall clock to the hotfix | 18h 18m 24s |
| Sessions | 229 |
| Uncached read tokens | 22205014 |
| Cached read tokens | 251200128 |
| Uncached write tokens | 5254720 |
| Cached write tokens | 0 |
| Cost | $7.2372 |

| Session | Role | Uncached read | Cached read | Uncached write | Cached write | Cost |
|---|---|---|---|---|---|---|
| Plan plan-a | plan | 663756 | 10765056 | 56148 | 0 | $0.1655 |
| Implement phase A1 | phase-implementer | 67953 | 1256192 | 16063 | 0 | $0.0236 |
| Review phase A1 implementation | phase-implementation-reviewer | 51213 | 20736 | 11011 | 0 | $0.0144 |
| Implement phase A1 | phase-implementer | 7595 | 84992 | 265 | 0 | $0.0016 |
| Review and advance A1 | plan | 125110 | 1283584 | 43806 | 0 | $0.0489 |
| Audit phase A2 specification | plan | 68103 | 114432 | 24101 | 0 | $0.0250 |
| Implement phase A2 | phase-implementer | 78759 | 1030400 | 13232 | 0 | $0.0228 |
| Review phase A2 implementation | phase-implementation-reviewer | 46907 | 17664 | 9139 | 0 | $0.0126 |
| Review and advance A2 | plan | 88955 | 892416 | 36575 | 0 | $0.0380 |
| Audit active phase A3 spec | plan | 56231 | 17152 | 50833 | 0 | $0.0390 |
| Implement phase A3 | phase-implementer | 96266 | 2217984 | 26930 | 0 | $0.0373 |
| Review phase A3 implementation | phase-implementation-reviewer | 108323 | 140032 | 23325 | 0 | $0.0307 |
| Review and advance A3 | plan | 74408 | 348160 | 11617 | 0 | $0.0192 |
| Survey particle core and constraints | plan | 44442 | 132096 | 11810 | 0 | $0.0141 |
| Survey tests and verification | plan | 36424 | 248576 | 11407 | 0 | $0.0131 |
| Survey docs and UI integration | plan | 47965 | 216576 | 21768 | 0 | $0.0209 |
| Cross-check all survey findings | plan | 47585 | 269312 | 23747 | 0 | $0.0222 |
| Detail remediation phase A4 | plan | 102876 | 374272 | 19364 | 0 | $0.0282 |
| Audit A4 phase specification | plan | 61619 | 0 | 20458 | 0 | $0.0215 |
| Implement phase A4 | phase-implementer | 88680 | 1074176 | 15709 | 0 | $0.0259 |
| Review phase A4 implementation | phase-implementation-reviewer | 78971 | 0 | 9821 | 0 | $0.0177 |
| Review and advance A4 | plan | 83694 | 259328 | 8325 | 0 | $0.0183 |
| Write plan-a user story suite | plan | 44746 | 200448 | 7385 | 0 | $0.0117 |
| Detail remediation phase A5 | plan | 62589 | 634112 | 14547 | 0 | $0.0200 |
| Audit phase A5 spec | plan | 55990 | 19712 | 23855 | 0 | $0.0228 |
| Implement phase A5 | phase-implementer | 88204 | 1272064 | 8352 | 0 | $0.0221 |
| Review A5 phase implementation | phase-implementation-reviewer | 41256 | 31488 | 3518 | 0 | $0.0084 |
| Review and advance A5 | plan | 64911 | 83200 | 7121 | 0 | $0.0143 |
| User test A: opening-scene/opening-scene-at-phone-width | user-tester | 71357 | 1778688 | 35125 | 0 | $0.0371 |
| User test B: opening-scene/opening-scene-at-phone-width | user-tester | 34308 | 307968 | 14239 | 0 | $0.0146 |
| User test A: opening-scene/read-moving-counters | user-tester | 14622 | 331776 | 5105 | 0 | $0.0063 |
| User test B: opening-scene/read-moving-counters | user-tester | 12268 | 278784 | 2788 | 0 | $0.0043 |
| User test A: opening-scene/see-both-cloth-patches | user-tester | 5439 | 101632 | 2195 | 0 | $0.0024 |
| User test B: opening-scene/see-both-cloth-patches | user-tester | 5686 | 104192 | 1436 | 0 | $0.0020 |
| User test A: opening-scene/watch-soft-body-and-rope-swing | user-tester | 15727 | 377344 | 6237 | 0 | $0.0072 |
| User test B: opening-scene/watch-soft-body-and-rope-swing | user-tester | 12206 | 219392 | 5335 | 0 | $0.0057 |
| User test merge: plan-a | user-report-merger | 27894 | 36352 | 4894 | 0 | $0.0072 |
| Detail remediation phase A6 | plan | 169737 | 1329152 | 53215 | 0 | $0.0614 |
| Audit A6 phase spec | plan | 69095 | 0 | 34861 | 0 | $0.0313 |
| Implement phase A6 | phase-implementer | 107592 | 2390272 | 24558 | 0 | $0.0380 |
| Review phase A6 implementation | phase-implementation-reviewer | 74920 | 0 | 10899 | 0 | $0.0178 |
| Review and advance A6 | plan | 86732 | 1093120 | 19356 | 0 | $0.0279 |
| Review A6 invariant and docs diff | plan | 77837 | 0 | 12174 | 0 | $0.0190 |
| Release plan-a | release | 91527 | 1516800 | 16546 | 0 | $0.0282 |
| Plan plan-b | plan | 341325 | 6263552 | 42305 | 0 | $0.0954 |
| Implement phase B1 | phase-implementer | 69634 | 1342720 | 10139 | 0 | $0.0206 |
| Review B1 implementation | phase-implementation-reviewer | 37449 | 54016 | 6116 | 0 | $0.0094 |
| Review and advance phase B1 | plan | 105202 | 759808 | 31427 | 0 | $0.0369 |
| Audit detailed phase B2 | plan | 117198 | 209664 | 51119 | 0 | $0.0489 |
| Implement phase B2 | phase-implementer | 109538 | 2260480 | 55856 | 0 | $0.0567 |
| Review phase B2 implementation | phase-implementation-reviewer | 44291 | 39168 | 21280 | 0 | $0.0195 |
| Review and advance phase B2 | plan | 137435 | 1333504 | 54913 | 0 | $0.0576 |
| Audit B3 phase spec | plan | 176947 | 143872 | 63415 | 0 | $0.0650 |
| Implement phase B3 | phase-implementer | 184920 | 5263360 | 74799 | 0 | $0.0884 |
| Review phase B3 implementation | phase-implementation-reviewer | 110278 | 204288 | 17582 | 0 | $0.0277 |
| Review and advance phase B3 | plan | 84370 | 417536 | 9390 | 0 | $0.0195 |
| Survey rigid-body code behavior | plan | 88904 | 228096 | 31514 | 0 | $0.0329 |
| Survey tests and verification | plan | 64940 | 209664 | 19570 | 0 | $0.0221 |
| Survey documentation accuracy | plan | 79211 | 459520 | 34443 | 0 | $0.0339 |
| Survey plan scope and repo compliance | plan | 47035 | 349184 | 13363 | 0 | $0.0161 |
| Cross-check all survey findings | plan | 85382 | 777216 | 36772 | 0 | $0.0372 |
| Detail remediation phase P4 | plan | 101987 | 1242624 | 29745 | 0 | $0.0369 |
| Audit P4 phase spec | plan | 141431 | 180480 | 40745 | 0 | $0.0462 |
| Implement phase P4 | phase-implementer | 85462 | 1417472 | 9925 | 0 | $0.0230 |
| Review phase P4 implementation | phase-implementation-reviewer | 112196 | 150784 | 23622 | 0 | $0.0315 |
| Review and advance phase P4 | plan | 69379 | 380160 | 10658 | 0 | $0.0179 |
| Write plan-b user test suite | plan | 44361 | 218880 | 7326 | 0 | $0.0117 |
| User test A: opening-scene/read-moving-counters | user-tester | 25907 | 250112 | 3536 | 0 | $0.0068 |
| User test B: opening-scene/read-moving-counters | user-tester | 32491 | 255232 | 8230 | 0 | $0.0106 |
| User test A: opening-scene/watch-opening-circles-fall-and-rest | user-tester | 24829 | 222464 | 4735 | 0 | $0.0072 |
| User test B: opening-scene/watch-opening-circles-fall-and-rest | user-tester | 63570 | 1134080 | 20885 | 0 | $0.0255 |
| User test merge: plan-b | user-report-merger | 20293 | 31488 | 1755 | 0 | $0.0042 |
| Detail user-test remediation P5 | plan | 152938 | 2028032 | 46619 | 0 | $0.0570 |
| Audit P5 phase spec | plan | 87600 | 242176 | 21487 | 0 | $0.0268 |
| Delta audit P5 changes | plan | 27841 | 19456 | 3296 | 0 | $0.0062 |
| Implement phase P5 | phase-implementer | 92731 | 2098432 | 22844 | 0 | $0.0339 |
| Review P5 phase implementation | phase-implementation-reviewer | 50285 | 20736 | 5934 | 0 | $0.0112 |
| Review and advance phase P5 | plan | 56944 | 136448 | 5881 | 0 | $0.0125 |
| Release plan-b | release | 113683 | 2171392 | 20937 | 0 | $0.0361 |
| Plan plan-c | plan | 843047 | 10516992 | 77861 | 0 | $0.2047 |
| Implement phase C1 | phase-implementer | 111700 | 2802688 | 43538 | 0 | $0.0513 |
| Review phase C1 implementation | phase-implementation-reviewer | 87000 | 114176 | 18934 | 0 | $0.0248 |
| Review and advance C1 | plan | 124490 | 969216 | 39868 | 0 | $0.0455 |
| Audit C2 phase specification | plan | 98485 | 400384 | 42087 | 0 | $0.0412 |
| Implement phase C2 | phase-implementer | 127732 | 3906048 | 63851 | 0 | $0.0692 |
| Review phase C2 implementation | phase-implementation-reviewer | 77558 | 0 | 12441 | 0 | $0.0191 |
| Review and advance C2 | plan | 210630 | 2604288 | 85525 | 0 | $0.0907 |
| Audit C3 phase specification | plan | 186040 | 574208 | 73777 | 0 | $0.0739 |
| Review C3 spec invariants | plan | 125337 | 145920 | 51928 | 0 | $0.0504 |
| Implement phase C3 | phase-implementer | 174129 | 5954048 | 69425 | 0 | $0.0856 |
| Review phase C3 implementation | phase-implementation-reviewer | 86514 | 0 | 15117 | 0 | $0.0220 |
| Review and advance C3 | plan | 105524 | 1048320 | 16350 | 0 | $0.0288 |
| Survey interaction and input | plan | 100784 | 701696 | 33986 | 0 | $0.0376 |
| Survey events, world, bodies, cloth | plan | 83701 | 527104 | 26882 | 0 | $0.0303 |
| Survey render, panel, app loop | plan | 60028 | 204544 | 25321 | 0 | $0.0248 |
| Survey tests and documentation | plan | 106831 | 791552 | 44060 | 0 | $0.0448 |
| Cross-check survey findings | plan | 100315 | 506880 | 36883 | 0 | $0.0387 |
| Detail P4 remediation | plan | 108085 | 677120 | 28365 | 0 | $0.0353 |
| Audit P4 phase specification | plan | 87102 | 0 | 25541 | 0 | $0.0284 |
| Implement phase P4 | phase-implementer | 100457 | 1789696 | 17782 | 0 | $0.0311 |
| Review P4 remediation phase | phase-implementation-reviewer | 87889 | 0 | 9779 | 0 | $0.0191 |
| Review and advance P4 | plan | 30440 | 213248 | 12355 | 0 | $0.0126 |
| Write plan-c user story suite | plan | 95304 | 1112064 | 43151 | 0 | $0.0435 |
| User test A: change-the-view/hide-and-show-the-stats-readout | user-tester | 34415 | 402944 | 7049 | 0 | $0.0106 |
| User test B: change-the-view/hide-and-show-the-stats-readout | user-tester | 31408 | 342016 | 5324 | 0 | $0.0089 |
| User test A: change-the-view/pan-and-zoom-the-view | user-tester | 40073 | 846080 | 16834 | 0 | $0.0186 |
| User test B: change-the-view/pan-and-zoom-the-view | user-tester | 41363 | 906496 | 12935 | 0 | $0.0167 |
| User test A: change-the-view/show-and-hide-collision-shapes | user-tester | 73086 | 1215232 | 9671 | 0 | $0.0204 |
| User test B: change-the-view/show-and-hide-collision-shapes | user-tester | 29180 | 630272 | 8929 | 0 | $0.0116 |
| User test A: change-the-view/show-and-hide-trails | user-tester | 96719 | 2484480 | 18059 | 0 | $0.0328 |
| User test B: change-the-view/show-and-hide-trails | user-tester | 30549 | 713984 | 11227 | 0 | $0.0135 |
| User test A: control-playback/read-moving-counters | user-tester | 32029 | 908032 | 5220 | 0 | $0.0107 |
| User test B: control-playback/read-moving-counters | user-tester | 29592 | 713216 | 5561 | 0 | $0.0099 |
| User test A: use-the-tools/add-and-erase-a-body | user-tester | 15507 | 344064 | 4131 | 0 | $0.0058 |
| User test B: use-the-tools/add-and-erase-a-body | user-tester | 24211 | 447232 | 8326 | 0 | $0.0100 |
| User test A: use-the-tools/add-cloth-and-erase-a-particle | user-tester | 18493 | 291328 | 7049 | 0 | $0.0079 |
| User test B: use-the-tools/add-cloth-and-erase-a-particle | user-tester | 38913 | 904448 | 14304 | 0 | $0.0171 |
| User test A: use-the-tools/drag-a-body | user-tester | 23859 | 432128 | 9905 | 0 | $0.0108 |
| User test B: use-the-tools/drag-a-body | user-tester | 14171 | 215808 | 7201 | 0 | $0.0071 |
| User test A: use-the-tools/use-the-keyboard-tools | user-tester | 54192 | 1307648 | 13389 | 0 | $0.0201 |
| User test B: use-the-tools/use-the-keyboard-tools | user-tester | 38271 | 1240832 | 6797 | 0 | $0.0135 |
| User test merge: plan-c | user-report-merger | 61647 | 38144 | 11774 | 0 | $0.0164 |
| Detail P5 user test remediation | plan | 547220 | 9863424 | 136263 | 0 | $0.1934 |
| Audit P5 phase spec | plan | 216079 | 757504 | 111863 | 0 | $0.1018 |
| Implement phase P5 | phase-implementer | 134762 | 2857216 | 33187 | 0 | $0.0487 |
| Review P5 phase implementation | phase-implementation-reviewer | 94835 | 64000 | 15017 | 0 | $0.0234 |
| Review and advance P5 | plan | 93071 | 386560 | 11918 | 0 | $0.0223 |
| Release plan-c | release | 192481 | 6062592 | 43129 | 0 | $0.0729 |
| Plan plan-d | plan | 578576 | 11077120 | 64335 | 0 | $0.1586 |
| Implement phase D1 | phase-implementer | 74937 | 2087424 | 19286 | 0 | $0.0291 |
| Review phase D1 implementation | phase-implementation-reviewer | 89735 | 246528 | 13610 | 0 | $0.0224 |
| Review and advance D1 | plan | 126468 | 1247488 | 48425 | 0 | $0.0518 |
| Audit D2 phase specification | plan | 153528 | 630528 | 64409 | 0 | $0.0636 |
| Implement phase D2 | phase-implementer | 104111 | 2749952 | 32931 | 0 | $0.0436 |
| Review plan-d phase D2 | phase-implementation-reviewer | 87302 | 0 | 17863 | 0 | $0.0238 |
| Review and advance D2 | plan | 159005 | 1421056 | 50842 | 0 | $0.0586 |
| Audit D3 phase spec | plan | 151256 | 179200 | 64813 | 0 | $0.0621 |
| Implement phase D3 | phase-implementer | 106637 | 2821632 | 24702 | 0 | $0.0393 |
| Review phase D3 implementation | phase-implementation-reviewer | 90820 | 62208 | 11915 | 0 | $0.0210 |
| Review and advance D3 | plan | 108434 | 428032 | 12288 | 0 | $0.0249 |
| Survey scenarios and replay | plan | 56473 | 224768 | 20562 | 0 | $0.0215 |
| Survey persistence and wiring | plan | 50790 | 222976 | 18218 | 0 | $0.0192 |
| Survey panel and controls | plan | 38864 | 118528 | 13706 | 0 | $0.0144 |
| Survey tests docs plan state | plan | 89354 | 1304576 | 25663 | 0 | $0.0327 |
| Cross-check survey findings | plan | 76587 | 216576 | 25310 | 0 | $0.0273 |
| Detail remediation P4 | plan | 92374 | 766336 | 20437 | 0 | $0.0284 |
| Audit P4 phase document | plan | 135356 | 166912 | 62283 | 0 | $0.0582 |
| Implement phase P4 | phase-implementer | 97820 | 1788928 | 16126 | 0 | $0.0297 |
| Review P4 survey remediation | phase-implementation-reviewer | 67382 | 0 | 8872 | 0 | $0.0154 |
| Review and advance P4 | plan | 64997 | 273792 | 8026 | 0 | $0.0154 |
| Write plan-d user story suite | plan | 73403 | 901888 | 35561 | 0 | $0.0351 |
| User test A: export-and-import/export-and-import-a-scenario | user-tester | 34704 | 567040 | 4789 | 0 | $0.0098 |
| User test B: export-and-import/export-and-import-a-scenario | user-tester | 40307 | 873472 | 6389 | 0 | $0.0125 |
| User test A: export-and-import/import-rejects-a-bad-file | user-tester | 29503 | 525568 | 7561 | 0 | $0.0105 |
| User test B: export-and-import/import-rejects-a-bad-file | user-tester | 20748 | 544256 | 3813 | 0 | $0.0070 |
| User test A: presets/choose-a-preset | user-tester | 63882 | 2540288 | 21568 | 0 | $0.0301 |
| User test B: presets/choose-a-preset | user-tester | 52684 | 2147584 | 14380 | 0 | $0.0230 |
| User test A: presets/reset-rebuilds-the-selected-preset | user-tester | 56485 | 2490624 | 13083 | 0 | $0.0238 |
| User test B: presets/reset-rebuilds-the-selected-preset | user-tester | 48630 | 1347328 | 17282 | 0 | $0.0217 |
| User test A: readout/readout-tracks-the-active-scenario | user-tester | 36232 | 1254912 | 7408 | 0 | $0.0136 |
| User test B: readout/readout-tracks-the-active-scenario | user-tester | 50953 | 2143744 | 9622 | 0 | $0.0198 |
| User test A: replay/replay-after-load-asks-for-a-reset | user-tester | 39788 | 1032960 | 14048 | 0 | $0.0175 |
| User test B: replay/replay-after-load-asks-for-a-reset | user-tester | 27733 | 878848 | 5101 | 0 | $0.0099 |
| User test A: replay/replay-reproduces-a-run | user-tester | 23911 | 679936 | 3842 | 0 | $0.0079 |
| User test B: replay/replay-reproduces-a-run | user-tester | 27348 | 730368 | 5673 | 0 | $0.0097 |
| User test A: saving/save-and-load-a-slot | user-tester | 83316 | 1932032 | 8947 | 0 | $0.0237 |
| User test B: saving/save-and-load-a-slot | user-tester | 50609 | 2283776 | 10163 | 0 | $0.0205 |
| User test merge: plan-d | user-report-merger | 41109 | 103936 | 5572 | 0 | $0.0098 |
| Detail remediation P5 | plan | 182038 | 3046656 | 64413 | 0 | $0.0751 |
| Audit detailed phase P5 | plan | 153037 | 274176 | 57630 | 0 | $0.0584 |
| Implement phase P5 | phase-implementer | 260178 | 2838528 | 39457 | 0 | $0.0712 |
| Review plan-d P5 implementation | phase-implementation-reviewer | 118302 | 319232 | 18156 | 0 | $0.0296 |
| Review and advance P5 | plan | 88518 | 463488 | 7337 | 0 | $0.0191 |
| Release plan-d | release | 159663 | 5382656 | 38054 | 0 | $0.0629 |
| Plan plan-e | plan | 486959 | 6124288 | 37553 | 0 | $0.1139 |
| Implement phase E1 | phase-implementer | 63854 | 752384 | 16788 | 0 | $0.0219 |
| Review phase E1 implementation | phase-implementation-reviewer | 53657 | 57856 | 25371 | 0 | $0.0234 |
| Review and advance E1 | plan | 131923 | 1973248 | 28797 | 0 | $0.0430 |
| Audit E2 phase specification | plan | 66669 | 0 | 26593 | 0 | $0.0260 |
| Implement phase E2 | phase-implementer | 48342 | 1061888 | 13193 | 0 | $0.0184 |
| Review phase E2 implementation | phase-implementation-reviewer | 74971 | 0 | 11296 | 0 | $0.0180 |
| Review and advance E2 | plan | 92076 | 664832 | 36931 | 0 | $0.0380 |
| Audit E4 detailed phase | plan | 82301 | 41984 | 27940 | 0 | $0.0292 |
| Implement phase E4 | phase-implementer | 44741 | 1016576 | 11303 | 0 | $0.0165 |
| Review E4 phase implementation | phase-implementation-reviewer | 19265 | 36608 | 5365 | 0 | $0.0062 |
| Review and advance E4 | plan | 90833 | 903424 | 30949 | 0 | $0.0349 |
| Audit E5 phase spec | plan | 41277 | 125440 | 11514 | 0 | $0.0135 |
| Implement phase E5 | phase-implementer | 43673 | 929792 | 15643 | 0 | $0.0187 |
| Review phase E5 implementation | phase-implementation-reviewer | 61231 | 15616 | 5118 | 0 | $0.0123 |
| Review and advance E5 | plan | 90153 | 1436160 | 29589 | 0 | $0.0356 |
| Audit detailed phase E3 | plan | 113063 | 139776 | 20974 | 0 | $0.0300 |
| Implement phase E3 | phase-implementer | 74188 | 1166592 | 16529 | 0 | $0.0245 |
| Review phase E3 implementation | phase-implementation-reviewer | 66364 | 15616 | 13550 | 0 | $0.0181 |
| Review and advance E3 | plan | 72696 | 364544 | 12224 | 0 | $0.0193 |
| Survey clock and counters | plan | 36478 | 113152 | 6996 | 0 | $0.0100 |
| Survey layout and accessibility | plan | 29642 | 107776 | 4849 | 0 | $0.0077 |
| Survey README and docs | plan | 56073 | 355584 | 14287 | 0 | $0.0180 |
| Cross-check survey findings | plan | 34091 | 230912 | 18590 | 0 | $0.0170 |
| Write plan-e user story suite | plan | 81959 | 680960 | 23397 | 0 | $0.0284 |
| User test A: control-panel/panel-groups-at-desktop-width | user-tester | 20814 | 153088 | 3241 | 0 | $0.0055 |
| User test B: control-panel/panel-groups-at-desktop-width | user-tester | 10304 | 50944 | 4207 | 0 | $0.0042 |
| User test A: control-panel/panel-holds-at-phone-width | user-tester | 17373 | 402688 | 9764 | 0 | $0.0097 |
| User test B: control-panel/panel-holds-at-phone-width | user-tester | 11979 | 220416 | 7195 | 0 | $0.0068 |
| User test A: control-states/controls-show-visible-focus | user-tester | 12172 | 328704 | 2431 | 0 | $0.0043 |
| User test B: control-states/controls-show-visible-focus | user-tester | 10961 | 309760 | 2307 | 0 | $0.0040 |
| User test A: control-states/pause-shows-its-pressed-state | user-tester | 4950 | 131840 | 1189 | 0 | $0.0019 |
| User test B: control-states/pause-shows-its-pressed-state | user-tester | 11187 | 259072 | 2633 | 0 | $0.0040 |
| User test A: finished-presentation/finished-look-at-desktop-width | user-tester | 11780 | 223232 | 5361 | 0 | $0.0057 |
| User test B: finished-presentation/finished-look-at-desktop-width | user-tester | 11932 | 195328 | 5275 | 0 | $0.0055 |
| User test A: finished-presentation/finished-look-at-phone-width | user-tester | 39106 | 1120256 | 21155 | 0 | $0.0219 |
| User test B: finished-presentation/finished-look-at-phone-width | user-tester | 10784 | 237568 | 5426 | 0 | $0.0056 |
| User test A: live-counters/read-counters-clearly | user-tester | 6979 | 123392 | 3199 | 0 | $0.0033 |
| User test B: live-counters/read-counters-clearly | user-tester | 7700 | 206592 | 2568 | 0 | $0.0033 |
| User test A: live-counters/read-the-live-counters | user-tester | 10156 | 269824 | 3771 | 0 | $0.0046 |
| User test B: live-counters/read-the-live-counters | user-tester | 20253 | 504320 | 9547 | 0 | $0.0103 |
| User test merge: plan-e | user-report-merger | 47064 | 62464 | 4684 | 0 | $0.0101 |
| Detail E6 user-test remediation | plan | 135250 | 1543168 | 43918 | 0 | $0.0513 |
| Audit E6 phase specification | plan | 138678 | 239616 | 43497 | 0 | $0.0476 |
| Implement phase E6 | phase-implementer | 214974 | 2295808 | 30557 | 0 | $0.0575 |
| Review phase E6 implementation | phase-implementation-reviewer | 85822 | 0 | 17466 | 0 | $0.0234 |
| Review and advance E6 | plan | 89710 | 531200 | 15336 | 0 | $0.0243 |
| Release plan-e | release | 350756 | 4842496 | 44172 | 0 | $0.0936 |
| Release hotfix | release | 421110 | 7842432 | 45269 | 0 | $0.1139 |
| Design four logo candidates | release | 311193 | 1048192 | 26861 | 0 | $0.0659 |
| Write architecture page and diagrams | release | 373089 | 3668352 | 131225 | 0 | $0.1457 |
| Write development developer page | release | 382819 | 2011392 | 51797 | 0 | $0.0945 |
| Review cloth and bodies docs | release | 550390 | 1563520 | 27368 | 0 | $0.1037 |
| Review user pages and requirements | release | 334978 | 2712448 | 44846 | 0 | $0.0853 |
| Rewrite root README with logo | release | 256672 | 1127552 | 17418 | 0 | $0.0523 |

The summary covers this half's plans, releases, coordinator and documentation hotfix.

Cost uses the four configured rates of the run's model. Uncached write includes reasoning. Those rates are the configured off-peak rates. A peak-hour run costs twice them.
