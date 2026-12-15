# A Quest for Two

A private, Percy Jackson inspired date for Chirayu (Chipku 🐿️) and Chavi (Chickni 🐣). Ten connected chapters, two movie companions, five divine trials, a constellation finale, and keepsakes to download.

**Website:** https://chirayu18.github.io/olympus-date/

The website runs immediately in local demo mode. Long-distance rooms require the one-time Supabase setup below. The public website and GitHub repository never contain real room answers or photos.

## Run locally

Node 22.18+ or 24 and npm:

```sh
npm ci
npm run dev
```

Open the printed localhost URL, touch the invitation’s wax seal, accept the quest, and choose **Explore the local demo**. Use **Open Chickni’s tab** to test the second character in the same browser profile. Demo uses localStorage, Web Locks, and BroadcastChannel; it deliberately does not synchronize across devices and is not a private storage boundary. Do not put sensitive memories in demo rooms on a shared computer.

## Enable private long-distance rooms

1. Create a free [Supabase project](https://supabase.com/dashboard). Keep the database password and secret keys out of this website.
2. Set up the database and auth settings with the Supabase CLI (installed as a dev dependency):

   ```sh
   npx supabase login                      # once, in your own terminal
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push --remote --dry-run  # preview
   npx supabase db push --yes --remote      # tables, RPCs, access rules, Realtime
   npx supabase config push --yes           # anonymous sign-ins, site URL (supabase/config.jsonc)
   ```

   The schema lives in `supabase/schemas/` (edit these) and `supabase/migrations/` (generated from them with `npx supabase db schema declarative sync -f <name> --apply`).

3. Anonymous sign-ins are enabled by `supabase/config.jsonc`; you can check under **Authentication → Sign In / Providers**. No email registration is needed by either player. This app does not use redirects. If your project requires CAPTCHA, either configure an appropriate challenge integration before use or disable that requirement for this private project; the current UI does not include a CAPTCHA challenge.
4. In **Project settings → API**, copy the project URL and the **publishable key** (or legacy `anon` key). These are public client credentials; privacy comes from the SQL access controls. Never use an `sb_secret_…` or service role key.
5. On the website, accept the summons and enter those two public values under **Private multiplayer**. Click **Create our private room**.
6. Save the host page URL as a bookmark. Use **Invite Chickni** to copy the guest link and send it to Chavi. It carries a random 256-bit room invitation and the public backend settings in the URL fragment, which is not sent to GitHub’s web server. Keep this link personal. The first guest to redeem it becomes Chickni.
7. Chavi opens the invitation in her own browser, unseals the parchment, and accepts. For a two-device rehearsal, use a different browser or incognito profile: Supabase uses one anonymous identity per browser profile. A second tab in the host’s live browser cannot impersonate the guest.
8. Test the connection and run a rehearsal. Reset from host settings afterward. Host settings → **Go live** lets you skip to any chapter while testing.

For local development, `npx supabase start` runs the whole backend in Docker (API on `http://127.0.0.1:55321`, Studio on `http://127.0.0.1:55323`); `.env.development.local` points `npm run dev` at it. Instead of entering the settings in the UI, copy `.env.example` to `.env.local` and populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. On GitHub Actions these can be repository variables `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The website works without these variables because it also supports configuration in the connection form. Environment changes require a rebuild.

### Session recovery and privacy

- Room progress and keepsakes are persisted in PostgreSQL; refreshes and disconnected sockets do not reset them. Realtime transmits revision numbers, and a 15-second fallback poll repairs missed changes. The UI reports offline/reconnecting status and failures. Movie clocks use server timestamps and an estimated server clock offset.
- The host identity and guest identity are anonymous Supabase auth sessions stored in their respective browsers. Return using the **same browser profile**. Clearing browser storage or using a new device loses that identity. This intentionally avoids an account system; it also means there is no email-based recovery. Preserve the original browser and export the scrapbook after the date.
- The invite is bound to one guest identity after redemption. If you lose either anonymous identity, make a fresh room. There is no backdoor host recovery token.
- `quest_rooms` is inaccessible directly to browser roles. Only security-definer RPCs with fixed empty search paths can read or mutate it, and every RPC checks `auth.uid()`. A guest cannot advance, reset, unlock, change timers, or edit host settings.
- `quest_state` removes the other player’s sealed submissions before returning data. Claiming answers, characters, trivia, drawings, songs, scavenger keepsakes, and letters are revealed only once both submissions exist. Collaborative riddle attempts and bingo marks are shared while playing. Ready indicators reveal only that a submission exists.
- The finale’s custom messages are withheld from the guest response until chapter VIII. The certificate UI is locked until the epilogue. This is a surprise boundary for the **custom** messages and personal data, not DRM for the public source code or default story text.
- Photos are resized to at most 1000 pixels, re-encoded to JPEG (discarding EXIF), and stored inside the access-controlled room record, not in a public storage bucket. Up to three photos per player. Drawings are private PNG data. Large payloads and invalid formats are rejected.
- Photos and letters are not end-to-end encrypted: the Supabase project owner can access database records. No analytics, external asset calls, microphone permissions, copyrighted film streams, or paid AI APIs are used.
- Free Supabase projects may pause under inactivity according to your account’s current plan. Open the project and test the room before the date. Export the scrapbook; hosting is not a perpetual backup guarantee. Delete a room through the Supabase SQL Editor when you intentionally want its personal data removed: `delete from public.quest_rooms where id = 'YOUR_ROOM_UUID';` (this also removes its revision record).

## The evening

| Chapter       | Activity                                                            | Suggested time |
| ------------- | ------------------------------------------------------------------- | -------------- |
| Prologue–II   | Summons, claiming quiz, character forge                             | 15–20 minutes  |
| III           | _The Lightning Thief_ (2010), separate legitimate playback + bingo  | Film runtime   |
| IV            | 12 film-specific trivia questions                                   | 8–10 minutes   |
| V–VI          | Scavenger hunt, riddles, humming, portraits, letters, Golden Fleece | 25–35 minutes  |
| VII           | _Sea of Monsters_ (2013), separate legitimate playback + new bingo  | Film runtime   |
| VIII–Epilogue | Stars, certificate, keepsakes                                       | 10–15 minutes  |

Each movie chapter has a one-shot shared countdown: Chipku presses **Start the countdown**, both screens count down from five and say **Press play!** It **does not control a streaming player**, and there is no running clock to pause during the film; if one of you pauses, sort it out on the video call. Watch without interacting by selecting **Quiet movie mode**.

Bingo cards have 16 distinct events, shuffled deterministically from the room, film, and character. Each completed row, column, or diagonal awards 20 points. Unmarking a square recalculates lines without duplicate awards. Trivia awards 10 points per correct answer; both answers seal before the explanation appears. The host opens the next question. A trivia duration of 0 means untimed; timed rounds start only when the host starts their timer. If time expires, any connected player without an answer submits a timeout. An offline player can submit after reconnecting; the timer is playful, not a hardened tournament clock.

The 13-question claiming quiz uses 3-point primary and 2-point secondary affinities across 11 gods. The live backend computes the winning parent and saves it with the answer record, so later question edits do not change existing identities. Ties resolve in the documented god order shown in settings. Cabin numbers follow the established Camp Half-Blood cabins, including Hades at 13.

## Host tools and surprises

The gear is visible only to Chipku. It provides:

- Custom constellation messages (eight stars), durations, and editable question JSON with client validation.
- Read-only chapter previews for the host. Submissions still obey the **live** chapter, so previewing cannot accidentally submit to a future activity.
- **Go live** to unlock or replay any chapter for both players. The footer also advances the shared quest. The host can deliberately skip any activity, even an incomplete trial; the certificate reports the actual number completed.
- Activity replay that removes both players’ sealed answers for that activity; replaying a trial also removes its corresponding fragment. Trivia replay resets its question cursor. Timers have their own reset buttons.
- Full date reset: clears answers, photos, drawings, fragments, scores, clocks, and completion timestamp. It retains custom settings, room membership, and the invitation. This is destructive to the room’s memories, so there is an explicit in-app confirmation.

Change question content before the date. Existing answers use option indices; editing trivia answers after playing will affect calculated scores. The host is trusted to prepare the date rather than operate a cheat-proof tournament. “Go live” unlocks chapters immediately, so keep the finale closed until you are ready.

## Keepsakes

- Identity cards: 3× PNG or single-page PDF.
- Certificate: PNG at least **3300 pixels wide**, plus a single-page printable PDF with the same artwork. Only the certificate element is rendered: no navigation or controls are included.
- Drawing keepsakes: original 1000 × 650 PNG.
- Photo keepsakes: resized JPEGs.
- Full scrapbook: a downloadable JSON backup with all **revealed** data available to that player. This includes settings, identities, answer records, drawings, images, and completion data. There is no import UI; keep the room bookmark for interactive revisits and the JSON as an independent record. The certificate and cards can be regenerated by revisiting the room; save their PNG/PDF exports too.

Emoji rendering can vary by operating system; the illustrated mascot portraits themselves are original SVGs and export independently of emoji fonts. Export PDFs contain high-resolution raster artwork for consistent print fidelity rather than selectable body text.

## Development and tests

```sh
npm test            # content, state engine, PostgreSQL RPC and RLS tests
npm run build       # strict TypeScript + production bundle
npm run format      # format source
```

`tests/backend.test.ts` runs the actual SQL migration and RPCs against PGlite (PostgreSQL compiled to WASM), using separate authenticated identities and an outsider. It checks SQL access control, sealed responses, host privileges, guest binding, puzzle validation, timers, replay/reset, and finale gating. It does not replace a test against a configured Supabase service: provider auth, WebSocket delivery, project quotas, and real network disconnection must be rehearsed on your project.

Browser rehearsal uses two tabs for demo mode. For live mode, use **two separate browser profiles**, not just tabs; only the configured service can exercise true cross-device synchronization. See [TESTING.md](TESTING.md) for the walkthrough and recorded verification limits.

### Architecture

- `content.ts`: all original story, weighted personality data, film-specific trivia, and deterministic bingo generation.
- `engine.ts`: typed shared state, demo reducer, and Supabase RPC/realtime transport.
- `App.tsx`: room connection, invitation, journal, stage routing, and host settings.
- `characters.tsx`, `movies.tsx`, `trials.tsx`, `finale.tsx`: activity components.
- `ui.tsx`, `Art.tsx`, `styles.css`: reusable controls, timers, exports, Web Audio, original artwork, and responsive styling.
- `supabase/migrations/20261215000000_quest.sql`: complete database, policies, and server-side action validation. Its initial content is seeded from the shipped defaults; if changing defaults in source, update the seed too. Host-edited questions are room-local.

No movie content is hosted. Film trivia refers specifically to the 2010 and 2013 films, not the books or television adaptation. First-film plot checks: [IMDb synopsis](https://www.imdb.com/title/tt0814255/plotsummary/), [film overview](https://en.wikipedia.org/wiki/Percy_Jackson_%26_the_Olympians%3A_The_Lightning_Thief). Original wording and illustrations; no copied film posters, soundtrack, or character likenesses. Percy Jackson and Camp Half-Blood are used as references in an unofficial personal fan project; this is not affiliated with the rights holders.

Fonts are bundled locally through Fontsource: Cinzel, Cormorant Garamond, and DM Sans, under their included SIL Open Font Licenses. Code dependencies retain their own licenses. Original ambient sound is generated using Web Audio oscillators, with opt-in playback, mute, and volume. Reduced-motion preferences disable decorative CSS animations.

## Deploy on GitHub Pages

The repository’s Pages workflow tests and builds on every push to `main`. In **Settings → Pages**, choose **GitHub Actions** as the source. The build uses `/olympus-date/` as its base path. A differently named repository needs a matching change in `vite.config.ts`.

Frontend hosting is public. Room data stays in your Supabase project, guarded by the migration’s policies and functions. Do not commit `.env.local`, user backups, actual photographs, authentication sessions, or a private invitation link.

## Invitation to send

[INVITATION.md](INVITATION.md) contains a ready-to-send message. The spoiler-free summons link, `#summons=1`, shows only the invitation and a local acceptance. It can be sent before configuring the backend. It is not a shared RSVP or a live room link. When the private room is ready, send the real link from **Invite Chickni**.
