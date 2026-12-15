# Verification and rehearsal

## Automated checks

`npm test` runs the content and state-engine tests plus the actual SQL migration against PGlite. `npm run build` type-checks the TypeScript and produces the GitHub Pages bundle. These must pass before publishing.

Database tests use three identities: host, guest, and outsider. They verify private-table denial, guest binding, host-only commands, sealed answers, live-stage gating, server-checked riddles, fragment prerequisites, clocks, replay, reset, completion timestamps, and delayed finale messages. Supabase's hosted auth and WebSocket service require an additional rehearsal with a real project.

## Full browser rehearsal

1. Open the public site. Verify the parchment unrolls and the exact summons appears. Accept and create a demo.
2. Open Chickni's tab using the demo link; accept her invitation. Confirm she has no host gear, stage-advance button, or timer controls.
3. Complete the claiming quiz in only one tab. Confirm there is no partner result until both submit. Complete the other; reveal and download the two parent cards.
4. Customize both characters and assign each other blessings. Confirm both collectible cards appear only after both are sealed.
5. Open the first movie chapter. Compare bingo cards; they must differ. Start the shared five-second countdown, pause, resume, and verify both timers agree. Mark an entire line: it awards 20 points. Unmark a square: the line and points disappear. Try quiet mode.
6. Play all 12 first-film trivia questions. Each first answer stays sealed until the partner answers; host alone advances. Correct answers award 10 points and the final result grants a mutually agreed favour. Enable a short trivia duration and verify timeout submission in another test room.
7. Complete the scavenger hunt in both tabs, optionally upload photos, and claim Poseidon's fragment. Verify the JPEGs appear only after both seal their hunt.
8. Solve the three riddles together. Hints should progress, wrong guesses should remain retryable, the door should open only once all three locks are solved, and Athena's fragment should then be available.
9. Complete the humming challenge in both tabs, save song titles, and claim Apollo's fragment.
10. Draw with the pencil, change ink and width, erase, undo, and refresh. Seal one drawing: the partner's drawing stays private. Seal the other: reveal both, save their PNGs, and claim Zeus's fragment.
11. Fill romantic questions, including at least one skip. Seal only one letter and verify neither partner receives the other's answers. Seal both, read the two letters, and claim Aphrodite's fragment.
12. Weave the five fragments. Confirm the Golden Fleece animation and intermission message. Open the second-film companion: new bingo cards, countdown, pause/resume, quiet mode. Try all four optional film-specific questions.
13. Open the stars and click all eight constellations. Check custom messages entered before the date are shown. Advance to the certificate.
14. Download certificate PNG and PDF and both identity cards. PNG must be at least 3300 px wide. Render the PDF to check it contains only the decree, with no app navigation. Names, parents, titles, completion date, fragments, and reward must match room state.
15. Open the scrapbook, inspect photos, drawings, letters, scores and certificate, and download the JSON backup. Refresh both tabs: progress and keepsakes persist.
16. Rehearse host previews, manual unlock, activity replay, and date reset. Reset requires explicit confirmation and retains messages and room access while clearing progress and keepsakes.
17. Repeat at a mobile viewport and with reduced motion. Check no body-width overflow (the map and certificate may scroll inside their own frames), readable forms, usable controls, and drawing touch input.

## Live-room rehearsal (requires your configured Supabase project)

Use separate devices or separate **browser profiles**. Invite Chickni from the host room; confirm a third identity cannot reuse the bound invitation. Never send the host browser's authentication storage. Test stage changes, simultaneous submissions, drawing/photo secrecy, reset, and recovery after toggling a device offline. In browser network tools, verify `quest_state` omits the partner's sealed payload and `quest_updates` contains only revision data. Anonymous session persistence and provider WebSockets cannot be validated by a local demo.

## Recorded limits

The shipped code is accompanied by local PostgreSQL tests and a two-tab browser walkthrough. A deployed Supabase project was not supplied during implementation, so live hosted-provider / cross-device validation remains a setup step. A public frontend alone is not a long-distance multiplayer room. Browser export tests use fictional rehearsal data, not personal memories.

## Implementation verification · 15 December 2026

- 18 automated tests passed, including execution of the production migration and protected RPCs against PostgreSQL/PGlite.
- Production TypeScript/Vite build passed.
- Two demo-player tabs completed all 13 claiming questions, both character cards, all 12 first-film questions, all five trials, and all four second-film bonus questions. Verified waiting/reveal states and the resulting scoreboard.
- Verified bingo line scoring and shared start countdown; both roles saw the same running movie timer, and the guest had no timer controls.
- Verified actual canvas pointer input, enabled undo, private first drawing, and simultaneous two-drawing reveal.
- Verified a skipped romantic question, no partner letter before submission, and two revealed letters afterward.
- Uploaded a generated test image. Confirmed it became a JPEG and was absent from the partner's hunt reveal until both sealed the hunt.
- Verified five collected fragments, the Golden Fleece interaction, constellation messages, and dynamic completion data.
- Downloaded identity PNG, certificate PNG/PDF, and scrapbook JSON. Certificate PNG initially measured 3300 × 3648; the final exporter fixes its layout width at 1000 CSS pixels and always exports 3300 pixels wide. Rendered the corrected one-page PDF with Poppler and inspected the full decree, including both portraits, all signatures, the disclaimer, and unclipped borders.
- Checked every chapter at a 390 px mobile viewport: document width remained 390 px. The map and certificate scroll within their own frames.
- Production dependencies were checked with `npm audit --omit=dev` and the PDF library updated to the patched release.
- True hosted Supabase authentication, Realtime delivery, and cross-device reconnection are **not yet verified**: a project was not supplied. The demo browser checks validate the local transport; PostgreSQL tests validate the server rules. Follow the live-room rehearsal above after setup.
