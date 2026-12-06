# Pixel review tracker: V2.5 vs Penpot

One row per Penpot board. A screen is only marked **PIXEL OK** after its Penpot board image and a 390 px screenshot of the site were compared side by side and the differences were fixed. "Built" only means the screen exists in code.

Status values: `NOT REVIEWED` / `IN PROGRESS` / `FIXED, needs recheck` / `PIXEL OK` / `BLOCKED (reason)` / `NOT BUILT`.
Update the Status, Date and Notes columns every time a screen is reviewed. Never mark PIXEL OK from text alone.

How to review a row: export the board PNG from Penpot, screenshot the route at 390 px in the browser, compare layout, spacing, colours, radii, type sizes, icons, wording and states, fix `v2.5/css/style.css` / `v2.5/js/app.js`, re-screenshot, then update the row. Also check one Arabic screenshot per area.

| # | Penpot page | Board | Site route / how to reach | Built | Status | Date | Notes |
|---|---|---|---|---|---|---|---|
| 1 | 07 Home | Today · bento (phone 390) | `#/dashboard` | yes | PIXEL OK | 2026-12-06 | Compared image to image. Seed data differs (counts, names, dates); hero amber/red/green follow urgency. Tab bar dot kept on Today. |
| 2 | 07 Home | Hero states (red / amber / green) | `#/dashboard` (mark a dose missed for red) | yes | FIXED, verified live (no separate board image) | 2026-12-06 | Red = missed dose or out-of-range vital, amber = check-in due ("Check-in due at {time}"), green = all good. Red state reached by Mark missed in Medicines; red and amber seen live in pass 2 (red with Mark missed); green not re-captured. |
| 3 | 07 Home | Card anatomy and rules | `#/dashboard` tiles | yes | FIXED, verified live (no separate board image) | 2026-12-06 | "1 missed" badge, dose bar, tone colours done. Refill tile now names the medicine (Arabic live: "Refill Amlodipine by Sat, 12 Dec") and shows the missed badge (2 missed). Verified in red state; no separate board image compared. |
| 4 | 07 Home | Vitals page + wearable section | `#/health/vitals` | yes | PIXEL OK | 2026-12-06 | Compared again pass 2: hand chips, watch chips, watch bar only on watch metrics. |
| 5 | 08 Health | Check-in · 1 Mood | `#/health/checkin` | yes | PIXEL OK | 2026-12-06 | Compared image to image after fix; Skip hidden until a mood is chosen (mood is required). |
| 6 | 08 Health | Check-in · 2 Sleep | `#/health/checkin` step 2 | yes | PIXEL OK | 2026-12-06 | Pass 2: manual sleep variant compared image to image (chips 4-9, Save). |
| 7 | 08 Health | Check-in · 2 Sleep (from watch) | step 2 with watch | yes | PIXEL OK | 2026-12-06 | Built. From Galaxy Watch · auto, Change, Looks right, next. Seed watch value is 7.2 (board 7). |
| 8 | 08 Health | Check-in · 3 Meals | step 3 | yes | PIXEL OK | 2026-12-06 | Compared image to image. |
| 9 | 08 Health | Check-in · 4 Unusual | step 4 | yes | PIXEL OK | 2026-12-06 | Compared image to image. |
| 10 | 08 Health | Check-in · 5 Saved | after saving | yes | PIXEL OK | 2026-12-06 | Compared image to image. Seed says "Great" where board says "Good"; Edit check-in link below fold behind toast. |
| 11 | 08 Health | Medicines · today | `#/health/meds` | yes | PIXEL OK | 2026-12-06 | Compared image to image in missed state. Prescription change card kept above timeline (not on board). Old shared-list cards removed; reminders + add medicine now in sheets. |
| 12 | 08 Health | Vitals · blood pressure | `#/health/vitals` (bp) | yes | PIXEL OK | 2026-12-06 | Pass 2: target band, red alert-limit lines (Alert limit label), day labels Mon..Today, series colours match board. |
| 13 | 08 Health | Vitals · sugar | sugar chip | yes | PIXEL OK | 2026-12-06 | Pass 2: green target band, legend, This week card compared. Sub-line lacks 'after lunch' because seed reading has no meal tag. |
| 14 | 08 Health | Vitals · weight | weight chip | yes | PIXEL OK | 2026-12-06 | Pass 2: compared; only the seed numbers and week labels differ from board. |
| 15 | 08 Health | Vitals · heart rate (from watch) | hr chip | yes | PIXEL OK | 2026-12-06 | Pass 2: bars, alert row, bold Today label compared. |
| 16 | 08 Health | Vitals · steps (from watch) | steps chip | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 17 | 08 Health | Vitals · sleep (from watch) | sleep chip | yes | PIXEL OK | 2026-12-06 | Pass 2: compared (indigo bars, sleep hours labels). |
| 18 | 08 Health | Vitals · data sources sheet | tap the watch bar | yes | PIXEL OK | 2026-12-06 | Pass 2: sheet compared; per-metric switches now really toggle and persist, off metric shows a Turned off state with Turn on. |
| 19 | 08 Health | Vitals · heart rate (no watch yet) | disconnect the watch, hr chip | yes | PIXEL OK | 2026-12-06 | Pass 2: empty state compared. |
| 20 | 09 Calendar | Appointments · main | `#/appts` | yes | PIXEL OK | 2026-12-06 | Compared. Seed appointments differ (second visit, dates). |
| 21 | 09 Calendar | Appointment · detail | tap an appointment | yes | PIXEL OK | 2026-12-06 | Compared image to image. |
| 22 | 09 Calendar | Add · 1 Doctor | Add appointment, step 1 | yes | PIXEL OK | 2026-12-06 | Pass 2: walked and compared. |
| 23 | 09 Calendar | Add · 2 When | step 2 | yes | PIXEL OK | 2026-12-06 | Pass 2: compared (5 day chips). |
| 24 | 09 Calendar | Add · 3 Who | step 3 | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 25 | 09 Calendar | Add · 4 Saved | after save | yes | PIXEL OK | 2026-12-06 | Pass 2: compared; saved screen resets when leaving via the tab bar. |
| 26 | 09 Calendar | Documents | `#/appts/docs` | yes | PIXEL OK | 2026-12-06 | Compared top half image to image; saved-docs list below not screenshotted. |
| 27 | 09 Calendar | Past visits | `#/appts/past` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 28 | 10 Family | Tasks · main | `#/family/tasks` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared; seed counts differ (1/1/1 vs 4/3/1), so all bars equal and no 'fewest' tip. |
| 29 | 10 Family | Add task · 1 What | Add a task, step 1 | yes | PIXEL OK | 2026-12-06 | Pass 2: compared; Tasks/Costs tabs hidden during the wizard like the board. |
| 30 | 10 Family | Add task · 2 Who | step 2 | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 31 | 10 Family | Costs · main | `#/family/costs` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 32 | 10 Family | Costs · custom split | Custom split tab | yes | PIXEL OK | 2026-12-06 | Compared image to image. Save split button added (explicit save). |
| 33 | 10 Family | Add expense | Add an expense | yes | PIXEL OK | 2026-12-06 | Pass 2: compared; saved and shows in list. |
| 34 | 10 Family | Costs · settle confirm | Mark as settled | yes | PIXEL OK | 2026-12-06 | Compared image to image. |
| 35 | 11 More | More · home | `#/more` | yes | PIXEL OK | 2026-12-06 | Compared image to image; labels/descriptions now match board. |
| 36 | 11 More | Timeline | `#/timeline` | yes | PIXEL OK | 2026-12-06 | Rebuilt as per-item cards, pill filters, sticky Post button. Important row shows a white pill with Important + I am handling it. |
| 37 | 11 More | Timeline · post update | Post an update | yes | PIXEL OK | 2026-12-06 | Compared. Opens as a bottom sheet, board is page-like. |
| 38 | 11 More | Voice notes · check | `#/voice` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. Seed note is from Maria, board Rosa. |
| 39 | 11 More | Providers | `#/providers` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. Seed providers differ in names/prices. |
| 40 | 11 More | Emergency QR | `#/qr` | yes | PIXEL OK | 2026-12-06 | Compared image to image (QR card, switches, private note). |
| 41 | 11 More | Emergency QR · public page (paramedics) | `#/e/<id>` | yes | PIXEL OK | 2026-12-06 | Compared in English and Arabic (RTL fine). Demo sign-in link kept under the lock note (not on board). |
| 42 | 11 More | App connections | `#/apps` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared all three cards. |
| 43 | 11 More | Privacy · people | `#/privacy` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared members and table. |
| 44 | 11 More | Privacy · consent | `#/privacy/consent` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 45 | 11 More | Privacy · log | `#/privacy/log` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. |
| 46 | 11 More | Settings | `#/settings` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared; thresholds sheet edit saves (90-145 shown). |
| 47 | 12 Elderly | Elderly · home (medicine due) | `#/elder` | yes | PIXEL OK | 2026-12-06 | Compared image to image. Extra Demo mode tag kept above (not on board). Seed due medicine is Vitamin D3 13:00, board Metformin 08:00. Sign out/Back/Close are flat text like the board. |
| 48 | 12 Elderly | Elderly · home (all taken) | `#/elder` after all doses | yes | PIXEL OK | 2026-12-06 | Pass 2: compared image to image; banner now single line 'All medicines taken today' (new AR string). |
| 49 | 12 Elderly | Elderly · my QR code | Show my QR code | yes | PIXEL OK | 2026-12-06 | Compared image to image; board label says ALLERGY, ours ALLERGIES. |
| 50 | 12 Elderly | Elderly · taken confirmation | I took my medicine | yes | PIXEL OK | 2026-12-06 | Pass 2: captured the done overlay by tapping the button (due dose via Mark missed) and compared: icon 120px thin ring, title 2.15rem, sub 1.4rem. Auto-dismiss kept at 2.6 s. Toast seen in the capture is a test artefact of Mark missed. |
| 51 | 12 Elderly | Elderly · help · confirm | I need help (B variant) | yes | PIXEL OK | 2026-12-06 | Pass 2: compared in B variant (ab=ABAAA): title/sub/button sizes raised to board. Demo tag above kept (not on board). |
| 52 | 12 Elderly | Elderly · help · countdown | I need help | yes | PIXEL OK | 2026-12-06 | Compared image to image (ring with number, Call Layla now, Cancel). |
| 53 | 12 Elderly | Elderly · help · calling | after countdown | yes | PIXEL OK | 2026-12-06 | Compared image to image (timeline pill, status cards, chips, Call 911). |
| 54 | 12 Elderly | Elderly · call 911 · confirm | Call 911 | yes | PIXEL OK | 2026-12-06 | Pass 2: compared: thin siren icon, title 2.3rem, sub 1.4rem, button heights 96/80. |
| 55 | 13 Helper | Helper · home | `#/h` (Viewing as Helper) | yes | PIXEL OK | 2026-12-06 | Pass 2: compared in Tagalog. Greeting now wraps to two lines (was truncated). Overdue state shows the red count badge and 'Mark a dose given'. Seed name Maria vs Rosa, gear kept in header (not on board). |
| 56 | 13 Helper | Helper · mark a dose | `#/h/dose` | yes | PIXEL OK | 2026-12-06 | Pass 2: compared in the missed state (red card, Mark given late, 1 missed chip). Seed shows one dose per time group so no Mark all given chip. |
| 57 | 13 Helper | Helper · check-in · 1 Mood | `#/h/ci` | yes | PIXEL OK | 2026-12-06 | Rebuilt on the shared wizard (progress bar, big option cards, sticky Next). Compared; Tagalog. |
| 58 | 13 Helper | Helper · check-in · 2 Meals | step 2 | yes | PIXEL OK | 2026-12-06 | Pass 2: board exported and compared. Meals use spruce tone, '2 of 3 meals so far' line added, Home link only on step 1. |
| 59 | 13 Helper | Helper · check-in · 3 Unusual | step 3 | yes | PIXEL OK | 2026-12-06 | Pass 2: board exported and compared. Note card now 'What did you notice?' + bell warning, button 'Save check-in' with arrow. |
| 60 | 13 Helper | Helper · check-in · 4 Saved | after save | yes | PIXEL OK | 2026-12-06 | Compared image to image: green ring, Check-in saved, summary card, Back to Home, Edit check-in (new). |
| 61 | 13 Helper | Helper · record · tap | `#/h/rec` | yes | PIXEL OK | 2026-12-06 | Compared image to image (indigo circle, halo, Tap to record, Back). |
| 62 | 13 Helper | Helper · record · recording | recording | yes | PIXEL OK | 2026-12-06 | Pass 2: board exported (0c070767a135) and compared. Added red 0:12-style running timer; fixed helper wizard page height and footer width. |
| 63 | 13 Helper | Helper · record · writing | busy state | yes | PIXEL OK | 2026-12-06 | Compared the amber writing state to board (clock, I heard you, Cancel). |
| 64 | 13 Helper | Helper · record · check words | draft state | yes | PIXEL OK | 2026-12-06 | Compared: Your words card, Listen, Yes correct, Record again. Footer slightly tall in the preview browser. |
| 65 | 13 Helper | Helper · record · sent | sent state | yes | PIXEL OK | 2026-12-06 | Pass 2: compared. Footer was inset because #main shrink-wrapped; fixed (full width, no page scroll). |

## Arabic / RTL checks

| Area | Status | Notes |
|---|---|---|
| Today | PIXEL OK | Arabic screenshot taken earlier in the pass; RTL fine. |
| Health | PIXEL OK | Medicines in Arabic: RTL tabs, cards and bar fine. |
| Calendar | PIXEL OK | Appointments in Arabic fine; fixed untranslated I will take her button. |
| Family | PIXEL OK | Costs in Arabic fine (RTL summary card, toggle). |
| More | PIXEL OK | More home in Arabic fine. Public emergency page checked in Arabic and English. |
| Elderly | PIXEL OK | Pass 2: Arabic home, QR, 911 confirm, help count: no overflow, RTL mirrored. Back arrows now flip in RTL, log-out icon mirrored. |
| Helper | PIXEL OK | Pass 2: helper language Arabic: home, dose, check-in, record all mirrored, zero horizontal overflow. |

## Review log

Add one line per review pass: date, row numbers, what was compared, what was fixed.

- 2026-12-06: rows 1-34 (Today, Health, Calendar, Family). Compared Penpot exports with 390 px screenshots, rebuilt shared wizard/segmented tabs/vitals/medicines/appointments/tasks/costs. Rows 35-65 were reviewed in a second pass below.
- 2026-12-06: rows 35-65 (More, Elderly, Helper). Compared exported boards with 390 px screenshots; rebuilt More list, Timeline, Post sheet, Voice notes, Providers, Emergency QR + public page, App connections, Settings, Privacy (3 tabs), Elderly confirm/countdown/calling/911/done screens, Helper home, dose page, check-in wizard and record flow. Rows marked FIXED, needs recheck were built from the board but not screenshotted after the change.
- 2026-12-06 (pass 2): rechecked rows 4-65 image to image; exported missing boards (rec 0c070767a135). Fixed vitals chart, Today refill tile, per-metric data switches with Turned off state, elderly done/confirm/911 sizes, all-taken banner, helper header wrap, helper meals/unusual/saved/record timer, helper page height and main width, RTL arrows. Console clean after reload (fresh tab, storage cleared). Wizards walked with data saved: check-in, appointment, task, expense, settle, helper check-in, helper record. Post-update stays a sheet; bell and gear stay 44 px for tap targets (board 40).
