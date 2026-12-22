# Ma3kom v2.6 — To-Do

v2.6 is built from `v2.5/` (copy `v2.5/` to `v2.6/`, then make the changes there).
Tick each box when it's done: `- [x]`.

## General
- [x] Copy `v2.5/` to `v2.6/` and update the version label
- [x] **Fix dark mode:** the colors look wrong in dark mode, so check every screen and fix the colors
- [x] Remove the "Who is this app for" section
- [x] Review and test the new SOS, map, live location, refill and trend features: phone and computer screen sizes, English and Arabic, light and dark, large text (not on a real phone yet)

## SOS / Map page (replaces Emergency QR)
- [x] Replace the Emergency QR page with an SOS page: SOS button and QR code (changed: the map is now its own page)
- [x] Nearby care map on its own page, opened from a map icon in the top bar, in our own style, with filters
- [x] Put this page in **More**, visible only to the **nurse and family** (not elderly mode, not the home keeper)
- [x] The map shows nearby care (hospitals, clinics, pharmacies) **and partner shops** (we partner with them; sample shops for now)
- [x] "Near me" on the map: uses the phone's location, or a tap on the map when the phone can't tell
- [x] Search the map by name, and open directions, phone and opening hours for a place
- [x] Show vitals and trends on the QR page, so a doctor who scans it sees them
- [x] A switch to hide vitals and trends from the QR page
- [x] Live location: when someone answers an SOS or says "I'm handling it", the family sees them and the parent on the map (simulated)
- [x] Live location ends when the alert is resolved, when the person stops sharing, or 30 minutes after they arrive

## Forecasts and trends
- [x] Refill forecast: when each medicine runs out, with a one-tap refill from a partner pharmacy (simulated)
- [x] Correct the pill count by hand, or when a refill arrives
- [x] Count how many pills each dose uses, and lower the count when a dose is confirmed by SMS too
- [x] Remind the person who looks after refills a few days before a medicine runs out
- [x] Refill settings: who looks after refills, how early to remind them, how many days to order, and which partner pharmacy
- [x] Follow a refill order until it is collected, with a pick-up task for the family, or cancel it (simulated)
- [x] Show which medicine needs a new prescription, and ask the doctor at the next visit (simulated)
- [ ] Set up refill forecasting for real: connect real partner pharmacies, so "Refill now" sends a real order, and use real prescriptions
- [x] Trend flags to the family and doctor, worded as "worth checking", never a diagnosis (simulated)
- [x] Each trend flag opens the readings behind it, and is listed in the doctor visit summary
- [x] Notification switches for slow changes and for medicines running low

## Calendar page (redesign)
- [x] Remove the selector bar at the top
- [x] Calendar view at the top of the page
- [x] Under the calendar: history, appointments, tasks and everything else
- [x] Show the next appointment clearly

## More menu
- [x] Move Documents into More, out of the main navigation

## Connections / integrations
- [ ] Connect Apple Health and Android Health (Health Connect)
- [ ] Add appointment booking
- [ ] Connect MedLab: lab booking, nurse booking and online booking

## Settings
- [x] Remove the "Test session (facilitator)" panel from the gear menu
- [x] Add SMS settings and notification settings
- [x] Redesign Settings: grouped list with sub-pages, notification presets (Everything / Important only / Emergencies only), WhatsApp channel
- [x] Simplify Notifications to 2 questions (what to tell you / where to send it) with a plain summary on top; extras under More options
- [x] Add emergency rules: what counts as an emergency and what's a normal alert (e.g. sugar above X sends an emergency SMS to family)

## Nurse interface
- [x] Limit what she can see: only what she needs for visits
- [x] She can see past appointments and log each visit
- [x] Hide the family logistics (who's taking him, etc.)

## Home keeper interface
- [x] Add an emergency button
- [x] She can log blood pressure and blood sugar

## Elderly mode
- [ ] Smaller Record and Call buttons, moved to the bottom
- [ ] "What to do today" becomes its own page
- [ ] Remove the section under the call buttons
