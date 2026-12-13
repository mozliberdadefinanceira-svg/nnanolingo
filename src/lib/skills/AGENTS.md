# Curriculum skill tracks

- These data files implement only the supplemental activities named in curriculum v6; they never add lessons, exams, certification or level-unlock shortcuts.
- Authenticated writing, conversation, mediation and contextual-word correction use `skill-practice.functions.ts` with streamed structured responses in `skill-practice.server.ts`; preserve the learner's draft and never invent sources or issue a score.
- Skill drafts and feedback sync inside `Progress.skillWork`, merged per activity by `updatedAt`; no extra database table is needed for this device/cloud progress.
- Advanced listening entries name real human recordings with visible creator and source links; never present device synthesis as a real recording.
