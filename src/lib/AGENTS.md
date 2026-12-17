# Student controls

- Starter vocabulary comes from the learner's chosen first lesson in shared progress selectors; games and daily warm-ups use those selectors so new advanced learners never fall back to beginner words.
- Keep WhatsApp contacts in owner-editable profile data and open editable support messages as manual WhatsApp links; this avoids pretending a message was delivered or that a phone number verifies ownership.
- Manual payments use the admin-authorized database RPC with an idempotency key; payment, access and optional commission commit together to prevent duplicate money entries.
- Temporary and lesson-range grants stay separate from paid plans and learning progress; the shared access query checks paid entitlement and expiry independently so free grants cannot forge payments.
- Admins count as advanced in my_plan/my_paid_plan and getLessonAccess grants every topic, so admins can review all content without unlocking; their test defenses never issue or display certificates.

- Launch offers snapshot the signup country and account creation time in a protected auth trigger; claim reads never restart the deadline, and payment validation rechecks eligibility/expiry inside the transaction.
- Admin bypass for level/checkpoint/exam locks comes from the account-scoped `getLessonAccess().isAdmin` (the shared server query reads the caller's own `user_roles` row), never client state; payment notices and administration links use that same query.

# Recorded lesson experience
- Production speech prefers audio-catalog recordings; when a clip is missing or fails, device synthesis is the last resort, because a silent word blocks learning.
- Teaching speeds stay near natural (syllables 0.85, stretched 0.92, short word gaps) and clips start 80 ms early after the seek completes, so short words keep their first sound.
- Cache whole public audio sprites on account activation/reconnect and play local Blobs with rate restored after metadata, so offline seeking and pitch-preserved slow speech survive mobile source resets.
- Manual capture is the initial session/dialog mode; opted-in automatic turns use the shared handsfree rules, and unsupported offline recognition offers keyboard access rather than compulsory recording/self-scoring.
- Keep curated pronunciation overrides above the bundled CMU phoneme dictionary, so all curriculum reading aids remain available offline.
- Class 1 (curriculum.ts) has ten themes 1.1–1.10 with variable word counts and `g1-` ids; one card per English item with all singular meanings, so learners see every meaning at once.
- Class 1 coaching uses curated local memory/pronunciation blocks after each original explanation; autonomous repetition runs a pausable browser clock with neutral Web Audio cues and no capture, preserving original snippets for quiz refreshers.
- Voice replacements live in a separate catalog overlay; provider word boundaries drive captions and the recording clock drives scenes, so regeneration never destroys legacy recordings or guesses synchronization from text length.
- Recorded voice URLs must match this project's asset pointers (voice-pack-urls test); audio errors fall back, never auto-pause lessons.
- Class 1 themes with a complete Sulafat pack (all of 1.1–1.10) use the approved Cumprimentos model: short scripts, hard-word pronunciation, compact mic-visible screens and natural-speed English practice; strict Sulafat-only catalog with browser/other-voice fallback disabled, then a compulsory two-direction retry exercise before the mixed combo quiz. Incomplete Class 1 themes stay on the legacy experience, and the Classes 2–7 expansion must not change Class 1.
- `isFoundationTopic` scopes the expanded classroom to Classes 2–7 only: every item gets pronunciation/repetition, official combos add a second example and guided sentence building, and a participated cumulative conversation follows the passed quiz. Do not broaden shared `isGuidedTopic`/`usesApprovedFlow` behavior to Classes 8–24.
- Install invitations treat Lovable preview hosts/iframes as installed (`isPreviewHost`); only the published site asks to install.
- In Sulafat-ready Class 1 themes, exercise/quiz English prefers `brisk` recordings (`<lang>-brisk` keys in the scoped pack); every Portuguese prompt must be spoken, and missing/failed recordings expose only audio retry with capture disabled, never written quiz answers.
- Class 1 English recordings are native-speed General American Sulafat takes and play at rate 1 regardless of the calm pace; the shared remembered auto-mic switch (default on) drives practice, exercise and quiz in ready themes.
- `listen()` aborts a recogniser whose mic never opens (no audiostart within `micOpenWaitMs`) or never ends after stop, reporting "other" so capture retries with a fresh engine instead of a dead mic.

# Level exams and certificates

- Level exams reuse skill texts in server-only content; browsers receive no answer key.
- Level exam reservations, limits and certificate issuance use protected database transactions to prevent forged grades and paid replays.
- B1/B2 defenses reuse the Live session contract with point scoring; Class 1 retains its original plan.
- Classes 1–16 require scored checkpoint results; midpoint gates apply to every class, and three approved exam phases complete non-certification classes. Teacher and oral-exam results remain server-owned and separate from synced progress; existing admin bypass and no-certificate rules still apply.
- Classes 2–16 and B1/B2 listening use the unscoped Sulafat catalogs `voice-pack-classes-2-7.json`, `voice-pack-classes-8-16.json` and `voice-pack-sulafat-additions.json` (lines added after the original plans; only keys with no earlier take) (lines excluded after review stay on device voice until retaken), checked before older voices; its English plays at native speed (`nativeSpeedEnglish`), so only slow buttons slow it. The `foundation` scope is Sulafat-only for Classes 2–7 and puts `voice-pack-foundation.json` first; regenerate its current coverage with `export-foundation-sulafat-plan.ts`, but package only the preserved 80-line generation plan after measured review.
- Advance-exam eligibility, 24-hour retry and pass/fail writes live in `progress.ts` (`advanceExamClass`, `advanceRetryAt`, `passAdvance`, `failAdvance`) so every screen applies the same rule.
- Daily curriculum exercises use `dailyExerciseWords` without a starter fallback; supplemental conjugation/connectors and `practice-recovery` are separate free practice, never curriculum additions.
- End-of-topic exams allow one later recovery per missed exercise (one guided reteach in Class 1), then finish; `topicExamPassed` requires 85%, and `licao.$id.tsx` records the topic and opens the next one only on a pass.

# Plans and supplemental recovery
- Paid access, price snapshots and plan Lilas live in protected payment/entitlement transactions; renewals use new receipts and current administrator prices, so clients cannot mint benefits.
- Commission availability uses explicit pending/available/removed state, never a timer; both cash and withdrawal queries exclude removed commissions.
- Plan-credit debits consume remaining grants chronologically and rejection removes only unspent attributable credits, preserving other valid payments and purchases.
- Free trials use owner-bound Cloud RPCs with a fixed class, server timestamps and one activation; lesson entry follows a synced completed topic and never extends the five-day deadline.
- Offline trial availability uses both its cached expiry and last qualifying progress deadline, with no cached admin status; Cloud rechecks on reconnect.
- `practice-supplement` defines practice-only vocabulary and conjugation forms; `practice-recovery` stores stable mistake metadata in synced account progress and shares `applyAnswer`/`reviewIds`, preserving official curriculum content.
- Free checkout is reached through the secondary Explore path; rules render only after selecting Free so paid plans stay primary.

# Teacher billing and lesson audit
- Teacher economy uploads use fixed-rate PCM measured and silence-filtered on the server; only service-role billing RPCs accept server measurements, so browser timings cannot lower charges.
- `teacher-nano-history` selects newest messages first and reverses the bounded result for chronological context; never limit an ascending history query.
- Administrator plan assignments use `admin_assign_paid_plan` and the paid entitlement trigger with zero received money/no commission; active duplicate assignments return the same grant.
- Standalone Lilas purchase bounds are shared by the form/schema and enforced on inserts/amount changes in Cloud; plan prices are not bounded by them.
- `lesson-review` resolves words and stable combo IDs through the shared Leitner queue; lesson entry waits for restored progress and review never contributes to its quiz score.
- Class checkpoints and exam phases reserve a bounded prior-class allocation and single-word questions; keep Class 1's original conversation phase intact.
- `lessons/teaching-polish` enriches only Classes 4–7 within their existing themes; Classes 6/7 pause between three-item teaching groups without dropping items or lowering the pass mark.
- The explicitly requested missing date ordinals extend existing Class 7 ordinal content; keep the official curriculum document unchanged.
- Never import Lilas billing into lessons, review, games, exams, oral defense or certificates; only Teacher Nano can consume them.

# Cloudflare hosting
- `cloud-transport` forwards only native app RPCs, the two Live upgrades and project media; preserve bytes/streams/bearer and existing role checks, never expose a generic AI proxy or private key.
- The Lovable `/api/public/cloud/*` bridge accepts exact configured external origins before native dispatch; retain Start CSRF and all handler authorization. External hosts never execute secret-backed handlers.
- Production server-function IDs use checkout-independent source paths; deploy the same source revision on both hosts so native contracts agree.
- Keep media URLs same-origin through the external asset route so recorded audio, character events and existing offline caches need no redesign; never self-fetch missing media on Lovable.

- Offline preparation reports verified cached files/pages and an active worker; do not report 100% when storage/network fails or preview registration is refused.
- Progress sync status belongs to the account-bound cloud-sync lifecycle; local saves remain available offline and failed cloud writes retry without replacing unmerged server data.

- Mixed recorded/new teaching sequences retain each available recording and synthesize only missing parts; strict Class 1 scope and cancellation remain unchanged.
- Render launch offers once in the signed-in root so onboarding and trial journeys share the same server-owned deadline.

# Area notifications and onboarding

- Area notifications are recipient-owned Cloud rows; claim push deliveries in bounded, leased batches and acknowledge only actual delivery, so failures retry without duplicate pushes.
- Notification read acknowledgements carry the inbox observation time, so later arrivals remain unseen; red badges use the exact unread count and disappear at zero.
- Onboarding praise starts inside the completed tap; shared Mentor/AudioInstruction and recorded playback use click/touchend/keydown for mobile unlock, preserving voice preferences and explicit replay.
- Reusing an administrator plan assignment restores its access row from the existing entitlement without extending expiry or granting Lilas again, so revoke/regrant remains idempotent.

# AI provider
- All runtime inference uses `openai.server.ts` and the owner's server-only `OPENAI_API_KEY`, with no Gateway fallback, so app replies cannot spend Lovable AI credits. Preserve registered model IDs except provider prefixes until a replacement is approved.
- `openai-live.server.ts` creates native OpenAI Live sessions and attaches a trusted sideband; keep app heartbeat/Stop, one-use tickets, delegation and native final usage, and restrict browser command capabilities so clients cannot bypass server-owned assessments.
- Preserve recorded lesson assets and catalogs during provider changes; only dynamically generated tutor speech uses OpenAI audio.

# Offline download and microphone readiness
- Offline preparation downloads only the learner's country packs (`lessonAudioUrls(locale)`), reports progress in bytes from `audio-sizes.json` (regenerate with `scripts/audio-sizes.py` after adding or replacing a recording) and drops a file with no bytes for `DOWNLOAD_STALL_MS`, because a count-based bar froze on large packs and one hung request stopped everything.
- Upload recordings as compressed MP3 (64 kbps mono), never WAV: uncompressed takes made the offline download hundreds of MB heavier on mobile data.
- `listen()` reports ready only on proof of recording (`audiostart`, or sound/speech/result), never on `onstart` or a timer, and closes a turn with no result `RESULT_WAIT_MS` after speech ends, because Android reports "start" before its voice service is up and learners spoke to a closed microphone.
- The open-microphone watchdog counts from `onstart` (`micOpenWaitMs`, longer on phones; `MIC_START_WAIT_MS` before it), so a slow phone or an open permission prompt is not aborted in a loop.
- Offline downloads wait on `whenMicrophoneIdle()` between files and chunks, because parallel downloads starved the online voice service on mobile data.
- `listen()` saves the last capture's event names and timings (`lastMicTrace`, no transcript) for the settings microphone diagnosis.
- The offline/progress notice renders on home and settings only; above a full-screen lesson it pushes the microphone below the fold.

- Offline preparation downloads by CEFR level (`offline-levels.ts`): the current level plus the next by default, extra levels on request, never "Em breve" bands; `audio-levels.json` (from `scripts/export-audio-levels.ts`, rerun after adding recordings or lessons) maps files to levels and unmapped files always download, so shared guidance is never missing.
- The Sulafat catalogs for Classes 2–16 load on demand (`loadCurriculumVoices`, awaited by lesson routes, offline preparation and scripts) and offline downloads wait for `offlinePreparationAllowed`, because loading them at sign-up left new accounts on a blank screen.
