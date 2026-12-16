# Run summary

Run: `parallel`

| Measure | Value |
|---|---|
| Model | meta/muse-ember-1.1#low |
| Started | 2026-12-16T01:12:41+02:00 |
| Hotfix complete | 2026-12-16T03:35:43+02:00 |
| Wall clock to the hotfix | 2h 23m 2s |
| Sessions | 460 |
| Uncached read tokens | 17946947 |
| Cached read tokens | 364386632 |
| Uncached write tokens | 2976781 |
| Cached write tokens | 0 |
| Cost | $3.0269 |

| Session | Role | Uncached read | Cached read | Uncached write | Cached write | Cost |
|---|---|---|---|---|---|---|
| Plan plan-a | plan | 170987 | 15770176 | 38057 | 0 | $0.0568 |
| Plan plan-b | plan | 273502 | 23885984 | 62128 | 0 | $0.0887 |
| Plan plan-c | plan | 438049 | 34346904 | 56020 | 0 | $0.1190 |
| Plan plan-d | plan | 306972 | 28013564 | 50017 | 0 | $0.0950 |
| Plan plan-e | plan | 212151 | 14958432 | 33452 | 0 | $0.0565 |
| Coordinator | coordinator | 281994 | 42209348 | 77176 | 0 | $0.1312 |
| Implement phase A1 | phase-implementer | 41351 | 1120048 | 8057 | 0 | $0.0080 |
| Investigate plan-a plan-b overlap | conflict-investigator | 17619 | 121388 | 1313 | 0 | $0.0019 |
| Investigate plan-c plan-d overlap | conflict-investigator | 20406 | 129452 | 2221 | 0 | $0.0025 |
| Implement phase E1 | phase-implementer | 47071 | 1258556 | 8137 | 0 | $0.0087 |
| Review phase E1 diff | phase-implementation-reviewer | 30636 | 93008 | 3682 | 0 | $0.0036 |
| Detail both resolution phases | plan | 74476 | 953164 | 15849 | 0 | $0.0127 |
| Review and advance E1 | plan | 67001 | 1044660 | 12159 | 0 | $0.0110 |
| Scout E2 accessibility seams | plan | 17035 | 59856 | 3703 | 0 | $0.0026 |
| Review E1 invariant diff | plan | 26791 | 82128 | 3734 | 0 | $0.0033 |
| Audit C1r resolution phase | plan | 35781 | 251040 | 6783 | 0 | $0.0054 |
| Review phase A1 implementation | phase-implementation-reviewer | 22440 | 98768 | 3010 | 0 | $0.0028 |
| Audit E2 phase specification | plan | 37119 | 258208 | 7623 | 0 | $0.0058 |
| Audit D1r resolution phase | plan | 27498 | 99024 | 6265 | 0 | $0.0043 |
| Review and advance A1 | plan | 65752 | 1188380 | 16541 | 0 | $0.0128 |
| Review A1 diff invariants | plan | 36386 | 82268 | 4218 | 0 | $0.0042 |
| Investigate plan-e plan-c overlap | conflict-investigator | 16605 | 90180 | 2932 | 0 | $0.0024 |
| Investigate plan-e plan-d overlap | conflict-investigator | 19141 | 118968 | 2527 | 0 | $0.0025 |
| Implement phase C1r | phase-implementer | 49119 | 1019640 | 5853 | 0 | $0.0075 |
| Implement phase D1r | phase-implementer | 41392 | 958432 | 6634 | 0 | $0.0071 |
| Implement phase E2 | phase-implementer | 23591 | 1235352 | 6847 | 0 | $0.0065 |
| Audit A2 phase spec | plan | 52444 | 271392 | 5917 | 0 | $0.0063 |
| Review D1r implementation | phase-implementation-reviewer | 24910 | 97232 | 3501 | 0 | $0.0032 |
| Review and advance D1r | plan | 60114 | 850124 | 11506 | 0 | $0.0099 |
| Review phase C1r diff | phase-implementation-reviewer | 21247 | 95312 | 2649 | 0 | $0.0026 |
| Detail A1r and B1r resolutions | plan | 59436 | 476436 | 10760 | 0 | $0.0089 |
| Review and advance C1r | plan | 51264 | 664560 | 13836 | 0 | $0.0098 |
| Review D1r invariant compliance | plan | 21394 | 90960 | 3114 | 0 | $0.0028 |
| Review phase E2 diff | phase-implementation-reviewer | 20362 | 93776 | 1849 | 0 | $0.0023 |
| Audit A1r and B1r specs | plan | 35604 | 79324 | 4151 | 0 | $0.0041 |
| Audit C1 phase spec | plan | 27897 | 111952 | 6991 | 0 | $0.0046 |
| Review and advance E2 | plan | 56860 | 732632 | 10734 | 0 | $0.0092 |
| Audit detailed D1 phase | plan | 25735 | 100560 | 4105 | 0 | $0.0034 |
| Implement phase A1r | phase-implementer | 21609 | 386696 | 3951 | 0 | $0.0037 |
| Investigate plan-e plan-a overlap | conflict-investigator | 20965 | 83524 | 1511 | 0 | $0.0022 |
| Implement phase B1r | phase-implementer | 58250 | 1223624 | 5968 | 0 | $0.0086 |
| Investigate plan-b plan-a check overlap | conflict-investigator | 24809 | 104632 | 2080 | 0 | $0.0027 |
| Implement phase C1 | phase-implementer | 45128 | 1516336 | 10018 | 0 | $0.0097 |
| Implement phase D1 | phase-implementer | 43539 | 1376852 | 7669 | 0 | $0.0085 |
| Review phase A1r comment | phase-implementation-reviewer | 18657 | 87632 | 3612 | 0 | $0.0027 |
| Investigate plan-c plan-b overlap | conflict-investigator | 19882 | 159020 | 3578 | 0 | $0.0030 |
| Audit E4 phase spec | plan | 25006 | 96976 | 6255 | 0 | $0.0041 |
| Review D1 implementation | phase-implementation-reviewer | 26195 | 103376 | 3566 | 0 | $0.0033 |
| Review and advance A1r | plan | 42830 | 591204 | 7706 | 0 | $0.0069 |
| Review and advance D1 | plan | 69474 | 636284 | 14225 | 0 | $0.0111 |
| Review B1r implementation | phase-implementation-reviewer | 35641 | 120400 | 2399 | 0 | $0.0036 |
| Scout D2 seams | plan | 20881 | 144428 | 5723 | 0 | $0.0038 |
| Review D1 invariants | plan | 24912 | 99920 | 3543 | 0 | $0.0032 |
| Delta audit A2 phase | plan | 29689 | 216992 | 3591 | 0 | $0.0038 |
| Review A1r diff invariants | plan | 12887 | 75728 | 3011 | 0 | $0.0021 |
| Review and advance B1r | plan | 72819 | 864332 | 11072 | 0 | $0.0107 |
| Review phase C1 implementation | phase-implementation-reviewer | 33374 | 116304 | 5228 | 0 | $0.0044 |
| Detail resolution phases | plan | 67143 | 553736 | 13199 | 0 | $0.0104 |
| Audit E4r resolution phase | plan | 21578 | 85968 | 5199 | 0 | $0.0035 |
| Audit A2r resolution phase | plan | 21991 | 88144 | 4024 | 0 | $0.0031 |
| Audit D2 phase spec | plan | 31892 | 109392 | 9864 | 0 | $0.0059 |
| Review B1r invariants | plan | 34308 | 83932 | 2981 | 0 | $0.0036 |
| Delta re-audit E4r gaps | plan | 7647 | 86096 | 2157 | 0 | $0.0015 |
| Delta re-audit A2r comment | plan | 7024 | 85584 | 2370 | 0 | $0.0015 |
| Review and advance C1 | plan | 65374 | 1022004 | 15185 | 0 | $0.0119 |
| Audit B1 phase spec | plan | 44517 | 255904 | 7864 | 0 | $0.0064 |
| Implement phase E4r | phase-implementer | 76813 | 368636 | 2559 | 0 | $0.0070 |
| Implement phase A2r | phase-implementer | 36083 | 402044 | 2723 | 0 | $0.0043 |
| Investigate plan-d plan-e overlap | conflict-investigator | 20155 | 99012 | 1945 | 0 | $0.0023 |
| Investigate plan-d plan-a overlap | conflict-investigator | 28160 | 128172 | 4331 | 0 | $0.0037 |
| Implement phase D2 | phase-implementer | 60309 | 1517884 | 12014 | 0 | $0.0115 |
| Review C1 diff invariants | plan | 33152 | 86864 | 4584 | 0 | $0.0041 |
| Review E4r implementation | phase-implementation-reviewer | 17898 | 88912 | 2238 | 0 | $0.0022 |
| Review A2r comment change | phase-implementation-reviewer | 14706 | 83536 | 1856 | 0 | $0.0018 |
| Review and advance E4r | plan | 62505 | 995624 | 5894 | 0 | $0.0084 |
| Review and advance A2r | plan | 57242 | 839372 | 10842 | 0 | $0.0095 |
| Review E4r diff invariants | plan | 20176 | 83408 | 3089 | 0 | $0.0027 |
| Audit E4 phase spec | plan | 18429 | 104400 | 5137 | 0 | $0.0033 |
| Detail C1r2 and B1r2 resolutions | plan | 73490 | 837860 | 17161 | 0 | $0.0128 |
| Audit C2 phase spec | plan | 32635 | 111440 | 6592 | 0 | $0.0048 |
| Audit fresh A2 detail | plan | 31250 | 102224 | 5796 | 0 | $0.0044 |
| Delta re-audit E4 fixes | plan | 9393 | 89424 | 2015 | 0 | $0.0015 |
| Delta re-audit C2 gap | plan | 17054 | 88272 | 1999 | 0 | $0.0021 |
| Audit C1r2 phase spec | plan | 35378 | 272032 | 8212 | 0 | $0.0059 |
| Implement phase A2 | phase-implementer | 39505 | 1098872 | 6608 | 0 | $0.0073 |
| Review D2 implementation | phase-implementation-reviewer | 33533 | 121552 | 3216 | 0 | $0.0037 |
| Audit B1r2 phase spec | plan | 31650 | 99536 | 5209 | 0 | $0.0042 |
| Review and advance D2 | plan | 71133 | 627452 | 12220 | 0 | $0.0105 |
| Review phase A2 implementation | phase-implementation-reviewer | 27529 | 102608 | 3083 | 0 | $0.0032 |
| Review D2 diff invariants | plan | 29335 | 114512 | 3735 | 0 | $0.0036 |
| Review and advance A2 | plan | 61756 | 897088 | 13467 | 0 | $0.0108 |
| Implement phase C1r2 | phase-implementer | 32387 | 344968 | 2933 | 0 | $0.0040 |
| Investigate plan-c plan-a overlap | conflict-investigator | 23557 | 75216 | 3538 | 0 | $0.0030 |
| Investigate plan-a plan-b overlap | conflict-investigator | 28652 | 231700 | 4157 | 0 | $0.0039 |
| Implement phase B1r2 | phase-implementer | 28377 | 650536 | 4958 | 0 | $0.0050 |
| Audit A3 phase spec | plan | 34083 | 108368 | 8372 | 0 | $0.0055 |
| Review A2 diff invariants | plan | 20082 | 89424 | 3418 | 0 | $0.0028 |
| Review C1r2 implementation | phase-implementation-reviewer | 21906 | 94928 | 2333 | 0 | $0.0025 |
| Detail resolution phases pair | plan | 134994 | 676976 | 11983 | 0 | $0.0150 |
| Audit D3 phase spec | plan | 36750 | 112080 | 6115 | 0 | $0.0049 |
| Review and advance C1r2 | plan | 53079 | 951872 | 10275 | 0 | $0.0092 |
| Review B1r2 implementation | phase-implementation-reviewer | 29909 | 87120 | 2269 | 0 | $0.0031 |
| Review and advance B1r2 | plan | 49603 | 540156 | 7907 | 0 | $0.0073 |
| Audit D2r phase spec | plan | 13710 | 94800 | 3525 | 0 | $0.0024 |
| Audit E4r2 phase spec | plan | 15667 | 100304 | 4677 | 0 | $0.0029 |
| Audit re-detailed C1 phase | plan | 31844 | 114768 | 5513 | 0 | $0.0044 |
| Audit B1 phase spec | plan | 25172 | 100048 | 7044 | 0 | $0.0044 |
| Implement phase D2r | phase-implementer | 25891 | 593076 | 3756 | 0 | $0.0043 |
| Implement phase E4r2 | phase-implementer | 28798 | 318356 | 2089 | 0 | $0.0034 |
| Investigate plan-b plan-d overlap | conflict-investigator | 24040 | 127032 | 2975 | 0 | $0.0030 |
| Investigate plan-b plan-e overlap | conflict-investigator | 18699 | 95044 | 3171 | 0 | $0.0026 |
| Review E4r2 diff | phase-implementation-reviewer | 11706 | 78288 | 1517 | 0 | $0.0015 |
| Detail A3r and C2r resolutions | plan | 66613 | 727280 | 15104 | 0 | $0.0114 |
| Review and advance E4r2 | plan | 50057 | 666468 | 5702 | 0 | $0.0068 |
| Review D2r implementation | phase-implementation-reviewer | 15900 | 85712 | 1998 | 0 | $0.0020 |
| Review and advance D2r | plan | 52998 | 647408 | 6798 | 0 | $0.0074 |
| Audit re-detailed E4 phase | plan | 27536 | 104528 | 3922 | 0 | $0.0035 |
| Audit A3r phase spec | plan | 17744 | 104912 | 6200 | 0 | $0.0036 |
| Audit C2r phase spec | plan | 18632 | 105424 | 4356 | 0 | $0.0030 |
| Review D2r aria-pressed diff | plan | 16002 | 84944 | 2263 | 0 | $0.0021 |
| Scout D3 current seams | plan | 30011 | 171692 | 6199 | 0 | $0.0046 |
| Implement phase E4 | phase-implementer | 36874 | 990096 | 6239 | 0 | $0.0067 |
| Delta audit A3r fix | plan | 9298 | 89808 | 1858 | 0 | $0.0015 |
| Implement phase A3r | phase-implementer | 25186 | 955116 | 5882 | 0 | $0.0057 |
| Investigate plan-e plan-c overlap | conflict-investigator | 20427 | 217364 | 4056 | 0 | $0.0033 |
| Audit detailed D3 phase | plan | 45749 | 100688 | 6591 | 0 | $0.0057 |
| Implement phase C1 | phase-implementer | 30802 | 979320 | 7130 | 0 | $0.0066 |
| Review E4 implementation | phase-implementation-reviewer | 22771 | 97872 | 3244 | 0 | $0.0029 |
| Review and advance E4 | plan | 57818 | 671088 | 9129 | 0 | $0.0086 |
| Review A3r particle ids | phase-implementation-reviewer | 14200 | 104272 | 2298 | 0 | $0.0020 |
| Review and advance A3r | plan | 63628 | 746340 | 10538 | 0 | $0.0096 |
| Audit E5 phase spec | plan | 31751 | 107856 | 3541 | 0 | $0.0037 |
| Review phase C1 verify-only | phase-implementation-reviewer | 18706 | 110544 | 4360 | 0 | $0.0031 |
| Detail B1r3 and D3r resolutions | plan | 65940 | 472096 | 11072 | 0 | $0.0094 |
| Audit re-detailed A3 phase | plan | 33545 | 130512 | 5722 | 0 | $0.0046 |
| Review and advance C1 | plan | 50325 | 531592 | 7076 | 0 | $0.0071 |
| Audit D3r resolution phase | plan | 32726 | 109136 | 3928 | 0 | $0.0039 |
| Audit B1r3 resolution phase | plan | 21931 | 93904 | 3961 | 0 | $0.0031 |
| Review C1 empty diff | plan | 27682 | 105296 | 5322 | 0 | $0.0040 |
| Audit C2r phase spec | plan | 32667 | 194616 | 8343 | 0 | $0.0056 |
| Review A3r diff invariants | plan | 28119 | 101968 | 4170 | 0 | $0.0036 |
| Implement phase A3 | phase-implementer | 48996 | 1593904 | 10019 | 0 | $0.0101 |
| Implement phase B1r3 | phase-implementer | 10725 | 258464 | 2007 | 0 | $0.0020 |
| Investigate plan-a plan-d overlap | conflict-investigator | 23516 | 97348 | 2044 | 0 | $0.0026 |
| Investigate plan-a plan-b overlap | conflict-investigator | 27864 | 166444 | 2549 | 0 | $0.0032 |
| Implement phase D3r | phase-implementer | 18154 | 682408 | 3968 | 0 | $0.0040 |
| Review B1r3 diff | phase-implementation-reviewer | 24052 | 79696 | 1867 | 0 | $0.0025 |
| Implement phase C2r | phase-implementer | 19722 | 776080 | 4252 | 0 | $0.0044 |
| Review and advance B1r3 | plan | 53868 | 580220 | 10145 | 0 | $0.0085 |
| Review B1r3 snapshot diff | plan | 19345 | 85712 | 2970 | 0 | $0.0026 |
| Review D3r implementation | phase-implementation-reviewer | 31697 | 101712 | 2728 | 0 | $0.0034 |
| Review and advance D3r | plan | 80421 | 1584004 | 15663 | 0 | $0.0143 |
| Review phase A3 diff | phase-implementation-reviewer | 43176 | 136016 | 4877 | 0 | $0.0050 |
| Review D3r invariants | plan | 21042 | 92752 | 3606 | 0 | $0.0029 |
| Scout D3 replay seams | plan | 36918 | 91728 | 5863 | 0 | $0.0048 |
| Audit revised B1 phase | plan | 64509 | 356256 | 8616 | 0 | $0.0082 |
| Review C2r implementation | phase-implementation-reviewer | 22853 | 95568 | 1905 | 0 | $0.0025 |
| Review and advance A3 | plan | 43768 | 393236 | 3274 | 0 | $0.0050 |
| Review and advance C2r | plan | 38214 | 378388 | 2678 | 0 | $0.0044 |
| Review A3 diff invariants | plan | 26946 | 100944 | 4116 | 0 | $0.0035 |
| Audit detailed D3 phase | plan | 40752 | 119248 | 5797 | 0 | $0.0051 |
| Implement phase B1 | phase-implementer | 42558 | 878364 | 5636 | 0 | $0.0067 |
| Review C2r invariant compliance | plan | 20127 | 94672 | 3260 | 0 | $0.0027 |
| Delta audit D3 fixes | plan | 18406 | 89552 | 2488 | 0 | $0.0023 |
| Review phase B1 proof | phase-implementation-reviewer | 28401 | 88784 | 3074 | 0 | $0.0032 |
| Detail resolution phases C2 | plan | 62018 | 565256 | 10852 | 0 | $0.0093 |
| Review and advance B1 | plan | 70336 | 1097512 | 16391 | 0 | $0.0129 |
| Map B2 seams | plan | 15072 | 96068 | 3999 | 0 | $0.0026 |
| Audit E5r and C2r2 | plan | 27843 | 96208 | 5001 | 0 | $0.0039 |
| Audit C2r2 resolution | plan | 23675 | 91600 | 4432 | 0 | $0.0034 |
| Detail plan-a and D3r2 resolutions | plan | 71480 | 571528 | 10611 | 0 | $0.0099 |
| Implement phase E5r | phase-implementer | 32843 | 471140 | 2781 | 0 | $0.0042 |
| Investigate plan-b plan-c overlap | conflict-investigator | 27570 | 161580 | 3395 | 0 | $0.0034 |
| Implement phase C2r2 | phase-implementer | 33379 | 615988 | 4924 | 0 | $0.0053 |
| Audit B2 phase spec | plan | 34618 | 106320 | 5954 | 0 | $0.0047 |
| Audit SVr phase spec | plan | 17490 | 85328 | 2891 | 0 | $0.0024 |
| Audit D3r2 phase spec | plan | 32505 | 105424 | 5482 | 0 | $0.0044 |
| Review E5r declaration | phase-implementation-reviewer | 17063 | 89040 | 1879 | 0 | $0.0020 |
| Review and advance E5r | plan | 39816 | 398228 | 5267 | 0 | $0.0054 |
| Implement phase SVr | phase-implementer | 26608 | 382832 | 2507 | 0 | $0.0035 |
| Implement phase D3r2 | phase-implementer | 47573 | 1155052 | 6112 | 0 | $0.0078 |
| Review C2r2 Tools label | phase-implementation-reviewer | 24406 | 91728 | 2365 | 0 | $0.0027 |
| Investigate plan-e plan-d overlap | conflict-investigator | 25600 | 141752 | 2725 | 0 | $0.0030 |
| Investigate plan-c plan-d overlap | conflict-investigator | 21786 | 106820 | 2958 | 0 | $0.0028 |
| Delta re-audit B2 fixes | plan | 19017 | 86864 | 2338 | 0 | $0.0023 |
| Audit E5 phase spec | plan | 27180 | 95056 | 5290 | 0 | $0.0039 |
| Review and advance C2r2 | plan | 58722 | 732004 | 8263 | 0 | $0.0085 |
| Review SVr rename phase | phase-implementation-reviewer | 16312 | 88144 | 2064 | 0 | $0.0020 |
| Implement phase B2 | phase-implementer | 44707 | 1740684 | 13635 | 0 | $0.0114 |
| Investigate plan-b plan-a B2 overlap | conflict-investigator | 27250 | 293872 | 3108 | 0 | $0.0036 |
| Review and advance SVr | plan | 30317 | 251052 | 2394 | 0 | $0.0035 |
| Implement phase E5 | phase-implementer | 23199 | 884856 | 6577 | 0 | $0.0057 |
| Survey step core area | plan | 30205 | 158112 | 4897 | 0 | $0.0041 |
| Survey cloth module area | plan | 28111 | 100676 | 3837 | 0 | $0.0035 |
| Survey tests and docs area | plan | 16218 | 86468 | 6129 | 0 | $0.0035 |
| Review D3r2 diff | phase-implementation-reviewer | 25536 | 105936 | 2856 | 0 | $0.0030 |
| Map C2 seams current code | plan | 35707 | 113092 | 6358 | 0 | $0.0050 |
| Review phase B2 | phase-implementation-reviewer | 40594 | 127184 | 3308 | 0 | $0.0043 |
| Cross-check survey findings | plan | 29517 | 128312 | 4889 | 0 | $0.0040 |
| Review phase E5 presentation | phase-implementation-reviewer | 22042 | 94672 | 3142 | 0 | $0.0028 |
| Review and advance E5 | plan | 59309 | 1121296 | 12400 | 0 | $0.0107 |
| Audit re-detailed C2 phase | plan | 36232 | 121552 | 6868 | 0 | $0.0052 |
| Review and advance B2 | plan | 82776 | 1024472 | 18136 | 0 | $0.0142 |
| Review E5 diff invariants | plan | 16262 | 83792 | 2338 | 0 | $0.0021 |
| B2 invariant review | plan | 34301 | 119760 | 3282 | 0 | $0.0038 |
| Review and advance D3r2 | plan | 81141 | 794480 | 16575 | 0 | $0.0131 |
| Detail A4 remediation | plan | 55231 | 572668 | 10684 | 0 | $0.0088 |
| Review D3r2 invariants | plan | 24117 | 98384 | 2440 | 0 | $0.0027 |
| Audit E3 phase spec | plan | 42202 | 121680 | 6982 | 0 | $0.0056 |
| Audit A4 phase spec | plan | 44306 | 294048 | 5644 | 0 | $0.0057 |
| Audit B3 phase spec | plan | 51037 | 333984 | 10637 | 0 | $0.0080 |
| Delta re-audit E3 spec | plan | 25887 | 100688 | 6431 | 0 | $0.0043 |
| Audit D3 phase spec | plan | 50069 | 135632 | 5945 | 0 | $0.0059 |
| Implement phase A4 | phase-implementer | 31759 | 691916 | 3843 | 0 | $0.0050 |
| Delta re-audit E3 gaps | plan | 23714 | 98640 | 1737 | 0 | $0.0025 |
| Review phase A4 | phase-implementation-reviewer | 19685 | 114128 | 2779 | 0 | $0.0026 |
| Implement phase E3 | phase-implementer | 32034 | 812084 | 5354 | 0 | $0.0057 |
| Implement phase B3 | phase-implementer | 62407 | 2689952 | 18910 | 0 | $0.0164 |
| Review and advance A4 | plan | 45406 | 467848 | 3668 | 0 | $0.0054 |
| Investigate plan-a plan-b B3 overlap | conflict-investigator | 26569 | 136376 | 2622 | 0 | $0.0031 |
| Investigate plan-b plan-e B3 overlap | conflict-investigator | 29314 | 220320 | 3449 | 0 | $0.0037 |
| Review A4 diff invariants | plan | 24127 | 95952 | 1902 | 0 | $0.0025 |
| Detail C2r3 and D3r3 resolutions | plan | 78254 | 712712 | 16240 | 0 | $0.0126 |
| Review E3 README phase | phase-implementation-reviewer | 30640 | 104784 | 4404 | 0 | $0.0039 |
| Write plan-a user stories | plan | 21038 | 95928 | 3433 | 0 | $0.0029 |
| Review and advance E3 | plan | 40274 | 633828 | 4069 | 0 | $0.0055 |
| Audit C2r3 phase spec | plan | 40130 | 125904 | 4851 | 0 | $0.0048 |
| Audit D3r3 phase spec | plan | 47350 | 136528 | 4802 | 0 | $0.0053 |
| Review E3 README diff | plan | 27867 | 93776 | 4089 | 0 | $0.0036 |
| Delta re-audit C2r3 | plan | 32793 | 95568 | 2037 | 0 | $0.0032 |
| Review B3 implementation | phase-implementation-reviewer | 38619 | 127824 | 5023 | 0 | $0.0047 |
| Implement phase C2r3 | phase-implementer | 50096 | 1900684 | 10216 | 0 | $0.0109 |
| Survey clock and counters | plan | 17601 | 98232 | 3385 | 0 | $0.0026 |
| Survey accessibility panel | plan | 22019 | 101944 | 3885 | 0 | $0.0031 |
| Survey docs requirements map | plan | 19397 | 194836 | 4972 | 0 | $0.0035 |
| Survey invariants permanent files | plan | 13942 | 85060 | 2950 | 0 | $0.0022 |
| Investigate plan-e plan-d overlap | conflict-investigator | 18607 | 69712 | 1207 | 0 | $0.0019 |
| Investigate plan-b plan-c overlap | conflict-investigator | 27517 | 111172 | 2369 | 0 | $0.0030 |
| Investigate plan-b plan-d overlap | conflict-investigator | 29343 | 122436 | 2321 | 0 | $0.0031 |
| Implement phase D3r3 | phase-implementer | 42037 | 1848296 | 7920 | 0 | $0.0094 |
| Cross-check survey findings | plan | 21025 | 157356 | 5848 | 0 | $0.0038 |
| User test A: opening-scene/counters-advance-while-playing | user-tester | 8567 | 146568 | 1479 | 0 | $0.0014 |
| User test B: opening-scene/counters-advance-while-playing | user-tester | 16998 | 130964 | 1900 | 0 | $0.0021 |
| Delta review B3 docs fix | phase-implementation-reviewer | 17570 | 88912 | 1600 | 0 | $0.0020 |
| User test A: opening-scene/rope-swings-from-pinned-end | user-tester | 18328 | 382876 | 3249 | 0 | $0.0032 |
| User test B: opening-scene/rope-swings-from-pinned-end | user-tester | 14182 | 164104 | 1604 | 0 | $0.0019 |
| Review and advance B3 | plan | 49566 | 657520 | 7434 | 0 | $0.0074 |
| Review B3 invariants | plan | 47553 | 115280 | 6172 | 0 | $0.0057 |
| User test A: opening-scene/soft-body-keeps-its-loop | user-tester | 32308 | 523616 | 4914 | 0 | $0.0050 |
| Detail E6 survey fixes | plan | 45379 | 373408 | 5861 | 0 | $0.0060 |
| Audit E6 phase spec | plan | 25655 | 106448 | 4376 | 0 | $0.0035 |
| User test B: opening-scene/soft-body-keeps-its-loop | user-tester | 18170 | 497248 | 4171 | 0 | $0.0037 |
| User test A: opening-scene/two-cloth-patches-hang | user-tester | 9740 | 201712 | 1717 | 0 | $0.0017 |
| User test B: opening-scene/two-cloth-patches-hang | user-tester | 4421 | 71748 | 946 | 0 | $0.0008 |
| User test merge: plan-a | user-report-merger | 18949 | 51024 | 2301 | 0 | $0.0022 |
| Detail A5 UT remediation | plan | 77975 | 1413252 | 17687 | 0 | $0.0145 |
| Review phase D3r3 diff | phase-implementation-reviewer | 24180 | 102864 | 2490 | 0 | $0.0028 |
| Review and advance D3r3 | plan | 79656 | 887012 | 14511 | 0 | $0.0124 |
| Review D3r3 invariants | plan | 22265 | 101328 | 3037 | 0 | $0.0028 |
| Review C2r3 implementation | phase-implementation-reviewer | 39431 | 109008 | 2877 | 0 | $0.0040 |
| Audit A5 phase spec | plan | 32316 | 115152 | 7011 | 0 | $0.0049 |
| Review and advance C2r3 | plan | 41137 | 457096 | 3585 | 0 | $0.0050 |
| Review C2r3 diff invariants | plan | 35328 | 98384 | 2609 | 0 | $0.0036 |
| Audit re-detailed D3 phase | plan | 52278 | 141264 | 7759 | 0 | $0.0067 |
| Implement phase A5 | phase-implementer | 45860 | 1394400 | 8577 | 0 | $0.0090 |
| Detail B3r and C2r4 resolutions | plan | 67801 | 597256 | 13030 | 0 | $0.0105 |
| Detail resolution phases D3 | plan | 62550 | 426528 | 9947 | 0 | $0.0087 |
| Review A5 implementation | phase-implementation-reviewer | 30964 | 304928 | 4235 | 0 | $0.0043 |
| Audit B3r and C2r4 phases | plan | 81526 | 420768 | 8190 | 0 | $0.0094 |
| Audit E6r and D3r4 phases | plan | 29047 | 127440 | 4318 | 0 | $0.0038 |
| Review and advance A5 | plan | 41152 | 396436 | 3502 | 0 | $0.0049 |
| Review A5 invariants | plan | 30414 | 112336 | 3078 | 0 | $0.0034 |
| Implement phase E6r | phase-implementer | 23094 | 662592 | 4054 | 0 | $0.0044 |
| Implement phase D3r4 | phase-implementer | 31236 | 967800 | 6367 | 0 | $0.0064 |
| Investigate plan-a plan-d A5 overlap | conflict-investigator | 26684 | 148920 | 4370 | 0 | $0.0037 |
| Investigate plan-a plan-e A5 overlap | conflict-investigator | 24606 | 229268 | 3065 | 0 | $0.0033 |
| Implement phase B3r | phase-implementer | 35040 | 679384 | 5611 | 0 | $0.0058 |
| Implement phase C2r4 | phase-implementer | 35398 | 1026412 | 6397 | 0 | $0.0068 |
| Investigate plan-a plan-c A5 overlap | conflict-investigator | 28404 | 202784 | 3860 | 0 | $0.0037 |
| Investigate plan-b plan-d serializer overlap | conflict-investigator | 28169 | 143800 | 3412 | 0 | $0.0035 |
| Review E6r one-line comment | phase-implementation-reviewer | 12266 | 83664 | 1961 | 0 | $0.0017 |
| Review B3r docs diff | phase-implementation-reviewer | 20891 | 108240 | 4347 | 0 | $0.0032 |
| Review D3r4 amendments | phase-implementation-reviewer | 36981 | 111952 | 2288 | 0 | $0.0036 |
| Review C2r4 planning diff | phase-implementation-reviewer | 32751 | 119632 | 3698 | 0 | $0.0038 |
| Review and advance D3r4 | plan | 64614 | 930252 | 5306 | 0 | $0.0082 |
| Review and advance B3r | plan | 29602 | 380296 | 2694 | 0 | $0.0038 |
| Review and advance E6r | plan | 51258 | 918836 | 6611 | 0 | $0.0077 |
| Review and advance C2r4 | plan | 74815 | 899032 | 14150 | 0 | $0.0120 |
| Review B3r docs invariants | plan | 20367 | 96848 | 2594 | 0 | $0.0025 |
| Audit D3 phase spec | plan | 54999 | 147792 | 5806 | 0 | $0.0062 |
| Audit E6 phase spec | plan | 27020 | 281632 | 6245 | 0 | $0.0046 |
| Survey bodies module area | plan | 25009 | 127544 | 4709 | 0 | $0.0037 |
| Survey collision solver area | plan | 33611 | 254856 | 9366 | 0 | $0.0061 |
| Survey step order integration | plan | 31741 | 130488 | 6303 | 0 | $0.0047 |
| Survey tests and docs area | plan | 18796 | 105924 | 10869 | 0 | $0.0053 |
| Audit C2 phase spec | plan | 32998 | 130768 | 7940 | 0 | $0.0054 |
| Implement phase E6 | phase-implementer | 16620 | 358152 | 3294 | 0 | $0.0030 |
| Detail B3r2 and D3r5 resolutions | plan | 73932 | 691452 | 12255 | 0 | $0.0108 |
| Review E6 wording fixes | phase-implementation-reviewer | 11881 | 99280 | 2115 | 0 | $0.0018 |
| Implement phase C2 | phase-implementer | 56774 | 2437932 | 15041 | 0 | $0.0141 |
| Cross-check all survey findings | plan | 23621 | 224660 | 5746 | 0 | $0.0041 |
| Review and advance E6 | plan | 28311 | 337556 | 2924 | 0 | $0.0037 |
| Review E6 wording diff | plan | 22235 | 92368 | 2419 | 0 | $0.0026 |
| Audit B3r2 phase spec | plan | 26403 | 109520 | 5819 | 0 | $0.0041 |
| Audit D3r5 phase spec | plan | 32871 | 124880 | 5279 | 0 | $0.0044 |
| Write plan-e user stories | plan | 23082 | 163348 | 4372 | 0 | $0.0035 |
| Implement phase B3r2 | phase-implementer | 27191 | 409096 | 3158 | 0 | $0.0038 |
| Implement phase D3r5 | phase-implementer | 34841 | 626776 | 5328 | 0 | $0.0056 |
| Investigate plan-c plan-d C2 overlap | conflict-investigator | 31584 | 116932 | 2574 | 0 | $0.0033 |
| Investigate plan-c plan-b C2 overlap | conflict-investigator | 31392 | 148280 | 2018 | 0 | $0.0032 |
| Review B3r2 docs change | phase-implementation-reviewer | 18849 | 89296 | 2699 | 0 | $0.0024 |
| Review D3r5 plan amendment | phase-implementation-reviewer | 31552 | 114640 | 4156 | 0 | $0.0039 |
| Review phase C2 implementation | phase-implementation-reviewer | 38584 | 130640 | 4569 | 0 | $0.0046 |
| Review and advance B3r2 | plan | 34023 | 274348 | 2900 | 0 | $0.0039 |
| Review B3r2 doc diff | plan | 13106 | 94928 | 3669 | 0 | $0.0024 |
| Review and advance D3r5 | plan | 50800 | 570492 | 5638 | 0 | $0.0067 |
| Review and advance C2 | plan | 85593 | 921700 | 17965 | 0 | $0.0141 |
| Review C2 invariants | plan | 79219 | 91984 | 4576 | 0 | $0.0073 |
| Audit D3 phase detail | plan | 47665 | 147536 | 6355 | 0 | $0.0059 |
| Map C3 seams | plan | 30864 | 118724 | 6623 | 0 | $0.0047 |
| User test A: controls/pause-and-resume-with-visible-state | user-tester | 8975 | 252492 | 2019 | 0 | $0.0018 |
| User test B: controls/pause-and-resume-with-visible-state | user-tester | 12795 | 292672 | 1891 | 0 | $0.0021 |
| User test A: layout/panel-holds-at-phone-width | user-tester | 6054 | 119968 | 2072 | 0 | $0.0014 |
| Detail B4 remediation | plan | 85220 | 1146444 | 29261 | 0 | $0.0185 |
| User test B: layout/panel-holds-at-phone-width | user-tester | 6388 | 106412 | 2352 | 0 | $0.0015 |
| Audit C3 spec | plan | 34137 | 74332 | 6799 | 0 | $0.0049 |
| User test A: live-counters/check-the-live-readout | user-tester | 7640 | 196592 | 1933 | 0 | $0.0016 |
| User test B: live-counters/check-the-live-readout | user-tester | 5406 | 119456 | 1469 | 0 | $0.0011 |
| User test A: presentation/finished-presentation-at-both-widths | user-tester | 7996 | 177532 | 2470 | 0 | $0.0018 |
| User test B: presentation/finished-presentation-at-both-widths | user-tester | 10298 | 185212 | 3061 | 0 | $0.0022 |
| Detail C2r5 and D3r6 resolutions | plan | 78015 | 951780 | 12827 | 0 | $0.0119 |
| User test merge: plan-e | user-report-merger | 13542 | 59472 | 2377 | 0 | $0.0019 |
| Audit C2r5 resolution phase | plan | 53201 | 319648 | 6126 | 0 | $0.0065 |
| Audit D3r6 resolution phase | plan | 31736 | 125904 | 6701 | 0 | $0.0048 |
| Detail E7 UT remediation | plan | 39130 | 371872 | 9227 | 0 | $0.0067 |
| Audit B4 phase spec | plan | 59721 | 395424 | 8882 | 0 | $0.0081 |
| Audit E7 phase spec | plan | 31201 | 100560 | 8034 | 0 | $0.0052 |
| Implement phase C2r5 | phase-implementer | 17938 | 466020 | 4263 | 0 | $0.0037 |
| Implement phase D3r6 | phase-implementer | 42934 | 670040 | 7539 | 0 | $0.0070 |
| Investigate plan-c plan-b C3 overlap | conflict-investigator | 24314 | 135224 | 2262 | 0 | $0.0028 |
| Investigate plan-c plan-d C3 overlap | conflict-investigator | 33161 | 153912 | 2750 | 0 | $0.0036 |
| Implement phase E7 | phase-implementer | 28423 | 863888 | 9096 | 0 | $0.0069 |
| Implement phase B4 | phase-implementer | 65662 | 2665284 | 19154 | 0 | $0.0166 |
| Review C2r5 phase | phase-implementation-reviewer | 24148 | 98000 | 3861 | 0 | $0.0032 |
| Review D3r6 detail amendment | phase-implementation-reviewer | 32496 | 123088 | 3997 | 0 | $0.0039 |
| Review and advance C2r5 | plan | 95923 | 768088 | 5085 | 0 | $0.0100 |
| Review and advance D3r6 | plan | 52175 | 746584 | 5337 | 0 | $0.0070 |
| Review E7 phone proof | phase-implementation-reviewer | 19369 | 101200 | 3163 | 0 | $0.0027 |
| Audit C3 phase spec | plan | 40858 | 132304 | 7487 | 0 | $0.0057 |
| Audit D3 phase spec | plan | 37567 | 137424 | 7245 | 0 | $0.0054 |
| Review and advance E7 | plan | 25291 | 377492 | 2557 | 0 | $0.0034 |
| Review B4 contact geometry | phase-implementation-reviewer | 37665 | 138704 | 3424 | 0 | $0.0041 |
| Release plan-e | release | 53363 | 1700992 | 8217 | 0 | $0.0100 |
| Review and advance B4 | plan | 57426 | 608508 | 4145 | 0 | $0.0067 |
| Review B4 invariants | plan | 31890 | 135632 | 3900 | 0 | $0.0039 |
| Detail C3r and D3r7 resolutions | plan | 68486 | 880996 | 11320 | 0 | $0.0105 |
| Audit C3r and D3r7 specs | plan | 49376 | 262072 | 5204 | 0 | $0.0058 |
| Write plan-b user story suite | plan | 17994 | 109356 | 2902 | 0 | $0.0025 |
| Implement phase C3r | phase-implementer | 48645 | 921232 | 5854 | 0 | $0.0073 |
| Investigate plan-c plan-d C3 overlap | conflict-investigator | 40283 | 268832 | 2789 | 0 | $0.0043 |
| Implement phase D3r7 | phase-implementer | 47081 | 738776 | 6390 | 0 | $0.0070 |
| User test A: opening-scene/circles-fall-and-rest | user-tester | 16711 | 368540 | 2619 | 0 | $0.0028 |
| User test B: opening-scene/circles-fall-and-rest | user-tester | 17653 | 369308 | 3482 | 0 | $0.0032 |
| Review D3r7 detail amendment | phase-implementation-reviewer | 32070 | 121040 | 2811 | 0 | $0.0035 |
| Review C3r detail amendment | phase-implementation-reviewer | 30596 | 122960 | 4907 | 0 | $0.0041 |
| Review and advance D3r7 | plan | 55538 | 517384 | 4720 | 0 | $0.0066 |
| User test A: opening-scene/counters-advance | user-tester | 13729 | 326696 | 2276 | 0 | $0.0024 |
| Review and advance C3r | plan | 53957 | 514696 | 4320 | 0 | $0.0063 |
| Scout D3 seams | plan | 34878 | 82128 | 4392 | 0 | $0.0041 |
| User test B: opening-scene/counters-advance | user-tester | 4599 | 101548 | 886 | 0 | $0.0008 |
| User test A: opening-scene/opening-scene-on-a-phone | user-tester | 9059 | 179196 | 2286 | 0 | $0.0018 |
| Audit C3 phase detail | plan | 31645 | 122320 | 5736 | 0 | $0.0045 |
| Audit D3 phase spec | plan | 58020 | 150352 | 7810 | 0 | $0.0071 |
| User test B: opening-scene/opening-scene-on-a-phone | user-tester | 9706 | 182780 | 2756 | 0 | $0.0020 |
| Implement phase C3 | phase-implementer | 68765 | 3842016 | 19501 | 0 | $0.0193 |
| Implement phase D3 | phase-implementer | 66259 | 2407156 | 13054 | 0 | $0.0140 |
| User test merge: plan-b | user-report-merger | 15428 | 51664 | 2223 | 0 | $0.0020 |
| Detail B5 remediation | plan | 66682 | 1086260 | 13987 | 0 | $0.0117 |
| Review D3 implementation | phase-implementation-reviewer | 38195 | 141648 | 4800 | 0 | $0.0046 |
| Audit B5 phase spec | plan | 43545 | 218424 | 7815 | 0 | $0.0062 |
| Review and advance D3 | plan | 54917 | 422432 | 5087 | 0 | $0.0065 |
| Review D3 invariants | plan | 30651 | 127568 | 5353 | 0 | $0.0043 |
| Survey scenarios+events area | plan | 24878 | 134328 | 6184 | 0 | $0.0042 |
| Survey serialization seam area | plan | 22887 | 207892 | 5070 | 0 | $0.0038 |
| Survey tests and docs area | plan | 26542 | 229268 | 8357 | 0 | $0.0052 |
| Survey panel wiring area | plan | 13372 | 89540 | 5251 | 0 | $0.0030 |
| Review C3 implementation | phase-implementation-reviewer | 36401 | 138192 | 4821 | 0 | $0.0045 |
| Implement phase B5 | phase-implementer | 46065 | 1250552 | 7197 | 0 | $0.0082 |
| Investigate plan-c plan-b B5 overlap | conflict-investigator | 37532 | 113348 | 2457 | 0 | $0.0037 |
| Review and advance C3 | plan | 29925 | 337044 | 3654 | 0 | $0.0040 |
| Review C3 invariants | plan | 34472 | 129104 | 4671 | 0 | $0.0043 |
| Cross-check survey findings | plan | 30856 | 294920 | 9163 | 0 | $0.0060 |
| Review phase B5 diff | phase-implementation-reviewer | 30447 | 118864 | 2900 | 0 | $0.0034 |
| Review and advance B5 | plan | 47296 | 334508 | 3696 | 0 | $0.0053 |
| Survey interaction and events | plan | 37556 | 312584 | 6831 | 0 | $0.0056 |
| Survey render and world seams | plan | 24600 | 110148 | 6347 | 0 | $0.0042 |
| Survey panel app and input | plan | 22440 | 134840 | 7482 | 0 | $0.0045 |
| Survey tests and docs | plan | 34405 | 233876 | 7721 | 0 | $0.0056 |
| Review B5 diff invariants | plan | 32019 | 117456 | 3531 | 0 | $0.0037 |
| Detail D4 remediation | plan | 68235 | 581896 | 14407 | 0 | $0.0110 |
| Cross-check survey findings | plan | 38224 | 353904 | 7337 | 0 | $0.0060 |
| Audit D4 phase spec | plan | 40651 | 135376 | 6287 | 0 | $0.0053 |
| Implement phase D4 | phase-implementer | 63446 | 1753288 | 11175 | 0 | $0.0119 |
| Detail C4 survey remediation | plan | 60089 | 425760 | 10278 | 0 | $0.0087 |
| Review phase D4 implementation | phase-implementation-reviewer | 38289 | 128848 | 3510 | 0 | $0.0042 |
| Review and advance D4 | plan | 43997 | 370080 | 2983 | 0 | $0.0049 |
| Audit C4 phase spec | plan | 36162 | 123984 | 6139 | 0 | $0.0049 |
| Implement phase C4 | phase-implementer | 70769 | 3291188 | 14319 | 0 | $0.0165 |
| Investigate plan-c plan-d keyboard guard | conflict-investigator | 27909 | 179628 | 3396 | 0 | $0.0035 |
| Write plan-d user stories | plan | 31029 | 200200 | 6631 | 0 | $0.0049 |
| User test A: presets/reset-reproduces-the-selected-preset | user-tester | 26690 | 781172 | 3024 | 0 | $0.0045 |
| User test B: presets/reset-reproduces-the-selected-preset | user-tester | 27297 | 941740 | 5328 | 0 | $0.0057 |
| User test A: presets/run-each-preset | user-tester | 23356 | 578888 | 3506 | 0 | $0.0040 |
| User test B: presets/run-each-preset | user-tester | 33888 | 1251684 | 4886 | 0 | $0.0066 |
| User test A: readout/counters-move-with-the-simulation | user-tester | 10835 | 334480 | 1970 | 0 | $0.0021 |
| User test B: readout/counters-move-with-the-simulation | user-tester | 14227 | 431608 | 2317 | 0 | $0.0027 |
| User test A: saving-and-loading/export-and-import-a-scenario | user-tester | 8561 | 149908 | 1229 | 0 | $0.0013 |
| User test B: saving-and-loading/export-and-import-a-scenario | user-tester | 19733 | 544468 | 2675 | 0 | $0.0034 |
| User test A: saving-and-loading/save-and-load-a-slot | user-tester | 16507 | 525884 | 3099 | 0 | $0.0033 |
| User test B: saving-and-loading/save-and-load-a-slot | user-tester | 34671 | 1025744 | 3241 | 0 | $0.0056 |
| User test merge: plan-d | user-report-merger | 20730 | 53712 | 2656 | 0 | $0.0025 |
| Detail D5 remediation | plan | 75816 | 1296436 | 22603 | 0 | $0.0158 |
| Review phase C4 diff | phase-implementation-reviewer | 35424 | 128464 | 4443 | 0 | $0.0043 |
| Audit D5 phase spec | plan | 74248 | 544008 | 9809 | 0 | $0.0097 |
| Review and advance C4 | plan | 23448 | 241964 | 2648 | 0 | $0.0031 |
| Write plan-c user test suite | plan | 29482 | 191124 | 5464 | 0 | $0.0044 |
| Implement phase D5 | phase-implementer | 80490 | 3122952 | 16824 | 0 | $0.0178 |
| User test A: counters/watch-the-counters-move | user-tester | 7506 | 144404 | 1335 | 0 | $0.0013 |
| User test B: counters/watch-the-counters-move | user-tester | 10387 | 171016 | 1157 | 0 | $0.0015 |
| User test A: dragging/drag-a-body | user-tester | 21754 | 477060 | 4196 | 0 | $0.0039 |
| User test B: dragging/drag-a-body | user-tester | 17041 | 316864 | 3497 | 0 | $0.0031 |
| Review D5 implementation | phase-implementation-reviewer | 40828 | 132432 | 4203 | 0 | $0.0046 |
| User test A: keyboard/pause-and-single-step | user-tester | 14246 | 383120 | 2285 | 0 | $0.0026 |
| User test B: keyboard/pause-and-single-step | user-tester | 15131 | 335668 | 1933 | 0 | $0.0024 |
| Review and advance D5 | plan | 42438 | 436500 | 3166 | 0 | $0.0050 |
| Review D5 invariants | plan | 35776 | 123344 | 3882 | 0 | $0.0041 |
| User test A: tools/add-a-body | user-tester | 12242 | 217840 | 1747 | 0 | $0.0019 |
| User test B: tools/add-a-body | user-tester | 9099 | 131616 | 1381 | 0 | $0.0014 |
| User test A: tools/erase-the-added-body | user-tester | 13061 | 261592 | 1756 | 0 | $0.0021 |
| User test B: tools/erase-the-added-body | user-tester | 16724 | 305484 | 2421 | 0 | $0.0026 |
| Release plan-d | release | 113572 | 6593836 | 27034 | 0 | $0.0306 |
| User test A: trails/toggle-trails | user-tester | 67077 | 3015620 | 14571 | 0 | $0.0158 |
| User test B: trails/toggle-trails | user-tester | 61805 | 1459220 | 14012 | 0 | $0.0121 |
| User test merge: plan-c | user-report-merger | 15360 | 60880 | 3021 | 0 | $0.0023 |
| Detail C5 UT remediation | plan | 77939 | 1066956 | 17623 | 0 | $0.0138 |
| Map C5 seams | plan | 22244 | 86608 | 3719 | 0 | $0.0030 |
| Audit C5 phase spec | plan | 66963 | 407840 | 10786 | 0 | $0.0093 |
| Implement phase C5 | phase-implementer | 70864 | 2913580 | 13260 | 0 | $0.0154 |
| Review C5 phase diff | phase-implementation-reviewer | 37450 | 126928 | 4690 | 0 | $0.0045 |
| Review and advance C5 | plan | 19927 | 184376 | 2419 | 0 | $0.0026 |
| Review C5 diff invariants | plan | 24645 | 102480 | 2992 | 0 | $0.0030 |
| Release plan-c | release | 95707 | 3657688 | 19788 | 0 | $0.0209 |
| Release plan-b | release | 95353 | 3597528 | 15511 | 0 | $0.0193 |
| Audit merged docs vs code | release | 48941 | 430460 | 5541 | 0 | $0.0062 |
| Release plan-a | release | 91644 | 4947572 | 19040 | 0 | $0.0230 |
| Release hotfix | release | 76563 | 1545544 | 7431 | 0 | $0.0111 |
| Four logo candidates | release | 41372 | 708612 | 13277 | 0 | $0.0090 |
| Audit existing docs vs source | release | 60791 | 483708 | 10127 | 0 | $0.0088 |
| Fix docs, simulation page, diagram | release | 59776 | 1107252 | 10741 | 0 | $0.0102 |
| Rewrite root README | release | 58945 | 1178524 | 9465 | 0 | $0.0098 |

The summary covers this half's plans, releases, coordinator and documentation hotfix.

Cost uses the four configured rates of the run's model. Uncached write includes reasoning. Those rates are the configured off-peak rates. A peak-hour run costs twice them.
