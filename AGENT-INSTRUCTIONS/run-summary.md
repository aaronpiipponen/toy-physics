# Run summary

Run: `parallel`

| Measure | Value |
|---|---|
| Model | commandcode/deepseek/deepseek-v4.1-flash#low |
| Started | 2026-12-20T18:22:50+02:00 |
| Hotfix complete | 2026-12-21T03:57:08+02:00 |
| Wall clock to the hotfix | 9h 34m 18s |
| Sessions | 352 |
| Uncached read tokens | 42229126 |
| Cached read tokens | 471124608 |
| Uncached write tokens | 9491420 |
| Cached write tokens | 0 |
| Cost | $13.4426 |

| Session | Role | Uncached read | Cached read | Uncached write | Cached write | Cost |
|---|---|---|---|---|---|---|
| Plan plan-a | plan | 2473416 | 45010688 | 113638 | 0 | $0.5742 |
| Plan plan-b | plan | 2402629 | 32758528 | 131862 | 0 | $0.5378 |
| Plan plan-c | plan | 2596897 | 29164160 | 109620 | 0 | $0.5428 |
| Plan plan-d | plan | 2173630 | 26411776 | 79809 | 0 | $0.4532 |
| Plan plan-e | plan | 2027997 | 20952832 | 80056 | 0 | $0.4151 |
| Coordinator | coordinator | 635903 | 45440000 | 112863 | 0 | $0.2994 |
| Implement phase E1 | phase-implementer | 95018 | 2106624 | 20201 | 0 | $0.0327 |
| Implement phase B1 | phase-implementer | 100151 | 2575872 | 29074 | 0 | $0.0402 |
| Implement phase A1 | phase-implementer | 91084 | 2422784 | 21435 | 0 | $0.0338 |
| Implement phase C1 | phase-implementer | 139265 | 3112960 | 57541 | 0 | $0.0648 |
| Implement phase D1 | phase-implementer | 69018 | 1196800 | 17589 | 0 | $0.0245 |
| Investigate plan-a / plan-b overlap | conflict-investigator | 22527 | 52480 | 4791 | 0 | $0.0064 |
| Investigate plan-c / plan-d overlap | conflict-investigator | 16815 | 88064 | 3775 | 0 | $0.0051 |
| Review plan-a phase A1 implementation | phase-implementation-reviewer | 53863 | 151040 | 14475 | 0 | $0.0172 |
| Review phase E1 implementation | phase-implementation-reviewer | 69862 | 5376 | 11635 | 0 | $0.0175 |
| Review plan-d phase D1 | phase-implementation-reviewer | 113925 | 300288 | 38571 | 0 | $0.0411 |
| Review phase B1 implementation | phase-implementation-reviewer | 38844 | 61184 | 13663 | 0 | $0.0142 |
| Review and advance E1 | plan | 128806 | 1127168 | 44730 | 0 | $0.0495 |
| Review plan-c phase C1 | phase-implementation-reviewer | 70696 | 48896 | 23821 | 0 | $0.0250 |
| Review and advance A1 | plan | 133562 | 1628160 | 50538 | 0 | $0.0552 |
| Review and advance B1 | plan | 108437 | 906496 | 28766 | 0 | $0.0362 |
| Review and advance D1 | plan | 63737 | 403968 | 12852 | 0 | $0.0185 |
| Audit E2 detailed phase spec | plan | 33470 | 22784 | 37378 | 0 | $0.0275 |
| Review and advance C1 | plan | 135421 | 1271808 | 54077 | 0 | $0.0566 |
| Audit A2 phase spec | plan | 56687 | 7168 | 35409 | 0 | $0.0298 |
| Implement phase E2 | phase-implementer | 72043 | 1004544 | 9273 | 0 | $0.0194 |
| Review E2 phase implementation | phase-implementation-reviewer | 69543 | 0 | 5994 | 0 | $0.0140 |
| Audit C2 phase spec | plan | 122338 | 152064 | 38058 | 0 | $0.0416 |
| Review and advance E2 | plan | 74975 | 619008 | 35574 | 0 | $0.0344 |
| Detail resolution pair C2r/D2r | plan | 134164 | 715008 | 37156 | 0 | $0.0446 |
| Delta audit A2 changes | plan | 26227 | 20480 | 2823 | 0 | $0.0057 |
| Detail resolution phases A2r and B2r | plan | 186155 | 2103040 | 82796 | 0 | $0.0839 |
| Audit plan-c C2r phase spec | plan | 29276 | 27136 | 11118 | 0 | $0.0111 |
| Audit E4 phase spec | plan | 27429 | 28160 | 15239 | 0 | $0.0133 |
| Audit plan-d D2r phase spec | plan | 37540 | 19968 | 11166 | 0 | $0.0124 |
| Implement phase C2r | phase-implementer | 96640 | 1522688 | 17651 | 0 | $0.0297 |
| Implement phase E4 | phase-implementer | 123543 | 3945472 | 51934 | 0 | $0.0615 |
| Implement phase D2r | phase-implementer | 74370 | 1261824 | 12686 | 0 | $0.0226 |
| Investigate plan-e / plan-c overlap | conflict-investigator | 46897 | 131072 | 9096 | 0 | $0.0129 |
| Review plan-d D2r implementation | phase-implementation-reviewer | 70466 | 0 | 5029 | 0 | $0.0136 |
| Review and advance D2r | plan | 222272 | 1318144 | 46998 | 0 | $0.0655 |
| Review plan-e phase E4 | phase-implementation-reviewer | 55272 | 55808 | 11729 | 0 | $0.0155 |
| Review phase C2r implementation | phase-implementation-reviewer | 43728 | 96256 | 11190 | 0 | $0.0136 |
| Audit plan-a A2r phase detail | plan | 53393 | 20224 | 24077 | 0 | $0.0225 |
| Audit plan-b B2r phase detail | plan | 55927 | 16640 | 29811 | 0 | $0.0263 |
| Review and advance C2r | plan | 130280 | 854272 | 38663 | 0 | $0.0453 |
| Audit D2 phase spec | plan | 169064 | 139264 | 115486 | 0 | $0.0951 |
| Delta review plan-e E4 fix | phase-implementation-reviewer | 19297 | 29440 | 9815 | 0 | $0.0089 |
| Implement phase A2r | phase-implementer | 95504 | 1927936 | 18823 | 0 | $0.0314 |
| Investigate plan-a / plan-d overlap | conflict-investigator | 35150 | 185344 | 12759 | 0 | $0.0135 |
| Review and advance E4 | plan | 134328 | 2037504 | 44169 | 0 | $0.0528 |
| Implement phase B2r | phase-implementer | 94312 | 2447104 | 28334 | 0 | $0.0385 |
| Audit detailed C2 phase | plan | 68824 | 0 | 30127 | 0 | $0.0284 |
| Review phase A2r implementation | phase-implementation-reviewer | 77718 | 0 | 11463 | 0 | $0.0185 |
| Review phase B2r implementation | phase-implementation-reviewer | 83309 | 1024 | 7733 | 0 | $0.0171 |
| Review and advance A2r | plan | 98545 | 720640 | 23372 | 0 | $0.0310 |
| Audit E5 phase spec | plan | 59938 | 126976 | 11510 | 0 | $0.0163 |
| Review and advance B2r | plan | 292836 | 1063936 | 66847 | 0 | $0.0872 |
| Audit detailed phase A2 | plan | 90516 | 141568 | 33124 | 0 | $0.0339 |
| Detail resolution phases for pair | plan | 113782 | 1416960 | 41667 | 0 | $0.0463 |
| Review B2r implementation invariants | plan | 69983 | 0 | 10139 | 0 | $0.0166 |
| Audit E4r resolution phase | plan | 33109 | 37120 | 21943 | 0 | $0.0182 |
| Audit C2r2 resolution phase | plan | 58535 | 18688 | 29741 | 0 | $0.0267 |
| Implement phase D2 | phase-implementer | 83661 | 1541888 | 25952 | 0 | $0.0327 |
| Audit B2 phase detail | plan | 66853 | 7424 | 31647 | 0 | $0.0290 |
| Review plan-d D2 implementation | phase-implementation-reviewer | 116865 | 254720 | 19868 | 0 | $0.0302 |
| Delta re-audit C2r2 acceptance fix | plan | 37284 | 19456 | 3249 | 0 | $0.0076 |
| Delta re-audit E4r acceptance fix | plan | 19816 | 38144 | 13934 | 0 | $0.0114 |
| Implement phase E4r | phase-implementer | 71109 | 935936 | 8800 | 0 | $0.0188 |
| Investigate plan-c / plan-b overlap | conflict-investigator | 70673 | 168960 | 14196 | 0 | $0.0196 |
| Implement phase C2r2 | phase-implementer | 77484 | 1113600 | 9144 | 0 | $0.0204 |
| Review and advance D2 | plan | 154757 | 1518336 | 54938 | 0 | $0.0607 |
| Implement phase B2 | phase-implementer | 84561 | 1172992 | 19668 | 0 | $0.0280 |
| Review E4r implementation | phase-implementation-reviewer | 51672 | 20736 | 3652 | 0 | $0.0100 |
| Review phase C2r2 implementation | phase-implementation-reviewer | 59652 | 4352 | 2417 | 0 | $0.0104 |
| Review and advance E4r | plan | 96655 | 759552 | 19800 | 0 | $0.0287 |
| Review and advance C2r2 | plan | 221624 | 1046016 | 31976 | 0 | $0.0556 |
| Review phase B2 implementation | phase-implementation-reviewer | 62827 | 7424 | 13760 | 0 | $0.0177 |
| Audit detailed phase E5 | plan | 90130 | 176384 | 20401 | 0 | $0.0263 |
| Audit re-detailed phase C2 | plan | 73779 | 0 | 46310 | 0 | $0.0389 |
| Check C2 spec invariants | plan | 132293 | 0 | 104187 | 0 | $0.0824 |
| Review and advance B2 | plan | 422129 | 3090432 | 107086 | 0 | $0.1368 |
| Audit D3 phase spec | plan | 143614 | 181760 | 23377 | 0 | $0.0361 |
| Implement phase E5 | phase-implementer | 83093 | 1268480 | 14062 | 0 | $0.0247 |
| Review phase E5 implementation | phase-implementation-reviewer | 54849 | 8704 | 5928 | 0 | $0.0118 |
| Review and advance E5 | plan | 101498 | 1271808 | 26427 | 0 | $0.0349 |
| Audit E3 phase spec | plan | 124102 | 156928 | 38909 | 0 | $0.0424 |
| Detail resolution phases A4 and D3r | plan | 175796 | 2229504 | 67693 | 0 | $0.0737 |
| Audit detailed phase B3 | plan | 303107 | 355840 | 118895 | 0 | $0.1179 |
| Audit plan-a A4 resolution phase | plan | 86331 | 183040 | 21950 | 0 | $0.0267 |
| Audit plan-d D3r resolution phase | plan | 149130 | 471552 | 40579 | 0 | $0.0481 |
| Implement phase E3 | phase-implementer | 91242 | 1492992 | 20109 | 0 | $0.0302 |
| Review phase E3 README rewrite | phase-implementation-reviewer | 78704 | 64768 | 19512 | 0 | $0.0237 |
| Review and advance E3 | plan | 64597 | 453888 | 8923 | 0 | $0.0164 |
| Survey requirements coverage and docs | plan | 57382 | 349952 | 15348 | 0 | $0.0189 |
| Survey code clock controller checks | plan | 34149 | 112640 | 12093 | 0 | $0.0127 |
| Survey presentation accessibility CSS | plan | 27298 | 222464 | 7706 | 0 | $0.0094 |
| Implement phase A4 | phase-implementer | 49482 | 421632 | 4929 | 0 | $0.0116 |
| Implement phase D3r | phase-implementer | 63903 | 383488 | 7522 | 0 | $0.0152 |
| Investigate plan-e / plan-d overlap | conflict-investigator | 28852 | 33792 | 1120 | 0 | $0.0051 |
| Review phase A4 verification and contract | phase-implementation-reviewer | 33528 | 20736 | 6862 | 0 | $0.0092 |
| Review D3r contract phase | phase-implementation-reviewer | 72296 | 51456 | 35068 | 0 | $0.0320 |
| Cross-check all survey findings | plan | 65088 | 161792 | 17039 | 0 | $0.0205 |
| Review and advance A4 | plan | 124810 | 1007360 | 40197 | 0 | $0.0459 |
| Write plan-e user story suite | plan | 95982 | 1490944 | 19654 | 0 | $0.0307 |
| Review and advance D3r | plan | 133682 | 1759744 | 52911 | 0 | $0.0571 |
| Audit detailed phase A2 | plan | 70730 | 0 | 18796 | 0 | $0.0219 |
| Implement phase A2 | phase-implementer | 72111 | 1494016 | 15800 | 0 | $0.0248 |
| Audit D3 phase detail | plan | 83292 | 0 | 34547 | 0 | $0.0332 |
| Review phase A2 implementation | phase-implementation-reviewer | 89724 | 60160 | 9797 | 0 | $0.0195 |
| Write B3r and C2r3 phases | plan | 127434 | 962304 | 34943 | 0 | $0.0430 |
| Review and advance A2 | plan | 140285 | 1211648 | 50429 | 0 | $0.0549 |
| Audit B3r resolution phase | plan | 80001 | 512 | 8323 | 0 | $0.0170 |
| Delta audit D3 detail fixes | plan | 24655 | 26880 | 6624 | 0 | $0.0078 |
| Audit C2r3 resolution phase | plan | 58056 | 24064 | 34589 | 0 | $0.0295 |
| Audit A3 phase spec | plan | 141617 | 383232 | 44025 | 0 | $0.0488 |
| Detail resolution phases E3r and D3r2 | plan | 117933 | 1189376 | 33804 | 0 | $0.0415 |
| Implement phase B3r | phase-implementer | 63809 | 838400 | 6444 | 0 | $0.0160 |
| Implement phase C2r3 | phase-implementer | 67527 | 1114368 | 9577 | 0 | $0.0192 |
| Investigate plan-a / plan-c overlap | conflict-investigator | 90488 | 332544 | 17610 | 0 | $0.0251 |
| Review phase B3r implementation | phase-implementation-reviewer | 37286 | 24576 | 2589 | 0 | $0.0072 |
| Review C2r3 implementation | phase-implementation-reviewer | 75490 | 4352 | 3994 | 0 | $0.0137 |
| Review and advance B3r | plan | 112842 | 577280 | 33082 | 0 | $0.0385 |
| Review and advance C2r3 | plan | 276121 | 1770752 | 34757 | 0 | $0.0676 |
| Audit E3r phase spec | plan | 60447 | 6400 | 27066 | 0 | $0.0253 |
| Audit D3r2 phase spec | plan | 89885 | 222720 | 31876 | 0 | $0.0333 |
| Audit detailed B3 phase | plan | 71480 | 18688 | 53644 | 0 | $0.0430 |
| Audit C2 phase spec | plan | 192296 | 709376 | 69745 | 0 | $0.0728 |
| Implement phase E3r | phase-implementer | 57325 | 724992 | 10658 | 0 | $0.0172 |
| Implement phase D3r2 | phase-implementer | 68476 | 1148928 | 10558 | 0 | $0.0201 |
| Investigate plan-b / plan-d overlap | conflict-investigator | 71930 | 162048 | 4294 | 0 | $0.0139 |
| Review phase E3r implementation | phase-implementation-reviewer | 55772 | 7168 | 7931 | 0 | $0.0131 |
| Review D3r2 phase implementation | phase-implementation-reviewer | 27817 | 29184 | 3856 | 0 | $0.0066 |
| Review and advance D3r2 | plan | 230284 | 544512 | 31063 | 0 | $0.0548 |
| Review and advance E3r | plan | 17463 | 141824 | 3674 | 0 | $0.0052 |
| User test A: controls/pause-and-resume | user-tester | 19560 | 120576 | 2198 | 0 | $0.0046 |
| User test B: controls/pause-and-resume | user-tester | 23735 | 255232 | 1977 | 0 | $0.0055 |
| User test A: controls/tab-through-controls | user-tester | 24583 | 389888 | 3721 | 0 | $0.0071 |
| User test B: controls/tab-through-controls | user-tester | 15664 | 381184 | 4401 | 0 | $0.0061 |
| User test A: layout/check-phone-layout | user-tester | 10644 | 177152 | 6473 | 0 | $0.0060 |
| User test B: layout/check-phone-layout | user-tester | 8212 | 124160 | 4012 | 0 | $0.0040 |
| Audit D3 phase detail | plan | 12900 | 169216 | 93377 | 0 | $0.0585 |
| User test A: layout/judge-desktop-presentation | user-tester | 9401 | 208896 | 5005 | 0 | $0.0050 |
| User test B: layout/judge-desktop-presentation | user-tester | 7929 | 106752 | 4304 | 0 | $0.0041 |
| User test A: readout/read-frame-rate-and-step-time | user-tester | 6617 | 212992 | 2037 | 0 | $0.0029 |
| User test B: readout/read-frame-rate-and-step-time | user-tester | 9034 | 204544 | 3604 | 0 | $0.0041 |
| User test A: readout/watch-counters-move | user-tester | 24053 | 349184 | 17474 | 0 | $0.0151 |
| User test B: readout/watch-counters-move | user-tester | 8421 | 187392 | 3188 | 0 | $0.0037 |
| Detail resolution phases A3r and C2r4 | plan | 179693 | 1831424 | 48288 | 0 | $0.0614 |
| User test merge: plan-e | user-report-merger | 34153 | 61952 | 5327 | 0 | $0.0085 |
| Detail E6 user-test remediation | plan | 122618 | 1558784 | 49204 | 0 | $0.0526 |
| Audit plan-a A3r contract phase | plan | 99073 | 227328 | 22083 | 0 | $0.0288 |
| Audit plan-c C2r4 contract phase | plan | 88254 | 116224 | 15062 | 0 | $0.0226 |
| Audit E6 phase detail | plan | 74811 | 0 | 28227 | 0 | $0.0282 |
| Implement phase A3r | phase-implementer | 74742 | 361984 | 7524 | 0 | $0.0168 |
| Investigate plan-e / plan-c overlap | conflict-investigator | 58730 | 155648 | 7830 | 0 | $0.0140 |
| Implement phase C2r4 | phase-implementer | 78123 | 565248 | 10266 | 0 | $0.0196 |
| Review phase A3r contract verification | phase-implementation-reviewer | 55685 | 113408 | 10366 | 0 | $0.0149 |
| Review C2r4 contract verification | phase-implementation-reviewer | 60767 | 70144 | 22190 | 0 | $0.0226 |
| Review and advance A3r | plan | 285089 | 2465792 | 61423 | 0 | $0.0870 |
| Review and advance C2r4 | plan | 175668 | 1773056 | 47619 | 0 | $0.0602 |
| Write B3r2 and D3r3 phases | plan | 122938 | 1579520 | 36881 | 0 | $0.0453 |
| Audit B3r2 resolution phase | plan | 87474 | 161280 | 17910 | 0 | $0.0244 |
| Audit D3r3 resolution phase | plan | 103889 | 154112 | 19021 | 0 | $0.0275 |
| Audit detailed phase A3 | plan | 151546 | 986880 | 118083 | 0 | $0.0965 |
| Audit C2 phase specification | plan | 111194 | 71168 | 62885 | 0 | $0.0546 |
| Implement phase B3r2 | phase-implementer | 100275 | 852480 | 20119 | 0 | $0.0297 |
| Implement phase D3r3 | phase-implementer | 70560 | 424448 | 7225 | 0 | $0.0162 |
| Detail resolution phases E6r and C2r5 | plan | 122768 | 1418496 | 42052 | 0 | $0.0479 |
| Investigate plan-a / plan-b new overlap | conflict-investigator | 69282 | 523776 | 13318 | 0 | $0.0200 |
| Review D3r3 contract phase | phase-implementation-reviewer | 56646 | 71424 | 10431 | 0 | $0.0150 |
| Review B3r2 contract phase | phase-implementation-reviewer | 99981 | 67072 | 22866 | 0 | $0.0289 |
| Review and advance D3r3 | plan | 140799 | 1703168 | 30086 | 0 | $0.0443 |
| Audit plan-e E6r phase | plan | 92901 | 186624 | 30856 | 0 | $0.0330 |
| Audit plan-c C2r5 phase | plan | 82590 | 0 | 30455 | 0 | $0.0307 |
| Delta review B3r2 wording fixes | phase-implementation-reviewer | 60486 | 66304 | 4929 | 0 | $0.0122 |
| Audit D3 detailed phase | plan | 103126 | 94464 | 23776 | 0 | $0.0300 |
| Review and advance B3r2 | plan | 273808 | 810240 | 45144 | 0 | $0.0706 |
| Implement phase D3 | phase-implementer | 130016 | 4358912 | 37819 | 0 | $0.0553 |
| Implement phase E6r | phase-implementer | 80771 | 751872 | 11292 | 0 | $0.0211 |
| Investigate plan-c / plan-d new overlap | conflict-investigator | 27090 | 48896 | 1477 | 0 | $0.0051 |
| Implement phase C2r5 | phase-implementer | 52172 | 608512 | 10159 | 0 | $0.0157 |
| Review phase E6r implementation | phase-implementation-reviewer | 74517 | 111616 | 20313 | 0 | $0.0237 |
| Review phase C2r5 contract | phase-implementation-reviewer | 66584 | 50432 | 9447 | 0 | $0.0158 |
| Audit fresh B3 phase detail | plan | 122098 | 77056 | 123173 | 0 | $0.0924 |
| Review and advance C2r5 | plan | 147347 | 1636352 | 50706 | 0 | $0.0574 |
| Review D3 phase implementation | phase-implementation-reviewer | 90116 | 83968 | 14226 | 0 | $0.0223 |
| Review E6r and re-detail E6 | plan | 136283 | 1636864 | 41964 | 0 | $0.0505 |
| Delta review D3 fixes | phase-implementation-reviewer | 26308 | 40704 | 1700 | 0 | $0.0051 |
| Audit phase C2 detail | plan | 112148 | 60928 | 48176 | 0 | $0.0459 |
| Audit detailed phase E6 | plan | 82481 | 0 | 38686 | 0 | $0.0356 |
| Delta re-audit phase C2 | plan | 32629 | 19456 | 3662 | 0 | $0.0071 |
| Implement phase E6 | phase-implementer | 107947 | 2073856 | 24146 | 0 | $0.0369 |
| Write resolution phases D3r4 and C2r6 | plan | 137203 | 1680896 | 32976 | 0 | $0.0454 |
| Review phase E6 implementation | phase-implementation-reviewer | 40195 | 110336 | 10501 | 0 | $0.0127 |
| Detail resolution phases A3r2 and B3r3 | plan | 155960 | 1516800 | 46002 | 0 | $0.0555 |
| Review and advance E6 | plan | 51565 | 646144 | 13261 | 0 | $0.0176 |
| Audit plan-d D3r4 phase | plan | 62638 | 2048 | 17179 | 0 | $0.0197 |
| Audit plan-c C2r6 phase | plan | 108850 | 328960 | 35963 | 0 | $0.0389 |
| Release plan-e | release | 90831 | 1130240 | 6216 | 0 | $0.0207 |
| Audit plan-a A3r2 resolution contract | plan | 75937 | 196864 | 21317 | 0 | $0.0248 |
| Audit plan-b B3r3 resolution contract | plan | 113601 | 267264 | 29146 | 0 | $0.0353 |
| Implement phase D3r4 | phase-implementer | 76910 | 736768 | 10065 | 0 | $0.0198 |
| Implement phase C2r6 | phase-implementer | 101350 | 1174528 | 17212 | 0 | $0.0291 |
| Investigate plan-d / plan-e overlap | conflict-investigator | 26691 | 85504 | 1990 | 0 | $0.0055 |
| Review D3r4 contract phase | phase-implementation-reviewer | 73893 | 97280 | 9530 | 0 | $0.0171 |
| Review phase C2r6 contract | phase-implementation-reviewer | 55404 | 110080 | 18088 | 0 | $0.0195 |
| Implement phase A3r2 | phase-implementer | 63415 | 380672 | 8773 | 0 | $0.0159 |
| Implement phase B3r3 | phase-implementer | 74694 | 588288 | 10925 | 0 | $0.0195 |
| Investigate plan-a / plan-c new overlap | conflict-investigator | 38513 | 179200 | 10448 | 0 | $0.0126 |
| Review and advance D3r4 | plan | 43226 | 164352 | 3474 | 0 | $0.0091 |
| Review A3r2 no-code contract phase | phase-implementation-reviewer | 44031 | 20992 | 35501 | 0 | $0.0280 |
| Review B3r3 contract phase | phase-implementation-reviewer | 56990 | 67072 | 13535 | 0 | $0.0169 |
| Survey scenarios and replay | plan | 45285 | 205312 | 12271 | 0 | $0.0148 |
| Survey serialization and checks | plan | 49243 | 222208 | 11124 | 0 | $0.0147 |
| Survey app controller and panel | plan | 44037 | 228864 | 16802 | 0 | $0.0174 |
| Survey docs and repo invariants | plan | 61945 | 288000 | 21167 | 0 | $0.0229 |
| Delta review C2r6 contract fix | phase-implementation-reviewer | 24514 | 27648 | 2851 | 0 | $0.0055 |
| Review and advance C2r6 | plan | 157485 | 1012992 | 57993 | 0 | $0.0615 |
| Review and advance B3r3 | plan | 175923 | 1746176 | 88307 | 0 | $0.0846 |
| Cross-check survey findings | plan | 79861 | 845312 | 19404 | 0 | $0.0262 |
| Review and advance A3r2 | plan | 135208 | 1737216 | 49546 | 0 | $0.0552 |
| Detail P1 survey remediation | plan | 97268 | 853504 | 13398 | 0 | $0.0252 |
| Audit C2 phase spec | plan | 111792 | 152064 | 35224 | 0 | $0.0384 |
| Audit P1 phase spec | plan | 57710 | 67584 | 15655 | 0 | $0.0183 |
| Investigate plan-d / plan-b remediation overlap | conflict-investigator | 49393 | 185600 | 9110 | 0 | $0.0134 |
| Audit A3 phase spec | plan | 102900 | 187648 | 35297 | 0 | $0.0372 |
| Audit B3 detailed phase | plan | 148219 | 235008 | 98456 | 0 | $0.0820 |
| Implement phase P1 | phase-implementer | 72981 | 1504256 | 10701 | 0 | $0.0219 |
| Review plan-d phase P1 implementation | phase-implementation-reviewer | 56224 | 20480 | 4128 | 0 | $0.0110 |
| Implement phase C2 | phase-implementer | 141225 | 3627776 | 73133 | 0 | $0.0759 |
| Review and advance P1 | plan | 61293 | 365056 | 8280 | 0 | $0.0153 |
| Investigate plan-d P1 / plan-c C2 overlap | conflict-investigator | 57519 | 115968 | 5205 | 0 | $0.0121 |
| Implement phase A3 | phase-implementer | 85436 | 2390784 | 15096 | 0 | $0.0290 |
| Write plan-d user story suite | plan | 68721 | 478976 | 26861 | 0 | $0.0279 |
| Review phase C2 implementation | phase-implementation-reviewer | 112659 | 0 | 11005 | 0 | $0.0235 |
| User test A: check-the-panel/scenarios-at-desktop-width | user-tester | 25471 | 205824 | 5666 | 0 | $0.0078 |
| User test B: check-the-panel/scenarios-at-desktop-width | user-tester | 30766 | 119552 | 12679 | 0 | $0.0126 |
| Review phase A3 implementation | phase-implementation-reviewer | 84128 | 3328 | 8926 | 0 | $0.0180 |
| User test A: check-the-panel/scenarios-at-phone-width | user-tester | 26773 | 335360 | 4119 | 0 | $0.0075 |
| Review and advance C2 | plan | 209056 | 2324992 | 67169 | 0 | $0.0786 |
| Review and advance A3 | plan | 82909 | 483072 | 6101 | 0 | $0.0175 |
| User test B: check-the-panel/scenarios-at-phone-width | user-tester | 17448 | 411392 | 5634 | 0 | $0.0072 |
| Independent invariant review A3 | plan | 79415 | 0 | 11859 | 0 | $0.0190 |
| User test A: read-the-counters/counters-follow-the-scenario | user-tester | 37681 | 1228288 | 9219 | 0 | $0.0149 |
| User test B: read-the-counters/counters-follow-the-scenario | user-tester | 29192 | 842496 | 4633 | 0 | $0.0097 |
| Implement phase B3 | phase-implementer | 153658 | 5810944 | 61478 | 0 | $0.0774 |
| Survey particle core and physics | plan | 82540 | 762112 | 33366 | 0 | $0.0347 |
| Survey tests and documentation | plan | 112652 | 683264 | 52273 | 0 | $0.0503 |
| Survey plan state and hygiene | plan | 73693 | 913664 | 22665 | 0 | $0.0274 |
| User test A: replay-a-run/replay-after-loading-a-slot | user-tester | 57294 | 2300672 | 15934 | 0 | $0.0251 |
| User test B: replay-a-run/replay-after-loading-a-slot | user-tester | 28390 | 808704 | 4893 | 0 | $0.0096 |
| User test A: replay-a-run/replay-the-running-scene | user-tester | 24832 | 463104 | 9713 | 0 | $0.0109 |
| User test B: replay-a-run/replay-the-running-scene | user-tester | 33899 | 877056 | 10749 | 0 | $0.0142 |
| User test A: store-scenarios/export-a-scenario | user-tester | 8330 | 102400 | 4529 | 0 | $0.0043 |
| Audit C3 phase spec | plan | 123642 | 308992 | 47995 | 0 | $0.0483 |
| User test B: store-scenarios/export-a-scenario | user-tester | 25209 | 562944 | 8754 | 0 | $0.0107 |
| User test A: store-scenarios/import-a-scenario | user-tester | 8004 | 142336 | 2293 | 0 | $0.0030 |
| Cross-check survey findings | plan | 111479 | 857600 | 48655 | 0 | $0.0485 |
| User test B: store-scenarios/import-a-scenario | user-tester | 19307 | 463104 | 4420 | 0 | $0.0069 |
| User test A: store-scenarios/save-and-load-a-slot | user-tester | 15587 | 397056 | 3559 | 0 | $0.0057 |
| User test B: store-scenarios/save-and-load-a-slot | user-tester | 31669 | 955904 | 6836 | 0 | $0.0117 |
| User test A: switch-presets/reset-the-selected-preset | user-tester | 33182 | 1035264 | 7608 | 0 | $0.0126 |
| User test B: switch-presets/reset-the-selected-preset | user-tester | 38575 | 1123584 | 11105 | 0 | $0.0158 |
| User test A: switch-presets/run-each-preset | user-tester | 42139 | 1451008 | 11742 | 0 | $0.0177 |
| Implement phase C3 | phase-implementer | 167157 | 5627392 | 66336 | 0 | $0.0818 |
| Investigate plan-b B3 / plan-c C3 overlap | conflict-investigator | 78216 | 100864 | 10386 | 0 | $0.0183 |
| User test B: switch-presets/run-each-preset | user-tester | 64293 | 2985472 | 16534 | 0 | $0.0285 |
| Detail survey remediation P1 | plan | 146827 | 1676288 | 51415 | 0 | $0.0579 |
| User test merge: plan-d | user-report-merger | 67522 | 39680 | 16171 | 0 | $0.0199 |
| Audit P1 phase document | plan | 125133 | 172288 | 49437 | 0 | $0.0489 |
| Investigate plan-b B3 / plan-a P1 overlap | conflict-investigator | 30025 | 74240 | 3543 | 0 | $0.0069 |
| Detail P2 user-test remediation | plan | 238334 | 5484544 | 99841 | 0 | $0.1121 |
| B3 implementation review pass 1 | phase-implementation-reviewer | 102204 | 6912 | 42206 | 0 | $0.0407 |
| Review phase C3 implementation | phase-implementation-reviewer | 92491 | 6912 | 36413 | 0 | $0.0357 |
| Write B3r4 and P1r phases | plan | 151485 | 1671680 | 45374 | 0 | $0.0550 |
| Audit P2 phase spec | plan | 139514 | 277504 | 53637 | 0 | $0.0539 |
| Audit plan-b B3r4 phase | plan | 129156 | 277504 | 35616 | 0 | $0.0416 |
| Audit plan-a P1r phase | plan | 133761 | 408064 | 41500 | 0 | $0.0462 |
| Review and advance C3 | plan | 108406 | 470016 | 24411 | 0 | $0.0323 |
| Survey area A input/events | plan | 72060 | 379904 | 18473 | 0 | $0.0230 |
| Survey area B render/docs | plan | 79414 | 778496 | 26906 | 0 | $0.0304 |
| Survey area C controller/panel | plan | 37934 | 207104 | 12455 | 0 | $0.0138 |
| Survey area D tests/plan | plan | 121557 | 1388032 | 39892 | 0 | $0.0463 |
| Implement phase B3r4 | phase-implementer | 63885 | 471552 | 10503 | 0 | $0.0173 |
| Implement phase P1r | phase-implementer | 81554 | 858112 | 13840 | 0 | $0.0231 |
| Review B3r4 no-code contract phase | phase-implementation-reviewer | 68713 | 101376 | 21496 | 0 | $0.0235 |
| Implement phase P2 | phase-implementer | 152683 | 3194368 | 49041 | 0 | $0.0619 |
| Review P1r phase implementation | phase-implementation-reviewer | 120797 | 75264 | 37628 | 0 | $0.0409 |
| Investigate plan-d P2 / plan-a P1 overlap | conflict-investigator | 48170 | 223488 | 5040 | 0 | $0.0109 |
| Review and advance B3r4 | plan | 45443 | 409600 | 7467 | 0 | $0.0125 |
| Cross-check survey findings | plan | 95454 | 632064 | 35929 | 0 | $0.0378 |
| Survey bodies and solver area | plan | 91103 | 741120 | 44868 | 0 | $0.0428 |
| Survey broadphase and step core | plan | 50151 | 105216 | 10974 | 0 | $0.0144 |
| Survey tests docs plan state | plan | 120307 | 441344 | 21806 | 0 | $0.0325 |
| Review and advance P1r | plan | 154642 | 923904 | 43013 | 0 | $0.0518 |
| Review P2 implementation diff | phase-implementation-reviewer | 133075 | 89088 | 62983 | 0 | $0.0580 |
| Detail remediation C4 | plan | 150944 | 1157120 | 27632 | 0 | $0.0427 |
| Audit detailed phase P1 | plan | 86677 | 0 | 51950 | 0 | $0.0442 |
| Cross-check survey findings | plan | 138434 | 2173952 | 50743 | 0 | $0.0577 |
| Audit C4 phase spec | plan | 82759 | 7168 | 38305 | 0 | $0.0354 |
| Review and advance P2 | plan | 100741 | 526336 | 21232 | 0 | $0.0294 |
| Implement phase P1 | phase-implementer | 90324 | 1580544 | 11606 | 0 | $0.0253 |
| Implement phase C4 | phase-implementer | 114076 | 2860544 | 32218 | 0 | $0.0450 |
| Investigate plan-d P2 / plan-c C4 overlap | conflict-investigator | 34422 | 64000 | 4058 | 0 | $0.0078 |
| Release plan-d | release | 162056 | 4460288 | 35226 | 0 | $0.0588 |
| Investigate plan-a P1 / plan-c C4 overlap | conflict-investigator | 38335 | 189952 | 3454 | 0 | $0.0084 |
| Review P1 implementation diff | phase-implementation-reviewer | 73949 | 86528 | 13409 | 0 | $0.0194 |
| Detail remediation phase P1 | plan | 174681 | 4664832 | 96694 | 0 | $0.0982 |
| Review and advance P1 | plan | 46637 | 105728 | 4489 | 0 | $0.0100 |
| Review phase C4 implementation | phase-implementation-reviewer | 63398 | 8704 | 13367 | 0 | $0.0176 |
| Write plan-a user story suite | plan | 44528 | 285952 | 10686 | 0 | $0.0139 |
| User test A: opening-scene/view-cloth-patches | user-tester | 26152 | 163328 | 6847 | 0 | $0.0085 |
| User test B: opening-scene/view-cloth-patches | user-tester | 18837 | 110336 | 3940 | 0 | $0.0055 |
| Review and advance C4 | plan | 50575 | 207872 | 6975 | 0 | $0.0124 |
| User test A: opening-scene/view-rope-swing | user-tester | 29718 | 497152 | 8290 | 0 | $0.0109 |
| User test B: opening-scene/view-rope-swing | user-tester | 29924 | 420864 | 19419 | 0 | $0.0174 |
| Write plan-c user-story suite | plan | 87238 | 713728 | 40151 | 0 | $0.0393 |
| User test A: opening-scene/view-soft-body-swing | user-tester | 14200 | 321536 | 6033 | 0 | $0.0067 |
| User test B: opening-scene/view-soft-body-swing | user-tester | 8606 | 124416 | 3672 | 0 | $0.0039 |
| User test A: opening-scene/watch-counters | user-tester | 11117 | 314112 | 2199 | 0 | $0.0039 |
| User test B: opening-scene/watch-counters | user-tester | 10885 | 267008 | 2472 | 0 | $0.0039 |
| User test merge: plan-a | user-report-merger | 30504 | 99328 | 4794 | 0 | $0.0077 |
| Audit P1 remediation phase spec | plan | 150541 | 518400 | 69628 | 0 | $0.0659 |
| Detail user-test remediation P2 | plan | 164705 | 2270720 | 67838 | 0 | $0.0722 |
| Release plan-c | release | 229448 | 7275776 | 48026 | 0 | $0.0851 |
| Audit P2 phase document | plan | 66432 | 20480 | 47733 | 0 | $0.0387 |
| Implement phase P1 | phase-implementer | 131737 | 3461120 | 34063 | 0 | $0.0506 |
| Implement phase P2 | phase-implementer | 99120 | 2015744 | 22265 | 0 | $0.0343 |
| Review P1 phase implementation | phase-implementation-reviewer | 81448 | 21248 | 33967 | 0 | $0.0327 |
| Investigate plan-b P1 / plan-a P2 overlap | conflict-investigator | 39799 | 35072 | 5296 | 0 | $0.0093 |
| Review P2 phase implementation | phase-implementation-reviewer | 106396 | 66560 | 23421 | 0 | $0.0302 |
| Review and advance P1 | plan | 153723 | 2006272 | 41986 | 0 | $0.0543 |
| Review and advance P2 | plan | 80357 | 195072 | 11078 | 0 | $0.0193 |
| Write plan-b user story suite | plan | 58599 | 378880 | 17820 | 0 | $0.0206 |
| User test A: watch-the-opening-scene/circles-settle-on-the-floor | user-tester | 22082 | 360960 | 10515 | 0 | $0.0107 |
| User test B: watch-the-opening-scene/circles-settle-on-the-floor | user-tester | 23334 | 181248 | 3721 | 0 | $0.0063 |
| User test A: watch-the-opening-scene/readout-advances-while-running | user-tester | 18838 | 262144 | 6916 | 0 | $0.0078 |
| User test B: watch-the-opening-scene/readout-advances-while-running | user-tester | 12262 | 235520 | 4001 | 0 | $0.0049 |
| User test merge: plan-b | user-report-merger | 22896 | 50176 | 2112 | 0 | $0.0049 |
| Detail user-test remediation P2 | plan | 203587 | 2686976 | 71867 | 0 | $0.0817 |
| Audit P2 phase specification | plan | 160089 | 726016 | 41798 | 0 | $0.0513 |
| Implement phase P2 | phase-implementer | 76159 | 1021952 | 13784 | 0 | $0.0228 |
| Review P2 phase implementation | phase-implementation-reviewer | 76955 | 0 | 6276 | 0 | $0.0153 |
| Review and advance P2 | plan | 64417 | 373248 | 7453 | 0 | $0.0153 |
| Release plan-b | release | 220789 | 7291392 | 39502 | 0 | $0.0787 |
| Release plan-a | release | 185126 | 6567168 | 30694 | 0 | $0.0659 |
| Release hotfix | release | 282202 | 3289088 | 30151 | 0 | $0.0703 |
| Create four logo candidates | release | 110668 | 2976768 | 31423 | 0 | $0.0444 |
| Write technical docs and diagrams | release | 216604 | 6741248 | 166719 | 0 | $0.1527 |
| Write user setup overview docs | release | 78658 | 865792 | 37089 | 0 | $0.0366 |
| Write root README | release | 110582 | 1447936 | 26257 | 0 | $0.0367 |

The summary covers this half's plans, releases, coordinator and documentation hotfix.

Cost uses the four configured rates of the run's model. Uncached write includes reasoning. Those rates are the configured off-peak rates. A peak-hour run costs twice them.
