# Scores

Only the first eight ids count, unless it says otherwise. Each cell is "mean (95% interval)", in percent: each life's own rate first, then the mean over lives. The intervals are Student's t and are not cut off, so some go below 0 or above 100. "—" means there are no such questions, or the system was not run or graded that way.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| all | — | — | — | — | 87.8 (85.2 to 90.5) | 67.8 (51.2 to 84.4) |
| all-ops | — | — | — | — | 95.5 (92.8 to 98.1) | 0.0 (0.0 to 0.0) |
| bm25 | 54.4 (45.0 to 63.9) | 22.8 (17.0 to 28.7) | 47.4 (26.3 to 68.4) | 42.6 (32.4 to 52.9) | 61.5 (53.9 to 69.0) | 40.8 (20.6 to 61.1) |
| bm25-kinds | 57.8 (47.2 to 68.5) | 17.4 (10.2 to 24.7) | 0.0 (0.0 to 0.0) | 44.6 (35.0 to 54.2) | — | — |
| bm25-ops | 54.4 (44.6 to 64.3) | 23.8 (17.5 to 30.1) | 0.0 (0.0 to 0.0) | 42.6 (32.4 to 52.9) | 66.3 (58.5 to 74.2) | 0.0 (0.0 to 0.0) |
| bm25-recency | 34.3 (25.8 to 42.9) | 26.8 (20.8 to 32.7) | 0.0 (0.0 to 0.0) | 26.0 (17.6 to 34.3) | 52.8 (47.2 to 58.3) | 0.0 (0.0 to 0.0) |
| dense-ops | 77.9 (72.0 to 83.9) | 16.3 (10.6 to 22.0) | 0.0 (0.0 to 0.0) | 67.2 (59.1 to 75.2) | 82.3 (77.5 to 87.1) | 0.0 (0.0 to 0.0) |
| evidence | — | — | — | — | 97.6 (95.8 to 99.3) | 0.0 (0.0 to 0.0) |
| hybrid-ops | 73.5 (65.8 to 81.3) | 15.4 (10.7 to 20.1) | 0.0 (0.0 to 0.0) | 63.2 (55.6 to 70.9) | 79.5 (73.7 to 85.3) | 0.0 (0.0 to 0.0) |
| none | — | — | — | — | 29.2 (29.2 to 29.2) | 0.0 (0.0 to 0.0) |
| oracle | 100.0 (100.0 to 100.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 94.6 (90.9 to 98.3) | — | — |
| random | 5.4 (2.4 to 8.4) | 10.0 (5.8 to 14.2) | 1.7 (-2.0 to 5.3) | 2.0 (-0.5 to 4.4) | 31.6 (29.5 to 33.7) | 1.7 (-2.0 to 5.3) |
| recent | 6.4 (3.0 to 9.7) | 4.9 (1.4 to 8.4) | 4.2 (-5.0 to 13.3) | 2.9 (0.4 to 5.5) | 33.0 (30.6 to 35.4) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0 | 53.9 (47.6 to 60.3) | 16.9 (9.5 to 24.2) | 0.0 (0.0 to 0.0) | 42.2 (34.4 to 49.9) | 66.3 (61.6 to 71.0) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0-hybrid | 5.4 (2.4 to 8.4) | 2.0 (0.1 to 3.9) | 0.0 (0.0 to 0.0) | 5.4 (2.4 to 8.4) | 32.3 (29.7 to 34.8) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0-recall | 1.5 (-0.2 to 3.2) | 0.5 (-0.6 to 1.7) | 0.0 (0.0 to 0.0) | 1.5 (-0.2 to 3.2) | 29.9 (28.8 to 30.9) | 0.0 (0.0 to 0.0) |
| whale-memory-0.47.0 | 60.8 (52.9 to 68.6) | 13.4 (8.1 to 18.7) | 0.0 (0.0 to 0.0) | 48.0 (37.7 to 58.3) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| all | — | — | 66.7 (66.7 to 66.7) | 96.7 (91.7 to 101.6) |
| all-ops | — | — | 100.0 (100.0 to 100.0) | 98.3 (94.7 to 102.0) |
| bm25 | 47.4 (26.3 to 68.4) | 25.0 (-3.7 to 53.7) | 25.0 (6.7 to 43.3) | 93.3 (87.1 to 99.6) |
| bm25-kinds | 47.4 (26.3 to 68.4) | 16.7 (-8.1 to 41.4) | — | — |
| bm25-ops | 47.4 (26.3 to 68.4) | 16.7 (-8.1 to 41.4) | 41.7 (21.2 to 62.1) | 93.3 (87.1 to 99.6) |
| bm25-recency | 36.0 (21.3 to 50.7) | 58.3 (25.6 to 91.1) | 41.7 (15.9 to 67.4) | 95.0 (89.3 to 100.7) |
| dense-ops | 73.9 (57.3 to 90.5) | 33.3 (2.0 to 64.6) | 72.2 (60.0 to 84.4) | 93.3 (85.1 to 101.6) |
| evidence | — | — | 91.7 (82.1 to 101.2) | 100.0 (100.0 to 100.0) |
| hybrid-ops | 63.6 (47.1 to 80.1) | 58.3 (25.6 to 91.1) | 69.4 (48.3 to 90.5) | 95.0 (89.3 to 100.7) |
| none | — | — | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) |
| oracle | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) | — | — |
| random | 11.4 (-0.9 to 23.7) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) |
| recent | 4.2 (-5.0 to 13.3) | 16.7 (-8.1 to 41.4) | 5.6 (-2.7 to 13.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0 | 37.4 (14.8 to 59.9) | 25.0 (-3.7 to 53.7) | 47.2 (28.2 to 66.3) | 96.7 (91.7 to 101.6) |
| whale-memory-0.46.0-hybrid | 9.0 (-1.9 to 20.0) | 0.0 (0.0 to 0.0) | 11.1 (0.7 to 21.5) | 98.3 (94.7 to 102.0) |
| whale-memory-0.46.0-recall | 4.2 (-5.0 to 13.3) | 0.0 (0.0 to 0.0) | 5.6 (-2.7 to 13.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.47.0 | 37.4 (14.8 to 59.9) | 25.0 (-3.7 to 53.7) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | — | — | — | — | — | — | — | — |
| all-ops | — | — | — | — | — | — | — | — |
| bm25 | 63.9 (49.7 to 78.0) | 44.4 (25.6 to 63.2) | 4.2 (-5.0 to 13.3) | 54.2 (32.9 to 75.4) | 80.6 (66.4 to 94.7) | 61.1 (43.4 to 78.8) | 58.3 (25.6 to 91.1) | — |
| bm25-kinds | 66.7 (51.0 to 82.3) | 47.2 (28.2 to 66.3) | 4.2 (-5.0 to 13.3) | 58.3 (35.5 to 81.1) | 80.6 (66.4 to 94.7) | 72.2 (57.0 to 87.4) | 58.3 (25.6 to 91.1) | — |
| bm25-ops | 63.9 (49.7 to 78.0) | 44.4 (25.6 to 63.2) | 4.2 (-5.0 to 13.3) | 54.2 (32.9 to 75.4) | 80.6 (66.4 to 94.7) | 61.1 (43.4 to 78.8) | 58.3 (25.6 to 91.1) | — |
| bm25-recency | 19.4 (2.7 to 36.2) | 69.4 (48.3 to 90.5) | 0.0 (0.0 to 0.0) | 41.7 (15.1 to 68.2) | 36.1 (15.0 to 57.2) | 30.6 (13.8 to 47.3) | 33.3 (2.0 to 64.6) | — |
| dense-ops | 88.9 (78.5 to 99.3) | 63.9 (44.8 to 83.0) | 25.0 (3.6 to 46.4) | 83.3 (67.7 to 99.0) | 86.1 (72.0 to 100.3) | 97.2 (91.1 to 103.3) | 100.0 (100.0 to 100.0) | — |
| evidence | — | — | — | — | — | — | — | — |
| hybrid-ops | 88.9 (78.5 to 99.3) | 69.4 (52.7 to 86.2) | 4.2 (-5.0 to 13.3) | 75.0 (53.6 to 96.4) | 86.1 (72.0 to 100.3) | 88.9 (78.5 to 99.3) | 91.7 (73.3 to 110.0) | — |
| none | — | — | — | — | — | — | — | — |
| oracle | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | — |
| random | 11.1 (0.7 to 21.5) | 8.3 (-1.2 to 17.9) | 0.0 (0.0 to 0.0) | 8.3 (-4.0 to 20.7) | 2.8 (-3.3 to 8.9) | 2.8 (-3.3 to 8.9) | 0.0 (0.0 to 0.0) | — |
| recent | 0.0 (0.0 to 0.0) | 25.0 (6.7 to 43.3) | 0.0 (0.0 to 0.0) | 12.5 (-1.9 to 26.9) | 0.0 (0.0 to 0.0) | 2.8 (-3.3 to 8.9) | 0.0 (0.0 to 0.0) | — |
| whale-memory-0.46.0 | 75.0 (59.0 to 91.0) | 38.9 (21.2 to 56.6) | 8.3 (-4.0 to 20.7) | 50.0 (30.8 to 69.2) | 77.8 (61.3 to 94.3) | 55.6 (39.1 to 72.0) | 58.3 (25.6 to 91.1) | — |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 2.8 (-3.3 to 8.9) | 0.0 (0.0 to 0.0) | 12.5 (-1.9 to 26.9) | 5.6 (-2.7 to 13.8) | 5.6 (-6.7 to 17.8) | 25.0 (-3.7 to 53.7) | — |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 8.3 (-4.0 to 20.7) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 8.3 (-10.0 to 26.7) | — |
| whale-memory-0.47.0 | 80.6 (66.4 to 94.7) | 47.2 (24.3 to 70.2) | 8.3 (-4.0 to 20.7) | 62.5 (42.8 to 82.2) | 80.6 (63.8 to 97.3) | 66.7 (48.6 to 84.7) | 66.7 (35.4 to 98.0) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 94.4 (82.2 to 106.7) | 100.0 (100.0 to 100.0) | 75.0 (53.6 to 96.4) | 95.8 (89.7 to 102.0) | 97.2 (91.1 to 103.3) | 100.0 (100.0 to 100.0) | 33.3 (33.3 to 33.3) | 100.0 (100.0 to 100.0) |
| all-ops | 97.2 (91.1 to 103.3) | 100.0 (100.0 to 100.0) | 66.7 (41.9 to 91.4) | 97.9 (93.3 to 102.5) | 97.2 (91.1 to 103.3) | 100.0 (100.0 to 100.0) | 94.4 (86.2 to 102.7) | 100.0 (100.0 to 100.0) |
| bm25 | 69.4 (52.7 to 86.2) | 44.4 (25.6 to 63.2) | 4.2 (-5.0 to 13.3) | 75.0 (61.5 to 88.5) | 80.6 (66.4 to 94.7) | 55.6 (34.7 to 76.4) | 44.4 (30.6 to 58.2) | 94.4 (86.2 to 102.7) |
| bm25-kinds | — | — | — | — | — | — | — | — |
| bm25-ops | 69.4 (52.7 to 86.2) | 44.4 (25.6 to 63.2) | 4.2 (-5.0 to 13.3) | 75.0 (61.5 to 88.5) | 80.6 (66.4 to 94.7) | 55.6 (34.7 to 76.4) | 83.3 (69.1 to 97.6) | 94.4 (86.2 to 102.7) |
| bm25-recency | 22.2 (5.7 to 38.7) | 69.4 (48.3 to 90.5) | 0.0 (0.0 to 0.0) | 66.7 (54.3 to 79.0) | 38.9 (15.3 to 62.5) | 27.8 (12.6 to 43.0) | 80.6 (69.6 to 91.5) | 94.4 (86.2 to 102.7) |
| dense-ops | 88.9 (78.5 to 99.3) | 61.1 (39.3 to 82.9) | 29.2 (7.9 to 50.4) | 87.5 (74.8 to 100.2) | 86.1 (72.0 to 100.3) | 94.4 (86.2 to 102.7) | 97.2 (91.1 to 103.3) | 94.4 (86.2 to 102.7) |
| evidence | 97.2 (91.1 to 103.3) | 100.0 (100.0 to 100.0) | 91.7 (79.3 to 104.0) | 91.7 (83.8 to 99.5) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| hybrid-ops | 91.7 (82.1 to 101.2) | 69.4 (55.3 to 83.6) | 4.2 (-5.0 to 13.3) | 83.3 (71.0 to 95.7) | 86.1 (72.0 to 100.3) | 86.1 (75.2 to 97.0) | 94.4 (86.2 to 102.7) | 94.4 (86.2 to 102.7) |
| none | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| oracle | — | — | — | — | — | — | — | — |
| random | 11.1 (0.7 to 21.5) | 5.6 (-2.7 to 13.8) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 2.8 (-3.3 to 8.9) | 2.8 (-3.3 to 8.9) | 63.9 (57.8 to 70.0) | 100.0 (100.0 to 100.0) |
| recent | 0.0 (0.0 to 0.0) | 22.2 (3.4 to 41.0) | 0.0 (0.0 to 0.0) | 54.2 (48.0 to 60.3) | 0.0 (0.0 to 0.0) | 2.8 (-3.3 to 8.9) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0 | 66.7 (51.0 to 82.3) | 38.9 (21.2 to 56.6) | 8.3 (-4.0 to 20.7) | 79.2 (67.8 to 90.6) | 80.6 (63.8 to 97.3) | 55.6 (39.1 to 72.0) | 83.3 (72.3 to 94.4) | 94.4 (86.2 to 102.7) |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 2.8 (-3.3 to 8.9) | 0.0 (0.0 to 0.0) | 54.2 (48.0 to 60.3) | 5.6 (-2.7 to 13.8) | 5.6 (-6.7 to 17.8) | 75.0 (65.4 to 84.6) | 97.2 (91.1 to 103.3) |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 52.1 (47.5 to 56.7) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 69.4 (63.3 to 75.6) | 100.0 (100.0 to 100.0) |
| whale-memory-0.47.0 | — | — | — | — | — | — | — | — |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| all | — | — | — | — | 88.9 (85.3 to 92.5) | 67.8 (38.0 to 97.6) |
| all-ops | — | — | — | — | 96.5 (93.2 to 99.8) | 0.0 (0.0 to 0.0) |
| bm25 | 66.7 (59.2 to 74.1) | 20.0 (7.8 to 32.2) | 42.8 (19.0 to 66.5) | 55.9 (48.3 to 63.4) | 70.8 (66.0 to 75.6) | 33.9 (7.2 to 60.6) |
| bm25-kinds | 71.6 (62.5 to 80.7) | 12.1 (-1.1 to 25.4) | 0.0 (0.0 to 0.0) | 56.9 (50.5 to 63.2) | — | — |
| bm25-ops | 66.7 (56.6 to 76.7) | 20.0 (7.2 to 32.8) | 0.0 (0.0 to 0.0) | 55.9 (48.3 to 63.4) | 75.0 (68.8 to 81.2) | 0.0 (0.0 to 0.0) |
| bm25-recency | 45.1 (35.0 to 55.2) | 26.8 (18.7 to 35.0) | 0.0 (0.0 to 0.0) | 37.3 (28.8 to 45.7) | 60.4 (55.8 to 65.0) | 0.0 (0.0 to 0.0) |
| dense-ops | 84.3 (81.1 to 87.5) | 11.9 (8.0 to 15.8) | 0.0 (0.0 to 0.0) | 74.5 (68.1 to 80.9) | 87.5 (87.5 to 87.5) | 0.0 (0.0 to 0.0) |
| evidence | — | — | — | — | 97.9 (94.3 to 101.6) | 0.0 (0.0 to 0.0) |
| hybrid-ops | 80.4 (74.0 to 86.8) | 11.9 (5.0 to 18.9) | 0.0 (0.0 to 0.0) | 72.5 (65.1 to 80.0) | 84.0 (79.7 to 88.3) | 0.0 (0.0 to 0.0) |
| none | — | — | — | — | 29.2 (29.2 to 29.2) | 0.0 (0.0 to 0.0) |
| oracle | 100.0 (100.0 to 100.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 97.1 (91.9 to 102.2) | — | — |
| random | 6.9 (2.2 to 11.5) | 10.0 (3.3 to 16.7) | 3.3 (-5.2 to 11.9) | 1.0 (-1.5 to 3.5) | 31.9 (27.4 to 36.5) | 3.3 (-5.2 to 11.9) |
| recent | 8.8 (3.7 to 14.0) | 4.9 (-1.2 to 11.0) | 8.3 (-13.1 to 29.8) | 3.9 (0.7 to 7.1) | 34.0 (29.7 to 38.3) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0 | 55.9 (45.7 to 66.0) | 16.9 (1.4 to 32.4) | 0.0 (0.0 to 0.0) | 46.1 (40.0 to 52.1) | 67.4 (60.9 to 73.8) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0-hybrid | 2.9 (-0.4 to 6.3) | 1.0 (-1.6 to 3.7) | 0.0 (0.0 to 0.0) | 2.9 (-0.4 to 6.3) | 29.9 (26.6 to 33.2) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0-recall | 2.0 (-1.2 to 5.1) | 1.0 (-1.6 to 3.7) | 0.0 (0.0 to 0.0) | 2.0 (-1.2 to 5.1) | 29.9 (28.1 to 31.6) | 0.0 (0.0 to 0.0) |
| whale-memory-0.47.0 | 69.6 (63.5 to 75.7) | 9.9 (2.4 to 17.5) | 0.0 (0.0 to 0.0) | 57.8 (48.0 to 67.7) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| all | — | — | 66.7 (66.7 to 66.7) | 96.7 (88.1 to 105.2) |
| all-ops | — | — | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| bm25 | 42.8 (19.0 to 66.5) | 33.3 (-20.9 to 87.5) | 38.9 (12.6 to 65.2) | 93.3 (82.5 to 104.2) |
| bm25-kinds | 42.8 (19.0 to 66.5) | 16.7 (-26.2 to 59.5) | — | — |
| bm25-ops | 42.8 (19.0 to 66.5) | 16.7 (-26.2 to 59.5) | 61.1 (34.8 to 87.4) | 93.3 (82.5 to 104.2) |
| bm25-recency | 36.7 (11.4 to 61.9) | 83.3 (40.5 to 126.2) | 72.2 (45.9 to 98.6) | 96.7 (88.1 to 105.2) |
| dense-ops | 57.8 (40.4 to 75.2) | 50.0 (-7.5 to 107.5) | 83.3 (64.2 to 102.5) | 96.7 (88.1 to 105.2) |
| evidence | — | — | 88.9 (70.8 to 107.0) | 100.0 (100.0 to 100.0) |
| hybrid-ops | 62.8 (39.5 to 86.0) | 66.7 (12.5 to 120.9) | 88.9 (70.8 to 107.0) | 96.7 (88.1 to 105.2) |
| none | — | — | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) |
| oracle | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) | — | — |
| random | 14.4 (-6.2 to 35.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) |
| recent | 8.3 (-13.1 to 29.8) | 16.7 (-26.2 to 59.5) | 5.6 (-8.7 to 19.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0 | 28.3 (0.0 to 56.6) | 33.3 (-20.9 to 87.5) | 55.6 (27.0 to 84.1) | 93.3 (82.5 to 104.2) |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 96.7 (88.1 to 105.2) |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.47.0 | 28.3 (0.0 to 56.6) | 33.3 (-20.9 to 87.5) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | — | — | — | — | — | — | — | — |
| all-ops | — | — | — | — | — | — | — | — |
| bm25 | 77.8 (59.7 to 95.8) | 55.6 (19.4 to 91.7) | 8.3 (-13.1 to 29.8) | 75.0 (46.3 to 103.7) | 94.4 (80.2 to 108.7) | 66.7 (35.4 to 98.0) | 83.3 (40.5 to 126.2) | — |
| bm25-kinds | 83.3 (64.2 to 102.5) | 61.1 (26.7 to 95.5) | 8.3 (-13.1 to 29.8) | 83.3 (56.2 to 110.4) | 94.4 (80.2 to 108.7) | 77.8 (59.7 to 95.8) | 83.3 (40.5 to 126.2) | — |
| bm25-ops | 77.8 (59.7 to 95.8) | 55.6 (19.4 to 91.7) | 8.3 (-13.1 to 29.8) | 75.0 (46.3 to 103.7) | 94.4 (80.2 to 108.7) | 66.7 (35.4 to 98.0) | 83.3 (40.5 to 126.2) | — |
| bm25-recency | 27.8 (1.4 to 54.1) | 83.3 (40.5 to 126.2) | 0.0 (0.0 to 0.0) | 66.7 (23.8 to 109.5) | 55.6 (19.4 to 91.7) | 27.8 (-6.6 to 62.2) | 50.0 (-7.5 to 107.5) | — |
| dense-ops | 94.4 (80.2 to 108.7) | 72.2 (45.9 to 98.6) | 41.7 (2.2 to 81.2) | 83.3 (56.2 to 110.4) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | — |
| evidence | — | — | — | — | — | — | — | — |
| hybrid-ops | 94.4 (80.2 to 108.7) | 77.8 (49.2 to 106.3) | 8.3 (-13.1 to 29.8) | 91.7 (70.2 to 113.1) | 94.4 (80.2 to 108.7) | 88.9 (70.8 to 107.0) | 100.0 (100.0 to 100.0) | — |
| none | — | — | — | — | — | — | — | — |
| oracle | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | — |
| random | 16.7 (-2.5 to 35.8) | 5.6 (-8.7 to 19.8) | 0.0 (0.0 to 0.0) | 8.3 (-13.1 to 29.8) | 5.6 (-8.7 to 19.8) | 5.6 (-8.7 to 19.8) | 0.0 (0.0 to 0.0) | — |
| recent | 0.0 (0.0 to 0.0) | 38.9 (12.6 to 65.2) | 0.0 (0.0 to 0.0) | 16.7 (-10.4 to 43.8) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — |
| whale-memory-0.46.0 | 77.8 (49.2 to 106.3) | 44.4 (15.9 to 73.0) | 8.3 (-13.1 to 29.8) | 58.3 (18.8 to 97.8) | 88.9 (70.8 to 107.0) | 44.4 (26.4 to 62.5) | 50.0 (-7.5 to 107.5) | — |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 0.0 (0.0 to 0.0) | 16.7 (-10.4 to 43.8) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 16.7 (-10.4 to 43.8) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — |
| whale-memory-0.47.0 | 88.9 (70.8 to 107.0) | 61.1 (20.2 to 102.0) | 8.3 (-13.1 to 29.8) | 83.3 (56.2 to 110.4) | 94.4 (80.2 to 108.7) | 66.7 (35.4 to 98.0) | 66.7 (12.5 to 120.9) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 75.0 (46.3 to 103.7) | 95.8 (85.1 to 106.5) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 33.3 (33.3 to 33.3) | 100.0 (100.0 to 100.0) |
| all-ops | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 66.7 (23.8 to 109.5) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) |
| bm25 | 83.3 (64.2 to 102.5) | 55.6 (19.4 to 91.7) | 8.3 (-13.1 to 29.8) | 83.3 (61.9 to 104.8) | 94.4 (80.2 to 108.7) | 61.1 (26.7 to 95.5) | 61.1 (46.8 to 75.4) | 94.4 (80.2 to 108.7) |
| bm25-kinds | — | — | — | — | — | — | — | — |
| bm25-ops | 83.3 (64.2 to 102.5) | 55.6 (19.4 to 91.7) | 8.3 (-13.1 to 29.8) | 83.3 (61.9 to 104.8) | 94.4 (80.2 to 108.7) | 61.1 (26.7 to 95.5) | 94.4 (80.2 to 108.7) | 94.4 (80.2 to 108.7) |
| bm25-recency | 27.8 (1.4 to 54.1) | 83.3 (40.5 to 126.2) | 0.0 (0.0 to 0.0) | 79.2 (59.4 to 98.9) | 61.1 (20.2 to 102.0) | 22.2 (-6.3 to 50.8) | 88.9 (70.8 to 107.0) | 94.4 (80.2 to 108.7) |
| dense-ops | 94.4 (80.2 to 108.7) | 72.2 (45.9 to 98.6) | 41.7 (2.2 to 81.2) | 87.5 (65.5 to 109.5) | 94.4 (80.2 to 108.7) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| evidence | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 91.7 (70.2 to 113.1) | 91.7 (78.1 to 105.2) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| hybrid-ops | 94.4 (80.2 to 108.7) | 77.8 (49.2 to 106.3) | 8.3 (-13.1 to 29.8) | 91.7 (78.1 to 105.2) | 94.4 (80.2 to 108.7) | 83.3 (64.2 to 102.5) | 100.0 (100.0 to 100.0) | 94.4 (80.2 to 108.7) |
| none | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| oracle | — | — | — | — | — | — | — | — |
| random | 16.7 (-2.5 to 35.8) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 5.6 (-8.7 to 19.8) | 5.6 (-8.7 to 19.8) | 61.1 (46.8 to 75.4) | 100.0 (100.0 to 100.0) |
| recent | 0.0 (0.0 to 0.0) | 33.3 (2.0 to 64.6) | 0.0 (0.0 to 0.0) | 54.2 (43.5 to 64.9) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0 | 72.2 (45.9 to 98.6) | 44.4 (15.9 to 73.0) | 8.3 (-13.1 to 29.8) | 79.2 (59.4 to 98.9) | 94.4 (80.2 to 108.7) | 44.4 (26.4 to 62.5) | 83.3 (64.2 to 102.5) | 88.9 (70.8 to 107.0) |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 0.0 (0.0 to 0.0) | 54.2 (43.5 to 64.9) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 94.4 (80.2 to 108.7) |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 54.2 (43.5 to 64.9) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| whale-memory-0.47.0 | — | — | — | — | — | — | — | — |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| all | — | — | — | — | 86.8 (81.7 to 91.9) | 67.8 (40.1 to 95.5) |
| all-ops | — | — | — | — | 94.4 (89.1 to 99.7) | 0.0 (0.0 to 0.0) |
| bm25 | 42.2 (33.1 to 51.2) | 25.7 (19.6 to 31.8) | 51.9 (6.7 to 97.2) | 29.4 (19.1 to 39.7) | 52.1 (42.6 to 61.6) | 47.8 (7.4 to 88.1) |
| bm25-kinds | 44.1 (34.0 to 54.3) | 22.7 (14.7 to 30.8) | 0.0 (0.0 to 0.0) | 32.4 (21.5 to 43.2) | — | — |
| bm25-ops | 42.2 (33.1 to 51.2) | 27.6 (21.6 to 33.6) | 0.0 (0.0 to 0.0) | 29.4 (19.1 to 39.7) | 57.6 (46.1 to 69.2) | 0.0 (0.0 to 0.0) |
| bm25-recency | 23.5 (18.0 to 29.1) | 26.7 (14.6 to 38.8) | 0.0 (0.0 to 0.0) | 14.7 (11.3 to 18.1) | 45.1 (41.8 to 48.4) | 0.0 (0.0 to 0.0) |
| dense-ops | 71.6 (61.7 to 81.5) | 20.7 (9.3 to 32.1) | 0.0 (0.0 to 0.0) | 59.8 (45.5 to 74.1) | 77.1 (68.9 to 85.3) | 0.0 (0.0 to 0.0) |
| evidence | — | — | — | — | 97.2 (95.0 to 99.5) | 0.0 (0.0 to 0.0) |
| hybrid-ops | 66.7 (52.8 to 80.6) | 18.8 (11.6 to 26.0) | 0.0 (0.0 to 0.0) | 53.9 (45.7 to 62.1) | 75.0 (63.6 to 86.4) | 0.0 (0.0 to 0.0) |
| none | — | — | — | — | 29.2 (29.2 to 29.2) | 0.0 (0.0 to 0.0) |
| oracle | 100.0 (100.0 to 100.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 92.2 (85.8 to 98.5) | — | — |
| random | 3.9 (-1.1 to 9.0) | 10.0 (2.2 to 17.7) | 0.0 (0.0 to 0.0) | 2.9 (-2.2 to 8.1) | 31.3 (28.9 to 33.6) | 0.0 (0.0 to 0.0) |
| recent | 3.9 (-1.1 to 9.0) | 4.9 (-1.2 to 11.0) | 0.0 (0.0 to 0.0) | 2.0 (-3.1 to 7.0) | 31.9 (28.4 to 35.5) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0 | 52.0 (40.6 to 63.3) | 16.8 (7.8 to 25.8) | 0.0 (0.0 to 0.0) | 38.2 (21.3 to 55.1) | 65.3 (55.8 to 74.7) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0-hybrid | 7.8 (2.8 to 12.9) | 3.0 (-0.5 to 6.5) | 0.0 (0.0 to 0.0) | 7.8 (2.8 to 12.9) | 34.7 (31.2 to 38.3) | 0.0 (0.0 to 0.0) |
| whale-memory-0.46.0-recall | 1.0 (-1.5 to 3.5) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 1.0 (-1.5 to 3.5) | 29.9 (28.1 to 31.6) | 0.0 (0.0 to 0.0) |
| whale-memory-0.47.0 | 52.0 (40.6 to 63.3) | 16.8 (7.8 to 25.8) | 0.0 (0.0 to 0.0) | 38.2 (21.3 to 55.1) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| all | — | — | 66.7 (66.7 to 66.7) | 96.7 (88.1 to 105.2) |
| all-ops | — | — | 100.0 (100.0 to 100.0) | 96.7 (88.1 to 105.2) |
| bm25 | 51.9 (6.7 to 97.2) | 16.7 (-26.2 to 59.5) | 11.1 (-17.5 to 39.7) | 93.3 (82.5 to 104.2) |
| bm25-kinds | 51.9 (6.7 to 97.2) | 16.7 (-26.2 to 59.5) | — | — |
| bm25-ops | 51.9 (6.7 to 97.2) | 16.7 (-26.2 to 59.5) | 22.2 (-6.3 to 50.8) | 93.3 (82.5 to 104.2) |
| bm25-recency | 35.3 (9.6 to 61.0) | 33.3 (-20.9 to 87.5) | 11.1 (-17.5 to 39.7) | 93.3 (82.5 to 104.2) |
| dense-ops | 90.0 (64.3 to 115.7) | 16.7 (-26.2 to 59.5) | 61.1 (46.8 to 75.4) | 90.0 (72.4 to 107.6) |
| evidence | — | — | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) |
| hybrid-ops | 64.4 (31.5 to 97.4) | 50.0 (-7.5 to 107.5) | 50.0 (13.3 to 86.7) | 93.3 (82.5 to 104.2) |
| none | — | — | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) |
| oracle | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) | — | — |
| random | 8.3 (-13.1 to 29.8) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 100.0 (100.0 to 100.0) |
| recent | 0.0 (0.0 to 0.0) | 16.7 (-26.2 to 59.5) | 5.6 (-8.7 to 19.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0 | 46.4 (1.3 to 91.5) | 16.7 (-26.2 to 59.5) | 38.9 (4.5 to 73.3) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0-hybrid | 18.1 (-4.4 to 40.5) | 0.0 (0.0 to 0.0) | 16.7 (-2.5 to 35.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0-recall | 8.3 (-13.1 to 29.8) | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 100.0 (100.0 to 100.0) |
| whale-memory-0.47.0 | 46.4 (1.3 to 91.5) | 16.7 (-26.2 to 59.5) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | — | — | — | — | — | — | — | — |
| all-ops | — | — | — | — | — | — | — | — |
| bm25 | 50.0 (30.8 to 69.2) | 33.3 (11.2 to 55.5) | 0.0 (0.0 to 0.0) | 33.3 (6.2 to 60.4) | 66.7 (44.5 to 88.8) | 55.6 (27.0 to 84.1) | 33.3 (-20.9 to 87.5) | — |
| bm25-kinds | 50.0 (30.8 to 69.2) | 33.3 (11.2 to 55.5) | 0.0 (0.0 to 0.0) | 33.3 (6.2 to 60.4) | 66.7 (44.5 to 88.8) | 66.7 (35.4 to 98.0) | 33.3 (-20.9 to 87.5) | — |
| bm25-ops | 50.0 (30.8 to 69.2) | 33.3 (11.2 to 55.5) | 0.0 (0.0 to 0.0) | 33.3 (6.2 to 60.4) | 66.7 (44.5 to 88.8) | 55.6 (27.0 to 84.1) | 33.3 (-20.9 to 87.5) | — |
| bm25-recency | 11.1 (-17.5 to 39.7) | 55.6 (37.5 to 73.6) | 0.0 (0.0 to 0.0) | 16.7 (-10.4 to 43.8) | 16.7 (-2.5 to 35.8) | 33.3 (11.2 to 55.5) | 16.7 (-26.2 to 59.5) | — |
| dense-ops | 83.3 (64.2 to 102.5) | 55.6 (19.4 to 91.7) | 8.3 (-13.1 to 29.8) | 83.3 (56.2 to 110.4) | 77.8 (49.2 to 106.3) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | — |
| evidence | — | — | — | — | — | — | — | — |
| hybrid-ops | 83.3 (64.2 to 102.5) | 61.1 (34.8 to 87.4) | 0.0 (0.0 to 0.0) | 58.3 (18.8 to 97.8) | 77.8 (49.2 to 106.3) | 88.9 (70.8 to 107.0) | 83.3 (40.5 to 126.2) | — |
| none | — | — | — | — | — | — | — | — |
| oracle | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | — |
| random | 5.6 (-8.7 to 19.8) | 11.1 (-7.0 to 29.2) | 0.0 (0.0 to 0.0) | 8.3 (-13.1 to 29.8) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — |
| recent | 0.0 (0.0 to 0.0) | 11.1 (-17.5 to 39.7) | 0.0 (0.0 to 0.0) | 8.3 (-13.1 to 29.8) | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 0.0 (0.0 to 0.0) | — |
| whale-memory-0.46.0 | 72.2 (45.9 to 98.6) | 33.3 (2.0 to 64.6) | 8.3 (-13.1 to 29.8) | 41.7 (20.2 to 63.1) | 66.7 (35.4 to 98.0) | 66.7 (35.4 to 98.0) | 66.7 (12.5 to 120.9) | — |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 8.3 (-13.1 to 29.8) | 11.1 (-7.0 to 29.2) | 11.1 (-17.5 to 39.7) | 50.0 (-7.5 to 107.5) | — |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 16.7 (-26.2 to 59.5) | — |
| whale-memory-0.47.0 | 72.2 (45.9 to 98.6) | 33.3 (2.0 to 64.6) | 8.3 (-13.1 to 29.8) | 41.7 (20.2 to 63.1) | 66.7 (35.4 to 98.0) | 66.7 (35.4 to 98.0) | 66.7 (12.5 to 120.9) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 88.9 (60.3 to 117.5) | 100.0 (100.0 to 100.0) | 75.0 (31.1 to 118.9) | 95.8 (85.1 to 106.5) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | 33.3 (33.3 to 33.3) | 100.0 (100.0 to 100.0) |
| all-ops | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | 66.7 (23.8 to 109.5) | 95.8 (85.1 to 106.5) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) |
| bm25 | 55.6 (27.0 to 84.1) | 33.3 (11.2 to 55.5) | 0.0 (0.0 to 0.0) | 66.7 (45.2 to 88.1) | 66.7 (44.5 to 88.8) | 50.0 (13.3 to 86.7) | 27.8 (13.5 to 42.1) | 94.4 (80.2 to 108.7) |
| bm25-kinds | — | — | — | — | — | — | — | — |
| bm25-ops | 55.6 (27.0 to 84.1) | 33.3 (11.2 to 55.5) | 0.0 (0.0 to 0.0) | 66.7 (45.2 to 88.1) | 66.7 (44.5 to 88.8) | 50.0 (13.3 to 86.7) | 72.2 (45.9 to 98.6) | 94.4 (80.2 to 108.7) |
| bm25-recency | 16.7 (-12.6 to 45.9) | 55.6 (37.5 to 73.6) | 0.0 (0.0 to 0.0) | 54.2 (43.5 to 64.9) | 16.7 (-2.5 to 35.8) | 33.3 (11.2 to 55.5) | 72.2 (57.9 to 86.5) | 94.4 (80.2 to 108.7) |
| dense-ops | 83.3 (64.2 to 102.5) | 50.0 (7.2 to 92.8) | 16.7 (-10.4 to 43.8) | 87.5 (65.5 to 109.5) | 77.8 (49.2 to 106.3) | 94.4 (80.2 to 108.7) | 94.4 (80.2 to 108.7) | 88.9 (70.8 to 107.0) |
| evidence | 94.4 (80.2 to 108.7) | 100.0 (100.0 to 100.0) | 91.7 (70.2 to 113.1) | 91.7 (78.1 to 105.2) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| hybrid-ops | 88.9 (70.8 to 107.0) | 61.1 (46.8 to 75.4) | 0.0 (0.0 to 0.0) | 75.0 (51.5 to 98.5) | 77.8 (49.2 to 106.3) | 88.9 (70.8 to 107.0) | 88.9 (70.8 to 107.0) | 94.4 (80.2 to 108.7) |
| none | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| oracle | — | — | — | — | — | — | — | — |
| random | 5.6 (-8.7 to 19.8) | 11.1 (-7.0 to 29.2) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| recent | 0.0 (0.0 to 0.0) | 11.1 (-17.5 to 39.7) | 0.0 (0.0 to 0.0) | 54.2 (43.5 to 64.9) | 0.0 (0.0 to 0.0) | 5.6 (-8.7 to 19.8) | 66.7 (66.7 to 66.7) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0 | 61.1 (34.8 to 87.4) | 33.3 (2.0 to 64.6) | 8.3 (-13.1 to 29.8) | 79.2 (59.4 to 98.9) | 66.7 (35.4 to 98.0) | 66.7 (35.4 to 98.0) | 83.3 (64.2 to 102.5) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0-hybrid | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 54.2 (43.5 to 64.9) | 11.1 (-7.0 to 29.2) | 11.1 (-17.5 to 39.7) | 83.3 (64.2 to 102.5) | 100.0 (100.0 to 100.0) |
| whale-memory-0.46.0-recall | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 50.0 (50.0 to 50.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 72.2 (57.9 to 86.5) | 100.0 (100.0 to 100.0) |
| whale-memory-0.47.0 | — | — | — | — | — | — | — | — |

# Difference: whale-memory-0.46.0 minus bm25-ops

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -0.5 (-11.6 to 10.6) | -7.0 (-16.2 to 2.3) | 0.0 (0.0 to 0.0) | -0.5 (-9.4 to 8.4) | 0.0 (-7.0 to 7.0) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -10.0 (-20.6 to 0.6) | 8.3 (-10.0 to 26.7) | 5.6 (-9.6 to 20.8) | 3.3 (-4.0 to 10.7) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | 11.1 (-9.7 to 32.0) | -5.6 (-23.2 to 12.1) | 4.2 (-5.0 to 13.3) | -4.2 (-25.4 to 17.1) | -2.8 (-13.7 to 8.1) | -5.6 (-23.2 to 12.1) | 0.0 (-46.9 to 46.9) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -2.8 (-19.6 to 14.0) | -5.6 (-23.2 to 12.1) | 4.2 (-5.0 to 13.3) | 4.2 (-10.7 to 19.1) | 0.0 (-9.0 to 9.0) | 0.0 (-18.1 to 18.1) | 0.0 (-15.6 to 15.6) | 0.0 (-9.0 to 9.0) |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -10.8 (-30.5 to 8.9) | -3.1 (-23.3 to 17.2) | 0.0 (0.0 to 0.0) | -9.8 (-20.6 to 1.0) | -7.6 (-18.8 to 3.6) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -14.4 (-35.0 to 6.2) | 16.7 (-26.2 to 59.5) | -5.6 (-31.9 to 20.8) | 0.0 (-13.3 to 13.3) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | 0.0 (-31.3 to 31.3) | -11.1 (-39.7 to 17.5) | 0.0 (0.0 to 0.0) | -16.7 (-59.5 to 26.2) | -5.6 (-19.8 to 8.7) | -22.2 (-50.8 to 6.3) | -33.3 (-87.5 to 20.9) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -11.1 (-39.7 to 17.5) | -11.1 (-39.7 to 17.5) | 0.0 (0.0 to 0.0) | -4.2 (-30.0 to 21.6) | 0.0 (0.0 to 0.0) | -16.7 (-45.9 to 12.6) | -11.1 (-29.2 to 7.0) | -5.6 (-19.8 to 8.7) |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | 9.8 (1.4 to 18.2) | -10.8 (-19.0 to -2.7) | 0.0 (0.0 to 0.0) | 8.8 (-2.7 to 20.4) | 7.6 (3.3 to 11.9) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | -5.6 (-19.8 to 8.7) | 0.0 (0.0 to 0.0) | 16.7 (-2.5 to 35.8) | 6.7 (-4.2 to 17.5) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | 22.2 (-13.9 to 58.4) | 0.0 (-31.3 to 31.3) | 8.3 (-13.1 to 29.8) | 8.3 (-13.1 to 29.8) | 0.0 (-22.1 to 22.1) | 11.1 (-7.0 to 29.2) | 33.3 (-52.4 to 119.0) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-ops | 5.6 (-20.8 to 31.9) | 0.0 (-31.3 to 31.3) | 8.3 (-13.1 to 29.8) | 12.5 (-9.5 to 34.5) | 0.0 (-22.1 to 22.1) | 16.7 (-2.5 to 35.8) | 11.1 (-17.5 to 39.7) | 5.6 (-8.7 to 19.8) |

# Difference: whale-memory-0.46.0 minus bm25-kinds

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | -3.9 (-15.3 to 7.5) | -0.6 (-9.6 to 8.4) | 0.0 (0.0 to 0.0) | -2.5 (-10.5 to 5.6) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | -10.0 (-20.6 to 0.6) | 8.3 (-10.0 to 26.7) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | 8.3 (-14.0 to 30.7) | -8.3 (-24.3 to 7.6) | 4.2 (-5.0 to 13.3) | -8.3 (-31.1 to 14.5) | -2.8 (-13.7 to 8.1) | -16.7 (-33.6 to 0.2) | 0.0 (-46.9 to 46.9) | — |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | -15.7 (-34.3 to 2.9) | 4.8 (-13.0 to 22.6) | 0.0 (0.0 to 0.0) | -10.8 (-21.4 to -0.2) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | -14.4 (-35.0 to 6.2) | 16.7 (-26.2 to 59.5) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | -5.6 (-39.9 to 28.8) | -16.7 (-35.8 to 2.5) | 0.0 (0.0 to 0.0) | -25.0 (-68.9 to 18.9) | -5.6 (-19.8 to 8.7) | -33.3 (-55.5 to -11.2) | -33.3 (-87.5 to 20.9) | — |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | 7.8 (-0.6 to 16.3) | -5.9 (-15.5 to 3.6) | 0.0 (0.0 to 0.0) | 5.9 (-3.7 to 15.4) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | -5.6 (-19.8 to 8.7) | 0.0 (0.0 to 0.0) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.46.0 minus bm25-kinds | 22.2 (-13.9 to 58.4) | 0.0 (-31.3 to 31.3) | 8.3 (-13.1 to 29.8) | 8.3 (-13.1 to 29.8) | 0.0 (-22.1 to 22.1) | 0.0 (-22.1 to 22.1) | 33.3 (-52.4 to 119.0) | — |

# Difference: whale-memory-0.47.0 minus whale-memory-0.46.0

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 6.9 (1.6 to 12.1) | -3.5 (-8.9 to 1.9) | 0.0 (0.0 to 0.0) | 5.9 (0.6 to 11.2) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 5.6 (-2.7 to 13.8) | 8.3 (-1.2 to 17.9) | 0.0 (0.0 to 0.0) | 12.5 (-1.9 to 26.9) | 2.8 (-3.3 to 8.9) | 11.1 (-2.7 to 24.9) | 8.3 (-10.0 to 26.7) | — |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 13.7 (7.3 to 20.1) | -7.0 (-19.0 to 5.1) | 0.0 (0.0 to 0.0) | 11.8 (3.0 to 20.5) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 11.1 (-7.0 to 29.2) | 16.7 (-2.5 to 35.8) | 0.0 (0.0 to 0.0) | 25.0 (-3.7 to 53.7) | 5.6 (-8.7 to 19.8) | 22.2 (-6.3 to 50.8) | 16.7 (-26.2 to 59.5) | — |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — | — |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — | — |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| whale-memory-0.47.0 minus whale-memory-0.46.0 | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | 0.0 (0.0 to 0.0) | — |

# Difference: dense-ops minus bm25-ops

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 23.5 (16.4 to 30.7) | -7.5 (-14.2 to -0.8) | 0.0 (0.0 to 0.0) | 24.5 (17.2 to 31.8) | 16.0 (11.6 to 20.3) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 26.5 (5.8 to 47.2) | 16.7 (-20.0 to 53.3) | 30.6 (16.4 to 44.7) | 0.0 (-5.4 to 5.4) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 25.0 (11.8 to 38.2) | 19.4 (-5.2 to 44.1) | 20.8 (-0.4 to 42.1) | 29.2 (4.0 to 54.4) | 5.6 (-9.6 to 20.8) | 36.1 (17.0 to 55.2) | 41.7 (8.9 to 74.4) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 19.4 (5.3 to 33.6) | 16.7 (-9.7 to 43.0) | 25.0 (3.6 to 46.4) | 12.5 (-0.2 to 25.2) | 5.6 (-9.6 to 20.8) | 38.9 (17.1 to 60.7) | 13.9 (-0.3 to 28.0) | 0.0 (-9.0 to 9.0) |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 17.6 (8.1 to 27.2) | -8.1 (-21.8 to 5.6) | 0.0 (0.0 to 0.0) | 18.6 (12.6 to 24.7) | 12.5 (6.3 to 18.7) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 15.0 (-4.0 to 34.0) | 33.3 (-20.9 to 87.5) | 22.2 (4.2 to 40.3) | 3.3 (-5.2 to 11.9) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 16.7 (-2.5 to 35.8) | 16.7 (-20.0 to 53.4) | 33.3 (-9.5 to 76.2) | 8.3 (-13.1 to 29.8) | 0.0 (-22.1 to 22.1) | 33.3 (2.0 to 64.6) | 16.7 (-26.2 to 59.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 11.1 (-7.0 to 29.2) | 16.7 (-20.0 to 53.4) | 33.3 (-9.5 to 76.2) | 4.2 (-6.5 to 14.9) | 0.0 (-22.1 to 22.1) | 33.3 (2.0 to 64.6) | 5.6 (-8.7 to 19.8) | 5.6 (-8.7 to 19.8) |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 29.4 (18.4 to 40.5) | -6.9 (-16.0 to 2.2) | 0.0 (0.0 to 0.0) | 30.4 (16.6 to 44.1) | 19.4 (12.9 to 26.0) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 38.1 (-5.1 to 81.2) | 0.0 (-66.4 to 66.4) | 38.9 (12.6 to 65.2) | -3.3 (-11.9 to 5.2) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 33.3 (11.2 to 55.5) | 22.2 (-25.6 to 70.0) | 8.3 (-13.1 to 29.8) | 50.0 (3.1 to 96.9) | 11.1 (-17.5 to 39.7) | 38.9 (4.5 to 73.3) | 66.7 (12.5 to 120.9) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus bm25-ops | 27.8 (1.4 to 54.1) | 16.7 (-36.4 to 69.7) | 16.7 (-10.4 to 43.8) | 20.8 (-5.0 to 46.6) | 11.1 (-17.5 to 39.7) | 44.4 (2.1 to 86.8) | 22.2 (-6.3 to 50.8) | -5.6 (-19.8 to 8.7) |

# Difference: dense-ops minus whale-memory-0.46.0

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 24.0 (17.0 to 31.0) | -0.6 (-10.2 to 9.1) | 0.0 (0.0 to 0.0) | 25.0 (15.3 to 34.7) | 16.0 (11.8 to 20.2) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 36.5 (14.9 to 58.2) | 8.3 (-24.4 to 41.1) | 25.0 (9.0 to 41.0) | -3.3 (-13.9 to 7.3) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 13.9 (3.0 to 24.8) | 25.0 (4.6 to 45.4) | 16.7 (-8.1 to 41.4) | 33.3 (8.6 to 58.1) | 8.3 (-10.0 to 26.7) | 41.7 (23.3 to 60.0) | 41.7 (8.9 to 74.4) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 22.2 (8.4 to 36.0) | 22.2 (-0.5 to 44.9) | 20.8 (-4.4 to 46.0) | 8.3 (-10.0 to 26.7) | 5.6 (-12.1 to 23.2) | 38.9 (21.2 to 56.6) | 13.9 (3.0 to 24.8) | 0.0 (-12.8 to 12.8) |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 28.4 (17.1 to 39.8) | -5.0 (-21.4 to 11.3) | 0.0 (0.0 to 0.0) | 28.4 (17.1 to 39.8) | 20.1 (13.7 to 26.6) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 29.4 (3.2 to 55.7) | 16.7 (-26.2 to 59.5) | 27.8 (13.5 to 42.1) | 3.3 (-12.5 to 19.1) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 16.7 (-2.5 to 35.8) | 27.8 (-6.6 to 62.2) | 33.3 (-9.5 to 76.2) | 25.0 (-18.9 to 68.9) | 5.6 (-20.8 to 31.9) | 55.6 (37.5 to 73.6) | 50.0 (-7.5 to 107.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 22.2 (4.2 to 40.3) | 27.8 (-6.6 to 62.2) | 33.3 (-9.5 to 76.2) | 8.3 (-18.8 to 35.4) | 0.0 (-22.1 to 22.1) | 50.0 (30.8 to 69.2) | 16.7 (-2.5 to 35.8) | 11.1 (-7.0 to 29.2) |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 19.6 (8.8 to 30.4) | 3.9 (-11.5 to 19.4) | 0.0 (0.0 to 0.0) | 21.6 (1.4 to 41.7) | 11.8 (7.5 to 16.1) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 43.6 (-1.1 to 88.3) | 0.0 (-66.4 to 66.4) | 22.2 (-13.9 to 58.4) | -10.0 (-27.6 to 7.6) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 11.1 (-7.0 to 29.2) | 22.2 (-13.9 to 58.4) | 0.0 (-33.2 to 33.2) | 41.7 (2.2 to 81.2) | 11.1 (-25.0 to 47.2) | 27.8 (-6.6 to 62.2) | 33.3 (-20.9 to 87.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dense-ops minus whale-memory-0.46.0 | 22.2 (-6.3 to 50.8) | 16.7 (-26.2 to 59.5) | 8.3 (-31.2 to 47.8) | 8.3 (-27.5 to 44.2) | 11.1 (-25.0 to 47.2) | 27.8 (-6.6 to 62.2) | 11.1 (-7.0 to 29.2) | -11.1 (-29.2 to 7.0) |

# Difference: hybrid-ops minus bm25-ops

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 19.1 (12.1 to 26.1) | -8.4 (-14.6 to -2.3) | 0.0 (0.0 to 0.0) | 20.6 (14.3 to 26.9) | 13.2 (8.8 to 17.5) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 16.3 (3.8 to 28.7) | 41.7 (8.9 to 74.4) | 27.8 (15.6 to 40.0) | 1.7 (-2.0 to 5.3) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 25.0 (9.0 to 41.0) | 25.0 (9.0 to 41.0) | 0.0 (0.0 to 0.0) | 20.8 (-0.4 to 42.1) | 5.6 (-2.7 to 13.8) | 27.8 (12.6 to 43.0) | 33.3 (2.0 to 64.6) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 22.2 (5.7 to 38.7) | 25.0 (11.8 to 38.2) | 0.0 (0.0 to 0.0) | 8.3 (-2.0 to 18.7) | 5.6 (-2.7 to 13.8) | 30.6 (11.5 to 49.6) | 11.1 (0.7 to 21.5) | 0.0 (-9.0 to 9.0) |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 13.7 (6.2 to 21.2) | -8.0 (-18.4 to 2.3) | 0.0 (0.0 to 0.0) | 16.7 (7.6 to 25.8) | 9.0 (5.7 to 12.3) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 20.0 (-0.4 to 40.4) | 50.0 (-7.5 to 107.5) | 27.8 (1.4 to 54.1) | 3.3 (-5.2 to 11.9) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 16.7 (-2.5 to 35.8) | 22.2 (4.2 to 40.3) | 0.0 (0.0 to 0.0) | 16.7 (-10.4 to 43.8) | 0.0 (0.0 to 0.0) | 22.2 (4.2 to 40.3) | 16.7 (-26.2 to 59.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 11.1 (-7.0 to 29.2) | 22.2 (4.2 to 40.3) | 0.0 (0.0 to 0.0) | 8.3 (-5.2 to 21.9) | 0.0 (0.0 to 0.0) | 22.2 (4.2 to 40.3) | 5.6 (-8.7 to 19.8) | 0.0 (-22.1 to 22.1) |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 24.5 (11.9 to 37.1) | -8.8 (-19.7 to 2.0) | 0.0 (0.0 to 0.0) | 24.5 (13.9 to 35.1) | 17.4 (9.8 to 24.9) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 12.5 (-9.5 to 34.5) | 33.3 (-20.9 to 87.5) | 27.8 (13.5 to 42.1) | 0.0 (0.0 to 0.0) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 33.3 (2.0 to 64.6) | 27.8 (-6.6 to 62.2) | 0.0 (0.0 to 0.0) | 25.0 (-18.9 to 68.9) | 11.1 (-7.0 to 29.2) | 33.3 (2.0 to 64.6) | 50.0 (-7.5 to 107.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus bm25-ops | 33.3 (2.0 to 64.6) | 27.8 (1.4 to 54.1) | 0.0 (0.0 to 0.0) | 8.3 (-13.1 to 29.8) | 11.1 (-7.0 to 29.2) | 38.9 (-2.0 to 79.8) | 16.7 (-2.5 to 35.8) | 0.0 (0.0 to 0.0) |

# Difference: hybrid-ops minus whale-memory-0.46.0

Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.

## All (12 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 19.6 (11.9 to 27.3) | -1.5 (-11.3 to 8.4) | 0.0 (0.0 to 0.0) | 21.1 (12.7 to 29.4) | 13.2 (8.2 to 18.2) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 26.3 (7.3 to 45.2) | 33.3 (2.0 to 64.6) | 22.2 (8.4 to 36.0) | -1.7 (-10.2 to 6.8) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 13.9 (-0.3 to 28.0) | 30.6 (13.8 to 47.3) | -4.2 (-13.3 to 5.0) | 25.0 (3.6 to 46.4) | 8.3 (-1.2 to 17.9) | 33.3 (17.7 to 49.0) | 33.3 (2.0 to 64.6) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 25.0 (11.8 to 38.2) | 30.6 (13.8 to 47.3) | -4.2 (-13.3 to 5.0) | 4.2 (-10.7 to 19.1) | 5.6 (-2.7 to 13.8) | 30.6 (16.4 to 44.7) | 11.1 (0.7 to 21.5) | 0.0 (-12.8 to 12.8) |

## Chinese (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 24.5 (9.2 to 39.8) | -5.0 (-25.4 to 15.5) | 0.0 (0.0 to 0.0) | 26.5 (14.3 to 38.7) | 16.7 (7.5 to 25.8) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 34.4 (-4.0 to 72.9) | 33.3 (-20.9 to 87.5) | 33.3 (11.2 to 55.5) | 3.3 (-12.5 to 19.1) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 16.7 (-2.5 to 35.8) | 33.3 (2.0 to 64.6) | 0.0 (0.0 to 0.0) | 33.3 (-9.5 to 76.2) | 5.6 (-8.7 to 19.8) | 44.4 (26.4 to 62.5) | 50.0 (-7.5 to 107.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 22.2 (4.2 to 40.3) | 33.3 (2.0 to 64.6) | 0.0 (0.0 to 0.0) | 12.5 (-9.5 to 34.5) | 0.0 (0.0 to 0.0) | 38.9 (24.6 to 53.2) | 16.7 (-2.5 to 35.8) | 5.6 (-20.8 to 31.9) |

## English (6 lives)

| System | Found all | Misled | Leaked | Found all (first 4) | Answered right | Gave away |
| --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 14.7 (7.1 to 22.3) | 2.0 (-9.5 to 13.5) | 0.0 (0.0 to 0.0) | 15.7 (1.8 to 29.6) | 9.7 (3.7 to 15.7) | 0.0 (0.0 to 0.0) |

Added after the rules were fixed:

| System | Leaked when never told about seal, unseal, erase | Pairs: both ends found | Pairs: both ends right | Nothing to find: right |
| --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 18.1 (-4.4 to 40.5) | 33.3 (-20.9 to 87.5) | 11.1 (-7.0 to 29.2) | -6.7 (-17.5 to 4.2) |

Found all, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 11.1 (-17.5 to 39.7) | 27.8 (1.4 to 54.1) | -8.3 (-29.8 to 13.1) | 16.7 (-10.4 to 43.8) | 11.1 (-7.0 to 29.2) | 22.2 (-6.3 to 50.8) | 16.7 (-26.2 to 59.5) | — |

Answered right, by kind of question:

| System | then | now | path | real | whose | which | sealed | absent |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hybrid-ops minus whale-memory-0.46.0 | 27.8 (1.4 to 54.1) | 27.8 (1.4 to 54.1) | -8.3 (-29.8 to 13.1) | -4.2 (-30.0 to 21.6) | 11.1 (-7.0 to 29.2) | 22.2 (-6.3 to 50.8) | 5.6 (-8.7 to 19.8) | -5.6 (-19.8 to 8.7) |
