<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep speech transcription aliases in the shared speech matcher and personal-item factory, with English aliases in `altEn` and Portuguese aliases in `alt`, so every practice path uses the same tolerance without accepting the wrong response language.
- Score short words by plain similarity plus a shared Portuguese-speaker phonetic key (`phoneticKey`) and curated variants; never artificially downgrade short answers, so accented but correct speech is not rejected.
- Other lessons always unlock the next topic; Class 1 unlocks only after its unaided quiz, reteaches misses and schedules a short later review.
- Spaced repetition lives in `applyAnswer` (Leitner boxes `SR_INTERVALS`, `due` date) and `reviewIds` (red first, then due); grammar "why" notes are local regex rules in `src/lib/explain.ts` — no external AI, so the app stays offline.
- Voice mirror recordings remain temporary object URLs; only explicitly saved voice capsules persist as Blobs in device-local IndexedDB, never uploaded, to keep offline comparison private. Win screens use Celebrate.
- Use the shared Mentor component for mascot interactions and its local progress notebook; cache its CDN asset pointers with the offline worker so every surface uses the same art and saved notes.
- Mic capture goes through `useVoiceCapture`: SpeechRecognition gets exclusive mic access (never run getUserMedia/MediaRecorder alongside it — on phones it causes instant no-speech); continuous only on desktop, single-sentence on mobile; pt-PT falls back to pt-BR; failures show keyboard/diagnostic exits instead of counting as wrong.
- Session meaning teaching (`sayPt`) uses the localized Portuguese translation and `speechLang` for automatic and replay audio; cancel pending step audio on transitions so English cannot leak into the meaning step.
- Keep first-visit presentation in the shared Shell guide and local `guidesSeen`; permanent practice instructions use shared `lessonInstruction` and cancellable `speakSequence` so Portuguese guidance never overlaps English examples or microphone capture.
- Resolve TTS voices centrally in `speech.ts`, awaiting `voiceschanged` for Portuguese and cancelling pending voice listeners with the speech run; report missing Portuguese voices through the shared Shell alert instead of an unrelated default voice.
- Acquire the shared microphone lease for both recognition and MediaRecorder, releasing after hardware stops, so capsules cannot steal the microphone from an exercise.
- Keep game rewards in the existing device-local progress collection, claiming each run achievement once and merging collectible vocabulary through bookWords; pause timed games while a reward chest is open.
- Render affective reactions through Mentor and shared mentor-reactions rules without replacing official mascot artwork or interrupting step audio.
- Accounts use Cloud email/password auth: phone sign-ups use the derived address from `phoneLogin` (country dial code + number) and every password goes through `authPassword`, so any password works and phone accounts need no SMS; auto-confirm is on because sign-up must enter the app immediately.
- Signed-in pages live under `src/routes/_authenticated/` (index.tsx keeps its own ssr:false gate); gates use `signedInUserId`, which restores the saved device owner first, online or offline, so a session refresh never flashes the sales page; only the explicit settings sign-out clears it, and cloud calls still verify the bearer.
- Device progress, personal objects and warm-up keys use `local-account.ts` account-ID namespaces; voice capsules use per-account IndexedDB databases, and identity changes invalidate stores and remount the route subtree before rendering, so switching accounts cannot expose previous learner state or audio previews.
- Progress syncs through `cloud-sync.ts` to `user_progress` (one jsonb row per user), merged with `mergeProgress`; explicit sign-out saves successfully before purging account storage and capsules, so unsynced learning is not silently lost.

- Administration uses authenticated server functions plus database-enforced roles in a separate table; never trust client state or signup metadata for privileges, so direct calls cannot bypass authorization.
- Student access flags stay separate from synced learning progress; admins alone write them, so merging device progress cannot grant privileges.
- Record student visits with a server-timestamped, owner-bound RPC on session startup and foreground/reconnect; distinguish actual visits from practice dates and progress-sync writes.
- Speech scoring: `matchKind` "close" (recognisable attempt, by spelling or `phoneticKey` similarity) counts as correct in lessons and dialogs, because learners must not be blocked by accent or transcription slips.
- `listen()` silently retries transient network failures while online and uses on-device recognition (`processLocally`) offline when the engine offers it; only persistent failures reach the learner.
- Lesson hands-free turns open recognition only after a cancellable TTS sequence finishes or fails (a silent device must not stall the lesson); mic failures retain manual controls rather than restarting denied permissions.
- TTS must survive Android quirks: wait briefly after cancel(), re-speak an utterance that never starts, and speak Portuguese by language tag when getVoices() is empty.
- Animate full-body mascot parts from clipped official artwork in ArticulatedMascot; preserve its identity and use native speech events for mouth activity.

- Session and dialogs are hands-free by default: one tap (`unlockHandsFree`) unlocks audio per visit, then speech → `AUTO_MIC_DELAY` → auto capture → spoken feedback → auto advance; silence/miss policy lives in `src/lib/handsfree.ts`, and only a denied mic falls back to manual controls, so the flow never stalls on transient failures.
- Referrals: `profiles.referral_code` plus `referrals` rows written only by the `handle_new_user` trigger from signup metadata `ref`; invitees are read through the `my_referrals()` security-definer RPC so referrers never get broad profile access.
- Daily greeting rules live in `src/lib/greeting.ts` (once per day via `greetedDay`).
- Payment reviews use DB transactions to keep access in sync.
- Money rows (commissions via approval trigger, withdrawals, admin cash) are written only by security-definer RPCs; plan expiry is `plan_expires_at` checked in `my_plan()`, so clients can't forge balances and no cron is needed.
- pt TTS: one locked pt-BR voice + `ptText`, no pt clips; `noMic` → tap choices + back-to-mic (games/mission via MicButton `tap`); `accentKey` = no UK/US penalty.
- Games use shared vocabulary and sentence selectors; exercises speak just the word.
- Receipt AI only sets `ai_approved_at` (service-role RPC); commissions only on admin approval.
- Observe PWA installation once through the shared install store; onboarding and lesson-start prompts use it so standalone learners never face an install barrier.
- Keep offline navigation NetworkFirst with a precached public root fallback and explicitly seed pages in the registration wrapper; ordinary fetch warm-ups are not navigation requests.
- Restore the known device owner before offline session refresh; persist only account-scoped lesson availability, never admin status, while cloud operations retain server authorization.
- Resolve every `.asset.json` URL through `assetUrl`, which keeps this project's own `/__l5e/` paths, so media never depends on the original NanoLingo project.
- Guidance replacements use an exact-key overlay; download active Class 1 audio before guidance and legacy packs to prepare offline study sooner without changing teaching voices.
- Server start fills SUPABASE_URL/PUBLISHABLE_KEY from build-time VITE_* values (`src/lib/runtime-env.ts`), so self-hosted Cloudflare deploys need no manual variables.
- The install bar appears only after sign-up questions are answered (Shell checks progress.profile), never on the sales page, to keep first contact professional.
- Generate PWA files in the resolved client environment output before Nitro builds its asset manifest, so Cloudflare deploys include sw.js and its Workbox dependency.
- Campaign visits use capability-scoped public RPCs, Auth-only signup linking and role-checked aggregate reports to avoid private keys or partner data leaks.
- Teaching speech uses `phrasePauses` (pauses around language switches and phrases) so Ava explains, not rushes.
- Workbox precache limit is 12 MiB because the install/lesson chunk bundles the Class 1 and Sulafat voice packs; a smaller limit fails the publish build.
- Class 1 capture is gated by a completed prompt's turn identity (including replay/index); missing or failed audio keeps capture disabled and never reveals the quiz prompt, preventing stale auto-mic requests from skipping listening.

- Class 1 certification uses separate activity/content and completion-rule modules; legacy assessment/exam components preserve other classes, because the new journey is explicitly scoped.
- Defense sessions use the shared Live relay/hook and server-claimed one-use tickets; private attempt writes and retry/closure checks stay on the server to prevent paid replays or forged AI scores.

- Curriculum v6 authoring lives in `src/lib/lessons`; only `NEW_CLASSES` entries replace legacy classes, so unreviewed drafts cannot silently change the learner path.
- Export Sulafat plans from shared lesson helpers; activate new packs only with complete coverage, preserving Class 1 and speech outside the approved range.
- Curriculum lessons mirror the owner's curriculum document theme by theme; never add a lesson, theme or item group that the document does not list, because the owner approves content only through that document.
- Derive displayed curriculum totals from LEVELS, so adding an approved class cannot leave stale class or topic counts.
- Owner's official curriculum lives verbatim in `docs/nanolingo-curriculo-completo.md`; never edit it, only replace with a newer version the owner sends, since lessons are checked against it.

- Level exam boundaries and data rules live in src/lib/AGENTS.md.
- Class journeys follow src/lib/AGENTS.md to prevent bypasses.
- Lilas money moves only via security-definer RPCs; failed tutor replies never charge.
- Free games use device-local `free-games.ts`, never the wallet.
