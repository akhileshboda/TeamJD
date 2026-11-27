# CONTACT PAGE: brief (locked by Akhil, 2026-11-28)

`/contact`, built from the system (`PAGE-PLAYBOOK.md`, site-wide rules), reviewed once when finished. From `SITE-DIRECTION.md`: quiet and useful, with no signature moment.

## Shape
1. **Find Your Fit leads,** as the main action.
2. **Then the details:**
   - where Form First is (the address from settings, and the map, with a designed poster that loads the map on click);
   - how to reach Jake (the existing enquiry form, email, socials);
   - booking links for each service from the CMS (comp prep goes through its assessment, per `utils/bookingLinks.js`).
3. **The athlete video reel stays** (Akhil's call), restyled to the system. It keeps its photo spot `contact.reel` and its trim.

## Decisions
- **Photos:**
  - No library photos are free for Contact.
  - Its current social strip (`contact.social-*`, the `gallery-*` photos) repeats Home, so it goes. Socials become plain links, or the strip goes type-only. Update the slot registry and the slot tests to match.
  - Keep the reel.
- **The form** keeps its current endpoint, validation and Turnstile. Visual changes only. Its existing tests must still pass.
- **CMS:** contact details come from settings, as now.

## Gate
- Tests, then `verify.contact.config.json`, `navcheck.mjs` and `photos.mjs --page Contact`.
- Breakpoints 320 to 1440.
- A changelog entry, `CONTACT-DONE.md`, a recording, and a commit on the session's branch.
